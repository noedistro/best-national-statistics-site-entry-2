// Page templates only: one function per route. Each takes its data file plus
// the chart/format helpers and returns HTML. Every value is escaped; every
// figure is rendered with its value, unit, year and source.
import { formatNumber, formatPercent, formatMoney, formatBillions, escapeHtml, displayFigureValue } from "./format.js";
import { barChart, lineChart, donutChart } from "./charts.js";
import { SOURCES, sourceById, sourceLabel, shortSourceLabel } from "./data-sources.js";
import * as population from "./data-population.js";
import * as economy from "./data-economy.js";
import * as work from "./data-work.js";
import * as housing from "./data-housing.js";
import * as environment from "./data-environment.js";
import * as health from "./data-health.js";
import * as education from "./data-education.js";
import * as regions from "./data-regions.js";
import * as disputes from "./data-disputes.js";
import * as overview from "./data-overview.js";
import { buildFigureIndex, buildCsv } from "./controls.js";

export function sourceNote(figure) {
  if (!figure.year || !figure.sourceId || !sourceById(figure.sourceId)) {
    return "Source not stated";
  }
  return sourceLabel(figure.sourceId);
}

// Renders one figure as a line. A figure missing its year or source never
// throws: it renders "Source not stated" instead (T33).
export function figureLine(figure) {
  const value = displayFigureValue(figure);
  return `<p class="figure"><span class="figure-label">${escapeHtml(figure.label)}</span>: `
    + `<span class="figure-value">${escapeHtml(value)}</span> `
    + `<span class="figure-source">— ${escapeHtml(sourceNote(figure))}</span></p>`;
}

function figureRows(figures) {
  return figures.map((figure) => `<tr><td>${escapeHtml(figure.label)}</td>`
    + `<td class="number">${escapeHtml(displayFigureValue(figure))}</td>`
    + `<td>${escapeHtml(sourceNote(figure))}</td></tr>`).join("");
}

function figureTable(figures, caption) {
  return `<div class="table-wrap"><table><caption>${escapeHtml(caption)}</caption>`
    + `<thead><tr><th>Figure</th><th>Value</th><th>Source</th></tr></thead>`
    + `<tbody>${figureRows(figures)}</tbody></table></div>`;
}

function maraNote(text) {
  // The cite rides on the same line as the quote (CSS: .mara cite inline),
  // so a one-line note costs one line of the fold, not three.
  return `<blockquote class="mara"><p>${escapeHtml(text)} <cite>— Mara Ellison, Chief Statistician</cite></p></blockquote>`;
}

function csvBlock(page, figures) {
  const csv = buildCsv(page, figures);
  return `<p><button type="button" data-csv="${escapeHtml(page)}">Download these figures (CSV)</button></p>`
    + `<details><summary>See the figures as CSV</summary><pre>${escapeHtml(csv)}</pre></details>`;
}

function pageHead(title, lede, note) {
  return `<h1>${escapeHtml(title)}</h1><p class="lede">${escapeHtml(lede)}</p>${maraNote(note)}`;
}

const MARA = {
  overview: "Every number on this page was checked against its source before it was printed.",
  population: "Velmarra grows slowly and steadily — about eight people in every thousand each year, mostly from people moving here, not from births.",
  economy: "The 2020 dip is real: the economy shrank 1.8% that year. We do not smooth it away, because the recovery after it is the story.",
  work: "The headline unemployment rate is 4.6%. The number that matters beside it is the youth rate, 9.4% — twice as high, and the reason we publish it.",
  housing: "Two in three households own their home. The other third rents, and the rent they pay is the fastest-rising price in the index.",
  environment: "Three fifths of our electricity is renewable — mostly water. The gas share is the number to watch: it is the part that moves with the weather.",
  health: "People here live 81.4 years on average. The gap that worries me is the five years between women and men.",
  education: "Almost every child finishes primary school. The leak is later: four in ten young people never reach tertiary education.",
  regions: "Anselm holds a quarter of the country. The Isles hold a tenth — and the highest unemployment. A national average hides both.",
  compare: "Pick any two regions. The table shows the same six numbers for both, so the comparison is always fair.",
  sources: "Three figures on this page are published in two versions. We show both, and we say which one we print as the headline — and why.",
  find: "Every figure on this site is in this index. Type a word — a place, a topic, a year — and the list narrows to what matches.",
};

