"use client";
import { COLORS, INDICATORS, MAX_COUNTRIES } from "@/lib/data";

const LABELS = ["A", "B", "C", "D", "E"];

export default function Controls({ countries, slots, setSlots, indicator, setIndicator, onCompare, loading }) {
  const taken = new Set(slots.filter(Boolean));
  const setSlot = (i, v) => setSlots(slots.map((s, j) => (j === i ? v : s)));
  const removeSlot = (i) => setSlots(slots.filter((_, j) => j !== i));

  return (
    <aside className="panel" aria-label="Comparison settings">
      <div className="panel-head">
        <h2>Comparison</h2>
        {slots.some(Boolean) && <button type="button" className="link" onClick={() => setSlots(["", ""])}>Clear all</button>}
      </div>

      <fieldset className="group">
        <legend>Countries (2 to {MAX_COUNTRIES})</legend>
        {slots.map((value, i) => (
          <div className="slot" key={i}>
            <label className="slot-label" htmlFor={`country-${i}`}>
              <i className="dot" style={{ background: COLORS[i] }} aria-hidden="true" />
              Country {LABELS[i]}
            </label>
            <div className="select-row">
              <select id={`country-${i}`} value={value} onChange={(e) => setSlot(i, e.target.value)}>
                <option value="">Select a country…</option>
                {countries.filter((c) => c.id === value || !taken.has(c.id)).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {i >= 2 && (
                <button type="button" className="icon-btn" aria-label={`Remove country ${LABELS[i]}`} onClick={() => removeSlot(i)}>×</button>
              )}
            </div>
          </div>
        ))}
        {slots.length < MAX_COUNTRIES && (
          <button type="button" className="add" onClick={() => setSlots([...slots, ""])}>+ Add another country</button>
        )}
      </fieldset>

      <div className="group">
        <label className="slot-label" htmlFor="indicator">Indicator</label>
        <select id="indicator" value={indicator} onChange={(e) => setIndicator(e.target.value)}>
          {INDICATORS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
        </select>
      </div>

      <button type="button" className="primary wide" onClick={onCompare} disabled={loading}>
        {loading ? "Loading…" : "Compare"}
      </button>
    </aside>
  );
}
