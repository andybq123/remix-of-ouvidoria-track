/** Tipos e helpers compartilhados pelas versões do painel de BI (/bi). */

export type BiStats = {
  gerado_em: string;
  mes_selecionado: string | null;
  totais: {
    total: number;
    abertas: number;
    em_andamento: number;
    concluidas: number;
    atrasadas: number;
  };
  por_status: { status: string; total: number }[];
  por_tipo: { tipo: string; total: number }[];
  por_secretaria: {
    nome: string;
    sigla: string | null;
    total: number;
    concluidas: number;
    reclamacoes: number;
    atrasadas: number;
  }[];
  por_mes: { mes: string; total: number; concluidas: number }[];
  por_local: { nome: string; total: number }[];
  por_bairro: { nome: string; total: number }[];
  sem_bairro: number;
  por_mes_bairro: { mes: string; bairro: string; total: number }[];
  obras_por_bairro: {
    bairro: string;
    total: number;
    atrasadas: number;
    lat: number | null;
    lng: number | null;
  }[];
  obras_sem_bairro: number;
  saude_locais: {
    nome: string;
    total: number;
    atrasadas: number;
    lat: number;
    lng: number;
  }[];
  saude_sem_ponto: number;
  /** Faixas de dias para o prazo, só entre as em andamento. */
  vencimento: {
    vencidas: number;
    ate_20: number;
    ate_30: number;
    mais_30: number;
  };
  /** Quantidade de secretarias cadastradas no sistema. */
  total_secretarias: number;
};

export const MESES = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export function rotuloMes(mes: string) {
  const [ano, m] = mes.split("-");
  return `${MESES[Number(m) - 1]}/${ano.slice(2)}`;
}

export const TIPO_LABEL: Record<string, string> = {
  ouvidoria: "Ouvidoria",
  lai: "LAI",
  esic: "e-SIC",
};

/** Últimos 12 meses (YYYY-MM), do atual para trás. */
export function ultimosMeses(): string[] {
  const out: string[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = 0; i < 12; i++) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    d.setMonth(d.getMonth() - 1);
  }
  return out;
}

/** Percentual com 1 casa decimal, sem NaN quando o total é 0. */
export function pct(parte: number, total: number) {
  return total > 0 ? (parte / total) * 100 : 0;
}
