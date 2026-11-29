import { NextResponse } from "next/server";
import {
  COOKIE_NAME, authConfig, createSessionToken, safeEqual, sessionCookieOptions,
  isLimited, recordFailure, clearFailures, sameOrigin,
} from "../../../../lib/auth.js";

export async function POST(request) {
  const { user, pass, secret, configured } = authConfig();
  if (!configured) return NextResponse.json({ error: "Login is not configured on the server." }, { status: 503 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });

  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (isLimited(ip))
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });

  let body = {};
  try { body = await request.json(); } catch {}
  const u = typeof body.username === "string" ? body.username.slice(0, 200) : "";
  const p = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  // Evaluate both checks every time so timing does not reveal which field was wrong.
  const [okUser, okPass] = await Promise.all([safeEqual(u, user), safeEqual(p, pass)]);
  if (!(okUser && okPass)) {
    recordFailure(ip);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
  }

  clearFailures(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, await createSessionToken(user, secret), sessionCookieOptions());
  return res;
}
