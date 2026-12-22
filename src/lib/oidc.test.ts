import { describe, expect, it } from "vitest";
import { assertOidcIdentityClaims } from "@/lib/oidc";

const validClaims = () => ({
  iss: "https://identity.example.test",
  aud: "proyecto-144-client",
  sub: "subject-123",
  nonce: "expected-nonce",
  exp: 1_900_000_000,
  iat: 1_899_999_000
});

describe("OIDC identity claim validation", () => {
  it("accepts a valid single-audience identity token", () => {
    expect(() =>
      assertOidcIdentityClaims(validClaims(), "expected-nonce", "proyecto-144-client")
    ).not.toThrow();
  });

  it("rejects a nonce that does not match the login transaction", () => {
    expect(() =>
      assertOidcIdentityClaims(validClaims(), "different-nonce", "proyecto-144-client")
    ).toThrow("OIDC ID token claims are invalid.");
  });

  it("rejects a missing, empty, or oversized subject", () => {
    for (const sub of [undefined, "", "s".repeat(256)]) {
      const claims = { ...validClaims(), sub };
      expect(() =>
        assertOidcIdentityClaims(claims, "expected-nonce", "proyecto-144-client")
      ).toThrow("OIDC ID token claims are invalid.");
    }
  });

  it("requires numeric exp and iat claims", () => {
    for (const patch of [{ exp: undefined }, { iat: undefined }, { exp: "later" }, { iat: "now" }]) {
      const claims = { ...validClaims(), ...patch };
      expect(() =>
        assertOidcIdentityClaims(claims, "expected-nonce", "proyecto-144-client")
      ).toThrow("OIDC ID token claims are invalid.");
    }
  });

  it("requires azp to identify this client when multiple audiences are present", () => {
    const claims = { ...validClaims(), aud: ["proyecto-144-client", "another-client"] };
    expect(() =>
      assertOidcIdentityClaims(claims, "expected-nonce", "proyecto-144-client")
    ).toThrow("OIDC ID token claims are invalid.");
    expect(() =>
      assertOidcIdentityClaims(
        { ...claims, azp: "another-client" },
        "expected-nonce",
        "proyecto-144-client"
      )
    ).toThrow("OIDC ID token claims are invalid.");
    expect(() =>
      assertOidcIdentityClaims(
        { ...claims, azp: "proyecto-144-client" },
        "expected-nonce",
        "proyecto-144-client"
      )
    ).not.toThrow();
  });

  it("rejects an azp claim that names a different client", () => {
    expect(() =>
      assertOidcIdentityClaims(
        { ...validClaims(), azp: "another-client" },
        "expected-nonce",
        "proyecto-144-client"
      )
    ).toThrow("OIDC ID token claims are invalid.");
  });
});
