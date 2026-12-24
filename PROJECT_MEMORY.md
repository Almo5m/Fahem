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

## 2026-12-20
- Added forgot/reset password, full word editing + delete word/unit in admin, import option to update existing words.

## 2026-12-21
- Added in-memory rate limiting (answers, sign-in, reset), admin student detail page.

## 2026-12-21 (curriculum track)
- Decision: the school curriculum is the core. Structure grade > term > unit > lesson. Student picks grade at signup, studies unit by unit and chooses where to start. Leaderboard per grade. Weekly words plan is now an optional goal.
- Placement test and the A1-B1 words moved to a hidden "remedial" track (`REMEDIAL_TRACK` flag in src/lib/features.ts). Code kept for later.
- DB: units.track/grade/term, lessons, words.lesson_id/sort, profiles.grade/current_unit, words RLS by grade, leaderboard per grade (migration 003).
- Import JSON now carries grade, term, lessons and a lesson per word. See docs/ai-import-prompt.md.

## 2026-12-24 — تحديث الواجهة
- تصميم الواجهة اتعاد: قائمة جانبية على الشاشات الكبيرة وشريط سفلي على الموبايل، كروت بخلفية مصمتة.
- شاشات اليوم والمنهج والتقدم والترتيب والمزيد اتفصلت لصفحة + ملف عرض (view) عشان أسهل في التعديل.
- مكونات جديدة: Ring, StatTile, PageHeader, EmptyState, Avatar, auth-layout, flow-frame.
- اتراجعت بصريًا على 390 و820 و1280 فاتح وداكن، واتصلح زحمة شريط الأسبوع على الموبايل.
