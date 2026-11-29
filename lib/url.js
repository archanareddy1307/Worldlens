import { INDICATORS, MAX_COUNTRIES } from "./data.js";

/** Read ?c=IN,CN&i=SP.POP.TOTL&from=2000&to=2020&n=1. Returns null if it is not a valid comparison. */
export function parseParams(search) {
  const p = new URLSearchParams(search);
  const codes = (p.get("c") || "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
  const indicator = p.get("i") || "";
  const valid =
    codes.length >= 2 &&
    codes.length <= MAX_COUNTRIES &&
    codes.every((c) => /^[A-Z]{2}$/.test(c)) &&
    INDICATORS.some((i) => i.id === indicator);
  if (!valid) return null;
  const year = (v) => (/^\d{4}$/.test(v || "") ? v : "");
  return { codes, indicator, from: year(p.get("from")), to: year(p.get("to")), normalised: p.get("n") === "1" };
}

export function buildQuery({ codes, indicator, from, to, normalised }) {
  const p = new URLSearchParams();
  p.set("c", codes.join(","));
  p.set("i", indicator);
  if (from) p.set("from", from);
  if (to) p.set("to", to);
  if (normalised) p.set("n", "1");
  return p.toString();
}
