-- 0052_ipm_renomear_antigos.sql
-- IPM (decisão do usuário, 2026-12-10): a primeira ouvidoria no 1Doc é a
-- 597/2026; tudo antes disso (<597/2026 e todo 2025 ou antes) é do IPM
-- (sistema antigo, descontinuado, sem atualização possível). "Protocolos
-- Antigos" passa a se chamar IPM e guarda só as do IPM.
--
-- Tag (UPDATE idempotente, já aplicado na produção em 2026-12-10: 2.382
-- linhas): origem 'antigo:%' vira 'ipm:%' (sufixo preservado: Brusque/Saúde)
-- nas linhas da regra IPM (tipo='ouvidoria' E (ano<=2025 OU (ano=2026 E
-- número<597))); as 2 linhas sem origem na regra viram 'ipm' (sem sufixo —
-- são registros de acompanhamento de e-SIC, sem fonte conhecida). Após a
-- primeira execução nenhuma linha casa mais com o predicado, então
-- re-executar altera 0 linhas. As linhas 'antigo:%' >=597/2026 são
-- protocolos do 1Doc e mantêm a origem (procedência).
--
-- Listagem: o modo mes='antigos' vira mes='ipm' e passa a filtrar origem
-- LIKE 'ipm%' (sem dois-pontos no padrão, para incluir as 2 linhas 'ipm'
-- sem sufixo). meses_protocolos_listagem() não muda: desde a 0051 não há
-- exclusão de origem nela. Índices parciais renomeados para o novo prefixo.
--
-- Função reposta (corpo idêntico ao da 0051, menos o modo e o prefixo):
-- listar_protocolos_pagina: no modo normal, só exclui triagem_pendente; o
-- filtro de origem 'ipm%' fica só no modo mes='ipm'. A regra que esconde
-- concluídos (status, busca por número) não muda. A exclusão de Saúde pela
-- sigla SMS (0050, com exceção da Vigilância Sanitária) é preservada sem
-- alteração.
UPDATE public.protocolos
SET origem = CASE WHEN origem LIKE 'antigo:%' THEN 'ipm' || substr(origem, 7) ELSE 'ipm' END
WHERE tipo = 'ouvidoria'
  AND (origem LIKE 'antigo:%' OR origem IS NULL)
  AND (date_part('year', data_abertura) <= 2025
       OR (date_part('year', data_abertura) = 2026
           AND replace(split_part(numero, '/', 1), '.', '')::int < 597));
DROP INDEX IF EXISTS public.idx_protocolos_origem_antigo;
CREATE INDEX IF NOT EXISTS idx_protocolos_origem_ipm
  ON public.protocolos USING btree (data_abertura DESC) WHERE (origem LIKE 'ipm%');
DROP INDEX IF EXISTS public.idx_protocolos_nao_antigos;
CREATE INDEX IF NOT EXISTS idx_protocolos_nao_ipm
  ON public.protocolos USING btree (data_abertura DESC) WHERE ((origem IS NULL) OR (origem NOT LIKE 'ipm%'));
CREATE OR REPLACE FUNCTION public.normalizar_busca_protocolo(p_texto text)
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = public AS $$
 SELECT regexp_replace(regexp_replace(translate(lower(coalesce(p_texto, '')), 'áàâãäåéèêëíìîïóòôõöúùûüçñ', 'aaaaaaeeeeiiiiooooouuuucn'), U&'[\0300-\036f]', '', 'g'), '(\d)\.(?=\d)', '\1', 'g')
