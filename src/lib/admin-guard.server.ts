// Verifica no servidor, com a sessão do próprio usuário, se ele é administrador.
export async function exigirAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Acesso negado");
}

// Verifica no servidor se ele tem acesso total ao sistema (papel acima
// de admin). Quem tem esse papel também passa em exigirAdmin, porque
// has_role(uid, 'admin') retorna verdadeiro para ele.
export async function exigirSuperAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "superadmin" });
  if (error || data !== true) throw new Error("Acesso negado");
}

export async function ehSuperAdmin(context: { supabase: any; userId: string }): Promise<boolean> {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "superadmin" });
  return !error && data === true;
}
