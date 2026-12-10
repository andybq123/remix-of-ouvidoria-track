import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ProtocoloDetailDialog } from "@/components/protocolo-detail-dialog";
import { OnedocAgentButton } from "@/components/onedoc-agent-button";
import { useOuvidorzinhoHabilitado } from "@/hooks/use-ouvidorzinho-habilitado";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { usePodeTriar } from "@/hooks/use-pode-triar";
import { idsOuvidorias1doc } from "@/lib/onedoc-batch";
import { situacaoProtocolo, calcularPrazo, estavaAtrasadoNaData, esteveAbertoNoPeriodo, endOfMonthOrNow, calcularSla, resumoOperacional, categoriaDoProtocolo, type CategoriaProtocolo } from "@/lib/prazo";
import {
  AlertTriangle, CheckCircle2, Clock, FileText, Smile,
  Timer, Download, MapPin, TrendingUp, Lightbulb, Building, ShieldCheck, Activity,
  ArrowUpRight, ArrowDownRight, Users, ThumbsUp, ThumbsDown, AlertCircle, BarChart3,
} from "lucide-react";
import { KpiCard, CAT_COLORS } from "@/components/kpi-card";
import { fetchAllPaginated } from "@/lib/fetch-all";
import { montarProtocolosDashboard } from "@/lib/dashboard-dados";
import {
  agruparAtrasadasPorSecretaria,
  anoDoPeriodo,
  contarEsicVencidos,
  desempenhoPorSecretaria,
  protocolosDoAno,
} from "@/lib/dashboard-gargalo";
import {
  CATEGORIAS_RELATORIO,
  categoriaRelatorio,
  contarPorCategoriaRelatorio,
} from "@/lib/categorias-relatorio";
import {
  lerVersaoDashboardDaUrl,
  trocarVersaoDashboardNaUrl,
  type DashboardVersao,
} from "@/lib/dashboard-versao";
import { sortProtocolosPorNumero } from "@/lib/sort-protocolos";
import { ManifestacoesMap, type SecretariaPoint, type LocalPoint } from "@/components/manifestacoes-map";
import { ChartTooltipContent } from "@/components/chart-tooltip";
import { Link, useNavigate } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { currentMonthValue, monthRange, monthOptionsContinuous, isInMonth, formatMonthLabel } from "@/lib/month-filter";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { format, startOfMonth, subMonths, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useRealtimeSync } from "@/hooks/realtime-sync-context";
import { MapDepartmentToggle } from "@/components/map-department-toggle";
import { mapDepartmentOf, matchesMapDepartment, filtrarProtocolosMapa, VIGILANCIA_LOCAL_ID, type MapDepartmentScope } from "@/lib/map-departments";
import { coberturaSaudeMapa, coberturaVigilanciaMapa } from "@/lib/map-health-coverage";

const DASHBOARD_COLUNAS =
  "id, numero, numero_esic, tipo, categoria, assunto, status, secretaria_id, local_id, solicitante, endereco, latitude, longitude, data_abertura, data_conclusao, data_prorrogacao, prorrogado, created_at, triagem_concluida_em, triagem_pendente, resolucao, url, origem, sigilo, responsavel_id, secretarias!protocolos_secretaria_id_fkey(nome, sigla, icone), locais!protocolos_local_id_fkey(nome), secretaria_responsaveis(nome)";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "Painel de gestão | OuviDesk" },
    { name: "description", content: "Indicadores, protocolos e mapas da Ouvidoria Municipal de Brusque." },
    { property: "og:title", content: "Painel de gestão | OuviDesk" },
    { property: "og:description", content: "Indicadores, protocolos e mapas da Ouvidoria Municipal de Brusque." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});


function fmtDuracao(horas: number): string {
  if (!Number.isFinite(horas) || horas < 0) return "—";
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  if (horas < 48) return `${horas.toFixed(1)} h`;
  return `${Math.round(horas / 24)} dias`;
}

