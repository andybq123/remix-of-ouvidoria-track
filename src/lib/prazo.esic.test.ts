import { describe, expect, it } from "vitest";
import { calcularPrazo, categoriaDoProtocolo, categoriaPersistida, CATEGORIAS, CATEGORIAS_SELECIONAVEIS, CATEGORIAS_FILTRO_PROTOCOLOS, categoriaSigla, categoriaLabel } from "./prazo";

describe("categorias selecionáveis", () => {
  it("não oferece 'Outros' ao classificar, mas mantém o valor para registros antigos", () => {
    expect(CATEGORIAS_SELECIONAVEIS.map(c => c.value)).not.toContain("outros");
    expect(CATEGORIAS.map(c => c.value)).toContain("outros");
    expect(categoriaDoProtocolo("ouvidoria", "outros")).toBe("outros");
    expect(categoriaLabel("outros")).toBe("Outros");
  });

  it("exibe pedido de informação como e-SIC, não LAI", () => {
    expect(categoriaSigla("pedido_informacao")).toBe("e-SIC");
  });
});

describe("filtro de categorias da tela de Protocolos", () => {
  it("não oferece Outros nem as categorias de informação", () => {
    expect(CATEGORIAS_FILTRO_PROTOCOLOS.map(c => c.value).sort()).toEqual(
      ["denuncia", "elogio", "reclamacao", "solicitacao", "sugestao"],
    );
  });
});
describe("e-SIC", () => {
  it("mantém categoria estatística própria sem alterar a categoria salva", () => {
    expect(categoriaDoProtocolo("esic", "pedido_informacao")).toBe("esic");
    expect(categoriaPersistida("esic", "esic")).toBe("pedido_informacao");
  });

  it("preserva categorias de protocolos não e-SIC", () => {
    expect(categoriaDoProtocolo("ouvidoria", "reclamacao")).toBe("reclamacao");
  });

  it("conserva os prazos de 20 dias e prorrogação de 10 dias", () => {
    expect(
      calcularPrazo({ tipo: "esic", data_abertura: "2026-01-01", prorrogado: false }).diasTotais,
    ).toBe(20);
    expect(
      calcularPrazo({ tipo: "esic", data_abertura: "2026-01-01", prorrogado: true }).diasTotais,
    ).toBe(30);
  });
});
