import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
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

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-sm font-bold uppercase tracking-wide text-[#1d4e89]">{titulo}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** v3 — modelo CGU (painel de controle): barra lateral escura, série, ranking e tabela. */
export function BiVersaoCgu({ stats, mes, mesesOpcoes, onMesChange }: Props) {
  const [filtroSec, setFiltroSec] = useState<string>("todas");
  const [abaPerfil, setAbaPerfil] = useState<"tipo" | "situacao" | "vencimento">("tipo");

  const secretarias = secretariasComManifestacoes(stats.por_secretaria)
    .map((s) => ({
      nome: s.nome,
      sigla: s.sigla,
      rotulo: s.sigla || s.nome,
      total: s.total,
      concluidas: s.concluidas,
      emAndamento: s.total - s.concluidas,
      atrasadas: s.atrasadas,
    }))
    .sort((a, b) => b.total - a.total);

  const visiveis =
    filtroSec === "todas" ? secretarias : secretarias.filter((s) => s.nome === filtroSec);
  const top5 = secretarias.slice(0, 5);
  const ranking = visiveis.slice(0, 10);
  const tabela = visiveis.slice(0, 12);

  const serie = stats.por_mes.map((m) => ({ ...m, rotulo: rotuloMes(m.mes) }));
  const taxaConclusao = Math.round(pct(stats.totais.concluidas, stats.totais.total));
  const taxaAtrasadas = pct(stats.totais.atrasadas, stats.totais.em_andamento);
  const mesLabel = mes ? rotuloMes(mes) : "Todos os meses";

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

  const perfil =
    abaPerfil === "tipo"
      ? stats.por_tipo.map((t) => ({
          nome: t.tipo === "esic" ? "e-SIC" : t.tipo === "ouvidoria" ? "Ouvidoria" : t.tipo,
          total: t.total,
        }))
      : abaPerfil === "situacao"
        ? [
            { nome: "Concluída", total: stats.totais.concluidas },
            { nome: "Em andamento", total: stats.totais.em_andamento },
            { nome: "Abertas", total: stats.totais.abertas },
          ]
        : [
            { nome: "Vencidas", total: stats.vencimento.vencidas },
            { nome: "Até 20 dias", total: stats.vencimento.ate_20 },
            { nome: "Até 30 dias", total: stats.vencimento.ate_30 },
            { nome: "Mais de 30 dias", total: stats.vencimento.mais_30 },
          ];

  const rosca = [
    ...top5.map((s) => ({ nome: s.rotulo, total: s.total })),
    {
      nome: "Outras",
      total: Math.max(0, stats.totais.total - top5.reduce((s, x) => s + x.total, 0)),
    },
  ].filter((d) => d.total > 0);
  const CORES_ROSCA = ["#16324f", "#2563eb", "#0e7490", "#16a34a", "#d97706", "#94a3b8"];

  return (
    <div className="flex min-h-screen bg-[#eef1f6] text-slate-800">
      <aside className="flex w-60 shrink-0 flex-col gap-4 bg-[#0b2a4a] p-4 text-white">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest">Painel da Ouvidoria</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-widest text-sky-200/80">
            Prefeitura de Brusque
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-sky-200/80">
              Secretaria
            </span>
            <select
              value={filtroSec}
              onChange={(e) => setFiltroSec(e.target.value)}
              className="w-full rounded-md border border-sky-800 bg-[#123c63] px-2 py-1.5 text-sm text-white"
            >
              <option value="todas">Todas as secretarias</option>
              {secretarias.map((s) => (
                <option key={s.nome} value={s.nome}>
                  {s.rotulo}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-[10px] text-sky-200/70">
              Aplica-se ao ranking e à tabela.
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-sky-200/80">
              Período
            </span>
            <select
              value={mes ?? "todos"}
              onChange={(e) => onMesChange(e.target.value === "todos" ? null : e.target.value)}
              className="w-full rounded-md border border-sky-800 bg-[#123c63] px-2 py-1.5 text-sm text-white"
            >
              <option value="todos">Todos os meses</option>
              {mesesOpcoes.map((m) => (
                <option key={m} value={m}>
                  {rotuloMes(m)}
                </option>
              ))}
            </select>
          </label>

          {filtroSec !== "todas" && (
            <button
              type="button"
              onClick={() => setFiltroSec("todas")}
              className="rounded-md border border-sky-700 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-sky-900"
            >
              Limpar filtros
            </button>
          )}
        </div>

        <p className="mt-auto text-[11px] leading-5 text-sky-200/70">
          Fonte: OuviDesk
          <br />
          Última atualização {new Date(stats.gerado_em).toLocaleDateString("pt-BR")}
        </p>
      </aside>

      <main className="min-w-0 flex-1 space-y-4 p-4">
        <header className="flex flex-wrap items-end gap-3 rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Município de Brusque
            </p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums text-[#16324f]">
              {stats.totais.total.toLocaleString("pt-BR")}{" "}
              <span className="text-sm font-semibold text-slate-500">
                total de manifestações
              </span>
            </p>
          </div>
          <p className="ml-auto text-sm tabular-nums text-slate-500">
            {stats.total_secretarias} secretarias
          </p>
        </header>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-[#16a34a] px-4 py-3 text-white shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/80">
              Em andamento
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {stats.totais.em_andamento.toLocaleString("pt-BR")}
            </p>
            <p className="text-xs text-white/80">
              {pct(stats.totais.em_andamento, stats.totais.total).toFixed(1)}% do total
            </p>
          </div>
          <div className="rounded-lg bg-[#0e7490] px-4 py-3 text-white shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/80">
              Concluídas
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {stats.totais.concluidas.toLocaleString("pt-BR")}
            </p>
            <p className="text-xs text-white/80">{taxaConclusao}% do total</p>
          </div>
          <div className="rounded-lg bg-[#1e3a5f] px-4 py-3 text-white shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/80">
              Atrasadas
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {stats.totais.atrasadas.toLocaleString("pt-BR")}
            </p>
            <p className="text-xs text-white/80">
              {taxaAtrasadas.toFixed(1)}% das em andamento
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Secao titulo="Série histórica">
              {serie.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">Sem dados no período</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={serie} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="rotulo"
                      tick={{ fill: "#64748b", fontSize: 11 }}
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
                    <Line
                      type="monotone"
                      dataKey="total"
                      name="Recebidas"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="concluidas"
                      name="Concluídas no mês"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
              <p className="mt-1 text-[11px] text-slate-500">
                Evolução da quantidade de manifestações registradas por mês.
              </p>
            </Secao>
          </div>

          <Secao titulo="Manifestações por secretaria">
            <ol className="divide-y divide-slate-100">
              {top5.map((s) => (
                <li key={s.nome} className="py-2">
                  <p className="text-sm text-slate-700">{s.nome}</p>
                  <p className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold tabular-nums text-slate-800">
                      {s.total.toLocaleString("pt-BR")}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      {pct(s.total, stats.totais.total).toFixed(2)}%
                    </span>
                  </p>
                </li>
              ))}
            </ol>
          </Secao>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Secao titulo="Ranking — manifestações por secretaria">
              {ranking.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">Sem dados no período</p>
              ) : (
                <ResponsiveContainer width="100%" height={Math.max(220, ranking.length * 36)}>
                  <BarChart
                    data={ranking}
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
                      dataKey="rotulo"
                      width={120}
                      tick={{ fill: "#334155", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip {...tooltipProps()} />
                    <Bar dataKey="total" name="Manifestações" fill="#1d4e89" radius={[0, 4, 4, 0]} barSize={16}>
                      <LabelList dataKey="total" position="right" fill="#475569" fontSize={11} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Secao>
          </div>

          <Secao titulo="Perfil das manifestações">
            <div className="mb-2 flex gap-1">
              {(
                [
                  ["tipo", "Tipo"],
                  ["situacao", "Situação"],
                  ["vencimento", "Vencimento"],
                ] as const
              ).map(([id, rotulo]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAbaPerfil(id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    abaPerfil === id
                      ? "bg-[#1d4e89] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={perfil}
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
                  width={110}
                  tick={{ fill: "#334155", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...tooltipProps()} />
                <Bar dataKey="total" name="Manifestações" fill="#0e7490" radius={[0, 4, 4, 0]} barSize={16}>
                  <LabelList dataKey="total" position="right" fill="#475569" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Secao>
        </div>

        <Secao titulo="Por bairro — manifestações de Obras">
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

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Secao titulo="Resolutividade (a demanda foi resolvida?)">
            <div className="flex items-center justify-around py-4">
              <div className="text-center">
                <ThumbsUp className="mx-auto h-8 w-8 text-[#16a34a]" />
                <p className="mt-2 text-2xl font-bold tabular-nums text-[#16a34a]">
                  {taxaConclusao}%
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Sim</p>
              </div>
              <div className="text-center">
                <ThumbsDown className="mx-auto h-8 w-8 text-[#dc2626]" />
                <p className="mt-2 text-2xl font-bold tabular-nums text-[#dc2626]">
                  {100 - taxaConclusao}%
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Não</p>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500">
              Proporção de manifestações concluídas no período.
            </p>
          </Secao>

          <div className="lg:col-span-2">
            <Secao titulo="Manifestações por secretaria">
              <div className="flex flex-wrap items-center gap-6">
                <ResponsiveContainer width={220} height={180}>
                  <PieChart>
                    <Pie
                      data={rosca}
                      dataKey="total"
                      nameKey="nome"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="#fff"
                    >
                      {rosca.map((d, i) => (
                        <Cell key={d.nome} fill={CORES_ROSCA[i % CORES_ROSCA.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }: any) => {
                        if (!active || !payload?.length) return null;
                        const p = payload[0];
                        return (
                          <ChartTooltipCard
                            rows={[{ label: p.name, value: p.value, color: p.payload?.fill }]}
                          />
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="min-w-[220px] flex-1 space-y-1.5">
                  {rosca.map((d, i) => (
                    <li key={d.nome} className="flex items-center gap-2 text-xs">
                      <svg width="8" height="8" className="shrink-0" aria-hidden>
                        <rect width="8" height="8" rx="2" fill={CORES_ROSCA[i % CORES_ROSCA.length]} />
                      </svg>
                      <span className="min-w-0 flex-1 break-words">{d.nome}</span>
                      <span className="tabular-nums text-slate-500">
                        {pct(d.total, stats.totais.total).toFixed(1)}%
                      </span>
                      <span className="w-12 text-right tabular-nums">({d.total})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Secao>
          </div>
        </div>

        <Secao titulo="Tabela com dados consolidados da Ouvidoria">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-widest text-slate-500">
                  <th className="py-2 pr-2 font-semibold">Secretaria</th>
                  <th className="py-2 pr-2 text-right font-semibold">Total</th>
                  <th className="py-2 pr-2 text-right font-semibold">Concluídas</th>
                  <th className="py-2 pr-2 text-right font-semibold">Em andamento</th>
                  <th className="py-2 pr-2 text-right font-semibold">Atrasadas</th>
                  <th className="py-2 text-right font-semibold">% Concluídas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tabela.map((s) => (
                  <tr key={s.nome} className="tabular-nums">
                    <td className="py-2 pr-2">{s.nome}</td>
                    <td className="py-2 pr-2 text-right font-semibold">{s.total}</td>
                    <td className="py-2 pr-2 text-right">{s.concluidas}</td>
                    <td className="py-2 pr-2 text-right">{s.emAndamento}</td>
                    <td className="py-2 pr-2 text-right text-[#dc2626]">{s.atrasadas}</td>
                    <td className="py-2 text-right">
                      {pct(s.concluidas, s.total).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tabela.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500">Sem dados no período</p>
          )}
        </Secao>

        <footer className="flex items-center justify-between rounded-lg bg-white px-5 py-3 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">
          <span>Dados anonimizados e agregados — nenhuma manifestação individual é exposta</span>
          <span>Painel da Ouvidoria — Prefeitura de Brusque</span>
        </footer>
      </main>
    </div>
  );
}
