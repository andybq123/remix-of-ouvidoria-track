import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useIsSuperAdmin } from "@/hooks/use-is-super-admin";
import { supabase } from "@/integrations/supabase/client";
import { ResultadosConferencia } from "@/components/onedoc-batch-history";
import type { OnedocJob } from "@/lib/onedoc.functions";
import {
  MusePausarButton,
  MuseStatusCard,
  resumoJob,
  useMuseStatus,
} from "@/components/muse-status-card";

export const Route = createFileRoute("/_authenticated/muse")({
  beforeLoad: async () => {
    // Ouvidorzinho desabilitado para o usuário (aba Usuários): o painel não abre.
    const { data } = await supabase.rpc("posso_usar_ouvidorzinho");
    if (data === false) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Ouvidorzinho — OuviDesk" },
      {
        name: "description",
        content: "Ouvidorzinho, movido pelo Muse: status, conferências de ouvidorias atrasadas no 1Doc e pausa.",
      },
      { property: "og:title", content: "Ouvidorzinho — OuviDesk" },
      {
        property: "og:description",
        content: "Integração Muse: conferências de atrasadas no 1Doc.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MusePage,
});

const STATUS: Record<string, string> = {
  pendente: "aguardando",
  executando: "executando",
  concluido: "concluído",
  erro: "erro",
};

/** Uma conferência do Muse no histórico, com o relatório por ouvidoria expansível. */
function JobMuse({ job }: { job: OnedocJob }) {
  const [aberto, setAberto] = useState(false);
  const r = resumoJob(job);
  const resultados = Array.isArray(job.resultados) ? job.resultados : [];
  return (
    <div className="py-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setAberto(!aberto)}
          aria-expanded={aberto}
          aria-label={`Relatório da conferência de ${new Date(job.created_at).toLocaleString("pt-BR")}`}
        >
          {aberto ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
        <span className="w-36 text-muted-foreground">
          {new Date(job.created_at).toLocaleString("pt-BR")}
        </span>
        <Badge variant="secondary">Muse</Badge>
        <Badge
          variant={
            job.status === "erro"
              ? "destructive"
              : job.status === "concluido"
                ? "default"
                : "secondary"
          }
        >
          {STATUS[job.status] ?? job.status}
        </Badge>
        <span>
          {job.processados}/{job.total} conferidas · {r.encerradas} encerradas ·{" "}
          {r.continuam} continuam atrasadas · {r.erros} erros
        </span>
        {job.mensagem && <span className="text-muted-foreground">— {job.mensagem}</span>}
        <Link
          to="/agente-1doc"
          className="ml-auto text-primary underline underline-offset-2"
        >
          Ver no Agente 1Doc
        </Link>
      </div>
      {aberto && (
        <div className="mt-3 space-y-3">
          {job.finalizado_em && (
            <p className="text-xs text-muted-foreground">
              Finalizado em {new Date(job.finalizado_em).toLocaleString("pt-BR")}
            </p>
          )}
          {resultados.length < job.processados && (
            <p className="text-sm text-muted-foreground">
              Este lote antigo não preservou todos os resultados individuais.
            </p>
          )}
          {!resultados.length ? (
            <p className="text-sm text-muted-foreground">Nenhuma conferência registrada neste lote.</p>
          ) : (
            <ResultadosConferencia resultados={resultados} />
          )}
        </div>
      )}
    </div>
  );
}

function MusePage() {
  const isAdmin = useIsAdmin();
  const isSuperAdmin = useIsSuperAdmin();
  const { data, isLoading, error } = useMuseStatus(isAdmin && isSuperAdmin);

  if (!isAdmin)
    return <p className="p-6 text-muted-foreground">Acesso restrito a administradores.</p>;

  // Admin sem acesso total: só o botão de pergunta, sem status,
  // conferências, pausa ou histórico.
  if (!isSuperAdmin)
    return (
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6" /> Ouvidorzinho
          </h1>
          <p className="text-sm text-muted-foreground">
            Pergunte ao Ouvidorzinho sobre as ouvidorias, atrasadas e o andamento do sistema.
          </p>
        </div>
        <Button size="sm" asChild>
          <Link to="/muse-chat">Perguntar ao Ouvidorzinho</Link>
        </Button>
      </div>
    );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="h-6 w-6" /> Ouvidorzinho
        </h1>
        <p className="text-sm text-muted-foreground">
          O Ouvidorzinho é o assistente do OuviDesk, movido pelo Muse, um agente externo: ele chama a API do OuviDesk para listar as ouvidorias
          atrasadas, pedir a conferência no 1Doc e acompanhar o resultado. A conferência é pedida e
          acompanhada pelo Assistente; a leitura da página do 1Doc e a baixa continuam sendo feitas
          pelo agente do 1Doc na VPS, com auditoria e reversão.
        </p>
      </div>

      <MuseStatusCard />

      <Card>
        <CardHeader>
          <CardTitle>Como funciona</CardTitle>
          <CardDescription>Três endpoints, com token próprio (MUSE_API_TOKEN).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <code className="text-xs">GET /api/public/muse/atrasadas</code> — lista as atrasadas
            elegíveis, sem alterar nada.
          </p>
          <p>
            <code className="text-xs">POST /api/public/muse/conferir-atrasadas</code> — enfileira a
            conferência. Com <code className="text-xs">simulacao: true</code> não insere nada, só
            devolve o que seria conferido.
          </p>
          <p>
            <code className="text-xs">GET /api/public/muse/jobs/{"{id}"}</code> — status e resultado
            do job, com resumo de encerradas, ainda atrasadas e erros.
          </p>
          <p className="text-muted-foreground">
            O token é informado em{" "}
            <Link to="/ia-config" className="text-primary underline underline-offset-2">
              Configurações &gt; IA
            </Link>{" "}
            e fica guardado no sistema; como alternativa, vale o <code>MUSE_API_TOKEN</code> do
            .env.local da VPS. O token guardado no sistema vence o do ambiente. Ele nunca aparece
            aqui — só os últimos 4 caracteres. Sem token em lugar nenhum, os endpoints respondem
            500; com ele errado, 401.
          </p>
          <Button size="sm" asChild>
            <Link to="/muse-chat">Perguntar ao Ouvidorzinho</Link>
          </Button>
          {data && <MusePausarButton pausado={data.pausado} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de conferências do Muse</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Carregando histórico…</p>
          ) : error ? (
            <p className="text-sm text-destructive">Não foi possível carregar o histórico.</p>
          ) : !data?.jobs.length ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma conferência pedida pelo Muse ainda.
            </p>
          ) : (
            <div className="divide-y">
              {data.jobs.map((j) => (
                <JobMuse key={j.id} job={j} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
