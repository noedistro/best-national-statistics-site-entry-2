// Population figures for Velmarra. Every figure carries its value, unit,
// year and source id. Regional populations sum exactly to the national total;
// age counts sum to the total; births minus deaths plus net migration equals
// the population change (+34,000).
export const POPULATION_TOTAL = { label: "Population", value: 4284600, unit: "people", year: 2025, sourceId: "S1" };
export const POPULATION_2024 = { label: "Population in 2024", value: 4250600, unit: "people", year: 2024, sourceId: "S1" };
export const POPULATION_CHANGE = { label: "Population change on 2024", value: 34000, unit: "people", year: 2025, sourceId: "S1" };
export const DENSITY = { label: "Population density", value: 62.6, unit: "people per km²", year: 2025, sourceId: "S1" };
export const MEDIAN_AGE = { label: "Median age", value: 41.2, unit: "years", year: 2025, sourceId: "S1" };
export const FERTILITY = { label: "Fertility rate", value: 1.62, unit: "children per woman", year: 2024, sourceId: "S11" };

export const POPULATION_HISTORY = {
  label: "Population",
  sourceId: "S2",
  unit: "people",
  points: [
    { year: 2015, value: 4012300 },
    { year: 2016, value: 4038900 },
    { year: 2017, value: 4066400 },
    { year: 2018, value: 4094800 },
    { year: 2019, value: 4124100 },
    { year: 2020, value: 4148700 },
    { year: 2021, value: 4175200 },
    { year: 2022, value: 4203900 },
    { year: 2023, value: 4226400 },
    { year: 2024, value: 4250600 },
    { year: 2025, value: 4284600 },
  ],
};

export const AGE_GROUPS = [
  {
    group: "0–14",
    share: { label: "Share aged 0–14", value: 17.8, unit: "%", year: 2025, sourceId: "S1" },
    count: { label: "People aged 0–14", value: 762659, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    group: "15–64",
    share: { label: "Share aged 15–64", value: 65.4, unit: "%", year: 2025, sourceId: "S1" },
    count: { label: "People aged 15–64", value: 2802128, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    group: "65+",
    share: { label: "Share aged 65+", value: 16.8, unit: "%", year: 2025, sourceId: "S1" },
    count: { label: "People aged 65+", value: 719813, unit: "people", year: 2025, sourceId: "S1" },
  },
];

export const VITAL_STATISTICS = {
  births: { label: "Live births", value: 41200, unit: "births", year: 2024, sourceId: "S11" },
  deaths: { label: "Deaths", value: 38900, unit: "deaths", year: 2024, sourceId: "S11" },
  naturalChange: { label: "Natural change", value: 2300, unit: "people", year: 2024, sourceId: "S11" },
  netMigration: { label: "Net migration", value: 31700, unit: "people", year: 2024, sourceId: "S11" },
};

export const LIFE_EXPECTANCY = {
  overall: { label: "Life expectancy at birth", value: 81.4, unit: "years", year: 2024, sourceId: "S11" },
  women: { label: "Life expectancy, women", value: 83.9, unit: "years", year: 2024, sourceId: "S11" },
  men: { label: "Life expectancy, men", value: 78.8, unit: "years", year: 2024, sourceId: "S11" },
};
