import { NextResponse } from "next/server";
import { COOKIE_NAME, authConfig, verifySessionToken } from "./lib/auth.js";

// Every page and API route requires a valid signed session cookie, except the login page and login endpoint.
// Fails closed in production if auth is not configured; stays open in local dev with nothing set.
const PUBLIC = ["/login", "/api/auth/login"];

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const { configured, secret } = authConfig();

  if (!configured) {
    if (process.env.NODE_ENV === "production")
      return new NextResponse("Server auth is not configured (set SITE_USER, SITE_PASSWORD, AUTH_SECRET).", { status: 503 });
    return NextResponse.next();
  }

  const user = await verifySessionToken(request.cookies.get(COOKIE_NAME)?.value, secret);
  const isPublic = PUBLIC.includes(pathname);

  if (user) {
    if (pathname === "/login") return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }
  if (isPublic) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const url = new URL("/login", request.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|world-dots.svg).*)"] };
