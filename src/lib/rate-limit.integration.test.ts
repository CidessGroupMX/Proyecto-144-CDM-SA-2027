import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "./prisma";
import { consumeRateLimit } from "./rate-limit";
import { cleanupExpiredRateLimitBuckets } from "./rate-limit-cleanup";

const integrationEnabled = Boolean(process.env.DATABASE_URL);
const originalSecret = process.env.RATE_LIMIT_HMAC_SECRET;
process.env.RATE_LIMIT_HMAC_SECRET ??= randomBytes(32).toString("hex");

describe.skipIf(!integrationEnabled)("PostgreSQL rate-limit integration", () => {
  afterAll(async () => {
    if (originalSecret === undefined) delete process.env.RATE_LIMIT_HMAC_SECRET;
    else process.env.RATE_LIMIT_HMAC_SECRET = originalSecret;
    await prisma.$disconnect();
  });

  it("enforces the limit under concurrent requests without exceeding the threshold", async () => {
    const now = new Date("2026-12-23T12:00:00.000Z");
    const subject = `synthetic-concurrency-${randomBytes(12).toString("hex")}`;
    const decisions = await Promise.all(
      Array.from({ length: 32 }, () =>
        consumeRateLimit({ scope: "integration:concurrency", subject, limit: 7, windowSeconds: 60, now })
      )
    );

    expect(decisions.filter(item => item.allowed)).toHaveLength(7);
    expect(decisions.filter(item => !item.allowed)).toHaveLength(25);
    expect(Math.max(...decisions.map(item => item.count))).toBe(32);
    expect(decisions.every(item => item.remaining >= 0)).toBe(true);
  });

  it("isolates endpoint scopes and UTC windows", async () => {
    const subject = `synthetic-isolation-${randomBytes(12).toString("hex")}`;
    const first = await consumeRateLimit({
      scope: "integration:first", subject, limit: 1, windowSeconds: 60,
      now: new Date("2026-12-23T12:00:00.000Z")
    });
    const otherScope = await consumeRateLimit({
      scope: "integration:second", subject, limit: 1, windowSeconds: 60,
      now: new Date("2026-12-23T12:00:00.000Z")
    });
    const nextWindow = await consumeRateLimit({
      scope: "integration:first", subject, limit: 1, windowSeconds: 60,
      now: new Date("2026-12-23T12:01:00.000Z")
    });

    expect(first.allowed).toBe(true);
    expect(otherScope.allowed).toBe(true);
    expect(nextWindow.allowed).toBe(true);
    expect(nextWindow.count).toBe(1);
  });

  it("supports cleanup dry-run and deletes only expired buckets in bounded batches", async () => {
    const subject = `synthetic-cleanup-${randomBytes(12).toString("hex")}`;
    await consumeRateLimit({
      scope: "integration:cleanup", subject, limit: 2, windowSeconds: 60,
      now: new Date("2026-12-20T12:00:00.000Z")
    });
    const now = new Date("2026-12-23T12:00:00.000Z");
    const beforeAudit = await prisma.auditEvent.count();
    const preview = await cleanupExpiredRateLimitBuckets({ dryRun: true, now, batchSize: 1 });
    expect(preview.dryRun).toBe(true);
    expect(preview.eligible).toBeGreaterThanOrEqual(1);
    expect(preview.deleted).toBe(0);

    const result = await cleanupExpiredRateLimitBuckets({ dryRun: false, now, batchSize: 1 });
    expect(result.deleted).toBeGreaterThanOrEqual(1);
    expect(result.batches).toBeGreaterThanOrEqual(1);
    expect(await prisma.auditEvent.count()).toBe(beforeAudit);
  });
});
