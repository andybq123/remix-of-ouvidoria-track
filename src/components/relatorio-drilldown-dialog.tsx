import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, situacaoProtocolo } from "@/lib/prazo";
import { nomeUnidadeProtocolo } from "@/lib/relatorio-drilldown";

export type DrilldownDialogData = { titulo: string; items: any[] } | null;

// Diálogo de drill-down dos relatórios: lista os protocolos de um agregado
// clicável (cartão, gráfico, célula ou chip) e abre o detalhe ao clicar num
// protocolo. Segue o padrão do DrillDialog do dashboard (busca + "ver mais"
// a cada 100), sem os filtros por secretaria/responsável nem o botão do
// agente — aqui o conjunto já é de uma só secretaria.
export function RelatorioDrilldownDialog({
  data,
  locaisMap,
  onOpenChange,
  onSelect,
}: {
  data: DrilldownDialogData;
  locaisMap: Map<string, string>;
  onOpenChange: (v: boolean) => void;
  onSelect: (p: any) => void;
}) {
  const [q, setQ] = useState("");
  const [visiveis, setVisiveis] = useState(100);
  const tituloAtual = data?.titulo ?? "";
  useEffect(() => {
    setQ("");
    setVisiveis(100);
  }, [tituloAtual]);

  const items = useMemo(() => {
    const arr = data?.items ?? [];
    const term = q.trim().toLowerCase();
    if (!term) return arr;
    return arr.filter((p: any) => {
      const num = String(p.numero ?? "").toLowerCase();
      const assunto = String(p.assunto ?? "").toLowerCase();
      return num.includes(term) || assunto.includes(term);
    });
  }, [data, q]);

  const itensVisiveis = items.slice(0, visiveis);

  return (
    <Dialog
      open={!!data}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {data?.titulo ?? ""} ({data?.items.length ?? 0})
          </DialogTitle>
          <DialogDescription>Clique em um protocolo para abrir os detalhes.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por número ou assunto..."
            className="pl-8"
          />
        </div>
        <div className="overflow-y-auto -mx-2 px-2">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nenhum protocolo encontrado.</p>
          ) : (
            <ul className="divide-y">
              {itensVisiveis.map((p) => {
                const s = situacaoProtocolo(p as any);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(p)}
                      className="w-full text-left py-2 px-2 hover:bg-muted/60 transition rounded flex items-center gap-3"
                    >
                      <span className="w-[104px] shrink-0">
                        <span className="font-mono text-xs text-muted-foreground block">{p.numero}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(p.data_abertura)}</span>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm truncate">{p.assunto ?? "—"}</span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {nomeUnidadeProtocolo(p, locaisMap)}
                        </span>
                      </span>
                      <Badge variant="outline" className="shrink-0 text-xs">
                        {String(p.status ?? "").replace("_", " ")}
                      </Badge>
                      <span className="w-[64px] shrink-0 text-right text-xs">
                        {p.status === "concluido" ? (
                          <span className="text-green-600">Concluído</span>
                        ) : s.situacao === "vencido" ? (
                          <span className="text-destructive font-semibold">+{Math.abs(s.dias)}d</span>
                        ) : (
                          <span className="text-muted-foreground">{s.dias}d</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {items.length > visiveis && (
          <div className="pt-2">
            <Button variant="outline" className="w-full" onClick={() => setVisiveis((v) => v + 100)}>
              Ver mais ({items.length - visiveis} restantes)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
