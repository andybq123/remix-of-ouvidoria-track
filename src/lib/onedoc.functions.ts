import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exigirAdmin } from "@/lib/admin-guard.server";
import { onedocInputSchema } from "@/lib/onedoc-batch";
import type { OnedocContexto, OnedocResultado } from "@/lib/onedoc-history";

export type OnedocJob = {
  id: string; tipo: string; status: string; total: number; processados: number;
  atualizados: number; erros: number; mensagem: string | null; created_at: string;
  iniciado_em: string | null; finalizado_em: string | null; resultados: OnedocResultado[];
  contexto?: OnedocContexto;
};

export const getOnedocConfig = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await exigirAdmin(context);
    const { data } = await context.supabase.from("onedoc_config")
      .select("url_login, usuario, senha_cifrada, updated_at").maybeSingle();
    const { data: jobs } = await context.supabase.from("onedoc_jobs")
      .select("id, tipo, status, total, processados, atualizados, erros, mensagem, created_at, iniciado_em, finalizado_em, resultados, contexto")
      .order("created_at", { ascending: false }).limit(20);
    return {
      url_login: data?.url_login ?? "",
      usuario: data?.usuario ?? "",
      temSenha: !!data?.senha_cifrada,
      updated_at: data?.updated_at ?? null,
      jobs: (jobs ?? []) as OnedocJob[],
    };
  });

export const salvarOnedocConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { url_login: string; usuario: string; senha?: string }) => {
    const url = String(d.url_login || "").trim();
    if (!/^https:\/\/[^\s]+$/i.test(url)) throw new Error("Informe um link https válido");
    if (!String(d.usuario || "").trim()) throw new Error("Informe o usuário");
    return { url_login: url, usuario: d.usuario.trim(), senha: d.senha ? String(d.senha) : undefined };
  })
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    const row: any = { id: true, url_login: data.url_login, usuario: data.usuario, updated_at: new Date().toISOString(), updated_by: context.userId };
    if (data.senha) {
      const { cifrarSenha } = await import("@/lib/onedoc-crypto.server");
      row.senha_cifrada = await cifrarSenha(data.senha);
    }
    const { error } = await context.supabase.from("onedoc_config").upsert(row);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const enfileirarOnedoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { tipo: "teste" | "unitario" | "lote"; protocoloId?: string; protocoloIds?: string[]; secretariaId?: string; incluirConcluidos?: boolean }) => onedocInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    let ids: string[] = [];
    let contexto: OnedocContexto = {};
    if (data.tipo === "unitario") {
      if (!data.protocoloId) throw new Error("Protocolo não informado");
      ids = [data.protocoloId];
    } else if (data.tipo === "lote") {
      const { fetchAllPaginated } = await import("@/lib/fetch-all");
      const consulta = (lista?: string[]) => {
        let query = context.supabase.from("protocolos")
          .select("id, secretaria_id, secretarias!protocolos_secretaria_id_fkey(nome)").ilike("url", "%1doc%");
        if (!data.incluirConcluidos) query = query.neq("status", "concluido");
        if (lista) query = query.in("id", lista).eq("tipo", "ouvidoria");
        if (data.secretariaId) query = query.eq("secretaria_id", data.secretariaId);
        return fetchAllPaginated((from, to) => query.order("id").range(from, to));
      };
      // Os IDs vão no endereço da consulta: em blocos de 100 para não estourar
      // o limite de tamanho ("URL too long") em listas grandes, como a de atrasados.
      const rows: any[] = [];
      if (data.protocoloIds) {
        for (let i = 0; i < data.protocoloIds.length; i += 100) rows.push(...await consulta(data.protocoloIds.slice(i, i + 100)));
      } else rows.push(...await consulta());
      ids = [...new Set(rows.map((r: any) => r.id as string))];
      const secretarias = new Map<string | null, { id: string | null; nome: string }>();
      for (const r of rows) secretarias.set(r.secretaria_id, { id: r.secretaria_id, nome: r.secretarias?.nome ?? "Sem secretaria" });
      contexto = { escopo: data.protocoloIds ? "selecionadas" : "todas", secretarias: [...secretarias.values()] };
      if (!ids.length) throw new Error("Nenhuma ouvidoria elegível com link do 1Doc");
    }
    const { data: job, error } = await context.supabase.from("onedoc_jobs")
      .insert({ tipo: data.tipo, protocolo_ids: ids, total: ids.length, criado_por: context.userId, contexto })
      .select("id").single();
    if (error) throw new Error(error.message);
    return { id: job.id as string, total: ids.length };
  });

export const reverterAlteracaoOnedoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { historicoId: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(d.historicoId)) throw new Error("Alteração inválida");
    return d;
  })
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    const { error } = await context.supabase.rpc("reverter_alteracao_1doc", { p_historico_id: data.historicoId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const statusOnedocJob = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    const { data: job, error } = await context.supabase.from("onedoc_jobs")
      .select("id, tipo, status, total, processados, atualizados, erros, mensagem, created_at, iniciado_em, finalizado_em, resultados")
      .eq("id", data.id).single();
    if (error) throw new Error(error.message);
    return job as OnedocJob;
  });

export const getOnedocHistorico = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { pagina: number; secretariaId?: string }) => {
    if (!Number.isInteger(d.pagina) || d.pagina < 0) throw new Error("Página inválida");
    return { pagina: d.pagina, secretariaId: d.secretariaId };
  })
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    let query = context.supabase.from("onedoc_jobs")
      .select("id,tipo,status,total,processados,atualizados,erros,mensagem,created_at,iniciado_em,finalizado_em,resultados,contexto", { count: "exact" })
      .eq("tipo", "lote");
    if (data.secretariaId) query = query.contains("contexto", { secretarias: [{ id: data.secretariaId }] });
    const { data: jobs, error, count } = await query.order("created_at", { ascending: false }).order("id").range(data.pagina * 20, data.pagina * 20 + 19);
    if (error) throw new Error(error.message);
    return { jobs: (jobs ?? []) as unknown as OnedocJob[], total: count ?? 0 };
  });