$$;
REVOKE ALL ON FUNCTION public.normalizar_busca_protocolo(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.normalizar_busca_protocolo(text) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.listar_protocolos_pagina(p_filtros jsonb DEFAULT '{}')
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
WITH filtros AS (
 SELECT coalesce(p_filtros->>'mes','all') AS mes, coalesce(p_filtros->>'status','todos') AS status,
 coalesce(p_filtros->>'tipo','todos') AS tipo, coalesce(p_filtros->>'categoria','todos') AS categoria,
 coalesce(p_filtros->>'secretaria','todos') AS secretaria, nullif(p_filtros->>'dataIni','')::date AS inicio,
 nullif(p_filtros->>'dataFim','')::date AS fim,
 public.normalizar_busca_protocolo(trim(coalesce(p_filtros->>'busca',''))) AS busca,
 coalesce((p_filtros->>'somenteVigilancia')::boolean,false) AS vigilancia,
 greatest(1,coalesce((p_filtros->>'pagina')::integer,1)) AS pagina
), correspondentes AS MATERIALIZED (
 SELECT p.id,p.numero,p.numero_esic,p.tipo,p.categoria,p.status,p.assunto,p.descricao,p.solicitante,
 p.data_abertura,p.prorrogado,p.origem,p.sigilo,s.nome AS secretaria_nome,s.sigla AS secretaria_sigla
 FROM public.protocolos p LEFT JOIN public.secretarias s ON s.id=p.secretaria_id
 LEFT JOIN public.locais l ON l.id=p.local_id CROSS JOIN filtros f
 WHERE (CASE WHEN f.mes='ipm' THEN p.origem LIKE 'ipm%'
 ELSE NOT p.triagem_pendente END)
 -- Saúde fora da tela de Protocolos (decisão do usuário 2026-12-09): a exclusão
 -- antiga comparava s.nome = 'Saúde', mas a migração 0040 renomeou a secretaria
 -- para 'SMS - SECRETARIA DE SAÚDE' (sigla SMS) e a exclusão parou de casar —
 -- os protocolos da Saúde passaram a vazar para a tela de Protocolos. Agora a
 -- exclusão é pela sigla SMS, com exceção do local da Vigilância Sanitária
 -- (mesmo id de VIGILANCIA_LOCAL_ID em src/lib/map-departments.ts), que
 -- continua visível em Protocolos. A aba Saúde (/saude) tem consulta própria
 -- e não é afetada.
 AND (f.mes='ipm' OR f.vigilancia OR s.sigla IS DISTINCT FROM 'SMS' OR p.local_id='feaa6f58-4d3e-484f-896e-56790b4807dc')
 AND (f.status='todos' OR p.status::text=f.status)
 AND (p.status<>'concluido' OR f.mes='ipm' OR f.status='concluido'
 OR (f.busca<>'' AND position(f.busca IN public.normalizar_busca_protocolo(concat_ws(' ',p.numero,p.numero_esic)))>0))
 AND (f.tipo='todos' OR p.tipo::text=f.tipo)
 AND (f.categoria='todos' OR (CASE WHEN p.tipo='esic' THEN 'esic' ELSE p.categoria::text END)=f.categoria)
 AND (f.secretaria='todos' OR p.secretaria_id::text=f.secretaria)
 AND (f.inicio IS NULL OR p.data_abertura>=f.inicio) AND (f.fim IS NULL OR p.data_abertura<=f.fim)
 AND (f.inicio IS NOT NULL OR f.fim IS NOT NULL OR f.busca<>'' OR f.mes IN ('all','ipm')
 OR (p.data_abertura>= (f.mes||'-01')::date AND p.data_abertura< ((f.mes||'-01')::date+interval '1 month')))
 AND NOT EXISTS (SELECT 1 FROM regexp_split_to_table(f.busca,'\s+') AS termo
 WHERE termo<>'' AND position(termo IN public.normalizar_busca_protocolo(concat_ws(' ',
 p.numero,p.numero_esic,p.assunto,p.descricao,p.resolucao,p.solicitante,p.contato_solicitante,
 p.endereco,p.origem,p.categoria::text,p.tipo::text,CASE WHEN p.tipo='esic' THEN 'e-SIC acesso à informação' END,
 p.status::text,l.nome,s.nome,s.sigla)))=0)
), contagem AS (SELECT count(*) AS total FROM correspondentes), paginacao AS (
 SELECT total,least(f.pagina,greatest(1,ceil(total/50.0)::integer)) AS pagina FROM contagem CROSS JOIN filtros f
), pagina AS (
 SELECT * FROM correspondentes
 ORDER BY coalesce(nullif(regexp_replace(split_part(numero,'/',2),'\D','','g'),''),'0')::numeric DESC,
 coalesce(nullif(regexp_replace(split_part(numero,'/',1),'\D','','g'),''),'0')::numeric DESC,id
 LIMIT 50 OFFSET (SELECT (pagina-1)::bigint*50 FROM paginacao)
)
SELECT jsonb_build_object('total',total,'pagina',pagina,'items',coalesce((SELECT jsonb_agg(jsonb_build_object(
 'id',p.id,'numero',p.numero,'numero_esic',p.numero_esic,'tipo',p.tipo,'categoria',p.categoria,
 'status',p.status,'assunto',p.assunto,'descricao',p.descricao,'solicitante',p.solicitante,
 'data_abertura',p.data_abertura,'prorrogado',p.prorrogado,'origem',p.origem,'sigilo',p.sigilo,
 'secretarias',CASE WHEN p.secretaria_nome IS NOT NULL THEN jsonb_build_object('nome',p.secretaria_nome,'sigla',p.secretaria_sigla) END
 )) FROM pagina p),'[]'::jsonb)) FROM paginacao
$$;
REVOKE ALL ON FUNCTION public.listar_protocolos_pagina(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listar_protocolos_pagina(jsonb) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.meses_protocolos_listagem()
RETURNS TABLE(mes text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
 SELECT DISTINCT to_char(data_abertura,'YYYY-MM') AS mes FROM public.protocolos
 WHERE NOT triagem_pendente ORDER BY mes DESC
$$;
REVOKE ALL ON FUNCTION public.meses_protocolos_listagem() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.meses_protocolos_listagem() TO authenticated, service_role;
NOTIFY pgrst, 'reload schema';