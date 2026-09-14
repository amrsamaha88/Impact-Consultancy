import "server-only";

/// Minimal in-memory sliding-window-ish rate limiter (fixed window per
/// key). Good enough for a single-process deployment; if this app is ever
/// horizontally scaled, swap this for a shared store (Redis/Upstash) —
/// the call sites (auth actions, /api/ask, cron routes) don't need to
/// change, just this module's internals. See SECURITY.md.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Opportunistic cleanup so the map doesn't grow unbounded in a long-lived
// dev/small-deployment process.
let lastSweep = Date.now();
function sweep() {
  const now = Date.now();
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  sweep();
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return {
    allowed: true,
    remaining: limit - bucket.count,
    resetAt: bucket.resetAt,
  };
}

/// Common presets used across the app.
export const RATE_LIMITS = {
  login: { limit: 8, windowMs: 15 * 60 * 1000 },
  register: { limit: 5, windowMs: 60 * 60 * 1000 },
  askImpactAi: { limit: 20, windowMs: 60 * 60 * 1000 },
  cronPipeline: { limit: 6, windowMs: 60 * 60 * 1000 },
} as const;
