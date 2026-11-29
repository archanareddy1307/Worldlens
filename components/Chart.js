"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from "recharts";
import { COLORS } from "@/lib/data";
import { fmt, full } from "@/lib/format";

export default function Chart({ rows, codes, names, normalised, ariaLabel }) {
  return (
    <div className="chart" role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={rows} margin={{ top: 10, right: 20, bottom: 0, left: 10 }}>
          <CartesianGrid stroke="var(--line)" />
          <XAxis dataKey="year" />
          <YAxis tickFormatter={fmt} width={64}
            label={normalised ? { value: "Index (start = 100)", angle: -90, position: "insideLeft", offset: -2 } : undefined} />
          <Tooltip formatter={(v) => full(v)} labelFormatter={(y) => `Year ${y}`} />
          <Legend />
          {codes.map((c, i) => (
            <Line key={c} dataKey={c} name={names[c] || c} stroke={COLORS[i]} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
