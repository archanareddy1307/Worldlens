import { NextResponse } from "next/server";
import { COOKIE_NAME, sessionCookieOptions, sameOrigin } from "../../../../lib/auth.js";

export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", sessionCookieOptions(0));
  return res;
}
