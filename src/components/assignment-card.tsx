import Link from "next/link";
import { CalendarClock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge, type ListedSubmissionStatus } from "@/components/status-badge";
import { TOOTH_TYPE_LABELS } from "@/lib/tooth-type";
import type { UserRole } from "@/types/database";

type AssignmentCardProps = {
  id: string;
  title: string;
  courseTitle: string;
  moduleTitle: string;
  dueDate: string | null;
  role: UserRole;
  studentStatus?: ListedSubmissionStatus;
  toothType?: string | null;
};

function formatDueDate(dueDate: string | null) {
  if (!dueDate) return "No due date";
  return `Due ${new Date(dueDate).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })}`;
}

export function AssignmentCard({
  id,
  title,
  courseTitle,
  moduleTitle,
  dueDate,
  role,
  studentStatus,
  toothType,
}: AssignmentCardProps) {
  const isStudent = role === "student";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>
              {courseTitle} · {moduleTitle}
            </CardDescription>
          </div>
          {isStudent && <StatusBadge status={studentStatus ?? "not_submitted"} />}
        </div>
        {toothType && (
          <Badge variant="secondary" className="w-fit">
            {TOOTH_TYPE_LABELS[toothType] ?? toothType}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarClock className="size-3.5" />
          {formatDueDate(dueDate)}
        </span>
        {isStudent ? (
          <Button size="sm" nativeButton={false} render={<Link href={`/assignments/${id}/submit`} />}>
            {studentStatus && studentStatus !== "not_submitted" ? "View Submission" : "Submit"}
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href={`/assignments/${id}/submissions`} />}
          >
            View Submissions
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
