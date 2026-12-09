/** Lógica pura do resumo executivo da tela de Relatórios.
 *
 * As funções aqui não tocam em rede, banco ou DOM: recebem os números já
 * calculados pela página e devolvem frases curtas e objetivas em pt-BR.
 * Nada é inventado — todo destaque vem dos dados de entrada.
 */

const MESES_FULL = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Variação percentual de `atual` em relação a `anterior`.
 * Retorna null quando não há base de comparação (anterior é 0). */
export function variacaoPercentual(atual: number, anterior: number): number | null {
  if (anterior === 0) return null;
  return ((atual - anterior) / anterior) * 100;
}

/** Formata uma variação para exibição: "▲ 12,5%", "▼ 3,0%" ou "—" sem base. */
export function formatarVariacao(variacao: number | null): string {
  if (variacao === null || !Number.isFinite(variacao)) return "—";
  const seta = variacao > 0 ? "▲" : variacao < 0 ? "▼" : "=";
  const valor = Math.abs(variacao).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  return `${seta} ${valor}%`;
}

export interface ResumoExecutivoEntrada {
  total: number;
  concluidos: number;
  abertos: number;
  vencidos: number;
  porSecretaria: { nome: string; total: number }[];
  porCategoria: { label: string; total: number }[];
  /** Totais por mês, índice 0 = janeiro. */
  porMes: number[];
  maiorAtrasoDias: number;
}

/** Destaques objetivos do período, no máximo 5 frases curtas:
 * taxa de conclusão, secretaria de maior volume, categoria predominante,
 * mês de pico e situação das atrasadas. Com total zero, devolve uma única
 * frase informando que não há protocolos no período. */
export function resumoExecutivo(entrada: ResumoExecutivoEntrada): string[] {
  const { total, concluidos, vencidos, porSecretaria, porCategoria, porMes, maiorAtrasoDias } = entrada;
  if (total <= 0) return ["Sem protocolos no período selecionado."];

  const destaques: string[] = [];
  const pct = (v: number) => ((v / total) * 100).toFixed(0);

  const taxaConclusao = (concluidos / total) * 100;
  destaques.push(
    `${taxaConclusao.toFixed(0)}% dos protocolos foram concluídos (${concluidos} de ${total}).`,
  );

  const topSecretaria = [...porSecretaria]
    .filter(s => s.total > 0)
    .sort((a, b) => b.total - a.total)[0];
  if (topSecretaria) {
    destaques.push(
      `Maior volume: ${topSecretaria.nome}, com ${topSecretaria.total} protocolos (${pct(topSecretaria.total)}% do total).`,
    );
  }

  const topCategoria = [...porCategoria]
    .filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total)[0];
  if (topCategoria) {
    destaques.push(
      `Categoria predominante: ${topCategoria.label} (${topCategoria.total}, ${pct(topCategoria.total)}%).`,
    );
  }

  let picoIndice = -1;
  let picoValor = 0;
  porMes.forEach((v, i) => {
    if (v > picoValor) {
      picoValor = v;
      picoIndice = i;
    }
  });
  if (picoIndice >= 0 && picoValor > 0) {
    destaques.push(`Mês de pico: ${MESES_FULL[picoIndice]}, com ${picoValor} protocolos.`);
  }

  if (vencidos > 0) {
    destaques.push(
      maiorAtrasoDias > 0
        ? `${vencidos} protocolo(s) vencido(s) — maior atraso de ${maiorAtrasoDias} dias.`
        : `${vencidos} protocolo(s) vencido(s).`,
    );
  } else {
    destaques.push("Nenhum protocolo vencido no período.");
  }

  return destaques.slice(0, 5);
}
