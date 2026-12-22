import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuthorizationPrincipal, hasTrustedOrigin } from "@/lib/session";
import {
  RequestTransitionError,
  transitionCommunityRequest
} from "@/lib/request-transition-service";
import { REQUEST_STATUSES } from "@/lib/request-workflow";

export const runtime = "nodejs";

const transitionSchema = z.object({
  publicReference: z.string().regex(/^P144-[A-F0-9]{10}$/),
  nextStatus: z.enum(REQUEST_STATUSES)
}).strict();

export async function POST(request: NextRequest) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4_000) {
    return NextResponse.json({ error: "La solicitud excede el tamaño permitido." }, { status: 413 });
  }

  const principal = await getCurrentAuthorizationPrincipal();
  if (!principal) {
    return NextResponse.json({ error: "Se requiere una sesión activa." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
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
