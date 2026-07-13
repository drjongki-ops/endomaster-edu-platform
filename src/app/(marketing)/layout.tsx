import { AppHeader } from "@/components/app-header";
import { getCurrentProfile } from "@/lib/supabase/get-current-profile";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = isSupabaseConfigured ? await getCurrentProfile() : null;

  return (
    <div className="flex min-h-svh flex-col bg-white">
      <AppHeader profile={profile} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} Dental EndoMaster Academy
      </footer>
    </div>
  );
}
