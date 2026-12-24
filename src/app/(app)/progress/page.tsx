import type { Metadata } from "next";
import { fetchAll, getDashboard, loadCatalog, loadUserWords } from "@/features/study/data";
import { cairoDate, shiftDate } from "@/features/plan/weekly-plan";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { ProgressView } from "./progress-view";

export const metadata: Metadata = { title: "تقدمي" };

const DAYS_SHOWN = 14;

export default async function ProgressPage() {
  const profile = await requireOnboarded();
  const db = await createUserClient();
  const now = new Date();
  const today = cairoDate(now);
  const since = shiftDate(today, -(DAYS_SHOWN - 1));

  const [dashboard, userWords, catalog, attempts] = await Promise.all([
    getDashboard(db, profile, now),
    loadUserWords(db, profile.id),
    loadCatalog(db, profile.grade),
    fetchAll<{ correct: boolean; day: string }>((from, to) => db.from("attempts").select("correct, day").eq("user_id", profile.id).gte("day", since).order("id").range(from, to)),
  ]);

  const perDay = Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const day = shiftDate(since, index);
    const rows = attempts.filter((attempt) => attempt.day === day);
    return { day, total: rows.length, correct: rows.filter((row) => row.correct).length };
  });

  const boxes = [0, 0, 0, 0, 0, 0];
  for (const row of userWords) boxes[Math.min(5, Math.max(0, row.box))] += 1;

  const byId = new Map(catalog.map((word) => [word.id, word]));
  const hardest = userWords
    .filter((row) => row.wrong_count > 0)
    .sort((a, b) => b.wrong_count - a.wrong_count)
    .slice(0, 6)
    .flatMap((row) => {
      const word = byId.get(row.word_id);
      return word ? [{ id: word.id, term: word.term, meaning: word.meaning_ar, wrong: row.wrong_count }] : [];
    });

  return (
    <ProgressView
      totalLearned={dashboard.totalLearned}
      mastered={dashboard.mastered}
      streak={dashboard.streak}
      weekLearned={dashboard.weekLearned}
      weeklyTarget={dashboard.weeklyTarget}
      perDay={perDay}
      boxes={boxes}
      hardest={hardest}
    />
  );
}
