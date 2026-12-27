interface RateLimitBucket {
  timestamps: number[];
}

interface RateLimitOptions {
  namespace: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, RateLimitBucket>();
const MAX_BUCKETS = 2000;

function pruneBuckets(now: number, windowMs: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets.entries()) {
    const fresh = bucket.timestamps.filter((ts) => now - ts < windowMs);
    if (fresh.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = fresh;
    }
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

export function checkRateLimit(
  clientIp: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  pruneBuckets(now, options.windowMs);

  const key = `${options.namespace}:${clientIp}`;
  const bucket = buckets.get(key) ?? { timestamps: [] };
  const validTimestamps = bucket.timestamps.filter(
    (ts) => now - ts < options.windowMs
  );

  if (validTimestamps.length >= options.limit) {
    const oldest = validTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((options.windowMs - (now - oldest)) / 1000)
    );
    buckets.set(key, { timestamps: validTimestamps });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  validTimestamps.push(now);
  buckets.set(key, { timestamps: validTimestamps });

  return {
    allowed: true,
    remaining: Math.max(0, options.limit - validTimestamps.length),
    retryAfterSeconds: 0,
  };
}

export function isAllowedOrigin(headers: Headers): boolean {
  const configured = process.env.ALLOWED_ORIGINS?.trim();
  if (!configured) return true;

  const origin = headers.get("origin")?.trim();
  if (!origin) return true;

  const allowedSet = new Set(
    configured
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  );
  return allowedSet.has(origin);
}
