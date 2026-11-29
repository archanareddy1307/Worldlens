// Session auth helpers. Uses only Web Crypto so the same code runs in the Edge middleware and in route handlers.
export const COOKIE_NAME = "worldlens_session";
export const SESSION_SECONDS = 60 * 60 * 8; // 8 hours

const enc = new TextEncoder();

export function authConfig() {
  const user = process.env.SITE_USER;
  const pass = process.env.SITE_PASSWORD;
  const secret = process.env.AUTH_SECRET;
  const configured = Boolean(user && pass && secret && secret.length >= 32);
  return { user, pass, secret, configured };
}

function toB64Url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(str) {
  const b = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  return atob(b);
}

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

// Constant-time string comparison (hash both sides first so length does not leak).
export async function safeEqual(a, b) {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b))),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function createSessionToken(user, secret, now = Date.now()) {
  const payload = toB64Url(enc.encode(JSON.stringify({ u: user, exp: Math.floor(now / 1000) + SESSION_SECONDS })));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
  return `${payload}.${toB64Url(new Uint8Array(sig))}`;
}

// Returns the username if the token is authentic and unexpired, otherwise null.
export async function verifySessionToken(token, secret, now = Date.now()) {
  if (!token || typeof token !== "string") return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  try {
    const sigBytes = Uint8Array.from(fromB64Url(sig), (c) => c.charCodeAt(0));
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), sigBytes, enc.encode(payload));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(fromB64Url(payload), (c) => c.charCodeAt(0))));
    if (typeof data.u !== "string" || typeof data.exp !== "number" || data.exp * 1000 < now) return null;
    return data.u;
  } catch {
    return null;
  }
}

// Only allow same-site relative paths after login (blocks open redirects like //evil.com or /\evil.com).
export function safeNext(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  if (value.startsWith("/login") || value.startsWith("/api/")) return "/";
  return value;
}

export function sessionCookieOptions(maxAge = SESSION_SECONDS) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge };
}

// Simple in-memory limiter: 5 failed attempts per IP per 15 minutes.
// Best effort only: serverless instances do not share memory. Use a shared store (e.g. Upstash) for strict limits.
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000, MAX_FAILS = 5;
export function isLimited(key, now = Date.now()) {
  const e = attempts.get(key);
  if (!e || now - e.start > WINDOW_MS) return false;
  return e.count >= MAX_FAILS;
}
export function recordFailure(key, now = Date.now()) {
  const e = attempts.get(key);
  if (!e || now - e.start > WINDOW_MS) attempts.set(key, { start: now, count: 1 });
  else e.count++;
  if (attempts.size > 5000) for (const [k, v] of attempts) if (now - v.start > WINDOW_MS) attempts.delete(k);
}
export function clearFailures(key) { attempts.delete(key); }

// Reject cross-site POSTs (CSRF defence in depth on top of SameSite cookies).
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients
  try { return new URL(origin).host === request.headers.get("host"); } catch { return false; }
}
