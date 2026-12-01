import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/**
 * beforeLoad das páginas de Configuração fora do alcance de um admin
 * comum: quem é admin mas não tem acesso total volta para o hub de
 * Configurações (onde esses itens nem aparecem). Quem não é admin e quem
 * tem acesso total passam como antes.
 */
export async function beforeLoadSomenteAcessoTotal() {
  const { data } = await supabase.auth.getUser();
  const uid = data.user?.id;
  if (!uid) return;
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: uid, _role: "admin" });
  if (!isAdmin) return;
  const { data: isSuper } = await supabase.rpc("has_role", { _user_id: uid, _role: "superadmin" });
  if (!isSuper) throw redirect({ to: "/configuracoes" });
}
