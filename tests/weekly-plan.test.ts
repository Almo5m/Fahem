import { describe, expect, it } from "vitest";
import {
  cairoDate,
  clampTarget,
  dailyQuota,
  DEFAULT_TARGET,
  isRestDay,
  quotaForDate,
  remainingNewWords,
  shiftDate,
  studyDayIndex,
  weekStart,
} from "@/features/plan/weekly-plan";

// 2026-12-12 is a Saturday, 2026-12-18 is a Friday.
describe("weekly plan", () => {
  it("splits the target across six days with the remainder on the first days", () => {
    const quotas = [0, 1, 2, 3, 4, 5].map((index) => dailyQuota(100, index));
    expect(quotas).toEqual([17, 17, 17, 17, 16, 16]);
    expect(quotas.reduce((sum, value) => sum + value, 0)).toBe(100);
  });

  it("always adds up to the weekly target for any target in range", () => {
    for (let target = 10; target <= 700; target += 1) {
      const total = [0, 1, 2, 3, 4, 5].reduce((sum, index) => sum + dailyQuota(target, index), 0);
      expect(total).toBe(target);
    }
  });

  it("exact multiples of six split evenly", () => {
    expect([0, 1, 2, 3, 4, 5].map((index) => dailyQuota(60, index))).toEqual([10, 10, 10, 10, 10, 10]);
  });

  it("treats Friday as the rest day with no new words", () => {
    expect(isRestDay("2026-12-18")).toBe(true);
    expect(studyDayIndex("2026-12-18")).toBeNull();
    expect(quotaForDate(100, "2026-12-18")).toBe(0);
  });

  it("starts the week on Saturday and ends it on Thursday", () => {
    expect(studyDayIndex("2026-12-12")).toBe(0);
    expect(studyDayIndex("2026-12-17")).toBe(5);
    expect(weekStart("2026-12-12")).toBe("2026-12-12");
    expect(weekStart("2026-12-17")).toBe("2026-12-12");
    expect(weekStart("2026-12-18")).toBe("2026-12-12");
    expect(weekStart("2026-12-19")).toBe("2026-12-19");
  });

  it("subtracts words already learned today and never goes below zero", () => {
    expect(remainingNewWords(100, "2026-12-12", 5)).toBe(12);
    expect(remainingNewWords(100, "2026-12-12", 99)).toBe(0);
    expect(remainingNewWords(100, "2026-12-18", 0)).toBe(0);
  });

  it("clamps weird targets", () => {
    expect(clampTarget(3)).toBe(10);
    expect(clampTarget(5000)).toBe(700);
    expect(clampTarget(Number.NaN)).toBe(DEFAULT_TARGET);
    expect(clampTarget(99.6)).toBe(100);
  });

  it("reads the calendar day in Cairo, not in UTC", () => {
    // 22:30 UTC on Dec 11 is already 00:30 on Dec 12 in Cairo (UTC+2 in winter).
    expect(cairoDate(new Date("2026-12-11T22:30:00Z"))).toBe("2026-12-12");
    expect(cairoDate(new Date("2026-12-11T21:30:00Z"))).toBe("2026-12-11");
  });

  it("shifts dates across month and year boundaries", () => {
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDate("2026-03-01", -1)).toBe("2026-02-28");
  });
});
