-- Create resumes storage bucket if it does not exist
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', true)
on conflict (id) do nothing;

-- Add onboarding & parsed resume fields to public.profiles
alter table public.profiles
  add column if not exists phone text,
  add column if not exists location text,
  add column if not exists website text,
  add column if not exists linkedin text,
  add column if not exists github text,
  add column if not exists professional_summary text,
  add column if not exists skills jsonb not null default '[]'::jsonb,
  add column if not exists work_experience jsonb not null default '[]'::jsonb,
  add column if not exists education jsonb not null default '[]'::jsonb,
  add column if not exists projects jsonb not null default '[]'::jsonb,
  add column if not exists certifications jsonb not null default '[]'::jsonb,
  add column if not exists links jsonb not null default '[]'::jsonb,
  add column if not exists has_onboarded boolean not null default false,
  add column if not exists resume_url text;

-- Create public.resumes table
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_path text not null,
  file_name text not null,
  file_size integer not null,
  mime_type text,
  parsed_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.resumes is 'Uploaded resumes and parsed metadata for users.';

-- Enable and force RLS on public.resumes
alter table public.resumes enable row level security;
alter table public.resumes force row level security;

-- Table permissions
revoke all on table public.resumes from anon, authenticated, service_role;
grant select, insert, update, delete on table public.resumes to authenticated;
grant select, insert, update, delete on table public.resumes to service_role;

-- Grant permissions for new profile columns to authenticated users
grant select, update on table public.profiles to authenticated;

-- Policies for public.resumes
create policy "resumes_select_own"
  on public.resumes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "resumes_insert_own"
  on public.resumes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "resumes_update_own"
  on public.resumes
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "resumes_delete_own"
  on public.resumes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Storage RLS policies for 'resumes' bucket
create policy "resumes_bucket_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "resumes_bucket_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "resumes_bucket_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "resumes_bucket_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Public access policy for resumes bucket (if bucket is public)
create policy "resumes_bucket_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'resumes');
