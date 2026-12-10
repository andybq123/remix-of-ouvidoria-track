-- Dados de teste existem somente neste PostgreSQL temporário.
BEGIN;
SET session_replication_role = replica;
INSERT INTO public.secretarias(id,nome,sigla) VALUES
 ('10000000-0000-0000-0000-000000000001','Obras Paginação',NULL),
 ('10000000-0000-0000-0000-000000000002','Área Oculta',NULL),
 ('30000000-0000-0000-0000-000000000003','SMS - SECRETARIA DE SAÚDE','SMS');
INSERT INTO public.locais(id,nome,secretaria_id) VALUES
 ('feaa6f58-4d3e-484f-896e-56790b4807dc','VIGILÂNCIA SANITÁRIA','30000000-0000-0000-0000-000000000003'),
 ('30000000-0000-0000-0000-000000000004','UBS TESTE','30000000-0000-0000-0000-000000000003');
INSERT INTO public.protocolos(numero,tipo,assunto,descricao,resolucao,endereco,data_abertura,secretaria_id,triagem_pendente)
SELECT (20000+n)::text||'/2026','ouvidoria','Paginação '||n,'Descrição completa','Resolução preservada',
 'Rua São João','2026-10-01','10000000-0000-0000-0000-000000000001',false FROM generate_series(1,65) n;
INSERT INTO public.protocolos(numero,tipo,assunto,data_abertura,secretaria_id,triagem_pendente,status,origem) VALUES
 ('21000/2026','ouvidoria','Conclusão Paginação','2026-09-01','10000000-0000-0000-0000-000000000001',false,'concluido',NULL),
 ('22000/2026','ouvidoria','Oculto Paginação','2026-10-01','10000000-0000-0000-0000-000000000002',false,'aberto',NULL),
 ('23000/2026','ouvidoria','Triagem Paginação','2026-10-01','10000000-0000-0000-0000-000000000001',true,'aberto',NULL),
 ('24000/2025','ouvidoria','Antigo Paginação','2025-10-01','10000000-0000-0000-0000-000000000001',false,'concluido','ipm:teste'),
 ('25000/2026','ouvidoria','Antigo Março Paginação','2026-03-24','10000000-0000-0000-0000-000000000001',false,'concluido','antigo:teste'),
 ('100/2026','ouvidoria','Tag IPM 100','2026-01-10','10000000-0000-0000-0000-000000000001',false,'concluido','antigo:teste'),
 ('700/2026','ouvidoria','Tag IPM 700','2026-02-10','10000000-0000-0000-0000-000000000001',false,'concluido','antigo:teste'),
 ('50/2025','ouvidoria','Tag IPM 50','2025-01-10','10000000-0000-0000-0000-000000000001',false,'concluido','antigo:teste');
INSERT INTO public.protocolos(numero,tipo,assunto,data_abertura,secretaria_id,local_id,triagem_pendente,status,origem) VALUES
 ('19900/2026','ouvidoria','Vigilância Paginação','2026-10-01','30000000-0000-0000-0000-000000000003','feaa6f58-4d3e-484f-896e-56790b4807dc',false,'aberto',NULL),
 ('19901/2026','ouvidoria','UBS Paginação','2026-10-01','30000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000004',false,'aberto',NULL),
 ('19902/2026','ouvidoria','Saúde sem local Paginação','2026-10-01','30000000-0000-0000-0000-000000000003',NULL,false,'aberto',NULL);
