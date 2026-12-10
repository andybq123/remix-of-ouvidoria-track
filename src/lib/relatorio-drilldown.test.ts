import { describe, expect, it } from "vitest";
import {
  filtrarProtocolosDrilldown,
  tituloDrilldown,
  rotuloMesChave,
  mesKeyDoMesAbreviado,
  categoriaValorPorRotulo,
  nomeUnidadeProtocolo,
  type DrilldownFiltro,
} from "./relatorio-drilldown";

const LOCAIS = new Map([
  ["loc-seplan", "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO"],
  ["loc-obras", "SubOuvidoria - Obras"],
]);

// Datas fixas no passado distante: ouvidoria sem prorrogação vence em 30
// dias, então abertura em 2026-01-01 está sempre vencida e abertura daqui
// a 5 dias está sempre no prazo, independente de quando o teste rodar.
const EM_DIA = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

function p(over: Record<string, unknown> = {}) {
  return {
    id: "1",
    numero: "1/2026",
    tipo: "ouvidoria",
    categoria: "solicitacao",
    status: "em_andamento",
    data_abertura: "2026-03-24",
    prorrogado: false,
    local_id: null,
    assunto: "Buraco na rua",
    ...over,
  };
}

function filtrar(list: any[], filtro: DrilldownFiltro) {
  return filtrarProtocolosDrilldown(list, filtro, LOCAIS);
}

