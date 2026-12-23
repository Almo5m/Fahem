import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCurriculum, loadUserWords } from "@/features/study/data";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "وحدة" };

export default async function UnitPage({ params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params;
  const profile = await requireOnboarded();
  const db = await createUserClient();
  const [curriculum, userWords] = await Promise.all([loadCurriculum(db, profile.grade), loadUserWords(db, profile.id)]);
  const unit = curriculum.units.find((item) => item.id === unitId);
  if (!unit) notFound();

  const learned = new Set(userWords.map((row) => row.word_id));
  const words = curriculum.words.filter((word) => word.unit_id === unit.id).sort((a, b) => a.lessonSort - b.lessonSort || a.wordSort - b.wordSort || a.term.localeCompare(b.term));
  const lessons = curriculum.lessons.filter((lesson) => lesson.unit_id === unit.id).sort((a, b) => a.sort - b.sort);

  // Words that belong to no lesson are listed first, under the unit itself.
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const groups = [
    { id: "", title: "", words: words.filter((word) => !word.lessonId || !lessonIds.has(word.lessonId)) },
    ...lessons.map((lesson) => ({ id: lesson.id, title: lesson.title_ar, words: words.filter((word) => word.lessonId === lesson.id) })),
  ].filter((group) => group.words.length > 0);

  return (
    <main className="space-y-5">
      <Link href="/curriculum" className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--primary)]">
        المنهج
      </Link>
      <h1 className="text-3xl font-black">{unit.title_ar}</h1>
      {groups.length === 0 ? <p className="card p-6 text-center font-bold text-[var(--ink-soft)]">كلمات الوحدة دي لسه مانزلتش.</p> : null}
      {groups.map((group) => (
        <section key={group.id || "unit"} className="card space-y-2 p-4">
          {group.title ? <h2 className="font-black text-[var(--primary)]">{group.title}</h2> : null}
          <ul className="divide-y divide-[var(--border)]">
            {group.words.map((word) => (
              <li key={word.id} className="flex items-center justify-between gap-3 py-2">
                <span lang="en" className="ltr font-black">
                  {word.term}
                </span>
                <span className="flex-1 text-sm text-[var(--ink-soft)]">{learned.has(word.id) ? word.meaning_ar : "؟"}</span>
                {learned.has(word.id) ? <span className="text-xs font-black text-[var(--good)]">اتعلمت</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
