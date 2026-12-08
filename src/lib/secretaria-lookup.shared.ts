// Busca de secretaria por sigla ou nome — usada pelo fallback de ingestão
// (mapa assunto → secretaria) e por qualquer lookup que precise sobreviver
// a renomeadas de nome: casa primeiro pela sigla e depois pelo nome
// completo (após normalização, sem acentos e sem caixa alta).
// Puro e sem imports de servidor, para poder ser testado sem mocks.

export type SecretariaRegistro = {
  id: string;
  nome: string;
  sigla: string | null;
};

function norm(s: string | null | undefined): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/\s+/g, " ")
    .trim();
}

export function buscarSecretariaPorAlvo(
  secretarias: SecretariaRegistro[],
  alvo: string,
): SecretariaRegistro | null {
  const alvoNorm = norm(alvo);
  if (!alvoNorm) return null;
  return (
    secretarias.find((s) => s.sigla && norm(s.sigla) === alvoNorm) ??
    secretarias.find((s) => norm(s.nome) === alvoNorm) ??
    null
  );
}
