import { describe, expect, it } from "vitest";
import {
  agruparAtrasadasPorSecretaria,
  anoDoPeriodo,
  contarEsicVencidos,
  desempenhoPorSecretaria,
  estaAtrasadoNaData,
  protocolosDoAno,
  tempoMedioConclusao,
  type ProtocoloGargaloInput,
} from "./dashboard-gargalo";

// Referência: 09/12/2026 (mesma data da validação contra o banco).
const REF = new Date(2026, 11, 9, 12, 0, 0);

const p = (
  over: Partial<ProtocoloGargaloInput> & { secretariaNome?: string },
): ProtocoloGargaloInput => ({
  id: `id-${Math.random()}`,
  tipo: "ouvidoria",
  status: "em_andamento",
  secretaria_id: "sec-sosu",
  data_abertura: "2026-12-01",
  data_conclusao: null,
  prorrogado: false,
  secretarias: { nome: over.secretariaNome ?? "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS", sigla: "SOSU" },
  ...over,
});

describe("estaAtrasadoNaData (regra canônica de ./prazo)", () => {
  it("ouvidoria aberta há mais de 30 dias e em andamento está atrasada", () => {
    expect(
      estaAtrasadoNaData(p({ data_abertura: "2026-09-01" }), REF),
    ).toBe(true);
  });
  it("ouvidoria dentro do prazo não está atrasada", () => {
    expect(
      estaAtrasadoNaData(p({ data_abertura: "2026-12-01" }), REF),
    ).toBe(false);
  });
  it("concluída depois do prazo não conta como atrasada acumulada", () => {
    expect(
      estaAtrasadoNaData(
        p({
          data_abertura: "2026-09-01",
          status: "concluido",
          data_conclusao: "2026-12-05",
        }),
        REF,
      ),
    ).toBe(false);
  });
  it("e-SIC tem prazo de 20 dias: aberto há 25 dias está atrasado", () => {
    expect(
      estaAtrasadoNaData(
        p({ tipo: "esic", data_abertura: "2026-11-14" }),
        REF,
      ),
    ).toBe(true);
    expect(
      estaAtrasadoNaData(
        p({ tipo: "esic", data_abertura: "2026-11-25" }),
        REF,
      ),
    ).toBe(false);
  });
});

describe("agruparAtrasadasPorSecretaria", () => {
  it("agrupa por secretaria, ordena e calcula o % do total", () => {
    const atrasados = [
      p({ secretaria_id: "sosu" }),
      p({ secretaria_id: "sosu" }),
      p({ secretaria_id: "sosu" }),
      p({ secretaria_id: "seplan", secretariaNome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", secretarias: { nome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", sigla: "SEPLAN" } }),
    ];
    const { total, linhas } = agruparAtrasadasPorSecretaria(atrasados);
    expect(total).toBe(4);
    expect(linhas[0]).toMatchObject({ nome: expect.stringContaining("SOSU"), qtd: 3, pct: 75 });
    expect(linhas[1]).toMatchObject({ qtd: 1, pct: 25 });
  });
  it("sem secretaria vira 'Sem secretaria' e não quebra", () => {
    const { linhas } = agruparAtrasadasPorSecretaria([
      p({ secretaria_id: null, secretarias: null }),
    ]);
    expect(linhas[0]).toMatchObject({ secretariaId: "none", nome: "Sem secretaria", qtd: 1 });
  });
  it("retorna só as 8 primeiras por padrão", () => {
    const muitos = Array.from({ length: 10 }, (_, i) =>
      p({ secretaria_id: `sec-${i}`, secretariaNome: `Secretaria ${i}`, secretarias: { nome: `Secretaria ${i}`, sigla: null } }),
    );
    expect(agruparAtrasadasPorSecretaria(muitos).linhas).toHaveLength(8);
  });
});

describe("contarEsicVencidos", () => {
  it("conta só os vencidos do tipo esic", () => {
    const lista = [
      p({ tipo: "esic" }),
      p({ tipo: "esic" }),
      p({ tipo: "ouvidoria" }),
    ];
    expect(contarEsicVencidos(lista)).toBe(2);
  });
});

describe("tempoMedioConclusao", () => {
  it("média de (conclusão - abertura) dos concluídos, 1 casa decimal", () => {
    const lista = [
      p({ status: "concluido", data_abertura: "2026-01-01", data_conclusao: "2026-01-11" }),
      p({ status: "concluido", data_abertura: "2026-01-01", data_conclusao: "2026-02-01" }),
      p({ status: "em_andamento", data_abertura: "2026-01-01" }),
    ];
    // (10 + 31) / 2 = 20,5
    expect(tempoMedioConclusao(lista)).toBe(20.5);
  });
  it("0 quando não há concluído com data", () => {
    expect(tempoMedioConclusao([p({})])).toBe(0);
  });
});

describe("desempenhoPorSecretaria", () => {
  it("reproduz os números validados no banco para a SOSU em 2026", () => {
    // 905 no ano, 651 concluídos, taxa 71,9%, média 37,8 dias.
    const itens: ProtocoloGargaloInput[] = [];
    for (let i = 0; i < 651; i++) {
      // Concluídos: média de 37,8 dias. Usa 651 itens de 37 ou 38 dias
      // (média exata 37,8 com 522×38 + 129×37).
      const dias = i < 522 ? 38 : 37;
      const abertura = new Date(2026, 0, 1 + (i % 28));
      const conclusao = new Date(abertura);
      conclusao.setDate(conclusao.getDate() + dias);
      itens.push(
        p({
          status: "concluido",
          data_abertura: abertura.toISOString().slice(0, 10),
          data_conclusao: conclusao.toISOString().slice(0, 10),
        }),
      );
    }
    for (let i = 0; i < 254; i++) {
      itens.push(p({ status: "em_andamento", data_abertura: "2026-06-01" }));
    }
    const { linhas } = desempenhoPorSecretaria(itens);
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toMatchObject({
      total: 905,
      concluidos: 651,
      taxa: 71.9,
      tempoMedio: 37.8,
      acimaPrazoDias: 7.8,
    });
  });
  it("dentro do prazo quando a média é de até 30 dias", () => {
    const itens = [
      p({ status: "concluido", data_abertura: "2026-01-01", data_conclusao: "2026-01-21" }),
      p({ status: "concluido", data_abertura: "2026-01-01", data_conclusao: "2026-01-21" }),
    ];
    const { linhas } = desempenhoPorSecretaria(itens);
    expect(linhas[0]).toMatchObject({ tempoMedio: 20, acimaPrazoDias: 0 });
  });
});

describe("protocolosDoAno e anoDoPeriodo", () => {
  it("filtra só os abertos no ano", () => {
    const lista = [
      p({ data_abertura: "2026-03-01" }),
      p({ data_abertura: "2025-12-01" }),
    ];
    expect(protocolosDoAno(lista, 2026)).toHaveLength(1);
  });
  it("anoDoPeriodo lê o ano de YYYY-MM e usa o ano atual para 'all'", () => {
    expect(anoDoPeriodo("2026-12")).toBe(2026);
    expect(anoDoPeriodo("2025-01")).toBe(2025);
    expect(anoDoPeriodo("all")).toBe(new Date().getFullYear());
  });
});
