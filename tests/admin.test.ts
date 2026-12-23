import { describe, expect, it } from "vitest";
import { checkImport } from "@/features/admin/import-schema";
import { buildWeeklyReport, type WeeklyStats } from "@/features/report/report";

const base: WeeklyStats = { name: "أحمد", weekStart: "2026-12-12", newWords: 100, weeklyTarget: 100, studyDays: 6, accuracy: 90, points: 500, mastered: 12, rankLabel: "فاهم" };

describe("weekly report", () => {
  it("includes the numbers and praises a reached target", () => {
    const text = buildWeeklyReport(base);
    expect(text).toContain("أحمد");
    expect(text).toContain("100 من 100");
    expect(text).toContain("90%");
    expect(text).toContain("حقق هدفه");
  });
  it("handles a student who did not study", () => {
    const text = buildWeeklyReport({ ...base, newWords: 0, studyDays: 0, accuracy: null, rankLabel: null });
    expect(text).toContain("مفيش إجابات");
    expect(text).toContain("ماذاكرش");
    expect(text).not.toContain("المستوى");
  });
  it("is encouraging, not harsh, when far from the target", () => {
    expect(buildWeeklyReport({ ...base, newWords: 20, studyDays: 2 })).toContain("محتاج شوية التزام");
  });
});

describe("import validation", () => {
  const word = { term: "luggage", meaning_ar: "شنطة السفر" };
  it("accepts a valid file and defaults pos", () => {
    const result = checkImport(JSON.stringify({ unit_id: "b1-05", words: [word] }));
    expect(result.ok).toBe(true);
    expect(result.value?.words[0].pos).toBe("noun");
    expect(result.value?.words[0].example_en).toBeNull();
  });
  it("rejects broken JSON", () => {
    expect(checkImport("{oops").ok).toBe(false);
  });
  it("rejects a bad unit id, empty words and missing meaning", () => {
    expect(checkImport(JSON.stringify({ unit_id: "Bad Id!", words: [word] })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "b1-05", words: [] })).ok).toBe(false);
    const missing = checkImport(JSON.stringify({ unit_id: "b1-05", words: [{ term: "a" }] }));
    expect(missing.ok).toBe(false);
    expect(missing.errors[0]).toContain("الكلمة رقم 1");
  });
  it("rejects duplicates inside the file, ignoring case", () => {
    const result = checkImport(JSON.stringify({ unit_id: "b1-05", words: [word, { ...word, term: "Luggage" }] }));
    expect(result.ok).toBe(false);
  });
  it("rejects more than 300 words and unknown levels", () => {
    const many = Array.from({ length: 301 }, (_, i) => ({ term: `w${i}`, meaning_ar: "x" }));
    expect(checkImport(JSON.stringify({ unit_id: "b1-05", words: many })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "b1-05", unit: { level: "C2", title_ar: "a", title_en: "b" }, words: [word] })).ok).toBe(false);
  });
});

describe("import enrichment fields", () => {
  it("accepts hook, synonyms and extra examples and defaults them when missing", () => {
    const full = checkImport(
      JSON.stringify({
        unit_id: "b1-05",
        words: [{ term: "luggage", meaning_ar: "شنطة", memory_hook: "خطاف", synonyms: ["baggage"], extra_examples: [{ en: "a", ar: "ب" }] }],
      }),
    );
    expect(full.ok).toBe(true);
    expect(full.value?.words[0].synonyms).toEqual(["baggage"]);
    const bare = checkImport(JSON.stringify({ unit_id: "b1-05", words: [{ term: "a", meaning_ar: "ب" }] }));
    expect(bare.value?.words[0].synonyms).toEqual([]);
    expect(bare.value?.words[0].extra_examples).toEqual([]);
    expect(bare.value?.words[0].memory_hook).toBeNull();
  });
  it("rejects too many synonyms or examples", () => {
    const synonyms = Array.from({ length: 7 }, (_, i) => `s${i}`);
    expect(checkImport(JSON.stringify({ unit_id: "b1-05", words: [{ term: "a", meaning_ar: "ب", synonyms }] })).ok).toBe(false);
    const extra = Array.from({ length: 5 }, () => ({ en: "a", ar: "b" }));
    expect(checkImport(JSON.stringify({ unit_id: "b1-05", words: [{ term: "a", meaning_ar: "ب", extra_examples: extra }] })).ok).toBe(false);
  });
});

describe("curriculum import", () => {
  const unit = { grade: 3, term: 1, title_ar: "الوحدة الأولى", title_en: "Unit 1", sort: 1, lessons: [{ id: "g3-t1-u1-l1", title_ar: "الدرس الأول" }] };
  const word = { term: "luggage", meaning_ar: "شنطة", lesson: "g3-t1-u1-l1" };

  it("accepts a unit with grade, term, lessons and lesson links", () => {
    const result = checkImport(JSON.stringify({ unit_id: "g3-t1-u1", unit, words: [word] }));
    expect(result.ok).toBe(true);
    expect(result.value?.unit?.lessons?.[0].title_en).toBe("");
    expect(result.value?.words[0].lesson).toBe("g3-t1-u1-l1");
  });
  it("defaults a word's lesson to none", () => {
    expect(checkImport(JSON.stringify({ unit_id: "g3-t1-u1", unit, words: [{ term: "a", meaning_ar: "ب" }] })).value?.words[0].lesson).toBeNull();
  });
  it("rejects mixing curriculum and level, or neither", () => {
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { ...unit, level: "A1" }, words: [word] })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { title_ar: "a", title_en: "b" }, words: [word] })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { ...unit, term: undefined }, words: [word] })).ok).toBe(false);
  });
  it("rejects grade 4, term 3 and bad ids", () => {
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { ...unit, grade: 4 }, words: [word] })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { ...unit, term: 3 }, words: [word] })).ok).toBe(false);
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: { ...unit, lessons: [{ id: "Bad Id", title_ar: "a" }] }, words: [word] })).ok).toBe(false);
  });
  it("rejects a word pointing at a lesson the file does not define, and duplicate lessons", () => {
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit, words: [{ ...word, lesson: "other-lesson" }] })).ok).toBe(false);
    const twice = { ...unit, lessons: [unit.lessons[0], unit.lessons[0]] };
    expect(checkImport(JSON.stringify({ unit_id: "x1", unit: twice, words: [word] })).ok).toBe(false);
  });
  it("still accepts a remedial unit with a level", () => {
    expect(checkImport(JSON.stringify({ unit_id: "a1-99", unit: { level: "A1", title_ar: "a", title_en: "b" }, words: [{ term: "a", meaning_ar: "ب" }] })).ok).toBe(true);
  });
});
