import { describe, expect, it } from "vitest";
import { computeStreak, POINTS, pointsForAnswer, streakBonus } from "@/features/points/points";
import { composeSession, pickDistractors, quizExercise, REVIEW_CAP, REVIEW_CYCLE, reviewExercise } from "@/features/session/compose";
import { seededRandom } from "@/features/placement/placement";

describe("points", () => {
  it("awards points only for a correct first attempt that counts for progress", () => {
    expect(pointsForAnswer("ar2en", true, true, true)).toBe(POINTS.ar2en);
    expect(pointsForAnswer("ar2en", false, true, true)).toBe(0);
    expect(pointsForAnswer("ar2en", true, false, true)).toBe(0);
    expect(pointsForAnswer("ar2en", true, true, false)).toBe(0);
  });

  it("values translation above multiple choice", () => {
    expect(POINTS.ar2en).toBeGreaterThan(POINTS.mcq);
    expect(POINTS.en2ar).toBeGreaterThan(POINTS.listening);
  });

  it("caps the streak bonus", () => {
    expect(streakBonus(0)).toBe(0);
    expect(streakBonus(3)).toBe(6);
    expect(streakBonus(50)).toBe(POINTS.streakDayCap * POINTS.perStreakDay);
    expect(streakBonus(-4)).toBe(0);
  });
});

describe("streak", () => {
  // Dec 12 2026 is Saturday; Dec 18 is Friday.
  it("counts consecutive study days", () => {
    expect(computeStreak(["2026-12-12", "2026-12-13", "2026-12-14"], "2026-12-14")).toBe(3);
  });

  it("keeps the streak alive until today is over", () => {
    expect(computeStreak(["2026-12-12", "2026-12-13"], "2026-12-14")).toBe(2);
  });

  it("breaks after a missed day", () => {
    expect(computeStreak(["2026-12-12", "2026-12-14"], "2026-12-14")).toBe(1);
    expect(computeStreak(["2026-12-12"], "2026-12-15")).toBe(0);
  });

  it("does not break on Friday and does not count it", () => {
    const days = ["2026-12-16", "2026-12-17", "2026-12-19", "2026-12-20"];
    expect(computeStreak(days, "2026-12-20")).toBe(4);
    expect(computeStreak(["2026-12-17"], "2026-12-18")).toBe(1);
  });

  it("returns 0 with no study history", () => {
    expect(computeStreak([], "2026-12-14")).toBe(0);
  });
});

describe("session composition", () => {
  it("keeps translation at two thirds of the review cycle", () => {
    const translation = REVIEW_CYCLE.filter((kind) => kind === "ar2en" || kind === "en2ar").length;
    expect(translation / REVIEW_CYCLE.length).toBeGreaterThanOrEqual(0.6);
  });

  it("picks reviews exercises deterministically from box and position", () => {
    expect(reviewExercise(1, 0)).toBe(reviewExercise(1, 0));
    const kinds = new Set(Array.from({ length: 6 }, (_, position) => reviewExercise(2, position)));
    expect(kinds.size).toBe(4);
  });

  it("alternates quiz directions", () => {
    expect([0, 1, 2, 3].map(quizExercise)).toEqual(["ar2en", "en2ar", "ar2en", "en2ar"]);
  });

  it("caps reviews and trims new words to the quota", () => {
    const due = Array.from({ length: 100 }, (_, index) => index);
    const fresh = Array.from({ length: 30 }, (_, index) => index);
    const session = composeSession({ dueWords: due, newWords: fresh, newQuota: 12 });
    expect(session.reviews).toHaveLength(REVIEW_CAP);
    expect(session.learn).toHaveLength(12);
    expect(composeSession({ dueWords: [], newWords: fresh, newQuota: 0 }).learn).toEqual([]);
    expect(composeSession({ dueWords: [], newWords: fresh, newQuota: -3 }).learn).toEqual([]);
  });

  it("picks distractors that exclude the answer, prefer the same group and never repeat", () => {
    const pool = [
      ...Array.from({ length: 6 }, (_, index) => ({ id: `a${index}`, group: "A1" })),
      ...Array.from({ length: 3 }, (_, index) => ({ id: `b${index}`, group: "B1" })),
    ];
    const target = pool[0];
    const options = pickDistractors(target, pool, seededRandom(5));
    expect(options).toHaveLength(3);
    expect(options.some((word) => word.id === target.id)).toBe(false);
    expect(options.every((word) => word.group === "A1")).toBe(true);
    expect(new Set(options.map((word) => word.id)).size).toBe(3);
  });

  it("falls back to other groups when the group is small", () => {
    const pool = [
      { id: "a0", group: "A1" },
      { id: "b0", group: "B1" },
      { id: "b1", group: "B1" },
      { id: "b2", group: "B1" },
    ];
    expect(pickDistractors(pool[0], pool, seededRandom(1))).toHaveLength(3);
    expect(pickDistractors(pool[0], [pool[0]], seededRandom(1))).toEqual([]);
  });
});
