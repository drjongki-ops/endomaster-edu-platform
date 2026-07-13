export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * False whenever the Supabase env vars are missing (e.g. a fresh local
 * checkout without .env.local yet). Callers should use this to fall back to
 * a mock/read-only UI instead of throwing when Supabase isn't configured.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
