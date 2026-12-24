import type { Metadata } from "next";
import { gradeLabel, orderUnits } from "@/features/curriculum/curriculum";
import { loadCurriculum, loadUserWords } from "@/features/study/data";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { CurriculumView } from "./curriculum-view";

export const metadata: Metadata = { title: "المنهج" };

export default async function CurriculumPage() {
  const profile = await requireOnboarded();
  const db = await createUserClient();
  const [curriculum, userWords] = await Promise.all([loadCurriculum(db, profile.grade), loadUserWords(db, profile.id)]);
  const learned = new Set(userWords.map((row) => row.word_id));

  const totals = new Map<string, { total: number; done: number }>();
  for (const word of curriculum.words) {
    const entry = totals.get(word.unit_id) ?? { total: 0, done: 0 };
    entry.total += 1;
    if (learned.has(word.id)) entry.done += 1;
    totals.set(word.unit_id, entry);
  }

  // A unit with no published words yet is shown as "coming soon" so the book never looks empty.
  const units = orderUnits(curriculum.units).map((unit) => ({
    id: unit.id,
    term: unit.term,
    title: unit.title_ar,
    total: totals.get(unit.id)?.total ?? 0,
    done: totals.get(unit.id)?.done ?? 0,
    current: profile.current_unit === unit.id,
  }));

  return <CurriculumView grade={gradeLabel(profile.grade)} units={units} />;
}
