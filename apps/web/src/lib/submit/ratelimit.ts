/*
 * Bounded sliding-window rate limiter.
 * Adapted from GetFoss apps/web/lib/ratelimit.ts
 * MIT License — Copyright (c) 2026 Nitheesh Rajendran and Setups Works
 */

export const MAX_RATE_BUCKETS = 5000;

export class BoundedRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxBuckets: number;

  constructor(
    maxRequests = 20,
    windowMs = 60_000,
    maxBuckets = MAX_RATE_BUCKETS,
  ) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.maxBuckets = maxBuckets;
  }

  allow(key: string, now = Date.now()): boolean {
    const recent = (this.buckets.get(key) ?? []).filter(
      (t) => now - t < this.windowMs,
    );
    if (recent.length >= this.maxRequests) {
      this.buckets.set(key, recent);
      return false;
    }
    recent.push(now);
    this.buckets.set(key, recent);

    if (this.buckets.size > this.maxBuckets) {
      for (const [k, v] of this.buckets) {
        if (!v.some((t) => now - t < this.windowMs)) {
          this.buckets.delete(k);
        }
      }
      // Hard cap fallback if all entries are still active
      if (this.buckets.size > this.maxBuckets) {
        const overflow = this.buckets.size - this.maxBuckets;
        let removed = 0;
        for (const k of this.buckets.keys()) {
          this.buckets.delete(k);
          removed += 1;
          if (removed >= overflow) break;
        }
      }
    }

    return true;
  }

  get size(): number {
    return this.buckets.size;
  }
}
