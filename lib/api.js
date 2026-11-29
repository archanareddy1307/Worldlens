// Browser-side helpers that call OUR cached server routes, not the World Bank directly.
export async function fetchCountries() {
  const res = await fetch("/api/countries");
  if (!res.ok) throw new Error(`Countries request failed (${res.status})`);
  return res.json();
}

export async function fetchRows(codes, indicator) {
  const res = await fetch(`/api/indicator?countries=${codes.join(";")}&indicator=${indicator}`);
  if (res.status === 401 && typeof window !== "undefined") { window.location.replace("/login"); throw new Error("Session expired"); }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json.rows;
}
