import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { BiMap, type BiMapPoint } from "@/components/bi-map";
import { ChartTooltipCard } from "@/components/chart-tooltip";
import { secretariasComManifestacoes } from "@/lib/bi-visualization";
import { pct, rotuloMes, type BiStats } from "@/lib/bi-tipos";

type Props = {
  stats: BiStats;
  mes: string | null;
  mesesOpcoes: string[];
  onMesChange: (mes: string | null) => void;
};

function tooltipProps() {
  return {
    cursor: { fill: "#e2e8f0", opacity: 0.5 },
    content: <ChartTooltipCardFromPayload />,
  } as const;
}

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

function Kpi({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-lg bg-white px-4 py-3 text-center shadow-sm ring-1 ring-slate-200">
      <p className="text-[11px] font-bold uppercase tracking-widest text-[#1d4e89]">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-[#16324f]">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-slate-500">{sub}</p>}
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-center text-sm font-bold uppercase tracking-wide text-[#1d4e89]">
        {titulo}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** v2 — modelo MTE (Power BI): tema claro, cartões brancos, títulos em azul. */
export function BiVersaoMte({ stats, mes, mesesOpcoes, onMesChange }: Props) {
  const [aba, setAba] = useState<"inicio" | "esic">("inicio");
  const mesLabel = mes ? rotuloMes(mes) : "Todos os meses";
  const taxaConclusao = Math.round(pct(stats.totais.concluidas, stats.totais.total));
  const taxaAtrasadas = pct(stats.totais.atrasadas, stats.totais.em_andamento);
  const esic = stats.por_tipo.find((t) => t.tipo === "esic");

  const secretarias = secretariasComManifestacoes(stats.por_secretaria)
    .map((s) => ({
      nome: s.sigla || s.nome,
      concluidas: s.concluidas,
      emAndamento: s.total - s.concluidas,
      total: s.total,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const locais = [...stats.por_local].slice(0, 5);

  const obrasBairros = stats.obras_por_bairro;
  const obrasSemCoordenada = obrasBairros
    .filter((b) => b.lat == null || b.lng == null)
    .reduce((s, b) => s + b.total, 0);
  const topObrasAtrasadas =
    [...obrasBairros].sort((a, b) => b.atrasadas - a.atrasadas)[0] ?? null;
  const obrasPoints: BiMapPoint[] = obrasBairros
    .filter((b) => b.lat != null && b.lng != null)
    .map((b) => ({
      id: b.bairro,
      nome: b.bairro,
      lat: b.lat as number,
      lng: b.lng as number,
      total: b.total,
      cor:
        topObrasAtrasadas && b.bairro === topObrasAtrasadas.bairro && b.atrasadas > 0
          ? "#dc2626"
          : "#1d4e89",
      extra: b.atrasadas > 0 ? `${b.atrasadas} atrasadas` : undefined,
      destaque: topObrasAtrasadas?.bairro === b.bairro && b.atrasadas > 0,
    }));

  const situacao = [
    { nome: "Concluída", total: stats.totais.concluidas, cor: "#16324f" },
    { nome: "Em andamento", total: stats.totais.em_andamento, cor: "#2563eb" },
    { nome: "Abertas", total: stats.totais.abertas, cor: "#cbd5e1" },
  ];

  const vencimento = [
    { nome: "Vencidas", total: stats.vencimento.vencidas, cor: "#dc2626" },
    { nome: "Até 20 dias", total: stats.vencimento.ate_20, cor: "#d97706" },
    { nome: "Até 30 dias", total: stats.vencimento.ate_30, cor: "#2563eb" },
    { nome: "Mais de 30 dias", total: stats.vencimento.mais_30, cor: "#16a34a" },
  ];

  return (
    <div className="min-h-screen bg-[#eef1f6] text-slate-800">
      <div className="mx-auto max-w-[1400px] space-y-4 px-4 py-4">
        <header className="flex flex-wrap items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
          <img src="/brasao-brusque.png" alt="Prefeitura de Brusque" className="h-10 w-auto object-contain" />
          <h1 className="text-2xl font-bold tracking-tight text-[#1d4e89]">
            Painel da Ouvidoria - Brusque
          </h1>
          <div className="ml-auto text-right text-xs leading-5 text-slate-600">
            <p className="font-bold text-slate-800">PREFEITURA DE BRUSQUE</p>
            <p>Fonte: OuviDesk</p>
            <p>
              Última atualização{" "}
              {new Date(stats.gerado_em).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </header>

        <div className="flex flex-wrap items-stretch gap-3">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setAba("inicio")}
              className={`rounded-lg border px-6 py-2 text-sm font-bold uppercase tracking-wide ${
                aba === "inicio"
                  ? "border-[#1d4e89] bg-[#1d4e89] text-white"
                  : "border-[#1d4e89] bg-white text-[#1d4e89] hover:bg-blue-50"
              }`}
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => setAba("esic")}
              className={`rounded-lg border px-6 py-2 text-sm font-bold uppercase tracking-wide ${
                aba === "esic"
                  ? "border-[#1d4e89] bg-[#1d4e89] text-white"
                  : "border-[#1d4e89] bg-white text-[#1d4e89] hover:bg-blue-50"
              }`}
            >
              E-SIC
            </button>
          </div>

          <div className="flex min-w-[220px] flex-col items-center justify-center rounded-lg bg-white px-4 py-2 shadow-sm ring-1 ring-slate-200">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#1d4e89]">
              Período
            </p>
            <select
              value={mes ?? "todos"}
              onChange={(e) => onMesChange(e.target.value === "todos" ? null : e.target.value)}
              aria-label="Filtrar por mês"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-800"
            >
              <option value="todos">Todos os meses</option>
              {mesesOpcoes.map((m) => (
                <option key={m} value={m}>
                  {rotuloMes(m)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Total" value={stats.totais.total.toLocaleString("pt-BR")} sub={mesLabel} />
            <Kpi
              label="Em andamento"
              value={stats.totais.em_andamento.toLocaleString("pt-BR")}
              sub={`${pct(stats.totais.em_andamento, stats.totais.total).toFixed(1)}% do total`}
            />
            <Kpi
              label="Concluídas"
              value={stats.totais.concluidas.toLocaleString("pt-BR")}
              sub={`${taxaConclusao}% do total`}
            />
            <Kpi
              label="Atrasadas"
              value={stats.totais.atrasadas.toLocaleString("pt-BR")}
              sub={`${taxaAtrasadas.toFixed(1)}% das em andamento`}
            />
          </div>
        </div>

        {aba === "esic" && (
          <div className="rounded-lg bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-slate-200">
            <strong>e-SIC:</strong>{" "}
            {esic ? (
              <>
                {esic.total} manifestações no período (
                {pct(esic.total, stats.totais.total).toFixed(2)}% do total). Os pedidos de
                e-SIC não entram na triagem automática.
              </>
            ) : (
              "nenhuma manifestação de e-SIC no período."
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Secao titulo="Manifestações por secretaria">
              {secretarias.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">Sem dados no período</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={secretarias}
                    layout="vertical"
                    margin={{ top: 4, right: 48, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="nome"
                      width={130}
                      tick={{ fill: "#334155", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip {...tooltipProps()} />
                    <Bar dataKey="concluidas" name="Concluídas" stackId="s" fill="#16324f" barSize={18} />
                    <Bar dataKey="emAndamento" name="Em andamento" stackId="s" fill="#93c5fd" barSize={18}>
                      <LabelList dataKey="total" position="right" fill="#475569" fontSize={11} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
              <p className="mt-1 text-[11px] text-slate-500">
                Barras empilhadas por situação; o número à direita é o total da secretaria.
              </p>
            </Secao>
          </div>

          <Secao titulo="Manifestações por local">
            {locais.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">Sem dados no período</p>
            ) : (
              <ol className="divide-y divide-slate-100">
                {locais.map((l) => (
                  <li key={l.nome} className="py-2.5">
                    <p className="text-sm text-slate-700">{l.nome}</p>
                    <p className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold tabular-nums text-slate-800">
                        {l.total.toLocaleString("pt-BR")}
                      </span>
                      <span className="tabular-nums text-slate-500">
                        {pct(l.total, stats.totais.total).toFixed(2)}%
                      </span>
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Secao>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Secao titulo="Por bairro">
              {obrasPoints.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center gap-1 px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    Sem manifestações de Obras com bairro em {mesLabel}
                  </p>
                  <p className="text-xs text-slate-500">
                    {stats.obras_sem_bairro > 0
                      ? `${stats.obras_sem_bairro} manifestações de Obras sem bairro identificado no período.`
                      : "Nenhuma manifestação de Obras no período."}
                  </p>
                </div>
              ) : (
                <>
                  <BiMap points={obrasPoints} rotulos />
                  <p className="pt-2 text-[11px] text-slate-500">
                    Círculos proporcionais ao volume; contorno vermelho marca o bairro com
                    mais ouvidorias atrasadas.
                    {stats.obras_sem_bairro > 0 &&
                      ` ${stats.obras_sem_bairro} manifestações de Obras sem bairro identificado.`}
                    {obrasSemCoordenada > 0 &&
                      ` ${obrasSemCoordenada} manifestações em bairros identificados sem localização no mapa.`}
                  </p>
                </>
              )}
            </Secao>
          </div>

          <Secao titulo="Manifestação por situação">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={situacao} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="nome"
                  tick={{ fill: "#334155", fontSize: 11 }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...tooltipProps()} />
                <Bar dataKey="total" name="Manifestações" radius={[4, 4, 0, 0]} barSize={56}>
                  {situacao.map((s) => (
                    <Cell key={s.nome} fill={s.cor} />
                  ))}
                  <LabelList dataKey="total" position="top" fill="#475569" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Secao>
        </div>

        <Secao titulo="Indicativo de dias para vencimento">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={vencimento}
              layout="vertical"
              margin={{ top: 4, right: 48, left: 8, bottom: 0 }}
            >
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="nome"
                width={130}
                tick={{ fill: "#334155", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...tooltipProps()} />
              <Bar dataKey="total" name="Manifestações" radius={[0, 4, 4, 0]} barSize={22}>
                {vencimento.map((v) => (
                  <Cell key={v.nome} fill={v.cor} />
                ))}
                <LabelList dataKey="total" position="right" fill="#475569" fontSize={11} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-1 text-[11px] text-slate-500">
            Manifestações em andamento, por dias restantes até o fim do prazo.
          </p>
        </Secao>

        <footer className="flex items-center justify-between rounded-lg bg-white px-5 py-3 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">
          <span>Dados anonimizados e agregados — nenhuma manifestação individual é exposta</span>
          <span>Painel da Ouvidoria — Prefeitura de Brusque</span>
        </footer>
      </div>
    </div>
  );
}
