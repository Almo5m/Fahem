import Link from "next/link";
import type { Metadata } from "next";
import { ProgressBar } from "@/components/ui/progress-bar";
import { rankByKey } from "@/features/placement/ranks";
import { fetchAll, getDashboard, loadCatalog, loadUserWords } from "@/features/study/data";
import { cairoDate, shiftDate } from "@/features/plan/weekly-plan";
import { REMEDIAL_TRACK } from "@/lib/features";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "تقدمي" };

const BOX_LABELS = ["جديدة", "مرحلة 1", "مرحلة 2", "مرحلة 3", "مرحلة 4", "مرحلة 5"];
const RETAKE_AFTER_DAYS = 28;

export default async function ProgressPage() {
  const profile = await requireOnboarded();
  const db = await createUserClient();
  const now = new Date();
  const today = cairoDate(now);
  const since = shiftDate(today, -13);

  const [dashboard, userWords, catalog, attempts, placement] = await Promise.all([
    getDashboard(db, profile, now),
    loadUserWords(db, profile.id),
    loadCatalog(db, profile.grade),
    fetchAll<{ correct: boolean; day: string }>((from, to) => db.from("attempts").select("correct, day").eq("user_id", profile.id).gte("day", since).order("id").range(from, to)),
    db.from("placement_results").select("percent, rank_key, created_at").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(1),
  ]);

  const rank = rankByKey(placement.data?.[0]?.rank_key ?? profile.rank_key);
  const lastTest = placement.data?.[0]?.created_at ? new Date(placement.data[0].created_at).getTime() : 0;
  const canRetake = now.getTime() - lastTest >= RETAKE_AFTER_DAYS * 86_400_000;

  const correct = attempts.filter((a) => a.correct).length;
  const accuracy = attempts.length === 0 ? null : Math.round((correct / attempts.length) * 100);

  const boxes = [0, 0, 0, 0, 0, 0];
  for (const row of userWords) boxes[Math.min(5, Math.max(0, row.box))] += 1;
  const maxBox = Math.max(1, ...boxes);

  const byId = new Map(catalog.map((word) => [word.id, word]));
  const hardest = userWords
    .filter((row) => row.wrong_count > 0)
    .sort((a, b) => b.wrong_count - a.wrong_count)
    .slice(0, 5)
    .flatMap((row) => {
      const word = byId.get(row.word_id);
      return word ? [{ word, wrong: row.wrong_count }] : [];
    });

  return (
    <main className="space-y-6">
      <h1 className="text-3xl font-black">تقدمي</h1>

      <section className="grid grid-cols-3 gap-3 text-center" aria-label="ملخص">
        <div className="card p-3">
          <p className="text-3xl font-black">{dashboard.totalLearned}</p>
          <p className="text-xs font-bold text-[var(--ink-soft)]">كلمة اتعلمتها</p>
        </div>
        <div className="card p-3">
          <p className="text-3xl font-black text-[var(--good)]">{dashboard.mastered}</p>
          <p className="text-xs font-bold text-[var(--ink-soft)]">متقنة</p>
        </div>
        <div className="card p-3">
          <p className="text-3xl font-black">{accuracy === null ? "—" : `${accuracy}%`}</p>
          <p className="text-xs font-bold text-[var(--ink-soft)]">دقة آخر أسبوعين</p>
        </div>
      </section>

      <section className="card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black">الأسبوع ده</h2>
          <p className="text-sm font-bold text-[var(--ink-soft)]">
            {dashboard.weekLearned} / {dashboard.weeklyTarget}
          </p>
        </div>
        <ProgressBar value={dashboard.weekLearned} max={dashboard.weeklyTarget} label="الهدف الأسبوعي" />
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="font-black">كلماتك على مراحل المراجعة</h2>
        <ul className="space-y-2">
          {boxes.map((count, index) => (
            <li key={BOX_LABELS[index]} className="flex items-center gap-3 text-sm">
              <span className="w-16 shrink-0 font-bold text-[var(--ink-soft)]">{BOX_LABELS[index]}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--primary-soft)]">
                <span className="block h-full rounded-full bg-[var(--primary)]" style={{ width: `${(count / maxBox) * 100}%` }} />
              </span>
              <span className="w-8 text-end font-black">{count}</span>
            </li>
          ))}
        </ul>
      </section>

      {hardest.length > 0 ? (
        <section className="card space-y-3 p-4">
          <h2 className="font-black">كلمات محتاجة تركيز</h2>
          <ul className="divide-y divide-[var(--border)]">
            {hardest.map(({ word, wrong }) => (
              <li key={word.id} className="flex items-center justify-between gap-3 py-2">
                <span lang="en" className="ltr font-black">
                  {word.term}
                </span>
                <span className="text-sm text-[var(--ink-soft)]">{word.meaning_ar}</span>
                <span className="text-xs font-bold text-[var(--bad)]">{wrong} غلطات</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {REMEDIAL_TRACK ? (
      <section className="card space-y-2 p-4">
        <h2 className="font-black">مستواك</h2>
        {rank ? (
          <p>
            <span className="text-2xl font-black text-[var(--primary)]">{rank.label}</span>
            {placement.data?.[0] ? <span className="text-sm text-[var(--ink-soft)]"> — {placement.data[0].percent}% في آخر اختبار</span> : null}
          </p>
        ) : (
          <p className="text-[var(--ink-soft)]">لسه ماعملتش اختبار المستوى.</p>
        )}
        {canRetake ? (
          <Link href="/level-test" className="inline-flex min-h-11 items-center font-black text-[var(--primary)]">
            اعمل الاختبار تاني
          </Link>
        ) : (
          <p className="text-sm text-[var(--ink-soft)]">تقدر تعيد الاختبار كل 4 أسابيع.</p>
        )}
      </section>
      ) : null}
    </main>
  );
}
