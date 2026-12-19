import type { ExerciseKind } from "@/features/points/points";

/** Translation is the proof of understanding, so it fills four of every six slots. */
export const REVIEW_CYCLE: ExerciseKind[] = ["ar2en", "en2ar", "mcq", "ar2en", "en2ar", "listening"];
export const REVIEW_CAP = 40;

export function reviewExercise(box: number, position: number): ExerciseKind {
  return REVIEW_CYCLE[(box + position) % REVIEW_CYCLE.length];
}

export function quizExercise(position: number): ExerciseKind {
  return position % 2 === 0 ? "ar2en" : "en2ar";
}

export interface ComposeInput<Due, Fresh> {
  dueWords: Due[];
  newWords: Fresh[];
  newQuota: number;
}

export interface ComposedSession<Due, Fresh> {
  reviews: Due[];
  learn: Fresh[];
}

/** Reviews come first, capped so a missed week does not bury the student; new words fill the day's quota. */
export function composeSession<Due, Fresh>({ dueWords, newWords, newQuota }: ComposeInput<Due, Fresh>): ComposedSession<Due, Fresh> {
  return {
    reviews: dueWords.slice(0, REVIEW_CAP),
    learn: newWords.slice(0, Math.max(0, newQuota)),
  };
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

/** Wrong options for multiple choice: same level when possible, never the answer itself, no repeats. */
export function pickDistractors<T extends { id: string; level: string }>(
  target: T,
  pool: T[],
  random: () => number,
  count = 3,
): T[] {
  const others = pool.filter((word) => word.id !== target.id);
  const sameLevel = others.filter((word) => word.level === target.level);
  const rest = others.filter((word) => word.level !== target.level);
  return [...shuffled(sameLevel, random), ...shuffled(rest, random)].slice(0, count);
}