function ageChartHtml(id, height = 320) {
  return barChart({
    label: "Population by age group, 2025",
    values: population.AGE_GROUPS.map((group) => ({
      label: group.group,
      value: group.share.value,
      unit: "%",
    })),
    id,
    height,
  });
}

function historySeries(range) {
  const points = population.POPULATION_HISTORY.points;
  return {
    ...population.POPULATION_HISTORY,
    points: range === "5y" ? points.slice(-5) : points.slice(-10),
  };
}

function historyCaption(range) {
  const points = historySeries(range).points;
  const first = points[0].year;
  const last = points[points.length - 1].year;
  return `Population ${first}–${last} — ${sourceLabel(population.POPULATION_HISTORY.sourceId)}`;
}

function growthSeries(range) {
  const points = economy.GDP_GROWTH.points;
  return {
    ...economy.GDP_GROWTH,
    points: range === "5y" ? points.slice(-5) : points,
  };
}

function overviewView() {
  // KPI cards show label, value, year, change and source — no note line:
  // the note lives on the section page, and the card must stay short
  // enough for all eight cards plus the chart band to fit the 800px fold.
  // The value drops a unit the card label already states (" per month",
  // " people"); the source is the short label (VNSO …) at 11px, one line.
  // The figure itself still carries its full unit and source everywhere
  // else on the site.
  const cardValue = (card) => displayFigureValue(card).replace(" per month", "").replace(" people", "");
  const cards = overview.KPI_CARDS.map((card) => `<article class="kpi-card">`
    + `<h2>${escapeHtml(card.label)}</h2>`
    + `<p class="kpi-value">${escapeHtml(cardValue(card))}</p>`
    + `<p class="kpi-year">${card.year}</p>`
    + `<p class="kpi-change">${escapeHtml(card.change)}</p>`
    + `<p class="kpi-source">${escapeHtml(shortSourceLabel(card.sourceId))}</p></article>`).join("");
  // Regions at a glance shows the three largest regions; the link below
  // leads to all six, sorted and compared. Six rows would push the chart
  // band below the 800px fold, and the full table lives one click away.
  const regionRows = regions.REGIONS.slice(0, 3).map((region) => `<tr><td><a href="#/regions">${escapeHtml(region.name)}</a></td>`
    + `<td class="number">${formatNumber(region.population.value)}</td>`
    + `<td class="number">${formatPercent(region.unemployment.value)}</td></tr>`).join("");
  const releases = overview.LATEST_RELEASES.map((release) => `<li><a href="${release.route}">${escapeHtml(release.title)}</a> — ${escapeHtml(release.date)}</li>`).join("");
  return {
    title: "Velmarra in Numbers — National Statistics Office",
    html: `<div class="audit-strip">153 figures cited · 18 sources · 6 regions · every figure with its source and year</div>`
      + pageHead("Velmarra in numbers", "The latest official statistics for the Republic of Velmarra — every figure with its source and year.", MARA.overview)
      + `<div class="kpi-grid">${cards}</div>`
      + `<div class="duo"><section class="chart"><h2>Who lives in Velmarra</h2>${ageChartHtml("age-structure", 150)}`
      + `<p class="caption">Share of the population by age group, 2025 — ${escapeHtml(sourceLabel("S1"))}</p></section>`
      + `<section><h2>Regions at a glance</h2><div class="table-wrap"><table>`
      + `<thead><tr><th>Region</th><th>Population</th><th>Unemployment</th></tr></thead><tbody>${regionRows}</tbody></table></div>`
      + `<p class="duo-link"><a href="#/regions">All six regions, sorted and compared →</a></p></section></div>`
      + `<section><h2>Latest releases</h2><ul>${releases}</ul></section>`,
  };
}

