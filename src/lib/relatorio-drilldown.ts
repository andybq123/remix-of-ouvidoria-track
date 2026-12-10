import { CATEGORIAS_RELATORIO, categoriaRelatorio } from "./categorias-relatorio";
import { situacaoProtocolo } from "./prazo";

// Filtros do drill-down da tela de relatório por secretaria: cada agregado
// clicável (cartão, fatia/barra de gráfico, célula ou chip da tabela
// tipo × unidade) vira um filtro exato sobre o conjunto já carregado em
// memória — sem nova consulta. O título e a lista do diálogo derivam do
// mesmo filtro, para o número do agregado e o da lista nunca divergirem.

export type DrilldownStatus = "abertos" | "concluidos" | "vencidos" | "noPrazo";

export type DrilldownFiltro =
  | { kind: "todos" }
  | { kind: "status"; status: DrilldownStatus }
  | { kind: "categoria"; categoria: string }
  | { kind: "categoria-status"; categoria: string; status: "concluidos" | "abertos" | "vencidos" }
  | { kind: "categoria-unidade"; categoria: string; unidade: string }
  | { kind: "unidade"; unidade: string }
  | { kind: "unidades"; unidades: string[] }
  | { kind: "mes"; mesKey: string }
  | { kind: "unidade-mes"; unidade: string; mesKey: string; status: "todos" | "concluidos" }
  | { kind: "assunto"; assunto: string };

export const MESES_ABREV_PT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_PT = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** Nome da unidade como a tela de relatório exibe: nome do local, "Sem unidade" sem local, "—" quando o local não existe mais no cadastro. */
export function nomeUnidadeProtocolo(p: any, locaisMap: Map<string, string>): string {
  const localId = (p as any)?.local_id as string | null | undefined;
  if (!localId) return "Sem unidade";
  return locaisMap.get(localId) ?? "—";
}

function bateStatus(p: any, status: DrilldownStatus): boolean {
  if (status === "concluidos") return p.status === "concluido";
  if (p.status === "concluido") return false;
  const vencido = situacaoProtocolo(p as any).situacao === "vencido";
  if (status === "abertos") return true;
  if (status === "vencidos") return vencido;
  return !vencido; // noPrazo
}

export function filtrarProtocolosDrilldown(
  protocolos: any[],
  filtro: DrilldownFiltro,
  locaisMap: Map<string, string>,
): any[] {
  const unidade = (p: any) => nomeUnidadeProtocolo(p, locaisMap);
  switch (filtro.kind) {
    case "todos":
      return [...protocolos];
    case "status":
      return protocolos.filter((p) => bateStatus(p, filtro.status));
    case "categoria":
      return protocolos.filter((p) => categoriaRelatorio(p.tipo, p.categoria) === filtro.categoria);
    case "categoria-status":
      return protocolos.filter(
        (p) => categoriaRelatorio(p.tipo, p.categoria) === filtro.categoria && bateStatus(p, filtro.status),
      );
    case "categoria-unidade":
      return protocolos.filter(
        (p) => categoriaRelatorio(p.tipo, p.categoria) === filtro.categoria && unidade(p) === filtro.unidade,
      );
    case "unidade":
      return protocolos.filter((p) => unidade(p) === filtro.unidade);
    case "unidades":
      return protocolos.filter((p) => filtro.unidades.includes(unidade(p)));
    case "mes":
      return protocolos.filter((p) => String(p.data_abertura ?? "").startsWith(filtro.mesKey));
    case "unidade-mes":
      return protocolos.filter(
        (p) =>
          unidade(p) === filtro.unidade &&
          String(p.data_abertura ?? "").startsWith(filtro.mesKey) &&
          (filtro.status === "todos" || p.status === "concluido"),
      );
    case "assunto":
      return protocolos.filter((p) => ((p.assunto ?? "—").trim() || "—") === filtro.assunto);
  }
}

export function rotuloCategoriaDrilldown(valor: string): string {
  return CATEGORIAS_RELATORIO.find((c) => c.value === valor)?.label ?? valor;
}

/** Valor da categoria a partir do rótulo exibido no gráfico/tabela (ex.: "e-SIC" → "esic"). */
export function categoriaValorPorRotulo(rotulo: string): string | null {
  return CATEGORIAS_RELATORIO.find((c) => c.label === rotulo)?.value ?? null;
}

/** "2026-03" → "Março/2026". */
export function rotuloMesChave(mesKey: string): string {
  const [a, m] = mesKey.split("-");
  const idx = Number(m) - 1;
  return idx >= 0 && idx < 12 ? `${MESES_PT[idx]}/${a}` : mesKey;
}

/** Mês abreviado do gráfico ("Mar") → chave "YYYY-MM" do ano informado. */
export function mesKeyDoMesAbreviado(abreviado: string, ano: number): string | null {
  const idx = MESES_ABREV_PT.indexOf(abreviado);
  return idx < 0 ? null : `${ano}-${String(idx + 1).padStart(2, "0")}`;
}

const ROTULO_STATUS: Record<DrilldownStatus, string> = {
  abertos: "Abertos",
  concluidos: "Concluídos",
  vencidos: "Vencidos",
  noPrazo: "No prazo",
};

/** Título base do diálogo de drill-down (o diálogo acrescenta " (N)"). */
export function tituloDrilldown(filtro: DrilldownFiltro): string {
  switch (filtro.kind) {
    case "todos":
      return "Todos os protocolos";
    case "status":
      return ROTULO_STATUS[filtro.status];
    case "categoria":
      return rotuloCategoriaDrilldown(filtro.categoria);
    case "categoria-status":
      return `${rotuloCategoriaDrilldown(filtro.categoria)} — ${ROTULO_STATUS[filtro.status]}`;
    case "categoria-unidade":
      return `${rotuloCategoriaDrilldown(filtro.categoria)} — ${filtro.unidade}`;
    case "unidade":
      return filtro.unidade;
    case "unidades":
      return `Outras unidades (${filtro.unidades.length})`;
    case "mes":
      return rotuloMesChave(filtro.mesKey);
    case "unidade-mes":
      return `${filtro.unidade} — ${rotuloMesChave(filtro.mesKey)}${filtro.status === "concluidos" ? " — Concluídos" : ""}`;
    case "assunto":
      return filtro.assunto;
  }
}
