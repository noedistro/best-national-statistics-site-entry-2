// The source register: every dataset the site cites. Each figure on the
// site names one of these ids; every rendered figure shows its source title
// and year. All publishers are fictional, in-world institutions of Velmarra.
export const SOURCES = [
  { id: "S1", publisher: "Velmarra National Statistics Office", title: "Population Register 2025", year: 2025, note: "Register-based population counts, 31 December 2025." },
  { id: "S2", publisher: "Velmarra National Statistics Office", title: "Population Estimates 2015–2025", year: 2025, note: "Annual mid-year estimates, revised series." },
  { id: "S3", publisher: "Velmarra National Statistics Office", title: "Labour Force Survey 2025", year: 2025, note: "Household survey, annual average." },
  { id: "S4", publisher: "Velmarra National Statistics Office", title: "National Accounts 2024", year: 2024, note: "GDP and sector accounts, current prices." },
  { id: "S5", publisher: "Velmarra Central Bank", title: "Annual Report 2024", year: 2024, note: "Government debt and mortgage rates." },
  { id: "S6", publisher: "Ministry of Health", title: "Annual Health Statistics 2024", year: 2024, note: "Mortality, beds, doctors, spending, risk factors." },
  { id: "S7", publisher: "Ministry of Education", title: "School Census 2025", year: 2025, note: "Enrolment and pupil–teacher ratios." },
  { id: "S8", publisher: "Velmarra National Statistics Office", title: "Household Income Survey 2024", year: 2024, note: "Wages, saving and household budgets." },
  { id: "S9", publisher: "Velmarra National Statistics Office", title: "Regional Accounts 2024", year: 2024, note: "GDP per capita by region." },
  { id: "S10", publisher: "Velmarra National Statistics Office", title: "Consumer Price Index 2025", year: 2025, note: "Annual average inflation, all groups." },
  { id: "S11", publisher: "Velmarra National Statistics Office", title: "Vital Statistics 2024", year: 2024, note: "Births, deaths, migration and life expectancy." },
  { id: "S12", publisher: "Velmarra National Statistics Office", title: "Education Attainment Survey 2024", year: 2024, note: "Completion and spending." },
  { id: "S13", publisher: "Velmarra National Statistics Office", title: "Labour Market Review 2025", year: 2025, note: "Minimum wage and registered jobseekers." },
  { id: "S14", publisher: "Velmarra National Statistics Office", title: "Housing Statistics 2024", year: 2024, note: "Dwellings, tenure, prices and rents." },
  { id: "S15", publisher: "Velmarra Energy Authority", title: "Energy Balance 2024", year: 2024, note: "Electricity generation by source." },
  { id: "S16", publisher: "Velmarra Central Bank", title: "Monetary Policy Report 2025", year: 2025, note: "Policy interest rate." },
  { id: "S17", publisher: "Velmarra National Statistics Office", title: "Environment Statistics 2024", year: 2024, note: "Emissions, forest, protected land, recycling, air quality." },
  { id: "S18", publisher: "Velmarra National Statistics Office", title: "Income Distribution 2024", year: 2024, note: "Poverty rate and Gini coefficient." },
];

export function sourceById(id) {
  return SOURCES.find((source) => source.id === id);
}

// Short source label for the dense KPI cards: the publisher abbreviated to
// the form the Office itself uses in print ("VNSO"), so the source fits on
// one line at 11px. The full publisher name is printed everywhere else
// (figure lines, tables, the Sources page) and in the chart caption below
// the cards, so the abbreviation is always explained on the same page.
const SHORT_PUBLISHER = {
  "Velmarra National Statistics Office": "VNSO",
  "Velmarra Central Bank": "Central Bank",
  "Velmarra Energy Authority": "Energy Authority",
  "Ministry of Health": "Ministry of Health",
  "Ministry of Education": "Ministry of Education",
};

export function shortSourceLabel(id) {
  const source = sourceById(id);
  if (!source) return "Source not stated";
  const title = source.title.includes(String(source.year))
    ? source.title
    : `${source.title} ${source.year}`;
  return `${SHORT_PUBLISHER[source.publisher] || source.publisher} — ${title}`;
}

export function sourceLabel(id) {
  const source = sourceById(id);
  if (!source) return "Source not stated";
  // Every title already names its year ("Population Register 2025"), so the
  // year is appended only when the title does not carry it — never printed
  // twice. The publisher is named in full: a source line reads
  // "Velmarra National Statistics Office — Population Register 2025".
  const title = source.title.includes(String(source.year))
    ? source.title
    : `${source.title} ${source.year}`;
  return `${source.publisher} — ${title}`;
}