SET session_replication_role = origin;
INSERT INTO public.user_secretarias(email,secretaria_id) VALUES ('leitor@teste.invalid','10000000-0000-0000-0000-000000000001'),('leitor@teste.invalid','30000000-0000-0000-0000-000000000003');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000b2',true);
SELECT set_config('request.jwt.claim.email','leitor@teste.invalid',true);
DO $$
DECLARE a jsonb; b jsonb; c jsonb;
BEGIN
 a := public.listar_protocolos_pagina('{"mes":"all"}');
 b := public.listar_protocolos_pagina('{"mes":"all","pagina":2}');
 ASSERT jsonb_array_length(a->'items')=50, 'primeira página não tem 50';
 ASSERT jsonb_array_length(b->'items')=16, 'segunda página não tem 16';
 ASSERT (a->>'total')::int=66, 'total não respeita filtros ou áreas';
 ASSERT EXISTS (SELECT 1 FROM jsonb_array_elements(b->'items') x WHERE x->>'numero'='19900/2026'), 'vigilância sanitária fora da listagem';
 ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(a->'items') x WHERE x->>'numero' IN ('19901/2026','19902/2026'))
   AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(b->'items') x WHERE x->>'numero' IN ('19901/2026','19902/2026')), 'saúde fora da vigilância vazou para a listagem';
 ASSERT a->'items'->0->>'numero'='20065/2026', 'ordem numérica global incorreta';
 ASSERT b->'items'->0->>'numero'='20015/2026', 'ordem incorreta entre páginas';
 ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(a->'items') x JOIN jsonb_array_elements(b->'items') y ON x->>'id'=y->>'id'), 'páginas repetem registros';
 ASSERT NOT (a->'items'->0 ?| ARRAY['resolucao','endereco','detalhes','contato_solicitante','latitude','url']), 'listagem devolve campos não exibidos';
 c := public.listar_protocolos_pagina('{"mes":"2026-09","busca":"rua sao joao paginacao"}');
 ASSERT (c->>'total')::int=65, 'busca sem acentos global falhou';
 c := public.listar_protocolos_pagina('{"mes":"all","busca":"21.000/2026"}');
 ASSERT (c->>'total')::int=1 AND c->'items'->0->>'status'='concluido', 'busca numérica não recupera concluído';
 c := public.listar_protocolos_pagina('{"mes":"all","busca":"Conclusão"}');
 ASSERT (c->>'total')::int=0, 'concluído visível por assunto sem filtro';
 c := public.listar_protocolos_pagina('{"mes":"ipm"}');
 ASSERT (c->>'total')::int=1 AND c->'items'->0->>'numero'='24000/2025', 'modo ipm misturado';
 c := public.listar_protocolos_pagina('{"mes":"2026-03","status":"concluido"}');
 ASSERT (c->>'total')::int=1 AND c->'items'->0->>'numero'='25000/2026', 'antigo não aparece no mês da abertura';
 c := public.listar_protocolos_pagina('{"mes":"all","busca":"24000/2025"}');
 ASSERT (c->>'total')::int=1 AND c->'items'->0->>'numero'='24000/2025', 'busca numérica não recupera antigo';
 ASSERT EXISTS (SELECT 1 FROM public.meses_protocolos_listagem() WHERE mes='2025-10'), 'mês só com antigos não aparece no seletor';
 ASSERT EXISTS (SELECT 1 FROM public.meses_protocolos_listagem() WHERE mes='2026-03'), 'mês do antigo não aparece no seletor';
 c := public.listar_protocolos_pagina('{"mes":"all","pagina":999}');
 ASSERT (c->>'pagina')::int=2, 'página removida não recuperada';
 c := public.listar_protocolos_pagina('{"mes":"all","dataIni":"2026-10-01","dataFim":"2026-10-01"}');
 ASSERT (c->>'total')::int=66, 'datas inclusivas falharam';
 ASSERT NOT EXISTS (SELECT 1 FROM pg_proc WHERE oid='public.listar_protocolos_pagina(jsonb)'::regprocedure AND prosecdef), 'consulta ignora RLS';
 ASSERT NOT has_function_privilege('anon','public.listar_protocolos_pagina(jsonb)','EXECUTE'), 'consulta disponível sem login';
END $$;
-- Tag IPM (0052): 'antigo:%' vira 'ipm:%' só na regra IPM (<597/2026 ou 2025-).
RESET ROLE;
UPDATE public.protocolos
SET origem = CASE WHEN origem LIKE 'antigo:%' THEN 'ipm' || substr(origem, 7) ELSE 'ipm' END
WHERE tipo = 'ouvidoria'
  AND (origem LIKE 'antigo:%' OR origem IS NULL)
  AND (date_part('year', data_abertura) <= 2025
       OR (date_part('year', data_abertura) = 2026
           AND replace(split_part(numero, '/', 1), '.', '')::int < 597));
DO $$
BEGIN
 ASSERT (SELECT origem FROM public.protocolos WHERE numero='100/2026')='ipm:teste', 'tag IPM não aplicada <597';
 ASSERT (SELECT origem FROM public.protocolos WHERE numero='700/2026')='antigo:teste', 'tag IPM aplicada >=597';
 ASSERT (SELECT origem FROM public.protocolos WHERE numero='50/2025')='ipm:teste', 'tag IPM não aplicada 2025';
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000b2',true);
SELECT set_config('request.jwt.claim.email','leitor@teste.invalid',true);
DO $$
DECLARE c jsonb;
BEGIN
 c := public.listar_protocolos_pagina('{"mes":"ipm"}');
 ASSERT (c->>'total')::int=3 AND c->'items'->0->>'numero'='100/2026' AND c->'items'->1->>'numero'='24000/2025' AND c->'items'->2->>'numero'='50/2025', 'modo ipm não lista só IPM';
 ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(c->'items') x WHERE x->>'numero'='25000/2026'), 'legado do 1Doc vazou para o IPM';
END $$;
RESET ROLE;
ROLLBACK;