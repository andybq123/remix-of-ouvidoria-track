import { PIN_PATH_D } from "./pino-vigilancia";

// Laranja da gota e do cone; azul-marinho da escavadeira (desenho enviado pelo usuário).
const LARANJA = "#f97316";
const AZUL_MARINHO = "#0b2a4a";

/**
 * Cor da borda do pino do Obras por situação: vermelha = atrasada,
 * azul = em andamento, cinza = concluída.
 */
export function corBordaObras(atrasada?: boolean | null, status?: string | null): string {
  if (status === "concluido") return "#94a3b8"; // slate-400
  if (atrasada) return "#dc2626"; // red-600
  return "#2563eb"; // blue-600
}

/**
 * Pino do Obras: mesmo formato (30×42) dos pinos atuais, com o desenho
 * enviado pelo usuário dentro do círculo branco — escavadeira azul-marinho
 * e cone de trânsito laranja/branco. Sem o texto "OBRAS BRUSQUE"
 * (ilegível nesse tamanho) e sem os morros verdes da imagem original.
 * Só a borda muda por situação (vermelha = atrasada, azul = em
 * andamento, cinza = concluída); o preenchimento é sempre laranja.
 */
export function obrasPinSvg(atrasada?: boolean | null, status?: string | null): string {
  const borda = corBordaObras(atrasada, status);
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42" style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35));">
      <defs>
        <clipPath id="cone-obras">
          <path d="M18.6 12.8 L22.4 21.8 L14.8 21.8 Z"/>
        </clipPath>
      </defs>
      <path d="${PIN_PATH_D}"
        fill="${LARANJA}" stroke="${borda}" stroke-width="2"/>
      <circle cx="15" cy="14" r="9.5" fill="#fff"/>
      <g>
        <!-- escavadeira: esteira + cabine + braço + caçamba -->
        <rect x="6.8" y="17.6" width="9.2" height="3.2" rx="1.6" fill="${AZUL_MARINHO}"/>
        <circle cx="9.2" cy="19.2" r="0.9" fill="#fff"/>
        <rect x="7.8" y="12.8" width="6.4" height="4.4" rx="1" fill="${AZUL_MARINHO}"/>
        <rect x="12.4" y="13.6" width="1.5" height="2.4" fill="#fff"/>
        <line x1="14.2" y1="13.5" x2="20.8" y2="7.6" stroke="${AZUL_MARINHO}" stroke-width="2.1" stroke-linecap="round"/>
        <line x1="20.8" y1="7.6" x2="22.4" y2="12" stroke="${AZUL_MARINHO}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M22.4 12 L24.6 13.2 L24 15.4 L21.8 14.4 Z" fill="${AZUL_MARINHO}"/>
        <!-- cone de trânsito em primeiro plano -->
        <path d="M18.6 12.8 L22.4 21.8 L14.8 21.8 Z" fill="${LARANJA}" stroke="${LARANJA}" stroke-width="0.8" stroke-linejoin="round"/>
        <g clip-path="url(#cone-obras)">
          <rect x="14" y="15.7" width="9.2" height="1.3" fill="#fff"/>
          <rect x="14" y="18.5" width="9.2" height="1.3" fill="#fff"/>
        </g>
        <rect x="14.2" y="21.8" width="8.8" height="1.4" rx="0.7" fill="${LARANJA}"/>
      </g>
    </svg>`;
}
