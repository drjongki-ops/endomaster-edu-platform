-- Storage bucket for assignment submission files.
-- Run this in the Supabase SQL editor after supabase/schema.sql.
--
-- The bucket is public (so submission_files.file_url can store a plain
-- public URL and be rendered directly in a later phase). Only the INSERT
-- policy is needed on storage.objects: public buckets serve reads via the
-- public URL without going through RLS, so uploads are the only path that
-- needs to be restricted to "your own folder".
--
-- Upload path convention enforced by the policy below: <student_id>/<assignment_id>/<filename>

insert into storage.buckets (id, name, public)
values ('submission-files', 'submission-files', true)
on conflict (id) do nothing;

create policy "submission_files_insert_own_storage"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'submission-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
