export type Grade = 1 | 2 | 3;
export type Term = 1 | 2;

export const GRADES: { value: Grade; label: string; short: string }[] = [
  { value: 1, label: "الصف الأول الثانوي", short: "أولى ثانوي" },
  { value: 2, label: "الصف الثاني الثانوي", short: "تانية ثانوي" },
  { value: 3, label: "الصف الثالث الثانوي", short: "تالتة ثانوي" },
];

export const TERM_LABEL: Record<Term, string> = { 1: "الترم الأول", 2: "الترم التاني" };

export function gradeLabel(grade: number | null | undefined): string {
  return GRADES.find((item) => item.value === grade)?.label ?? "";
}

export function parseGrade(value: unknown): Grade | null {
  const number = Number(value);
  return number === 1 || number === 2 || number === 3 ? number : null;
}

export interface UnitRef {
  id: string;
  term: number;
  sort: number;
}

/** Units in the order the book teaches them: first term before second, then the unit order. */
export function orderUnits<T extends UnitRef>(units: T[]): T[] {
  return [...units].sort((a, b) => a.term - b.term || a.sort - b.sort || a.id.localeCompare(b.id));
}

/**
 * The order a student meets units in: starting at the unit they chose, then forward through the book,
 * then back to the units they skipped at the start.
 */
export function unitsFrom<T extends UnitRef>(units: T[], currentUnitId: string | null | undefined): T[] {
  const ordered = orderUnits(units);
  const start = ordered.findIndex((unit) => unit.id === currentUnitId);
  if (start <= 0) return ordered;
  return [...ordered.slice(start), ...ordered.slice(0, start)];
}

export interface CurriculumWord {
  unit_id: string;
  lessonSort: number;
  wordSort: number;
  term: string;
}

/** Unlearned words in study order: unit order (from the chosen unit), then lesson, then the order in the book. */
export function orderCurriculumWords<T extends CurriculumWord>(words: T[], units: UnitRef[], currentUnitId: string | null | undefined): T[] {
  const position = new Map(unitsFrom(units, currentUnitId).map((unit, index) => [unit.id, index]));
  return words
    .filter((word) => position.has(word.unit_id))
    .sort(
      (a, b) =>
        position.get(a.unit_id)! - position.get(b.unit_id)! ||
        a.lessonSort - b.lessonSort ||
        a.wordSort - b.wordSort ||
        a.term.localeCompare(b.term),
    );
}
