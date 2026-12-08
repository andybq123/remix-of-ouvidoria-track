import { describe, expect, it } from "vitest";
import { mapDepartmentOf, matchesMapDepartment, escoposMapaPermitidos, ehVigilancia, protocoloNoEscopoMapa, filtrarProtocolosMapa, VIGILANCIA_LOCAL_ID } from "./map-departments";

describe("mapDepartmentOf", () => {
  it("identifica Saúde sem depender de acentos ou maiúsculas", () => {
    expect(mapDepartmentOf({ nome: "Secretaria Municipal de Saúde" })).toBe("saude");
    expect(mapDepartmentOf({ nome: "Saude", sigla: "SMS" })).toBe("saude");
  });

  it("identifica Obras pelo nome, descrição ou sigla SOSU", () => {
    expect(mapDepartmentOf({ nome: "Secretaria de Obras" })).toBe("obras");
    expect(mapDepartmentOf({ nome: "Secretaria de Serviços Urbanos" })).toBe("obras");
    expect(mapDepartmentOf({ nome: "Secretaria Municipal", sigla: "SOSU" })).toBe("obras");
    expect(mapDepartmentOf({ nome: "SOSU - Obras" })).toBe("obras");
  });

  it("ignora secretarias que não pertencem às duas áreas do mapa", () => {
    expect(mapDepartmentOf({ nome: "Secretaria de Educação", sigla: "SEMED" })).toBeNull();
    expect(matchesMapDepartment({ nome: "Secretaria de Educação" }, "todos")).toBe(true);
  });

  it("aplica corretamente o filtro de cada área", () => {
    expect(matchesMapDepartment({ nome: "Saúde" }, "saude")).toBe(true);
    expect(matchesMapDepartment({ nome: "Secretaria de Obras", sigla: "SOSU" }, "obras")).toBe(
      true,
    );
    expect(matchesMapDepartment({ nome: "Saúde" }, "obras")).toBe(false);
  });
});

describe("escoposMapaPermitidos", () => {
  it("sem vínculo de área libera os três mapas", () => {
    expect(escoposMapaPermitidos([])).toEqual(["saude", "obras", "vigilancia"]);
  });

  it("usuário da Saúde vê apenas o mapa da Saúde", () => {
    expect(escoposMapaPermitidos([{ nome: "Saúde" }])).toEqual(["saude"]);
  });

  it("usuário de Obras (SOSU) vê apenas o mapa de Obras", () => {
    expect(escoposMapaPermitidos([{ nome: "SOSU - Obras" }])).toEqual(["obras"]);
  });

  it("usuário com as duas áreas vê os dois mapas", () => {
    expect(escoposMapaPermitidos([{ nome: "Saúde" }, { nome: "SOSU - Obras" }])).toEqual([
      "saude",
      "obras",
    ]);
  });

  it("usuário restrito a área sem mapa não vê nenhum", () => {
    expect(escoposMapaPermitidos([{ nome: "SEFAZ" }])).toEqual([]);
  });
});

