import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { agruparAreasPorEmail, normalizarEmailAreas, prepararVinculosAreas, separarAreas, PREFIXO_AREA_LOCAL } from "@/lib/user-areas";
import { senhaForte, MENSAGEM_SENHA_FRACA } from "@/lib/password-strength";

async function sincronizarAreas(supabaseAdmin: any, email: string, secretariaIds?: string[]) {
  const emailNorm = normalizarEmailAreas(email);
  const { error: eDel } = await supabaseAdmin.from("user_secretarias").delete().eq("email", emailNorm);
  if (eDel) throw new Error(eDel.message);
  const { error: eDelL } = await supabaseAdmin.from("user_locais").delete().eq("email", emailNorm);
  if (eDelL) throw new Error(eDelL.message);
  const areas = separarAreas(secretariaIds);
  if (areas.locais.length) {
    const { error } = await supabaseAdmin.from("user_locais")
      .insert(areas.locais.map((local_id) => ({ email: emailNorm, local_id })));
    if (error) throw new Error(error.message);
  }
  const vinculos = prepararVinculosAreas(emailNorm, areas.secretarias);
  if (vinculos.length) {
    const { error } = await supabaseAdmin.from("user_secretarias").insert(vinculos);
    if (error) throw new Error(error.message);
  }
}

async function assertAdmin(context: any) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Apenas administradores podem executar essa ação");
}

export const listarUsuarios = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { adminComAutor } = await import("@/lib/audit-admin.server");
    const supabaseAdmin = adminComAutor(context.userId);
    const { data: allowed, error: e1 } = await supabaseAdmin
      .from("allowed_emails")
      .select("*")
      .order("created_at", { ascending: false });
    if (e1) throw new Error(e1.message);

    const { data: areas } = await supabaseAdmin.from("user_secretarias").select("email, secretaria_id");
    const { data: areasLocais } = await supabaseAdmin.from("user_locais").select("email, local_id");
    const areasPorEmail = agruparAreasPorEmail([
      ...(areas ?? []),
      ...(areasLocais ?? []).map((l: any) => ({ email: l.email, secretaria_id: PREFIXO_AREA_LOCAL + l.local_id })),
    ]);

    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
    const usersByEmail = new Map<string, any>();
    (list?.users ?? []).forEach(u => {
      if (u.email) usersByEmail.set(u.email.toLowerCase(), u);
    });

    return (allowed ?? []).map(a => {
      const u = usersByEmail.get(a.email.toLowerCase());
      return {
        ...a,
        registered: !!u,
        last_sign_in_at: u?.last_sign_in_at ?? null,
        auth_user_id: u?.id ?? null,
        secretaria_ids: areasPorEmail.get(normalizarEmailAreas(a.email)) ?? [],
      };
    });
  });

export const criarUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { email: string; nome?: string; role: "admin" | "user"; senha?: string; secretaria_ids?: string[]; pode_editar?: boolean; ouvidorzinho_habilitado?: boolean }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const email = data.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email inválido");
    const { adminComAutor } = await import("@/lib/audit-admin.server");
    const supabaseAdmin = adminComAutor(context.userId);

    const { error: errIns } = await supabaseAdmin
      .from("allowed_emails")
      .insert({ email, nome: data.nome ?? null, role: data.role, pode_editar: data.role === "user" && !!data.pode_editar, ouvidorzinho_habilitado: data.ouvidorzinho_habilitado ?? true, created_by: context.userId });
    if (errIns && !errIns.message.includes("duplicate")) throw new Error(errIns.message);
    if (errIns) {
      await supabaseAdmin.from("allowed_emails")
        .update({ pode_editar: data.role === "user" && !!data.pode_editar, ouvidorzinho_habilitado: data.ouvidorzinho_habilitado ?? true }).eq("email", email);
    }

    await sincronizarAreas(supabaseAdmin, email, data.role === "user" ? data.secretaria_ids : []);

    if (data.senha) {
      if (!senhaForte(data.senha)) throw new Error(MENSAGEM_SENHA_FRACA);
      const { data: created, error: errUser } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: data.senha,
        email_confirm: true,
        user_metadata: { nome: data.nome ?? "" },
      });
      let authUserId = created?.user?.id ?? null;
      if (errUser) {
        if (!String(errUser.message).toLowerCase().includes("already")) {
          throw new Error(errUser.message);
        }
        // E-mail já existia no acesso: atualiza a senha em vez de ignorar,
        // senão o login falha com "credencial inválida".
        const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
        const existente = (list?.users ?? []).find(x => x.email?.toLowerCase() === email);
        if (!existente) throw new Error(errUser.message);
        const { error: errUpd } = await supabaseAdmin.auth.admin.updateUserById(existente.id, {
          password: data.senha,
          email_confirm: true,
        });
        if (errUpd) throw new Error(errUpd.message);
        authUserId = existente.id;
      }
      if (authUserId) {
        // Remove papéis antigos (ex.: admin) para não sobrar acesso indevido.
        // O papel de acesso total nunca é alterado pela tela de usuários,
        // então fica fora da remoção.
        await supabaseAdmin.from("user_roles").delete().eq("user_id", authUserId).neq("role", data.role).neq("role", "superadmin");
        await supabaseAdmin.from("user_roles")
          .upsert({ user_id: authUserId, role: data.role }, { onConflict: "user_id,role" });
      }
    }
    return { ok: true };
  });

