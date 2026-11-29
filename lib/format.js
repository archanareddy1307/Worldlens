export const fmt = (v) =>
  v == null ? "–" : Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(v);
export const full = (v) =>
  v == null ? "–" : Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(v);
