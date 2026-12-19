-- Deletes every word and unit. Student progress on those words (learned words, attempts) is deleted with them
-- because it points at the words. Points and placement results are kept.
-- Run it in the Supabase SQL Editor only when you want to start the content again from zero.
delete from public.words;
delete from public.units;
