import { cache } from "react";

import { createClient } from "./server";
import type { UserRole } from "@/types/database";

export type CurrentProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  school_name: string | null;
};

/** Shown when Supabase isn't configured, so the app shell still renders. */
export const MOCK_PROFILE: CurrentProfile = {
  id: "mock-user",
  email: "mock@demo.com",
  full_name: "Mock User",
  role: "student",
  school_name: null,
};

/**
 * Fetches the signed-in user's profile once per request (React `cache`
 * dedupes this across the layout and any pages that also call it).
 * Returns `null` if there's no session or Supabase isn't configured.
 */
export const getCurrentProfile = cache(async (): Promise<CurrentProfile | null> => {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, school_name")
    .eq("id", user.id)
    .single();

  return profile;
});
