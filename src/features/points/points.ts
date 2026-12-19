import { isRestDay, shiftDate } from "@/features/plan/weekly-plan";

export type ExerciseKind = "ar2en" | "en2ar" | "mcq" | "listening" | "pronunciation";

/** Safety net against automated farming; a real student does not reach it. */
export const DAILY_POINT_CAP = 600;

export const POINTS = {
  ar2en: 10,
  en2ar: 10,
  mcq: 5,
  listening: 5,
  pronunciation: 3,
  masteredBonus: 20,
  sessionComplete: 15,
  perStreakDay: 2,
  streakDayCap: 7,
} as const;

/**
 * Points are earned only on the first attempt and only when the word was due or new today.
 * This is what keeps the leaderboard fair: repeating an easy exercise earns nothing.
 */
export function pointsForAnswer(kind: ExerciseKind, correct: boolean, firstAttempt: boolean, countsForProgress: boolean): number {
  if (!correct || !firstAttempt || !countsForProgress) return 0;
  return POINTS[kind];
}

export function streakBonus(streakDays: number): number {
  return Math.min(Math.max(streakDays, 0), POINTS.streakDayCap) * POINTS.perStreakDay;
}

/**
 * Counts consecutive study days ending today (or yesterday if today has no activity yet).
 * Friday is the rest day, so it never breaks a streak and never adds to it.
 */
export function computeStreak(studyDays: string[], today: string): number {
  const days = new Set(studyDays);
  let cursor = today;
  if (!days.has(cursor) && !isRestDay(cursor)) cursor = shiftDate(cursor, -1);

  let streak = 0;
  for (let guard = 0; guard < 4000; guard += 1) {
    if (isRestDay(cursor)) {
      cursor = shiftDate(cursor, -1);
      continue;
    }
    if (!days.has(cursor)) break;
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}
