import type { MapDepartment } from "./map-departments";

/**
 * Cores dos pinos por categoria (iguais às cores dos selos em src/lib/prazo.ts).
 * Preto = denúncia, amarelo = solicitação, vermelho = reclamação.
 */
export const CATEGORIA_COLORS: Record<string, { fill: string; label: string }> = {
  elogio:            { fill: "#16a34a", label: "Elogio" },              // green-600
  reclamacao:        { fill: "#dc2626", label: "Reclamação" },          // red-600
  pedido_informacao: { fill: "#9333ea", label: "Pedido de informação"}, // purple-600
  esic:              { fill: "#0f766e", label: "Pedido e-SIC" },
  denuncia:          { fill: "#000000", label: "Denúncia" },
  solicitacao:       { fill: "#facc15", label: "Solicitação" },         // yellow-400
  outros:            { fill: "#94a3b8", label: "Outros" },              // slate-400
};

export function corCategoria(categoria?: string | null) {
  return CATEGORIA_COLORS[categoria ?? "outros"] ?? CATEGORIA_COLORS.outros;
}

/** Qual pino individual um protocolo recebe no mapa. */
export type TipoPinoProtocolo = "vigilancia" | "obras" | "padrao";

/**
 * No mapa da Vigilância (`pinosIndividuais`) todo protocolo ganha o pino da
 * Vigilância; fora dele, Obras mantém o pino marrom e o restante usa o pino
 * padrão colorido pela categoria.
 */
export function tipoPinoProtocolo(
  mapDepartment: MapDepartment | null | undefined,
  pinosIndividuais: boolean,
): TipoPinoProtocolo {
  if (pinosIndividuais) return "vigilancia";
  if (mapDepartment === "obras") return "obras";
  return "padrao";
}

// Verde do desenho da Vigilância Sanitária (prancheta, fachada e lupa).
const VERDE_ESCURO = "#14532d";
const VERDE = "#16a34a";

/** Contorno da gota do pino padrão (30×42), compartilhado pelos dois pinos. */
export const PIN_PATH_D =
  "M15 1 C7 1 1 7 1 15 C1 25 15 41 15 41 C15 41 29 25 29 15 C29 7 23 1 15 1 Z";

/**
 * Pino da Vigilância Sanitária: mesmo formato (30×42) e mesma cor de
 * categoria do pino padrão, com o desenho enviado pelo usuário dentro do
 * círculo branco — prancheta (cruz + checks), fachada de loja e lupa.
 * Sem o texto "Vigilância Sanitária" (ilegível nesse tamanho) e sem o fundo
 * preto/brilho da imagem original (fundo transparente para o mapa).
 */
export function vigilanciaPinSvg(categoria?: string | null): string {
  const c = corCategoria(categoria);
  const stroke = c.fill === "#facc15" ? "#000" : "#fff";
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42" style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35));">
      <path d="${PIN_PATH_D}"
        fill="${c.fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="15" cy="14" r="9.5" fill="#fff"/>
      <g>
        <rect x="8.6" y="7.8" width="7.2" height="10.6" rx="1.1" fill="#fff" stroke="${VERDE_ESCURO}" stroke-width="1.1"/>
        <rect x="11.3" y="7" width="2.6" height="1.6" rx="0.8" fill="${VERDE_ESCURO}"/>
        <path d="M11.6 9.9 h1.2 v0.9 h1.1 v1.2 h-1.1 v1.3 h-1.2 v-1.3 h-1.1 v-1.2 h1.1 z" fill="${VERDE}"/>
        <path d="M10.2 14.9 l0.9 0.9 l1.7 -1.9" fill="none" stroke="${VERDE}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M10.2 17.1 l0.9 0.9 l1.7 -1.9" fill="none" stroke="${VERDE}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="16.6" y="8.4" width="7.8" height="1.5" rx="0.7" fill="${VERDE_ESCURO}"/>
        <circle cx="18" cy="11" r="1.3" fill="${VERDE_ESCURO}"/>
        <circle cx="20.5" cy="11" r="1.3" fill="${VERDE_ESCURO}"/>
        <circle cx="23" cy="11" r="1.3" fill="${VERDE_ESCURO}"/>
        <rect x="17.2" y="11.8" width="6.8" height="6.8" fill="#fff" stroke="${VERDE_ESCURO}" stroke-width="1.1"/>
        <rect x="20.6" y="13.2" width="2.2" height="2.8" fill="${VERDE}"/>
        <circle cx="20.8" cy="19.8" r="3.2" fill="#fff" stroke="${VERDE_ESCURO}" stroke-width="1.4"/>
        <line x1="23.3" y1="22.2" x2="24.8" y2="23.7" stroke="${VERDE_ESCURO}" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    </svg>`;
}
