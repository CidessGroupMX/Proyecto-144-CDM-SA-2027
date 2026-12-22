CREATE TYPE "RequestStatus" AS ENUM ('RECEIVED', 'VALIDATED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED');
CREATE TYPE "RequestCategory" AS ENUM ('COMMUNITY_INFRASTRUCTURE', 'PUBLIC_SPACE', 'ENVIRONMENT', 'ACCESSIBILITY', 'COMMUNITY_ACTIVITY', 'OTHER');

CREATE TABLE "territory_units" (
  "id" UUID NOT NULL,
  "polygon_code" VARCHAR(32) NOT NULL,
  "unit_code" VARCHAR(32) NOT NULL,
  "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING_VALIDATION',
  "source_version" VARCHAR(100),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "territory_units_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "territory_units_polygon_code_unit_code_key" ON "territory_units"("polygon_code", "unit_code");

CREATE TABLE "community_requests" (
  "id" UUID NOT NULL,
  "public_reference" VARCHAR(24) NOT NULL,
  "territory_unit_id" UUID NOT NULL,
  "category" "RequestCategory" NOT NULL,
  "description" VARCHAR(2000) NOT NULL,
  "status" "RequestStatus" NOT NULL DEFAULT 'RECEIVED',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "community_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "community_requests_territory_unit_id_fkey" FOREIGN KEY ("territory_unit_id") REFERENCES "territory_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "community_requests_public_reference_key" ON "community_requests"("public_reference");
CREATE INDEX "community_requests_territory_unit_id_created_at_idx" ON "community_requests"("territory_unit_id", "created_at");
CREATE INDEX "community_requests_status_created_at_idx" ON "community_requests"("status", "created_at");

CREATE TABLE "case_events" (
  "id" UUID NOT NULL,
  "request_id" UUID NOT NULL,
  "event_type" VARCHAR(40) NOT NULL,
  "description" VARCHAR(500) NOT NULL,
  "actor_ref" VARCHAR(100),
  "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "case_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "case_events_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "community_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "case_events_request_id_occurred_at_idx" ON "case_events"("request_id", "occurred_at");
