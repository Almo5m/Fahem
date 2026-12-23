import { meaningAlternatives, normalizeArabic, stripArabicArticle } from "@/features/answers/normalize";
import type { ExerciseKind } from "@/features/points/points";

export interface PromptWord {
  id: string;
  term: string;
  pos: string;
  meaning_ar: string;
  group: string;
}

/** What the browser receives. It never contains the answer to a typed question. */
export interface PromptItem {
  wordId: string;
  kind: ExerciseKind;
  prompt: string;
  promptLang: "ar" | "en";
  options?: string[];
  speak?: string;
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function meaningKeys(meaning: string): Set<string> {
  return new Set(meaningAlternatives(meaning).map((piece) => stripArabicArticle(normalizeArabic(piece))));
}

/** A wrong option is usable only if it shares no accepted answer with the right one. */
export function usableDistractors(target: PromptWord, pool: PromptWord[], random: () => number, count = 3): PromptWord[] {
  const targetKeys = meaningKeys(target.meaning_ar);
  const seen = new Set<string>([...targetKeys]);
  const sameGroup = shuffled(pool.filter((word) => word.group === target.group && word.id !== target.id), random);
  const otherGroup = shuffled(pool.filter((word) => word.group !== target.group && word.id !== target.id), random);

  const chosen: PromptWord[] = [];
  for (const candidate of [...sameGroup, ...otherGroup]) {
    if (chosen.length === count) break;
    const keys = [...meaningKeys(candidate.meaning_ar)];
    if (keys.length === 0 || keys.some((key) => seen.has(key))) continue;
    keys.forEach((key) => seen.add(key));
    chosen.push(candidate);
  }
  return chosen;
}

export function buildPrompt(word: PromptWord, kind: ExerciseKind, pool: PromptWord[], random: () => number): PromptItem {
  switch (kind) {
    case "ar2en":
      return { wordId: word.id, kind, prompt: word.meaning_ar, promptLang: "ar" };
    case "en2ar":
      return { wordId: word.id, kind, prompt: word.term, promptLang: "en" };
    case "listening":
      return { wordId: word.id, kind, prompt: "اسمع الكلمة واكتبها", promptLang: "ar", speak: word.term };
    case "pronunciation":
      return { wordId: word.id, kind, prompt: word.term, promptLang: "en" };
    case "mcq": {
      const distractors = usableDistractors(word, pool, random);
      // Too few usable wrong options would make the question trivial, so fall back to typing the translation.
      if (distractors.length < 3) return { wordId: word.id, kind: "en2ar", prompt: word.term, promptLang: "en" };
      const options = shuffled([word.meaning_ar, ...distractors.map((item) => item.meaning_ar)], random);
      return { wordId: word.id, kind, prompt: word.term, promptLang: "en", options };
    }
  }
}
