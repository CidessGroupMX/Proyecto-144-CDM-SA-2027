import { prisma } from "@/lib/prisma";

export type CleanupResult = {
  dryRun: boolean;
  eligible: number;
  deleted: number;
  batches: number;
};

/**
 * Removes only expired rate-limit buckets. A scheduler must invoke this
 * function with dryRun=true first; no HTTP maintenance endpoint is exposed.
 * SKIP LOCKED makes concurrent workers safe without long table locks.
 */
export async function cleanupExpiredRateLimitBuckets(input: {
  dryRun: boolean;
  now?: Date;
  batchSize?: number;
}): Promise<CleanupResult> {
  const now = input.now ?? new Date();
  const batchSize = input.batchSize ?? 500;
  if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > 5_000) {
    throw new Error("Cleanup batch size must be between 1 and 5000.");
  }

  const eligibleRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint AS count
    FROM rate_limit_buckets
    WHERE expires_at <= ${now}
  `;
  const eligible = Number(eligibleRows[0]?.count ?? 0);
  if (input.dryRun) return { dryRun: true, eligible, deleted: 0, batches: 0 };

  let deleted = 0;
  let batches = 0;
  while (true) {
    const batchDeleted = await prisma.$executeRaw`
      WITH candidates AS (
        SELECT ctid
        FROM rate_limit_buckets
        WHERE expires_at <= ${now}
        ORDER BY expires_at
        LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      )
      DELETE FROM rate_limit_buckets AS bucket
      USING candidates
      WHERE bucket.ctid = candidates.ctid
    `;
    if (batchDeleted === 0) break;
    deleted += batchDeleted;
    batches += 1;
  }

  return { dryRun: false, eligible, deleted, batches };
}
