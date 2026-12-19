export const RANKS = [
  { key: "beginner", label: "مبتدئ", minPercent: 0, weeklyTarget: 60 },
  { key: "striver", label: "مجتهد", minPercent: 20, weeklyTarget: 100 },
  { key: "fahem", label: "فاهم", minPercent: 40, weeklyTarget: 150 },
  { key: "skilled", label: "متمكن", minPercent: 60, weeklyTarget: 200 },
  { key: "expert", label: "محترف", minPercent: 80, weeklyTarget: 250 },
] as const;

export type RankKey = (typeof RANKS)[number]["key"];

export function rankForPercent(percent: number): (typeof RANKS)[number] {
  const clamped = Math.min(100, Math.max(0, percent));
  let current: (typeof RANKS)[number] = RANKS[0];
  for (const rank of RANKS) {
    if (clamped >= rank.minPercent) current = rank;
  }
  return current;
}

export function rankByKey(key: string | null | undefined): (typeof RANKS)[number] | null {
  return RANKS.find((rank) => rank.key === key) ?? null;
}
