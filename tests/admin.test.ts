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