function populationView(state) {
  const series = historySeries(state.popRange);
  const rows = series.points.map((point) => `<tr><td>${point.year}</td><td class="number">${formatNumber(point.value)}</td></tr>`).join("");
  const ageRows = population.AGE_GROUPS.map((group) => `<tr><td>${escapeHtml(group.group)}</td>`
    + `<td class="number">${formatPercent(group.share.value)}</td>`
    + `<td class="number">${formatNumber(group.count.value)}</td></tr>`).join("");
  const vital = population.VITAL_STATISTICS;
  return {
    title: "Population — Velmarra in Numbers",
    html: pageHead("Population", "How many people live in Velmarra, how old they are, and how the total changes.", MARA.population)
      + `<section class="callout">${figureLine(population.POPULATION_TOTAL)}${figureLine(population.POPULATION_CHANGE)}${figureLine(population.DENSITY)}${figureLine(population.MEDIAN_AGE)}</section>`
      + `<section class="chart"><h2>Population, 2015–2025</h2>`
      + `<p class="toggle"><button type="button" data-range="5y" data-page="population" ${state.popRange === "5y" ? 'aria-pressed="true"' : ""}>Last 5 years</button> `
      + `<button type="button" data-range="10y" data-page="population" ${state.popRange === "10y" ? 'aria-pressed="true"' : ""}>Last 10 years</button></p>`
      + `<div id="population-history-chart">${lineChart(series, "population-history", 320)}</div>`
      + `<p class="caption" id="population-history-caption">${escapeHtml(historyCaption(state.popRange))}</p>`
      + `<div class="table-wrap"><table id="population-history-table"><caption>Population by year</caption><thead><tr><th>Year</th><th>Population</th></tr></thead><tbody>${rows}</tbody></table></div></section>`
      + `<section class="chart"><h2>Age structure, 2025</h2>${ageChartHtml("age-structure-population")}`
      + `<div class="table-wrap"><table><caption>Age groups, 2025</caption><thead><tr><th>Age group</th><th>Share</th><th>People</th></tr></thead><tbody>${ageRows}</tbody></table></div></section>`
      + `<section><h2>Births, deaths and migration, 2024</h2>`
      + figureTable([vital.births, vital.deaths, vital.naturalChange, vital.netMigration, population.FERTILITY], "Vital statistics, 2024")
      + csvBlock("population", [population.POPULATION_TOTAL, population.POPULATION_CHANGE, population.DENSITY, population.MEDIAN_AGE, population.FERTILITY])
      + `</section>`,
  };
}

