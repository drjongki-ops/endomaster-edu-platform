import { BookOpen } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type CourseCardProps = {
  title: string;
  description: string | null;
  moduleCount: number;
};

export function CourseCard({ title, description, moduleCount }: CourseCardProps) {
  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader>
        <div className="flex items-center gap-2 text-primary">
          <BookOpen className="size-4" />
          <span className="text-xs font-medium uppercase tracking-wide">Course</span>
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>
          {description ?? "No description yet."}
          {" · "}
          {moduleCount} {moduleCount === 1 ? "module" : "modules"}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
