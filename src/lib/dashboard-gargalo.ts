import { differenceInDays } from "date-fns";
import {
  estavaAtrasadoNaData,
  type StatusProtocolo,
  type TipoProtocolo,
} from "./prazo";

/**
 * Agregações da seção "Onde está travado" e da tabela "Como cada secretaria
 * está respondendo" da dashboard.
 *
 * Tudo é calculado em cima dos protocolos já carregados pela dashboard
 * (RPC dashboard_protocolos), sem nenhuma chamada nova ao banco e sem
 * recriar a regra de prazo: vencidas usam `estavaAtrasadoNaData` de
 * ./prazo, a mesma função do card "Atrasados".
 */

export type ProtocoloGargaloInput = {
  id: string;
  tipo: TipoProtocolo;
  status: StatusProtocolo;
  secretaria_id?: string | null;
  data_abertura: string;
  data_conclusao?: string | null;
  prorrogado: boolean;
  secretarias?: { nome: string; sigla?: string | null } | null;
};

export const SEM_SECRETARIA_ID = "none";
export const SEM_SECRETARIA_NOME = "Sem secretaria";

/** Nome de exibição da secretaria do protocolo (o formato compacto do
 * dashboard já traz `secretarias.nome`). */
export function nomeSecretaria(p: ProtocoloGargaloInput): string {
  return p.secretarias?.nome ?? SEM_SECRETARIA_NOME;
}

export function siglaSecretaria(p: ProtocoloGargaloInput): string | null {
  return p.secretarias?.sigla ?? null;
}

export function idSecretaria(p: ProtocoloGargaloInput): string {
  return p.secretaria_id ?? SEM_SECRETARIA_ID;
}

/** Ano do período selecionado na dashboard ("YYYY-MM" ou "all"). */
export function anoDoPeriodo(mes: string): number {
  if (mes === "all") return new Date().getFullYear();
  const ano = Number(mes.slice(0, 4));
  return Number.isFinite(ano) ? ano : new Date().getFullYear();
}

export type AtrasadasPorSecretariaLinha = {
  secretariaId: string;
  nome: string;
  sigla: string | null;
  qtd: number;
  /** Participação no total de vencidas (0–100). */
  pct: number;
};

/**
 * Agrupa as vencidas acumuladas por secretaria, do maior para o menor.
 * `atrasados` deve ser a lista já filtrada de vencidas (ex.: o
 * `atrasadosAcum` da dashboard). Retorna só as `limite` primeiras.
 */
export function agruparAtrasadasPorSecretaria(
  atrasados: ProtocoloGargaloInput[],
  limite = 8,
): { total: number; linhas: AtrasadasPorSecretariaLinha[] } {
  const porId = new Map<string, AtrasadasPorSecretariaLinha>();
  for (const p of atrasados) {
    const id = idSecretaria(p);
    const atual = porId.get(id) ?? {
      secretariaId: id,
      nome: nomeSecretaria(p),
      sigla: siglaSecretaria(p),
      qtd: 0,
      pct: 0,
    };
    atual.qtd += 1;
    porId.set(id, atual);
  }
  const total = atrasados.length;
  const linhas = [...porId.values()]
    .sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, "pt-BR"))
    .slice(0, limite)
    .map((l) => ({
      ...l,
      pct: total > 0 ? Math.round((l.qtd / total) * 1000) / 10 : 0,
    }));
  return { total, linhas };
}

/** Quantas vencidas acumuladas são e-SIC (prazo próprio de 20 dias). */
export function contarEsicVencidos(
  atrasados: ProtocoloGargaloInput[],
): number {
  return atrasados.filter((p) => p.tipo === "esic").length;
}

/**
 * Tempo médio de conclusão em dias (média de data_conclusao -
 * data_abertura dos concluídos com as duas datas). 0 quando não há
 * nenhum concluído com data — mesmo critério do SQL de validação.
 */
export function tempoMedioConclusao(
  protocolos: ProtocoloGargaloInput[],
): number {
  const dias = protocolos
    .filter(
      (p) =>
        p.status === "concluido" && p.data_conclusao && p.data_abertura,
    )
    .map((p) =>
      Math.max(
        0,
        differenceInDays(
          new Date(p.data_conclusao!),
          new Date(p.data_abertura),
        ),
      ),
    );
  if (dias.length === 0) return 0;
  const media = dias.reduce((a, b) => a + b, 0) / dias.length;
  return Math.round(media * 10) / 10;
}

export const PRAZO_LEGAL_OUVIDORIA_DIAS = 30;

export type DesempenhoSecretaria = {
  secretariaId: string;
  nome: string;
  sigla: string | null;
  total: number;
  concluidos: number;
  /** Taxa de conclusão em % (0–100, 1 casa decimal). */
  taxa: number;
  /** Tempo médio de conclusão em dias (1 casa decimal). */
  tempoMedio: number;
  /** Dias acima do prazo legal de 30 dias (0 quando dentro do prazo). */
  acimaPrazoDias: number;
};

/**
 * Desempenho por secretaria no período dado (ex.: todos os protocolos
 * abertos no ano). Retorna só as `limite` secretarias de maior volume.
 */
export function desempenhoPorSecretaria(
  protocolos: ProtocoloGargaloInput[],
  limite = 8,
): { total: number; linhas: DesempenhoSecretaria[] } {
  const porId = new Map<
    string,
    { nome: string; sigla: string | null; itens: ProtocoloGargaloInput[] }
  >();
  for (const p of protocolos) {
    const id = idSecretaria(p);
    const atual = porId.get(id) ?? {
      nome: nomeSecretaria(p),
      sigla: siglaSecretaria(p),
      itens: [],
    };
    atual.itens.push(p);
    porId.set(id, atual);
  }
  const linhas = [...porId.entries()]
    .map(([secretariaId, g]) => {
      const total = g.itens.length;
      const concluidos = g.itens.filter(
        (p) => p.status === "concluido",
      ).length;
      const taxa =
        total > 0 ? Math.round((concluidos / total) * 1000) / 10 : 0;
      const tempoMedio = tempoMedioConclusao(g.itens);
      const acimaPrazoDias =
        tempoMedio > PRAZO_LEGAL_OUVIDORIA_DIAS
          ? Math.round((tempoMedio - PRAZO_LEGAL_OUVIDORIA_DIAS) * 10) / 10
          : 0;
      return {
        secretariaId,
        nome: g.nome,
        sigla: g.sigla,
        total,
        concluidos,
        taxa,
        tempoMedio,
        acimaPrazoDias,
      };
    })
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"))
    .slice(0, limite);
  return { total: protocolos.length, linhas };
}

/** Filtra os protocolos abertos no ano dado (data_abertura "YYYY-..."). */
export function protocolosDoAno<T extends { data_abertura: string }>(
  protocolos: T[],
  ano: number,
): T[] {
  const prefixo = String(ano);
  return protocolos.filter((p) =>
    String(p.data_abertura ?? "").startsWith(prefixo),
  );
}

/** Reaproveita a regra canônica de vencida acumulada de ./prazo. */
export function estaAtrasadoNaData(
  p: ProtocoloGargaloInput,
  refDate: Date,
): boolean {
  return estavaAtrasadoNaData(p as any, refDate).atrasado;
}