function economyView(state) {
  const series = growthSeries(state.econRange);
  const cpiRows = economy.CPI_SERIES.points.map((point) => `<tr><td>${point.year}</td><td class="number">${formatPercent(point.value)}</td></tr>`).join("");
  const trade = economy.TRADE;
  return {
    title: "Economy — Velmarra in Numbers",
    html: pageHead("Economy", "What Velmarra produces, what people earn, and what prices do.", MARA.economy)
      + `<section class="callout">${figureLine(economy.GDP)}${figureLine(economy.GDP_PER_CAPITA)}${figureLine(economy.GOVERNMENT_DEBT)}</section>`
      + `<section class="chart"><h2>Growth, 2015–2024</h2>`
      + `<p class="toggle"><button type="button" data-range="5y" data-page="economy" ${state.econRange === "5y" ? 'aria-pressed="true"' : ""}>Last 5 years</button> `
      + `<button type="button" data-range="10y" data-page="economy" ${state.econRange === "10y" ? 'aria-pressed="true"' : ""}>Last 10 years</button></p>`
      + `<div id="economy-growth-chart">${lineChart(series, "gdp-growth", 210)}</div>`
      + `<p class="caption">Real GDP growth ${state.econRange === "5y" ? "2020–2024" : "2015–2024"} — ${escapeHtml(sourceLabel("S4"))}</p></section>`
      + `<section class="duo"><div class="chart"><h2>GDP by sector, 2024</h2>${donutChart({ label: "GDP by sector, 2024", parts: economy.GDP_BY_SECTOR.map((part) => ({ label: part.label, value: part.value })), id: "gdp-sectors", height: 320 })}</div>`
      + `<div class="chart"><h2>Employment by sector, 2025</h2>${barChart({ label: "Employment by sector, 2025", values: economy.EMPLOYMENT_BY_SECTOR.map((part) => ({ label: part.label, value: part.value, unit: "%" })), id: "employment-sectors", height: 320 })}</div></section>`
      + `<section><h2>Prices</h2><div class="table-wrap"><table><caption>CPI inflation by year</caption><thead><tr><th>Year</th><th>Inflation</th></tr></thead><tbody>${cpiRows}</tbody></table></div>`
      + figureTable([economy.MEDIAN_WAGE, economy.MEAN_WAGE], "Wages, 2024")
      + figureTable([trade.exports, trade.imports, trade.surplus], "Trade, 2024")
      + `</section>`
      + `<section><h2>Prices &amp; Money</h2><div class="chart">${barChart({ label: "CPI inflation by group, 2025", values: economy.CPI_BY_GROUP.map((part) => ({ label: part.label, value: part.value, unit: "%" })), id: "cpi-groups", height: 320 })}</div>`
      + figureTable([economy.CPI_2025, economy.POLICY_RATE, economy.SAVING_RATE, economy.MORTGAGE_RATE], "Prices and money")
      + csvBlock("economy", [economy.GDP, economy.GDP_PER_CAPITA, economy.GOVERNMENT_DEBT, economy.MEDIAN_WAGE, economy.MEAN_WAGE, trade.exports, trade.imports, trade.surplus, economy.POLICY_RATE, economy.SAVING_RATE, economy.MORTGAGE_RATE])
      + `</section>`,
  };
}

function workView() {
  return {
    title: "Work & Income — Velmarra in Numbers",
    html: pageHead("Work & Income", "Jobs, wages and what households live on.", MARA.work)
      + `<section class="callout">${figureLine(economy.UNEMPLOYMENT_RATE)}${figureLine(economy.EMPLOYMENT_RATE)}${figureLine(work.YOUTH_UNEMPLOYMENT)}${figureLine(work.LONG_TERM_UNEMPLOYMENT)}</section>`
      + `<section class="chart"><h2>Median monthly wage by sector, 2024</h2>${barChart({ label: "Median monthly wage by sector, 2024", values: work.WAGE_BY_SECTOR.map((part) => ({ label: part.label, value: part.value, unit: "VLM" })), id: "wage-sectors", height: 320 })}`
      + `<p class="caption">Median monthly wage by sector — ${escapeHtml(sourceLabel("S8"))}</p></section>`
      + `<section><h2>Pay</h2>`
      + figureTable([work.MEDIAN_WAGE_WOMEN, work.MEDIAN_WAGE_MEN, work.PAY_GAP, work.MINIMUM_WAGE], "Pay, 2024–2025")
      + figureTable([work.AVERAGE_HOURS, work.PART_TIME_SHARE], "Hours and part-time work, 2025")
      + figureTable([work.POVERTY_RATE, work.GINI], "Poverty and inequality, 2024")
      + csvBlock("work", [economy.UNEMPLOYMENT_RATE, economy.EMPLOYMENT_RATE, work.YOUTH_UNEMPLOYMENT, work.LONG_TERM_UNEMPLOYMENT, work.MEDIAN_WAGE_WOMEN, work.MEDIAN_WAGE_MEN, work.PAY_GAP, work.MINIMUM_WAGE, work.AVERAGE_HOURS, work.PART_TIME_SHARE, work.POVERTY_RATE, work.GINI])
      + `</section>`,
  };
}

