import { describe, expect, it } from "vitest";
import {
  CATEGORIA_COLORS,
  corCategoria,
  tipoPinoProtocolo,
  vigilanciaPinSvg,
  PIN_PATH_D,
} from "./pino-vigilancia";

describe("corCategoria", () => {
  it("preserva as cores atuais de todas as categorias", () => {
    expect(corCategoria("denuncia").fill).toBe("#000000");
    expect(corCategoria("solicitacao").fill).toBe("#facc15");
    expect(corCategoria("reclamacao").fill).toBe("#dc2626");
    expect(corCategoria("elogio").fill).toBe("#16a34a");
    expect(corCategoria("pedido_informacao").fill).toBe("#9333ea");
    expect(corCategoria("esic").fill).toBe("#0f766e");
  });

  it("categoria ausente ou desconhecida cai em outros", () => {
    expect(corCategoria(null)).toBe(CATEGORIA_COLORS.outros);
    expect(corCategoria(undefined)).toBe(CATEGORIA_COLORS.outros);
    expect(corCategoria("inexistente")).toBe(CATEGORIA_COLORS.outros);
  });
});

describe("vigilanciaPinSvg", () => {
  it("tem o mesmo tamanho e o mesmo contorno do pino padrão", () => {
    const svg = vigilanciaPinSvg("reclamacao");
    expect(svg).toContain('width="30" height="42"');
    expect(svg).toContain(`d="${PIN_PATH_D}"`);
  });

  it("pinta a gota com a cor da categoria e mantém a borda legível", () => {
    expect(vigilanciaPinSvg("reclamacao")).toContain('fill="#dc2626" stroke="#fff"');
    expect(vigilanciaPinSvg("denuncia")).toContain('fill="#000000" stroke="#fff"');
    expect(vigilanciaPinSvg("solicitacao")).toContain('fill="#facc15" stroke="#000"');
    expect(vigilanciaPinSvg("elogio")).toContain('fill="#16a34a" stroke="#fff"');
    expect(vigilanciaPinSvg("pedido_informacao")).toContain('fill="#9333ea" stroke="#fff"');
  });

  it("traz o desenho da Vigilância (prancheta, fachada e lupa) no círculo branco", () => {
    const svg = vigilanciaPinSvg("solicitacao");
    expect(svg).toContain('<circle cx="15" cy="14" r="9.5" fill="#fff"/>');
    // prancheta com cruz e checks
    expect(svg).toContain('rect x="8.6" y="7.8"');
    expect(svg).toContain('M11.6 9.9 h1.2');
    expect(svg).toContain('M10.2 14.9 l0.9 0.9 l1.7 -1.9');
    // fachada: toldo + corpo + porta (a porta fica acima da lupa)
    expect(svg).toContain('rect x="16.6" y="8.4"');
    expect(svg).toContain('rect x="17.2" y="11.8"');
    expect(svg).toContain('rect x="20.6" y="13.2"');
    // lupa: lente + haste
    expect(svg).toContain('<circle cx="20.8" cy="19.8" r="3.2"');
    expect(svg).toContain('x1="23.3" y1="22.2"');
  });

  it("não traz o texto nem o fundo da imagem original", () => {
    const svg = vigilanciaPinSvg("reclamacao");
    expect(svg).not.toContain("Vigilância");
    expect(svg).not.toContain("Sanitária");
    expect(svg).not.toContain("black");
    expect(svg).not.toMatch(/<rect[^>]*width="30"[^>]*height="42"/);
  });
});

describe("tipoPinoProtocolo", () => {
  it("no mapa da Vigilância todo protocolo ganha o pino da Vigilância", () => {
    expect(tipoPinoProtocolo("saude", true)).toBe("vigilancia");
    expect(tipoPinoProtocolo("obras", true)).toBe("vigilancia");
    expect(tipoPinoProtocolo(null, true)).toBe("vigilancia");
  });

  it("fora do mapa da Vigilância, Obras mantém o pino marrom e o resto usa o padrão", () => {
    expect(tipoPinoProtocolo("obras", false)).toBe("obras");
    expect(tipoPinoProtocolo("saude", false)).toBe("padrao");
    expect(tipoPinoProtocolo(null, false)).toBe("padrao");
    expect(tipoPinoProtocolo(undefined, false)).toBe("padrao");
  });
});
