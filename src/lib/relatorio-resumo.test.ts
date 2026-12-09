import { describe, expect, it } from "vitest";
import { variacaoPercentual, formatarVariacao, resumoExecutivo } from "./relatorio-resumo";

describe("variacaoPercentual", () => {
  it("calcula alta e queda", () => {
    expect(variacaoPercentual(120, 100)).toBe(20);
    expect(variacaoPercentual(80, 100)).toBe(-20);
    expect(variacaoPercentual(100, 100)).toBe(0);
  });

  it("retorna null sem base de comparação (anterior zero)", () => {
    expect(variacaoPercentual(50, 0)).toBeNull();
    expect(variacaoPercentual(0, 0)).toBeNull();
  });
});

describe("formatarVariacao", () => {
  it("formata alta, queda, estabilidade e ausência de base", () => {
    expect(formatarVariacao(20)).toBe("▲ 20%");
    expect(formatarVariacao(-3.5)).toBe("▼ 3,5%");
    expect(formatarVariacao(0)).toBe("= 0%");
    expect(formatarVariacao(null)).toBe("—");
  });
});

describe("resumoExecutivo", () => {
  const tipico = {
    total: 100,
    concluidos: 60,
    abertos: 40,
    vencidos: 5,
    porSecretaria: [
      { nome: "SOSU - SECRETARIA DE OBRAS", total: 40 },
      { nome: "SMS - SECRETARIA DE SAÚDE", total: 30 },
      { nome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", total: 30 },
    ],
    porCategoria: [
      { label: "Reclamação", total: 45 },
      { label: "Solicitação", total: 35 },
      { label: "Denúncia", total: 20 },
    ],
    porMes: [5, 8, 12, 10, 9, 7, 6, 8, 9, 10, 8, 8],
    maiorAtrasoDias: 12,
  };

  it("destaca taxa de conclusão, maior secretaria, categoria predominante, mês de pico e atrasadas", () => {
    const destaques = resumoExecutivo(tipico);
    expect(destaques).toHaveLength(5);
    expect(destaques[0]).toContain("60%");
    expect(destaques[0]).toContain("60 de 100");
    expect(destaques[1]).toContain("SOSU - SECRETARIA DE OBRAS");
    expect(destaques[1]).toContain("40");
    expect(destaques[1]).toContain("40%");
    expect(destaques[2]).toContain("Reclamação");
    expect(destaques[2]).toContain("45");
    expect(destaques[3]).toContain("Março");
    expect(destaques[3]).toContain("12");
    expect(destaques[4]).toContain("5 protocolo(s) vencido(s)");
    expect(destaques[4]).toContain("12 dias");
  });

  it("sem vencidos, informa que não há protocolo vencido", () => {
    const destaques = resumoExecutivo({ ...tipico, vencidos: 0, maiorAtrasoDias: 0 });
    expect(destaques).toHaveLength(5);
    expect(destaques[4]).toBe("Nenhum protocolo vencido no período.");
  });

  it("com dados vazios, devolve uma única frase sem inventar destaques", () => {
    const destaques = resumoExecutivo({
      total: 0,
      concluidos: 0,
      abertos: 0,
      vencidos: 0,
      porSecretaria: [],
      porCategoria: [],
      porMes: Array(12).fill(0),
      maiorAtrasoDias: 0,
    });
    expect(destaques).toEqual(["Sem protocolos no período selecionado."]);
  });

  it("omite secretaria e categoria quando não há volume em nenhuma", () => {
    const destaques = resumoExecutivo({
      ...tipico,
      porSecretaria: [],
      porCategoria: [],
    });
    expect(destaques).toHaveLength(3);
    expect(destaques[0]).toContain("60%");
    expect(destaques[1]).toContain("Março");
    expect(destaques[2]).toContain("vencido");
  });
});
