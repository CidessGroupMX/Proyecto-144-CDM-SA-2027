CREATE TABLE "users" (
  "id" UUID NOT NULL,
  "oidc_issuer" VARCHAR(500) NOT NULL,
  "oidc_subject" VARCHAR(255) NOT NULL,
  "status" VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  "display_label" VARCHAR(120),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_oidc_issuer_oidc_subject_key" ON "users"("oidc_issuer", "oidc_subject");
CREATE INDEX "users_status_idx" ON "users"("status");

CREATE TABLE "roles" (
  "id" UUID NOT NULL,
  "code" VARCHAR(64) NOT NULL,
  "description" VARCHAR(300) NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

CREATE TABLE "permissions" (
  "id" UUID NOT NULL,
  "code" VARCHAR(100) NOT NULL,
  "description" VARCHAR(300) NOT NULL,
  CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

CREATE TABLE "role_permissions" (
  "role_id" UUID NOT NULL,
  "permission_id" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id", "permission_id"),
  CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "user_roles" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "role_id" UUID NOT NULL,
  "assigned_by" UUID,
  "valid_from" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "valid_until" TIMESTAMPTZ(6),
  "revoked_at" TIMESTAMPTZ(6),
  CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "user_roles_user_id_revoked_at_valid_until_idx" ON "user_roles"("user_id", "revoked_at", "valid_until");

CREATE TABLE "territory_scopes" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "territory_unit_id" UUID NOT NULL,
  "granted_by" UUID,
  "valid_from" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "valid_until" TIMESTAMPTZ(6),
  "revoked_at" TIMESTAMPTZ(6),
  CONSTRAINT "territory_scopes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "territory_scopes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "territory_scopes_territory_unit_id_fkey" FOREIGN KEY ("territory_unit_id") REFERENCES "territory_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "territory_scopes_user_id_territory_unit_id_valid_from_key" ON "territory_scopes"("user_id", "territory_unit_id", "valid_from");
CREATE INDEX "territory_scopes_user_id_revoked_at_valid_until_idx" ON "territory_scopes"("user_id", "revoked_at", "valid_until");

CREATE TABLE "audit_events" (
  "id" UUID NOT NULL,
  "actor_user_id" UUID,
  "action" VARCHAR(100) NOT NULL,
  "resource" VARCHAR(100) NOT NULL,
  "resource_id" VARCHAR(100),
  "outcome" VARCHAR(24) NOT NULL,
  "reason_code" VARCHAR(80),
  "request_id" VARCHAR(100),
  "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "audit_events_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "audit_events_actor_user_id_occurred_at_idx" ON "audit_events"("actor_user_id", "occurred_at");
CREATE INDEX "audit_events_resource_resource_id_occurred_at_idx" ON "audit_events"("resource", "resource_id", "occurred_at");
