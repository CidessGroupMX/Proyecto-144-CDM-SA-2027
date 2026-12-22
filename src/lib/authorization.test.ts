import { describe, expect, it } from "vitest";
import { authorize, type AuthorizationPrincipal } from "./authorization";

const now = new Date("2026-12-22T12:00:00.000Z");
const activePrincipal: AuthorizationPrincipal = {
  userId: "user-1",
  status: "ACTIVE",
  permissions: ["requests:read", "dashboard:read"],
  territoryScopes: [{
    territoryUnitId: "territory-1",
    validFrom: new Date("2026-12-01T00:00:00.000Z"),
    validUntil: new Date("2027-01-01T00:00:00.000Z"),
    revokedAt: null
  }]
};

describe("authorize", () => {
  it("denies unauthenticated and inactive principals", () => {
    expect(authorize(null, { permission: "requests:read" }).allowed).toBe(false);
    expect(authorize({ ...activePrincipal, status: "SUSPENDED" }, { permission: "requests:read" }).reason)
      .toBe("PRINCIPAL_INACTIVE");
  });

  it("denies permissions not explicitly granted", () => {
    expect(authorize(activePrincipal, { permission: "requests:delete" }).reason)
      .toBe("PERMISSION_MISSING");
  });

  it("allows a non-territorial permission without a territory identifier", () => {
    expect(authorize(activePrincipal, { permission: "dashboard:read", now }).allowed).toBe(true);
  });

  it("requires a territory identifier for territorial operations", () => {
    expect(authorize(activePrincipal, {
      permission: "requests:read",
      requiresTerritory: true,
      now
    }).reason).toBe("TERRITORY_SCOPE_MISSING");
  });

  it("allows only an active, in-date territorial scope", () => {
    expect(authorize(activePrincipal, {
      permission: "requests:read",
      territoryUnitId: "territory-1",
      requiresTerritory: true,
      now
    }).allowed).toBe(true);
    expect(authorize(activePrincipal, {
      permission: "requests:read",
      territoryUnitId: "territory-2",
      requiresTerritory: true,
      now
    }).reason).toBe("TERRITORY_SCOPE_MISSING");
  });

  it("denies expired and revoked territorial scopes", () => {
    const expired = { ...activePrincipal, territoryScopes: [{
      ...activePrincipal.territoryScopes[0],
      validUntil: new Date("2026-12-20T00:00:00.000Z")
    }] };
    const revoked = { ...activePrincipal, territoryScopes: [{
      ...activePrincipal.territoryScopes[0],
      revokedAt: new Date("2026-12-21T00:00:00.000Z")
    }] };
    expect(authorize(expired, {
      permission: "requests:read",
      territoryUnitId: "territory-1",
      requiresTerritory: true,
      now
    }).allowed).toBe(false);
    expect(authorize(revoked, {
      permission: "requests:read",
      territoryUnitId: "territory-1",
      requiresTerritory: true,
      now
    }).allowed).toBe(false);
  });
});
