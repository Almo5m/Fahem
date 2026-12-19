import { describe, expect, it } from "vitest";
import { checkArabicAnswer, checkChoice, checkEnglishAnswer } from "@/features/answers/check";
import { levenshtein, meaningAlternatives, normalizeArabic, normalizeEnglish } from "@/features/answers/normalize";

describe("normalization", () => {
  it("normalizes english case, spacing and punctuation", () => {
    expect(normalizeEnglish("  Ice   Cream! ")).toBe("ice cream");
    expect(normalizeEnglish("Don’t")).toBe("don't");
  });

  it("normalizes arabic diacritics and letter variants", () => {
    expect(normalizeArabic("أُمّ")).toBe(normalizeArabic("ام"));
    expect(normalizeArabic("مدرسة")).toBe(normalizeArabic("مدرسه"));
    expect(normalizeArabic("على")).toBe(normalizeArabic("علي"));
  });

  it("measures edit distance", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("", "abc")).toBe(3);
    expect(levenshtein("same", "same")).toBe(0);
  });

  it("splits stored meanings into alternatives", () => {
    expect(meaningAlternatives("عم، خال")).toEqual(["عم", "خال"]);
    expect(meaningAlternatives("بنت (ابنة)")).toEqual(["بنت", "ابنة"]);
    expect(meaningAlternatives("  ")).toEqual([]);
  });
});

describe("english answers", () => {
  it("accepts exact answers ignoring case and spaces", () => {
    expect(checkEnglishAnswer(" Mother ", "mother")).toEqual({ correct: true, exact: true });
  });

  it("rejects empty and wrong answers", () => {
    expect(checkEnglishAnswer("", "mother").correct).toBe(false);
    expect(checkEnglishAnswer("father", "mother").correct).toBe(false);
  });

  it("allows one typo only on longer words", () => {
    expect(checkEnglishAnswer("grandfathr", "grandfather")).toEqual({ correct: true, exact: false });
    expect(checkEnglishAnswer("cat", "cut").correct).toBe(false);
    expect(checkEnglishAnswer("brothr", "brother").correct).toBe(true);
    expect(checkEnglishAnswer("brthr", "brother").correct).toBe(false);
  });

  it("treats the leading 'to' as optional for verbs", () => {
    expect(checkEnglishAnswer("to eat", "eat", "verb").correct).toBe(true);
    expect(checkEnglishAnswer("eat", "to eat", "verb").correct).toBe(true);
    expect(checkEnglishAnswer("to table", "table", "noun").correct).toBe(false);
  });
});

describe("arabic answers", () => {
  it("accepts any listed alternative", () => {
    expect(checkArabicAnswer("خال", "عم، خال").correct).toBe(true);
    expect(checkArabicAnswer("عم", "عم، خال").correct).toBe(true);
    expect(checkArabicAnswer("ابنة", "بنت (ابنة)").correct).toBe(true);
  });

  it("ignores diacritics, hamza forms and the article", () => {
    expect(checkArabicAnswer("الأُم", "أم").correct).toBe(true);
    expect(checkArabicAnswer("المدرسه", "مدرسة").correct).toBe(true);
  });

  it("rejects a different word and empty input", () => {
    expect(checkArabicAnswer("أب", "أم").correct).toBe(false);
    expect(checkArabicAnswer("   ", "أم").correct).toBe(false);
  });
});

describe("multiple choice", () => {
  it("matches the chosen text exactly after trimming", () => {
    expect(checkChoice(" أم ", "أم").correct).toBe(true);
    expect(checkChoice("أب", "أم").correct).toBe(false);
  });
});
