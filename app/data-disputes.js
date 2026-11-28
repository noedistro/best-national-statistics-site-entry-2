// Disputed figures: three numbers the Office publishes in two versions.
// The headline is the version the site uses everywhere else; the alternative
// is the other published version; "Our call" says which one we print and why.
// The headline figure objects share label, value, year and sourceId with the
// canonical figures, so they count once in the figure total; each alternative
// is one new figure.
export const DISPUTES = [
  {
    title: "GDP per capita, 2024",
    headline: { label: "GDP per capita", version: "National Accounts", value: 50020, unit: "VLM", year: 2024, sourceId: "S4" },
    alternative: { label: "GDP per capita", version: "Regional Accounts", value: 49910, unit: "VLM", year: 2024, sourceId: "S9" },
    ourCall: "We print the National Accounts figure. The 0.2% gap is rounding: regional per-capita figures are rounded to the nearest VLM 100 before they are summed.",
  },
  {
    title: "Unemployment rate, 2025",
    headline: { label: "Unemployment rate", version: "Labour Force Survey", value: 4.6, unit: "%", year: 2025, sourceId: "S3" },
    alternative: { label: "Unemployment rate", version: "Registered jobseekers", value: 3.9, unit: "%", year: 2025, sourceId: "S13" },
    ourCall: "We print the Labour Force Survey figure. It follows the international definition of unemployment; the register counts only people who sign on at a job centre.",
  },
  {
    title: "Population, 2025",
    headline: { label: "Population", version: "Population Register", value: 4284600, unit: "people", year: 2025, sourceId: "S1" },
    alternative: { label: "Population", version: "Census-2024-based estimate", value: 4279100, unit: "people", year: 2025, sourceId: "S2" },
    ourCall: "We print the Register figure. The census-based estimate uses the 2024 census as its base and is rebased at the next release; the Register is updated every month.",
  },
];
