import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { estadoAtualizacao } from "@/lib/atualizacao-estado";
import { AtualizacaoPassos } from "@/components/atualizacao-passos";
import brusqueLogo from "@/assets/brusque-brasao.png";

export const ATUALIZACAO_ATUAL_KEY = ["atualizacao-atual"];
const NOMES = ["Baixando alterações", "Preparando a versão", "Atualizando o banco", "Trocando a versão", "Conferindo o sistema"];

// O que o OuviDesk faz — exibido em rodízio enquanto a atualização roda,
// para a espera mostrar o sistema em vez de só uma barra parada.
const FATOS = [
  "Recebe as manifestações da Ouvidoria — reclamações, solicitações, denúncias, elogios, sugestões e pedidos de informação (e-SIC).",
  "A triagem encaminha cada ouvidoria à secretaria e ao local responsável.",
  "O Ouvidorzinho confere as ouvidorias no 1Doc e mantém status, categoria e endereço atualizados.",
  "O painel mostra os mapas de Saúde, Vigilância e Obras e os protocolos atrasados.",
  "O BI consolida os números da Ouvidoria para relatórios e transparência.",
  "O backup automático protege os dados da Ouvidoria.",
];

type JobAtual = { id: string; status: string; etapa: number; etapas_total: number; mensagem: string | null; created_at: string; updated_at: string };

/** Acompanha a atualização da VPS em segundo plano em qualquer tela e recarrega ao concluir. */
export function AtualizacaoOverlay() {
  const isAdmin = useIsAdmin();
  const acompanhando = useRef<string | null>(null);
  const [fechado, setFechado] = useState<string | null>(null);
  const [fato, setFato] = useState(0);
  const { data: job } = useQuery({
    queryKey: ATUALIZACAO_ATUAL_KEY,
    enabled: isAdmin,
    retry: false,
    refetchInterval: q => (q.state.data && ["pendente", "rodando"].includes((q.state.data as JobAtual).status)) || acompanhando.current ? 2000 : 15000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("atualizacao_jobs")
        .select("id, status, etapa, etapas_total, mensagem, created_at, updated_at")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as JobAtual | null;
    },
  });

  const ativo = !!job && (job.status === "pendente" || job.status === "rodando");
  useEffect(() => {
    if (ativo && job) acompanhando.current = job.id;
    if (job && acompanhando.current === job.id && job.status === "concluido") {
      const t = setTimeout(() => window.location.reload(), 1500);
      return () => clearTimeout(t);
    }
    if (job && acompanhando.current === job.id && job.status === "erro") acompanhando.current = null;
  }, [ativo, job]);

  // Rodízio dos fatos enquanto a atualização roda.
  useEffect(() => {
    if (!ativo) return;
    const t = setInterval(() => setFato(f => (f + 1) % FATOS.length), 5000);
    return () => clearInterval(t);
  }, [ativo]);

  const concluindo = job?.status === "concluido" && acompanhando.current === job.id;
  if (!job || (!ativo && !concluindo)) return null;
  if (fechado === job.id && !concluindo) return null;
  // Pedido na fila há mais de 1 min sem o serviço da VPS pegar: não bloqueia a tela
  // (a página Atualização mostra como ativar o serviço).
  if (estadoAtualizacao(job).podeCancelar) return null;
  // Sem notícia da VPS há mais de 3 min: considera travado e não bloqueia a tela.
  if (!concluindo && estadoAtualizacao(job).semResposta) return null;

  const pct = concluindo ? 100 : Math.max(5, (job.etapa / job.etapas_total) * 100);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg space-y-5 rounded-xl border bg-card p-6 text-center shadow-lg sm:p-8">
        <img src={brusqueLogo} alt="Brasão de Brusque" className="mx-auto h-12 w-12 object-contain" />
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">{concluindo ? "Atualização concluída!" : "Estamos atualizando o sistema"}</h2>
          <p className="text-sm text-muted-foreground">
            {concluindo
              ? "Recarregando a página…"
              : job.status === "pendente"
                ? "Aguardando a VPS iniciar…"
                : `Etapa ${job.etapa}/${job.etapas_total} — ${NOMES[job.etapa - 1] ?? "Iniciando"}`}
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-5xl font-extrabold tabular-nums tracking-tight">{Math.round(pct)}%</div>
          <Progress value={pct} className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-emerald-500" />
        </div>

        <AtualizacaoPassos nomes={NOMES} etapa={job.etapa} etapasTotal={job.etapas_total} concluido={concluindo} />

        {!concluindo && (
          <div className="rounded-lg bg-muted/50 p-3 text-left">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Info className="h-3.5 w-3.5" /> O que o OuviDesk faz
            </div>
            <p key={fato} className="animate-in fade-in text-sm duration-500">{FATOS[fato]}</p>
          </div>
        )}

        {job.mensagem && !concluindo && <p className="truncate text-xs text-muted-foreground">{job.mensagem}</p>}
        <p className="text-xs text-muted-foreground">A página recarrega sozinha quando terminar.</p>
        {!concluindo && (
          <Button variant="outline" size="sm" onClick={() => setFechado(job.id)}>Continuar usando o sistema</Button>
        )}
      </div>
    </div>
  );
}
