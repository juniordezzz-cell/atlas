-- Área própria. Só dados públicos de mercado e simulações automáticas.
create schema if not exists radar_intraday;
revoke all on schema radar_intraday from public, anon, authenticated;
create table if not exists radar_intraday.dados (
  chave text primary key, corpo jsonb not null
);
alter table radar_intraday.dados enable row level security;
create or replace view public.radar_intraday as
  select chave, corpo from radar_intraday.dados;
revoke all on public.radar_intraday from public, anon, authenticated;
grant select on public.radar_intraday to anon, authenticated;
notify pgrst, 'reload schema';

-- Mesmo mecanismo de disparo do Scanner. Sem alterar nenhum job existente.
create or replace function radar_intraday.disparar() returns bigint
language sql security invoker set search_path = pg_catalog as $$
  select net.http_post(
    url := 'https://api.github.com/repos/juniordezzz-cell/atlas/actions/workflows/intraday.yml/dispatches',
    body := '{"ref":"main"}'::jsonb,
    headers := jsonb_build_object('Authorization','Bearer ' || decrypted_secret,
      'Content-Type','application/json','User-Agent','atlas-intraday'))
  from vault.decrypted_secrets where name='github_actions_scanner' limit 1;
$$;
revoke all on function radar_intraday.disparar() from public, anon, authenticated;
select cron.schedule('atlas-radar-intraday','7,22,37,52 * * * *','select radar_intraday.disparar()');

