import { describe, it, expect } from "vitest";
import { mergeRecords, toCSV, normalizeRows, computeInsights, summarize } from "../lib/analysis.js";

const rec = (id, date, value) => ({ country: { id }, date: String(date), value });

describe("mergeRecords", () => {
  it("drops nulls, merges countries by year and sorts ascending", () => {
    const rows = mergeRecords([rec("IN", 2021, 2), rec("CN", 2020, 5), rec("IN", 2020, 1), rec("CN", 2021, null)]);
    expect(rows).toEqual([{ year: 2020, IN: 1, CN: 5 }, { year: 2021, IN: 2 }]);
  });
  it("handles empty or missing input", () => {
    expect(mergeRecords([])).toEqual([]);
    expect(mergeRecords(undefined)).toEqual([]);
  });
});

describe("toCSV", () => {
  it("writes a header and blank cells for missing values", () => {
    const csv = toCSV([{ year: 2020, IN: 1 }], ["IN", "CN"], { IN: "India", CN: "China" });
    expect(csv).toBe('Year,"India","China"\n2020,1,');
  });
});

describe("normalizeRows", () => {
  it("indexes each country to 100 at its first value", () => {
    const out = normalizeRows([{ year: 1, A: 10, B: 200 }, { year: 2, A: 20, B: 100 }], ["A", "B"]);
    expect(out[0]).toMatchObject({ A: 100, B: 100 });
    expect(out[1]).toMatchObject({ A: 200, B: 50 });
  });
});

describe("computeInsights", () => {
  const rows = [{ year: 2000, A: 100 }, { year: 2001, A: 110 }, { year: 2002, A: 165 }];
  it("computes growth, biggest change and leader", () => {
    const { items, leader } = computeInsights(rows, ["A"], { A: "Alpha" });
    expect(items[0].growthPct).toBeCloseTo(65);
    expect(items[0].biggest.year).toBe(2002);
    expect(leader.name).toBe("Alpha");
  });
  it("marks countries with fewer than two points as not enough data", () => {
    const { items } = computeInsights([{ year: 2000, A: 1 }], ["A"], { A: "Alpha" });
    expect(items[0].enough).toBe(false);
  });
  it("writes a readable summary", () => {
    const { items } = computeInsights(rows, ["A"], { A: "Alpha" });
    expect(summarize(items[0], "Population")).toBe("Alpha: population rose 65.0% between 2000 and 2002.");
  });
});
