// Environment & Energy figures for Velmarra. The renewable share is exactly
// hydro + wind + geothermal: 34.1 + 18.6 + 8.5 = 61.2%. The mix sums to 100.0%.
export const RENEWABLE_SHARE = { label: "Renewable share of electricity", value: 61.2, unit: "%", year: 2024, sourceId: "S15" };
export const CO2_PER_CAPITA = { label: "CO2 emissions", value: 4.8, unit: "tonnes per person", year: 2024, sourceId: "S17" };
export const FOREST_COVER = { label: "Forest cover", value: 38.5, unit: "% of land", year: 2024, sourceId: "S17" };
export const PROTECTED_LAND = { label: "Protected land", value: 18.9, unit: "% of land", year: 2024, sourceId: "S17" };
export const RECYCLING_RATE = { label: "Household recycling rate", value: 47.3, unit: "%", year: 2024, sourceId: "S17" };
export const GOOD_AIR_DAYS = { label: "Days with good air quality", value: 312, unit: "days", year: 2024, sourceId: "S17" };

export const ENERGY_MIX = [
  { label: "Hydro", value: 34.1, unit: "%", year: 2024, sourceId: "S15" },
  { label: "Wind", value: 18.6, unit: "%", year: 2024, sourceId: "S15" },
  { label: "Geothermal", value: 8.5, unit: "%", year: 2024, sourceId: "S15" },
  { label: "Gas", value: 27.3, unit: "%", year: 2024, sourceId: "S15" },
  { label: "Other", value: 11.5, unit: "%", year: 2024, sourceId: "S15" },
];
