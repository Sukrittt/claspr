import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const limiter = new Ratelimit({
  redis: Redis.fromEnv({ retry: false }),
  limiter: Ratelimit.slidingWindow(10, "10 s"),
  prefix: "@upstash/ratelimit",
  timeout: 1000,
});

/**
 * Returns whether the user is within the limit. Fails open: every caller is already
 * authenticated, so an unreachable Redis should not take the feature down with it.
 */
export async function isWithinRateLimit(userId: string) {
  try {
    return (await limiter.limit(userId)).success;
  } catch (error) {
    console.error("Rate limiter unavailable:", error);
    return true;
  }
}
