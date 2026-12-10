import { describe, expect, it } from "vitest";
import { origemImportacaoLegado } from "./protocolos-antigos-import.functions";

// Regra IPM (decisão do usuário, 2026-12-10): a primeira ouvidoria no 1Doc é
// a 597/2026; <597/2026 e todo 2025 ou antes são do IPM.
describe("origemImportacaoLegado", () => {
  it("marca 2025 como IPM", () => {
    expect(origemImportacaoLegado(2025, 32, "Brusque")).toBe("ipm:Brusque");
    expect(origemImportacaoLegado(2025, 1838, "Saúde")).toBe("ipm:Saúde");
  });
  it("marca 2026 abaixo de 597 como IPM", () => {
    expect(origemImportacaoLegado(2026, 1, "Brusque")).toBe("ipm:Brusque");
    expect(origemImportacaoLegado(2026, 596, "Saúde")).toBe("ipm:Saúde");
  });
  it("mantém 2026 a partir de 597 como legado do 1Doc", () => {
    expect(origemImportacaoLegado(2026, 597, "Brusque")).toBe("antigo:Brusque");
    expect(origemImportacaoLegado(2026, 1029, "Brusque")).toBe("antigo:Brusque");
  });
});
