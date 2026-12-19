export const STUDY_DAYS_PER_WEEK = 6;
export const TARGET_PRESETS = [50, 100, 200, 400] as const;
export const MIN_TARGET = 10;
export const MAX_TARGET = 700;
export const DEFAULT_TARGET = 100;

const TIME_ZONE = "Africa/Cairo";
/** JavaScript weekday numbers: Saturday is the first day of the Egyptian week, Friday is the rest day. */
const SATURDAY = 6;
const FRIDAY = 5;

export function clampTarget(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TARGET;
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)));
}

/** Calendar date in Cairo as YYYY-MM-DD. */
export function cairoDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function weekdayOf(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function shiftDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function isRestDay(isoDate: string): boolean {
  return weekdayOf(isoDate) === FRIDAY;
}

/** Saturday that starts the week containing the given Cairo date. */
export function weekStart(isoDate: string): string {
  const offset = (weekdayOf(isoDate) - SATURDAY + 7) % 7;
  return shiftDate(isoDate, -offset);
}

/** Position of the day inside the study week: Saturday = 0 ... Thursday = 5, Friday = null. */
export function studyDayIndex(isoDate: string): number | null {
  if (isRestDay(isoDate)) return null;
  return (weekdayOf(isoDate) - SATURDAY + 7) % 7;
}

/** Splits the weekly target across six days; the first days take the remainder. */
export function dailyQuota(weeklyTarget: number, dayIndex: number): number {
  const target = clampTarget(weeklyTarget);
  const base = Math.floor(target / STUDY_DAYS_PER_WEEK);
  const extra = target % STUDY_DAYS_PER_WEEK;
  return base + (dayIndex < extra ? 1 : 0);
}

export function quotaForDate(weeklyTarget: number, isoDate: string): number {
  const index = studyDayIndex(isoDate);
  return index === null ? 0 : dailyQuota(weeklyTarget, index);
}

export function remainingNewWords(weeklyTarget: number, isoDate: string, learnedToday: number): number {
  return Math.max(0, quotaForDate(weeklyTarget, isoDate) - learnedToday);
}
