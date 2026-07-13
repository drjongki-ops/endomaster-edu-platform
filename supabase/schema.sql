-- Dental EndoMaster Academy — core schema
-- Run this against a fresh Supabase project (SQL Editor or `supabase db push`).
--
-- Notes on modeling decisions:
--   * "course.created_by" is treated as the instructor who owns/teaches the
--     course. There is no separate course_instructors join table in this MVP,
--     so "instructor is in charge of a course" == courses.created_by = instructor.
--   * profiles.id is the same id as auth.users.id (1:1). Rows are created by
--     the seed script (scripts/seed.ts) via the Supabase Admin API, since the
--     MVP has no self-serve signup flow.
--   * gen_random_uuid() is built into Postgres 13+ (used by Supabase), so no
--     uuid extension is required. pgcrypto is enabled only because the seed
--     process may rely on it for password hashing helpers.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null check (role in ('admin', 'instructor', 'student')),
  school_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  learning_objectives text,
  content_body text,
  app_practice_instruction text,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  instructions text,
  related_app_case_id text,
  due_date timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.rubric_criteria (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  criterion_name text not null,
  description text,
  max_score numeric(5, 2) not null default 0,
  order_index integer not null default 0
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  comment text,
  self_assessment text,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'graded')),
  submitted_at timestamptz
);

create table if not exists public.submission_files (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  file_url text not null,
  file_name text,
  file_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  instructor_id uuid references public.profiles (id) on delete set null,
  total_score numeric(5, 2),
  feedback text,
  recommendation text,
  evaluated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.evaluation_scores (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations (id) on delete cascade,
  rubric_criterion_id uuid not null references public.rubric_criteria (id) on delete cascade,
  score numeric(5, 2),
  comment text
);

-- ---------------------------------------------------------------------------
-- Indexes on foreign key columns
-- ---------------------------------------------------------------------------

create index if not exists idx_courses_created_by on public.courses (created_by);
create index if not exists idx_modules_course_id on public.modules (course_id);
create index if not exists idx_assignments_module_id on public.assignments (module_id);
create index if not exists idx_rubric_criteria_assignment_id on public.rubric_criteria (assignment_id);
create index if not exists idx_submissions_assignment_id on public.submissions (assignment_id);
create index if not exists idx_submissions_student_id on public.submissions (student_id);
create index if not exists idx_submission_files_submission_id on public.submission_files (submission_id);
create index if not exists idx_evaluations_submission_id on public.evaluations (submission_id);
create index if not exists idx_evaluations_instructor_id on public.evaluations (instructor_id);
create index if not exists idx_evaluation_scores_evaluation_id on public.evaluation_scores (evaluation_id);
create index if not exists idx_evaluation_scores_rubric_criterion_id on public.evaluation_scores (rubric_criterion_id);

-- ---------------------------------------------------------------------------
-- Helper functions (security definer, used inside RLS policies)
--
-- These run with the privileges of the function owner so they can read
-- public.profiles / join across tables without re-triggering RLS on those
-- reads, which avoids infinite recursion in the policies below.
-- ---------------------------------------------------------------------------

create or replace function public.current_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_role() = 'admin';
$$;

-- True if the current user is the instructor who owns the course that the
-- given assignment belongs to (assignment -> module -> course.created_by).
create or replace function public.owns_course_of_assignment(p_assignment_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.assignments a
    join public.modules m on m.id = a.module_id
    join public.courses c on c.id = m.course_id
    where a.id = p_assignment_id
      and c.created_by = auth.uid()
  );
$$;

-- Same check, starting from a submission id.
create or replace function public.owns_course_of_submission(p_submission_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.submissions s
    where s.id = p_submission_id
      and public.owns_course_of_assignment(s.assignment_id)
  );
$$;

-- Same check, starting from an evaluation id.
create or replace function public.owns_course_of_evaluation(p_evaluation_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.evaluations e
    where e.id = p_evaluation_id
      and public.owns_course_of_submission(e.submission_id)
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.assignments enable row level security;
alter table public.rubric_criteria enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_files enable row level security;
alter table public.evaluations enable row level security;
alter table public.evaluation_scores enable row level security;

-- profiles: everyone can read their own row; admins can read/write all.
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin());

create policy "profiles_admin_all"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- courses: content is readable by any authenticated user; only the owning
-- instructor or an admin can create/modify/delete.
create policy "courses_select_authenticated"
  on public.courses for select
  using (auth.role() = 'authenticated');

create policy "courses_write_owner_or_admin"
  on public.courses for all
  using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());

