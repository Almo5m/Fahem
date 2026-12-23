# Problems and trade-offs

| # | Issue | Status / decision |
|---|-------|-------------------|
| 1 | Supabase API returns max 1000 rows per request | `fetchAll` pagination helper everywhere lists can grow |
| 2 | Students can read published words (RLS), so a dump is possible | Accepted. Mitigated by daily points cap (600) and one award per exercise per day |
| 3 | PostgREST upsert can't target a partial unique index | `point_events.ref` is NOT NULL with a plain unique index |
| 4 | Listening prompt exposes the term to the browser (needed to speak it) | Accepted |
| 5 | Typo tolerance (1 typo for words of 6+ letters) can forgive a wrong word | Accepted, reviewed per feedback |
| 6 | Speech recognition is limited on iOS | Pronunciation is optional |
| 7 | Vercel free is non-commercial; Supabase free pauses when idle; Gemini free has limits | Move to paid tiers when revenue starts |
| 8 | 400 words/week is about 57/day, heavy | Warning shown above 150/week |
| 9 | `next lint` removed in Next 16 | `lint` script runs `tsc --noEmit` |
| 10 | `pgcrypto` unavailable in pglite tests | Uses built-in `gen_random_uuid()` |

## Open defaults (change if you want)
Font Cairo, Western digits, parent report free, Bo uses scripted lines in the free plan, phone login deferred.
| 11 | Rate limiting is in memory per server instance (best-effort) | Supabase limits auth too. Move to a shared store if abuse appears |
