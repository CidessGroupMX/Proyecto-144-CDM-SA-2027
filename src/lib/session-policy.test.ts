import { describe, expect, it } from "vitest";
import { isSessionValid } from "@/lib/session-policy";

const now = new Date("2026-12-22T20:00:00.000Z");
const validSession = () => ({
  expiresAt: new Date("2026-12-22T21:00:00.000Z"),
  revokedAt: null,
  userStatus: "ACTIVE"
});

describe("server-side session validity policy", () => {
  it("accepts an active, unrevoked session before expiry", () => {
    expect(isSessionValid(validSession(), now)).toBe(true);
  });

  it("rejects a session at the exact expiry instant", () => {
    expect(
      isSessionValid({ ...validSession(), expiresAt: now }, now)
    ).toBe(false);
  });

  it("rejects an expired session", () => {
    expect(
      isSessionValid(
        { ...validSession(), expiresAt: new Date(now.getTime() - 1) },
        now
      )
    ).toBe(false);
  });

  it("rejects a revoked session even when its expiry is in the future", () => {
    expect(
      isSessionValid(
        { ...validSession(), revokedAt: new Date(now.getTime() - 1) },
        now
      )
    ).toBe(false);
  });

  it.each(["PENDING", "SUSPENDED", "DISABLED", ""])(
    "rejects a session for account status %s",
    userStatus => {
      expect(isSessionValid({ ...validSession(), userStatus }, now)).toBe(false);
    }
  );

  it("does not treat a future revocation timestamp as already revoked", () => {
    expect(
      isSessionValid(
        { ...validSession(), revokedAt: new Date(now.getTime() + 1) },
        now
      )
    ).toBe(false);
  });
});
