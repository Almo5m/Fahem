import { describe, expect, it } from "vitest";
import { boLine, firstName, LINES, type LineContext } from "@/features/bo/lines";

const contexts = Object.keys(LINES) as LineContext[];

describe("Bo lines", () => {
  it("every context has at least two non-empty lines", () => {
    for (const context of contexts) {
      expect(LINES[context].length).toBeGreaterThanOrEqual(2);
      for (const line of LINES[context]) expect(line.text.trim().length).toBeGreaterThan(5);
    }
  });

  it("has no duplicate line inside a context", () => {
    for (const context of contexts) {
      const texts = LINES[context].map((line) => line.text);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });

  it("is deterministic for the same seed and wraps around any seed", () => {
    expect(boLine("correct", 7)).toEqual(boLine("correct", 7));
    expect(boLine("correct", -3).text.length).toBeGreaterThan(0);
    expect(boLine("correct", 10 ** 9).text.length).toBeGreaterThan(0);
    expect(boLine("correct", 2.9)).toEqual(boLine("correct", 2));
  });

  it("fills the name with the first name only and never leaves a placeholder", () => {
    for (let seed = 0; seed < 8; seed += 1) {
      expect(boLine("greeting", seed, { name: "منى أحمد علي" }).text).not.toContain("{");
      expect(boLine("greeting", seed).text).not.toContain("{");
    }
    expect(boLine("greeting", 0, { name: "منى أحمد علي" }).text).toContain("منى");
    expect(boLine("greeting", 0, { name: "منى أحمد علي" }).text).not.toContain("أحمد");
    expect(firstName("   ")).toBe("يا بطل");
  });

  it("fills the streak days", () => {
    expect(boLine("streak", 0, { days: 5 }).text).toContain("5");
  });
});
