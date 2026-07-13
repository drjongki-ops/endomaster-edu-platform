import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DashboardCardProps = {
  title: string;
  description: string;
  href?: string;
  comingSoon?: boolean;
};

export function DashboardCard({ title, description, href, comingSoon }: DashboardCardProps) {
  const clickable = Boolean(href) && !comingSoon;

  const content = (
    <Card
      className={cn(
        "h-full transition-colors",
        clickable && "hover:border-primary/40 hover:ring-primary/20",
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{title}</CardTitle>
          {comingSoon && (
            <Badge variant="secondary" className="shrink-0">
              Coming soon
            </Badge>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {clickable && (
        <CardContent>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            Open
            <ArrowRight className="size-3.5" />
          </span>
        </CardContent>
      )}
    </Card>
  );

  if (clickable && href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }

  return <div className="h-full opacity-70">{content}</div>;
}
