export const BASE = "https://api.worldbank.org/v2";

/** Build the indicator URL for several countries, e.g. IN;CN. */
export function indicatorUrl(codes, indicator) {
  return `${BASE}/country/${codes.join(";")}/indicator/${indicator}?format=json&per_page=500&date=1990:2024`;
}

/** Turn the raw /country response into [{id: ISO2, name}], skipping regional aggregates. */
export function parseCountries(json) {
  const rows = json?.[1];
  if (!Array.isArray(rows)) throw new Error("Unexpected countries response");
  return rows
    .filter((c) => c.region?.value !== "Aggregates" && c.iso2Code)
    .map((c) => ({ id: c.iso2Code, name: c.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
