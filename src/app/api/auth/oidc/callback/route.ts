import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { exchangeCodeAndVerifyIdToken } from "@/lib/oidc";
import {
  hashOpaqueToken,
  OIDC_TRANSACTION_COOKIE_NAME,
  secureCookieOptions,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS
} from "@/lib/session";

export const runtime = "nodejs";

function fail(status: number, message: string) {
  const response = NextResponse.json({ error: message }, { status });
  response.cookies.delete(OIDC_TRANSACTION_COOKIE_NAME);
  return response;
}

export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const providerError = request.nextUrl.searchParams.get("error");
  const transactionId = request.cookies.get(OIDC_TRANSACTION_COOKIE_NAME)?.value;

  if (providerError) return fail(401, "El proveedor de identidad rechazó el inicio de sesión.");
  if (!state || !code || !transactionId) return fail(400, "La respuesta de autenticación está incompleta.");

  try {
    const now = new Date();
    const transaction = await prisma.oidcLoginTransaction.findUnique({
      where: { id: transactionId },
      select: { stateHash: true, nonce: true, codeVerifier: true, expiresAt: true, consumedAt: true }
    });

    const receivedStateHash = createHash("sha256").update(state).digest("hex");
    if (
      !transaction ||
      transaction.consumedAt !== null ||
      transaction.expiresAt.getTime() <= now.getTime() ||
      transaction.stateHash !== receivedStateHash
    ) {
      return fail(400, "La transacción de autenticación expiró o no es válida.");
    }

    const consumed = await prisma.oidcLoginTransaction.updateMany({
      where: {
        id: transactionId,
        stateHash: receivedStateHash,
        consumedAt: null,
        expiresAt: { gt: now }
      },
      data: { consumedAt: now }
    });
    if (consumed.count !== 1) return fail(400, "La transacción de autenticación ya fue utilizada.");

    const identity = await exchangeCodeAndVerifyIdToken({
      code,
      codeVerifier: transaction.codeVerifier,
      nonce: transaction.nonce
    });

    const user = await prisma.user.findUnique({
      where: { oidcIssuer_oidcSubject: { oidcIssuer: identity.issuer, oidcSubject: identity.subject } },
      select: { id: true, status: true }
    });

    // No self-registration: an administrator must provision and activate accounts.
    if (!user || user.status !== "ACTIVE") {
      return fail(403, "La cuenta no está provisionada o no se encuentra activa.");
    }

    const sessionToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
    await prisma.userSession.create({
      data: {
        userId: user.id,
        tokenHash: hashOpaqueToken(sessionToken),
        expiresAt
      }
    });

    const appBaseUrl = process.env.APP_BASE_URL;
    if (!appBaseUrl) throw new Error("APP_BASE_URL is not configured.");

    const response = NextResponse.redirect(new URL("/", appBaseUrl));
    response.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      { ...secureCookieOptions(SESSION_TTL_SECONDS), expires: expiresAt }
    );
    response.cookies.delete(OIDC_TRANSACTION_COOKIE_NAME);
    return response;
  } catch {
    return fail(401, "No fue posible validar la respuesta del proveedor de identidad.");
  }
}
