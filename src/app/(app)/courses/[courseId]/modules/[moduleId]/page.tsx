import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ModuleOutline } from "@/components/blocks/ModuleOutline";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { MOCK_MAX_1ST_MOLAR_SECTIONS } from "@/lib/mock-content-blocks";
import { TOOTH_TYPE_LABELS } from "@/lib/tooth-type";

type PageProps = {
  params: Promise<{ courseId: string; moduleId: string }>;
};

function BulletList({ text }: { text: string }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);

  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
      {lines.map((line, index) => (
        <li key={index}>{line.replace(/^[-*]\s*/, "")}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default async function ModuleDetailPage({ params }: PageProps) {
  const { courseId, moduleId } = await params;

  if (!isSupabaseConfigured) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <EmptyState
          title="Supabase is not configured"
          description="Set up .env.local and run the seed scripts to see this module's content."
        />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: module } = await supabase!
    .from("modules")
    .select(
      "id, title, order_index, tooth_type, learning_objectives, content_body, app_practice_instruction, courses(id, title)",
    )
    .eq("id", moduleId)
    .eq("course_id", courseId)
    .single();

  if (!module) {
    notFound();
  }

  const { data: assignment } = await supabase!
    .from("assignments")
    .select("id, title, instructions, related_app_case_id, due_date")
    .eq("module_id", moduleId)
    .maybeSingle();

  const { data: rubricCriteria } = assignment
    ? await supabase!
        .from("rubric_criteria")
        .select("id, criterion_name, description, max_score, order_index")
        .eq("assignment_id", assignment.id)
        .order("order_index", { ascending: true })
    : { data: [] };

  const { data: attachments } = await supabase!
    .from("module_attachments")
    .select("id, file_url, file_name, file_type")
    .eq("module_id", moduleId)
    .order("file_name", { ascending: true });

  return (
    <div className="flex flex-col gap-6">
      <BackLink courseTitle={module.courses?.title} />

      <div>
        <span className="text-xs font-medium text-accent-foreground">
          Module {module.order_index}
        </span>
        <h1 className="text-2xl font-semibold text-foreground">{module.title}</h1>
        {module.tooth_type && (
          <Badge variant="secondary" className="mt-2">
            Tooth Type: {TOOTH_TYPE_LABELS[module.tooth_type] ?? module.tooth_type}
          </Badge>
        )}
      </div>

      <Section title="Learning Objectives">
        {module.learning_objectives ? (
          <BulletList text={module.learning_objectives} />
        ) : (
          <EmptyState title="No learning objectives yet" className="py-4" />
        )}
      </Section>

      <Section title="Core Theory">
        {module.content_body ? (
          <p className="whitespace-pre-line text-sm text-foreground">{module.content_body}</p>
        ) : (
          <EmptyState title="Content coming soon" className="py-4" />
        )}
      </Section>

      {module.tooth_type === "max_1st_molar" && (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-muted-foreground">Content Outline (Preview)</p>
          <ModuleOutline sections={MOCK_MAX_1ST_MOLAR_SECTIONS} />
        </div>
      )}

      <Section title="Attachments">
        {attachments && attachments.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {attachments.map((file) => (
              <a
                key={file.id}
                href={file.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-lg border border-border"
              >
                <div className="relative aspect-square w-full bg-muted">
                  <Image
                    src={file.file_url}
                    alt={file.file_name ?? "Attachment"}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-2 py-1 text-xs text-muted-foreground">
                  {file.file_name}
                </p>
              </a>
            ))}
          </div>
        ) : (
          <EmptyState title="No attachments yet" className="py-4" />
        )}
      </Section>

      <Section title="App Practice Instructions">
        {module.app_practice_instruction ? (
          <BulletList text={module.app_practice_instruction} />
        ) : (
          <EmptyState title="No app practice instructions yet" className="py-4" />
        )}
      </Section>

      <Section title="Submission Guidance">
        {assignment ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">{assignment.title}</p>
            {assignment.instructions && (
              <p className="whitespace-pre-line text-sm text-muted-foreground">
                {assignment.instructions}
              </p>
            )}
            {assignment.related_app_case_id && (
              <p className="text-xs text-muted-foreground">
                App case: <span className="font-mono">{assignment.related_app_case_id}</span>
              </p>
            )}
          </div>
        ) : (
          <EmptyState
            title="No assignment for this module yet"
            description="Submission and grading are covered in a later phase."
            className="py-4"
          />
        )}
      </Section>

      <Section title="Evaluation Criteria">
        {rubricCriteria && rubricCriteria.length > 0 ? (
          <div className="flex flex-col divide-y divide-border">
            {rubricCriteria.map((criterion) => (
              <div key={criterion.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {criterion.criterion_name}
                  </p>
                  {criterion.description && (
                    <p className="text-sm text-muted-foreground">{criterion.description}</p>
                  )}
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {criterion.max_score} pts
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No rubric defined yet" className="py-4" />
        )}
      </Section>
    </div>
  );
}

function BackLink({ courseTitle }: { courseTitle?: string }) {
  return (
    <div>
      <Link
        href="/courses"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ChevronLeft className="size-4" />
        {courseTitle ?? "Back to Courses"}
      </Link>
      <Separator className="mt-4" />
    </div>
  );
}
