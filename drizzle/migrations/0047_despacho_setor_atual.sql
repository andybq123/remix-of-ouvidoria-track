-- 0047_despacho_setor_atual.sql
-- Setor atual por despacho do 1Doc (pedido do usuário, 2026-12-07): quando um
-- despacho no 1Doc encaminha a ouvidoria para outro setor (ex.: aberta na
-- Vigilância Sanitária, despacho constata problema de tubulação e encaminha
-- para Obras/SOSU), o agente registra o setor atual sem apagar o setor de
-- registro (secretaria_id/local_id). NULL em secretaria_atual_id = o setor
-- atual continua sendo o de registro.
--
-- Funções repostas (corpos idênticos aos atuais, mais os campos novos):
-- log_protocolo_changes: corpo da 0038, mais 'secretaria_atual_id',
-- 'local_atual_id', 'setor_atual_despacho', 'setor_atual_em' e 'resolucao'
-- na lista auditada (a mudança de setor e o último despacho passam a
-- aparecer em protocolo_historico com autor "Agente 1Doc"/"Muse").
-- aplicar_conferencia_1doc: corpo da 0012, mais os 5 campos novos na
-- allow-list e no UPDATE, com validação de que o local atual pertence
-- à secretaria atual.
-- aplicar_edicao_muse: corpo da 0038, mais 'secretaria_atual_id',
-- 'local_atual_id' e 'setor_atual_despacho' na allow-list e no UPDATE;
-- setor_atual_em é carimbado automaticamente quando o setor muda
-- (não entra no PATCH).

