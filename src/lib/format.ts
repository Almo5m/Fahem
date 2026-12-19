const TIME_ZONE = "Africa/Cairo";

/** Hour of the day in Cairo (0-23). */
export function cairoHour(date: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(date));
}

export function greetingFor(date: Date): string {
  const hour = cairoHour(date);
  if (hour >= 5 && hour < 12) return "صباح الخير";
  if (hour >= 12 && hour < 18) return "نهارك سعيد";
  return "مساء الخير";
}

/** Example: "السبت 19 ديسمبر". Western digits, because the screens mix Arabic and English. */
export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: TIME_ZONE, weekday: "long", day: "numeric", month: "long" }).format(date);
}

const SHORT_DAYS = ["أحد", "اثنين", "تلات", "أربع", "خميس", "جمعة", "سبت"];

/** Short weekday name for a YYYY-MM-DD date. */
export function shortDayName(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return SHORT_DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function estimateMinutes(reviews: number, newWords: number): number {
  return Math.max(1, Math.round(reviews * 0.4 + newWords * 1.2));
}
