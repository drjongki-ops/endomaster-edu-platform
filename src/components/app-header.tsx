import Link from "next/link";
import { Activity } from "lucide-react";

import type { CurrentProfile } from "@/lib/supabase/get-current-profile";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";

type AppHeaderProps = {
  profile?: CurrentProfile | null;
};

export function AppHeader({ profile }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Activity className="size-4" />
        </span>
        <span className="hidden sm:inline">Dental EndoMaster Academy</span>
        <span className="sm:hidden">EndoMaster Academy</span>
      </Link>

      {profile ? (
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-foreground">
              {profile.full_name ?? profile.email}
            </p>
            <p className="text-xs capitalize text-muted-foreground">{profile.role}</p>
          </div>
          <LogoutButton />
        </div>
      ) : (
        <Button size="sm" nativeButton={false} render={<Link href="/login" />}>
          Log in
        </Button>
      )}
    </header>
  );
}
