import { DashboardCard } from "@/components/dashboard-card";
import { DASHBOARD_CARDS } from "@/lib/dashboard-cards";
import { getCurrentProfile, MOCK_PROFILE } from "@/lib/supabase/get-current-profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function DashboardPage() {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : MOCK_PROFILE;
  const role = profile!.role;
  const cards = DASHBOARD_CARDS[role];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Welcome, {profile!.full_name ?? profile!.email}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s what you can do as {role === "admin" ? "an" : "a"}{" "}
          <span className="font-medium capitalize">{role}</span>.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <DashboardCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  );
}
