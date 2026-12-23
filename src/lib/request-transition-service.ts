import type { RequestStatus as DbRequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authorize, type AuthorizationPrincipal } from "@/lib/authorization";
import { writeAuditEvent } from "@/lib/audit";
import {
  authorizeRequestTransition,
  type RequestStatus
} from "@/lib/request-workflow";

export class RequestTransitionError extends Error {
  constructor(
    public readonly code:
      | "REQUEST_NOT_FOUND"
      | "PRINCIPAL_INACTIVE"
      | "TRANSITION_NOT_ALLOWED"
      | "PERMISSION_MISSING"
      | "TERRITORY_SCOPE_MISSING"
      | "CONCURRENT_MODIFICATION",
    message: string
  ) {
    super(message);
    this.name = "RequestTransitionError";
  }
}

/**
 * Atomically updates a request, appends its case event, and writes its audit event.
 * The principal must come from a verified server-side identity/session boundary.
 * Never call this function with a principal assembled from client input.
 */
export async function transitionCommunityRequest(input: {
  publicReference: string;
  nextStatus: RequestStatus;
  principal: AuthorizationPrincipal;
  requestId?: string;
}): Promise<{ publicReference: string; previousStatus: RequestStatus; status: RequestStatus }> {
  return prisma.$transaction(async tx => {
    const current = await tx.communityRequest.findUnique({
      where: { publicReference: input.publicReference },
      select: {
        id: true,
        publicReference: true,
        status: true,
        territoryUnitId: true
      }
    });

    if (!current) {
      throw new RequestTransitionError("REQUEST_NOT_FOUND", "No existe la solicitud indicada.");
    }

    const decision = authorizeRequestTransition(
      current.status as RequestStatus,
      input.nextStatus,
      input.principal.permissions
    );

    if (!decision.allowed) {
      throw new RequestTransitionError(
        decision.reason,
        decision.reason === "PERMISSION_MISSING"
          ? "El actor no cuenta con el permiso requerido."
          : "La transición solicitada no está permitida."
      );
    }

    const scopeDecision = authorize(input.principal, {
      permission: decision.requiredPermission,
      territoryUnitId: current.territoryUnitId,
      requiresTerritory: true
    });

    if (!scopeDecision.allowed) {
      throw new RequestTransitionError(
        scopeDecision.reason,
        "El actor no tiene alcance territorial vigente para esta solicitud."
      );
    }

    const update = await tx.communityRequest.updateMany({
      where: {
        id: current.id,
        status: current.status as DbRequestStatus
      },
      data: { status: input.nextStatus as DbRequestStatus }
    });

    if (update.count !== 1) {
      throw new RequestTransitionError(
        "CONCURRENT_MODIFICATION",
        "La solicitud cambió durante la operación; vuelve a consultar su estado."
      );
    }

    await tx.caseEvent.create({
      data: {
        requestId: current.id,
        eventType: `STATUS_${input.nextStatus}`,
        description: `Estado actualizado de ${current.status} a ${input.nextStatus}.`,
        actorRef: input.principal.userId
      }
    });

    await writeAuditEvent(tx, {
      actorUserId: input.principal.userId,
      action: "community_request.transition",
      resource: "community_request",
      resourceId: current.id,
      outcome: "SUCCESS",
      reasonCode: decision.requiredPermission,
      requestId: input.requestId
    });

    return {
      publicReference: current.publicReference,
      previousStatus: current.status as RequestStatus,
      status: input.nextStatus
    };
  });
}
