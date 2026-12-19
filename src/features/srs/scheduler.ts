export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = INTERVAL_DAYS.length - 1;
export const MASTERED_STREAK = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SrsState {
  box: number;
  streak: number;
  dueAt: string;
  correctCount: number;
  wrongCount: number;
  mastered: boolean;
}

export interface ReviewResult {
  state: SrsState;
  becameMastered: boolean;
}

function addDays(from: Date, days: number): string {
  return new Date(from.getTime() + days * DAY_MS).toISOString();
}

export function initialState(now: Date): SrsState {
  return {
    box: 1,
    streak: 0,
    dueAt: addDays(now, INTERVAL_DAYS[1]),
    correctCount: 0,
    wrongCount: 0,
    mastered: false,
  };
}

export function isDue(state: SrsState, now: Date): boolean {
  return new Date(state.dueAt).getTime() <= now.getTime();
}

/**
 * A correct answer moves the word forward only when the word was actually due.
 * Answering early is practice: it is counted but never speeds up mastery.
 * A wrong answer always counts, whether the word was due or not.
 */
export function applyReview(state: SrsState, correct: boolean, now: Date): ReviewResult {
  if (!correct) {
    const box = Math.max(1, state.box - 2);
    return {
      becameMastered: false,
      state: {
        ...state,
        box,
        streak: 0,
        mastered: false,
        wrongCount: state.wrongCount + 1,
        dueAt: addDays(now, INTERVAL_DAYS[box]),
      },
    };
  }

  const correctCount = state.correctCount + 1;
  if (!isDue(state, now)) {
    return { becameMastered: false, state: { ...state, correctCount } };
  }

  const box = Math.min(state.box + 1, MAX_BOX);
  const streak = state.streak + 1;
  const mastered = streak >= MASTERED_STREAK;
  return {
    becameMastered: mastered && !state.mastered,
    state: {
      ...state,
      box,
      streak,
      mastered,
      correctCount,
      dueAt: addDays(now, INTERVAL_DAYS[box]),
    },
  };
}
