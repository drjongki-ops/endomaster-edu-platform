import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ModuleCardProps = {
  courseId: string;
  id: string;
  title: string;
  orderIndex: number;
  learningObjectives: string | null;
};

export function ModuleCard({
  courseId,
  id,
  title,
  orderIndex,
  learningObjectives,
}: ModuleCardProps) {
  const preview = learningObjectives?.split("\n").find((line) => line.trim().length > 0);

  return (
    <Link href={`/courses/${courseId}/modules/${id}`} className="block h-full">
      <Card className="h-full transition-colors hover:border-primary/40 hover:ring-primary/20">
        <CardHeader>
          <span className="text-xs font-medium text-accent-foreground">
            Module {orderIndex}
          </span>
          <CardTitle className="text-base">{title}</CardTitle>
          {preview && <CardDescription className="line-clamp-2">{preview}</CardDescription>}
        </CardHeader>
        <CardContent>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            View module
            <ArrowRight className="size-3.5" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
