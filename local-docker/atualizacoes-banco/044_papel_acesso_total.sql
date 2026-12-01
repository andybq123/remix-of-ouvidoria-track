-- 044_papel_acesso_total.sql
-- Cópia de drizzle/migrations/0043_papel_acesso_total.sql para o deploy
-- (aplicar_banco) aplicar junto com a atualização.
--
-- Papel com acesso total ao sistema. Quem tem esse papel passa em toda
-- verificação de admin: has_role(uid, 'admin') retorna verdadeiro também
-- para ele, então nenhuma verificação existente precisa mudar. O papel
-- nunca é oferecido na interface de usuários nem gravado em
-- allowed_emails.role (que continua 'admin'), por isso a lista de
-- usuários continua mostrando "Admin" para quem tem esse papel.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'superadmin';

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (role = _role OR (_role = 'admin' AND role = 'superadmin'))
  )
$$;
