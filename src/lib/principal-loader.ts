import { prisma } from "@/lib/prisma";
import type { AuthorizationPrincipal } from "@/lib/authorization";

const VALID_STATUSES = new Set<AuthorizationPrincipal["status"]>([
  "ACTIVE",
  "PENDING",
  "SUSPENDED",
  "DISABLED"
]);

/**
 * Resolves an already-provisioned local account from a verified OIDC identity.
 * The caller must pass issuer and subject obtained from a validated ID token,
 * never values supplied by an untrusted browser payload.
 */
export async function loadAuthorizationPrincipal(
  oidcIssuer: string,
  oidcSubject: string,
  now = new Date()
): Promise<AuthorizationPrincipal | null> {
  const user = await prisma.user.findUnique({
    where: { oidcIssuer_oidcSubject: { oidcIssuer, oidcSubject } },
    select: {
      id: true,
      status: true,
      roleAssignments: {
        where: {
          revokedAt: null,
          validFrom: { lte: now },
          OR: [{ validUntil: null }, { validUntil: { gt: now } }]
        },
        select: {
          role: {
            select: {
              permissions: {
                select: { permission: { select: { code: true } } }
              }
            }
          }
        }
      },
      territoryScopes: {
        where: {
          revokedAt: null,
          validFrom: { lte: now },
          OR: [{ validUntil: null }, { validUntil: { gt: now } }]
        },
        select: {
          territoryUnitId: true,
          validFrom: true,
          validUntil: true,
          revokedAt: true
        }
      }
    }
  });

  if (!user || !VALID_STATUSES.has(user.status as AuthorizationPrincipal["status"])) {
    return null;
  }

  const permissions = new Set<string>();
  for (const assignment of user.roleAssignments) {
    for (const rolePermission of assignment.role.permissions) {
      permissions.add(rolePermission.permission.code);
    }
  }

  return {
    userId: user.id,
    status: user.status as AuthorizationPrincipal["status"],
    permissions: [...permissions],
    territoryScopes: user.territoryScopes
  };
}
