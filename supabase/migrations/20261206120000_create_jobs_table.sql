create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null,
  title text not null,
  company text,
  company_logo text,
  location text,
  salary text,
  job_type text,
  experience_level text,
  description text,
  tags jsonb default '[]'::jsonb,
  match_score integer default 0,
  job_url text not null,
  source_url text,
  applied_status boolean not null default false,
  saved_status boolean not null default false,
  fetched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint jobs_user_url_unique unique (user_id, job_url)
);

comment on table public.jobs is 'Fetched and cached job matches for authenticated users.';

alter table public.jobs enable row level security;
alter table public.jobs force row level security;

revoke all on table public.jobs from anon, authenticated, service_role;

grant select, insert, update, delete on table public.jobs to authenticated;
grant select, insert, update, delete on table public.jobs to service_role;

create index if not exists jobs_user_platform_fetched_idx 
  on public.jobs (user_id, platform, fetched_at desc);

create policy "jobs_select_own"
  on public.jobs
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "jobs_insert_own"
  on public.jobs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "jobs_update_own"
  on public.jobs
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "jobs_delete_own"
  on public.jobs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
