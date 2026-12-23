import Link from "next/link";
import type { Metadata } from "next";
import { gradeLabel } from "@/features/curriculum/curriculum";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "الترتيب" };

interface Row {
  place: number;
  display_name: string;
  points: number;
  mastered: number;
  is_me: boolean;
}

const TOP = 50;

export default async function RankingPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const profile = await requireOnboarded();
  const { period: requested } = await searchParams;
  const period = requested === "all" ? "all" : "week";
  const db = await createUserClient();
  const { data, error } = await db.rpc("leaderboard", { p_period: period });
  const rows = ((data ?? []) as Row[]).map((row) => ({ ...row, place: Number(row.place), points: Number(row.points), mastered: Number(row.mastered) }));
  const visible = rows.filter((row) => row.place <= TOP || row.is_me);

  return (
    <main className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-3xl font-black">الترتيب</h1>
        <p className="text-sm font-semibold text-[var(--ink-soft)]">{gradeLabel(profile.grade)}</p>
      </header>
      <nav aria-label="الفترة" className="grid grid-cols-2 gap-2 rounded-full bg-[var(--primary-soft)] p-1">
        {[
          { key: "week", label: "الأسبوع ده" },
          { key: "all", label: "طول الوقت" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={`/ranking?period=${tab.key}`}
            aria-current={period === tab.key ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-full text-sm font-black ${period === tab.key ? "bg-[var(--primary)] text-[var(--primary-ink)]" : "text-[var(--ink-soft)]"}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {period === "week" ? <p className="text-xs font-semibold text-[var(--ink-soft)]">الترتيب بيبدأ من جديد كل سبت.</p> : null}

      {error ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-bold text-[var(--bad)]">
          معرفناش نحمّل الترتيب. جرّب تاني بعد شوية.
        </p>
      ) : visible.length === 0 ? (
        <p className="card p-6 text-center font-bold text-[var(--ink-soft)]">لسه مفيش حد على اللوحة. خلّص جلسة وكن أول واحد.</p>
      ) : (
        <ol className="space-y-2">
          {visible.map((row) => (
            <li
              key={`${row.place}-${row.display_name}`}
              className={`flex items-center gap-3 rounded-2xl p-3 ${row.is_me ? "border-2 border-[var(--primary)] bg-[var(--primary-soft)]" : "card-flat"}`}
            >
              <span className={`grid size-9 shrink-0 place-items-center rounded-full font-black ${row.place <= 3 ? "bg-[var(--warn-soft)] text-[var(--warn)]" : "text-[var(--ink-soft)]"}`}>{row.place}</span>
              <span className="min-w-0 flex-1 truncate font-bold">
                {row.display_name}
                {row.is_me ? " (أنت)" : ""}
              </span>
              <span className="text-end">
                <span className="block font-black">{row.points}</span>
                <span className="block text-[11px] text-[var(--ink-soft)]">{row.mastered} متقنة</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
