"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, Paperclip, X } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/empty-state";

const STORAGE_BUCKET = "submission-files";

type RubricCriterion = {
  id: string;
  criterion_name: string;
  max_score: number;
};

type ExistingFile = {
  id: string;
  file_name: string | null;
};

type SubmissionFormProps = {
  assignmentId: string;
  studentId: string;
  rubricCriteria: RubricCriterion[];
  existingSubmissionId?: string;
  initialComment?: string;
  initialCheckedCriteriaIds?: string[];
  existingFiles?: ExistingFile[];
};

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
}

export function SubmissionForm({
  assignmentId,
  studentId,
  rubricCriteria,
  existingSubmissionId,
  initialComment = "",
  initialCheckedCriteriaIds = [],
  existingFiles = [],
}: SubmissionFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [comment, setComment] = useState(initialComment);
  const [checkedCriteria, setCheckedCriteria] = useState<Set<string>>(
    new Set(initialCheckedCriteriaIds),
  );
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function toggleCriterion(id: string, checked: boolean) {
    setCheckedCriteria((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function handleFilesSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const additions = selected.filter((f) => !existingKeys.has(`${f.name}-${f.size}`));
      return [...prev, ...additions];
    });
    event.target.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const selfAssessment = JSON.stringify({
      checkedCriteria: Array.from(checkedCriteria),
    });

    if (!isSupabaseConfigured) {
      // Mock mode: nothing to persist to (no Supabase client), so just
      // simulate the round trip and show the picked file names as "sent".
      await new Promise((resolve) => setTimeout(resolve, 500));
      setIsSubmitting(false);
      setSuccess(true);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      setIsSubmitting(false);
      return;
    }

    try {
      const uploadedFiles: { file_url: string; file_name: string; file_type: string | null }[] = [];

      for (const file of files) {
        const path = `${studentId}/${assignmentId}/${Date.now()}-${sanitizeFileName(file.name)}`;
        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, file);
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        uploadedFiles.push({
          file_url: publicUrlData.publicUrl,
          file_name: file.name,
          file_type: file.type || null,
        });
      }

      let submissionId = existingSubmissionId;

      if (submissionId) {
        const { error: updateError } = await supabase
          .from("submissions")
          .update({
            comment: comment || null,
            self_assessment: selfAssessment,
            status: "submitted",
            submitted_at: new Date().toISOString(),
          })
          .eq("id", submissionId);
        if (updateError) throw updateError;
      } else {
        const { data: inserted, error: insertError } = await supabase
          .from("submissions")
          .insert({
            assignment_id: assignmentId,
            student_id: studentId,
            comment: comment || null,
            self_assessment: selfAssessment,
            status: "submitted",
            submitted_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        if (insertError) throw insertError;
        submissionId = inserted.id;
      }

      if (uploadedFiles.length > 0) {
        const { error: filesError } = await supabase.from("submission_files").insert(
          uploadedFiles.map((f) => ({
            submission_id: submissionId!,
            file_url: f.file_url,
            file_name: f.file_name,
            file_type: f.file_type,
          })),
        );
        if (filesError) throw filesError;
      }

      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-8 text-center">
        <p className="text-lg font-medium text-foreground">Submission received</p>
        <p className="text-sm text-muted-foreground">
          {isSupabaseConfigured
            ? "Your submission has been saved."
            : "Mock submission recorded — Supabase is not configured, so nothing was actually saved."}
        </p>
        <Button nativeButton={false} render={<Link href="/assignments" />}>
          Back to Assignments
        </Button>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      {!isSupabaseConfigured && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Supabase is not configured — this is a mock submission. Files won&apos;t be
          uploaded and nothing will be saved.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="comment">Comment</Label>
        <Textarea
          id="comment"
          placeholder="Notes for your instructor about this submission..."
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Files</Label>

        {existingFiles.length > 0 && (
          <ul className="flex flex-col gap-1 rounded-lg border border-border bg-muted/30 p-2">
            {existingFiles.map((file) => (
              <li
                key={file.id}
                className="flex items-center gap-2 px-1 py-0.5 text-sm text-muted-foreground"
              >
                <FileText className="size-3.5 shrink-0" />
                {file.file_name ?? "Untitled file"}
                <span className="text-xs">(previously uploaded)</span>
              </li>
            ))}
          </ul>
        )}

        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="size-3.5" />
          Choose files
        </Button>

        {files.length > 0 && (
          <ul className="flex flex-col gap-1 rounded-lg border border-border p-2">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-2 px-1 py-0.5 text-sm"
              >
                <span className="flex items-center gap-2 truncate">
                  <FileText className="size-3.5 shrink-0 text-primary" />
                  <span className="truncate">{file.name}</span>
                  {!isSupabaseConfigured && (
                    <span className="shrink-0 text-xs text-muted-foreground">(mock)</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label>Self-Assessment Checklist</Label>
        {rubricCriteria.length === 0 ? (
          <EmptyState title="No rubric defined for this assignment yet" className="py-4" />
        ) : (
          <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {rubricCriteria.map((criterion) => (
              <label
                key={criterion.id}
                htmlFor={`criterion-${criterion.id}`}
                className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm"
              >
                <Checkbox
                  id={`criterion-${criterion.id}`}
                  checked={checkedCriteria.has(criterion.id)}
                  onCheckedChange={(checked) => toggleCriterion(criterion.id, checked)}
                />
                <span className="flex-1">{criterion.criterion_name}</span>
                <span className="text-xs text-muted-foreground">{criterion.max_score} pts</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-fit">
        {isSubmitting ? "Submitting..." : "Submit Assignment"}
      </Button>
    </form>
  );
}
