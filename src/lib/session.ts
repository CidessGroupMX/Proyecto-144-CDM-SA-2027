import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { loadAuthorizationPrincipal } from "@/lib/principal-loader";

export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production" ? "__Host-p144_session" : "p144_session";

export const OIDC_TRANSACTION_COOKIE_NAME =
  process.env.NODE_ENV === "production" ? "__Host-p144_oidc_tx" : "p144_oidc_tx";

export const SESSION_TTL_SECONDS = 8 * 60 * 60;

export function hashOpaqueToken(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function secureCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge
  };
}

export type SessionValidityInput = {
  expiresAt: Date;
  revokedAt: Date | null;
  userStatus: string;
};

/** A session is invalid at the exact expiry instant and whenever revoked or inactive. */
export function isSessionValid(session: SessionValidityInput, now: Date): boolean {
  return (
    session.revokedAt === null &&
    session.expiresAt.getTime() > now.getTime() &&
    session.userStatus === "ACTIVE"
  );
}

export function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const baseUrl = process.env.APP_BASE_URL;
  if (!origin || !baseUrl) return false;

  try {
    return new URL(origin).origin === new URL(baseUrl).origin;
  } catch {
    return false;
  }
}

/**
 * Resolves an opaque server-side session. The browser never supplies roles,
 * permissions, account status, or territorial scopes.
 */
export async function getCurrentAuthorizationPrincipal() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token || token.length < 40 || token.length > 200) return null;

  const now = new Date();
  const session = await prisma.userSession.findUnique({
    where: { tokenHash: hashOpaqueToken(token) },
    select: {
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          oidcIssuer: true,
          oidcSubject: true,
          status: true
        }
      }
    }
  });

  if (
    !session ||
    !isSessionValid(
      {
        expiresAt: session.expiresAt,
        revokedAt: session.revokedAt,
        userStatus: session.user.status
      },
      now
    )
  ) {
    return null;
  }

  return loadAuthorizationPrincipal(
    session.user.oidcIssuer,
    session.user.oidcSubject,
    now
  );
}
