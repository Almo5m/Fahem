import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { rankByKey } from "@/features/placement/ranks";
import { cairoDate, shiftDate } from "@/features/plan/weekly-plan";
import { fetchAll } from "@/features/study/data";
import { adminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "تفاصيل طالب" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = adminClient();
  const { data: profile } = await db.from("profiles").select("id, display_name, weekly_target, rank_key, created_at").eq("id", id).eq("role", "student").maybeSingle();
  if (!profile) notFound();

  const since = shiftDate(cairoDate(new Date()), -13);
  const [days, words, catalog, placements] = await Promise.all([
    db.from("study_days").select("day, new_words, reviews").eq("user_id", id).gte("day", since).order("day", { ascending: false }),
    fetchAll<{ word_id: string; box: number; wrong_count: number; mastered: boolean }>((from, to) => db.from("user_words").select("word_id, box, wrong_count, mastered").eq("user_id", id).order("word_id").range(from, to)),
    fetchAll<{ id: string; term: string; meaning_ar: string }>((from, to) => db.from("words").select("id, term, meaning_ar").order("id").range(from, to)),
    db.from("placement_results").select("percent, rank_key, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(5),
  ]);

  const byId = new Map(catalog.map((word) => [word.id, word]));
  const hardest = words
    .filter((row) => row.wrong_count > 0)
    .sort((a, b) => b.wrong_count - a.wrong_count)
    .slice(0, 10)
    .flatMap((row) => {
      const word = byId.get(row.word_id);
      return word ? [{ ...word, wrong: row.wrong_count }] : [];
    });

  return (
    <main className="space-y-5">
      <Link href="/admin/students" className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--primary)]">
        كل الطلاب
      </Link>
      <header className="card space-y-1 p-4">
        <h2 className="text-2xl font-black">{profile.display_name}</h2>
        <p className="text-sm text-[var(--ink-soft)]">
          المستوى: {rankByKey(profile.rank_key)?.label ?? "لسه"} · الهدف: {profile.weekly_target} كلمة/أسبوع · اتعلم {words.length} كلمة · متقن {words.filter((row) => row.mastered).length}
        </p>
      </header>

      <section className="card space-y-2 p-4">
        <h3 className="font-black">آخر 14 يوم</h3>
        {(days.data ?? []).length === 0 ? (
          <p className="text-sm text-[var(--ink-soft)]">مذاكرش في آخر أسبوعين.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)] text-sm">
            {(days.data ?? []).map((day) => (
              <li key={day.day} className="flex justify-between py-2">
                <span dir="ltr">{day.day}</span>
                <span>
                  {day.new_words} جديدة · {day.reviews} مراجعة
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-2 p-4">
        <h3 className="font-black">أكتر كلمات بيغلط فيها</h3>
        {hardest.length === 0 ? (
          <p className="text-sm text-[var(--ink-soft)]">مفيش لسه.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {hardest.map((word) => (
              <li key={word.id} className="flex items-center justify-between gap-3 py-2">
                <span lang="en" className="ltr font-black">{word.term}</span>
                <span className="flex-1 text-sm text-[var(--ink-soft)]">{word.meaning_ar}</span>
                <span className="text-xs font-bold text-[var(--bad)]">{word.wrong}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-2 p-4">
        <h3 className="font-black">اختبارات المستوى</h3>
        {(placements.data ?? []).map((result) => (
          <p key={result.created_at} className="text-sm">
            {new Date(result.created_at).toLocaleDateString("en-GB", { timeZone: "Africa/Cairo" })} · {result.percent}% · {rankByKey(result.rank_key)?.label}
          </p>
        ))}
      </section>
    </main>
  );
}
