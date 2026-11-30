"use client";
import { useEffect, useMemo, useState } from "react";
import { INDICATORS, FALLBACK_COUNTRIES } from "@/lib/data";
import { fetchCountries } from "@/lib/api";
import { computeInsights, normalizeRows, toCSV } from "@/lib/analysis";
import { buildQuery, parseParams } from "@/lib/url";
import { useIndicatorData } from "@/hooks/useIndicatorData";
import Controls from "@/components/Controls";
import Rail from "@/components/Rail";
import Chart from "@/components/Chart";
import StatCards from "@/components/StatCards";
import Insights from "@/components/Insights";
import DataTable from "@/components/DataTable";

export default function Home() {
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [slots, setSlots] = useState(["", ""]); // nothing is pre-selected
  const [indicator, setIndicator] = useState(INDICATORS[0].id);
  const [applied, setApplied] = useState({ codes: [], indicator: INDICATORS[0].id });
  const [fromYear, setFromYear] = useState("");
  const [toYear, setToYear] = useState("");
  const [normalised, setNormalised] = useState(false);
  const [validation, setValidation] = useState("");
  const [theme, setTheme] = useState("light");
  const { rows, status, error, usingSample, load } = useIndicatorData();

  // On first load: theme, country list, and any comparison encoded in the URL.
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem("worldlens-theme"); } catch {}
    const t = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(t);
    document.documentElement.dataset.theme = t;

    fetchCountries().then(setCountries).catch(() => {}); // keep fallback list

    const p = parseParams(window.location.search);
    if (p) {
      setSlots(p.codes); setIndicator(p.indicator);
      setFromYear(p.from); setToYear(p.to); setNormalised(p.normalised);
      setApplied({ codes: p.codes, indicator: p.indicator });
      load(p.codes, p.indicator);
    }
  }, [load]);

  // Keep the URL in sync so the current comparison can be shared.
  useEffect(() => {
    if (status !== "done") return;
    const q = buildQuery({ ...applied, from: fromYear, to: toYear, normalised });
    window.history.replaceState(null, "", `?${q}`);
  }, [status, applied, fromYear, toYear, normalised]);

  function toggleTheme() {
    const t = theme === "dark" ? "light" : "dark";
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("worldlens-theme", t); } catch {}
  }

  function compare() {
    const codes = slots.filter(Boolean);
    if (codes.length < 2) { setValidation("Pick at least two countries to compare."); return; }
    setValidation(""); setFromYear(""); setToYear("");
    setSlots(codes); // drop empty slots so colours line up
    setApplied({ codes, indicator });
    load(codes, indicator);
  }

  async function logout() {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    window.location.replace("/login");
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(window.location.href); alert("Link copied"); }
    catch { window.prompt("Copy this link:", window.location.href); }
  }

  const names = useMemo(() => Object.fromEntries(countries.map((c) => [c.id, c.name])), [countries]);
  const ind = INDICATORS.find((i) => i.id === applied.indicator);
  const visibleRows = useMemo(() => {
    const from = Number(fromYear) || -Infinity;
    const to = Number(toYear) || Infinity;
    return rows.filter((r) => r.year >= from && r.year <= to);
  }, [rows, fromYear, toYear]);
  const displayRows = useMemo(
    () => (normalised ? normalizeRows(visibleRows, applied.codes) : visibleRows),
    [normalised, visibleRows, applied.codes]
  );
  const insights = useMemo(() => computeInsights(visibleRows, applied.codes, names), [visibleRows, applied.codes, names]);
  const minYear = rows[0]?.year, maxYear = rows[rows.length - 1]?.year;
  const heading = `${ind.label}: ${applied.codes.map((c) => names[c] || c).join(" vs ")}`;

  function downloadCSV() {
    const blob = new Blob([toCSV(displayRows, applied.codes, names)], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `worldlens-${applied.indicator}${normalised ? "-indexed" : ""}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="app">
      <Rail theme={theme} onToggleTheme={toggleTheme} onLogout={logout} />
      <div className="main">
        <header className="topbar">
          <div>
            <p className="crumb">Explorer <span aria-hidden="true">/</span> Country comparison</p>
            <h1>WorldLens</h1>
            <p className="sub">Compare up to five countries on one development indicator, year by year.</p>
          </div>
          <span className="source"><i aria-hidden="true" />World Bank open data</span>
        </header>

        <div className="workspace">
          <Controls countries={countries} slots={slots} setSlots={setSlots}
            indicator={indicator} setIndicator={setIndicator} onCompare={compare} loading={status === "loading"} />

          <main className="results">
            <div aria-live="polite">
              {validation && <p className="hint">{validation}</p>}
              {status === "loading" && <div className="loading" role="status">Fetching data from the World Bank…</div>}
              {status === "error" && <div className="error" role="alert">{error}</div>}
            </div>

            {status === "idle" && (
              <div className="empty-card">
                <svg viewBox="0 0 220 110" width="220" height="110" aria-hidden="true" focusable="false">
                  <rect x="14" y="62" width="26" height="40" rx="5" className="ill-bar" />
                  <rect x="56" y="44" width="26" height="58" rx="5" className="ill-bar" />
                  <rect x="98" y="52" width="26" height="50" rx="5" className="ill-bar" />
                  <rect x="140" y="26" width="26" height="76" rx="5" className="ill-bar" />
                  <path d="M10 70 C50 50 80 62 110 40 S170 20 210 8" className="ill-line" />
                </svg>
                <h2>Ready when you are</h2>
                <p>Choose at least two countries and an indicator, then select Compare.</p>
              </div>
            )}

            {status === "done" && (
              <>
                {usingSample && (
                  <div className="banner" role="status">
                    The World Bank API did not respond, so this shows rounded sample data, not official figures.
                  </div>
                )}
                <div className="titlebar">
                  <h2>{heading}</h2>
                  <button className="secondary" onClick={copyLink}>Copy share link</button>
                </div>
                <StatCards rows={visibleRows} codes={applied.codes} names={names} unit={ind.unit} />

                <div className="range">
                  <label>From year
                    <input type="number" min={minYear} max={maxYear} value={fromYear}
                      placeholder={String(minYear)} onChange={(e) => setFromYear(e.target.value)} />
                  </label>
                  <label>To year
                    <input type="number" min={minYear} max={maxYear} value={toYear}
                      placeholder={String(maxYear)} onChange={(e) => setToYear(e.target.value)} />
                  </label>
                  <button className="secondary" onClick={() => { setFromYear(""); setToYear(""); }}>Reset years</button>
                  <label className="check">
                    <input type="checkbox" checked={normalised} onChange={(e) => setNormalised(e.target.checked)} />
                    Index to 100 at start
                  </label>
                </div>

                {visibleRows.length === 0 ? (
                  <div className="error" role="alert">No data in this year range. Widen the range or reset it.</div>
                ) : (
                  <>
                    <Chart rows={displayRows} codes={applied.codes} names={names} normalised={normalised}
                      ariaLabel={`Line chart. ${insights.items.map((i) => (i.enough ? `${i.name} ${i.growthPct >= 0 ? "up" : "down"} ${Math.abs(i.growthPct).toFixed(1)} percent from ${i.firstYear} to ${i.lastYear}` : i.name)).join(". ")}.`} />
                    <Insights insights={insights} indicatorLabel={ind.label} />
                    <DataTable rows={displayRows} codes={applied.codes} names={names}
                      caption={`${heading}${normalised ? " (indexed, start = 100)" : ""}`} onDownload={downloadCSV} />
                  </>
                )}
              </>
            )}
          </main>
        </div>

        <footer>Source: World Bank Indicators API (v2), CC BY 4.0. Some countries have missing or older data.</footer>
      </div>
    </div>
  );
}
