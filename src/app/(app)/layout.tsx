import { redirect } from "next/navigation";

import { AppHeader } from "@/components/app-header";
import { Sidebar } from "@/components/sidebar";
import { getCurrentProfile, MOCK_PROFILE } from "@/lib/supabase/get-current-profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : MOCK_PROFILE;

  if (isSupabaseConfigured && !profile) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader profile={profile} />
      <div className="flex flex-1 flex-col sm:flex-row">
        <Sidebar role={profile!.role} />
        <main className="flex-1 bg-muted/20 p-4 sm:p-6 lg:p-8">
          {!isSupabaseConfigured && (
            <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
              Supabase is not configured, so this is a mock view (data below is a
              placeholder, not live). Set up .env.local to see real data.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
