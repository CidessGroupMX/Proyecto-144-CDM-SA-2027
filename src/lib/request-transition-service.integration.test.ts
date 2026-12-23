import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "./prisma";
import { RequestTransitionError, transitionCommunityRequest } from "./request-transition-service";
import type { AuthorizationPrincipal } from "./authorization";

const integrationEnabled = Boolean(process.env.DATABASE_URL);

type Fixture = {
  territoryUnitId: string;
  userId: string;
  publicReference: string;
  principal: AuthorizationPrincipal;
};

async function createFixture(): Promise<Fixture> {
  const suffix = randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
  const territory = await prisma.territoryUnit.create({
    data: { polygonCode: `P-${suffix}`, unitCode: `U-${suffix}` }
  });
  const user = await prisma.user.create({
    data: {
      oidcIssuer: `https://integration-${suffix}.example.test`,
      oidcSubject: `subject-${suffix}`,
      status: "ACTIVE"
    }
  });
  const now = new Date();
  await prisma.territoryScope.create({
    data: { userId: user.id, territoryUnitId: territory.id, validFrom: now }
  });
  const publicReference = `P144-${suffix}`;
  await prisma.communityRequest.create({
    data: {
      publicReference,
      territoryUnitId: territory.id,
      category: "PUBLIC_SPACE",
      description: "Synthetic integration fixture for transaction testing."
    }
  });

  return {
    territoryUnitId: territory.id,
    userId: user.id,
    publicReference,
    principal: {
      userId: user.id,
      status: "ACTIVE",
      permissions: ["requests:validate"],
      territoryScopes: [{
        territoryUnitId: territory.id,
        validFrom: now,
        validUntil: null,
        revokedAt: null
      }]
    }
  };
}

async function cleanupFixture(fixture: Fixture): Promise<void> {
  const request = await prisma.communityRequest.findUnique({
    where: { publicReference: fixture.publicReference },
    select: { id: true }
  });
  if (request) {
    await prisma.auditEvent.deleteMany({ where: { resourceId: request.id } });
    await prisma.caseEvent.deleteMany({ where: { requestId: request.id } });
    await prisma.communityRequest.delete({ where: { id: request.id } });
  }
  await prisma.territoryScope.deleteMany({ where: { userId: fixture.userId } });
  await prisma.territoryUnit.delete({ where: { id: fixture.territoryUnitId } });
  await prisma.user.delete({ where: { id: fixture.userId } });
}

describe.skipIf(!integrationEnabled)("request transition PostgreSQL integration", () => {
  const fixtures: Fixture[] = [];

  afterAll(async () => {
    for (const fixture of fixtures) await cleanupFixture(fixture);
    await prisma.$disconnect();
  });

  it("allows exactly one winner for concurrent transitions and writes one event plus one audit", async () => {
    const fixture = await createFixture();
    fixtures.push(fixture);

    const attempts = await Promise.allSettled([
      transitionCommunityRequest({
        publicReference: fixture.publicReference,
        nextStatus: "VALIDATED",
        principal: fixture.principal,
        requestId: "p043-concurrency-a"
      }),
      transitionCommunityRequest({
        publicReference: fixture.publicReference,
        nextStatus: "VALIDATED",
        principal: fixture.principal,
        requestId: "p043-concurrency-b"
      })
    ]);

    expect(attempts.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(attempts.filter(result => result.status === "rejected")).toHaveLength(1);

    const request = await prisma.communityRequest.findUniqueOrThrow({
      where: { publicReference: fixture.publicReference }
    });
    expect(request.status).toBe("VALIDATED");

    const [events, audits] = await Promise.all([
      prisma.caseEvent.count({ where: { requestId: request.id } }),
      prisma.auditEvent.count({
        where: { resource: "community_request", resourceId: request.id }
      })
    ]);
    expect(events).toBe(1);
    expect(audits).toBe(1);
  });

  it("rolls back status and case event if the audit insert fails", async () => {
    const fixture = await createFixture();
    fixtures.push(fixture);
    const invalidActor = randomUUID();

    await expect(
      transitionCommunityRequest({
        publicReference: fixture.publicReference,
        nextStatus: "VALIDATED",
        principal: { ...fixture.principal, userId: invalidActor },
        requestId: "p043-rollback"
      })
    ).rejects.toBeDefined();

    const request = await prisma.communityRequest.findUniqueOrThrow({
      where: { publicReference: fixture.publicReference }
    });
    expect(request.status).toBe("RECEIVED");
    expect(await prisma.caseEvent.count({ where: { requestId: request.id } })).toBe(0);
    expect(await prisma.auditEvent.count({
      where: { resource: "community_request", resourceId: request.id }
    })).toBe(0);
  });

  it("rejects a stale or invalid transition without adding records", async () => {
    const fixture = await createFixture();
    fixtures.push(fixture);

    await transitionCommunityRequest({
      publicReference: fixture.publicReference,
      nextStatus: "VALIDATED",
      principal: fixture.principal
    });

    await expect(
      transitionCommunityRequest({
        publicReference: fixture.publicReference,
        nextStatus: "VALIDATED",
        principal: fixture.principal
      })
    ).rejects.toBeInstanceOf(RequestTransitionError);

    const request = await prisma.communityRequest.findUniqueOrThrow({
      where: { publicReference: fixture.publicReference }
    });
    expect(request.status).toBe("VALIDATED");
    expect(await prisma.caseEvent.count({ where: { requestId: request.id } })).toBe(1);
    expect(await prisma.auditEvent.count({
      where: { resource: "community_request", resourceId: request.id }
    })).toBe(1);
  });
});
