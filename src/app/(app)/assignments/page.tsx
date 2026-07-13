import { ClipboardList } from "lucide-react";

import { AssignmentCard } from "@/components/assignment-card";
import { EmptyState } from "@/components/empty-state";
import type { ListedSubmissionStatus } from "@/components/status-badge";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, MOCK_PROFILE } from "@/lib/supabase/get-current-profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { MOCK_ASSIGNMENT } from "@/lib/mock-assignment";

type AssignmentRow = {
  id: string;
  title: string;
  due_date: string | null;
  modules: {
    title: string;
    tooth_type: string | null;
    courses: {
      title: string;
    } | null;
  } | null;
};

export default async function AssignmentsPage() {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : MOCK_PROFILE;

  if (!isSupabaseConfigured || !profile) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-foreground">Assignments</h1>
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Supabase is not configured, so this is a mock preview — the card below
          links to a mock submission flow that doesn&apos;t persist anywhere.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AssignmentCard
            id={MOCK_ASSIGNMENT.id}
            title={MOCK_ASSIGNMENT.title}
            courseTitle={MOCK_ASSIGNMENT.courseTitle}
            moduleTitle={MOCK_ASSIGNMENT.moduleTitle}
            dueDate={MOCK_ASSIGNMENT.dueDate}
            role="student"
            studentStatus="not_submitted"
            toothType={MOCK_ASSIGNMENT.toothType}
          />
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: assignments } = await supabase!
    .from("assignments")
    .select("id, title, due_date, modules(title, tooth_type, courses(title))")
    .order("due_date", { ascending: true, nullsFirst: false })
    .returns<AssignmentRow[]>();

  const statusByAssignmentId = new Map<string, ListedSubmissionStatus>();
  if (profile.role === "student") {
    const { data: submissions } = await supabase!
      .from("submissions")
      .select("assignment_id, status")
      .eq("student_id", profile.id);

    submissions?.forEach((submission) => {
      statusByAssignmentId.set(submission.assignment_id, submission.status);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-foreground">Assignments</h1>

      {!assignments || assignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-8" />}
          title="No assignments yet"
          description="Run `npm run seed:content` to create the demo assignment."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assignments.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              id={assignment.id}
              title={assignment.title}
              courseTitle={assignment.modules?.courses?.title ?? "Unknown course"}
              moduleTitle={assignment.modules?.title ?? "Unknown module"}
              dueDate={assignment.due_date}
              role={profile.role}
              studentStatus={statusByAssignmentId.get(assignment.id) ?? "not_submitted"}
              toothType={assignment.modules?.tooth_type ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
