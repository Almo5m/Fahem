import { LEVEL_ORDER, type Level } from "@/features/placement/placement";

/** Which level a student starts new words from, based on the rank from the placement test. */
export function levelPriority(rankKey: string | null | undefined): Level[] {
  switch (rankKey) {
    case "fahem":
      return ["A2", "A1", "B1"];
    case "skilled":
      return ["A2", "B1", "A1"];
    case "expert":
      return ["B1", "A2", "A1"];
    default:
      return [...LEVEL_ORDER];
  }
}

export interface CandidateWord {
  id: string;
  term: string;
  unitSort: number;
  level: Level;
}

/** Orders unlearned words: preferred level first, then unit order, then alphabetically so the order is stable. */
export function orderNewWords<T extends CandidateWord>(words: T[], rankKey: string | null | undefined): T[] {
  const priority = levelPriority(rankKey);
  return [...words].sort((a, b) => {
    const byLevel = priority.indexOf(a.level) - priority.indexOf(b.level);
    if (byLevel !== 0) return byLevel;
    if (a.unitSort !== b.unitSort) return a.unitSort - b.unitSort;
    return a.term.localeCompare(b.term);
  });
}
