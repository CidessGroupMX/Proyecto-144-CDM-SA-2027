CREATE TABLE "user_sessions" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "token_hash" CHAR(64) NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "revoked_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "user_sessions_token_hash_key" ON "user_sessions"("token_hash");
CREATE INDEX "user_sessions_user_id_revoked_at_expires_at_idx" ON "user_sessions"("user_id", "revoked_at", "expires_at");

CREATE TABLE "oidc_login_transactions" (
  "id" UUID NOT NULL,
  "state_hash" CHAR(64) NOT NULL,
  "nonce" VARCHAR(128) NOT NULL,
  "code_verifier" VARCHAR(128) NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "consumed_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "oidc_login_transactions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "oidc_login_transactions_state_hash_key" ON "oidc_login_transactions"("state_hash");
CREATE INDEX "oidc_login_transactions_expires_at_consumed_at_idx" ON "oidc_login_transactions"("expires_at", "consumed_at");
