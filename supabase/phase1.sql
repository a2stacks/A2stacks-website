begin;
alter table public.inquiries add column if not exists submission_key uuid;
create unique index if not exists inquiries_submission_key on public.inquiries(submission_key);
alter table public.inquiries enable row level security;

create table if not exists public.inquiry_jobs (
 inquiry_id uuid primary key references public.inquiries on delete cascade,
 state text not null default 'pending' check(state in ('pending','sending','sent','failed')),
 provider text check(provider in ('resend','web3forms')),
 attempts integer not null default 0,
 due_at timestamptz not null default now(),
 first_attempt timestamptz,
 updated_at timestamptz not null default now(),
 last_error text
);
create index if not exists inquiry_due on public.inquiry_jobs(due_at) where state in ('pending','sending');
alter table public.inquiry_jobs enable row level security;
revoke all on public.inquiries, public.inquiry_jobs from public, anon, authenticated;
grant select,insert,update on public.inquiries, public.inquiry_jobs to service_role;

create or replace function public.record_inquiry(k uuid, data jsonb) returns jsonb
language plpgsql set search_path = public, pg_temp as $$
declare r public.inquiries;
begin
 insert into inquiries(submission_key,name,email,phone,service,budget,message)
 values(k,data->>'name',data->>'email',data->>'phone',data->>'service',data->>'budget',data->>'message')
 on conflict(submission_key) do nothing returning * into r;
 if found then
   insert into inquiry_jobs(inquiry_id) values(r.id);
   return jsonb_build_object('id',r.id,'created',true,'state','pending');
 end if;
 select * into strict r from inquiries where submission_key=k;
 if not (to_jsonb(r) @> data) then return '{"conflict":true}'::jsonb; end if;
 return jsonb_build_object('id',r.id,'created',false,'state',
   (select state from inquiry_jobs where inquiry_id=r.id));
end $$;

create or replace function public.claim_inquiry(target uuid, preferred text) returns jsonb
language plpgsql set search_path = public, pg_temp as $$
declare j public.inquiry_jobs;
begin
 -- A timed-out Web3Forms send cannot safely be replayed. Stay inside Resend's key lifetime.
 update inquiry_jobs set state='failed',last_error='review_required',updated_at=now()
 where state in ('sending','pending') and due_at<=now() and (target is null or inquiry_id=target)
 and (attempts>=5 or first_attempt<=now()-interval '23 hours' or provider='web3forms');
 select * into j from inquiry_jobs where state in ('pending','sending') and due_at<=now()
 and (target is null or inquiry_id=target) order by due_at limit 1 for update skip locked;
 if not found then return null; end if;
 update inquiry_jobs set state='sending',provider=coalesce(provider,preferred),attempts=attempts+1,
 first_attempt=coalesce(first_attempt,now()),updated_at=now(),due_at=now()+interval '2 minutes'
 where inquiry_id=j.inquiry_id returning * into j;
 return jsonb_build_object('id',j.inquiry_id,'attempt',j.attempts,'provider',j.provider,
 'data',(select jsonb_build_object('name',i.name,'email',i.email,'phone',i.phone,'service',i.service,'budget',i.budget,'message',i.message) from inquiries i where id=j.inquiry_id));
end $$;

create or replace function public.finish_inquiry(target uuid, attempt integer, outcome text) returns text
language sql set search_path = public, pg_temp as $$
 update inquiry_jobs set state=case when outcome='sent' then 'sent'
 when outcome='retry' and provider='resend' and attempts<5 then 'pending' else 'failed' end,
 last_error=nullif(outcome,'sent'),updated_at=now(),due_at=now()+interval '1 minute'*power(2,attempts-1)
 where inquiry_id=target and state='sending' and attempts=attempt returning state
$$;

revoke execute on function public.record_inquiry(uuid,jsonb),public.claim_inquiry(uuid,text),public.finish_inquiry(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.record_inquiry(uuid,jsonb),public.claim_inquiry(uuid,text),public.finish_inquiry(uuid,integer,text) to service_role;
commit;
