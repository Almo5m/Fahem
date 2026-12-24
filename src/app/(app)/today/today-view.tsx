import Link from "next/link";
import { BoSays } from "@/components/bo/bo-says";
import { ArrowIcon, BookIcon, FlameIcon, StarIcon, TrophyIcon } from "@/components/ui/icons";
import { Ring } from "@/components/ui/ring";
import { SectionTitle } from "@/components/ui/page-header";
import { StatTile } from "@/components/ui/stat-tile";
import type { Dashboard, WeekDay } from "@/features/study/data";
import { estimateMinutes, formatLongDate, greetingFor, shortDayName } from "@/lib/format";

const STATE_LABEL: Record<WeekDay["state"], string> = { done: "خلّصت", today: "النهارده", missed: "فاتك", rest: "راحة", upcoming: "جاي" };

function dayCell(state: WeekDay["state"]): string {
  switch (state) {
    case "done":
      return "bg-[var(--good-soft)] text-[var(--good)]";
    case "today":
      return "bg-[var(--primary)] text-[var(--primary-ink)]";
    case "missed":
      return "bg-[var(--warn-soft)] text-[var(--warn)]";
    case "rest":
      return "border border-dashed border-[var(--border)] text-[var(--ink-soft)]";
    default:
      return "bg-[var(--surface-sunken)] text-[var(--ink-soft)]";
  }
}

interface TodayViewProps {
  name: string;
  now: Date;
  showBo: boolean;
  dashboard: Dashboard;
  line: { text: string; mood: "neutral" | "happy" | "sad" | "thinking" };
}

export function TodayView({ name, now, showBo, dashboard, line }: TodayViewProps) {
  const newToday = Math.min(dashboard.remainingNew, dashboard.availableNew);
  const nothingLeft = dashboard.dueCount === 0 && newToday === 0;
  const isRestDay = dashboard.quota === 0;
  const buttonLabel = nothingLeft ? "خلّصت اللي عليك" : dashboard.studiedToday ? "كمّل الجلسة" : "ابدأ الجلسة";

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black leading-tight md:text-3xl">
            {greetingFor(now)}، {name.split(/\s+/)[0]}
          </h1>
          <p className="text-sm text-[var(--ink-soft)] md:text-base">{formatLongDate(now)}</p>
        </div>
        <div
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-black ${
            dashboard.streak > 0 ? "bg-[var(--warn-soft)] text-[var(--warn)]" : "bg-[var(--surface-sunken)] text-[var(--ink-soft)]"
          }`}
          aria-label={`${dashboard.streak} أيام متتالية`}
        >
          <FlameIcon size={20} />
          <span>{dashboard.streak}</span>
          <span className="hidden sm:inline">أيام متتالية</span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section aria-labelledby="session-title" className="overflow-hidden rounded-[1.25rem] bg-[var(--primary)] p-5 text-[var(--primary-ink)] shadow-[var(--shadow)] md:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold opacity-80">جلسة النهارده</p>
                <h2 id="session-title" className="mt-1 text-3xl font-black leading-tight md:text-4xl">
                  {nothingLeft ? "خلّصت اللي عليك" : `${dashboard.dueCount + newToday} كلمة`}
                </h2>
              </div>
              {!nothingLeft ? <p className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold">حوالي {estimateMinutes(dashboard.dueCount, newToday)} دقيقة</p> : null}
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/12 px-4 py-3">
                <dt className="text-xs font-bold opacity-80">مراجعة</dt>
                <dd className="text-3xl font-black">{dashboard.dueCount}</dd>
              </div>
              <div className="rounded-xl bg-white/12 px-4 py-3">
                <dt className="text-xs font-bold opacity-80">كلمات جديدة</dt>
                <dd className="text-3xl font-black">{newToday}</dd>
              </div>
            </dl>

            {isRestDay && dashboard.dueCount > 0 ? <p className="mt-4 text-sm opacity-85">النهارده يوم راحة من الكلمات الجديدة، والمراجعة اختيارية.</p> : null}

            {nothingLeft ? null : (
              <Link
                href="/session"
                className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--primary-ink)] px-6 text-base font-black text-[var(--ink)] transition hover:brightness-95 md:inline-flex md:min-w-56"
              >
                {buttonLabel}
                <ArrowIcon size={18} />
              </Link>
            )}
          </section>

          {showBo ? <BoSays text={line.text} mood={line.mood} /> : <p className="card px-4 py-3 text-sm font-semibold">{line.text}</p>}

          <section aria-labelledby="week-title" className="card p-4 md:p-5">
            <SectionTitle
              aside={
                <>
                  <span className="font-black text-[var(--ink)]">{dashboard.weekLearned}</span> من {dashboard.weeklyTarget} كلمة
                </>
              }
            >
              <span id="week-title">أسبوعك</span>
            </SectionTitle>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
              <Ring value={dashboard.weekLearned} max={dashboard.weeklyTarget} size={88} label="تقدم الأسبوع">
                <span className="text-lg font-black">{dashboard.weeklyTarget > 0 ? Math.min(100, Math.round((dashboard.weekLearned / dashboard.weeklyTarget) * 100)) : 0}%</span>
              </Ring>
              <ol className="grid w-full flex-1 grid-cols-7 gap-1.5">
                {dashboard.weekDays.map((day) => (
                  <li key={day.date} className={`flex min-h-16 min-w-0 flex-col items-center justify-center rounded-xl px-0.5 text-center ${dayCell(day.state)}`}>
                    <span className="text-[0.7rem] font-bold md:text-xs">{shortDayName(day.date)}</span>
                    <span className="text-lg font-black leading-none">{day.state === "rest" ? "—" : day.learned}</span>
                    <span className="sr-only">{STATE_LABEL[day.state]}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="unit-title" className="card space-y-4 p-4 md:p-5">
            <SectionTitle>
              <span id="unit-title">وصلت في</span>
            </SectionTitle>
            {dashboard.nextUnit ? (
              <>
                <div className="flex items-center gap-4">
                  <Ring value={dashboard.nextUnit.done} max={dashboard.nextUnit.total} size={72} stroke={8} tone="primary" label="تقدم الوحدة">
                    <BookIcon size={22} />
                  </Ring>
                  <div className="min-w-0">
                    <p className="text-lg leading-snug font-black">{dashboard.nextUnit.title_ar}</p>
                    <p className="text-sm text-[var(--ink-soft)]">
                      {dashboard.nextUnit.done} من {dashboard.nextUnit.total} كلمة
                    </p>
                  </div>
                </div>
                <Link href="/curriculum" className="flex min-h-11 items-center justify-center rounded-full bg-[var(--primary-soft)] px-4 text-sm font-black text-[var(--primary)]">
                  شوف المنهج
                </Link>
              </>
            ) : (
              <p className="rounded-xl bg-[var(--surface-sunken)] px-4 py-3 text-sm font-semibold text-[var(--ink-soft)]">لسه مفيش كلمات منشورة لصفك. هتظهر هنا أول ما تنزل.</p>
            )}
          </section>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <StatTile icon={<StarIcon size={22} />} tone="good" label="كلمات متقنة" value={dashboard.mastered} hint={`من ${dashboard.totalLearned} اتعلمتها`} />
            <StatTile icon={<TrophyIcon size={22} />} tone="primary" label="نقاط النهارده" value={dashboard.pointsToday} hint={`${dashboard.pointsWeek} الأسبوع ده`} />
          </dl>
        </div>
      </div>
    </div>
  );
}
