import { ChartIcon, CheckIcon, FlameIcon, StarIcon, TargetIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Ring } from "@/components/ui/ring";
import { StatTile } from "@/components/ui/stat-tile";
import { shortDayName } from "@/lib/format";

const BOX_LABELS = ["جديدة", "مرحلة 1", "مرحلة 2", "مرحلة 3", "مرحلة 4", "متقنة"];

interface ProgressViewProps {
  totalLearned: number;
  mastered: number;
  streak: number;
  weekLearned: number;
  weeklyTarget: number;
  perDay: { day: string; total: number; correct: number }[];
  boxes: number[];
  hardest: { id: string; term: string; meaning: string; wrong: number }[];
}

export function ProgressView({ totalLearned, mastered, streak, weekLearned, weeklyTarget, perDay, boxes, hardest }: ProgressViewProps) {
  const answers = perDay.reduce((sum, day) => sum + day.total, 0);
  const correct = perDay.reduce((sum, day) => sum + day.correct, 0);
  const accuracy = answers === 0 ? null : Math.round((correct / answers) * 100);
  const maxDay = Math.max(1, ...perDay.map((day) => day.total));
  const maxBox = Math.max(1, ...boxes);

  return (
    <div>
      <PageHeader title="تقدمي" subtitle="آخر أسبوعين" />

      {totalLearned === 0 ? (
        <EmptyState icon={<ChartIcon size={28} />} title="لسه ما بدأتش" text="خلّص أول جلسة وهتلاقي تقدمك هنا: كلماتك، دقتك، وأكتر كلمات محتاجة تركيز." />
      ) : (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon={<CheckIcon size={22} />} tone="primary" label="كلمات اتعلمتها" value={totalLearned} />
            <StatTile icon={<StarIcon size={22} />} tone="good" label="كلمات متقنة" value={mastered} />
            <StatTile icon={<TargetIcon size={22} />} tone="neutral" label="دقة الإجابات" value={accuracy === null ? "—" : `${accuracy}%`} hint={`${answers} إجابة`} />
            <StatTile icon={<FlameIcon size={22} />} tone="warn" label="أيام متتالية" value={streak} />
          </dl>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-4 md:p-5" aria-labelledby="activity-title">
              <SectionTitle aside="إجابات كل يوم">
                <span id="activity-title">نشاطك</span>
              </SectionTitle>
              <ol className="flex h-40 items-end gap-1.5" aria-label="عدد الإجابات في كل يوم">
                {perDay.map((day) => {
                  const height = day.total === 0 ? 4 : Math.max(10, Math.round((day.total / maxDay) * 100));
                  const wrong = day.total - day.correct;
                  return (
                    <li key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <div className="flex w-full max-w-7 flex-col justify-end overflow-hidden rounded-md" style={{ height: `${height}%` }} title={`${day.total} إجابة`}>
                        {day.total === 0 ? (
                          <span className="h-full w-full bg-[var(--border)]" />
                        ) : (
                          <>
                            {wrong > 0 ? <span className="w-full bg-[var(--bad)]/70" style={{ flex: wrong }} /> : null}
                            <span className="w-full bg-[var(--good)]" style={{ flex: day.correct }} />
                          </>
                        )}
                      </div>
                      <span className="text-[0.65rem] font-bold text-[var(--ink-soft)]">{shortDayName(day.day)}</span>
                      <span className="sr-only">
                        {day.total} إجابة، {day.correct} صح
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 flex items-center gap-4 text-xs font-bold text-[var(--ink-soft)]">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-[var(--good)]" /> صح
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-[var(--bad)]/70" /> غلط
                </span>
              </p>
            </section>

            <section className="card p-4 md:p-5" aria-labelledby="week-goal-title">
              <SectionTitle>
                <span id="week-goal-title">هدف الأسبوع</span>
              </SectionTitle>
              <div className="flex items-center gap-5">
                <Ring value={weekLearned} max={weeklyTarget} size={112} stroke={12} label="هدف الأسبوع">
                  <span className="text-2xl font-black">{weeklyTarget > 0 ? Math.min(100, Math.round((weekLearned / weeklyTarget) * 100)) : 0}%</span>
                </Ring>
                <div>
                  <p className="text-3xl font-black">
                    {weekLearned}
                    <span className="text-base font-bold text-[var(--ink-soft)]"> / {weeklyTarget}</span>
                  </p>
                  <p className="text-sm text-[var(--ink-soft)]">كلمة جديدة الأسبوع ده</p>
                </div>
              </div>
            </section>

            <section className="card p-4 md:p-5" aria-labelledby="boxes-title">
              <SectionTitle aside="كلمات في كل مرحلة">
                <span id="boxes-title">مراحل المراجعة</span>
              </SectionTitle>
              <ul className="space-y-2.5">
                {boxes.map((count, index) => (
                  <li key={BOX_LABELS[index]} className="flex items-center gap-3 text-sm">
                    <span className="w-14 shrink-0 font-bold text-[var(--ink-soft)]">{BOX_LABELS[index]}</span>
                    <span className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--primary-soft)]">
                      <span className={`block h-full rounded-full ${index === 5 ? "bg-[var(--good)]" : "bg-[var(--primary)]"}`} style={{ width: `${(count / maxBox) * 100}%` }} />
                    </span>
                    <span className="w-8 text-end font-black tabular-nums">{count}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card p-4 md:p-5" aria-labelledby="hard-title">
              <SectionTitle>
                <span id="hard-title">محتاجة تركيز</span>
              </SectionTitle>
              {hardest.length === 0 ? (
                <p className="rounded-xl bg-[var(--surface-sunken)] px-4 py-3 text-sm font-semibold text-[var(--ink-soft)]">مفيش كلمات بتغلط فيها لحد دلوقتي. كمّل.</p>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {hardest.map((word) => (
                    <li key={word.id} className="flex items-center gap-3 py-2.5">
                      <span lang="en" className="ltr min-w-24 font-black">
                        {word.term}
                      </span>
                      <span className="flex-1 truncate text-sm text-[var(--ink-soft)]">{word.meaning}</span>
                      <span className="rounded-full bg-[var(--bad-soft)] px-2.5 py-0.5 text-xs font-black text-[var(--bad)]">{word.wrong}×</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
