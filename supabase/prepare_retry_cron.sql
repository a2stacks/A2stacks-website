-- Run once in the Supabase SQL Editor after phase1.sql.
-- The job is paused before commit. No HTTP request is made during setup.
do $setup$
declare
  retry_id bigint;
begin
  if exists (select 1 from cron.job where jobname = 'a2stacks-inquiry-retry') then
    raise exception 'Job already exists. Inspect it in Cron > Jobs before making changes.';
  end if;
  if not exists (
    select 1 from vault.decrypted_secrets
    where name = 'CRON_SECRET' and length(decrypted_secret) = 64
  ) then
    raise exception 'Expected a 64-character CRON_SECRET in Vault.';
  end if;
  if to_regclass('public.inquiry_jobs') is null then
    raise exception 'Apply the Phase 1 migration first.';
  end if;
  retry_id := cron.schedule(
    'a2stacks-inquiry-retry',
    '* * * * *',
    $task$
      select net.http_post(
        url := 'https://a2stacks.com/api/retry',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || s.decrypted_secret
        ),
        body := '{}'::jsonb,
        timeout_milliseconds := 20000
      )
      from vault.decrypted_secrets as s
      where s.name = 'CRON_SECRET'
        and length(s.decrypted_secret) = 64
        and exists (
          select 1 from public.inquiry_jobs
          where state in ('pending', 'sending') and due_at <= now()
        );
    $task$
  );
  perform cron.alter_job(retry_id, active := false);
end
$setup$;

select jobid, jobname, schedule, active
from cron.job where jobname = 'a2stacks-inquiry-retry';
