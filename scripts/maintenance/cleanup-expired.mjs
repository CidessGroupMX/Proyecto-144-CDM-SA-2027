import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const batchSize = 500;
const now = new Date();
const oidcCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
const sessionCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
const applyRequested = process.argv.includes("--apply");
const applyAuthorized = process.env.P144_CLEANUP_APPLY === "true";
const apply = applyRequested && applyAuthorized;

async function countExpired() {
  const [rateLimits, oidcTransactions, sessions] = await Promise.all([
    prisma.$queryRaw`SELECT COUNT(*)::int AS count FROM rate_limit_buckets WHERE expires_at <= ${now}`,
    prisma.$queryRaw`SELECT COUNT(*)::int AS count FROM oidc_login_transactions WHERE created_at <= ${oidcCutoff} AND (consumed_at IS NOT NULL OR expires_at <= ${now})`,
    prisma.$queryRaw`SELECT COUNT(*)::int AS count FROM user_sessions WHERE expires_at <= ${sessionCutoff}`
  ]);
  return {
    rateLimitBuckets: Number(rateLimits[0]?.count ?? 0),
    oidcTransactions: Number(oidcTransactions[0]?.count ?? 0),
    sessions: Number(sessions[0]?.count ?? 0)
  };
}

async function deleteExpired() {
  const totals = { rateLimitBuckets: 0, oidcTransactions: 0, sessions: 0 };
  while (true) {
    const count = await prisma.$executeRaw`
      WITH candidates AS (
        SELECT ctid FROM rate_limit_buckets
        WHERE expires_at <= ${now}
        ORDER BY expires_at LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      )
      DELETE FROM rate_limit_buckets AS target
      USING candidates WHERE target.ctid = candidates.ctid
    `;
    totals.rateLimitBuckets += count;
    if (count === 0) break;
  }
  while (true) {
    const count = await prisma.$executeRaw`
      WITH candidates AS (
        SELECT ctid FROM oidc_login_transactions
        WHERE created_at <= ${oidcCutoff}
          AND (consumed_at IS NOT NULL OR expires_at <= ${now})
        ORDER BY created_at LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      )
      DELETE FROM oidc_login_transactions AS target
      USING candidates WHERE target.ctid = candidates.ctid
    `;
    totals.oidcTransactions += count;
    if (count === 0) break;
  }
  while (true) {
    const count = await prisma.$executeRaw`
      WITH candidates AS (
        SELECT ctid FROM user_sessions
        WHERE expires_at <= ${sessionCutoff}
        ORDER BY expires_at LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      )
      DELETE FROM user_sessions AS target
      USING candidates WHERE target.ctid = candidates.ctid
    `;
    totals.sessions += count;
    if (count === 0) break;
  }
  return totals;
}

try {
  const eligible = await countExpired();
  console.log(JSON.stringify({
    mode: apply ? "apply" : "dry-run",
    retention: { oidcTransactionsDays: 7, sessionsAfterExpiryDays: 30 },
    eligible
  }));
  if (apply) {
    const deleted = await deleteExpired();
    console.log(JSON.stringify({ deleted }));
  } else if (applyRequested && !applyAuthorized) {
    throw new Error("Destructive cleanup requested without P144_CLEANUP_APPLY=true.");
  }
} finally {
  await prisma.$disconnect();
}
