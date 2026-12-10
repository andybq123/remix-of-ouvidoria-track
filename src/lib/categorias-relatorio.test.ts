import { describe, expect, it } from "vitest";
import {
  CATEGORIAS_RELATORIO,
  categoriaRelatorio,
  contarPorCategoriaRelatorio,
} from "./categorias-relatorio";

describe("categorias-relatorio", () => {
  it("consolida pedido de informação em e-SIC", () => {
    expect(categoriaRelatorio("ouvidoria", "pedido_informacao")).toBe("esic");
    expect(categoriaRelatorio("esic", "pedido_informacao")).toBe("esic");
    expect(categoriaRelatorio("ouvidoria", "reclamacao")).toBe("reclamacao");
    expect(categoriaRelatorio("esic", "reclamacao")).toBe("esic");
  });

  it("não lista pedido de informação e rotula e-SIC", () => {
    expect(CATEGORIAS_RELATORIO.some(c => c.value === "pedido_informacao")).toBe(false);
    expect(CATEGORIAS_RELATORIO.find(c => c.value === "esic")?.label).toBe("e-SIC");
  });

  it("soma ouvidorias e e-SIC com pedido de informação numa só fatia", () => {
    const protocolos = [
      ...Array.from({ length: 44 }, () => ({ tipo: "ouvidoria", categoria: "pedido_informacao" })),
      ...Array.from({ length: 65 }, () => ({ tipo: "esic", categoria: "pedido_informacao" })),
      { tipo: "ouvidoria", categoria: "reclamacao" },
    ];
    const counts = contarPorCategoriaRelatorio(protocolos);
    expect(counts.esic).toBe(109);
    expect(counts.pedido_informacao).toBeUndefined();
    expect(counts.reclamacao).toBe(1);
  });
});
