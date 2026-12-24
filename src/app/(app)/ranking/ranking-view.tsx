import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { TrophyIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export interface RankRow {
  place: number;
  display_name: string;
  points: number;
  mastered: number;
  is_me: boolean;
}

const MEDAL = ["bg-[#f5c542] text-[#4a3500]", "bg-[#c5ccd8] text-[#2a3140]", "bg-[#d99a63] text-[#3d2208]"];

function Podium({ rows }: { rows: RankRow[] }) {
  // Second place on the right of first in RTL reading order: 2, 1, 3 left to right becomes 3, 1, 2 visually mirrored.
  const order = [rows[1], rows[0], rows[2]].filter(Boolean);
  const heights: Record<number, string> = { 1: "h-28", 2: "h-20", 3: "h-16" };
  return (
    <ol className="mb-6 grid grid-cols-3 items-end gap-3" aria-label="أعلى ثلاثة">
      {order.map((row) => (
        <li key={row.place} className="flex flex-col items-center gap-2 text-center">
          <Avatar name={row.display_name} size={row.place === 1 ? 56 : 46} />
          <p className={`max-w-full truncate text-sm font-black ${row.is_me ? "text-[var(--primary)]" : ""}`}>{row.display_name}</p>
          <div className={`flex w-full flex-col items-center justify-start rounded-t-2xl pt-2 ${heights[row.place]} ${MEDAL[row.place - 1]}`}>
            <span className="text-2xl font-black leading-none">{row.place}</span>
            <span className="text-xs font-black opacity-80">{row.points} نقطة</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function RankingView({ grade, period, rows, failed }: { grade: string; period: "week" | "all"; rows: RankRow[]; failed: boolean }) {
  const me = rows.find((row) => row.is_me);
  const top = rows.filter((row) => row.place <= 3);
  const rest = rows.filter((row) => row.place > 3);

  return (
    <div>
      <PageHeader title="الترتيب" subtitle={grade} />

      <nav aria-label="الفترة" className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-sunken)] p-1 md:max-w-sm">
        {(
          [
            ["week", "الأسبوع ده"],
            ["all", "طول الوقت"],
          ] as const
        ).map(([key, label]) => (
          <Link
            key={key}
            href={`/ranking?period=${key}`}
            aria-current={period === key ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-full text-sm font-black transition ${period === key ? "bg-[var(--primary)] text-[var(--primary-ink)]" : "text-[var(--ink-soft)]"}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {failed ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-bold text-[var(--bad)]">
          معرفناش نحمّل الترتيب. جرّب تاني بعد شوية.
        </p>
      ) : rows.length === 0 ? (
        <EmptyState icon={<TrophyIcon size={28} />} title="اللوحة فاضية لسه" text="خلّص جلسة وكن أول واحد على لوحة صفك." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            {top.length >= 3 ? <Podium rows={top} /> : null}
            <ol className="space-y-2">
              {(top.length >= 3 ? rest : rows).map((row) => (
                <li key={`${row.place}-${row.display_name}`} className={`flex items-center gap-3 rounded-2xl p-3 ${row.is_me ? "border-2 border-[var(--primary)] bg-[var(--primary-soft)]" : "card"}`}>
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-black ${row.place <= 3 ? MEDAL[row.place - 1] : "bg-[var(--surface-sunken)] text-[var(--ink-soft)]"}`}>{row.place}</span>
                  <Avatar name={row.display_name} size={38} />
                  <span className="min-w-0 flex-1 truncate font-bold">
                    {row.display_name}
                    {row.is_me ? " (أنت)" : ""}
                  </span>
                  <span className="text-end">
                    <span className="block font-black tabular-nums">{row.points}</span>
                    <span className="block text-[11px] text-[var(--ink-soft)]">{row.mastered} متقنة</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="space-y-3">
            {me ? (
              <div className="card p-4">
                <p className="eyebrow">ترتيبك</p>
                <p className="text-4xl font-black text-[var(--primary)]">#{me.place}</p>
                <p className="text-sm text-[var(--ink-soft)]">
                  {me.points} نقطة · {me.mastered} كلمة متقنة
                </p>
              </div>
            ) : (
              <div className="card p-4">
                <p className="font-black">لسه ما دخلتش اللوحة</p>
                <p className="text-sm text-[var(--ink-soft)]">كل إجابة صح من أول مرة بتكسبك نقط.</p>
              </div>
            )}
            <p className="px-1 text-xs leading-relaxed text-[var(--ink-soft)]">النقط بتتحسب على أول محاولة بس. الترتيب لصفك لوحده، واسمك هو اللي بيظهر.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
