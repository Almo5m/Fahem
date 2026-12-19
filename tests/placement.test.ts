import { describe, expect, it } from "vitest";
import { hashSeed, pickPlacementWords, scorePlacement, seededRandom, type Level } from "@/features/placement/placement";
import { RANKS, rankForPercent } from "@/features/placement/ranks";

function pool(counts: Record<Level, number>) {
  const words: { id: string; level: Level }[] = [];
  for (const level of Object.keys(counts) as Level[]) {
    for (let index = 0; index < counts[level]; index += 1) words.push({ id: `${level}-${index}`, level });
  }
  return words;
}

describe("placement word picking", () => {
  it("picks 20 words split 7/7/6 and ordered from easy to hard", () => {
    const picked = pickPlacementWords(pool({ A1: 50, A2: 50, B1: 50 }), 42);
    expect(picked).toHaveLength(20);
    expect(picked.filter((word) => word.level === "A1")).toHaveLength(7);
    expect(picked.filter((word) => word.level === "A2")).toHaveLength(7);
    expect(picked.filter((word) => word.level === "B1")).toHaveLength(6);
    const levels = picked.map((word) => word.level);
    expect(levels).toEqual([...levels].sort());
  });

  it("is deterministic for the same seed and differs for another", () => {
    const words = pool({ A1: 30, A2: 30, B1: 30 });
    const first = pickPlacementWords(words, hashSeed("student-1")).map((word) => word.id);
    const second = pickPlacementWords(words, hashSeed("student-1")).map((word) => word.id);
    const other = pickPlacementWords(words, hashSeed("student-2")).map((word) => word.id);
    expect(first).toEqual(second);
    expect(first).not.toEqual(other);
  });

  it("never repeats a word", () => {
    const ids = pickPlacementWords(pool({ A1: 40, A2: 40, B1: 40 }), 7).map((word) => word.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("tops up from other levels when one level is short", () => {
    const picked = pickPlacementWords(pool({ A1: 3, A2: 40, B1: 40 }), 9);
    expect(picked).toHaveLength(20);
    expect(picked.filter((word) => word.level === "A1")).toHaveLength(3);
  });

  it("returns everything when the pool is smaller than the test", () => {
    expect(pickPlacementWords(pool({ A1: 2, A2: 2, B1: 1 }), 1)).toHaveLength(5);
    expect(pickPlacementWords([], 1)).toEqual([]);
  });

  it("seeded random stays inside [0, 1)", () => {
    const random = seededRandom(123);
    for (let index = 0; index < 1000; index += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("placement scoring", () => {
  it("weights harder words more", () => {
    const result = scorePlacement([
      { level: "A1", correct: true },
      { level: "A2", correct: false },
      { level: "B1", correct: true },
    ]);
    expect(result.score).toBe(4);
    expect(result.total).toBe(6);
    expect(result.percent).toBe(67);
    expect(result.rankKey).toBe("skilled");
  });

  it("handles no answers, all wrong and all right", () => {
    expect(scorePlacement([]).percent).toBe(0);
    expect(scorePlacement([{ level: "A1", correct: false }]).rankKey).toBe("beginner");
    expect(scorePlacement([{ level: "B1", correct: true }]).rankKey).toBe("expert");
  });

  it("reports accuracy per level", () => {
    const result = scorePlacement([
      { level: "A1", correct: true },
      { level: "A1", correct: false },
    ]);
    expect(result.accuracyByLevel.A1).toEqual({ correct: 1, asked: 2 });
    expect(result.accuracyByLevel.B1).toEqual({ correct: 0, asked: 0 });
  });
});

describe("ranks", () => {
  it("maps percentages to ranks at every boundary", () => {
    expect(rankForPercent(0).key).toBe("beginner");
    expect(rankForPercent(19).key).toBe("beginner");
    expect(rankForPercent(20).key).toBe("striver");
    expect(rankForPercent(40).key).toBe("fahem");
    expect(rankForPercent(60).key).toBe("skilled");
    expect(rankForPercent(80).key).toBe("expert");
    expect(rankForPercent(100).key).toBe("expert");
  });

  it("clamps out-of-range values", () => {
    expect(rankForPercent(-5).key).toBe("beginner");
    expect(rankForPercent(500).key).toBe("expert");
  });

  it("suggested weekly targets grow with the rank", () => {
    const targets = RANKS.map((rank) => rank.weeklyTarget);
    expect(targets).toEqual([...targets].sort((a, b) => a - b));
  });
});
