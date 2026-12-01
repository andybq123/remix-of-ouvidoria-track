-- 043_triagem_lock_origem_nula.sql
-- Cópia de drizzle/migrations/0042_triagem_lock_origem_nula.sql para o deploy
-- (aplicar_banco) aplicar junto com a atualização.
--
-- Trava de triagem bloqueava para sempre protocolos com triagem_origem NULL
-- e sem reserva anterior (ex.: e-SIC 0.117/2026): em reservar_triagem e
-- concluir_triagem (0037, repostas na 0039) a cláusula
--   AND NOT (triagem_origem = 'muse' AND triagem_lock_em > now() - 10min)
-- avalia NULL (e exclui a linha) quando triagem_origem IS NULL e
-- triagem_lock_em IS NULL, porque NULL = 'muse' é NULL e NOT NULL é NULL.
-- O UPDATE não afetava nenhuma linha e a função caía no retorno
-- 'reservada' com por='outro usuário' (COALESCE, lock_por NULL) e em=NULL;
-- o painel formatava new Date(null) como 31/12/1969, 21:00:00 e o botão
-- "Concluir triagem" ficava bloqueado para sempre. A 0.116/2026 não sofria
-- o bug porque já tinha triagem_lock_em preenchido (trava do Claudio, de
-- 27/11), o que fazia a cláusula avaliar TRUE. A triagem automática
-- (reservar_triagem_muse) nunca teve o problema: o WHERE dela não tem a
-- guarda NOT (origem='muse' ...).
--
-- Correção: a guarda passa a ser NULL-safe e preserva a intenção original
-- (só bloqueia quando a trava é do Muse E está fresca):
--   AND (triagem_origem IS DISTINCT FROM 'muse'
--        OR triagem_lock_em IS NULL
--        OR triagem_lock_em <= now() - v_lock_expira)
-- As funções são repostas com o corpo atual da 0039; só muda essa cláusula.
-- A 0037/0039 não é editada (já aplicada).
--
-- Idempotente (CREATE OR REPLACE FUNCTION), para aplicar duas vezes na
-- instalação limpa (tests/instalacao/run.sh) e no deploy
-- (local-docker/atualizacoes-banco/041, mesmo conteúdo).

-- Funções da 0039 repostas com a guarda NULL-safe (só muda a cláusula):
CREATE OR REPLACE FUNCTION public.concluir_triagem(p_id uuid, p_secretaria uuid, p_local uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_lock_expira interval := interval '10 minutes';
  v_updated record;
  v_row record;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'motivo', 'unauth'); END IF;
  IF NOT public.pode_triar() THEN RETURN jsonb_build_object('ok', false, 'motivo', 'forbidden'); END IF;
  IF p_secretaria IS NULL THEN RETURN jsonb_build_object('ok', false, 'motivo', 'sem_secretaria'); END IF;
  IF NOT public.has_role(v_uid, 'admin') AND NOT public.pode_editar_area(p_secretaria) THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'forbidden');
  END IF;

  UPDATE public.protocolos
  SET secretaria_id = p_secretaria, local_id = p_local, triagem_pendente = false,
      triagem_lock_por = NULL, triagem_lock_em = NULL
  WHERE id = p_id AND triagem_pendente = true
    AND (triagem_lock_por IS NULL OR triagem_lock_por = v_uid OR triagem_lock_em < now() - v_lock_expira)
    AND (triagem_origem IS DISTINCT FROM 'muse' OR triagem_lock_em IS NULL OR triagem_lock_em <= now() - v_lock_expira)
  RETURNING id INTO v_updated;

  IF v_updated.id IS NOT NULL THEN RETURN jsonb_build_object('ok', true); END IF;

  SELECT p.triagem_pendente, p.triagem_lock_em, p.triagem_concluida_em,
         CASE WHEN p.triagem_origem = 'muse' THEN 'Ouvidorzinho' ELSE COALESCE(pl.nome, 'outro usuário') END AS lock_nome,
         CASE WHEN p.triagem_origem = 'muse' THEN 'Ouvidorzinho' ELSE COALESCE(pc.nome, 'outro usuário') END AS concluida_nome
    INTO v_row
  FROM public.protocolos p
  LEFT JOIN public.profiles pl ON pl.id = p.triagem_lock_por
  LEFT JOIN public.profiles pc ON pc.id = p.triagem_concluida_por
  WHERE p.id = p_id;

  IF NOT v_row.triagem_pendente THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'concluida', 'por', v_row.concluida_nome, 'em', v_row.triagem_concluida_em);
  END IF;
  RETURN jsonb_build_object('ok', false, 'motivo', 'reservada', 'por', v_row.lock_nome, 'em', v_row.triagem_lock_em);
END;
$function$;

CREATE OR REPLACE FUNCTION public.reservar_triagem(p_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_lock_expira interval := interval '10 minutes';
  v_updated record;
  v_row record;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'motivo', 'unauth'); END IF;
  IF NOT public.pode_triar() THEN RETURN jsonb_build_object('ok', false, 'motivo', 'forbidden'); END IF;

  UPDATE public.protocolos
  SET triagem_lock_por = v_uid, triagem_lock_em = now()
  WHERE id = p_id AND triagem_pendente = true
    AND (triagem_lock_por IS NULL OR triagem_lock_por = v_uid OR triagem_lock_em < now() - v_lock_expira)
    AND (triagem_origem IS DISTINCT FROM 'muse' OR triagem_lock_em IS NULL OR triagem_lock_em <= now() - v_lock_expira)
  RETURNING id, triagem_lock_em INTO v_updated;

  IF v_updated.id IS NOT NULL THEN RETURN jsonb_build_object('ok', true, 'lock_em', v_updated.triagem_lock_em); END IF;

  SELECT p.triagem_pendente, p.triagem_lock_em, p.triagem_concluida_em,
         CASE WHEN p.triagem_origem = 'muse' THEN 'Ouvidorzinho' ELSE COALESCE(pl.nome, 'outro usuário') END AS lock_nome,
         CASE WHEN p.triagem_origem = 'muse' THEN 'Ouvidorzinho' ELSE COALESCE(pc.nome, 'outro usuário') END AS concluida_nome
    INTO v_row
  FROM public.protocolos p
  LEFT JOIN public.profiles pl ON pl.id = p.triagem_lock_por
  LEFT JOIN public.profiles pc ON pc.id = p.triagem_concluida_por
  WHERE p.id = p_id;

  IF v_row.triagem_pendente = false THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'concluida', 'por', v_row.concluida_nome, 'em', v_row.triagem_concluida_em);
  END IF;
  RETURN jsonb_build_object('ok', false, 'motivo', 'reservada', 'por', v_row.lock_nome, 'em', v_row.triagem_lock_em);
END;
$function$;

NOTIFY pgrst, 'reload schema';
