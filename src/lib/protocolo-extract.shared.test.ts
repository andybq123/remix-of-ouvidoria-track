import { describe, expect, it } from "vitest";
import { detectarPedidoEsic, detectarTipoDocumentoIgnorado } from "./protocolo-extract.shared";

describe("detectarPedidoEsic", () => {
  it("identifica notificações com e-SIC e número de pedido", () => {
    expect(detectarPedidoEsic("Pedido de e-SIC 026/2026 recebido")).toBe(true);
  });

  it("aceita variações de grafia e pedido de acesso à informação", () => {
    expect(detectarPedidoEsic("e SIC 026/2026")).toBe(true);
    expect(detectarPedidoEsic("Pedido de acesso à informação recebido")).toBe(true);
    expect(detectarPedidoEsic("Pedido de LAI 026/2026")).toBe(true);
  });

  it("não classifica uma notificação comum de Ouvidoria como e-SIC", () => {
    expect(detectarPedidoEsic("Nova Ouvidoria recebida — Iluminação e Energia")).toBe(false);
  });
});

describe("detectarTipoDocumentoIgnorado", () => {
  it("identifica Memorando, Circular e Ofício pelo assunto", () => {
    expect(detectarTipoDocumentoIgnorado("Memorando 23.814/2026 recebido")).toBe("memorando");
    expect(detectarTipoDocumentoIgnorado("Circular 12/2026 recebida")).toBe("circular");
    expect(detectarTipoDocumentoIgnorado("Ofício 45/2026 recebido")).toBe("oficio");
  });

  it("aceita prefixo de resposta/encaminhamento", () => {
    expect(detectarTipoDocumentoIgnorado("Re: Memorando 1/2026 recebido")).toBe("memorando");
  });

  it("não ignora Ouvidoria nem e-SIC", () => {
    expect(detectarTipoDocumentoIgnorado("Ouvidoria 4.172/2026 recebida")).toBe(null);
    expect(detectarTipoDocumentoIgnorado("Pedido de e-SIC 026/2026 recebido")).toBe(null);
    expect(detectarTipoDocumentoIgnorado("")).toBe(null);
  });
});
