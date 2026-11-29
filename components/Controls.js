
Controls
 · JS
"use client";
import { COLORS, INDICATORS, MAX_COUNTRIES } from "@/lib/data";
 
export default function Controls({ countries, names, codes, setCodes, indicator, setIndicator, onCompare, loading }) {
  const available = countries.filter((c) => !codes.includes(c.id));
  return (
    <section className="controls" aria-label="Comparison settings">
      <div className="field wide">
        <span id="chips-label">Countries (2 to {MAX_COUNTRIES})</span>
        <ul className="chips" aria-labelledby="chips-label">
          {codes.map((c, i) => (
            <li key={c} className="chip" style={{ borderColor: COLORS[i] }}>
              {names[c] || c}
              <button className="chip-x" aria-label={`Remove ${names[c] || c}`}
                onClick={() => setCodes(codes.filter((x) => x !== c))}>×</button>
            </li>
          ))}
        </ul>
        {codes.length > 0 && (
          <button type="button" className="secondary" style={{ marginRight: 8, marginBottom: 8, alignSelf: "flex-start" }}
            onClick={() => setCodes([])}>Clear all countries</button>
        )}
        {codes.length < MAX_COUNTRIES && (
          <select aria-label="Add a country" value="" onChange={(e) => e.target.value && setCodes([...codes, e.target.value])}>
            <option value="">{codes.length === 0 ? "Choose a country…" : "Add a country…"}</option>
            {available.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
      </div>
      <label className="field">
        <span>Indicator</span>
        <select value={indicator} onChange={(e) => setIndicator(e.target.value)}>
          {INDICATORS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
        </select>
      </label>
      <button onClick={onCompare} disabled={loading}>{loading ? "Loading…" : "Compare"}</button>
    </section>
  );
}
 

