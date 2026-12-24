/**
 * Cryptographic Firebase ID Token (RS256) verification for Cloudflare Workers.
 * Verifies Google-signed JWTs directly with Web Crypto API (`crypto.subtle`)
 * against Google's official Secure Token JWKS endpoint (zero external libraries).
 */

const GOOGLE_JWK_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

export interface VerifiedFirebaseToken {
  uid: string;
  email: string;
  name: string;
  picture: string;
  emailVerified: boolean;
}

interface JwkKey extends JsonWebKey {
  kid?: string;
  alg?: string;
}

interface JwksResponse {
  keys?: JwkKey[];
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface JwtPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  exp?: number;
  iat?: number;
}

function base64UrlToUint8Array(b64url: string): Uint8Array {
  const pad = "=".repeat((4 - (b64url.length % 4)) % 4);
  const b64 = (b64url + pad).replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(b64url: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(b64url);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

async function fetchGoogleJwks(): Promise<JwkKey[]> {
  const cacheKey = new Request(GOOGLE_JWK_URL, { method: "GET" });
  try {
    const cache = await caches.open("zakirun-firebase-jwks");
    const cached = await cache.match(cacheKey);
    if (cached) {
      const data = (await cached.json()) as JwksResponse;
      if (Array.isArray(data.keys) && data.keys.length > 0) {
        return data.keys;
      }
    }

    const resp = await fetch(GOOGLE_JWK_URL);
    if (!resp.ok) return [];
    const cloned = resp.clone();
    const data = (await resp.json()) as JwksResponse;
    if (Array.isArray(data.keys) && data.keys.length > 0) {
      await cache.put(cacheKey, cloned);
      return data.keys;
    }
    return [];
  } catch {
    const resp = await fetch(GOOGLE_JWK_URL);
    if (!resp.ok) return [];
    const data = (await resp.json()) as JwksResponse;
    return Array.isArray(data.keys) ? data.keys : [];
  }
}

export async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string,
  nowMs = Date.now()
): Promise<VerifiedFirebaseToken | null> {
  if (!idToken || typeof idToken !== "string") return null;
  const parts = idToken.trim().split(".");
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson<JwtHeader>(headerB64);
  const payload = decodeBase64UrlJson<JwtPayload>(payloadB64);
  if (!header || !payload) return null;

  const cleanProject = projectId.trim();
  const nowSec = Math.floor(nowMs / 1000);
  const CLOCK_SKEW_SEC = 120;

  if (
    header.alg !== "RS256" ||
    !header.kid ||
    !cleanProject ||
    payload.aud !== cleanProject ||
    payload.iss !== `https://securetoken.google.com/${cleanProject}` ||
    typeof payload.sub !== "string" ||
    !payload.sub.trim() ||
    typeof payload.exp !== "number" ||
    payload.exp <= nowSec - CLOCK_SKEW_SEC ||
    typeof payload.iat !== "number" ||
    payload.iat > nowSec + 300
  ) {
    return null;
  }

  const keys = await fetchGoogleJwks();
  const matchingKey = keys.find((k) => k.kid === header.kid);
  if (!matchingKey) return null;

  try {
    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      matchingKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(sigB64);
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signature,
      signedData
    );
    if (!valid) return null;
  } catch {
    return null;
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const fallbackName = email ? email.split("@")[0] : "Hâfız Kullanıcı";
  const name =
    typeof payload.name === "string" && payload.name.trim()
      ? payload.name.trim()
      : fallbackName;
  const picture =
    typeof payload.picture === "string" && payload.picture.trim()
      ? payload.picture.trim()
      : "";

  return {
    uid: payload.sub.trim(),
    email,
    name,
    picture,
    emailVerified: Boolean(payload.email_verified),
  };
}
