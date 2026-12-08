import { describe, expect, it } from "vitest";
import { buscarSecretariaPorAlvo } from "./secretaria-lookup.shared";

// Regressão da padronização de siglas contra o organograma da PMB (2026-12-08):
// o lookup de ingestão (mapa assunto → secretaria) precisa continuar achando
// a secretaria depois da renomeada — pela sigla — e ainda aceitar o nome
// antigo como fallback.
describe("buscarSecretariaPorAlvo", () => {
  const secretarias = [
    {
      id: "32bd802f-dce9-4331-ad65-a3b9923212a7",
      nome: "FUNDEMA - FUNDAÇÃO MUNICIPAL DE MEIO AMBIENTE",
      sigla: "FUNDEMA",
    },
    {
      id: "72e79453-1e2f-4354-bd8c-fc7ce3cd73e8",
      nome: "COPPEASM - COMISSÃO PERMANENTE DE PREVENÇÃO E ENFRENTAMENTO AO ASSÉDIO SEXUAL E MORAL",
      sigla: "COPPEASM",
    },
    {
      id: "22944b3f-d765-408d-bbc3-53e61e17519b",
      nome: "SAGE - SECRETARIA DE ADMINISTRAÇÃO E GESTÃO ESTRATÉGICA",
      sigla: "SAGE",
    },
  ];

  it("acha a FUNDEMA renomeada pela sigla", () => {
    expect(buscarSecretariaPorAlvo(secretarias, "FUNDEMA")?.id).toBe(
      "32bd802f-dce9-4331-ad65-a3b9923212a7",
    );
  });

  it("acha a COPPEASM renomeada pela sigla", () => {
    expect(buscarSecretariaPorAlvo(secretarias, "COPPEASM")?.id).toBe(
      "72e79453-1e2f-4354-bd8c-fc7ce3cd73e8",
    );
  });

  it("aceita o nome completo novo como fallback", () => {
    expect(
      buscarSecretariaPorAlvo(
        secretarias,
        "FUNDEMA - FUNDAÇÃO MUNICIPAL DE MEIO AMBIENTE",
      )?.id,
    ).toBe("32bd802f-dce9-4331-ad65-a3b9923212a7");
  });

  it("o nome antigo sozinho não resolve (a sigla é o caminho)", () => {
    // O mapa antigo de ingestão usava "FUNDEMA - FUNDAÇÃO MUNICIPAL DO MEIO
    // AMBIENTE"; depois da renomeada esse nome não casa mais — e não deve
    // retornar outra secretaria por engano. Quem resolve é a sigla.
    expect(
      buscarSecretariaPorAlvo(
        secretarias,
        "FUNDEMA - FUNDAÇÃO MUNICIPAL DO MEIO AMBIENTE",
      ),
    ).toBeNull();
  });

  it("acha por nome quando não há sigla", () => {
    expect(
      buscarSecretariaPorAlvo(secretarias, "SAGE - SECRETARIA DE ADMINISTRAÇÃO E GESTÃO ESTRATÉGICA")
        ?.id,
    ).toBe("22944b3f-d765-408d-bbc3-53e61e17519b");
  });

  it("retorna null quando não há sigla nem nome correspondente", () => {
    expect(buscarSecretariaPorAlvo(secretarias, "SECRETARIA INEXISTENTE")).toBeNull();
    expect(buscarSecretariaPorAlvo(secretarias, "")).toBeNull();
  });
});
