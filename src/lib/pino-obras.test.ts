import { describe, it, expect } from "vitest";
import { corBordaObras, obrasPinSvg } from "./pino-obras";

describe("pino do Obras", () => {
  it("borda vermelha quando atrasada, azul quando em andamento, cinza quando concluída", () => {
    expect(corBordaObras(true, "em_andamento")).toBe("#dc2626");
    expect(corBordaObras(false, "em_andamento")).toBe("#2563eb");
    expect(corBordaObras(false, "aberto")).toBe("#2563eb");
    expect(corBordaObras(true, "concluido")).toBe("#94a3b8");
    expect(corBordaObras(false, "concluido")).toBe("#94a3b8");
    expect(corBordaObras(null, null)).toBe("#2563eb");
  });

  it("usa a borda da situação e o preenchimento laranja do desenho", () => {
    const atrasada = obrasPinSvg(true, "em_andamento");
    expect(atrasada).toContain('stroke="#dc2626"');
    expect(atrasada).toContain('fill="#f97316"');
    expect(obrasPinSvg(false, "em_andamento")).toContain('stroke="#2563eb"');
    expect(obrasPinSvg(false, "concluido")).toContain('stroke="#94a3b8"');
  });

  it("tem o formato 30×42 dos pinos atuais e nenhum texto visível", () => {
    const svg = obrasPinSvg(false, "em_andamento");
    expect(svg).toContain('width="30" height="42"');
    expect(svg).not.toContain("<text");
  });
});