ALTER TABLE public.protocolos ADD COLUMN IF NOT EXISTS secretaria_atual_id uuid;
ALTER TABLE public.protocolos ADD COLUMN IF NOT EXISTS local_atual_id uuid;
ALTER TABLE public.protocolos ADD COLUMN IF NOT EXISTS setor_atual_despacho text;
ALTER TABLE public.protocolos ADD COLUMN IF NOT EXISTS setor_atual_em timestamptz;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'protocolos_secretaria_atual_id_fkey') THEN
    ALTER TABLE public.protocolos ADD CONSTRAINT protocolos_secretaria_atual_id_fkey FOREIGN KEY (secretaria_atual_id) REFERENCES public.secretarias(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'protocolos_local_atual_id_fkey') THEN
    ALTER TABLE public.protocolos ADD CONSTRAINT protocolos_local_atual_id_fkey FOREIGN KEY (local_atual_id) REFERENCES public.locais(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Reposição do trigger com os campos novos na lista auditada
-- (corpo idêntico ao da 0038, mais os 5 campos em `campos`).
CREATE OR REPLACE FUNCTION public.log_protocolo_changes() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
DECLARE
  v_uid uuid := auth.uid(); v_nome text;
  campos text[] := ARRAY['numero','tipo','categoria','status','assunto','descricao','solicitante','secretaria_id','local_id','data_abertura','data_conclusao','data_prorrogacao','prorrogado','triagem_pendente','endereco','latitude','longitude','url','secretaria_atual_id','local_atual_id','setor_atual_despacho','setor_atual_em','resolucao'];
  campo text; v_old text; v_new text; v_contexto jsonb;
BEGIN
  IF current_setting('app.importando', true) = 'on' THEN RETURN NEW; END IF;
  IF v_uid IS NOT NULL THEN SELECT nome INTO v_nome FROM public.profiles WHERE id = v_uid; END IF;
  IF current_setting('app.agente_1doc', true) = 'on' AND auth.role() = 'service_role' THEN v_nome := 'Agente 1Doc'; END IF;
  IF current_setting('app.muse', true) = 'on' AND auth.role() = 'service_role' THEN v_nome := 'Muse'; END IF;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.protocolo_historico(protocolo_id,campo,valor_anterior,valor_novo,acao,autor_id,autor_nome) VALUES (NEW.id,'_criacao',NULL,NEW.numero,'create',v_uid,v_nome);
    RETURN NEW;
  END IF;
  FOREACH campo IN ARRAY campos LOOP
    v_old := to_jsonb(OLD)->>campo; v_new := to_jsonb(NEW)->>campo;
    IF v_old IS DISTINCT FROM v_new THEN
      v_contexto := jsonb_build_object('reversao_de',nullif(current_setting('app.reversao_id',true),''));
      IF campo = 'endereco' THEN v_contexto := v_contexto || jsonb_build_object('latitude_anterior',OLD.latitude,'longitude_anterior',OLD.longitude,'latitude_nova',NEW.latitude,'longitude_nova',NEW.longitude); END IF;
      INSERT INTO public.protocolo_historico(protocolo_id,campo,valor_anterior,valor_novo,acao,autor_id,autor_nome,contexto)
      VALUES (NEW.id,campo,v_old,v_new,CASE WHEN nullif(current_setting('app.reversao_id',true),'') IS NOT NULL THEN 'revert' ELSE 'update' END,v_uid,v_nome,v_contexto);
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

-- Reposição da conferência do agente com os campos de setor atual
-- (corpo idêntico ao da 0012, mais os 5 campos novos).
CREATE OR REPLACE FUNCTION public.aplicar_conferencia_1doc(p_id uuid,p_patch jsonb,p_anterior jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public AS $$
DECLARE p public.protocolos; novo public.protocolos; k text;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Acesso restrito ao agente'; END IF;
  SELECT * INTO p FROM public.protocolos WHERE id=p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ouvidoria não encontrada'; END IF;
  FOR k IN SELECT jsonb_object_keys(p_anterior) LOOP
    IF (to_jsonb(p)->k) IS DISTINCT FROM (p_anterior->k) THEN RAISE EXCEPTION 'Ouvidoria alterada durante a conferência; confira novamente'; END IF;
  END LOOP;
  FOR k IN SELECT jsonb_object_keys(p_patch) LOOP
    IF NOT (k = ANY(ARRAY['onedoc_situacao','onedoc_baixado_em','onedoc_arquivado_em','onedoc_verificado_em','endereco','latitude','longitude','status','data_conclusao','assunto','categoria','secretaria_atual_id','local_atual_id','setor_atual_despacho','setor_atual_em','resolucao'])) THEN RAISE EXCEPTION 'Campo não autorizado'; END IF;
  END LOOP;
  IF p_patch ? 'assunto' AND NOT EXISTS (SELECT 1 FROM public.assuntos WHERE ativo AND nome=p_patch->>'assunto') THEN RAISE EXCEPTION 'Assunto fora do catálogo'; END IF;
  novo := jsonb_populate_record(p,p_patch);
  IF novo.local_atual_id IS NOT NULL AND novo.secretaria_atual_id IS NULL THEN RAISE EXCEPTION 'Local atual sem secretaria'; END IF;
  IF novo.local_atual_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.locais WHERE id=novo.local_atual_id AND secretaria_id=novo.secretaria_atual_id) THEN RAISE EXCEPTION 'Local atual fora da secretaria atual'; END IF;
  IF p.status = 'concluido' AND (novo.status IS DISTINCT FROM p.status OR novo.data_conclusao IS DISTINCT FROM p.data_conclusao) THEN RAISE EXCEPTION 'Conclusão existente protegida'; END IF;
  IF p.status <> 'concluido' AND novo.status='concluido' AND novo.onedoc_baixado_em IS NULL THEN RAISE EXCEPTION 'Conclusão exige baixa'; END IF;
  PERFORM set_config('app.agente_1doc','on',true);
  UPDATE public.protocolos SET assunto=novo.assunto,categoria=novo.categoria,endereco=novo.endereco,latitude=novo.latitude,longitude=novo.longitude,status=novo.status,data_conclusao=novo.data_conclusao,onedoc_situacao=novo.onedoc_situacao,onedoc_baixado_em=novo.onedoc_baixado_em,onedoc_arquivado_em=novo.onedoc_arquivado_em,onedoc_verificado_em=novo.onedoc_verificado_em,secretaria_atual_id=novo.secretaria_atual_id,local_atual_id=novo.local_atual_id,setor_atual_despacho=novo.setor_atual_despacho,setor_atual_em=novo.setor_atual_em,resolucao=novo.resolucao WHERE id=p_id;
  PERFORM set_config('app.agente_1doc','',true);
END;
$$;
REVOKE ALL ON FUNCTION public.aplicar_conferencia_1doc(uuid,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.aplicar_conferencia_1doc(uuid,jsonb,jsonb) TO service_role;

-- Reposição da edição Muse com os campos de setor atual
-- (corpo idêntico ao da 0038, mais os 3 campos editáveis; setor_atual_em
-- é carimbado automaticamente quando o setor muda).
CREATE OR REPLACE FUNCTION public.aplicar_edicao_muse(p_id uuid, p_patch jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public AS $$
DECLARE p public.protocolos; novo public.protocolos; k text;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Acesso restrito ao agente'; END IF;
  SELECT * INTO p FROM public.protocolos WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Protocolo não encontrado'; END IF;
  FOR k IN SELECT jsonb_object_keys(p_patch) LOOP
    IF NOT (k = ANY(ARRAY['endereco','latitude','longitude','assunto','descricao','solicitante','categoria','secretaria_id','local_id','url','secretaria_atual_id','local_atual_id','setor_atual_despacho'])) THEN RAISE EXCEPTION 'Campo não autorizado'; END IF;
  END LOOP;
  IF p_patch ? 'secretaria_id' AND (p_patch->>'secretaria_id') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.secretarias WHERE id = (p_patch->>'secretaria_id')::uuid) THEN RAISE EXCEPTION 'Secretaria não encontrada'; END IF;
  IF p_patch ? 'local_id' AND (p_patch->>'local_id') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.locais WHERE id = (p_patch->>'local_id')::uuid) THEN RAISE EXCEPTION 'Local não encontrado'; END IF;
  IF p_patch ? 'secretaria_atual_id' AND (p_patch->>'secretaria_atual_id') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.secretarias WHERE id = (p_patch->>'secretaria_atual_id')::uuid) THEN RAISE EXCEPTION 'Secretaria atual não encontrada'; END IF;
  IF p_patch ? 'local_atual_id' AND (p_patch->>'local_atual_id') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.locais WHERE id = (p_patch->>'local_atual_id')::uuid) THEN RAISE EXCEPTION 'Local atual não encontrado'; END IF;
  novo := jsonb_populate_record(p, p_patch);
  IF novo.local_atual_id IS NOT NULL AND novo.secretaria_atual_id IS NULL THEN RAISE EXCEPTION 'Local atual sem secretaria'; END IF;
  IF novo.local_atual_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.locais WHERE id = novo.local_atual_id AND secretaria_id = novo.secretaria_atual_id) THEN RAISE EXCEPTION 'Local atual fora da secretaria atual'; END IF;
  IF novo.secretaria_atual_id IS DISTINCT FROM p.secretaria_atual_id OR novo.local_atual_id IS DISTINCT FROM p.local_atual_id OR novo.setor_atual_despacho IS DISTINCT FROM p.setor_atual_despacho THEN
    novo.setor_atual_em := now();
  END IF;
  PERFORM set_config('app.muse','on',true);
  UPDATE public.protocolos SET endereco=novo.endereco,latitude=novo.latitude,longitude=novo.longitude,assunto=novo.assunto,descricao=novo.descricao,solicitante=novo.solicitante,categoria=novo.categoria,secretaria_id=novo.secretaria_id,local_id=novo.local_id,url=novo.url,secretaria_atual_id=novo.secretaria_atual_id,local_atual_id=novo.local_atual_id,setor_atual_despacho=novo.setor_atual_despacho,setor_atual_em=novo.setor_atual_em WHERE id=p_id;
  PERFORM set_config('app.muse','',true);
END;
$$;
REVOKE ALL ON FUNCTION public.aplicar_edicao_muse(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.aplicar_edicao_muse(uuid,jsonb) TO service_role;
NOTIFY pgrst, 'reload schema';
