import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  PieChart as PieChartIcon,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { BiMap, type BiMapPoint } from "@/components/bi-map";
import { BiVersaoCgu } from "@/components/bi-versao-cgu";
import { BiVersaoMte } from "@/components/bi-versao-mte";
import { ChartTooltipCard } from "@/components/chart-tooltip";
import { secretariasComManifestacoes } from "@/lib/bi-visualization";
import {
  rotuloMes,
  TIPO_LABEL,
  ultimosMeses,
  type BiStats,
} from "@/lib/bi-tipos";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Versão do painel: v1 é o layout atual, v2 o modelo MTE e v3 o modelo CGU. */
type BiVersao = "v1" | "v2" | "v3";

function lerVersaoDaUrl(): BiVersao {
  if (typeof window === "undefined") return "v1";
  const v = new URLSearchParams(window.location.search).get("v");
  return v === "v2" || v === "v3" ? v : "v1";
}

const biStatsOptions = (mes: string | null) =>
  queryOptions({
    queryKey: ["bi-estatisticas", mes ?? "todos"],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<BiStats> => {
      const { data, error } = await supabase.rpc(
        "bi_estatisticas",
        mes ? { p_mes: mes } : {},
      );
      if (error) throw error;
      return data as unknown as BiStats;
    },
  });