describe("ehVigilancia", () => {
  const sms = { nome: "SMS - SECRETARIA DE SAÚDE", sigla: "SMS" };
  const sosu = { nome: "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS", sigla: "SOSU" };
  const fundema = { nome: "FUNDEMA - FUNDAÇÃO MUNICIPAL DE MEIO AMBIENTE", sigla: "FUNDEMA" };

  it("aceita pelo local da Vigilância Sanitária, qualquer que seja o assunto ou a secretaria", () => {
    expect(ehVigilancia({ local_id: VIGILANCIA_LOCAL_ID, assunto: "Buraco" })).toBe(true);
    expect(
      ehVigilancia({ local_id: VIGILANCIA_LOCAL_ID, assunto: "Buraco", secretarias: sosu }),
    ).toBe(true);
    expect(ehVigilancia({ local_id: "outro-local", assunto: "Buraco" })).toBe(false);
  });

  it("aceita pelos 4 assuntos da Vigilância quando é da Saúde, sem depender de acentos ou maiúsculas", () => {
    expect(ehVigilancia({ assunto: "Condição sanitária irregular", secretarias: sms })).toBe(true);
    expect(ehVigilancia({ assunto: "FOCO DE DENGUE", secretarias: sms })).toBe(true);
    expect(ehVigilancia({ assunto: "Falta de Higiene", secretarias: sms })).toBe(true);
    expect(
      ehVigilancia({ assunto: "Infestacao / Proliferacao de animais ou pragas", secretarias: sms }),
    ).toBe(true);
  });

  it("aceita o assunto mesmo prefixado com o número da ouvidoria", () => {
    expect(ehVigilancia({ assunto: "Ouvidoria 4.161/2026: Foco de dengue", secretarias: sms })).toBe(
      true,
    );
  });

  it("rejeita o assunto da Vigilância quando a triagem colocou o protocolo em outra secretaria", () => {
    // 3.193/2026, 602/2026 e 681/2026 têm assunto da Vigilância mas são da
    // SOSU (foco central da reclamação) — não podem ir para o mapa da Vigilância.
    expect(ehVigilancia({ assunto: "Condição sanitária irregular", secretarias: sosu })).toBe(
      false,
    );
    expect(ehVigilancia({ assunto: "Falta de Higiene", secretarias: fundema })).toBe(false);
    expect(ehVigilancia({ assunto: "Foco de dengue" })).toBe(false);
  });

  it("rejeita assuntos de Saúde que não são da Vigilância", () => {
    expect(ehVigilancia({ assunto: "Postos de Saúde", secretarias: sms })).toBe(false);
    expect(ehVigilancia({ assunto: "Falta de medicação", secretarias: sms })).toBe(false);
    expect(ehVigilancia({ assunto: null })).toBe(false);
    expect(ehVigilancia({})).toBe(false);
  });
});

import { somenteSaude } from "./map-departments";
describe("somenteSaude", () => {
  it("oculta Protocolos só quando todas as áreas são Saúde", () => {
    expect(somenteSaude([{ nome: "Saúde" }])).toBe(true);
    expect(somenteSaude([{ nome: "Saúde" }, { nome: "Vigilância Sanitária" }])).toBe(false);
    expect(somenteSaude([])).toBe(false);
  });
});

describe("protocoloNoEscopoMapa", () => {
  const sms = { nome: "SMS - SECRETARIA DE SAÚDE", sigla: "SMS" };
  const sosu = { nome: "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS", sigla: "SOSU" };
  const vigLocal = { local_id: VIGILANCIA_LOCAL_ID, assunto: "Qualquer assunto" };
  const vigAssunto = { local_id: "outro-local", assunto: "Foco de dengue", secretarias: sms };
  const vigAssuntoSosu = { local_id: "sosu-obras", assunto: "Foco de dengue", secretarias: sosu };
  const saude = { local_id: "ubs-centro", assunto: "Postos de saúde" };

  it("não mostra a Vigilância no mapa da Saúde, nem por local nem por assunto", () => {
    expect(protocoloNoEscopoMapa(vigLocal, "saude")).toBe(false);
    expect(protocoloNoEscopoMapa(vigAssunto, "saude")).toBe(false);
  });

  it("mostra a Vigilância só no mapa da Vigilância", () => {
    expect(protocoloNoEscopoMapa(vigLocal, "vigilancia")).toBe(true);
    expect(protocoloNoEscopoMapa(vigAssunto, "vigilancia")).toBe(true);
  });

  it("não puxa para o mapa da Vigilância o assunto da Vigilância triado para outra secretaria", () => {
    expect(protocoloNoEscopoMapa(vigAssuntoSosu, "vigilancia")).toBe(false);
    // No escopo Saúde ele passa neste filtro (não é Vigilância), mas o filtro
    // de secretaria da página barra a SOSU — ele não aparece no mapa da Saúde.
    expect(protocoloNoEscopoMapa(vigAssuntoSosu, "saude")).toBe(true);
  });

  it("mostra a Saúde comum no mapa da Saúde e fora do mapa da Vigilância", () => {
    expect(protocoloNoEscopoMapa(saude, "saude")).toBe(true);
    expect(protocoloNoEscopoMapa(saude, "vigilancia")).toBe(false);
  });

  it("não exclui nada em obras/todos e nada é visível sem escopo", () => {
    expect(protocoloNoEscopoMapa(vigLocal, "obras")).toBe(true);
    expect(protocoloNoEscopoMapa(saude, "todos")).toBe(true);
    expect(protocoloNoEscopoMapa(saude, null)).toBe(false);
  });
});

