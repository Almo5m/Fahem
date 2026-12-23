import type { Metadata } from "next";
import { GRADES, orderUnits, TERM_LABEL, type Term } from "@/features/curriculum/curriculum";
import { loadCurriculum, loadUserWords } from "@/features/study/data";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";
import { UnitCard } from "./unit-card";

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
  const units = orderUnits(curriculum.units);
  const grade = GRADES.find((item) => item.value === profile.grade);

  return (
    <main className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-black">المنهج</h1>
        <p className="text-[var(--ink-soft)]">{grade?.label}</p>
      </header>

      {units.length === 0 ? (
        <p className="card p-6 text-center font-bold text-[var(--ink-soft)]">كلمات المنهج لسه بتتجهز لصفك. هتظهر هنا أول ما تتنشر.</p>
      ) : (
        ([1, 2] as Term[]).map((term) => {
          const inTerm = units.filter((unit) => unit.term === term);
          if (inTerm.length === 0) return null;
          return (
            <section key={term} className="space-y-3">
              <h2 className="text-lg font-black text-[var(--primary)]">{TERM_LABEL[term]}</h2>
              <ul className="space-y-3">
                {inTerm.map((unit) => {
                  const entry = totals.get(unit.id) ?? { total: 0, done: 0 };
                  return (
                    <li key={unit.id}>
                      <UnitCard id={unit.id} title={unit.title_ar} total={entry.total} done={entry.done} current={profile.current_unit === unit.id} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </main>
  );
}
