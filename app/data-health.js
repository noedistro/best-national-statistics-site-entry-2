// Health figures for Velmarra. Life expectancy is defined once, in
// data-population.js, and re-exported here so the two pages can never drift
// apart: the same figure object counts once in the figure total.
export { LIFE_EXPECTANCY } from "./data-population.js";

export const INFANT_MORTALITY = {
  label: "Infant mortality",
  sourceId: "S6",
  unit: "deaths per 1,000 live births",
  points: [
    { year: 2020, value: 3.8 },
    { year: 2021, value: 3.6 },
    { year: 2022, value: 3.4 },
    { year: 2023, value: 3.2 },
    { year: 2024, value: 3.1 },
  ],
};

export const HOSPITAL_BEDS = { label: "Hospital beds", value: 4.2, unit: "per 1,000 people", year: 2024, sourceId: "S6" };
export const DOCTORS = { label: "Doctors", value: 3.8, unit: "per 1,000 people", year: 2024, sourceId: "S6" };
export const HEALTH_SPENDING = { label: "Health spending", value: 8.9, unit: "% of GDP", year: 2024, sourceId: "S6" };
export const SMOKING = { label: "Adults smoking", value: 14.2, unit: "%", year: 2024, sourceId: "S6" };
export const OBESITY = { label: "Adults with obesity", value: 21.6, unit: "%", year: 2024, sourceId: "S6" };
