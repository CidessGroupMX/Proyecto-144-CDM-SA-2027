import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuthorizationPrincipal, hasTrustedOrigin } from "@/lib/session";
import {
  RequestTransitionError,
  transitionCommunityRequest
} from "@/lib/request-transition-service";
import { REQUEST_STATUSES } from "@/lib/request-workflow";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

async function readBoundedBody(request: Request, maxBytes: number): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

const transitionSchema = z.object({
  publicReference: z.string().regex(/^P144-[A-F0-9]{10}$/),
  nextStatus: z.enum(REQUEST_STATUSES)
}).strict();

export async function POST(request: NextRequest) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 4_000) {
    return NextResponse.json({ error: "La solicitud excede el tamaño permitido." }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await readBoundedBody(request, 4_000);
  } catch {
    return NextResponse.json({ error: "La solicitud excede el tamaño permitido." }, { status: 413 });
  }

  const principal = await getCurrentAuthorizationPrincipal();
  if (!principal) {
    return NextResponse.json({ error: "Se requiere una sesión activa." }, { status: 401 });
  }

  // Provisional server-side quota. The principal ID is HMACed before storage.
  // If PostgreSQL or the HMAC secret is unavailable, do not execute mutations.
  let rateLimit: Awaited<ReturnType<typeof consumeRateLimit>>;
  try {
    rateLimit = await consumeRateLimit({
      scope: "community-requests:transition",
      subject: principal.userId,
      limit: 30,
      windowSeconds: 60
    });
  } catch {
    return NextResponse.json(
      { error: "El control de solicitudes no está disponible temporalmente." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Se alcanzó el límite temporal de solicitudes." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "Cache-Control": "no-store"
        }
      }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ error: "Formato JSON inválido." }, { status: 400 });
  }

  const parsed = transitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  try {
    const result = await transitionCommunityRequest({
      ...parsed.data,
      principal,
      requestId: request.headers.get("x-request-id")?.slice(0, 100) ?? undefined
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof RequestTransitionError) {
      const status =
        error.code === "REQUEST_NOT_FOUND" ? 404 :
        error.code === "CONCURRENT_MODIFICATION" || error.code === "TRANSITION_NOT_ALLOWED" ? 409 :
        403;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    return NextResponse.json({ error: "No fue posible actualizar la solicitud." }, { status: 500 });
  }
}
