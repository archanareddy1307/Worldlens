"use client";
import { useCallback, useRef, useState } from "react";
import { fetchRows } from "@/lib/api";
import { sampleRows } from "@/lib/data";

/** Loads yearly rows, falls back to labelled sample data, and ignores stale responses. */
export function useIndicatorData() {
  const [state, setState] = useState({ rows: [], status: "idle", error: "", usingSample: false });
  const latest = useRef(0);

  const load = useCallback(async (codes, indicator) => {
    const id = ++latest.current;
    setState((s) => ({ ...s, status: "loading", error: "", usingSample: false }));
    try {
      const rows = await fetchRows(codes, indicator);
      if (id !== latest.current) return;
      if (!rows.length) throw new Error("No yearly values exist for this indicator and these countries");
      setState({ rows, status: "done", error: "", usingSample: false });
    } catch (e) {
      if (id !== latest.current) return;
      const sample = sampleRows(codes, indicator);
      if (sample) setState({ rows: sample, status: "done", error: "", usingSample: true });
      else setState({ rows: [], status: "error", error: `${e.message}. No sample data is available for this selection.`, usingSample: false });
    }
  }, []);

  return { ...state, load };
}
