-- Migration: storage bucket for module_attachments
-- Run this in the Supabase SQL editor after 0001_module_tooth_type_and_attachments.sql.
--
-- The seed script (scripts/seed-module-attachments.ts) uploads via the
-- service-role key, which bypasses RLS, so this policy isn't required for
-- seeding. It's here so a future instructor-facing upload UI (browser
-- client, user's own session) works without further setup.
--
-- Upload path convention: <module_id>/<filename>

insert into storage.buckets (id, name, public)
values ('module-attachments', 'module-attachments', true)
on conflict (id) do nothing;

create policy "module_attachments_insert_own_storage"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'module-attachments'
    and (
      public.is_admin()
      or public.owns_course_of_module((storage.foldername(name))[1]::uuid)
    )
  );
