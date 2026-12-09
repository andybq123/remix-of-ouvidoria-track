import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import {
  montarWorkbookExcel,
  cabecalhoPDF,
  rodapeAssinaturaPDF,
  gerarIdDocumento,
} from "./relatorio-export";

describe("montarWorkbookExcel", () => {
  it("monta as abas na ordem, com nomes e linhas", () => {
    const wb = montarWorkbookExcel([
      {
        nome: "Resumo",
        linhas: [
          { Item: "Período", Valor: "Ano de 2026" },
          { Item: "Total", Valor: 128 },
        ],
      },
      {
        nome: "Comparativo mensal",
        linhas: [
          { Categoria: "Reclamação", Jan: 5, Total: 5 },
          { Categoria: "Solicitação", Jan: 3, Total: 3 },
        ],
      },
    ]);
    expect(wb.SheetNames).toEqual(["Resumo", "Comparativo mensal"]);

    const resumo = wb.Sheets["Resumo"];
    const linhas = XLSX.utils.sheet_to_json(resumo);
    expect(linhas).toHaveLength(2);
    expect(linhas[0]).toEqual({ Item: "Período", Valor: "Ano de 2026" });

    const comparativo = wb.Sheets["Comparativo mensal"];
    expect(XLSX.utils.sheet_to_json(comparativo)).toHaveLength(2);
  });

  it("marca o cabeçalho em negrito, congela a primeira linha e limita a largura a 40", () => {
    const wb = montarWorkbookExcel([
      {
        nome: "Atrasadas",
        linhas: [
          { "Número": "1.234/2026", Assunto: "x".repeat(100) },
          { "Número": "2", Assunto: "curto" },
        ],
      },
    ]);
    const ws = wb.Sheets["Atrasadas"];
    const headerCell = ws["A1"];
    expect(headerCell?.s?.font?.bold).toBe(true);
    expect(ws["!freeze"]).toEqual({
      xSplit: 0,
      ySplit: 1,
      topLeftCell: "A2",
      activePane: "bottomLeft",
      state: "frozen",
    });
    const cols = ws["!cols"] as { wch: number }[];
    expect(cols).toHaveLength(2);
    expect(cols[1].wch).toBe(40);
    expect(cols[0].wch).toBeGreaterThanOrEqual(10);
    expect(cols[0].wch).toBeLessThanOrEqual(40);
  });

  it("limita o nome da aba a 31 caracteres", () => {
    const wb = montarWorkbookExcel([
      { nome: "Uma aba com nome muito longo, acima do limite do Excel", linhas: [{ A: 1 }] },
    ]);
    expect(wb.SheetNames[0]).toHaveLength(31);
  });
});

describe("cabeçalho e rodapé do PDF", () => {
  it("cabecalhoPDF devolve o Y inicial após título, período e filtros", () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const y = cabecalhoPDF(doc, {
      titulo: "Comparativo mensal — 2026",
      periodo: "Ano de 2026",
      filtros: ["categoria:Reclamação"],
    });
    expect(y).toBeGreaterThan(70);
    expect(doc.getNumberOfPages()).toBe(1);
  });

  it("rodapeAssinaturaPDF devolve id no padrão DOC-AAAA-XXXXXXXX", () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const docId = rodapeAssinaturaPDF(doc, { id: "u1", nome: "Teste", email: "t@x.com" });
    expect(docId).toMatch(/^DOC-\d{4}-[0-9A-Z]{8}$/);
    expect(gerarIdDocumento("u1")).toMatch(/^DOC-\d{4}-[0-9A-Z]{8}$/);
  });
});