export const atualizarUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; nome?: string; role: "admin" | "user"; novaSenha?: string; secretaria_ids?: string[]; pode_editar?: boolean; ouvidorzinho_habilitado?: boolean }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { adminComAutor } = await import("@/lib/audit-admin.server");
    const supabaseAdmin = adminComAutor(context.userId);

    const { data: allowed, error: e1 } = await supabaseAdmin
      .from("allowed_emails").select("*").eq("id", data.id).single();
    if (e1) throw new Error(e1.message);

    const { error: e2 } = await supabaseAdmin
      .from("allowed_emails")
      .update({ nome: data.nome ?? null, role: data.role, pode_editar: data.role === "user" && !!data.pode_editar, ...(data.ouvidorzinho_habilitado !== undefined ? { ouvidorzinho_habilitado: data.ouvidorzinho_habilitado } : {}) })
      .eq("id", data.id);
    if (e2) throw new Error(e2.message);

    await sincronizarAreas(supabaseAdmin, allowed.email, data.role === "user" ? data.secretaria_ids : []);

    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
    const u = (list?.users ?? []).find(x => x.email?.toLowerCase() === allowed.email.toLowerCase());
    if (u) {
      // O papel de acesso total nunca é alterado pela tela de usuários
      // (nem oferecido nela): preserva quando o usuário já o tem.
      const { data: papeis } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", u.id);
      const tinhaAcessoTotal = (papeis ?? []).some((p: any) => p.role === "superadmin");
      await supabaseAdmin.from("user_roles").delete().eq("user_id", u.id);
      await supabaseAdmin.from("user_roles").insert({ user_id: u.id, role: data.role });
      if (tinhaAcessoTotal) {
        await supabaseAdmin.from("user_roles").upsert({ user_id: u.id, role: "superadmin" }, { onConflict: "user_id,role" });
      }
      if (data.novaSenha) {
        if (!senhaForte(data.novaSenha)) throw new Error(MENSAGEM_SENHA_FRACA);
        await supabaseAdmin.auth.admin.updateUserById(u.id, { password: data.novaSenha });
      }
    }
    return { ok: true };
  });

/**
 * Liga/desliga o Ouvidorzinho para um usuário (botão rápido da aba
 * Usuários). Altera só o flag; admin-only, como as demais ações.
 */
export const definirOuvidorzinhoUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; habilitado: boolean }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { adminComAutor } = await import("@/lib/audit-admin.server");
    const supabaseAdmin = adminComAutor(context.userId);

    const { error } = await supabaseAdmin
      .from("allowed_emails")
      .update({ ouvidorzinho_habilitado: data.habilitado })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const removerUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { adminComAutor } = await import("@/lib/audit-admin.server");
    const supabaseAdmin = adminComAutor(context.userId);

    const { data: allowed } = await supabaseAdmin
      .from("allowed_emails").select("email").eq("id", data.id).single();

    await supabaseAdmin.from("allowed_emails").delete().eq("id", data.id);
    if (allowed?.email) {
      await supabaseAdmin.from("user_secretarias").delete().eq("email", normalizarEmailAreas(allowed.email));
      await supabaseAdmin.from("user_locais").delete().eq("email", normalizarEmailAreas(allowed.email));
    }

    if (allowed?.email) {
      const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
      const u = (list?.users ?? []).find(x => x.email?.toLowerCase() === allowed.email.toLowerCase());
      if (u) await supabaseAdmin.auth.admin.deleteUser(u.id);
    }
    return { ok: true };
  });