// Overview figures: the eight headline indicators on the cover. Each card
// spreads the canonical figure object (same label, value, year and source),
// so a figure shown here and on its own page counts once in the figure total.
import { POPULATION_TOTAL } from "./data-population.js";
import { GDP_PER_CAPITA, UNEMPLOYMENT_RATE, CPI_2025, MEDIAN_WAGE } from "./data-economy.js";
import { LIFE_EXPECTANCY } from "./data-population.js";
import { POVERTY_RATE } from "./data-work.js";
import { RENEWABLE_SHARE } from "./data-environment.js";

export const KPI_CARDS = [
  { ...POPULATION_TOTAL, change: "+34,000 people on 2024", note: "Anselm is the largest region." },
  { ...GDP_PER_CAPITA, change: "Total GDP VLM 212.6 billion in 2024", note: "Services are 71.2% of GDP." },
  { ...UNEMPLOYMENT_RATE, change: "Employment rate 74.8% in 2025", note: "Youth unemployment is 9.4%." },
  { ...LIFE_EXPECTANCY.overall, change: "Women 83.9 years, men 78.8 years", note: "Infant mortality is 3.1 per 1,000." },
  { ...CPI_2025, change: "2024: 3.4% a year", note: "Food prices rose 3.1% in 2025." },
  { ...MEDIAN_WAGE, change: "Mean wage VLM 4,120 per month", note: "The pay gap is 14.4%." },
  { ...POVERTY_RATE, change: "Gini coefficient 0.29 in 2024", note: "Poverty is measured after transfers." },
  { ...RENEWABLE_SHARE, change: "Hydro 34.1%, wind 18.6%", note: "Gas supplies the other 27.3%." },
];

export const LATEST_RELEASES = [
  { date: "12 Nov 2026", title: "Population estimates 2025", route: "#/population" },
  { date: "28 Oct 2026", title: "National accounts 2024", route: "#/economy" },
  { date: "15 Oct 2026", title: "Labour Force Survey, September 2025", route: "#/economy" },
  { date: "30 Sep 2026", title: "Health statistics 2024", route: "#/health" },
  { date: "12 Sep 2026", title: "School census 2025", route: "#/education" },
];

export const MARA_NOTE = "Every number on this page was checked against its source before it was printed. If a figure looks wrong to you, write to the Office and we will answer with the table it came from. — Mara Ellison, Chief Statistician";
