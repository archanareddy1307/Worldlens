/** Merge World Bank records into one row per year: [{ year, IN: 1, CN: 2 }]. Nulls are dropped. */
export function mergeRecords(records) {
  const byYear = {};
  for (const r of records || []) {
    if (r.value === null || r.value === undefined) continue;
    const y = Number(r.date);
    if (!Number.isFinite(y)) continue;
    byYear[y] = byYear[y] || { year: y };
    byYear[y][r.country.id] = r.value;
  }
  return Object.values(byYear).sort((a, b) => a.year - b.year);
}

export function toCSV(rows, codes, names) {
  const head = ["Year", ...codes.map((c) => `"${names[c] || c}"`)].join(",");
  const lines = rows.map((r) => [r.year, ...codes.map((c) => r[c] ?? "")].join(","));
  return [head, ...lines].join("\n");
}

/** Index every country to 100 at its first available value, so sizes become comparable. */
export function normalizeRows(rows, codes) {
  const base = {};
  for (const c of codes) {
    const first = rows.find((r) => r[c] != null && r[c] !== 0);
    if (first) base[c] = first[c];
  }
  return rows.map((r) => {
    const out = { year: r.year };
    for (const c of codes) out[c] = r[c] != null && base[c] ? (r[c] / base[c]) * 100 : undefined;
    return out;
  });
}

/** Growth, biggest yearly change and the leader for the visible rows. */
export function computeInsights(rows, codes, names) {
  const items = codes.map((code) => {
    const name = names[code] || code;
    const pts = rows.filter((r) => r[code] != null);
    if (pts.length < 2) return { code, name, enough: false };
    const first = pts[0], last = pts[pts.length - 1];
    const growthPct = first[code] !== 0 ? ((last[code] - first[code]) / Math.abs(first[code])) * 100 : null;
    let biggest = null;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1][code];
      if (prev === 0) continue;
      const changePct = ((pts[i][code] - prev) / Math.abs(prev)) * 100;
      if (!biggest || Math.abs(changePct) > Math.abs(biggest.changePct)) biggest = { year: pts[i].year, changePct };
    }
    return {
      code, name, enough: true,
      firstYear: first.year, lastYear: last.year,
      firstValue: first[code], lastValue: last[code], growthPct, biggest,
    };
  });
  const ranked = items.filter((i) => i.enough).sort((a, b) => b.lastValue - a.lastValue);
  return { items, leader: ranked[0] || null };
}

export function summarize(item, indicatorLabel) {
  if (!item.enough || item.growthPct == null) return `${item.name}: not enough yearly data to measure change.`;
  const dir = item.growthPct >= 0 ? "rose" : "fell";
  const pct = Math.abs(item.growthPct).toFixed(1);
  return `${item.name}: ${indicatorLabel.toLowerCase()} ${dir} ${pct}% between ${item.firstYear} and ${item.lastYear}.`;
}
