import { describe, expect, it } from "vitest";
import { revealFor, verdictFor } from "@/features/answers/verdict";

const word = { term: "uncle", pos: "noun", meaning_ar: "عم، خال" };

describe("verdictFor", () => {
  it("grades each exercise kind with the right rule", () => {
    expect(verdictFor("ar2en", "Uncle", word).correct).toBe(true);
    expect(verdictFor("listening", "unkle", word).correct).toBe(false);
    expect(verdictFor("pronunciation", "uncle", word).correct).toBe(true);
    expect(verdictFor("en2ar", "خال", word).correct).toBe(true);
    expect(verdictFor("mcq", "عم، خال", word).correct).toBe(true);
    expect(verdictFor("mcq", "خال", word).correct).toBe(false);
  });
});

describe("revealFor", () => {
  it("shows the Arabic meaning for questions that ask for Arabic and the English word otherwise", () => {
    expect(revealFor("en2ar", word)).toBe("عم، خال");
    expect(revealFor("mcq", word)).toBe("عم، خال");
    expect(revealFor("ar2en", word)).toBe("uncle");
    expect(revealFor("listening", word)).toBe("uncle");
  });
});
