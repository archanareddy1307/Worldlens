export const INDICATORS = [
  { id: "SP.POP.TOTL", label: "Population, total", unit: "people" },
  { id: "NY.GDP.PCAP.CD", label: "GDP per capita (current US$)", unit: "US$" },
  { id: "SP.DYN.LE00.IN", label: "Life expectancy at birth", unit: "years" },
  { id: "EN.ATM.CO2E.PC", label: "CO2 emissions per capita", unit: "tonnes" },
  { id: "SE.ADT.LITR.ZS", label: "Adult literacy rate", unit: "% of adults" },
  { id: "IT.NET.USER.ZS", label: "Internet users", unit: "% of population" },
  { id: "SL.UEM.TOTL.ZS", label: "Unemployment rate", unit: "% of labour force" },
  { id: "FP.CPI.TOTL.ZG", label: "Inflation, consumer prices", unit: "% per year" },
];

export const MAX_COUNTRIES = 5;
export const COLORS = ["#2f3fbf", "#d9822b", "#1b8a5a", "#b02a8f", "#6b7280"];

export const FALLBACK_COUNTRIES = [
  { id: "IN", name: "India" }, { id: "CN", name: "China" },
  { id: "US", name: "United States" }, { id: "BR", name: "Brazil" },
  { id: "GB", name: "United Kingdom" }, { id: "JP", name: "Japan" },
];

// Rounded, illustrative sample data (NOT official). Used only if the API fails.
const years = [2018, 2019, 2020, 2021, 2022];
const mk = (vals) => Object.fromEntries(years.map((y, i) => [y, vals[i]]));
export const SAMPLE = {
  "SP.POP.TOTL": {
    IN: mk([1.37e9, 1.38e9, 1.39e9, 1.41e9, 1.42e9]),
    CN: mk([1.40e9, 1.41e9, 1.41e9, 1.41e9, 1.41e9]),
    US: mk([3.27e8, 3.29e8, 3.31e8, 3.32e8, 3.33e8]),
    BR: mk([2.08e8, 2.10e8, 2.12e8, 2.13e8, 2.15e8]),
  },
  "NY.GDP.PCAP.CD": {
    IN: mk([2010, 2100, 1930, 2280, 2390]),
    CN: mk([9980, 10170, 10410, 12560, 12720]),
    US: mk([62800, 65100, 63500, 70200, 76400]),
    BR: mk([9000, 8900, 6800, 7500, 8900]),
  },
};

// Returns merged rows for the codes, or null if sample data is missing for any of them.
export function sampleRows(codes, indicator) {
  const s = SAMPLE[indicator];
  if (!s || !codes.every((c) => s[c])) return null;
  return years.map((y) => {
    const row = { year: y };
    codes.forEach((c) => { row[c] = s[c][y]; });
    return row;
  });
}
