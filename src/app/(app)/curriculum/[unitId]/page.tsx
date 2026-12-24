import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BackIcon, CheckIcon } from "@/components/ui/icons";
import { Ring } from "@/components/ui/ring";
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

  const done = words.filter((word) => learned.has(word.id)).length;

  return (
    <div className="space-y-5">
      <Link href="/curriculum" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--primary)]">
        <BackIcon size={16} />
        المنهج
      </Link>
      <header className="card flex items-center gap-5 p-4 md:p-5">
        <Ring value={done} max={words.length} size={80} tone="primary" label="تقدمك في الوحدة">
          <span className="text-base font-black">{words.length > 0 ? Math.round((done / words.length) * 100) : 0}%</span>
        </Ring>
        <div className="min-w-0">
          <p className="eyebrow">{unit.term === 1 ? "الترم الأول" : "الترم التاني"}</p>
          <h1 className="text-2xl font-black leading-tight md:text-3xl">{unit.title_ar}</h1>
          <p className="text-sm text-[var(--ink-soft)]">
            {done} من {words.length} كلمة
          </p>
        </div>
      </header>
      {groups.length === 0 ? <p className="card p-6 text-center font-bold text-[var(--ink-soft)]">كلمات الوحدة دي لسه مانزلتش.</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((group) => (
          <section key={group.id || "unit"} className="card space-y-2 p-4">
            {group.title ? <h2 className="font-black text-[var(--primary)]">{group.title}</h2> : null}
            <ul className="divide-y divide-[var(--border)]">
              {group.words.map((word) => (
                <li key={word.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span lang="en" className="ltr font-black">
                    {word.term}
                  </span>
                  <span className="flex-1 text-sm text-[var(--ink-soft)]">{learned.has(word.id) ? word.meaning_ar : "؟"}</span>
                  {learned.has(word.id) ? (
                    <span className="grid size-6 place-items-center rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                      <CheckIcon size={14} />
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
