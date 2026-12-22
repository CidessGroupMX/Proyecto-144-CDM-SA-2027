import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  OIDC_TRANSACTION_COOKIE_NAME,
  secureCookieOptions
} from "@/lib/session";
import { buildAuthorizationUrl } from "@/lib/oidc";

export const runtime = "nodejs";

export async function GET() {
  try {
    const state = randomBytes(32).toString("base64url");
    const nonce = randomBytes(32).toString("base64url");
    const codeVerifier = randomBytes(32).toString("base64url");
    const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
    const transactionId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    await prisma.oidcLoginTransaction.deleteMany({
      where: { expiresAt: { lt: now } }
    });

    await prisma.userSession.deleteMany({
      where: { expiresAt: { lt: now } }
    });

    await prisma.oidcLoginTransaction.create({
      data: {
        id: transactionId,
        stateHash: createHash("sha256").update(state).digest("hex"),
        nonce,
        codeVerifier,
        expiresAt
      }
    });

    const authorizationUrl = await buildAuthorizationUrl({ state, nonce, codeChallenge });
    const response = NextResponse.redirect(authorizationUrl);
    response.cookies.set(
      OIDC_TRANSACTION_COOKIE_NAME,
      transactionId,
      secureCookieOptions(5 * 60)
    );
    return response;
  } catch {
    return NextResponse.json(
      { error: "El inicio de sesión no está disponible. Verifica la configuración OIDC del servidor." },
      { status: 503 }
    );
  }
}
