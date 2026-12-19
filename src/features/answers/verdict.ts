import type { ExerciseKind } from "@/features/points/points";
import { checkArabicAnswer, checkChoice, checkEnglishAnswer, type AnswerVerdict } from "./check";

export interface AnswerableWord {
  term: string;
  pos: string;
  meaning_ar: string;
}

/** One place decides how every exercise kind is graded, on the server only. */
export function verdictFor(kind: ExerciseKind, answer: string, word: AnswerableWord): AnswerVerdict {
  switch (kind) {
    case "ar2en":
    case "listening":
    case "pronunciation":
      return checkEnglishAnswer(answer, word.term, word.pos);
    case "en2ar":
      return checkArabicAnswer(answer, word.meaning_ar);
    case "mcq":
      return checkChoice(answer, word.meaning_ar);
  }
}

/** The correct answer, shown to the student after they answer. */
export function revealFor(kind: ExerciseKind, word: AnswerableWord): string {
  return kind === "en2ar" || kind === "mcq" ? word.meaning_ar : word.term;
}