describe("relatorio-drilldown", () => {
  it("todos devolve o conjunto inteiro", () => {
    const list = [p(), p({ id: "2" })];
    expect(filtrar(list, { kind: "todos" })).toHaveLength(2);
  });

  it("status separa concluidos, abertos, vencidos e no prazo", () => {
    const list = [
      p({ id: "c", status: "concluido", data_abertura: "2026-01-01" }),
      p({ id: "v", data_abertura: "2026-01-01" }),
      p({ id: "n", data_abertura: EM_DIA }),
    ];
    expect(filtrar(list, { kind: "status", status: "concluidos" }).map((x) => x.id)).toEqual(["c"]);
    expect(filtrar(list, { kind: "status", status: "abertos" }).map((x) => x.id)).toEqual(["v", "n"]);
    expect(filtrar(list, { kind: "status", status: "vencidos" }).map((x) => x.id)).toEqual(["v"]);
    expect(filtrar(list, { kind: "status", status: "noPrazo" }).map((x) => x.id)).toEqual(["n"]);
  });

  it("categoria usa a classificação do relatório (pedido_informacao vira esic)", () => {
    const list = [
      p({ id: "a", categoria: "pedido_informacao" }),
      p({ id: "b", tipo: "esic", categoria: "esic" }),
      p({ id: "c", categoria: "reclamacao" }),
    ];
    expect(filtrar(list, { kind: "categoria", categoria: "esic" }).map((x) => x.id)).toEqual(["a", "b"]);
    expect(filtrar(list, { kind: "categoria", categoria: "reclamacao" }).map((x) => x.id)).toEqual(["c"]);
  });

  it("categoria-status combina categoria e subconjunto de status", () => {
    const list = [
      p({ id: "a", categoria: "reclamacao", status: "concluido" }),
      p({ id: "b", categoria: "reclamacao", data_abertura: "2026-01-01" }),
      p({ id: "c", categoria: "solicitacao", status: "concluido" }),
    ];
    expect(filtrar(list, { kind: "categoria-status", categoria: "reclamacao", status: "concluidos" }).map((x) => x.id)).toEqual(["a"]);
    expect(filtrar(list, { kind: "categoria-status", categoria: "reclamacao", status: "vencidos" }).map((x) => x.id)).toEqual(["b"]);
  });

  it("Sem unidade casa só com local_id nulo; local desconhecido vira —", () => {
    expect(nomeUnidadeProtocolo(p({ local_id: null }), LOCAIS)).toBe("Sem unidade");
    expect(nomeUnidadeProtocolo(p({ local_id: "loc-seplan" }), LOCAIS)).toBe("SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO");
    expect(nomeUnidadeProtocolo(p({ local_id: "loc-morto" }), LOCAIS)).toBe("—");
    const list = [
      p({ id: "a", local_id: null }),
      p({ id: "b", local_id: "loc-seplan" }),
      p({ id: "c", local_id: "loc-morto" }),
    ];
    expect(filtrar(list, { kind: "unidade", unidade: "Sem unidade" }).map((x) => x.id)).toEqual(["a"]);
    expect(filtrar(list, { kind: "unidade", unidade: "—" }).map((x) => x.id)).toEqual(["c"]);
    expect(filtrar(list, { kind: "categoria-unidade", categoria: "solicitacao", unidade: "Sem unidade" }).map((x) => x.id)).toEqual(["a"]);
  });

  it("unidades casa com qualquer nome da lista (fatia Outros do gráfico)", () => {
    const list = [
      p({ id: "a", local_id: "loc-seplan" }),
      p({ id: "b", local_id: "loc-obras" }),
      p({ id: "c", local_id: null }),
    ];
    expect(
      filtrar(list, { kind: "unidades", unidades: ["SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", "SubOuvidoria - Obras"] }).map((x) => x.id),
    ).toEqual(["a", "b"]);
  });

  it("mes casa pelo prefixo YYYY-MM", () => {
    const list = [p({ id: "a", data_abertura: "2026-03-24" }), p({ id: "b", data_abertura: "2026-04-01" })];
    expect(filtrar(list, { kind: "mes", mesKey: "2026-03" }).map((x) => x.id)).toEqual(["a"]);
  });

  it("unidade-mes casa unidade + mês e opcionalmente só concluidos", () => {
    const list = [
      p({ id: "a", local_id: null, data_abertura: "2026-03-24" }),
      p({ id: "b", local_id: null, data_abertura: "2026-03-24", status: "concluido" }),
      p({ id: "c", local_id: null, data_abertura: "2026-04-01" }),
      p({ id: "d", local_id: "loc-seplan", data_abertura: "2026-03-24" }),
    ];
    expect(
      filtrar(list, { kind: "unidade-mes", unidade: "Sem unidade", mesKey: "2026-03", status: "todos" }).map((x) => x.id),
    ).toEqual(["a", "b"]);
    expect(
      filtrar(list, { kind: "unidade-mes", unidade: "Sem unidade", mesKey: "2026-03", status: "concluidos" }).map((x) => x.id),
    ).toEqual(["b"]);
  });

  it("assunto casa com o texto exato e trata assunto nulo como —", () => {
    const list = [p({ id: "a", assunto: "Buraco na rua" }), p({ id: "b", assunto: null }), p({ id: "c", assunto: "  " })];
    expect(filtrar(list, { kind: "assunto", assunto: "Buraco na rua" }).map((x) => x.id)).toEqual(["a"]);
    expect(filtrar(list, { kind: "assunto", assunto: "—" }).map((x) => x.id)).toEqual(["b", "c"]);
  });

  it("títulos do diálogo identificam o grupo", () => {
    expect(tituloDrilldown({ kind: "todos" })).toBe("Todos os protocolos");
    expect(tituloDrilldown({ kind: "status", status: "vencidos" })).toBe("Vencidos");
    expect(tituloDrilldown({ kind: "categoria", categoria: "solicitacao" })).toBe("Solicitação");
    expect(tituloDrilldown({ kind: "categoria", categoria: "esic" })).toBe("e-SIC");
    expect(tituloDrilldown({ kind: "categoria-status", categoria: "reclamacao", status: "concluidos" })).toBe("Reclamação — Concluídos");
    expect(tituloDrilldown({ kind: "categoria-unidade", categoria: "solicitacao", unidade: "Sem unidade" })).toBe("Solicitação — Sem unidade");
    expect(tituloDrilldown({ kind: "unidade", unidade: "Sem unidade" })).toBe("Sem unidade");
    expect(tituloDrilldown({ kind: "unidades", unidades: ["A", "B"] })).toBe("Outras unidades (2)");
    expect(tituloDrilldown({ kind: "mes", mesKey: "2026-03" })).toBe("Março/2026");
    expect(tituloDrilldown({ kind: "unidade-mes", unidade: "Sem unidade", mesKey: "2026-03", status: "concluidos" })).toBe("Sem unidade — Março/2026 — Concluídos");
    expect(tituloDrilldown({ kind: "assunto", assunto: "Buraco na rua" })).toBe("Buraco na rua");
  });

  it("conversões de rótulo e mês", () => {
    expect(categoriaValorPorRotulo("e-SIC")).toBe("esic");
    expect(categoriaValorPorRotulo("Solicitação")).toBe("solicitacao");
    expect(categoriaValorPorRotulo("Inexistente")).toBeNull();
    expect(rotuloMesChave("2026-03")).toBe("Março/2026");
    expect(rotuloMesChave("invalido")).toBe("invalido");
    expect(mesKeyDoMesAbreviado("Mar", 2026)).toBe("2026-03");
    expect(mesKeyDoMesAbreviado("Xyz", 2026)).toBeNull();
  });
});
