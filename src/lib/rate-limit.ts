export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  consume(key: string): Promise<RateLimitResult>;
}

const MAX_KEYS = 1000;

function trimHitStore(
  hits: Map<string, number[]>,
  now: number,
  windowMs: number,
): void {
  if (hits.size <= MAX_KEYS) return;
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= windowMs)) hits.delete(key);
  }
  // Still over the cap: drop the oldest-inserted keys so memory stays bounded.
  for (const key of hits.keys()) {
    if (hits.size <= MAX_KEYS) break;
    hits.delete(key);
  }
}

/** Per-instance sliding window; resets on cold start. Swap for a shared store later. */
export function createInMemoryRateLimiter(
  limit: number,
  windowMs: number,
): RateLimiter {
  const hits = new Map<string, number[]>();

  return {
    async consume(key) {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

      if (recent.length >= limit) {
        hits.set(key, recent);
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000),
        };
      }

      recent.push(now);
      hits.set(key, recent);
      trimHitStore(hits, now, windowMs);
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
