# Project memory: Fahem

## 2026-12-14
- Interview finished and decisions approved. Name Fahem, companion Bo.

## 2026-12-19
- Built from scratch: schema + RLS + seed (2323 draft words, 93 units), SRS, weekly plan, answer checking, placement, points, daily session, onboarding (start, level test, plan), progress, ranking, more, admin (import, review/publish, students + weekly report), PWA, privacy/terms.
- Tests: 101 passing. `next build` passes.
- Not done: Fawaterk payments, AI chat with Bo, free-learning mode, visual QA on real device.

## 2026-12-19 (night)
- Local test on Supabase worked after fixing the service role key. Added explicit service_role grants to schema.
- Old words moved out of the free content (they will become paid reinforcement). Added `supabase/wipe-words.sql`, `scripts/export-for-ai.mjs`, `docs/ai-import-prompt.md`.
- Words now support memory_hook, synonyms, extra_examples (migration `supabase/migrations/002-word-enrichment.sql`).
- Admin: bulk publish by level.
