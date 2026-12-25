import { describe, expect, it } from "vitest";
import { BoundedRateLimiter } from "./ratelimit";

describe("BoundedRateLimiter", () => {
  it("enforces maxRequests within the sliding window", () => {
    const limiter = new BoundedRateLimiter(2, 60_000, 100);
    expect(limiter.allow("ip-1", 1000)).toBe(true);
    expect(limiter.allow("ip-1", 2000)).toBe(true);
    expect(limiter.allow("ip-1", 3000)).toBe(false);
    expect(limiter.allow("ip-1", 62_000)).toBe(true);
  });

  it("prunes expired buckets when exceeding maxBuckets", () => {
    const limiter = new BoundedRateLimiter(5, 10_000, 5);
    for (let i = 0; i < 5; i++) {
      limiter.allow(`old-${i}`, 0);
    }
    expect(limiter.size).toBe(5);
    limiter.allow("new-1", 20_000);
    expect(limiter.size).toBe(1);
  });
});