/** Número com 1 casa decimal no formato pt-BR (ex.: 37,8). */
function fmt1(n: number): string {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function Dashboard() {
  const navigate = useNavigate();
  const podeTriar = usePodeTriar();
  const [drill, setDrill] = useState<{
    titleBase: string;
    predicate: (p: any) => boolean;
    source: "filtrados" | "all" | "acumulados";
    comFiltros?: boolean;
    // Só os drill-downs das seções novas paginam ("ver mais" a cada 100);
    // os drill-downs existentes continuam mostrando a lista inteira, como hoje.
    paginar?: boolean;
  } | null>(null);
  const [detail, setDetail] = useState<any | null>(null);
  // O painel carrega dados resumidos; ao abrir, busca o protocolo completo.
  const abrirDetalhe = async (p: any) => {
    if (!p?.id) return;
    const { data } = await supabase
      .from("protocolos")
      .select("*, secretarias!protocolos_secretaria_id_fkey(nome, sigla, icone), locais!protocolos_local_id_fkey(nome)")
      .eq("id", p.id)
      .maybeSingle();
    setDetail(data ? { ...p, ...data } : p);
  };
  const [mes, setMes] = useState<string>(currentMonthValue());
  // Versão da dashboard (?v=, mesmo padrão do /bi): v1 é a dashboard como
  // está hoje; v2 soma os indicadores de gargalo. Ausente ou inválido → v1.
  const [versao, setVersaoState] = useState<DashboardVersao>(lerVersaoDashboardDaUrl);
  function trocarVersao(v: DashboardVersao) {
    setVersaoState(v);
    trocarVersaoDashboardNaUrl(v);
  }
  const [mapScope, setMapScope] = useState<MapDepartmentScope>("saude");

  const { data: protocolosCompactos } = useQuery({
    // Uma só chamada em formato compacto (dashboard_protocolos); se falhar, cai na leitura antiga.
    queryKey: ["protocolos-dashboard"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("dashboard_protocolos" as any);
      if (!error && Array.isArray(data)) return { compacto: true as const, linhas: data as unknown[] };
      const linhas = await fetchAllPaginated((from, to) =>
        supabase
          .from("protocolos")
          .select(DASHBOARD_COLUNAS)
          // O prazo e a contabilização e-SIC começam no recebimento, não na triagem.
          .or("triagem_pendente.eq.false,tipo.eq.esic")
          .order("data_abertura", { ascending: false })
          .range(from, to),
      );
      return { compacto: false as const, linhas: linhas as unknown[] };
    },
  });

  const { data: triagemStats } = useQuery({
    queryKey: ["triagem-stats"],
    queryFn: async () => {
      const { count: pendentes } = await supabase
        .from("protocolos")
        .select("id", { count: "exact", head: true })
        .eq("triagem_pendente", true);
      const desdeIso = new Date(Date.now() - 30 * 86400000).toISOString();
      const { data: concluidas } = await supabase
        .from("protocolos")
        .select("created_at, triagem_concluida_em")
        .not("triagem_concluida_em", "is", null)
        .gte("triagem_concluida_em", desdeIso);
      const horas = (concluidas ?? [])
        .map((r: any) => (new Date(r.triagem_concluida_em).getTime() - new Date(r.created_at).getTime()) / 3600000)
        .filter((h) => h >= 0 && Number.isFinite(h));
      const media = horas.length ? horas.reduce((a, b) => a + b, 0) / horas.length : 0;
      const { data: maisAntiga } = await supabase
        .from("protocolos")
        .select("created_at")
        .eq("triagem_pendente", true)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      const esperaH = maisAntiga ? (Date.now() - new Date((maisAntiga as any).created_at).getTime()) / 3600000 : 0;
      return { pendentes: pendentes ?? 0, mediaHoras: media, esperaMaiorHoras: esperaH, amostra: horas.length };
    },
    refetchInterval: 60000,
  });

  const { data: secretarias = [] } = useQuery({
    queryKey: ["secretarias"],
    queryFn: async () => {
      const { data, error } = await supabase.from("secretarias").select("*").order("nome");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: locaisComCoord = [] } = useQuery({
    queryKey: ["locais-com-coordenadas"],
    queryFn: async () => (
      await supabase
        .from("locais")
        .select("id, nome, latitude, longitude, secretaria_id, secretarias(nome, sigla, icone)")
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order("nome")
    ).data ?? [],
  });

  const protocolos = useMemo<any[]>(() => {
    if (!protocolosCompactos) return [];
    return protocolosCompactos.compacto
      ? montarProtocolosDashboard(protocolosCompactos.linhas, secretarias as any[])
      : (protocolosCompactos.linhas as any[]);
  }, [protocolosCompactos, secretarias]);

  const enriched = useMemo(
    () => protocolos.map(p => ({ ...p, _s: situacaoProtocolo(p as any) })),
    [protocolos],
  );

  // IPM já está no banco (origem 'ipm*') — não fazer merge do JSON aqui.
  const allEnriched = useMemo(
    () => [...enriched].sort(sortProtocolosPorNumero),
    [enriched],
  );

  // Filtro de mês aplicado à maior parte das métricas. O gráfico
  // "Evolução por mês" continua usando todos os protocolos (precisa do histórico).
  const filtrados = useMemo(
    () => (mes === "all" ? allEnriched : allEnriched.filter(p => isInMonth(p.data_abertura, mes))),
    [allEnriched, mes],
  );
  // Atrasados ACUMULADOS até o fim do mês selecionado (ou até hoje se "all"/mês atual).
  // Considera todo o dataset, não só o filtrado por data_abertura.
  const refDateAtraso = useMemo(
    () => (mes === "all" ? new Date() : endOfMonthOrNow(mes)),
    [mes],
  );
  // Base acumulada dos mapas: o que estava aberto em algum momento do mês
  // selecionado — estoque do mês anterior + entradas do mês. Em "Todos os
  // meses" reduz-se a tudo, como hoje.
  const acumulados = useMemo(
    () => {
      if (mes === "all") return allEnriched;
      const { start } = monthRange(mes);
      return allEnriched.filter((p) => esteveAbertoNoPeriodo(p as any, start, refDateAtraso));
    },
    [allEnriched, mes, refDateAtraso],
  );
  // Vigilância: sem marcador da secretaria SMS — só o local da Vigilância.
  const mapSecretarias = useMemo(
    () => mapScope === "vigilancia"
      ? []
      : (secretarias as any[]).filter((s) => mapDepartmentOf(s) !== null && matchesMapDepartment(s, mapScope)),
    [secretarias, mapScope],
  );
  const mapDepartmentIds = useMemo(
    () => new Set(mapSecretarias.map((s: any) => s.id)),
    [mapSecretarias],
  );
  // Vigilância: só o local da Vigilância Sanitária (os demais locais da Saúde ficam fora).
  // Saúde: todos os locais da SMS, menos o da Vigilância — ele só aparece
  // no mapa da Vigilância, senão ficaria um marcador com 0 protocolos no mapa da Saúde.
  // No mapa da Vigilância o marcador da unidade não aparece (decisão 2026-12-04):
  // o componente suprime o local da Vigilância quando pinosIndividuais está ativo.
  const mapLocais = useMemo(
    () => (locaisComCoord as any[]).filter((l) => {
      if (mapScope === "vigilancia") return l.id === VIGILANCIA_LOCAL_ID;
      if (!mapDepartmentIds.has(l.secretaria_id)) return false;
      if (mapScope === "saude") return l.id !== VIGILANCIA_LOCAL_ID;
      return true;
    }),
    [locaisComCoord, mapDepartmentIds, mapScope],
  );
  const mapProtocolos = useMemo(
    // Acumulado: o mapa mostra o que estava aberto no mês selecionado
    // (estoque + entradas). Concluídas nunca entram no mapa (decisão do
    // usuário 2026-12-04); Obras mostra todas as em andamento.
    () => filtrarProtocolosMapa(acumulados, mapScope, mapDepartmentIds),
    [acumulados, mapScope, mapDepartmentIds],
  );
  const localCoordById = useMemo(
    () => new Map((locaisComCoord as any[]).map((l) => [l.id, { lat: l.latitude, lng: l.longitude }])),
    [locaisComCoord],
  );
  const coberturaSaude = useMemo(
    () => coberturaSaudeMapa(mapProtocolos.map(p => ({
      id: p.id,
      local_id: p.local_id,
      lat: p.latitude ?? localCoordById.get(p.local_id)?.lat ?? NaN,
      lng: p.longitude ?? localCoordById.get(p.local_id)?.lng ?? NaN,
      mapDepartment: mapDepartmentOf(p.secretarias ?? {}),
    })),),
    [mapProtocolos, localCoordById],
  );
  // Vigilância: sem absorção pela unidade — só as coordenadas próprias contam como localizada.
  const coberturaVigilancia = useMemo(
    () => coberturaVigilanciaMapa(mapProtocolos.map(p => ({
      id: p.id,
      lat: p.latitude ?? NaN,
      lng: p.longitude ?? NaN,
    }))),
    [mapProtocolos],
  );
  // Obras: localizada = tem coordenadas próprias ou o local tem coordenadas
  // (o ponto do mapa cai no local nesse caso); sem localização abre a lista.
  const coberturaObras = useMemo(
    () => {
      const semLocalizacao = mapProtocolos.filter((p: any) =>
        mapDepartmentOf(p.secretarias ?? {}) === "obras" &&
        (p.latitude == null || p.longitude == null) && !localCoordById.has(p.local_id));
      const totalObras = mapProtocolos.filter((p: any) => mapDepartmentOf(p.secretarias ?? {}) === "obras").length;
      return { semLocalizacao, localizadas: totalObras - semLocalizacao.length };
    },
    [mapProtocolos, localCoordById],
  );
  // Resumo operacional (motor de SLA único)
  // "Operação do dia" olha o prazo de hoje, independente do mês de abertura.
  const op = useMemo(() => resumoOperacional(allEnriched as any), [allEnriched]);
  const total = filtrados.length;
  const ativos = filtrados.filter(p => p.status !== "concluido");
  const concluidos = filtrados.filter(p => p.status === "concluido");
  const vencidos = ativos.filter(p => p._s.situacao === "vencido");
  const noPrazo = ativos.filter(p => p._s.situacao !== "vencido");

  // Atrasados ACUMULADOS até o fim do mês selecionado (ou até hoje se "all"/mês atual).
  // Considera todo o dataset, não só o filtrado por data_abertura.
  const atrasadosAcum = useMemo(
    () =>
      allEnriched
        .map(p => ({ p, r: estavaAtrasadoNaData(p as any, refDateAtraso) }))
        .filter(x => x.r.atrasado),
    [allEnriched, refDateAtraso],
  );
  // Total de protocolos abertos até refDate — base do percentual acumulado.
  const totalAcum = useMemo(
    () =>
      allEnriched.filter(p => {
        const d = new Date(p.data_abertura + "T00:00:00");
        return d <= refDateAtraso;
      }).length,
    [allEnriched, refDateAtraso],
  );
  const pctAtrasadosAcum =
    totalAcum > 0 ? ((atrasadosAcum.length / totalAcum) * 100).toFixed(2) : "0";

  // Prazo médio de resposta (dias) — entre data_abertura e data_conclusao
  const prazoMedio = useMemo(() => {
    const fechados = concluidos.filter(p => p.data_conclusao && p.data_abertura);
    if (fechados.length === 0) return 0;
    const soma = fechados.reduce(
      (acc, p) => acc + Math.max(0, differenceInDays(new Date(p.data_conclusao!), new Date(p.data_abertura))),
      0,
    );
    return Math.round((soma / fechados.length) * 10) / 10;
  }, [concluidos]);

  // Taxa de resolução no prazo: concluídos até a data final do prazo / concluídos
  const concluidoNoPrazo = (p: any) =>
    !!p.data_conclusao && !!p.data_abertura &&
    p.data_conclusao <= format(calcularPrazo({ tipo: p.tipo, data_abertura: p.data_abertura, prorrogado: !!p.prorrogado }).prazoFinal, "yyyy-MM-dd");
  const concluidosComData = concluidos.filter((p: any) => p.data_conclusao);
  const satisfacao = concluidosComData.length > 0
    ? Math.round((concluidosComData.filter(concluidoNoPrazo).length / concluidosComData.length) * 100)
    : 100;
  const pctConcluidos = total > 0 ? ((concluidos.length / total) * 100).toFixed(2) : "0";
  const pctAndamento = total > 0 ? ((ativos.length / total) * 100).toFixed(2) : "0";
  const pctAtrasados = total > 0 ? ((vencidos.length / total) * 100).toFixed(2) : "0";
  const slaNoPrazo = ativos.length > 0 ? Math.round((noPrazo.length / ativos.length) * 100) : 100;

  // Evolução por mês — últimos 6 meses (abertos no mês)
  const evolucao = useMemo(() => {
    const meses: { mes: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const inicio = startOfMonth(subMonths(new Date(), i));
      const fim = startOfMonth(subMonths(new Date(), i - 1));
      const qtd = allEnriched.filter(p => {
        const d = new Date(p.data_abertura + "T00:00:00");
        return d >= inicio && d < fim;
      }).length;
      meses.push({ mes: format(inicio, "MMM/yy", { locale: ptBR }), total: qtd });
    }
    return meses;
  }, [allEnriched]);

  // Distribuição por categoria (padrão dos relatórios: pedido de informação
  // conta como e-SIC, sem fatia separada)
  const categoriaData = useMemo(() => {
    const counts = contarPorCategoriaRelatorio(filtrados);
    return CATEGORIAS_RELATORIO.map(c => ({
      name: c.label,
      value: counts[c.value] ?? 0,
      color: CAT_COLORS[c.value],
    })).filter(d => d.value > 0);
  }, [filtrados]);

  // Top 10 assuntos
  const topAssuntos = useMemo(() => {
    const counts: Record<string, number> = {};
    filtrados.forEach(p => {
      const a = (p.assunto ?? "Outros").slice(0, 40);
      counts[a] = (counts[a] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([nome, qtd]) => ({ nome, qtd }))
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 10);
  }, [filtrados]);

  // Manifestações por secretaria
  const porSecretaria = useMemo(() => {
    return secretarias
      .map(s => {
        const qtd = filtrados.filter(p => p.secretaria_id === s.id).length;
        return { nome: s.sigla || s.nome.slice(0, 14), full: s.nome, qtd };
      })
      .filter(s => s.qtd > 0)
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 8);
  }, [filtrados, secretarias]);

  // Reclamações - Área da Saúde (por assunto)
  const reclamacoesSaude = useMemo(() => {
    const saudeIds = secretarias.filter(s => /sa[uú]de/i.test(s.nome)).map(s => s.id);
    const recs = filtrados.filter(
      p => p.secretaria_id != null && saudeIds.includes(p.secretaria_id) && categoriaDoProtocolo(p.tipo, p.categoria) === "reclamacao",
    );
    const counts: Record<string, number> = {};
    recs.forEach(p => {
      const a = (p.assunto ?? "Outros").slice(0, 30);
      counts[a] = (counts[a] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([nome, qtd]) => ({ nome, qtd }))
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 6);
  }, [filtrados, secretarias]);

  // Por unidade (local) na saúde
  const porUnidade = useMemo(() => {
    const saudeIds = secretarias.filter(s => /sa[uú]de/i.test(s.nome)).map(s => s.id);
    const counts: Record<string, number> = {};
    filtrados
      .filter(p => p.secretaria_id != null && saudeIds.includes(p.secretaria_id))
      .forEach(p => {
        const nome = (p as any).locais?.nome ?? "Sem unidade";
        counts[nome] = (counts[nome] ?? 0) + 1;
      });
    return Object.entries(counts)
      .map(([nome, qtd]) => ({ nome: nome.slice(0, 18), qtd }))
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 8);
  }, [filtrados, secretarias]);

  // Situação dos protocolos (donut)
  const situacaoData = [
    { name: "Em andamento", value: ativos.length, color: "hsl(217 91% 60%)" },
    { name: "Concluídos", value: concluidos.length, color: "hsl(142 71% 45%)" },
    { name: "Atrasados", value: vencidos.length, color: "hsl(0 84% 60%)" },
  ].filter(d => d.value > 0);

  // Concentração por região (top locais)
  const porRegiao = useMemo(() => {
    const counts: Record<string, number> = {};
    filtrados.forEach(p => {
      const nome = (p as any).locais?.nome ?? "Sem local";
      counts[nome] = (counts[nome] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([nome, qtd]) => ({ nome, qtd }))
      .sort((a, b) => b.qtd - a.qtd)
      .slice(0, 10);
  }, [filtrados]);

  // --- Indicadores de gargalo ("Onde está travado" e "Como cada secretaria
  // está respondendo") ---
  // O ano é o do mês selecionado ("all" usa o ano atual).
  const anoSelecionado = useMemo(() => anoDoPeriodo(mes), [mes]);

  // Atrasadas acumuladas até o fim do mês selecionado, por secretaria —
  // mesma base do card "Atrasados" acima.
  const atrasadasPorSec = useMemo(
    () => agruparAtrasadasPorSecretaria(atrasadosAcum.map((x) => x.p as any)),
    [atrasadosAcum],
  );
  const esicVencidos = useMemo(
    () => contarEsicVencidos(atrasadosAcum.map((x) => x.p as any)),
    [atrasadosAcum],
  );

  // Desempenho no ANO selecionado (não no mês): todos os protocolos
  // abertos no ano, por secretaria.
  const protocolosAno = useMemo(
    () => protocolosDoAno(allEnriched, anoSelecionado),
    [allEnriched, anoSelecionado],
  );
  const desempenho = useMemo(
    () => desempenhoPorSecretaria(protocolosAno as any),
    [protocolosAno],
  );

  // Achados do gargalo, calculados dos próprios agregados (nada fixo).
  const gargalo = useMemo(() => {
    const topAtrasadas = atrasadasPorSec.linhas[0] ?? null;
    const acimaPrazo = desempenho.linhas.filter((l) => l.acimaPrazoDias > 0);
    const lento =
      [...acimaPrazo].sort((a, b) => b.tempoMedio - a.tempoMedio)[0] ?? null;
    const melhorTaxa =
      [...desempenho.linhas].sort((a, b) => b.taxa - a.taxa)[0] ?? null;
    const maiorVolume = desempenho.linhas[0] ?? null;
    return { topAtrasadas, lento, acimaPrazoCount: acimaPrazo.length, melhorTaxa, maiorVolume };
  }, [atrasadasPorSec, desempenho]);

  const openDrill = (title: string, predicate: (p: any) => boolean, source: "filtrados" | "all" | "acumulados" = "filtrados") => {
    setDrill({ titleBase: title, predicate, source });
  };
  const openDrillDoDia = (title: string, predicate: (p: any) => boolean, comFiltros = false) => {
    setDrill({ titleBase: title, predicate, source: "all", comFiltros });
  };

  // Drill-downs das seções de gargalo (mesma base dos agregados acima).
  const abrirAtrasadasSecretaria = (secretariaId: string, nome: string) => {
    const ref = refDateAtraso;
    setDrill({
      titleBase: `Atrasadas · ${nome}`,
      predicate: (p: any) =>
        (p.secretaria_id ?? "none") === secretariaId &&
        estavaAtrasadoNaData(p as any, ref).atrasado,
      source: "all",
      comFiltros: true,
      paginar: true,
    });
  };
  const abrirDesempenhoSecretaria = (secretariaId: string, nome: string) => {
    setDrill({
      titleBase: `${nome} · ${anoSelecionado}`,
      predicate: (p: any) =>
        (p.secretaria_id ?? "none") === secretariaId &&
        String(p.data_abertura ?? "").startsWith(String(anoSelecionado)),
      source: "all",
      paginar: true,
    });
  };
  const abrirEsicVencidos = () => {
    const ref = refDateAtraso;
    setDrill({
      titleBase: "e-SIC vencidos",
      predicate: (p: any) =>
        p.tipo === "esic" && estavaAtrasadoNaData(p as any, ref).atrasado,
      source: "all",
      comFiltros: true,
      paginar: true,
    });
  };

  // Live-derived items for the drill dialog so concluding a protocol
  // updates the list without closing it.
  const drillItems = useMemo(() => {
    if (!drill) return [];
    const base = drill.source === "all" ? allEnriched : drill.source === "acumulados" ? acumulados : filtrados;
    return base.filter(drill.predicate);
  }, [drill, allEnriched, filtrados, acumulados]);
  const drillData = useMemo(
    () => (drill ? { title: `${drill.titleBase} (${drillItems.length})`, items: drillItems, comFiltros: !!drill.comFiltros, paginar: !!drill.paginar } : null),
    [drill, drillItems],
  );

  const opcoesMes = useMemo(
    // Intervalo contínuo: um mês sem abertura, mas com estoque acumulado, continua na lista.
    () => monthOptionsContinuous(allEnriched.map(p => p.data_abertura)),
    [allEnriched],
  );

  // Insights automáticos derivados das métricas do período
  const insights = useMemo(() => {
    const list: { icon: any; tone: string; text: React.ReactNode }[] = [];
    if (topAssuntos.length > 0 && total > 0) {
      const top = topAssuntos[0];
      const pct = Math.round((top.qtd / total) * 100);
      list.push({
        icon: Lightbulb,
        tone: "amber",
        text: <><span className="font-semibold">{top.nome}</span> representa <span className="font-semibold">{pct}%</span> das manifestações do período.</>,
      });
    }
    if (porSecretaria.length > 0 && total > 0) {
      const topSec = porSecretaria[0];
      const pct = Math.round((topSec.qtd / total) * 100);
      list.push({
        icon: Building,
        tone: "blue",
        text: <>Secretaria de <span className="font-semibold">{topSec.full}</span> concentra <span className="font-semibold">{topSec.qtd} protocolos ({pct}%)</span> do total.</>,
      });
    }
    list.push({
      icon: ShieldCheck,
      tone: vencidos.length === 0 ? "emerald" : "red",
      text: vencidos.length === 0
        ? <>Nenhum protocolo se encontra atrasado — todos estão dentro do prazo.</>
        : <><span className="font-semibold">{vencidos.length}</span> protocolo(s) em atraso requerem atenção imediata.</>,
    });
    if (prazoMedio > 0) {
      const meta = 5;
      const diff = Math.abs(Math.round(((prazoMedio - meta) / meta) * 100));
      const abaixo = prazoMedio <= meta;
      list.push({
        icon: Activity,
        tone: abaixo ? "emerald" : "orange",
        text: abaixo
          ? <>Tempo médio de resposta <span className="font-semibold">{diff}% abaixo da meta</span> ({prazoMedio} dias vs {meta} dias).</>
          : <>Tempo médio de resposta <span className="font-semibold">{diff}% acima da meta</span> de {meta} dias ({prazoMedio} dias atual).</>,
      });
    }
    // Conclusão vs andamento
    if (total > 0) {
      const metaConclusao = 70;
      const pctConc = Math.round((concluidos.length / total) * 100);
      const acimaMeta = pctConc >= metaConclusao;
      list.push({
        icon: acimaMeta ? CheckCircle2 : AlertCircle,
        tone: acimaMeta ? "emerald" : "orange",
        text: <><span className="font-semibold">{pctConc}%</span> dos protocolos estão concluídos. Meta: {metaConclusao}%.</>,
      });
    }
    // Protocolos no prazo vs fora
    if (ativos.length > 0) {
      const pctNoPrazo = Math.round((noPrazo.length / ativos.length) * 100);
      list.push({
        icon: pctNoPrazo >= 80 ? ShieldCheck : AlertTriangle,
        tone: pctNoPrazo >= 80 ? "emerald" : "amber",
        text: <><span className="font-semibold">{pctNoPrazo}%</span> dos protocolos em andamento estão dentro do prazo.</>,
      });
    }
    // Reclamações vs elogios
    const reclamacoes = filtrados.filter(p => categoriaDoProtocolo(p.tipo, p.categoria) === "reclamacao").length;
    const elogios = filtrados.filter(p => categoriaDoProtocolo(p.tipo, p.categoria) === "elogio").length;
    if (reclamacoes + elogios > 0) {
      const ratio = elogios > 0 ? Math.round((elogios / (reclamacoes + elogios)) * 100) : 0;
      list.push({
        icon: ratio >= 50 ? ThumbsUp : ThumbsDown,
        tone: ratio >= 50 ? "emerald" : "amber",
        text: <><span className="font-semibold">{ratio}%</span> de aprovação entre elogios e reclamações ({elogios} elogios vs {reclamacoes} reclamações).</>,
      });
    }
    // Participação do cidadão (protocolos com localização)
    const comGeo = filtrados.filter(p => p.latitude != null && p.longitude != null).length;
    if (total > 0) {
      const pctGeo = Math.round((comGeo / total) * 100);
      list.push({
        icon: MapPin,
        tone: "blue",
        text: <><span className="font-semibold">{pctGeo}%</span> das manifestações incluem localização geográfica.</>,
      });
    }
    // Evolução mês a mês (último vs penúltimo)
    if (evolucao.length >= 2) {
      const ultimo = evolucao[evolucao.length - 1];
      const penultimo = evolucao[evolucao.length - 2];
      const diff = ultimo.total - penultimo.total;
      const cresceu = diff > 0;
      list.push({
        icon: cresceu ? ArrowUpRight : ArrowDownRight,
        tone: cresceu ? "orange" : "emerald",
        text: <><span className="font-semibold">{cresceu ? "+" : ""}{diff}</span> manifestações em relação ao mês anterior ({penultimo.mes}: {penultimo.total} → {ultimo.mes}: {ultimo.total}).</>,
      });
    }
    return list;
  }, [topAssuntos, porSecretaria, vencidos.length, prazoMedio, total, concluidos.length, ativos.length, noPrazo.length, filtrados, evolucao]);

  const exportarRelatorio = () => {
    const linhas = [
      ["Numero", "Numero e-SIC", "Tipo", "Categoria", "Assunto", "Secretaria", "Status", "Aberto", "Concluído"].join(";"),
      ...filtrados.map(p =>
        [
          p.numero, p.numero_esic ?? "", p.tipo, categoriaDoProtocolo(p.tipo, p.categoria), (p.assunto ?? "").replace(/;/g, ","),
          (p as any).secretarias?.nome ?? "", p.status, p.data_abertura, p.data_conclusao ?? "",
        ].join(";"),
      ),
    ].join("\n");
    const blob = new Blob(["\ufeff" + linhas], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-ouvidoria-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Visão geral das manifestações da Ouvidoria — {mes === "all" ? "todos os meses" : formatMonthLabel(mes)}
          </p>
        </div>
        <SyncBadge />
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-0.5 rounded-md border border-border bg-card/60 px-1 py-0.5 text-[11px]"
            role="group"
            aria-label="Versão da dashboard"
          >
            <span className="px-1.5 text-muted-foreground">Versão</span>
            {(["v1", "v2"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => trocarVersao(v)}
                aria-pressed={versao === v}
                className={`rounded px-2 py-0.5 font-semibold ${
                  versao === v
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <Select value={mes} onValueChange={setMes}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Mês" /></SelectTrigger>
            <SelectContent className="max-h-[320px]">
              <SelectItem value="all">Todos os meses</SelectItem>
              {opcoesMes.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={exportarRelatorio} className="gap-2">
            <Download className="h-4 w-4" /> Exportar Relatório
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      </div>

      {/* Triagem widget */}
      {podeTriar && <Card className="border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/10">
        <CardContent className="py-3 px-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Inbox className="h-5 w-5 text-amber-600" />
            <div>
              <div className="text-xs text-muted-foreground">Triagem pendente</div>
              <div className="text-2xl font-bold leading-tight">{triagemStats?.pendentes ?? 0}</div>
            </div>
          </div>
          <div className="border-l pl-4">
            <div className="text-xs text-muted-foreground">Tempo médio (últimos 30d)</div>
            <div className="text-lg font-semibold">
              {triagemStats && triagemStats.amostra > 0 ? fmtDuracao(triagemStats.mediaHoras) : "—"}
            </div>
            <div className="text-[10px] text-muted-foreground">{triagemStats?.amostra ?? 0} triadas</div>
          </div>
          <div className="border-l pl-4">
            <div className="text-xs text-muted-foreground">Mais antiga na fila</div>
            <div className={`text-lg font-semibold ${(triagemStats?.esperaMaiorHoras ?? 0) > 24 ? "text-red-600" : ""}`}>
              {triagemStats && triagemStats.pendentes > 0 ? fmtDuracao(triagemStats.esperaMaiorHoras) : "—"}
            </div>
          </div>
          <Link to="/tarefas" className="ml-auto">
            <Button size="sm" className="bg-yellow-400 text-yellow-950 hover:bg-yellow-500">Abrir fila de triagem</Button>
          </Link>
        </CardContent>
      </Card>}

      {/* Painel operacional do dia — cards clicáveis abrem a lista filtrada */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Operação do dia</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <KpiCard icon={AlertTriangle} tone="destructive" label="Vencidos" value={op.vencidos}
            hint="prazo estourado"
            onClick={() => openDrillDoDia("Protocolos vencidos", p => p.status !== "concluido" && calcularSla(p).dias < 0)} />
          <KpiCard icon={Clock} tone="warning" label="Vencendo hoje" value={op.venceHoje}
            hint="último dia do prazo"
            onClick={() => openDrillDoDia("Vencendo hoje", p => p.status !== "concluido" && calcularSla(p).dias === 0, true)} />
          <KpiCard icon={Timer} tone="violet" label="Vencendo em 3 dias" value={op.vence3Dias}
            hint="prazo crítico"
            onClick={() => openDrillDoDia("Vencendo em até 3 dias", p => p.status !== "concluido" && calcularSla(p).venceEm3Dias)} />
          <KpiCard icon={Inbox} tone="info" label="Aguardando resposta" value={op.aguardando}
            hint="sem resolução registrada"
            onClick={() => openDrillDoDia("Aguardando resposta", p => p.status !== "concluido" && calcularSla(p).aguardandoResposta)} />
          {podeTriar && <KpiCard icon={Inbox} tone="warning" label="Pendentes de triagem" value={triagemStats?.pendentes ?? 0}
            hint="fila de triagem"
            onClick={() => navigate({ to: "/tarefas" })} />}
          <KpiCard icon={CheckCircle2} tone="success" label="Concluídos" value={op.concluidos}
            hint="no período"
            onClick={() => openDrill("Protocolos concluídos", p => p.status === "concluido")} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard icon={FileText} tone="primary" label="Total de Protocolos" value={total} hint="100% do período"
          onClick={() => openDrill("Todos os protocolos", () => true)} />
        <KpiCard icon={Clock} tone="info" label="Em Andamento" value={ativos.length} hint={`${pctAndamento}% do total`}
          onClick={() => openDrill("Protocolos em andamento", p => p.status !== "concluido")} />
        <KpiCard icon={CheckCircle2} tone="success" label="Concluídos" value={concluidos.length} hint={`${pctConcluidos}% do total`}
          onClick={() => openDrill("Protocolos concluídos", p => p.status === "concluido")} />
        <KpiCard
          icon={AlertTriangle}
          tone="destructive"
          label="Atrasados"
          value={atrasadosAcum.length}
          hint={mes === "all"
            ? `${pctAtrasadosAcum}% acumulados até hoje`
            : `${pctAtrasadosAcum}% acumulados até ${formatMonthLabel(mes)}`}
          onClick={() => {
            const ref = refDateAtraso;
            setDrill({
              titleBase: mes === "all"
                ? "Protocolos atrasados"
                : `Protocolos atrasados acumulados · ${formatMonthLabel(mes)}`,
              predicate: (p: any) => estavaAtrasadoNaData(p as any, ref).atrasado,
              source: "all",
              comFiltros: true,
            });
          }}
        />
        <KpiCard icon={Timer} tone="violet" label="Prazo Médio de Resposta" value={`${prazoMedio}`} suffix="dias" hint="Meta: 5 dias"
          onClick={() => openDrill("Protocolos concluídos (prazo médio)", p => p.status === "concluido" && !!p.data_conclusao)} />
        <KpiCard icon={Smile} tone="emerald" label="Resolução no Prazo" value={`${satisfacao}%`}
          hint={satisfacao >= 80 ? "Ótimo" : satisfacao >= 60 ? "Bom" : "Atenção"}
          hintTrend={satisfacao >= 80 ? "up" : "down"}
          onClick={() => openDrill("Concluídos dentro do prazo", p => p.status === "concluido" && concluidoNoPrazo(p))} />
      </div>

      {/* Indicadores de gargalo — só na v2 (?v=v2); a v1 é a dashboard como está hoje */}
      {versao === "v2" && (
        <>
      {/* Onde está travado — atrasadas por secretaria + o gargalo em números */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Onde está travado</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-7">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Atrasadas por secretaria</CardTitle>
              <p className="text-[11px] text-muted-foreground">
                {atrasadasPorSec.total.toLocaleString("pt-BR")} vencidas · participação no total · clique numa secretaria para ver os protocolos
              </p>
            </CardHeader>
            <CardContent>
              {atrasadasPorSec.linhas.length === 0 && (
                <p className="text-xs text-muted-foreground">Nenhum protocolo atrasado no período.</p>
              )}
              <div className="space-y-1.5">
                {(() => {
                  const max = Math.max(1, ...atrasadasPorSec.linhas.map((l) => l.qtd));
                  return atrasadasPorSec.linhas.map((l) => {
                    const ratio = l.qtd / max;
                    // Mesma paleta de intensidade já usada na dashboard
                    // (ver o medidor de concentração abaixo).
                    const color = ratio > 0.66 ? "hsl(0 84% 60%)" : ratio > 0.33 ? "hsl(48 96% 53%)" : "hsl(142 71% 45%)";
                    return (
                      <button
                        key={l.secretariaId}
                        type="button"
                        onClick={() => abrirAtrasadasSecretaria(l.secretariaId, l.nome)}
                        className="w-full grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/60 transition text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate" title={l.nome}>{l.nome}</p>
                          <div className="h-1.5 mt-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${(l.qtd / max) * 100}%`, background: color }} />
                          </div>
                        </div>
                        <span className="text-xs font-bold tabular-nums">{l.qtd}</span>
                        <span className="text-xs text-muted-foreground tabular-nums w-12 text-right">{fmt1(l.pct)}%</span>
                      </button>
                    );
                  });
                })()}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">O gargalo, em números</CardTitle>
              <p className="text-[11px] text-muted-foreground">O que os dados dizem — não é impressão · clique para ver os protocolos</p>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {gargalo.topAtrasadas && (
                <button
                  type="button"
                  onClick={() => abrirAtrasadasSecretaria(gargalo.topAtrasadas!.secretariaId, gargalo.topAtrasadas!.nome)}
                  className="w-full text-left rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 hover:bg-destructive/15 transition"
                >
                  <p className="text-xs leading-relaxed">
                    <span className="font-semibold">{fmt1(gargalo.topAtrasadas.pct)}% das atrasadas estão na {gargalo.topAtrasadas.sigla ?? gargalo.topAtrasadas.nome}.</span>{" "}
                    São {gargalo.topAtrasadas.qtd.toLocaleString("pt-BR")} protocolos parados numa só secretaria
                    {gargalo.topAtrasadas.qtd > atrasadasPorSec.total - gargalo.topAtrasadas.qtd ? " — mais que todas as outras juntas." : "."}
                  </p>
                </button>
              )}
              {gargalo.lento && (
                <button
                  type="button"
                  onClick={() => abrirDesempenhoSecretaria(gargalo.lento!.secretariaId, gargalo.lento!.nome)}
                  className="w-full text-left rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 hover:bg-amber-500/15 transition"
                >
                  <p className="text-xs leading-relaxed">
                    <span className="font-semibold">A {gargalo.lento.sigla ?? gargalo.lento.nome} leva {fmt1(gargalo.lento.tempoMedio)} dias em média para concluir</span>{" "}
                    — {gargalo.lento.acimaPrazoDias > 0 ? `${fmt1(gargalo.lento.acimaPrazoDias)} dias acima do prazo legal de 30 dias` : "dentro do prazo legal de 30 dias"}
                    {gargalo.acimaPrazoCount === 1 ? ". É a única entre as grandes acima do prazo." : "."}
                  </p>
                </button>
              )}
              {esicVencidos > 0 && (
                <button
                  type="button"
                  onClick={abrirEsicVencidos}
                  className="w-full text-left rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2.5 hover:bg-blue-500/15 transition"
                >
                  <p className="text-xs leading-relaxed">
                    <span className="font-semibold">{esicVencidos} e-SIC vencidos</span> não aparecem na conferência de atrasadas do sistema — eles têm prazo próprio de 20 dias e ficam fora do acompanhamento.
                  </p>
                </button>
              )}
              {gargalo.melhorTaxa && gargalo.maiorVolume && (
                <p className="text-xs leading-relaxed text-muted-foreground pt-1">
                  Em contraste:{" "}
                  <button type="button" onClick={() => abrirDesempenhoSecretaria(gargalo.melhorTaxa!.secretariaId, gargalo.melhorTaxa!.nome)} className="font-semibold text-foreground hover:underline">
                    {gargalo.melhorTaxa.sigla ?? gargalo.melhorTaxa.nome}
                  </button>{" "}
                  conclui em <span className="font-semibold text-foreground">{fmt1(gargalo.melhorTaxa.tempoMedio)} dias</span> com{" "}
                  <span className="font-semibold text-foreground">{fmt1(gargalo.melhorTaxa.taxa)}%</span> de taxa de conclusão
                  {gargalo.maiorVolume.secretariaId !== gargalo.melhorTaxa.secretariaId && (
                    <>
                      {", e a "}
                      <button type="button" onClick={() => abrirDesempenhoSecretaria(gargalo.maiorVolume!.secretariaId, gargalo.maiorVolume!.nome)} className="font-semibold text-foreground hover:underline">
                        {gargalo.maiorVolume.sigla ?? gargalo.maiorVolume.nome}
                      </button>{" "}
                      em <span className="font-semibold text-foreground">{fmt1(gargalo.maiorVolume.tempoMedio)} dias</span> com{" "}
                      <span className="font-semibold text-foreground">{fmt1(gargalo.maiorVolume.taxa)}%</span> — mesmo com o maior volume do ano ({gargalo.maiorVolume.total.toLocaleString("pt-BR")}).
                    </>
                  )}
                  {gargalo.maiorVolume.secretariaId === gargalo.melhorTaxa.secretariaId && "."}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Como cada secretaria está respondendo — ano selecionado */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Como cada secretaria está respondendo — {anoSelecionado}</CardTitle>
          <p className="text-[11px] text-muted-foreground">
            Protocolos abertos em {anoSelecionado} · tempo médio = média de dias entre abertura e conclusão · clique numa linha para ver os protocolos
          </p>
        </CardHeader>
        <CardContent>
          {desempenho.linhas.length === 0 ? (
            <p className="text-xs text-muted-foreground">Sem protocolos em {anoSelecionado}.</p>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-muted-foreground border-b">
                    <th className="text-left font-medium py-2 pr-2">Secretaria</th>
                    <th className="text-right font-medium py-2 px-2">Total</th>
                    <th className="text-right font-medium py-2 px-2">Concluídos</th>
                    <th className="text-right font-medium py-2 px-2">Taxa de conclusão</th>
                    <th className="text-right font-medium py-2 px-2">Tempo médio</th>
                    <th className="text-right font-medium py-2 pl-2">Prazo de 30 dias</th>
                  </tr>
                </thead>
                <tbody>
                  {desempenho.linhas.map((l) => (
                    <tr
                      key={l.secretariaId}
                      onClick={() => abrirDesempenhoSecretaria(l.secretariaId, l.nome)}
                      className={`cursor-pointer border-b last:border-0 transition ${l.acimaPrazoDias > 0 ? "bg-destructive/[0.06] hover:bg-destructive/10" : "hover:bg-muted/60"}`}
                    >
                      <td className="py-2.5 pr-2 font-medium">{l.nome}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{l.total.toLocaleString("pt-BR")}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{l.concluidos.toLocaleString("pt-BR")}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{fmt1(l.taxa)}%</td>
                      <td className={`py-2.5 px-2 text-right tabular-nums ${l.acimaPrazoDias > 0 ? "font-semibold text-destructive" : ""}`}>{fmt1(l.tempoMedio)} dias</td>
                      <td className="py-2.5 pl-2 text-right">
                        {l.acimaPrazoDias > 0 ? (
                          <Badge variant="outline" className="text-[11px] bg-destructive/10 text-destructive border-destructive/30">
                            {fmt1(l.acimaPrazoDias)} dias acima
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[11px] bg-emerald-500/10 text-emerald-700 border-emerald-500/30">
                            Dentro do prazo
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
        </>
      )}

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Evolução de Manifestações por Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evolucao} margin={{ top: 20, right: 20, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="evolucaoGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} dy={6} />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent unit="manifestações" />}
                    cursor={{ stroke: "var(--chart-2)", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
                  <Area type="monotone" dataKey="total" stroke="var(--chart-2)" strokeWidth={3}
                    fill="url(#evolucaoGradient)"
                    dot={{ r: 4.5, fill: "var(--chart-2)", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                    activeDot={{ r: 7, fill: "var(--chart-2)", stroke: "hsl(var(--background))", strokeWidth: 2.5 }}
                    label={{ position: "top", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    animationDuration={1400} animationEasing="ease-out" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Categorias</CardTitle>
            <p className="text-[11px] text-muted-foreground">Distribuição das manifestações</p>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoriaData.length > 0 ? categoriaData : [{ name: "—", value: 1, color: "hsl(var(--muted))" }]}
                    dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {(categoriaData.length > 0 ? categoriaData : [{ color: "hsl(var(--muted))" }]).map((d, i) => (
                      <Cell key={i} fill={(d as any).color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltipContent unit="manifestações" total={total} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold">{total}</span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Total</span>
              </div>
            </div>
            <div className="mt-2 space-y-1">
              {categoriaData.map(d => {
                const pct = total > 0 ? ((d.value / total) * 100).toFixed(2) : "0";
                const cat = CATEGORIAS_RELATORIO.find(c => c.label === d.name);
                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => openDrill(`Categoria: ${d.name}`, p => categoriaRelatorio(p.tipo, p.categoria) === (cat?.value ?? "outros"))}
                    className="w-full flex items-center gap-2 text-xs rounded px-1 py-0.5 hover:bg-muted/60 transition"
                  >
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="font-medium">{d.name}</span>
                    <span className="ml-auto text-muted-foreground">{pct}% ({d.value})</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top 10 Assuntos</CardTitle>
            <p className="text-[11px] text-muted-foreground">Mais recorrentes no período</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {topAssuntos.length === 0 && <p className="text-xs text-muted-foreground">Sem dados.</p>}
              {(() => {
                const max = Math.max(1, ...topAssuntos.map(a => a.qtd));
                return topAssuntos.map((a, idx) => (
                  <button
                    key={a.nome}
                    type="button"
                    onClick={() => openDrill(`Assunto: ${a.nome}`, p => (p.assunto ?? "Outros").slice(0, 40) === a.nome)}
                    className="group w-full grid grid-cols-[20px_1fr_auto] items-center gap-2 text-left rounded-md px-2 py-1.5 hover:bg-muted/60 transition"
                  >
                    <span className="text-[10px] font-bold tabular-nums text-muted-foreground group-hover:text-primary">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate" title={a.nome}>{a.nome}</p>
                      <div className="h-1.5 mt-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(a.qtd / max) * 100}%`,
                            background: `linear-gradient(90deg, hsl(217 91% 60%), hsl(262 83% 58%))`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-bold tabular-nums text-foreground min-w-[20px] text-right">{a.qtd}</span>
                  </button>
                ));
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Manifestações por Secretaria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={porSecretaria} margin={{ top: 20, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="nome" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                  <Tooltip content={<ChartTooltipContent unit="manifestações" />} cursor={{ fill: "hsl(217 91% 60% / 0.08)" }} />
                  <Bar
                    dataKey="qtd"
                    fill="hsl(217 91% 60%)"
                    radius={[6, 6, 0, 0]}
                    label={{ position: "top", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    cursor="pointer"
                    onClick={(d: any) => {
                      const sec = secretarias.find(s => s.nome === d?.full);
                      if (sec) openDrill(`Secretaria: ${sec.nome}`, p => p.secretaria_id === sec.id);
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Reclamações — Área da Saúde</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground mb-2">Por assunto</p>
                <div className="space-y-1.5">
                  {reclamacoesSaude.length === 0 && <p className="text-xs text-muted-foreground">Sem reclamações.</p>}
                  {(() => {
                    const max = Math.max(1, ...reclamacoesSaude.map(r => r.qtd));
                    const saudeIds = secretarias.filter(s => /sa[uú]de/i.test(s.nome)).map(s => s.id);
                    return reclamacoesSaude.map(r => (
                      <button
                        key={r.nome}
                        type="button"
                        onClick={() => openDrill(`Saúde — Reclamação: ${r.nome}`, p =>
                          p.secretaria_id != null && saudeIds.includes(p.secretaria_id) &&
                          categoriaDoProtocolo(p.tipo, p.categoria) === "reclamacao" &&
                          (p.assunto ?? "Outros").slice(0, 30) === r.nome,
                        )}
                        className="w-full flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted/60 transition"
                      >
                        <span className="text-[11px] truncate flex-1" title={r.nome}>{r.nome}</span>
                        <div className="h-2 w-16 rounded-sm bg-muted overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: `${(r.qtd / max) * 100}%` }} />
                        </div>
                        <span className="text-[11px] font-semibold w-5 text-right">{r.qtd}</span>
                      </button>
                    ));
                  })()}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground mb-2">Por unidade (UBS)</p>
                <div className="space-y-1">
                  {porUnidade.length === 0 && <p className="text-xs text-muted-foreground">Sem dados.</p>}
                  {(() => {
                    const max = Math.max(1, ...porUnidade.map(u => u.qtd));
                    const saudeIds = secretarias.filter(s => /sa[uú]de/i.test(s.nome)).map(s => s.id);
                    return porUnidade.map(u => {
                      const intensity = Math.ceil((u.qtd / max) * 5);
                      return (
                        <button
                          key={u.nome}
                          type="button"
                          onClick={() => openDrill(`Saúde — Unidade: ${u.nome}`, p =>
                            p.secretaria_id != null && saudeIds.includes(p.secretaria_id) &&
                            (((p as any).locais?.nome ?? "Sem unidade").slice(0, 18) === u.nome),
                          )}
                          className="w-full flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted/60 transition"
                        >
                          <span className="text-[11px] truncate flex-1" title={u.nome}>{u.nome}</span>
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i} className="h-3 w-3 rounded-sm"
                                style={{ background: i < intensity ? `hsl(25 95% ${65 - i * 6}%)` : "hsl(var(--muted))" }} />
                            ))}
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Situação dos Protocolos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={situacaoData.length > 0 ? situacaoData : [{ name: "—", value: 1, color: "hsl(var(--muted))" }]}
                    dataKey="value" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={2}>
                    {(situacaoData.length > 0 ? situacaoData : [{ color: "hsl(var(--muted))" }]).map((d, i) => (
                      <Cell key={i} fill={(d as any).color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltipContent unit="protocolo(s)" total={total} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold">{total}</span>
                <span className="text-[10px] uppercase text-muted-foreground">Total</span>
              </div>
            </div>
            <div className="mt-2 space-y-1">
              {situacaoData.map(d => {
                const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
                const pred =
                  d.name === "Em andamento" ? (p: any) => p.status !== "concluido"
                  : d.name === "Concluídos" ? (p: any) => p.status === "concluido"
                  : (p: any) => p.status !== "concluido" && p._s.situacao === "vencido";
                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => openDrill(`Situação: ${d.name}`, pred)}
                    className="w-full flex items-center gap-2 text-xs rounded px-1 py-0.5 hover:bg-muted/60 transition"
                  >
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="font-medium">{d.name}</span>
                    <span className="ml-auto text-muted-foreground">{d.value} ({pct}%)</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: SLA + Regiões */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">SLA — Prazos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <Gauge label="Protocolos no Prazo" value={slaNoPrazo} suffix="%" meta="Meta: 90%" good={slaNoPrazo >= 90} />
              <Gauge label="Tempo Médio de Resposta" value={prazoMedio} suffix="dias" meta="Meta: 5 dias" good={prazoMedio <= 5} max={15} />
              <Gauge label="Protocolos Atrasados" value={vencidos.length} meta="Meta: 0" good={vencidos.length === 0} max={Math.max(20, vencidos.length)} invert />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> Concentração de Manifestações por Local
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                {porRegiao.slice(0, 5).map((r, i) => (
                  <RegiaoRow key={r.nome} pos={i + 1} nome={r.nome} qtd={r.qtd} max={porRegiao[0]?.qtd ?? 1}
                    onClick={() => openDrill(`Local: ${r.nome}`, p => ((p as any).locais?.nome ?? "Sem local") === r.nome)} />
                ))}
              </div>
              <div className="space-y-1.5">
                {porRegiao.slice(5, 10).map((r, i) => (
                  <RegiaoRow key={r.nome} pos={i + 6} nome={r.nome} qtd={r.qtd} max={porRegiao[0]?.qtd ?? 1}
                    onClick={() => openDrill(`Local: ${r.nome}`, p => ((p as any).locais?.nome ?? "Sem local") === r.nome)} />
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground border-t pt-3">
              <Legenda dot="hsl(0 84% 60%)" label="Alta concentração" />
              <Legenda dot="hsl(48 96% 53%)" label="Média concentração" />
              <Legenda dot="hsl(142 71% 45%)" label="Baixa concentração" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between space-y-0">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> {mapScope === "vigilancia" ? "Mapa da Vigilância Sanitária" : "Mapa de Manifestações"}
          </CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between md:justify-end">
            <MapDepartmentToggle value={mapScope} onChange={setMapScope} />
            <Link to="/mapa" className="text-xs text-primary hover:underline whitespace-nowrap">
              Abrir mapa completo →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <ManifestacoesMap
            height={420}
            pinosIndividuais={mapScope === "vigilancia"}
            secretarias={mapSecretarias
              .filter((s) => s.latitude != null && s.longitude != null)
              .map<SecretariaPoint>((s) => ({
                id: s.id, lat: s.latitude, lng: s.longitude, nome: s.nome,
                sigla: s.sigla, endereco: s.endereco, icone: s.icone,
              }))}
            locais={mapLocais.map<LocalPoint>((l: any) => ({
              id: l.id,
              lat: l.latitude,
              lng: l.longitude,
              nome: l.nome,
              secretaria: l.secretarias?.nome,
              secretariaIcone: l.secretarias?.icone,
              mapDepartment: mapDepartmentOf(l.secretarias ?? {}),
            }))}
            onOpenProtocolo={(id) => {
              const p = enriched.find((x: any) => x.id === id);
              if (p) void abrirDetalhe(p);
            }}
            points={mapProtocolos
              .map((p: any) => ({
                id: p.id,
                // Vigilância: só as coordenadas próprias viram pino; sem elas, o protocolo
                // fica só na lista da unidade (nunca no ponto da unidade).
                lat: mapScope === "vigilancia" ? (p.latitude ?? NaN) : (p.latitude ?? localCoordById.get(p.local_id)?.lat ?? NaN),
                lng: mapScope === "vigilancia" ? (p.longitude ?? NaN) : (p.longitude ?? localCoordById.get(p.local_id)?.lng ?? NaN),
                numero: p.numero,
                numero_esic: p.numero_esic,
                assunto: p.assunto,
                endereco: p.endereco,
                status: p.status,
                atrasada: estavaAtrasadoNaData(p as any, refDateAtraso).atrasado,
                secretaria: p.secretarias?.nome,
                secretariaIcone: p.secretarias?.icone,
                data_abertura: p.data_abertura,
                data_conclusao: p.data_conclusao,
                prorrogado: p.prorrogado,
                data_prorrogacao: p.data_prorrogacao,
                categoria: categoriaDoProtocolo(p.tipo, p.categoria),
                tipo: p.tipo,
                local: p.locais?.nome,
                local_id: p.local_id,
                mapDepartment: mapDepartmentOf(p.secretarias ?? {}),
              }))}
          />
          {mapScope === "saude" && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Saúde · {mes === "all" ? "Todos os meses" : `acumuladas até ${formatMonthLabel(mes)}`} · <strong>{mapProtocolos.length}</strong> ouvidoria(s)</span>
              <span>· <strong>{coberturaSaude.porUnidade + coberturaSaude.individuais.length}</strong> localizada(s)</span>
              {coberturaSaude.semLocalizacao.length > 0 && (
                <Button variant="link" size="sm" className="h-auto px-0 py-0 text-xs" onClick={() => {
                  const ids = new Set(coberturaSaude.semLocalizacao.map(p => p.id));
                  openDrill("Saúde — sem localização", p => ids.has(p.id), "acumulados");
                }}>
                  {coberturaSaude.semLocalizacao.length} sem localização
                </Button>
              )}
            </div>
          )}
          {mapScope === "vigilancia" && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Vigilância · {mes === "all" ? "Todos os meses" : `acumuladas até ${formatMonthLabel(mes)}`} · <strong>{mapProtocolos.length}</strong> ouvidoria(s)</span>
              <span>· <strong>{coberturaVigilancia.individuais.length}</strong> localizada(s)</span>
              {coberturaVigilancia.semLocalizacao.length > 0 && (
                <Button variant="link" size="sm" className="h-auto px-0 py-0 text-xs" onClick={() => {
                  const ids = new Set(coberturaVigilancia.semLocalizacao.map(p => p.id));
                  openDrill("Vigilância — sem localização", p => ids.has(p.id), "acumulados");
                }}>
                  {coberturaVigilancia.semLocalizacao.length} sem localização
                </Button>
              )}
            </div>
          )}
          {mapScope === "obras" && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Obras · {mes === "all" ? "Todos os meses" : `acumuladas até ${formatMonthLabel(mes)}`} · <strong>{mapProtocolos.length}</strong> ouvidoria(s)</span>
              <span>· <strong>{coberturaObras.localizadas}</strong> localizada(s)</span>
              {coberturaObras.semLocalizacao.length > 0 && (
                <Button variant="link" size="sm" className="h-auto px-0 py-0 text-xs" onClick={() => {
                  const ids = new Set(coberturaObras.semLocalizacao.map(p => p.id));
                  openDrill("Obras — sem localização", p => ids.has(p.id), "acumulados");
                }}>
                  {coberturaObras.semLocalizacao.length} sem localização
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-[11px] text-muted-foreground text-center">
        Dados atualizados em {format(new Date(), "dd/MM/yyyy HH:mm")}
      </p>

      <DrillDialog
        data={drillData}
        onOpenChange={(v) => !v && setDrill(null)}
        onSelect={(p) => {
          if (p._antigo) {
            const [, source, numero] = String(p.id).split("-");
            setDrill(null);
            navigate({
              to: "/protocolos-antigos/$source/$numero",
              params: { source, numero },
            });
            return;
          }
          // Keep the drill open so the user returns to the KPI list after
          // acting on a single protocol.
          void abrirDetalhe(p);
        }}
      />
      <ProtocoloDetailDialog protocolo={detail} open={!!detail} onOpenChange={(v) => !v && setDetail(null)} />
    </div>
  );
}

function Gauge({ label, value, suffix, meta, good, max = 100, invert }: {
  label: string; value: number; suffix?: string; meta: string;
  good: boolean; max?: number; invert?: boolean;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const color = good ? "hsl(142 71% 45%)" : invert ? "hsl(0 84% 60%)" : "hsl(38 92% 50%)";
  const radius = 42;
  const circ = Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-[11px] text-muted-foreground mb-2">{label}</p>
      <div className="relative w-28 h-16">
        <svg viewBox="0 0 100 60" className="w-full h-full">
          <path d={`M 8 56 A ${radius} ${radius} 0 0 1 92 56`} stroke="hsl(var(--muted))" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d={`M 8 56 A ${radius} ${radius} 0 0 1 92 56`}
            stroke={color} strokeWidth="8" fill="none" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset} />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="text-xl font-bold leading-none">
            {value}{suffix && <span className="text-xs font-medium text-muted-foreground ml-0.5">{suffix}</span>}
          </span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground mt-1">{meta}</p>
    </div>
  );
}

function RegiaoRow({ pos, nome, qtd, max, onClick }: { pos: number; nome: string; qtd: number; max: number; onClick?: () => void }) {
  const ratio = qtd / max;
  // 3 cores: vermelho (alta), amarelo (média), verde (baixa)
  const color = ratio > 0.66 ? "hsl(0 84% 60%)" : ratio > 0.33 ? "hsl(48 96% 53%)" : "hsl(142 71% 45%)";
  const textColor = ratio > 0.33 && ratio <= 0.66 ? "#000" : "#fff";
  return (
    <button type="button" onClick={onClick} className="w-full flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted/60 transition text-left">
      <span className="h-6 w-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0" style={{ background: color, color: textColor }}>
        {qtd}
      </span>
      <span className="text-xs text-muted-foreground w-4 text-right">{pos}.</span>
      <span className="text-xs font-medium truncate flex-1" title={nome}>{nome}</span>
    </button>
  );
}

function Legenda({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
      {label}
    </span>
  );
}

function InsightCard({ icon: Icon, tone, text }: { icon: any; tone: string; text: React.ReactNode }) {
  const tones: Record<string, { bg: string; fg: string; ring: string }> = {
    amber:   { bg: "bg-amber-500/10",   fg: "text-amber-600",   ring: "ring-amber-500/20" },
    blue:    { bg: "bg-blue-500/10",    fg: "text-blue-600",    ring: "ring-blue-500/20" },
    emerald: { bg: "bg-emerald-500/10", fg: "text-emerald-600", ring: "ring-emerald-500/20" },
    orange:  { bg: "bg-orange-500/10",  fg: "text-orange-600",  ring: "ring-orange-500/20" },
    red:     { bg: "bg-destructive/10", fg: "text-destructive", ring: "ring-destructive/20" },
  };
  const t = tones[tone] ?? tones.blue;
  return (
    <div className={`flex items-start gap-3 rounded-xl border bg-card/50 ring-1 ${t.ring} p-3 transition hover:bg-card`}>
      <div className={`h-9 w-9 shrink-0 rounded-lg ${t.bg} ${t.fg} flex items-center justify-center`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-xs leading-relaxed text-foreground/90 mt-0.5">{text}</p>
    </div>
  );
}

function DrillDialog({
  data,
  onOpenChange,
  onSelect,
}: {
  data: { title: string; items: any[]; comFiltros?: boolean; paginar?: boolean } | null;
  onOpenChange: (v: boolean) => void;
  onSelect: (p: any) => void;
}) {
  const [q, setQ] = useState("");
  const [fSec, setFSec] = useState("all");
  const [fResp, setFResp] = useState("all");
  // Listas longas mostram os 100 primeiros e liberam o resto com "ver mais";
  // o total do título continua sendo o real.
  const [visiveis, setVisiveis] = useState(100);
  const tituloAtual = data?.title ?? "";
  useEffect(() => { setVisiveis(100); }, [tituloAtual]);
  const opcoesSec = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of data?.items ?? []) m.set(p.secretaria_id ?? "none", p.secretarias?.nome ?? "Sem secretaria");
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);
  const opcoesResp = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of data?.items ?? []) {
      if (fSec !== "all" && (p.secretaria_id ?? "none") !== fSec) continue;
      m.set(p.responsavel_id ?? "none", p.secretaria_responsaveis?.nome ?? "Sem responsável");
    }
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data, fSec]);
  const isAdmin = useIsAdmin();
  const ouvidorzinhoHabilitado = useOuvidorzinhoHabilitado();
  // O formato compacto do dashboard (RPC dashboard_protocolos) não traz a url
  // (volume); sem ela o filtro de links zerava e o botão mostrava (0).
  // Busca só id+url dos itens do modal, em lotes de 100: com 315 ids a URL
  // passa de 11 KB e o proxy devolve 414 (testado 2026-12-07); 100 ids ficam
  // em ~3,9 KB, abaixo do limite.
  const idsModal = useMemo(
    () => [...new Set((data?.items ?? []).filter((p) => !p._antigo && p.tipo === "ouvidoria").map((p) => p.id as string))],
    [data],
  );
  const mostrarBotao = isAdmin && ouvidorzinhoHabilitado && (data?.title.startsWith("Local: ") || data?.title.startsWith("Protocolos atrasados"));
  const { data: urlsModal } = useQuery({
    queryKey: ["drill-urls-1doc", idsModal.join(",")],
    queryFn: async () => {
      const out: { id: string; url: string | null }[] = [];
      for (let i = 0; i < idsModal.length; i += 100) {
        const lote = idsModal.slice(i, i + 100);
        const { data: rows, error } = await supabase.from("protocolos").select("id, url").in("id", lote);
        if (error) throw error;
        out.push(...((rows ?? []) as { id: string; url: string | null }[]));
      }
      return out;
    },
    enabled: mostrarBotao && idsModal.length > 0,
  });
  const ids1doc = useMemo(
    () => idsOuvidorias1doc((urlsModal ?? []).map((r) => ({ id: r.id, tipo: "ouvidoria", status: "em_andamento", url: r.url })), true),
    [urlsModal],
  );
  const items = useMemo(() => {
    const arr = (data?.items ?? []).slice();
    // Abertos primeiro, do mais atrasado para o menos; concluídos por
    // último, do mais recente para o mais antigo.
    const chave = (p: any) =>
      p.status === "concluido"
        ? Number.POSITIVE_INFINITY
        : (p?._s?.dias ?? Number.POSITIVE_INFINITY);
    arr.sort((a: any, b: any) => {
      const d = chave(a) - chave(b);
      if (d !== 0) return d;
      return (
        new Date(b.data_conclusao ?? 0).getTime() -
        new Date(a.data_conclusao ?? 0).getTime()
      );
    });
    const term = q.trim().toLowerCase();
    const porFiltro = arr.filter((p: any) =>
      (fSec === "all" || (p.secretaria_id ?? "none") === fSec) &&
      (fResp === "all" || (p.responsavel_id ?? "none") === fResp));
    if (!term) return porFiltro;
    return porFiltro.filter((p: any) => {
      const num = String(p.numero ?? "").toLowerCase();
      const assunto = String(p.assunto ?? "").toLowerCase();
      const sol = String(p.solicitante ?? "").toLowerCase();
      return num.includes(term) || assunto.includes(term) || sol.includes(term);
    });
  }, [data, q, fSec, fResp]);
  // "Ver mais" só nos drill-downs das seções novas (paginar); os demais
  // mostram a lista inteira, como hoje.
  const itensVisiveis = data?.paginar ? items.slice(0, visiveis) : items;
  return (
    <Dialog open={!!data} onOpenChange={(v) => { if (!v) { setQ(""); setFSec("all"); setFResp("all"); } onOpenChange(v); }}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{data?.title ?? ""}</DialogTitle>
    <DialogDescription>
            Clique em um protocolo para abrir os detalhes.
          </DialogDescription>
        </DialogHeader>
        {isAdmin && ouvidorzinhoHabilitado && (data?.title.startsWith("Local: ") || data?.title.startsWith("Protocolos atrasados")) && <div className="flex flex-wrap items-center gap-2">
          <OnedocAgentButton tipo="lote" protocoloIds={ids1doc} incluirConcluidos
            escopo={data.title.startsWith("Local: ") ? `local:${data.title.replace(/ \(\d+\)$/, "")}` : "atrasados"} disabled={!ids1doc.length}
            label={`Conferir com o Ouvidorzinho (${ids1doc.length})`}
            confirmacao={`Conferir com o Ouvidorzinho as ${ids1doc.length} ouvidorias com link ${data.title.startsWith("Local: ") ? "deste local" : "atrasadas"}? O Muse confere no 1Doc e atualiza assunto, categoria, endereço e o setor atual por despacho, com histórico individual.`} />
        </div>}
        {data?.comFiltros && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Select value={fSec} onValueChange={(v) => { setFSec(v); setFResp("all"); }}>
              <SelectTrigger aria-label="Filtrar por secretaria"><SelectValue placeholder="Secretaria" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as secretarias</SelectItem>
                {opcoesSec.map(([id, nome]) => <SelectItem key={id} value={id}>{nome}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={fResp} onValueChange={setFResp}>
              <SelectTrigger aria-label="Filtrar por responsável"><SelectValue placeholder="Responsável" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os responsáveis</SelectItem>
                {opcoesResp.map(([id, nome]) => <SelectItem key={id} value={id}>{nome}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        {data?.comFiltros && (fSec !== "all" || fResp !== "all") && (
          <p className="text-xs text-muted-foreground">Mostrando {items.length} de {data.items.length} com os filtros aplicados.</p>
        )}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por número, assunto ou solicitante..."
            className="pl-8"
          />
        </div>
        <div className="overflow-y-auto -mx-2 px-2">
          {!data || items.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nenhum protocolo encontrado.</p>
          ) : (
            <ul className="divide-y">
              {itensVisiveis.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(p)}
                    className="w-full text-left py-2 px-2 hover:bg-muted/60 transition rounded flex items-center gap-3"
                  >
                    <span className="font-mono text-xs font-semibold shrink-0">{p.numero}</span>
                    <span className="text-sm truncate flex-1" title={p.assunto ?? ""}>
                      {p.assunto ?? "Sem assunto"}
                    </span>
                    {(() => {
                      // Status + dias: concluído mostra em quantos dias foi
                      // concluído; aberto mostra atraso ou quanto falta.
                      // (Antes, concluídos antigos ganhavam um selo errado
                      // de "Xd atraso" porque _s.dias é relativo a hoje.)
                      if (p.status === "concluido") {
                        const d =
                          p.data_conclusao && p.data_abertura
                            ? Math.max(0, differenceInDays(new Date(p.data_conclusao), new Date(p.data_abertura)))
                            : null;
                        return (
                          <Badge variant="outline" className="text-[10px] shrink-0">
                            Concluído{d !== null ? ` · ${d}d` : ""}
                          </Badge>
                        );
                      }
                      const dias = p?._s?.dias;
                      if (typeof dias === "number" && dias < 0) {
                        return (
                          <Badge variant="outline" className="text-[10px] shrink-0 bg-destructive/10 text-destructive border-destructive/30">
                            Vencido · {Math.abs(dias)}d atraso
                          </Badge>
                        );
                      }
                      if (typeof dias === "number" && dias === 0) {
                        return (
                          <Badge variant="outline" className="text-[10px] shrink-0 bg-destructive/10 text-destructive border-destructive/30">
                            Vence hoje
                          </Badge>
                        );
                      }
                      if (typeof dias === "number") {
                        return (
                          <Badge variant="outline" className="text-[10px] shrink-0">
                            Em andamento · faltam {dias}d
                          </Badge>
                        );
                      }
                      return (
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {p.status === "em_andamento" ? "Em andamento" : "Aberto"}
                        </Badge>
                      );
                    })()}
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {(p as any).secretarias?.sigla ?? (p as any).secretarias?.nome ?? "—"}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {(() => {
                        const s = String(p.data_abertura);
                        const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
                        const d = iso
                          ? new Date(+iso[1], +iso[2] - 1, +iso[3])
                          : new Date(s);
                        return format(d, "dd/MM/yyyy");
                      })()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {data?.paginar && items.length > visiveis && (
            <div className="py-3 text-center">
              <Button variant="outline" size="sm" onClick={() => setVisiveis((v) => v + 100)}>
                Mostrar mais ({items.length - visiveis} restantes de {items.length})
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SyncBadge() {
  const { recentlySynced } = useRealtimeSync();
  return (
    <div
      className={`flex items-center gap-1.5 text-xs transition-opacity duration-500 ${
        recentlySynced ? "opacity-100" : "opacity-0"
      }`}
      aria-live="polite"
    >
      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
      <span className="text-emerald-700 dark:text-emerald-400 font-medium">Atualizado agora</span>
    </div>
  );
}
