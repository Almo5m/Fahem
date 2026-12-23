import { describe, expect, it } from "vitest";
import { buildPrompt, usableDistractors, type PromptWord } from "@/features/study/prompts";
import { seededRandom } from "@/features/placement/placement";

function word(id: string, term: string, meaning: string, group = "u1"): PromptWord {
  return { id, term, pos: "noun", meaning_ar: meaning, group };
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
