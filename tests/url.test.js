import { describe, it, expect } from "vitest";
import { parseParams, buildQuery } from "../lib/url.js";
import { indicatorUrl, parseCountries } from "../lib/worldbank.js";

describe("share URL", () => {
  it("round-trips a comparison", () => {
    const state = { codes: ["IN", "CN"], indicator: "SP.POP.TOTL", from: "2000", to: "2020", normalised: true };
    expect(parseParams(buildQuery(state))).toEqual(state);
  });
  it("rejects invalid input", () => {
    expect(parseParams("?c=IN&i=SP.POP.TOTL")).toBeNull();
    expect(parseParams("?c=IN,CN&i=BAD.CODE")).toBeNull();
    expect(parseParams("?c=IND,CHN&i=SP.POP.TOTL")).toBeNull();
    expect(parseParams("?c=A1,B2,C3,D4,E5,F6&i=SP.POP.TOTL")).toBeNull();
  });
});

describe("World Bank helpers", () => {
  it("builds a multi-country URL", () => {
    expect(indicatorUrl(["IN", "CN"], "SP.POP.TOTL")).toContain("/country/IN;CN/indicator/SP.POP.TOTL");
  });
  it("uses ISO2 codes and skips aggregates", () => {
    const json = [{}, [
      { id: "IND", iso2Code: "IN", name: "India", region: { value: "South Asia" } },
      { id: "WLD", iso2Code: "1W", name: "World", region: { value: "Aggregates" } },
    ]];
    expect(parseCountries(json)).toEqual([{ id: "IN", name: "India" }]);
  });
});