-- modules: same pattern, ownership derived from the parent course.
create policy "modules_select_authenticated"
  on public.modules for select
  using (auth.role() = 'authenticated');

create policy "modules_write_owner_or_admin"
  on public.modules for all
  using (
    public.is_admin()
    or exists (
      select 1 from public.courses c
      where c.id = modules.course_id and c.created_by = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.courses c
      where c.id = modules.course_id and c.created_by = auth.uid()
    )
  );

-- assignments: same pattern, ownership derived from module -> course.
create policy "assignments_select_authenticated"
  on public.assignments for select
  using (auth.role() = 'authenticated');

create policy "assignments_write_owner_or_admin"
  on public.assignments for all
  using (public.is_admin() or public.owns_course_of_assignment(id))
  with check (public.is_admin() or public.owns_course_of_assignment(id));

-- rubric_criteria: students can read (so they know how they'll be graded);
-- only the owning instructor or admin can write.
create policy "rubric_criteria_select_authenticated"
  on public.rubric_criteria for select
  using (auth.role() = 'authenticated');

create policy "rubric_criteria_write_owner_or_admin"
  on public.rubric_criteria for all
  using (public.is_admin() or public.owns_course_of_assignment(assignment_id))
  with check (public.is_admin() or public.owns_course_of_assignment(assignment_id));

-- submissions: a student sees/manages only their own; an instructor sees
-- submissions for assignments in courses they own; admins see everything.
create policy "submissions_select_own_instructor_or_admin"
  on public.submissions for select
  using (
    student_id = auth.uid()
    or public.owns_course_of_assignment(assignment_id)
    or public.is_admin()
  );

create policy "submissions_insert_own"
  on public.submissions for insert
  with check (student_id = auth.uid());

create policy "submissions_update_own_instructor_or_admin"
  on public.submissions for update
  using (
    student_id = auth.uid()
    or public.owns_course_of_assignment(assignment_id)
    or public.is_admin()
  )
  with check (
    student_id = auth.uid()
    or public.owns_course_of_assignment(assignment_id)
    or public.is_admin()
  );

create policy "submissions_delete_own_or_admin"
  on public.submissions for delete
  using (student_id = auth.uid() or public.is_admin());

-- submission_files: access follows the parent submission's visibility.
create policy "submission_files_select_via_submission"
  on public.submission_files for select
  using (
    exists (
      select 1 from public.submissions s
      where s.id = submission_files.submission_id
        and (
          s.student_id = auth.uid()
          or public.owns_course_of_assignment(s.assignment_id)
          or public.is_admin()
        )
    )
  );

create policy "submission_files_insert_own"
  on public.submission_files for insert
  with check (
    exists (
      select 1 from public.submissions s
      where s.id = submission_files.submission_id
        and s.student_id = auth.uid()
    )
  );

create policy "submission_files_delete_own_or_admin"
  on public.submission_files for delete
  using (
    exists (
      select 1 from public.submissions s
      where s.id = submission_files.submission_id
        and (s.student_id = auth.uid() or public.is_admin())
    )
  );

-- evaluations: a student sees the evaluation of their own submission; the
-- instructor who owns the course can read/write; admins see everything.
create policy "evaluations_select_related_or_admin"
  on public.evaluations for select
  using (
    public.is_admin()
    or public.owns_course_of_submission(submission_id)
    or exists (
      select 1 from public.submissions s
      where s.id = evaluations.submission_id and s.student_id = auth.uid()
    )
  );

create policy "evaluations_write_instructor_or_admin"
  on public.evaluations for all
  using (public.is_admin() or public.owns_course_of_submission(submission_id))
  with check (public.is_admin() or public.owns_course_of_submission(submission_id));

-- evaluation_scores: access follows the parent evaluation's visibility.
create policy "evaluation_scores_select_related_or_admin"
  on public.evaluation_scores for select
  using (
    public.is_admin()
    or public.owns_course_of_evaluation(evaluation_id)
    or exists (
      select 1
      from public.evaluations e
      join public.submissions s on s.id = e.submission_id
      where e.id = evaluation_scores.evaluation_id
        and s.student_id = auth.uid()
    )
  );

create policy "evaluation_scores_write_instructor_or_admin"
  on public.evaluation_scores for all
  using (public.is_admin() or public.owns_course_of_evaluation(evaluation_id))
  with check (public.is_admin() or public.owns_course_of_evaluation(evaluation_id));
