import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Applies application-specific OIDC claim checks after jose verifies the
 * signature, issuer, audience, token age and temporal claims.
 */
export function assertOidcIdentityClaims(
  payload: Record<string, unknown>,
  expectedNonce: string,
  clientId: string
): asserts payload is Record<string, unknown> & { sub: string } {
  const audience = payload.aud;
  const invalidAuthorizedParty =
    (Array.isArray(audience) && audience.length > 1 && payload.azp !== clientId) ||
    (typeof payload.azp === "string" && payload.azp !== clientId);

  if (
    typeof expectedNonce !== "string" ||
    payload.nonce !== expectedNonce ||
    typeof payload.sub !== "string" ||
    payload.sub.length === 0 ||
    payload.sub.length > 255 ||
    typeof payload.exp !== "number" ||
    typeof payload.iat !== "number" ||
    invalidAuthorizedParty
  ) {
    throw new Error("OIDC ID token claims are invalid.");
  }
}

export type OidcSettings = {
  issuer: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
};

type OidcMetadata = {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
};

export function getOidcSettings(): OidcSettings {
  const issuer = process.env.OIDC_ISSUER?.trim();
  const clientId = process.env.OIDC_CLIENT_ID?.trim();
  const redirectUri = process.env.OIDC_REDIRECT_URI?.trim();
  const clientSecret = process.env.OIDC_CLIENT_SECRET?.trim();

  if (!issuer || !clientId || !redirectUri) {
    throw new Error("OIDC configuration is incomplete.");
  }

  const issuerUrl = new URL(issuer);
  const redirectUrl = new URL(redirectUri);
  if (
    issuerUrl.username || issuerUrl.password || issuerUrl.search || issuerUrl.hash ||
    redirectUrl.username || redirectUrl.password || redirectUrl.hash
  ) {
    throw new Error("OIDC URLs contain unsupported components.");
  }
  if (issuer.length > 500 || clientId.length > 255) {
    throw new Error("OIDC issuer or client ID exceeds the supported length.");
  }
  const isLocal = issuerUrl.hostname === "localhost" || issuerUrl.hostname === "127.0.0.1";
  if (process.env.NODE_ENV === "production" && (issuerUrl.protocol !== "https:" || redirectUrl.protocol !== "https:")) {
    throw new Error("OIDC issuer and redirect URI must use HTTPS in production.");
  }
  if (!isLocal && issuerUrl.protocol !== "https:") {
    throw new Error("OIDC issuer must use HTTPS unless it is a local development provider.");
  }

  return { issuer, clientId, clientSecret: clientSecret || undefined, redirectUri: redirectUrl.toString() };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function discover(settings: OidcSettings): Promise<OidcMetadata> {
  const issuer = settings.issuer;
  const discoveryUrl = new URL(`${issuer.replace(/\/$/, "")}/.well-known/openid-configuration`);
  const response = await fetch(discoveryUrl, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("OIDC discovery request failed.");

  const payload: unknown = await response.json();
  if (!isRecord(payload)) throw new Error("OIDC discovery document is invalid.");

  const metadata = {
    issuer: payload.issuer,
    authorization_endpoint: payload.authorization_endpoint,
    token_endpoint: payload.token_endpoint,
    jwks_uri: payload.jwks_uri
  };

  if (
    metadata.issuer !== issuer ||
    typeof metadata.authorization_endpoint !== "string" ||
    typeof metadata.token_endpoint !== "string" ||
    typeof metadata.jwks_uri !== "string"
  ) {
    throw new Error("OIDC discovery metadata does not match the configured issuer.");
  }

  for (const endpoint of [metadata.authorization_endpoint, metadata.token_endpoint, metadata.jwks_uri]) {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && url.hostname === "localhost")) {
      throw new Error("OIDC endpoints must use HTTPS.");
    }
  }

  return metadata as OidcMetadata;
}

export async function buildAuthorizationUrl(input: {
  state: string;
  nonce: string;
  codeChallenge: string;
}): Promise<string> {
  const settings = getOidcSettings();
  const metadata = await discover(settings);
  const url = new URL(metadata.authorization_endpoint);
  url.searchParams.set("client_id", settings.clientId);
  url.searchParams.set("redirect_uri", settings.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid profile");
  url.searchParams.set("state", input.state);
  url.searchParams.set("nonce", input.nonce);
  url.searchParams.set("code_challenge", input.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export async function exchangeCodeAndVerifyIdToken(input: {
  code: string;
  codeVerifier: string;
  nonce: string;
}): Promise<{ issuer: string; subject: string }> {
  const settings = getOidcSettings();
  const metadata = await discover(settings);
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: input.code,
    redirect_uri: settings.redirectUri,
    client_id: settings.clientId,
    code_verifier: input.codeVerifier
  });
  if (settings.clientSecret) body.set("client_secret", settings.clientSecret);

  const tokenResponse = await fetch(metadata.token_endpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000)
  });
  if (!tokenResponse.ok) throw new Error("OIDC token exchange failed.");

  const tokenPayload: unknown = await tokenResponse.json();
  if (!isRecord(tokenPayload) || typeof tokenPayload.id_token !== "string") {
    throw new Error("OIDC token response does not contain an ID token.");
  }

  const jwks = createRemoteJWKSet(new URL(metadata.jwks_uri));
  const verified = await jwtVerify(tokenPayload.id_token, jwks, {
    issuer: settings.issuer,
    audience: settings.clientId,
    algorithms: ["RS256", "ES256"],
    maxTokenAge: "10m",
    clockTolerance: 5
  });

  const payload = verified.payload;
  assertOidcIdentityClaims(payload, input.nonce, settings.clientId);

  return { issuer: settings.issuer, subject: payload.sub };
}