describe("filtrarProtocolosMapa", () => {
  const SMS = "sms-id";
  const SOSU = "sosu-id";
  const sms = { nome: "SMS - SECRETARIA DE SAÚDE", sigla: "SMS" };
  const sosu = { nome: "SOSU - Obras", sigla: "SOSU" };
  const base = {
    id: "x",
    tipo: "ouvidoria",
    data_abertura: "2026-11-10",
    prorrogado: false,
    status: "em_andamento",
    data_conclusao: null,
  } as const;
  const vig = {
    ...base,
    local_id: VIGILANCIA_LOCAL_ID,
    assunto: "Foco de dengue",
    secretaria_id: SMS,
    secretarias: sms,
  };
  const ubs = {
    ...base,
    local_id: "ubs-centro",
    assunto: "Postos de saúde",
    secretaria_id: SMS,
    secretarias: sms,
  };
  const obrasAtrasada = {
    ...base,
    data_abertura: "2026-09-01",
    local_id: null,
    assunto: "Buraco",
    secretaria_id: SOSU,
    secretarias: sosu,
  };
  const obrasNoPrazo = {
    ...base,
    data_abertura: "2026-12-01",
    local_id: null,
    assunto: "Buraco",
    secretaria_id: SOSU,
    secretarias: sosu,
  };

  const vigSosu = {
    ...base,
    local_id: "sosu-obras",
    assunto: "Condição sanitária irregular",
    secretaria_id: SOSU,
    secretarias: sosu,
  };

  it("não esvazia o mapa da Vigilância: o filtro de secretaria não se aplica a ela (regressão #47)", () => {
    // No mapa da Vigilância, mapSecretarias é [] de propósito (sem marcador
    // da SMS) — o conjunto de ids chega vazio e a checagem de secretaria
    // excluiria tudo. A Vigilância passa só pelo filtro de escopo.
    expect(filtrarProtocolosMapa([vig], "vigilancia", new Set())).toEqual([vig]);
    expect(filtrarProtocolosMapa([vig, ubs], "vigilancia", new Set())).toEqual([vig]);
  });

  it("não puxa para o mapa da Vigilância o assunto da Vigilância triado para a SOSU", () => {
    // 3.193/2026, 602/2026 e 681/2026: assunto da Vigilância, secretaria SOSU.
    expect(filtrarProtocolosMapa([vigSosu], "vigilancia", new Set())).toEqual([]);
    expect(filtrarProtocolosMapa([vig, vigSosu], "vigilancia", new Set())).toEqual([vig]);
  });

  it("exclui a Vigilância do mapa da Saúde (correção #47 mantida)", () => {
    expect(filtrarProtocolosMapa([vig, ubs], "saude", new Set([SMS]))).toEqual([ubs]);
  });

  it("exige a secretaria no conjunto nos demais escopos", () => {
    expect(filtrarProtocolosMapa([ubs], "saude", new Set())).toEqual([]);
    expect(filtrarProtocolosMapa([ubs], "saude", new Set([SMS]))).toEqual([ubs]);
  });

  it("em Obras entram todas as em andamento, atrasadas ou não", () => {
    expect(
      filtrarProtocolosMapa([obrasAtrasada, obrasNoPrazo], "obras", new Set([SOSU])),
    ).toEqual([obrasAtrasada, obrasNoPrazo]);
  });

  it("concluídas não entram no mapa do dashboard em nenhum escopo (decisão 2026-12-04)", () => {
    const concluida = { ...ubs, status: "concluido" as const, data_conclusao: "2026-12-02" };
    const obrasConcluida = { ...obrasAtrasada, status: "concluido" as const, data_conclusao: "2026-12-02" };
    const vigConcluida = { ...vig, status: "concluido" as const, data_conclusao: "2026-12-02" };
    expect(filtrarProtocolosMapa([concluida, ubs], "saude", new Set([SMS]))).toEqual([ubs]);
    expect(filtrarProtocolosMapa([vigConcluida, vig], "vigilancia", new Set())).toEqual([vig]);
    expect(filtrarProtocolosMapa([obrasConcluida, obrasNoPrazo], "obras", new Set([SOSU]))).toEqual([obrasNoPrazo]);
  });
});