export const Route = createFileRoute("/bi")({
  head: () => ({
    meta: [
      { title: "Painel Analítico | Ouvidoria de Brusque" },
      {
        name: "description",
        content:
          "Indicadores públicos e agregados da Ouvidoria de Brusque: mapas por bairro e unidade de saúde, volume por secretaria, situação e evolução mensal.",
      },
      { property: "og:title", content: "Painel Analítico | Ouvidoria de Brusque" },
      {
        property: "og:description",
        content:
          "Indicadores públicos e agregados da Ouvidoria de Brusque: mapas por bairro e unidade de saúde, volume por secretaria, situação e evolução mensal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(biStatsOptions(null)),
  component: BiPage,
});

function Panel({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col overflow-hidden rounded-lg border border-border bg-card/80 shadow-lg shadow-black/20 ${className}`}
    >
      <header className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <span className="text-primary">{icon}</span>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {title}
        </h2>
      </header>
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </section>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-card/80 px-3 py-2.5 shadow-lg shadow-black/20">
      <span className={`absolute left-0 top-0 h-full w-1 ${accent}`} aria-hidden />
      <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
        <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
        {sub && <p className="truncate text-[11px] text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

/** Medidor semicircular estilo Grafana. */
function Gauge({
  label,
  value,
  max,
  color,
  sub,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  sub?: string;
}) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const semicircle = Math.PI * 60;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 140 82" className="w-full max-w-[150px]">
        <path
          d="M 10 76 A 60 60 0 0 1 130 76"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 10 76 A 60 60 0 0 1 130 76"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${pct * semicircle} ${semicircle}`}
        />
        <text
          x="70"
          y="72"
          textAnchor="middle"
          fontSize="26"
          fontWeight="700"
          className="fill-foreground tabular-nums"
        >
          {value}
        </text>
      </svg>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

const tooltipProps = {
  cursor: { fill: "var(--muted)", opacity: 0.35 },
  content: <ChartTooltipCardFromPayload />,
} as const;

function ChartTooltipCardFromPayload(props: any) {
  const { active, payload, label } = props;
  if (!active || !payload?.length) return null;
  return (
    <ChartTooltipCard
      title={label}
      rows={payload.map((p: any) => ({
        label: p.name ?? p.dataKey,
        value: p.value,
        color: p.color ?? p.payload?.fill,
      }))}
    />
  );
}

function PieTooltip(props: any) {
  const { active, payload } = props;
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <ChartTooltipCard
      rows={[{ label: p.name, value: p.value, color: p.payload?.fill }]}
    />
  );
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-[180px] items-center justify-center text-sm text-muted-foreground">
      Sem dados no período
    </div>
  );
}

const DISTRIBUTION_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--brusque-gold)", "var(--chart-4)", "var(--chart-5)", "var(--brusque-green)", "var(--brusque-red)"];

function CompactDonut({ data }: { data: { nome: string; rotulo?: string; total: number }[] }) {
  const total = data.reduce((sum, item) => sum + item.total, 0);
  if (total === 0) return <EmptyState />;
  return (
    <div className="flex h-[248px] flex-col gap-2">
      <div className="relative h-[144px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="nome" innerRadius={46} outerRadius={66} paddingAngle={2} stroke="var(--card)">
              {data.map((item, i) => <Cell key={item.nome} fill={DISTRIBUTION_COLORS[i % DISTRIBUTION_COLORS.length]} />)}
            </Pie>
            <Tooltip content={<PieTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-xl tabular-nums">{total}</strong>
          <span className="text-[10px] text-muted-foreground">Total</span>
        </div>
      </div>
      <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
        {data.map((item, i) => (
          <li key={item.nome} className="flex items-start gap-2 text-xs" title={item.nome}>
            <svg width="8" height="8" className="mt-1 shrink-0" aria-hidden><rect width="8" height="8" rx="2" fill={DISTRIBUTION_COLORS[i % DISTRIBUTION_COLORS.length]} /></svg>
            <span className="min-w-0 flex-1 break-words">{item.rotulo || item.nome}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {((item.total / total) * 100).toFixed(2)}%
            </span>
            <span className="w-10 shrink-0 text-right tabular-nums">({item.total})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BiPage() {
  const queryClient = useQueryClient();
  const [mes, setMes] = useState<string | null>(null);
  const { data: stats } = useSuspenseQuery(biStatsOptions(mes));
  const [atualizando, setAtualizando] = useState(false);
  const [versao, setVersaoState] = useState<BiVersao>(lerVersaoDaUrl);

  function trocarVersao(v: BiVersao) {
    setVersaoState(v);
    const url = new URL(window.location.href);
    if (v === "v1") url.searchParams.delete("v");
    else url.searchParams.set("v", v);
    window.history.replaceState(null, "", url);
  }

  const mesesOpcoes = useMemo(() => ultimosMeses(), []);

  const taxaConclusao =
    stats.totais.total > 0
      ? Math.round((stats.totais.concluidas / stats.totais.total) * 100)
      : 0;

  const secretarias = secretariasComManifestacoes(stats.por_secretaria).map((s) => ({
    ...s,
    rotulo: s.sigla || s.nome,
  }));
  const rankingReclamacoes = [...secretarias]
    .filter((s) => s.reclamacoes > 0)
    .sort((a, b) => b.reclamacoes - a.reclamacoes)
    .slice(0, 8);
  const meses = stats.por_mes.map((m) => ({ ...m, rotulo: rotuloMes(m.mes) }));
  const tipos = stats.por_tipo.map((t) => ({
    ...t,
    nome: TIPO_LABEL[t.tipo] ?? t.tipo,
  }));

  // --- Obras por bairro (mapa + destaques) ---
  const obrasBairros = stats.obras_por_bairro;
  // Bairros identificados mas sem coordenada: não aparecem no mapa.
  const obrasSemCoordenada = obrasBairros
    .filter((b) => b.lat == null || b.lng == null)
    .reduce((s, b) => s + b.total, 0);
  const topObrasTotal = obrasBairros[0];
  const topObrasAtrasadas =
    [...obrasBairros].sort((a, b) => b.atrasadas - a.atrasadas)[0] ?? null;
  const temAtrasadaObras = (topObrasAtrasadas?.atrasadas ?? 0) > 0;
  const obrasPoints: BiMapPoint[] = obrasBairros
    .filter((b) => b.lat != null && b.lng != null)
    .map((b) => {
      const eMaisAtrasado = temAtrasadaObras && b.bairro === topObrasAtrasadas?.bairro;
      return {
        id: b.bairro,
        nome: b.bairro,
        lat: b.lat as number,
        lng: b.lng as number,
        total: b.total,
        cor: eMaisAtrasado ? "var(--brusque-red)" : "var(--brusque-gold)",
        extra: b.atrasadas > 0 ? `${b.atrasadas} atrasadas` : undefined,
        destaque: eMaisAtrasado,
      };
    });

  // --- Saúde por local (UBS e pontos fixos) ---
  const topSaude = stats.saude_locais[0];
  const saudePoints: BiMapPoint[] = stats.saude_locais.map((l) => ({
    id: l.nome,
    nome: l.nome,
    lat: l.lat,
    lng: l.lng,
    total: l.total,
    cor: l.nome === topSaude?.nome ? "var(--chart-1)" : "var(--chart-2)",
    extra: l.atrasadas > 0 ? `${l.atrasadas} atrasadas` : undefined,
    destaque: l.nome === topSaude?.nome && l.total > 0,
  }));

  async function atualizar() {
    setAtualizando(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ["bi-estatisticas"] });
    } finally {
      setAtualizando(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[1400px] px-4 pt-3">
        <div className="flex justify-end">
          <div
            className="flex items-center gap-0.5 rounded-md border border-border bg-card/60 px-1 py-0.5 text-[11px]"
            role="group"
            aria-label="Versão do painel"
          >
            <span className="px-1.5 text-muted-foreground">Versão</span>
            {(["v1", "v2", "v3"] as const).map((v) => (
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
        </div>
      </div>
      {versao === "v1" ? (
        <div className="dark min-h-screen bg-background text-foreground">
          <div className="mx-auto max-w-[1400px] space-y-4 px-4 py-6">
        <header className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card/80 px-4 py-3 shadow-lg shadow-black/20">
          <img
            src="/brasao-brusque.png"
            alt="Prefeitura de Brusque"
            className="h-10 w-auto object-contain"
          />
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight">
              Painel Analítico da Ouvidoria
            </h1>
            <p className="text-sm text-muted-foreground">
              Prefeitura Municipal de Brusque — indicadores agregados, sem dados
              individuais de manifestações
            </p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Select value={mes ?? "todos"} onValueChange={(value) => setMes(value === "todos" ? null : value)}>
              <SelectTrigger aria-label="Filtrar por mês" className="w-[190px] gap-2 border-border bg-muted text-xs font-semibold">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark border-border bg-popover text-popover-foreground">
                <SelectItem value="todos">Todos os meses</SelectItem>
                {mesesOpcoes.map((m) => (
                  <SelectItem key={m} value={m}>{rotuloMes(m)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="hidden text-xs tabular-nums text-muted-foreground sm:block">
              Atualizado em {new Date(stats.gerado_em).toLocaleString("pt-BR")}
            </span>
            <button
              type="button"
              onClick={atualizar}
              disabled={atualizando}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors hover:bg-accent disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${atualizando ? "animate-spin" : ""}`} />
              Atualizar
            </button>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <StatCard
            label="Total de manifestações"
            value={stats.totais.total}
            sub={mes ? `abertas em ${rotuloMes(mes)}` : "desde o início do sistema"}
            accent="bg-chart-1"
          />
          <StatCard
            label="Abertas"
            value={stats.totais.abertas}
            sub="aguardando atendimento"
            accent="bg-brusque-red"
          />
          <StatCard
            label="Em andamento"
            value={stats.totais.em_andamento}
            sub="em tratativa nas secretarias"
            accent="bg-brusque-gold"
          />
          <StatCard
            label="Concluídas"
            value={stats.totais.concluidas}
            sub={`${taxaConclusao}% do total`}
            accent="bg-brusque-green"
          />
          <StatCard
            label="Atrasadas"
            value={stats.totais.atrasadas}
            sub="fora do prazo e não concluídas"
            accent="bg-brusque-red"
          />
        </div>

        {/* Mapa Obras + destaques e medidores */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Panel
            title="Obras — manifestações por bairro"
            icon={<MapPin className="h-4 w-4" />}
            className="lg:col-span-2"
          >
            {obrasPoints.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <BiMap points={obrasPoints} />
                <p className="pt-2 text-[11px] text-muted-foreground">
                  Círculos proporcionais ao volume; contorno vermelho marca o bairro com
                  mais ouvidorias atrasadas.
                  {stats.obras_sem_bairro > 0 &&
                    ` ${stats.obras_sem_bairro} manifestações de Obras sem bairro identificado.`}
                  {obrasSemCoordenada > 0 &&
                    ` ${obrasSemCoordenada} manifestações em bairros identificados sem localização no mapa.`}
                </p>
              </>
            )}
          </Panel>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-lg border border-border bg-card/80 px-3 py-2.5 shadow-lg shadow-black/20">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <Flame className="h-3.5 w-3.5 text-brusque-gold" />
                  Mais manifestações (Obras)
                </p>
                <p className="mt-0.5 truncate text-base font-bold">
                  {topObrasTotal ? topObrasTotal.bairro : "—"}
                </p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {topObrasTotal ? `${topObrasTotal.total} manifestações` : "sem dados"}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card/80 px-3 py-2.5 shadow-lg shadow-black/20">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <AlertTriangle className="h-3.5 w-3.5 text-brusque-red" />
                  Mais atrasadas (Obras)
                </p>
                <p className="mt-0.5 truncate text-base font-bold">
                  {temAtrasadaObras ? topObrasAtrasadas?.bairro : "—"}
                </p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {temAtrasadaObras
                    ? `${topObrasAtrasadas?.atrasadas} atrasadas`
                    : "nenhuma atrasada"}
                </p>
              </div>
            </div>
            <Panel title="Resumo do período" icon={<Activity className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-2">
                <Gauge
                  label="Concluídas"
                  value={stats.totais.concluidas}
                  max={Math.max(stats.totais.total, 1)}
                  color="var(--brusque-green)"
                  sub={`${taxaConclusao}% do total`}
                />
                <Gauge
                  label="Atrasadas"
                  value={stats.totais.atrasadas}
                  max={Math.max(stats.totais.total, 1)}
                  color="var(--brusque-red)"
                />
              </div>
            </Panel>
          </div>
        </div>

        {/* Mapa Saúde + locais */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Panel
            title="Saúde — UBS e unidades com mais manifestações"
            icon={<MapPin className="h-4 w-4" />}
            className="lg:col-span-2"
          >
            {saudePoints.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <BiMap points={saudePoints} />
                <p className="pt-2 text-[11px] text-muted-foreground">
                  Círculos proporcionais ao volume de manifestações de cada local.
                  {stats.saude_sem_ponto > 0 &&
                    ` ${stats.saude_sem_ponto} manifestações da Saúde sem unidade vinculada.`}
                </p>
              </>
            )}
          </Panel>

          <Panel
            title="Locais de saúde — ranking"
            icon={<BarChart3 className="h-4 w-4" />}
          >
            {stats.saude_locais.length === 0 ? (
              <EmptyState />
            ) : (
              <ResponsiveContainer
                width="100%"
                height={Math.max(240, Math.min(stats.saude_locais.length, 10) * 40)}
              >
                <BarChart
                  data={stats.saude_locais.slice(0, 10)}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="nome"
                    width={130}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...tooltipProps} />
                  <Bar
                    dataKey="total"
                    name="Manifestações"
                    fill="var(--chart-2)"
                    radius={[0, 4, 4, 0]}
                    barSize={16}
                  >
                    <LabelList dataKey="total" position="right" fill="var(--muted-foreground)" fontSize={11} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel
            title="Evolução mensal"
            icon={<TrendingUp className="h-4 w-4" />}
            className="h-[320px]"
          >
            {meses.length === 0 ? (
              <EmptyState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={meses} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="biTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="biConcluidas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brusque-green)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--brusque-green)" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="rotulo"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...tooltipProps} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Recebidas"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fill="url(#biTotal)"
                  >
                    <LabelList dataKey="total" position="top" fill="var(--muted-foreground)" fontSize={11} />
                  </Area>
                  <Area
                    type="monotone"
                    dataKey="concluidas"
                    name="Concluídas no mês"
                    stroke="var(--brusque-green)"
                    strokeWidth={2}
                    fill="url(#biConcluidas)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Panel>

          <Panel
            title="Bairros com mais manifestações"
            icon={<Clock className="h-4 w-4" />}
            className="h-[320px]"
          >
            {stats.por_bairro.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="flex h-full flex-col">
                <div className="min-h-0 flex-1">
                  <ResponsiveContainer
                    width="100%"
                    height={230}
                  >
                    <BarChart
                      data={stats.por_bairro}
                      layout="vertical"
                      margin={{ top: 4, right: 24, left: 8, bottom: 0 }}
                    >
                      <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="nome"
                        width={110}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip {...tooltipProps} />
                      <Bar dataKey="total" name="Manifestações" fill="var(--chart-3)" radius={[0, 4, 4, 0]} barSize={14}>
                        <LabelList dataKey="total" position="right" fill="var(--muted-foreground)" fontSize={11} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {stats.sem_bairro > 0 && (
                  <p className="pt-2 text-[11px] text-muted-foreground">
                    {stats.sem_bairro} manifestações sem bairro identificado no endereço
                  </p>
                )}
              </div>
            )}
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Panel
            title="Manifestações por secretaria"
            icon={<PieChartIcon className="h-4 w-4" />}
          >
            <CompactDonut data={secretarias.map((s) => ({ nome: s.nome, rotulo: s.rotulo, total: s.total }))} />
          </Panel>
          <Panel
            title="Secretarias com mais reclamações"
            icon={<Flame className="h-4 w-4" />}
          >
            {rankingReclamacoes.length === 0 ? <EmptyState /> : (
              <ol className="h-[248px] space-y-3 overflow-y-auto pr-1">
                {rankingReclamacoes.map((s, i) => (
                  <li key={s.nome}>
                    <div className="mb-1 flex items-start gap-2 text-xs">
                      <span className="w-4 shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                      <span className="min-w-0 flex-1 break-words">{s.nome}</span>
                      <strong className="shrink-0 tabular-nums">{s.reclamacoes}</strong>
                    </div>
                    <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-brusque-red" style={{ width: `${s.reclamacoes / rankingReclamacoes[0].reclamacoes * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel
            title="Por tipo de manifestação"
            icon={<Activity className="h-4 w-4" />}
          >
            <CompactDonut data={tipos.map((t) => ({ nome: t.nome, total: t.total }))} />
          </Panel>
        </div>

        <footer className="flex items-center justify-between rounded-lg border border-border bg-card/80 px-5 py-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-brusque-green" />
            Dados anonimizados e agregados — nenhuma manifestação individual é exposta
          </span>
          <span>OuviDesk · Prefeitura de Brusque</span>
        </footer>
          </div>
        </div>
      ) : versao === "v2" ? (
        <BiVersaoMte stats={stats} mes={mes} mesesOpcoes={mesesOpcoes} onMesChange={setMes} />
      ) : (
        <BiVersaoCgu stats={stats} mes={mes} mesesOpcoes={mesesOpcoes} onMesChange={setMes} />
      )}
    </div>
  );
}
