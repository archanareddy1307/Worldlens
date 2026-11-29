import { COLORS } from "@/lib/data";
import { full } from "@/lib/format";

export default function StatCards({ rows, codes, names, unit }) {
  const latest = (code) => {
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i][code] != null) return { v: rows[i][code], y: rows[i].year };
    return null;
  };
  return (
    <div className="latest">
      {codes.map((c, i) => {
        const l = latest(c);
        return (
          <div key={c} className="stat" style={{ borderLeftColor: COLORS[i] }}>
            <strong>{names[c] || c}</strong>
            <span>{l ? `${full(l.v)} ${unit}` : "No data"}</span>
            <small>{l ? `Latest available: ${l.y}` : "No yearly values found"}</small>
          </div>
        );
      })}
    </div>
  );
}
