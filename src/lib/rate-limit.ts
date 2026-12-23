import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

export type RateLimitDecision = {
  allowed: boolean;
  limit: number;
  count: number;
  remaining: number;
  retryAfterSeconds: number;
  windowStart: Date;
};

/**
 * Atomically consumes one request from a fixed UTC window in PostgreSQL.
 * The raw principal/source identifier is never persisted.
 */
export async function consumeRateLimit(input: {
  scope: string;
  subject: string;
  limit: number;
  windowSeconds: number;
  now?: Date;
}): Promise<RateLimitDecision> {
  if (!input.scope || input.scope.length > 100) throw new Error("Invalid rate-limit scope.");
  if (!input.subject || input.subject.length > 500) throw new Error("Invalid rate-limit subject.");
  if (!Number.isSafeInteger(input.limit) || input.limit < 1 || input.limit > 100_000) {
    throw new Error("Invalid rate-limit limit.");
  }
  if (!Number.isSafeInteger(input.windowSeconds) || input.windowSeconds < 1 || input.windowSeconds > 86_400) {
    throw new Error("Invalid rate-limit window.");
  }

  const secret = process.env.RATE_LIMIT_HMAC_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("RATE_LIMIT_HMAC_SECRET must contain at least 32 bytes.");
  }

  const now = input.now ?? new Date();
  const windowMs = input.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);
  const expiresAt = new Date(windowStart.getTime() + windowMs);
  const keyHash = createHmac("sha256", secret)
    .update(`p144:rate-limit:v1:${input.scope}:${input.subject}`, "utf8")
    .digest("hex");

  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO rate_limit_buckets (key_hash, window_start, count, expires_at)
    VALUES (${keyHash}, ${windowStart}, 1, ${expiresAt})
    ON CONFLICT (key_hash, window_start)
    DO UPDATE SET
      count = rate_limit_buckets.count + 1,
      expires_at = EXCLUDED.expires_at
    RETURNING count
  `;

  const count = Number(rows[0]?.count);
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error("PostgreSQL returned an invalid rate-limit counter.");
  }

  return {
    allowed: count <= input.limit,
    limit: input.limit,
    count,
    remaining: Math.max(0, input.limit - count),
    retryAfterSeconds: Math.max(1, Math.ceil((expiresAt.getTime() - now.getTime()) / 1000)),
    windowStart
  };
}
