"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";
import type { Database } from "@/types/database";

/**
 * Browser Supabase client. Returns `null` when Supabase env vars aren't set
 * so pages can render a mock/disabled state instead of crashing.
 */
export function createClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null;
  }

  return createBrowserClient<Database>(supabaseUrl!, supabaseAnonKey!);
}
