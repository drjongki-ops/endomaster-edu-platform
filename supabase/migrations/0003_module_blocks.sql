-- Migration: sections jsonb column on modules (PROPOSED — not required yet)
-- Run this in the Supabase SQL editor after the previous migrations,
-- whenever module content actually needs to move off mock data.
--
-- Stores an ordered ModuleSection[] (see src/types/content-blocks.ts) — each
-- section has a title and an ordered ContentBlock[] (richtext / video /
-- slides / orifice / applink). The app does not read or write this column
-- yet — the module page currently previews ModuleOutline using mock data
-- for a single module (src/lib/mock-content-blocks.ts). A future phase
-- wires up real reads (and, later, an authoring UI) against this column.

alter table public.modules
  add column if not exists sections jsonb not null default '[]'::jsonb;
