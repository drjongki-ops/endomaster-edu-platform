/**
 * Uploads the curated Maxillary 1st Molar figures (resources/mx_first_molars)
 * to the `module-attachments` Storage bucket and links them to the
 * Maxillary 1st Molar module via public.module_attachments rows.
 *
 * Idempotent: re-uploads file content (safe, same path) but skips creating
 * a duplicate DB row if one already exists for that module_id + file_name.
 *
 * Requires the Maxillary 1st Molar module to already exist — run
 * `npm run seed:content` first.
 *
 * Usage: npm run seed:attachments
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "../src/types/database";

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

const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const STORAGE_BUCKET = "module-attachments";
const SOURCE_DIR = path.resolve(process.cwd(), "resources/mx_first_molars");
const EXCLUDED_FILES = new Set(["README.txt"]);

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

function mimeTypeFor(fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

async function main() {
  const { data: module, error: moduleError } = await supabase
    .from("modules")
    .select("id, title")
    .eq("tooth_type", "max_1st_molar")
    .maybeSingle();

  if (moduleError) throw moduleError;
  if (!module) {
    console.error("Maxillary 1st Molar module not found. Run `npm run seed:content` first.");
    process.exit(1);
  }

  const fileNames = readdirSync(SOURCE_DIR).filter((name) => !EXCLUDED_FILES.has(name));
  console.log(`Found ${fileNames.length} files to upload from ${SOURCE_DIR}`);

  let uploaded = 0;
  let skipped = 0;

  for (const fileName of fileNames) {
    const filePath = path.join(SOURCE_DIR, fileName);
    const fileBuffer = readFileSync(filePath);
    const storagePath = `${module.id}/${fileName}`;
    const contentType = mimeTypeFor(fileName);

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, fileBuffer, { contentType, upsert: true });
    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

    const { data: existing, error: existingError } = await supabase
      .from("module_attachments")
      .select("id")
      .eq("module_id", module.id)
      .eq("file_name", fileName)
      .maybeSingle();
    if (existingError) throw existingError;

    if (existing) {
      console.log(`Already linked: ${fileName}`);
      skipped += 1;
      continue;
    }

    const { error: insertError } = await supabase.from("module_attachments").insert({
      module_id: module.id,
      file_url: publicUrlData.publicUrl,
      file_name: fileName,
      file_type: contentType,
    });
    if (insertError) throw insertError;

    console.log(`Uploaded and linked: ${fileName}`);
    uploaded += 1;
  }

  console.log(
    `\nDone. ${uploaded} attachment(s) newly linked, ${skipped} already present, ${fileNames.length} total for ${module.title}.`,
  );
}

main().catch((error) => {
  console.error("Attachment seed failed:", error);
  process.exit(1);
});
