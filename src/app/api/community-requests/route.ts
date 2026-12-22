import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requestInputSchema } from "@/lib/request-schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || process.env.ENABLE_DEMO_INTAKE !== "true") {
    return NextResponse.json({ error: "El registro de demostración está deshabilitado." }, { status: 503 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) {
    return NextResponse.json({ error: "La solicitud excede el tamaño permitido." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Formato JSON inválido." }, { status: 400 });
  }

  const parsed = requestInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos.", issues: parsed.error.issues.map(issue => ({ path: issue.path, code: issue.code })) }, { status: 400 });
  }

  const input = parsed.data;
  const reference = `P144-${randomBytes(5).toString("hex").toUpperCase()}`;

  try {
    const created = await prisma.$transaction(async tx => {
      const territory = await tx.territoryUnit.upsert({
        where: { polygonCode_unitCode: { polygonCode: input.polygonCode, unitCode: input.unitCode } },
        update: {},
        create: { polygonCode: input.polygonCode, unitCode: input.unitCode, status: "PENDING_VALIDATION" }
      });

      const communityRequest = await tx.communityRequest.create({
        data: {
          publicReference: reference,
          territoryUnitId: territory.id,
          category: input.category,
          description: input.description,
          events: { create: { eventType: "RECEIVED", description: "Solicitud recibida en entorno local de demostración." } }
        },
        select: { publicReference: true, status: true }
      });

      return communityRequest;
    });

    return NextResponse.json({ reference: created.publicReference, status: created.status }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No fue posible guardar la propuesta. Verifica la conexión local a la base de datos." }, { status: 500 });
  }
}
