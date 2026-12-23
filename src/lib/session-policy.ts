export type SessionValidityInput = {
  expiresAt: Date;
  revokedAt: Date | null;
  userStatus: string;
};

/**
 * Central session policy: expiry is exclusive, revocation is immediate, and
 * sessions belonging to non-active accounts are never authorized.
 */
export function isSessionValid(session: SessionValidityInput, now: Date): boolean {
  return (
    session.revokedAt === null &&
    session.expiresAt.getTime() > now.getTime() &&
    session.userStatus === "ACTIVE"
  );
}