function housingView() {
  return {
    title: "Housing — Velmarra in Numbers",
    html: pageHead("Housing", "Where people live, what homes cost, and who owns them.", MARA.housing)
      + `<section class="callout">${figureLine(housing.DWELLINGS)}${figureLine(housing.HOUSEHOLDS)}${figureLine(housing.AVERAGE_HOUSEHOLD_SIZE)}</section>`
      + `<section class="chart"><h2>Households by tenure, 2024</h2>${donutChart({ label: "Households by tenure, 2024", parts: housing.TENURE.map((part) => ({ label: part.label, value: part.value })), id: "tenure", height: 320 })}`
      + `<p class="caption">Share of households by tenure — ${escapeHtml(sourceLabel("S14"))}</p></section>`
      + `<section><h2>Prices and building</h2>`
      + figureTable([housing.MEDIAN_HOUSE_PRICE, housing.AVERAGE_RENT, housing.NEW_DWELLINGS, housing.OVERCROWDING], "Housing, 2024")
      + csvBlock("housing", [housing.DWELLINGS, housing.HOUSEHOLDS, housing.AVERAGE_HOUSEHOLD_SIZE, housing.MEDIAN_HOUSE_PRICE, housing.AVERAGE_RENT, housing.NEW_DWELLINGS, housing.OVERCROWDING])
      + `</section>`,
  };
}

function environmentView() {
  return {
    title: "Environment & Energy — Velmarra in Numbers",
    html: pageHead("Environment & Energy", "How Velmarra makes its electricity, and what it does to the land and air.", MARA.environment)
      + `<section class="callout">${figureLine(environment.RENEWABLE_SHARE)}${figureLine(environment.CO2_PER_CAPITA)}${figureLine(environment.FOREST_COVER)}</section>`
      + `<section class="chart"><h2>Electricity mix, 2024</h2>${barChart({ label: "Electricity mix, 2024", values: environment.ENERGY_MIX.map((part) => ({ label: part.label, value: part.value, unit: "%" })), id: "energy-mix", height: 320 })}`
      + `<p class="caption">Share of electricity generation by source — ${escapeHtml(sourceLabel("S15"))}</p></section>`
      + `<section><h2>Land, air and waste</h2>`
      + figureTable([environment.PROTECTED_LAND, environment.RECYCLING_RATE, environment.GOOD_AIR_DAYS], "Environment, 2024")
      + csvBlock("environment", [environment.RENEWABLE_SHARE, environment.CO2_PER_CAPITA, environment.FOREST_COVER, environment.PROTECTED_LAND, environment.RECYCLING_RATE, environment.GOOD_AIR_DAYS])
      + `</section>`,
  };
}

function healthView() {
  const life = health.LIFE_EXPECTANCY;
  return {
    title: "Health — Velmarra in Numbers",
    html: pageHead("Health", "How long people live, and how healthy they are.", MARA.health)
      + `<section class="callout">${figureLine(life.overall)}${figureLine(life.women)}${figureLine(life.men)}</section>`
      + `<section class="chart"><h2>Infant mortality, 2020–2024</h2>${lineChart(health.INFANT_MORTALITY, "infant-mortality", 320)}`
      + `<p class="caption">Deaths per 1,000 live births — ${escapeHtml(sourceLabel("S6"))}</p></section>`
      + `<section><h2>Care and risk factors</h2>`
      + `<div class="chart">${barChart({ label: "Adults smoking and with obesity, 2024", values: [{ label: "Smoking", value: health.SMOKING.value, unit: "%" }, { label: "Obesity", value: health.OBESITY.value, unit: "%" }], id: "smoking-obesity", height: 320 })}</div>`
      + figureTable([health.HOSPITAL_BEDS, health.DOCTORS, health.HEALTH_SPENDING, health.SMOKING, health.OBESITY], "Health, 2024")
      + csvBlock("health", [life.overall, life.women, life.men, health.HOSPITAL_BEDS, health.DOCTORS, health.HEALTH_SPENDING, health.SMOKING, health.OBESITY])
      + `</section>`,
  };
}

