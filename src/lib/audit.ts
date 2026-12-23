import type { Prisma } from "@prisma/client";

export type AuditEventInput = {
  actorUserId?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  outcome: "SUCCESS" | "DENIED" | "FAILURE";
  reasonCode?: string | null;
  requestId?: string | null;
};

/**
 * Writes a minimal audit record inside the caller's transaction.
 * Never pass access tokens, secrets, citizen descriptions, or unnecessary PII.
 * Application/database permissions must prevent UPDATE and DELETE on audit_events.
 */
export async function writeAuditEvent(
  tx: Prisma.TransactionClient,
  input: AuditEventInput
): Promise<void> {
  await tx.auditEvent.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      outcome: input.outcome,
      reasonCode: input.reasonCode ?? null,
      requestId: input.requestId ?? null
    }
  });
}
