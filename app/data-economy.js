// Economy figures for Velmarra, plus the Prices & Money block. Money values
// are stored in velmars (VLM) as whole numbers; views render billions.
// Exports minus imports equals the trade surplus (VLM 3.5 billion).
export const GDP = { label: "Gross domestic product", value: 212600000000, unit: "VLM", year: 2024, sourceId: "S4" };
export const GDP_PER_CAPITA = { label: "GDP per capita", value: 50020, unit: "VLM", year: 2024, sourceId: "S4" };
export const GOVERNMENT_DEBT = { label: "General government debt", value: 42.1, unit: "% of GDP", year: 2024, sourceId: "S5" };
export const MEDIAN_WAGE = { label: "Median monthly wage", value: 3480, unit: "VLM per month", year: 2024, sourceId: "S8" };
export const MEAN_WAGE = { label: "Mean monthly wage", value: 4120, unit: "VLM per month", year: 2024, sourceId: "S8" };
export const EMPLOYMENT_RATE = { label: "Employment rate (15–64)", value: 74.8, unit: "%", year: 2025, sourceId: "S3" };
export const UNEMPLOYMENT_RATE = { label: "Unemployment rate", value: 4.6, unit: "%", year: 2025, sourceId: "S3" };

export const GDP_GROWTH = {
  label: "Real GDP growth",
  sourceId: "S4",
  unit: "%",
  points: [
    { year: 2015, value: 1.4 },
    { year: 2016, value: 1.8 },
    { year: 2017, value: 2.6 },
    { year: 2018, value: 2.1 },
    { year: 2019, value: 1.7 },
    { year: 2020, value: -1.8 },
    { year: 2021, value: 2.2 },
    { year: 2022, value: 3.1 },
    { year: 2023, value: 1.9 },
    { year: 2024, value: 2.4 },
  ],
};

export const GDP_BY_SECTOR = [
  { label: "Services", value: 71.2, unit: "%", year: 2024, sourceId: "S4" },
  { label: "Industry", value: 21.5, unit: "%", year: 2024, sourceId: "S4" },
  { label: "Agriculture", value: 7.3, unit: "%", year: 2024, sourceId: "S4" },
];

export const EMPLOYMENT_BY_SECTOR = [
  { label: "Services", value: 74.1, unit: "%", year: 2025, sourceId: "S3" },
  { label: "Industry", value: 19.8, unit: "%", year: 2025, sourceId: "S3" },
  { label: "Agriculture", value: 6.1, unit: "%", year: 2025, sourceId: "S3" },
];

export const CPI_SERIES = {
  label: "CPI inflation",
  sourceId: "S10",
  unit: "%",
  points: [
    { year: 2020, value: 0.7 },
    { year: 2021, value: 1.9 },
    { year: 2022, value: 5.2 },
    { year: 2023, value: 4.1 },
    { year: 2024, value: 3.4 },
    { year: 2025, value: 2.8 },
  ],
};

export const CPI_2025 = { label: "CPI inflation", value: 2.8, unit: "%", year: 2025, sourceId: "S10" };

export const CPI_BY_GROUP = [
  { label: "Food", value: 3.1, unit: "%", year: 2025, sourceId: "S10" },
  { label: "Housing", value: 4.2, unit: "%", year: 2025, sourceId: "S10" },
  { label: "Transport", value: 1.8, unit: "%", year: 2025, sourceId: "S10" },
];

export const TRADE = {
  exports: { label: "Exports", value: 58400000000, unit: "VLM", year: 2024, sourceId: "S4" },
  imports: { label: "Imports", value: 54900000000, unit: "VLM", year: 2024, sourceId: "S4" },
  surplus: { label: "Trade surplus", value: 3500000000, unit: "VLM", year: 2024, sourceId: "S4" },
};

export const POLICY_RATE = { label: "Policy interest rate", value: 3.75, unit: "%", year: 2025, sourceId: "S16" };
export const SAVING_RATE = { label: "Household saving rate", value: 8.4, unit: "% of disposable income", year: 2024, sourceId: "S8" };
export const MORTGAGE_RATE = { label: "Average mortgage rate", value: 4.9, unit: "%", year: 2024, sourceId: "S5" };