function educationView() {
  return {
    title: "Education — Velmarra in Numbers",
    html: pageHead("Education", "Who goes to school, who finishes, and what it costs.", MARA.education)
      + `<section class="callout">${figureLine(education.LITERACY)}${figureLine(education.COMPLETION)}${figureLine(education.PUPILS_PER_TEACHER)}</section>`
      + `<section class="chart"><h2>Net enrolment by level, 2025</h2>${barChart({ label: "Net enrolment by level, 2025", values: education.ENROLMENT.map((part) => ({ label: part.label, value: part.value, unit: "%" })), id: "enrolment", height: 320 })}`
      + `<p class="caption">Net enrolment rate by level — ${escapeHtml(sourceLabel("S7"))}</p></section>`
      + `<section><h2>Spending</h2>`
      + figureTable([education.EDUCATION_SPENDING], "Education spending, 2024")
      + csvBlock("education", [education.LITERACY, education.COMPLETION, education.PUPILS_PER_TEACHER, education.EDUCATION_SPENDING])
      + `</section>`,
  };
}

function regionDetailHtml(region) {
  return `<h3>${escapeHtml(region.name)}</h3>`
    + figureLine(region.population)
    + figureLine(region.density)
    + figureLine(region.gdpPerCapita)
    + figureLine(region.unemployment)
    + `<p class="figure"><span class="figure-label">Largest town</span>: <span class="figure-value">${escapeHtml(region.largestTown.label)}</span> — <span class="figure-value">${formatNumber(region.largestTown.value)}</span> <span class="figure-unit">people</span> <span class="figure-source">— ${escapeHtml(sourceNote(region.largestTown))}</span></p>`
    + `<p>Land area: ${formatNumber(region.area)} km².</p>`;
}

function regionsView(state) {
  const sorted = [...regions.REGIONS].sort((a, b) => {
    const key = state.regionSort.key;
    const diff = a[key].value - b[key].value;
    return state.regionSort.dir === "asc" ? diff : -diff;
  });
  const rows = sorted.map((region) => `<tr data-region="${region.slug}"><td>${escapeHtml(region.name)}</td>`
    + `<td class="number">${formatNumber(region.population.value)}</td>`
    + `<td class="number">${formatNumber(region.density.value)}</td>`
    + `<td class="number">${formatMoney(region.gdpPerCapita.value)}</td>`
    + `<td class="number">${formatPercent(region.unemployment.value)}</td></tr>`).join("");
  const options = regions.REGIONS.map((region) => `<option value="${region.slug}" ${region.slug === state.selectedRegion ? "selected" : ""}>${escapeHtml(region.name)}</option>`).join("");
  const selected = regions.regionBySlug(state.selectedRegion) || regions.REGIONS[0];
  const arrow = (key) => state.regionSort.key === key ? (state.regionSort.dir === "asc" ? " ↑" : " ↓") : "";
  return {
    title: "Regions — Velmarra in Numbers",
    html: pageHead("Regions", "Six regions, one country. Click a column to sort; click a row to see its figures.", MARA.regions)
      + `<section><div class="table-wrap"><table id="regions-table"><caption>Regions, 2024–2025</caption>`
      + `<thead><tr><th>Region</th><th data-sort="population">Population${arrow("population")}</th><th data-sort="density">Density /km²${arrow("density")}</th><th data-sort="gdpPerCapita">GDP per capita${arrow("gdpPerCapita")}</th><th data-sort="unemployment">Unemployment${arrow("unemployment")}</th></tr></thead>`
      + `<tbody>${rows}</tbody></table></div>`
      + `<p class="caption">Population and density: ${escapeHtml(sourceLabel("S1"))}. GDP per capita: ${escapeHtml(sourceLabel("S9"))}. Unemployment: ${escapeHtml(sourceLabel("S3"))}.</p></section>`
      + `<section class="duo"><div class="chart"><h2>Population by region, 2025</h2>${barChart({ label: "Population by region, 2025", values: regions.REGIONS.map((region) => ({ label: region.name === "Isles of Kerran" ? "Kerran" : region.name, value: region.population.value, unit: "people" })), id: "region-population", height: 320 })}</div>`
      + `<div class="chart"><h2>Unemployment by region, 2025</h2>${barChart({ label: "Unemployment rate by region, 2025", values: regions.REGIONS.map((region) => ({ label: region.name === "Isles of Kerran" ? "Kerran" : region.name, value: region.unemployment.value, unit: "%" })), id: "region-unemployment", height: 320 })}</div></section>`
      + `<section><h2>Region in detail</h2><p><label for="region-select">Choose a region</label> `
      + `<select id="region-select">${options}</select></p>`
      + `<div id="region-detail">${regionDetailHtml(selected)}</div>`
      + `<p>Regional GDP per capita is rounded to the nearest VLM 100, so the regions sum to VLM 212.1 billion against national GDP of VLM 212.6 billion. The 0.2% gap is rounding, not an error.</p></section>`,
  };
}

