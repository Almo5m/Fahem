/**
 * Sliding-window limiter kept in memory.
 * On Vercel each server instance has its own memory, so this is a brake against scripts and button mashing,
 * not a hard guarantee. Supabase applies its own limits to sign-in and sign-up on top of this.
 */
const hits = new Map<string, number[]>();
const MAX_KEYS = 5000;

export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) {
    for (const [name, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(name);
      if (hits.size <= MAX_KEYS / 2) break;
    }
  }
  return true;
}

export function resetRateLimits(): void {
  hits.clear();
}
