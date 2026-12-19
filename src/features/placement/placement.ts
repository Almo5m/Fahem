import { rankForPercent } from "./ranks";

export const LEVEL_ORDER = ["A1", "A2", "B1"] as const;
export type Level = (typeof LEVEL_ORDER)[number];

export const LEVEL_WEIGHT: Record<Level, number> = { A1: 1, A2: 2, B1: 3 };
export const PLACEMENT_SIZE = 20;
const PLACEMENT_SPLIT: Record<Level, number> = { A1: 7, A2: 7, B1: 6 };

export interface PlacementCandidate {
  id: string;
  level: Level;
}

export interface PlacementAnswer {
  level: Level;
  correct: boolean;
}

export interface PlacementScore {
  score: number;
  total: number;
  percent: number;
  rankKey: string;
  rankLabel: string;
  accuracyByLevel: Record<Level, { correct: number; asked: number }>;
}

/** Small deterministic generator so one student always gets the same test while it is in progress. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

/**
 * Picks the placement words: mostly from the easier levels first, then harder ones,
 * and tops up from any level when a level does not have enough published words.
 */
export function pickPlacementWords<T extends PlacementCandidate>(pool: T[], seed: number, size = PLACEMENT_SIZE): T[] {
  const random = seededRandom(seed);
  const picked: T[] = [];
  const left: T[] = [];

  for (const level of LEVEL_ORDER) {
    const inLevel = shuffle(
      pool.filter((word) => word.level === level),
      random,
    );
    const want = Math.round((PLACEMENT_SPLIT[level] / PLACEMENT_SIZE) * size);
    picked.push(...inLevel.slice(0, want));
    left.push(...inLevel.slice(want));
  }

  const missing = Math.min(size, pool.length) - picked.length;
  if (missing > 0) picked.push(...shuffle(left, random).slice(0, missing));

  return picked.sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));
}

export function scorePlacement(answers: PlacementAnswer[]): PlacementScore {
  const accuracyByLevel = {
    A1: { correct: 0, asked: 0 },
    A2: { correct: 0, asked: 0 },
    B1: { correct: 0, asked: 0 },
  };
  let score = 0;
  let total = 0;

  for (const answer of answers) {
    const weight = LEVEL_WEIGHT[answer.level];
    total += weight;
    accuracyByLevel[answer.level].asked += 1;
    if (answer.correct) {
      score += weight;
      accuracyByLevel[answer.level].correct += 1;
    }
  }

  const percent = total === 0 ? 0 : Math.round((score / total) * 100);
  const rank = rankForPercent(percent);
  return { score, total, percent, rankKey: rank.key, rankLabel: rank.label, accuracyByLevel };
}
