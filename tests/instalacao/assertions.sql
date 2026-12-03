-- Regras que já falharam em instalações novas.
INSERT INTO public.allowed_emails (email, nome, role) VALUES
  ('admin@teste.invalid', 'Admin', 'admin'), ('leitor@teste.invalid', 'Leitor', 'user');
INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'admin@teste.invalid'),
  ('00000000-0000-0000-0000-0000000000b2', 'leitor@teste.invalid');
INSERT INTO public.secretarias (id, nome) VALUES ('00000000-0000-0000-0000-0000000000c3', 'Secretaria Teste');

DO $$
BEGIN
  -- Cadastro: perfil e papel criados pelo gatilho de novos usuários.
  ASSERT (SELECT count(*) FROM public.profiles WHERE id IN ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-0000000000b2')) = 2, 'perfis não criados';
  ASSERT public.has_role('00000000-0000-0000-0000-0000000000a1', 'admin'), 'admin sem papel admin';
  ASSERT NOT public.has_role('00000000-0000-0000-0000-0000000000b2', 'admin'), 'leitor virou admin';
END $$;

-- Papel de acesso total implica admin: quem tem só ele passa em
-- has_role(uid, 'admin') sem ter a linha 'admin' em user_roles.
INSERT INTO public.allowed_emails (email, nome, role) VALUES
  ('super@teste.invalid', 'Super', 'admin');
INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-0000-0000-0000000000e5', 'super@teste.invalid');
INSERT INTO public.user_roles (user_id, role) VALUES
  ('00000000-0000-0000-0000-0000000000e5', 'superadmin');
DELETE FROM public.user_roles
  WHERE user_id = '00000000-0000-0000-0000-0000000000e5' AND role = 'admin';
DO $$
BEGIN
  ASSERT public.has_role('00000000-0000-0000-0000-0000000000e5', 'superadmin'), 'super sem papel de acesso total';
  ASSERT public.has_role('00000000-0000-0000-0000-0000000000e5', 'admin'), 'acesso total não implica admin';
  ASSERT NOT public.has_role('00000000-0000-0000-0000-0000000000a1', 'superadmin'), 'admin virou acesso total';
END $$;

-- E-mail não autorizado não entra.
DO $$
BEGIN
  BEGIN
    INSERT INTO auth.users (email) VALUES ('intruso@teste.invalid');
    RAISE EXCEPTION 'e-mail não autorizado foi aceito';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'e-mail não autorizado foi aceito' THEN RAISE; END IF;
  END;
END $$;

-- Responsável inexistente (backup de outra instalação) é limpo sem perder dados.
SET session_replication_role = replica;
INSERT INTO public.email_inbox_accounts (id, email, created_by)
  VALUES ('00000000-0000-0000-0000-0000000000d4', 'caixa@teste.invalid', '00000000-0000-0000-0000-00000000dead');
INSERT INTO public.protocolos (numero, tipo, assunto, created_by, secretaria_id)
  VALUES ('9.999/2026', 'ouvidoria', 'Teste', '00000000-0000-0000-0000-00000000dead', '00000000-0000-0000-0000-0000000000c3');
SET session_replication_role = origin;
SELECT public.limpar_vinculos_usuarios_inexistentes();
DO $$
BEGIN
  ASSERT (SELECT created_by FROM public.email_inbox_accounts WHERE id = '00000000-0000-0000-0000-0000000000d4') IS NULL, 'conta de e-mail manteve responsável inexistente';
  ASSERT (SELECT created_by FROM public.protocolos WHERE numero = '9.999/2026') IS NULL, 'protocolo manteve responsável inexistente';
  ASSERT (SELECT count(*) FROM public.email_inbox_accounts) = 1, 'conta de e-mail apagada';
END $$;

-- Usuário comum lê secretarias (Saúde/Mapa) mas não vê a fila de atualização.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);
SELECT set_config('request.jwt.claim.email', 'leitor@teste.invalid', false);
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.secretarias) = 1, 'usuário comum não lê secretarias';
  ASSERT (SELECT count(*) FROM public.atualizacao_jobs) = 0, 'usuário comum lê a fila de atualização';
  ASSERT NOT public.pode_triar(), 'usuário somente leitura pode triar';
END $$;
RESET ROLE;

-- Licença bloqueada: gravação recusada pelo banco, leitura continua; liberada volta ao normal.
UPDATE public.licenca_estado SET bloqueado = true, motivo = 'teste' WHERE id = 1;
SET ROLE service_role;
DO $$
BEGIN
  BEGIN
    UPDATE public.secretarias SET nome = nome;
    RAISE EXCEPTION 'gravação aceita com licença bloqueada';
  EXCEPTION WHEN raise_exception THEN
    ASSERT SQLERRM = 'Sistema bloqueado pela licença: somente consulta', 'mensagem errada: ' || SQLERRM;
  END;
  ASSERT (SELECT count(*) FROM public.secretarias) >= 1, 'leitura falhou com licença bloqueada';
END $$;
RESET ROLE;
UPDATE public.licenca_estado SET bloqueado = false, motivo = NULL WHERE id = 1;
SET ROLE service_role;
UPDATE public.secretarias SET nome = nome;
RESET ROLE;

-- BI: bairro do formato de endereço do 1Doc ("Rua - Bairro, Brusque - SC, CEP, Brasil").
INSERT INTO public.protocolos (numero, tipo, assunto, status, secretaria_id, data_abertura, endereco, latitude, longitude)
  VALUES ('9.998/2026', 'ouvidoria', 'Teste bairro 1Doc', 'em_andamento', '00000000-0000-0000-0000-0000000000c3', current_date, 'R. Teste, 123 - Bairro Teste, Brusque - SC, 88350-000, Brasil', -27.10, -48.90);
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM jsonb_to_recordset(public.bi_estatisticas(null)->'por_bairro') AS x(nome text, total int) WHERE nome = 'Bairro Teste') = 1, 'bairro do formato 1Doc não extraído';
END $$;

-- BI: por_mes conta "concluídas" pelo mês da conclusão (data_conclusao),
-- não pelo mês da abertura. Regressão do "6" de novembro/2026.
INSERT INTO public.protocolos (numero, tipo, assunto, status, secretaria_id, data_abertura, data_conclusao)
  VALUES
  ('9.997/2026', 'ouvidoria', 'Teste por_mes conclusao', 'concluido', '00000000-0000-0000-0000-0000000000c3', (date_trunc('month', now()) - interval '2 months')::date, (date_trunc('month', now()) - interval '1 month')::date),
  ('9.996/2026', 'ouvidoria', 'Teste por_mes abertura', 'em_andamento', '00000000-0000-0000-0000-0000000000c3', (date_trunc('month', now()) - interval '1 month')::date, null);
DO $$
DECLARE
  c_mes_passado int;
  c_mes_retrasado int;
BEGIN
  SELECT (x->>'concluidas')::int INTO c_mes_passado
  FROM jsonb_array_elements(public.bi_estatisticas(null)->'por_mes') x
  WHERE x->>'mes' = to_char(date_trunc('month', now()) - interval '1 month', 'YYYY-MM');
  SELECT (x->>'concluidas')::int INTO c_mes_retrasado
  FROM jsonb_array_elements(public.bi_estatisticas(null)->'por_mes') x
  WHERE x->>'mes' = to_char(date_trunc('month', now()) - interval '2 months', 'YYYY-MM');
  ASSERT c_mes_passado = 1, 'por_mes não contou a conclusão no mês da conclusão';
  ASSERT c_mes_retrasado = 0, 'por_mes contou a conclusão no mês da abertura';
END $$;
