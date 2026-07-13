import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { SubmissionForm } from "@/components/submission-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, MOCK_PROFILE } from "@/lib/supabase/get-current-profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { MOCK_ASSIGNMENT, MOCK_RUBRIC_CRITERIA } from "@/lib/mock-assignment";

type PageProps = {
  params: Promise<{ assignmentId: string }>;
};

function parseSelfAssessment(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as { checkedCriteria?: unknown };
    return Array.isArray(parsed.checkedCriteria)
      ? parsed.checkedCriteria.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export default async function SubmitAssignmentPage({ params }: PageProps) {
  const { assignmentId } = await params;

  if (!isSupabaseConfigured) {
    return (
      <AssignmentLayout
        courseTitle={MOCK_ASSIGNMENT.courseTitle}
        moduleTitle={MOCK_ASSIGNMENT.moduleTitle}
        title={MOCK_ASSIGNMENT.title}
        instructions={MOCK_ASSIGNMENT.instructions}
        relatedAppCaseId={MOCK_ASSIGNMENT.relatedAppCaseId}
        dueDate={MOCK_ASSIGNMENT.dueDate}
      >
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Supabase is not configured — showing a mock assignment so the submission
          form (including file upload) can still be previewed.
        </p>
        <SubmissionForm
          assignmentId={MOCK_ASSIGNMENT.id}
          studentId={MOCK_PROFILE.id}
          rubricCriteria={MOCK_RUBRIC_CRITERIA}
        />
      </AssignmentLayout>
    );
  }

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/assignments");

  const supabase = await createClient();

  const { data: assignment } = await supabase!
    .from("assignments")
    .select("id, title, instructions, due_date, related_app_case_id, modules(title, courses(title))")
    .eq("id", assignmentId)
    .single();

  if (!assignment) notFound();

  const { data: rubricCriteria } = await supabase!
    .from("rubric_criteria")
    .select("id, criterion_name, max_score")
    .eq("assignment_id", assignmentId)
    .order("order_index", { ascending: true });

  const { data: existingSubmission } = await supabase!
    .from("submissions")
    .select("id, comment, self_assessment")
    .eq("assignment_id", assignmentId)
    .eq("student_id", profile.id)
    .maybeSingle();

  const { data: existingFiles } = existingSubmission
    ? await supabase!
        .from("submission_files")
        .select("id, file_name")
        .eq("submission_id", existingSubmission.id)
    : { data: [] };

  return (
    <AssignmentLayout
      courseTitle={assignment.modules?.courses?.title ?? "Unknown course"}
      moduleTitle={assignment.modules?.title ?? "Unknown module"}
      title={assignment.title}
      instructions={assignment.instructions}
      relatedAppCaseId={assignment.related_app_case_id}
      dueDate={assignment.due_date}
    >
      <SubmissionForm
        assignmentId={assignmentId}
        studentId={profile.id}
        rubricCriteria={rubricCriteria ?? []}
        existingSubmissionId={existingSubmission?.id}
        initialComment={existingSubmission?.comment ?? ""}
        initialCheckedCriteriaIds={parseSelfAssessment(existingSubmission?.self_assessment ?? null)}
        existingFiles={existingFiles ?? []}
      />
    </AssignmentLayout>
  );
}

function AssignmentLayout({
  courseTitle,
  moduleTitle,
  title,
  instructions,
  relatedAppCaseId,
  dueDate,
  children,
}: {
  courseTitle: string;
  moduleTitle: string;
  title: string;
  instructions: string | null;
  relatedAppCaseId: string | null;
  dueDate: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/assignments"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ChevronLeft className="size-4" />
          Back to Assignments
        </Link>
        <Separator className="mt-4" />
      </div>

      <div>
        <p className="text-xs font-medium text-accent-foreground">
          {courseTitle} · {moduleTitle}
        </p>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Instructions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {instructions && (
            <p className="whitespace-pre-line text-sm text-foreground">{instructions}</p>
          )}
          {relatedAppCaseId && (
            <p className="text-xs text-muted-foreground">
              App case: <span className="font-mono">{relatedAppCaseId}</span>
            </p>
          )}
          {dueDate && (
            <p className="text-xs text-muted-foreground">
              Due {new Date(dueDate).toLocaleDateString()}
            </p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {children}
    </div>
  );
}
