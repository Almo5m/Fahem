import { describe, expect, it } from "vitest";
import { orderNewWords, levelPriority, type CandidateWord } from "@/features/study/new-words";
import { buildPrompt, usableDistractors, type PromptWord } from "@/features/study/prompts";
import { seededRandom } from "@/features/placement/placement";

function word(id: string, term: string, meaning: string, level = "A1"): PromptWord {
  return { id, term, pos: "noun", meaning_ar: meaning, level };
}

const pool = [
  word("1", "mother", "أم"),
  word("2", "father", "أب"),
  word("3", "brother", "أخ"),
  word("4", "sister", "أخت"),
  word("5", "uncle", "عم، خال"),
  word("6", "aunt", "عمة، خالة"),
  word("7", "dog", "كلب", "A2"),
];

describe("prompt building", () => {
  it("typed questions never include options or the answer", () => {
    const arToEn = buildPrompt(pool[0], "ar2en", pool, seededRandom(1));
    expect(arToEn).toEqual({ wordId: "1", kind: "ar2en", prompt: "أم", promptLang: "ar" });
    const enToAr = buildPrompt(pool[0], "en2ar", pool, seededRandom(1));
    expect(enToAr.prompt).toBe("mother");
    expect(enToAr.options).toBeUndefined();
  });

  it("multiple choice has four distinct options including the right one", () => {
    const item = buildPrompt(pool[0], "mcq", pool, seededRandom(3));
    expect(item.kind).toBe("mcq");
    expect(item.options).toHaveLength(4);
    expect(item.options).toContain("أم");
    expect(new Set(item.options).size).toBe(4);
  });

  it("never offers a wrong option that shares an accepted answer with the right one", () => {
    const tricky = [word("a", "uncle", "عم، خال"), word("b", "maternal uncle", "خال"), word("c", "dog", "كلب"), word("d", "cat", "قطة"), word("e", "cow", "بقرة")];
    for (let seed = 1; seed <= 30; seed += 1) {
      const options = usableDistractors(tricky[0], tricky, seededRandom(seed)).map((item) => item.meaning_ar);
      expect(options).not.toContain("خال");
    }
  });

  it("falls back to typing when there are not enough usable options", () => {
    const small = [pool[0], pool[1]];
    const item = buildPrompt(small[0], "mcq", small, seededRandom(1));
    expect(item.kind).toBe("en2ar");
    expect(item.options).toBeUndefined();
  });

  it("listening carries the spoken text and a neutral prompt", () => {
    const item = buildPrompt(pool[2], "listening", pool, seededRandom(1));
    expect(item.speak).toBe("brother");
    expect(item.prompt).not.toContain("brother");
  });
});

describe("new word ordering", () => {
  const words: CandidateWord[] = [
    { id: "1", term: "b", unitSort: 2, level: "A1" },
    { id: "2", term: "a", unitSort: 2, level: "A1" },
    { id: "3", term: "c", unitSort: 1, level: "A1" },
    { id: "4", term: "d", unitSort: 50, level: "B1" },
    { id: "5", term: "e", unitSort: 30, level: "A2" },
  ];

  it("beginners go through A1, A2, B1 in unit order", () => {
    expect(orderNewWords(words, "beginner").map((item) => item.id)).toEqual(["3", "2", "1", "5", "4"]);
    expect(orderNewWords(words, null).map((item) => item.id)).toEqual(["3", "2", "1", "5", "4"]);
  });

  it("stronger ranks start higher but still reach the easier levels", () => {
    expect(orderNewWords(words, "fahem").map((item) => item.level)).toEqual(["A2", "A1", "A1", "A1", "B1"]);
    expect(orderNewWords(words, "expert")[0].level).toBe("B1");
    expect(orderNewWords(words, "expert")).toHaveLength(5);
  });

  it("does not change the input array", () => {
    const copy = [...words];
    orderNewWords(words, "expert");
    expect(words).toEqual(copy);
  });

  it("falls back to the default order for unknown ranks", () => {
    expect(levelPriority("nonsense")).toEqual(["A1", "A2", "B1"]);
  });
});
