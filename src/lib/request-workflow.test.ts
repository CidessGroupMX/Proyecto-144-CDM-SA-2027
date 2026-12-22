import { describe, expect, it } from "vitest";
import { authorizeRequestTransition } from "./request-workflow";

describe("authorizeRequestTransition", () => {
  it("allows a transition only with its explicit permission", () => {
    expect(authorizeRequestTransition("RECEIVED", "VALIDATED", ["requests:validate"]))
      .toEqual({ allowed: true, requiredPermission: "requests:validate" });
  });

  it("denies a valid transition when permission is missing", () => {
    expect(authorizeRequestTransition("VALIDATED", "ASSIGNED", ["requests:read"]))
      .toEqual({ allowed: false, reason: "PERMISSION_MISSING" });
  });

  it("denies skipped and terminal-state transitions", () => {
    expect(authorizeRequestTransition("RECEIVED", "IN_PROGRESS", ["requests:work"]))
      .toEqual({ allowed: false, reason: "TRANSITION_NOT_ALLOWED" });
    expect(authorizeRequestTransition("CLOSED", "IN_PROGRESS", ["requests:reopen"]))
      .toEqual({ allowed: false, reason: "TRANSITION_NOT_ALLOWED" });
  });

  it("requires an explicit reopen permission after resolution", () => {
    expect(authorizeRequestTransition("RESOLVED", "IN_PROGRESS", ["requests:resolve"]))
      .toEqual({ allowed: false, reason: "PERMISSION_MISSING" });
    expect(authorizeRequestTransition("RESOLVED", "IN_PROGRESS", ["requests:reopen"]))
      .toEqual({ allowed: true, requiredPermission: "requests:reopen" });
  });
});
