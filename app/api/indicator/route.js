import { NextResponse } from "next/server";
import { mergeRecords } from "../../../lib/analysis.js";
import { indicatorUrl } from "../../../lib/worldbank.js";

// Server-side proxy: validates input, calls the World Bank and caches the result for 24 hours.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Retries when the World Bank is busy (429) or has a temporary server error (5xx).
async function fetchWithRetry(url, attempts = 4) {
  let res;
  for (let i = 0; i < attempts; i++) {
    res = await fetch(url, {
      headers: { "User-Agent": "WorldLens/2.0 (portfolio project)", Accept: "application/json" },
      next: { revalidate: 86400 },
    });
    if (res.ok || (res.status !== 429 && res.status < 500)) return res;
    await sleep(700 * 2 ** i); // 0.7s, 1.4s, 2.8s
  }
  return res;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const codes = (searchParams.get("countries") || "").split(";").filter(Boolean);
  const indicator = searchParams.get("indicator") || "";

  if (codes.length < 1 || codes.length > 5 || !codes.every((c) => /^[A-Za-z]{2}$/.test(c)))
    return NextResponse.json({ error: "Provide 1-5 two-letter country codes" }, { status: 400 });
  if (!/^[A-Z0-9.]+$/.test(indicator))
    return NextResponse.json({ error: "Invalid indicator code" }, { status: 400 });

  try {
    const res = await fetchWithRetry(indicatorUrl(codes.map((c) => c.toUpperCase()), indicator));
    if (res.status === 429)
      return NextResponse.json({ error: "The World Bank is busy right now. Please wait a minute and try again" }, { status: 429 });
    if (!res.ok) return NextResponse.json({ error: `World Bank API returned ${res.status}` }, { status: 502 });
    const json = await res.json();
    if (json?.[0]?.message)
      return NextResponse.json({ error: json[0].message[0]?.value || "World Bank API error" }, { status: 400 });
    if (!Array.isArray(json?.[1])) return NextResponse.json({ error: "No data returned" }, { status: 404 });
    return NextResponse.json({ rows: mergeRecords(json[1]) });
  } catch {
    return NextResponse.json({ error: "Could not reach the World Bank API" }, { status: 502 });
  }
}
