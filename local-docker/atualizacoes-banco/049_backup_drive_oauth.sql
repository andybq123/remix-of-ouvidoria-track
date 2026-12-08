-- 0048_backup_drive_oauth.sql
--
-- Backup automático — autenticação OAuth no Google Drive (pedido do
-- usuário, 2026-12-07): a conta de serviço não tem cota de armazenamento
-- em "Meu Drive" e o envio ao Drive falha com 403 desde 04/12/2026.
-- O token OAuth é o JSON devolvido por `rclone authorize "drive"`,
-- obtido com a conta Google do próprio usuário (access_token,
-- refresh_token, token_type e expiry). O rclone renova o access_token
-- com o refresh_token a cada execução; o token guardado aqui pode ter
-- o access_token vencido — o que vale é o refresh_token.
--
-- Coluna nova em public.backup_config (mesma tabela, mesmas regras de
-- acesso: só service_role; nunca retorna ao cliente — o painel recebe
-- só o flag tem_oauth_token, como já acontece com tem_sa_json).
-- Idempotente: ADD COLUMN IF NOT EXISTS.
-- Quando o token OAuth está configurado, ele prevalece sobre a conta
-- de serviço (backup-auto.sh); a conta de serviço continua funcionando
-- sozinha para quem já a usa.

ALTER TABLE public.backup_config
  ADD COLUMN IF NOT EXISTS drive_oauth_token jsonb;
