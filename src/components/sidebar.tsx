import Link from "next/link";
import { BookOpen, ClipboardList, LayoutDashboard } from "lucide-react";

import type { UserRole } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/assignments", label: "Assignments", icon: ClipboardList },
];

const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Admin",
  instructor: "Instructor",
  student: "Student",
};

type SidebarProps = {
  role: UserRole;
  className?: string;
};

export function Sidebar({ role, className }: SidebarProps) {
  return (
    <aside
      className={cn(
        "w-full shrink-0 border-b border-border bg-white px-3 py-2 sm:w-56 sm:border-b-0 sm:border-r sm:py-6",
        className,
      )}
    >
      <Badge variant="secondary" className="mb-2 hidden sm:mb-4 sm:inline-flex">
        {ROLE_LABEL[role]}
      </Badge>
      <nav className="flex gap-1 overflow-x-auto sm:flex-col">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
