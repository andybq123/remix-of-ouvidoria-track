/**
 * Versão da dashboard (?v=, mesmo padrão do /bi).
 *
 * v1 (padrão): a dashboard exatamente como está hoje, sem os indicadores
 * de gargalo. v2: a mesma dashboard + as seções "Onde está travado" e
 * "Como cada secretaria está respondendo". Parâmetro ausente ou inválido
 * cai em v1. A troca atualiza o ?v= na URL (replaceState, sem recarregar
 * a página), então a versão pode ser compartilhada e favoritada.
 */

/** Versão da dashboard: v1 é o layout atual, v2 soma os indicadores de gargalo. */
export type DashboardVersao = "v1" | "v2";

/** "v2" só quando o parâmetro é exatamente "v2"; qualquer outro valor (ou ausência) cai em v1. */
export function parseVersaoDashboard(v: string | null | undefined): DashboardVersao {
  return v === "v2" ? "v2" : "v1";
}

/** Lê o ?v= da URL (mesmo padrão do /bi); sem janela (SSR) assume v1. */
export function lerVersaoDashboardDaUrl(): DashboardVersao {
  if (typeof window === "undefined") return "v1";
  return parseVersaoDashboard(new URLSearchParams(window.location.search).get("v"));
}

/**
 * Troca a versão atualizando o ?v= sem recarregar (replaceState, mesmo
 * padrão do /bi); v1 remove o parâmetro da URL.
 */
export function trocarVersaoDashboardNaUrl(v: DashboardVersao): void {
  const url = new URL(window.location.href);
  if (v === "v1") url.searchParams.delete("v");
  else url.searchParams.set("v", v);
  window.history.replaceState(null, "", url);
}
