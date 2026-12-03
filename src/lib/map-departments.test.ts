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
  it("aceita pelo local da Vigilância Sanitária, qualquer que seja o assunto", () => {
    expect(ehVigilancia({ local_id: VIGILANCIA_LOCAL_ID, assunto: "Buraco" })).toBe(true);
    expect(ehVigilancia({ local_id: "outro-local", assunto: "Buraco" })).toBe(false);
  });

  it("aceita pelos 4 assuntos da Vigilância, sem depender de acentos ou maiúsculas", () => {
    expect(ehVigilancia({ assunto: "Condição sanitária irregular" })).toBe(true);
    expect(ehVigilancia({ assunto: "FOCO DE DENGUE" })).toBe(true);
    expect(ehVigilancia({ assunto: "Falta de Higiene" })).toBe(true);
    expect(ehVigilancia({ assunto: "Infestacao / Proliferacao de animais ou pragas" })).toBe(true);
  });

  it("aceita o assunto mesmo prefixado com o número da ouvidoria", () => {
    expect(ehVigilancia({ assunto: "Ouvidoria 4.161/2026: Foco de dengue" })).toBe(true);
  });

  it("rejeita assuntos de Saúde que não são da Vigilância", () => {
    expect(ehVigilancia({ assunto: "Postos de Saúde" })).toBe(false);
    expect(ehVigilancia({ assunto: "Falta de medicação" })).toBe(false);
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
  const vigLocal = { local_id: VIGILANCIA_LOCAL_ID, assunto: "Qualquer assunto" };
  const vigAssunto = { local_id: "outro-local", assunto: "Foco de dengue" };
  const saude = { local_id: "ubs-centro", assunto: "Postos de saúde" };

  it("não mostra a Vigilância no mapa da Saúde, nem por local nem por assunto", () => {
    expect(protocoloNoEscopoMapa(vigLocal, "saude")).toBe(false);
    expect(protocoloNoEscopoMapa(vigAssunto, "saude")).toBe(false);
  });

  it("mostra a Vigilância só no mapa da Vigilância", () => {
    expect(protocoloNoEscopoMapa(vigLocal, "vigilancia")).toBe(true);
    expect(protocoloNoEscopoMapa(vigAssunto, "vigilancia")).toBe(true);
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
  const ref = new Date("2026-12-03T12:00:00");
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

  it("não esvazia o mapa da Vigilância: o filtro de secretaria não se aplica a ela (regressão #47)", () => {
    // No mapa da Vigilância, mapSecretarias é [] de propósito (sem marcador
    // da SMS) — o conjunto de ids chega vazio e a checagem de secretaria
    // excluiria tudo. A Vigilância passa só pelo filtro de escopo.
    expect(filtrarProtocolosMapa([vig], "vigilancia", new Set(), ref)).toEqual([vig]);
    expect(filtrarProtocolosMapa([vig, ubs], "vigilancia", new Set(), ref)).toEqual([vig]);
  });

  it("exclui a Vigilância do mapa da Saúde (correção #47 mantida)", () => {
    expect(filtrarProtocolosMapa([vig, ubs], "saude", new Set([SMS]), ref)).toEqual([ubs]);
  });

  it("exige a secretaria no conjunto nos demais escopos", () => {
    expect(filtrarProtocolosMapa([ubs], "saude", new Set(), ref)).toEqual([]);
    expect(filtrarProtocolosMapa([ubs], "saude", new Set([SMS]), ref)).toEqual([ubs]);
  });

  it("em Obras, só entram as atrasadas até a data de referência", () => {
    expect(
      filtrarProtocolosMapa([obrasAtrasada, obrasNoPrazo], "obras", new Set([SOSU]), ref),
    ).toEqual([obrasAtrasada]);
  });
});