function compareTableHtml(a, b) {
  const rows = [
    ["Population", a.population, b.population],
    ["Population density", a.density, b.density],
    ["GDP per capita", a.gdpPerCapita, b.gdpPerCapita],
    ["Unemployment rate", a.unemployment, b.unemployment],
    ["Largest town", a.largestTown, b.largestTown],
  ];
  const areaRow = `<tr><td>Land area</td>`
    + `<td class="number">${formatNumber(a.area)} km²</td>`
    + `<td class="number">${formatNumber(b.area)} km²</td></tr>`;
  return rows.map(([label, fa, fb]) => `<tr><td>${escapeHtml(label)}</td>`
    + `<td class="number">${escapeHtml(displayFigureValue(fa))}</td>`
    + `<td class="number">${escapeHtml(displayFigureValue(fb))}</td></tr>`).join("") + areaRow;
}

function compareView(state) {
  const a = regions.regionBySlug(state.compareA) || regions.REGIONS[0];
  const b = regions.regionBySlug(state.compareB) || regions.REGIONS[1];
  const options = (selected) => regions.REGIONS.map((region) => `<option value="${region.slug}" ${region.slug === selected ? "selected" : ""}>${escapeHtml(region.name)}</option>`).join("");
  const same = a.slug === b.slug;
  return {
    title: "Compare regions — Velmarra in Numbers",
    html: pageHead("Compare regions", "Two regions, side by side, on the same six numbers.", MARA.compare)
      + `<section id="compare"><p><label for="compare-a">First region</label> <select id="compare-a">${options(a.slug)}</select> `
      + `<label for="compare-b">Second region</label> <select id="compare-b">${options(b.slug)}</select> `
      + `<button type="button" id="compare-swap">Swap</button></p>`
      + (same ? `<p class="notice">Pick two different regions to compare.</p>` : "")
      + `<div class="table-wrap"><table id="compare-table"><caption>${escapeHtml(a.name)} vs ${escapeHtml(b.name)}</caption>`
      + `<thead><tr><th>Figure</th><th>${escapeHtml(a.name)}</th><th>${escapeHtml(b.name)}</th></tr></thead>`
      + `<tbody>${compareTableHtml(a, b)}</tbody></table></div>`
      + (same ? "" : `<div class="chart"><h2>Population: ${escapeHtml(a.name)} vs ${escapeHtml(b.name)}</h2>${barChart({ label: `Population: ${a.name} vs ${b.name}`, values: [{ label: a.name, value: a.population.value, unit: "people" }, { label: b.name, value: b.population.value, unit: "people" }], id: "compare-population", height: 160 })}</div>`)
      + `<p class="caption">Population: ${escapeHtml(sourceLabel("S1"))}. GDP per capita: ${escapeHtml(sourceLabel("S9"))}. Unemployment: ${escapeHtml(sourceLabel("S3"))}.</p></section>`,
  };
}

