import { Check, Loader2 } from "lucide-react";

/**
 * Lista das 5 etapas da atualização (deploy.sh): mostra o que já passou,
 * a etapa atual e as que faltam. Usada pela tela de atualização e pelo
 * overlay que aparece em qualquer página enquanto a VPS atualiza.
 */
export function AtualizacaoPassos({
  nomes,
  etapa,
  etapasTotal,
  concluido,
}: {
  nomes: readonly string[];
  etapa: number;
  etapasTotal: number;
  concluido: boolean;
}) {
  return (
    <ol className="space-y-1.5 text-left">
      {nomes.map((nome, i) => {
        const n = i + 1;
        const feito = concluido || n < etapa;
        const atual = !concluido && n === etapa && etapasTotal > 0;
        return (
          <li key={nome} className="flex items-center gap-2 text-sm">
            {feito ? (
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-600">
                <Check className="h-3.5 w-3.5" />
              </span>
            ) : atual ? (
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              </span>
            ) : (
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                {n}
              </span>
            )}
            <span className={feito ? "text-muted-foreground" : atual ? "font-medium" : "text-muted-foreground"}>
              {nome}
            </span>
            {atual && <span className="ml-auto text-xs text-muted-foreground">em andamento…</span>}
          </li>
        );
      })}
    </ol>
  );
}
