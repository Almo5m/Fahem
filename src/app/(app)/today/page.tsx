import Link from "next/link";
import type { Metadata } from "next";
import { BoSays } from "@/components/bo/bo-says";
import { FlameIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { boLine, type LineContext } from "@/features/bo/lines";
import { getDashboard, type WeekDay } from "@/features/study/data";
import { estimateMinutes, formatLongDate, greetingFor, shortDayName } from "@/lib/format";
import { requireOnboarded } from "@/lib/session";
import { createUserClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "اليوم" };

function dayCellStyle(state: WeekDay["state"]): string {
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
      return "bg-[var(--primary-soft)] text-[var(--ink-soft)]";
  }
}

const STATE_LABEL: Record<WeekDay["state"], string> = {
  done: "خلّصت",
  today: "النهارده",
  missed: "فاتك",
  rest: "راحة",
  upcoming: "جاي",
};

export default async function TodayPage() {
  const profile = await requireOnboarded();
  const now = new Date();
  const dashboard = await getDashboard(await createUserClient(), profile, now);

  const newToday = Math.min(dashboard.remainingNew, dashboard.availableNew);
  const nothingLeft = dashboard.dueCount === 0 && newToday === 0;
  const isRestDay = dashboard.quota === 0;

  let context: LineContext = "greeting";
  if (nothingLeft) context = dashboard.studiedToday ? "allDone" : isRestDay ? "restDay" : "allDone";
  else if (dashboard.streak >= 3 && dashboard.studiedToday) context = "streak";
  const seed = Number(dashboard.today.replaceAll("-", ""));
  const line = boLine(context, seed, { name: profile.display_name, days: dashboard.streak });

  const buttonLabel = nothingLeft ? "خلّصت اللي عليك" : dashboard.studiedToday ? "كمّل الجلسة" : "ابدأ الجلسة";

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black leading-tight">
            {greetingFor(now)}، {profile.display_name.split(/\s+/)[0]}
          </h1>
          <p className="text-sm text-[var(--ink-soft)]">{formatLongDate(now)}</p>
        </div>
        <div
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-black ${
            dashboard.streak > 0 ? "bg-[var(--warn-soft)] text-[var(--warn)]" : "bg-[var(--primary-soft)] text-[var(--ink-soft)]"
          }`}
          aria-label={`${dashboard.streak} أيام متتالية`}
        >
          <FlameIcon size={20} />
          <span>{dashboard.streak}</span>
        </div>
      </header>

      {profile.show_bo ? <BoSays text={line.text} mood={line.mood} /> : <p className="card-flat px-4 py-3 text-sm font-semibold">{line.text}</p>}

      <section className="card space-y-5 p-5" aria-labelledby="session-title">
        <div className="flex items-end justify-between gap-3">
          <h2 id="session-title" className="text-lg font-black">
            جلسة النهارده
          </h2>
          {!nothingLeft ? <p className="text-sm text-[var(--ink-soft)]">حوالي {estimateMinutes(dashboard.dueCount, newToday)} دقيقة</p> : null}
        </div>
        {dashboard.nextUnit ? (
          <Link href="/curriculum" className="flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-[var(--surface-strong)] px-4 py-2 text-sm">
            <span className="font-bold text-[var(--ink-soft)]">وصلت في</span>
            <span className="font-black text-[var(--primary)]">{dashboard.nextUnit.title_ar}</span>
          </Link>
        ) : (
          <p className="rounded-2xl bg-[var(--primary-soft)] px-4 py-3 text-sm font-bold text-[var(--ink-soft)]">لسه مفيش كلمات منشورة لصفك. هتظهر هنا أول ما تنزل.</p>
        )}
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--primary-soft)] px-4 py-3">
            <dt className="text-sm text-[var(--ink-soft)]">مراجعة</dt>
            <dd className="text-3xl font-black text-[var(--primary)]">{dashboard.dueCount}</dd>
          </div>
          <div className="rounded-2xl bg-[var(--good-soft)] px-4 py-3">
            <dt className="text-sm text-[var(--ink-soft)]">كلمات جديدة</dt>
            <dd className="text-3xl font-black text-[var(--good)]">{newToday}</dd>
          </div>
        </dl>
        {isRestDay && dashboard.dueCount > 0 ? <p className="text-sm text-[var(--ink-soft)]">النهارده يوم راحة من الكلمات الجديدة، والمراجعة اختيارية.</p> : null}
        {nothingLeft ? (
          <p className="rounded-full bg-[var(--good-soft)] px-6 py-3 text-center font-bold text-[var(--good)]">{buttonLabel}</p>
        ) : (
          <Link
            href="/session"
            className="flex min-h-12 items-center justify-center rounded-full bg-[var(--primary)] px-6 text-base font-black text-[var(--primary-ink)] transition hover:brightness-110"
          >
            {buttonLabel}
          </Link>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="week-title">
        <div className="flex items-baseline justify-between">
          <h2 id="week-title" className="text-lg font-black">
            أسبوعك
          </h2>
          <p className="text-sm text-[var(--ink-soft)]">
            <span className="font-black text-[var(--ink)]">{dashboard.weekLearned}</span> من {dashboard.weeklyTarget} كلمة
          </p>
        </div>
        <ProgressBar value={dashboard.weekLearned} max={dashboard.weeklyTarget} label="تقدم الأسبوع" />
        <ol className="grid grid-cols-7 gap-1.5">
          {dashboard.weekDays.map((day) => (
            <li key={day.date} className={`flex min-h-16 flex-col items-center justify-center rounded-2xl px-1 text-center ${dayCellStyle(day.state)}`}>
              <span className="text-xs font-bold">{shortDayName(day.date)}</span>
              <span className="text-lg font-black leading-none">{day.state === "rest" ? "—" : day.learned}</span>
              <span className="sr-only">{STATE_LABEL[day.state]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid grid-cols-5 gap-3">
        <div className="card col-span-3 p-4">
          <p className="text-sm text-[var(--ink-soft)]">كلمات متقنة</p>
          <p className="text-3xl font-black text-[var(--good)]">{dashboard.mastered}</p>
          <p className="text-xs text-[var(--ink-soft)]">من {dashboard.totalLearned} اتعلمتها</p>
        </div>
        <div className="card col-span-2 p-4">
          <p className="text-sm text-[var(--ink-soft)]">نقاط النهارده</p>
          <p className="text-3xl font-black text-[var(--primary)]">{dashboard.pointsToday}</p>
        </div>
      </section>
    </div>
  );
}
