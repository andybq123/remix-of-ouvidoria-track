import { describe, expect, it } from "vitest";
import {
  lerVersaoDashboardDaUrl,
  parseVersaoDashboard,
} from "./dashboard-versao";

describe("parseVersaoDashboard (?v= da dashboard)", () => {
  it("aceita v2", () => {
    expect(parseVersaoDashboard("v2")).toBe("v2");
  });

  it("v1 explícito continua v1", () => {
    expect(parseVersaoDashboard("v1")).toBe("v1");
  });

  it("ausência de parâmetro cai em v1", () => {
    expect(parseVersaoDashboard(null)).toBe("v1");
    expect(parseVersaoDashboard(undefined)).toBe("v1");
    expect(parseVersaoDashboard("")).toBe("v1");
  });

  it("qualquer valor inválido cai em v1", () => {
    expect(parseVersaoDashboard("v3")).toBe("v1");
    expect(parseVersaoDashboard("V2")).toBe("v1");
    expect(parseVersaoDashboard("v2 ")).toBe("v1");
    expect(parseVersaoDashboard("nova")).toBe("v1");
  });
});

describe("lerVersaoDashboardDaUrl", () => {
  it("sem janela (SSR) assume v1", () => {
    // No ambiente de testes (node) não há window.
    expect(lerVersaoDashboardDaUrl()).toBe("v1");
  });
});
