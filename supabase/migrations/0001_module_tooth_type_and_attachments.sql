-- Migration: tooth_type on modules + module_attachments table
-- Run this in the Supabase SQL editor after supabase/schema.sql (and
-- supabase/storage.sql, if not already applied). Safe to run once; re-running
-- will error on the `create policy` statements since Postgres has no
-- `CREATE POLICY IF NOT EXISTS`.
--
-- Context: modules are being reorganized from "treatment stage" to
-- "tooth type" (anatomy). tooth_type stores a short code (e.g.
-- "max_1st_molar") identifying which tooth a module covers.
--
-- module_attachments is scaffolding for a future phase (PDFs, images, etc.
-- attached to a module) — not used by the app yet, but created now so the
-- shape exists.

alter table public.modules
  add column if not exists tooth_type text;

create table if not exists public.module_attachments (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  file_url text not null,
  file_name text,
  file_type text,
  created_at timestamptz not null default now()
);

create index if not exists idx_module_attachments_module_id
  on public.module_attachments (module_id);

alter table public.module_attachments enable row level security;

-- Same "does the current user own the course this belongs to" pattern used
-- by public.owns_course_of_assignment() in schema.sql, but starting from a
-- module id instead of an assignment id.
create or replace function public.owns_course_of_module(p_module_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.modules m
    join public.courses c on c.id = m.course_id
    where m.id = p_module_id
      and c.created_by = auth.uid()
  );
$$;

create policy "module_attachments_select_authenticated"
  on public.module_attachments for select
  using (auth.role() = 'authenticated');

create policy "module_attachments_write_owner_or_admin"
  on public.module_attachments for all
  using (public.is_admin() or public.owns_course_of_module(module_id))
  with check (public.is_admin() or public.owns_course_of_module(module_id));
