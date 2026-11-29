import { NextResponse } from "next/server";
import { BASE, parseCountries } from "../../../lib/worldbank.js";

// Country list changes rarely, so cache it for a week.
export async function GET() {
  try {
    const res = await fetch(`${BASE}/country?format=json&per_page=400`, { next: { revalidate: 604800 } });
    if (!res.ok) return NextResponse.json({ error: "Countries unavailable" }, { status: 502 });
    return NextResponse.json(parseCountries(await res.json()));
  } catch {
    return NextResponse.json({ error: "Countries unavailable" }, { status: 502 });
  }
}
