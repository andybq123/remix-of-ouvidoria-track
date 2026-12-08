-- 0049_padronizar_siglas_organograma.sql
--
-- Padronização de siglas contra o organograma completo da PMB (1Doc),
-- enviado pelo usuário em 2026-12-08 (ver
-- ~/workspace/siglas-organograma-comparacao.md).
-- Apenas renomeadas com casamento seguro entre OuviDesk e organograma;
-- as divergentes (SDE/SDEI, Esportes/FME, Tesouraria/SOFI, PROCON, TI,
-- SECOM, etc.) ficam para verificação manual do usuário e NÃO entram aqui.
-- Nada é criado: só renomeia nome/sigla de secretarias e locais existentes.
-- Idempotente: reexecutar apenas reescreve os mesmos valores.

-- COPPEASM: nome completo conforme o organograma.
UPDATE public.secretarias SET nome = 'COPPEASM - COMISSÃO PERMANENTE DE PREVENÇÃO E ENFRENTAMENTO AO ASSÉDIO SEXUAL E MORAL', sigla = 'COPPEASM' WHERE id = '72e79453-1e2f-4354-bd8c-fc7ce3cd73e8'; -- era: COPPEASM
-- FUNDEMA: "DO MEIO AMBIENTE" -> "DE MEIO AMBIENTE" conforme o organograma.
UPDATE public.secretarias SET nome = 'FUNDEMA - FUNDAÇÃO MUNICIPAL DE MEIO AMBIENTE' WHERE id = '32bd802f-dce9-4331-ad65-a3b9923212a7'; -- era: FUNDEMA - FUNDAÇÃO MUNICIPAL DO MEIO AMBIENTE

-- Locais espelho das secretarias renomeadas.
UPDATE public.locais SET nome = 'COPPEASM - COMISSÃO PERMANENTE DE PREVENÇÃO E ENFRENTAMENTO AO ASSÉDIO SEXUAL E MORAL' WHERE id = '75f8024e-59c7-482a-b6bc-32dc96d9490f'; -- era: COPPEASM
UPDATE public.locais SET nome = 'FUNDEMA - FUNDAÇÃO MUNICIPAL DE MEIO AMBIENTE' WHERE id = '3325bc47-7af3-444f-8965-65791d799668'; -- era: FUNDEMA - FUNDAÇÃO MUNICIPAL DO MEIO AMBIENTE

-- Locais da Saúde padronizados contra o organograma (SMS).
UPDATE public.locais SET nome = 'ACADEMIA DE SAÚDE' WHERE id = 'e20006ba-36b7-4e8e-8411-6842851d0f1c'; -- era: ACADEMIA DA SAÚDE
UPDATE public.locais SET nome = 'ATENÇÃO BÁSICA À SAÚDE' WHERE id = 'ff012251-97bc-4dde-bf28-f7dec6b70e32'; -- era: ATENÇÃO BÁSICA
UPDATE public.locais SET nome = 'CLÍNICA DA MULHER' WHERE id = 'e5f04dfe-12a7-427e-ad11-7373ccf97dab'; -- era: CLÍNICA DA MULHER – GERAL
UPDATE public.locais SET nome = 'POLICLÍNICA' WHERE id = 'b19f00c9-9bf3-4b3f-b5b2-7f83654d072b'; -- era: POLICLÍNICA – GERAL
UPDATE public.locais SET nome = 'VIGILÂNCIA SANITÁRIA' WHERE id = 'feaa6f58-4d3e-484f-896e-56790b4807dc'; -- era: VIGILANCIA SANITÁRIA
