import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SubmissionStatus } from "@/types/database";

export type ListedSubmissionStatus = SubmissionStatus | "not_submitted";

const STATUS_LABEL: Record<ListedSubmissionStatus, string> = {
  not_submitted: "Not Submitted",
  draft: "Draft",
  submitted: "Submitted",
  graded: "Graded",
};

const STATUS_STYLES: Record<ListedSubmissionStatus, string> = {
  not_submitted: "bg-muted text-muted-foreground",
  draft: "bg-amber-100 text-amber-800",
  submitted: "bg-blue-100 text-blue-800",
  graded: "bg-emerald-100 text-emerald-800",
};

type StatusBadgeProps = {
  status: ListedSubmissionStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant="secondary" className={cn(STATUS_STYLES[status], className)}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