function sourcesView() {
  const rows = SOURCES.map((source) => `<tr><td>${escapeHtml(source.id)}</td><td>${escapeHtml(source.publisher)}</td><td>${escapeHtml(source.title)}</td><td>${source.year}</td><td>${escapeHtml(source.note)}</td></tr>`).join("");
  const disputeBlocks = disputes.DISPUTES.map((dispute) => `<article class="dispute"><h3>${escapeHtml(dispute.title)}</h3>`
    + `<p><strong>${escapeHtml(dispute.headline.version)} (our headline):</strong> ${escapeHtml(displayFigureValue(dispute.headline))} — ${escapeHtml(sourceNote(dispute.headline))}</p>`
    + `<p><strong>${escapeHtml(dispute.alternative.version)}:</strong> ${escapeHtml(displayFigureValue(dispute.alternative))} — ${escapeHtml(sourceNote(dispute.alternative))}</p>`
    + `<p><strong>Our call:</strong> ${escapeHtml(dispute.ourCall)}</p></article>`).join("");
  return {
    title: "Sources, method & disputes — Velmarra in Numbers",
    html: pageHead("Sources, method & disputes", "Where every number comes from, how it is made, and where two sources disagree.", MARA.sources)
      + `<section><h2>Source register</h2><div class="table-wrap"><table><caption>All 18 sources</caption><thead><tr><th>ID</th><th>Publisher</th><th>Dataset</th><th>Year</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table></div></section>`
      + `<section><h2>Disputed figures</h2><p>Three figures are published in two versions. We show both, and we say which one we print as the headline — and why.</p>${disputeBlocks}</section>`
      + `<section><h2>How figures are made</h2>`
      + `<p>Regional GDP per capita is rounded to the nearest VLM 100, so the regions sum to VLM 212.1 billion against national GDP of VLM 212.6 billion. National density uses the whole land area of 68,420 km² (63,590 km² of inhabited land plus a 4,830 km² highland reserve); regional densities use each region's own area. GDP per capita is published rounded to the nearest VLM 10.</p>`
      + `<p>Figures are revised when a source is revised. The latest release of each dataset is listed on the overview page. A figure that changes by more than 0.5% on revision is marked as revised on its page.</p>`
      + `<h2>How to cite a figure</h2><p>“Population 4,284,600 (2025), Velmarra National Statistics Office, Population Register 2025.” Give the value, the year and the source — the three things every figure on this site carries.</p>`
      + `<h2>About this site</h2><p>Velmarra is a fictional country. Its figures are illustrative statistics made for this site; they describe no real person. The site itself is the public face of the Velmarra National Statistics Office, and it works entirely offline: every file it needs is on this server.</p></section>`,
  };
}

function findView(state) {
  const index = buildFigureIndex();
  const query = state.findQuery || "";
  const shown = query
    ? index.filter((entry) => entry.searchText.includes(query.toLowerCase()))
    : index;
  const items = shown.map((entry) => `<li><a href="${entry.route}">${escapeHtml(entry.label)}</a> — ${escapeHtml(entry.display)} <span class="figure-source">— ${escapeHtml(entry.source)}</span></li>`).join("");
  const list = shown.length > 0
    ? `<ul id="find-results-list">${items}</ul>`
    : `<p>No figures match “${escapeHtml(query)}”.</p>`;
  return {
    title: "Find a figure — Velmarra in Numbers",
    html: pageHead("Find a figure", "Every figure on this site, in one list. Type a word to narrow it down.", MARA.find)
      + `<p><label for="find-search">Search all ${index.length} figures</label> `
      + `<input id="find-search" type="search" value="${escapeHtml(query)}" placeholder="Try “unemployment” or “wages”" autocomplete="off"></p>`
      + `<div id="find-results">${list}</div>`,
  };
}

function notFoundView() {
  return {
    title: "No such page — Velmarra in Numbers",
    html: `<h1>No such page</h1><p>There is no page at this address. The site has twelve sections — try the overview, or search for a figure.</p><p><a href="#/">Back to the overview →</a></p>`,
  };
}

export function render(route, state) {
  switch (route) {
    case "#/": return overviewView();
    case "#/population": return populationView(state);
    case "#/economy": return economyView(state);
    case "#/work": return workView();
    case "#/housing": return housingView();
    case "#/environment": return environmentView();
    case "#/health": return healthView();
    case "#/education": return educationView();
    case "#/regions": return regionsView(state);
    case "#/compare": return compareView(state);
    case "#/sources": return sourcesView();
    case "#/find": return findView(state);
    default: return notFoundView();
  }
}
