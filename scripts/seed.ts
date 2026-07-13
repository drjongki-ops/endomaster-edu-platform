/**
 * Seeds one demo account per role (admin / instructor / student) using the
 * Supabase Admin API, then upserts a matching public.profiles row.
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY (server-only secret, never expose to
 * the browser) in addition to NEXT_PUBLIC_SUPABASE_URL.
 *
 * Usage: npm run seed
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Copy .env.local.example to .env.local and fill in your Supabase project's values first.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = "demo1234";

const demoUsers = [
  {
    email: "admin@demo.com",
    role: "admin" as const,
    full_name: "Demo Admin",
    school_name: null,
  },
  {
    email: "instructor@demo.com",
    role: "instructor" as const,
    full_name: "Demo Instructor",
    school_name: "Demo Dental School",
  },
  {
    email: "student@demo.com",
    role: "student" as const,
    full_name: "Demo Student",
    school_name: "Demo Dental School",
  },
];

async function findUserByEmail(email: string) {
  // Admin API has no "get by email" call, so page through users and match.
  let page = 1;
  const perPage = 200;
  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const found = data.users.find((u) => u.email === email);
    if (found) return found;
    if (data.users.length < perPage) return null;
    page += 1;
  }
}

async function seed() {
  for (const demoUser of demoUsers) {
    let user = await findUserByEmail(demoUser.email);

    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: demoUser.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: demoUser.full_name, role: demoUser.role },
      });
      if (error) throw error;
      user = data.user;
      console.log(`Created auth user: ${demoUser.email}`);
    } else {
      console.log(`Auth user already exists: ${demoUser.email}`);
    }

    if (!user) continue;

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: user.id,
      email: demoUser.email,
      full_name: demoUser.full_name,
      role: demoUser.role,
      school_name: demoUser.school_name,
    });
    if (profileError) throw profileError;
    console.log(`Upserted profile: ${demoUser.email} (${demoUser.role})`);
  }

  console.log("\nSeed complete. Demo accounts (password: " + DEMO_PASSWORD + "):");
  demoUsers.forEach((u) => console.log(`  - ${u.email} (${u.role})`));
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
