import {
  allowedTypos,
  levenshtein,
  meaningAlternatives,
  normalizeArabic,
  normalizeEnglish,
  stripArabicArticle,
} from "./normalize";

export interface AnswerVerdict {
  correct: boolean;
  exact: boolean;
}

const WRONG: AnswerVerdict = { correct: false, exact: false };

function compare(answer: string, accepted: string): AnswerVerdict {
  if (!answer) return WRONG;
  if (answer === accepted) return { correct: true, exact: true };
  const distance = levenshtein(answer, accepted);
  return distance <= allowedTypos(accepted.length) ? { correct: true, exact: false } : WRONG;
}

/** The student typed the English word. A leading "to" is optional for verbs. */
export function checkEnglishAnswer(rawAnswer: string, term: string, partOfSpeech?: string): AnswerVerdict {
  const answer = normalizeEnglish(rawAnswer);
  const accepted = normalizeEnglish(term);
  const candidates = [accepted];
  if (partOfSpeech === "verb" && !accepted.startsWith("to ")) candidates.push(`to ${accepted}`);
  if (accepted.startsWith("to ")) candidates.push(accepted.slice(3));

  let best = WRONG;
  for (const candidate of candidates) {
    const verdict = compare(answer, candidate);
    if (verdict.exact) return verdict;
    if (verdict.correct) best = verdict;
  }
  return best;
}

/** The student typed the Arabic meaning. Any listed alternative is accepted. */
export function checkArabicAnswer(rawAnswer: string, meaning: string): AnswerVerdict {
  const answer = stripArabicArticle(normalizeArabic(rawAnswer));
  let best = WRONG;
  for (const alternative of meaningAlternatives(meaning)) {
    const verdict = compare(answer, stripArabicArticle(normalizeArabic(alternative)));
    if (verdict.exact) return verdict;
    if (verdict.correct) best = verdict;
  }
  return best;
}

/** Multiple choice compares the chosen option text with the stored value. */
export function checkChoice(chosen: string, correctValue: string): AnswerVerdict {
  const same = chosen.trim() === correctValue.trim();
  return same ? { correct: true, exact: true } : WRONG;
}
