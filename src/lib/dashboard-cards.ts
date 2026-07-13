import type { UserRole } from "@/types/database";

export type DashboardCardData = {
  title: string;
  description: string;
  href?: string;
  comingSoon?: boolean;
};

/**
 * Card copy per role. Kept as plain data (not JSX) so a `ko` field can be
 * added alongside `title`/`description` later without touching page code.
 */
export const DASHBOARD_CARDS: Record<UserRole, DashboardCardData[]> = {
  instructor: [
    {
      title: "Manage Courses",
      description: "Browse and organize the courses and modules you teach.",
      href: "/courses",
    },
    {
      title: "Manage Assignments",
      description: "Create and edit assignments tied to each module.",
      comingSoon: true,
    },
    {
      title: "Grade Submissions",
      description: "Review student submissions and score them against a rubric.",
      comingSoon: true,
    },
    {
      title: "Download Gradebook",
      description: "Export scores and feedback for your students.",
      comingSoon: true,
    },
  ],
  student: [
    {
      title: "My Courses",
      description: "Continue your enrolled courses and modules.",
      href: "/courses",
    },
    {
      title: "Today's Assignments",
      description: "See what's due across all of your courses and submit your work.",
      href: "/assignments",
    },
    {
      title: "Submission Status",
      description: "Track the status of everything you've submitted.",
      comingSoon: true,
    },
    {
      title: "View Feedback",
      description: "Read instructor feedback on your graded work.",
      comingSoon: true,
    },
  ],
  admin: [
    {
      title: "Manage Schools",
      description: "Add and configure schools using the platform.",
      comingSoon: true,
    },
    {
      title: "Manage Instructors",
      description: "Invite and manage instructor accounts.",
      comingSoon: true,
    },
    {
      title: "Manage Content",
      description: "Oversee all courses and modules across the platform.",
      href: "/courses",
    },
  ],
};
