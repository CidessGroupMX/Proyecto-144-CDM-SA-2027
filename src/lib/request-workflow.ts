export const REQUEST_STATUSES = [
  "RECEIVED",
  "VALIDATED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED"
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

const TRANSITIONS: Partial<Record<RequestStatus, Partial<Record<RequestStatus, string>>>> = {
  RECEIVED: {
    VALIDATED: "requests:validate",
    REJECTED: "requests:reject"
  },
  VALIDATED: {
    ASSIGNED: "requests:assign",
    REJECTED: "requests:reject"
  },
  ASSIGNED: {
    IN_PROGRESS: "requests:work"
  },
  IN_PROGRESS: {
    RESOLVED: "requests:resolve"
  },
  RESOLVED: {
    CLOSED: "requests:close",
    IN_PROGRESS: "requests:reopen"
  }
};

export type TransitionDecision =
  | { allowed: true; requiredPermission: string }
  | { allowed: false; reason: "TRANSITION_NOT_ALLOWED" | "PERMISSION_MISSING" };

export function authorizeRequestTransition(
  current: RequestStatus,
  next: RequestStatus,
  grantedPermissions: readonly string[]
): TransitionDecision {
  const requiredPermission = TRANSITIONS[current]?.[next];
  if (!requiredPermission) {
    return { allowed: false, reason: "TRANSITION_NOT_ALLOWED" };
  }

  if (!grantedPermissions.includes(requiredPermission)) {
    return { allowed: false, reason: "PERMISSION_MISSING" };
  }

  return { allowed: true, requiredPermission };
}
