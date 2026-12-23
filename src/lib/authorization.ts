export type AuthorizationPrincipal = {
  userId: string;
  status: "ACTIVE" | "PENDING" | "SUSPENDED" | "DISABLED";
  permissions: readonly string[];
  territoryScopes: readonly {
    territoryUnitId: string;
    validFrom: Date;
    validUntil: Date | null;
    revokedAt: Date | null;
  }[];
};

export type AuthorizationRequest = {
  permission: string;
  territoryUnitId?: string;
  /** Set for resources whose access must always be territorially scoped. */
  requiresTerritory?: boolean;
  now?: Date;
};

export type AuthorizationDecision =
  | { allowed: true; reason: "PERMISSION_AND_SCOPE_GRANTED" }
  | { allowed: false; reason: "PRINCIPAL_INACTIVE" | "PERMISSION_MISSING" | "TERRITORY_SCOPE_MISSING" };

export function authorize(
  principal: AuthorizationPrincipal | null,
  request: AuthorizationRequest
): AuthorizationDecision {
  if (!principal || principal.status !== "ACTIVE") {
    return { allowed: false, reason: "PRINCIPAL_INACTIVE" };
  }

  if (!principal.permissions.includes(request.permission)) {
    return { allowed: false, reason: "PERMISSION_MISSING" };
  }

  const requiresTerritory = request.requiresTerritory === true || request.permission.startsWith("requests:");
  if (!request.territoryUnitId) {
    return requiresTerritory
      ? { allowed: false, reason: "TERRITORY_SCOPE_MISSING" }
      : { allowed: true, reason: "PERMISSION_AND_SCOPE_GRANTED" };
  }

  const now = request.now ?? new Date();
  const hasScope = principal.territoryScopes.some(scope =>
    scope.territoryUnitId === request.territoryUnitId &&
    scope.revokedAt === null &&
    scope.validFrom.getTime() <= now.getTime() &&
    (scope.validUntil === null || scope.validUntil.getTime() > now.getTime())
  );

  return hasScope
    ? { allowed: true, reason: "PERMISSION_AND_SCOPE_GRANTED" }
    : { allowed: false, reason: "TERRITORY_SCOPE_MISSING" };
}
