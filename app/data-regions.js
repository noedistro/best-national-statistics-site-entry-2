// Regional figures for Velmarra's six regions. Regional populations sum
// exactly to the national total (4,284,600). Regional GDP per capita times
// population sums to VLM 212.1 billion, within 1% of national GDP — the 0.5
// billion gap is rounding of per-capita figures to the nearest VLM 100.
// Densities use each region's own land area; the national density uses the
// whole 68,420 km² (63,590 km² inhabited land + 4,830 km² highland reserve).
export const REGIONS = [
  {
    name: "Anselm",
    slug: "anselm",
    area: 2672,
    population: { label: "Population, Anselm", value: 1102300, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Anselm", value: 412.5, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Anselm", value: 63500, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Anselm", value: 3.6, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Anselm City", value: 812400, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    name: "Eastvale",
    slug: "eastvale",
    area: 8968,
    population: { label: "Population, Eastvale", value: 792800, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Eastvale", value: 88.4, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Eastvale", value: 47800, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Eastvale", value: 4.2, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Portmere", value: 214300, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    name: "Northreach",
    slug: "northreach",
    area: 16611,
    population: { label: "Population, Northreach", value: 684500, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Northreach", value: 41.2, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Northreach", value: 45100, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Northreach", value: 5.0, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Halden", value: 168900, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    name: "Southmere",
    slug: "southmere",
    area: 11247,
    population: { label: "Population, Southmere", value: 651200, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Southmere", value: 57.9, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Southmere", value: 42600, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Southmere", value: 5.5, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Dunmere", value: 141200, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    name: "Westfold",
    slug: "westfold",
    area: 12139,
    population: { label: "Population, Westfold", value: 598400, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Westfold", value: 49.3, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Westfold", value: 46200, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Westfold", value: 4.7, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Caerfold", value: 122600, unit: "people", year: 2025, sourceId: "S1" },
  },
  {
    name: "Isles of Kerran",
    slug: "kerran",
    area: 11953,
    population: { label: "Population, Isles of Kerran", value: 455400, unit: "people", year: 2025, sourceId: "S1" },
    density: { label: "Population density, Isles of Kerran", value: 38.1, unit: "people per km²", year: 2025, sourceId: "S1" },
    gdpPerCapita: { label: "GDP per capita, Isles of Kerran", value: 39400, unit: "VLM", year: 2024, sourceId: "S9" },
    unemployment: { label: "Unemployment rate, Isles of Kerran", value: 5.4, unit: "%", year: 2025, sourceId: "S3" },
    largestTown: { label: "Kerran Town", value: 58700, unit: "people", year: 2025, sourceId: "S1" },
  },
];

export function regionBySlug(slug) {
  return REGIONS.find((region) => region.slug === slug);
}

export function validateRegions(list) {
  const names = new Set();
  for (const region of list) {
    if (names.has(region.name)) throw new Error(`duplicate region name: ${region.name}`);
    names.add(region.name);
  }
  return true;
}
