// Working controls only: the figure search index, sorting, CSV building and
// the DOM wiring for every control on the site. Pure helpers first (no DOM),
// DOM wiring last. This module never imports views.js (views.js imports the
// search index from here, so the import runs one way only).
import { formatNumber, displayFigureValue, escapeHtml } from "./format.js";
import { sourceById, sourceLabel } from "./data-sources.js";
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

function sourceText(figure) {
  if (!figure.year || !figure.sourceId || !sourceById(figure.sourceId)) {
    return "Source not stated";
  }
  return sourceLabel(figure.sourceId);
}

// Collects every sourced figure on the site into one searchable index,
// deduplicated the same way the tests count figures (PLAN.md §4.12): same
// label + value + year + source counts once; the same number from a
// different dataset counts separately.
export function buildFigureIndex() {
  const byKey = new Map();
  const modules = [
    [population, "#/population"],
    [economy, "#/economy"],
    [work, "#/work"],
    [housing, "#/housing"],
    [environment, "#/environment"],
    [health, "#/health"],
    [education, "#/education"],
    [regions, "#/regions"],
    [disputes, "#/sources"],
    [overview, "#/"],
  ];
  function add(figure, route) {
    if (!figure || typeof figure.value !== "number" || typeof figure.year !== "number"
      || typeof figure.sourceId !== "string") return;
    const key = `${figure.label}|${figure.value}|${figure.year}|${figure.sourceId}`;
    if (byKey.has(key)) return;
    const display = `${displayFigureValue(figure)} (${figure.year})`;
    byKey.set(key, {
      label: figure.label,
      value: figure.value,
      unit: figure.unit,
      year: figure.year,
      sourceId: figure.sourceId,
      route,
      display,
      source: sourceText(figure),
      searchText: `${figure.label} ${display} ${sourceText(figure)}`.toLowerCase(),
    });
  }
  function walk(node, route) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item) => walk(item, route));
      return;
    }
    if (typeof node.value === "number" && typeof node.year === "number"
      && typeof node.sourceId === "string") {
      add(node, route);
      return;
    }
    if (Array.isArray(node.points) && typeof node.sourceId === "string") {
      node.points.forEach((point) => add({
        label: node.label,
        value: point.value,
        unit: node.unit,
        year: point.year,
        sourceId: node.sourceId,
      }, route));
      return;
    }
    for (const value of Object.values(node)) walk(value, route);
  }
  for (const [module, route] of modules) walk(module, route);
  return [...byKey.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function searchFigures(query, index) {
  const needle = (query || "").trim().toLowerCase();
  if (!needle) return index;
  return index.filter((entry) => entry.searchText.includes(needle));
}

// Stable sort: equal values keep their original order.
export function sortRows(rows, key, dir = "asc") {
  const decorated = rows.map((row, index) => ({ row, index }));
  decorated.sort((a, b) => {
    const diff = a.row[key] - b.row[key];
    if (diff !== 0) return dir === "asc" ? diff : -diff;
    return a.index - b.index;
  });
  return decorated.map((entry) => entry.row);
}

function csvCell(text) {
  const value = String(text);
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildCsv(pageTitle, figures) {
  const lines = ["Figure,Value,Year,Source"];
  for (const figure of figures) {
    lines.push([
      csvCell(figure.label),
      csvCell(displayFigureValue(figure)),
      csvCell(figure.year),
      csvCell(sourceText(figure)),
    ].join(","));
  }
  return `${lines.join("\n")}\n`;
}

// The figures belonging to one page, for its CSV download and fallback.
export function figuresForPage(page) {
  switch (page) {
    case "overview": return [...overview.KPI_CARDS];
    case "population": return [
      population.POPULATION_TOTAL,
      population.POPULATION_CHANGE,
      population.DENSITY,
      population.MEDIAN_AGE,
      population.FERTILITY,
      ...population.POPULATION_HISTORY.points.map((point) => ({
        label: population.POPULATION_HISTORY.label,
        value: point.value,
        unit: population.POPULATION_HISTORY.unit,
        year: point.year,
        sourceId: population.POPULATION_HISTORY.sourceId,
      })),
    ];
    case "economy": return [
      economy.GDP,
      economy.GDP_PER_CAPITA,
      economy.GOVERNMENT_DEBT,
      economy.MEDIAN_WAGE,
      economy.MEAN_WAGE,
      economy.TRADE.exports,
      economy.TRADE.imports,
      economy.TRADE.surplus,
      economy.POLICY_RATE,
      economy.SAVING_RATE,
      economy.MORTGAGE_RATE,
    ];
    case "work": return [
      economy.UNEMPLOYMENT_RATE,
      economy.EMPLOYMENT_RATE,
      work.YOUTH_UNEMPLOYMENT,
      work.LONG_TERM_UNEMPLOYMENT,
      work.MEDIAN_WAGE_WOMEN,
      work.MEDIAN_WAGE_MEN,
      work.PAY_GAP,
      work.MINIMUM_WAGE,
      work.AVERAGE_HOURS,
      work.PART_TIME_SHARE,
      work.POVERTY_RATE,
      work.GINI,
    ];
    case "housing": return [
      housing.DWELLINGS,
      housing.HOUSEHOLDS,
      housing.AVERAGE_HOUSEHOLD_SIZE,
      housing.MEDIAN_HOUSE_PRICE,
      housing.AVERAGE_RENT,
      housing.NEW_DWELLINGS,
      housing.OVERCROWDING,
    ];
    case "environment": return [
      environment.RENEWABLE_SHARE,
      environment.CO2_PER_CAPITA,
      environment.FOREST_COVER,
      environment.PROTECTED_LAND,
      environment.RECYCLING_RATE,
      environment.GOOD_AIR_DAYS,
    ];
    case "health": return [
      health.LIFE_EXPECTANCY.overall,
      health.LIFE_EXPECTANCY.women,
      health.LIFE_EXPECTANCY.men,
      health.HOSPITAL_BEDS,
      health.DOCTORS,
      health.HEALTH_SPENDING,
      health.SMOKING,
      health.OBESITY,
    ];
    case "education": return [
      education.LITERACY,
      education.COMPLETION,
      education.PUPILS_PER_TEACHER,
      education.EDUCATION_SPENDING,
    ];
    default: return [];
  }
}

function findResultsHtml(query) {
  const index = buildFigureIndex();
  const shown = searchFigures(query, index);
  if (shown.length === 0) {
    return `<p>No figures match “${escapeHtml(query)}”.</p>`;
  }
  return `<ul id="find-results-list">${shown.map((entry) => `<li><a href="${entry.route}">${entry.label}</a> — ${entry.display} <span class="figure-source">— ${entry.source}</span></li>`).join("")}</ul>`;
}

// Wires every control on the current page. Called after each render.
// `rerender` re-renders the whole page from state (used by toggles, sorts
// and selectors); the search box updates only its results, so typing never
// loses focus.
export function wirePage(route, state, rerender) {
  const navToggle = document.querySelector("#nav-toggle");
  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const nav = document.querySelector("nav");
      const open = nav.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const search = document.querySelector("#find-search");
  if (search) {
    search.addEventListener("input", () => {
      state.findQuery = search.value;
      const results = document.querySelector("#find-results");
      if (results) results.innerHTML = findResultsHtml(search.value);
    });
  }

  const rangeButtons = document.querySelectorAll("[data-range]");
  const rangeKey = { population: "popRange", economy: "econRange" };
  rangeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = rangeKey[button.getAttribute("data-page")];
      if (key) {
        state[key] = button.getAttribute("data-range");
        rerender();
      }
    });
  });

  document.querySelectorAll("#regions-table th[data-sort]").forEach((header) => {
    header.addEventListener("click", () => {
      const key = header.getAttribute("data-sort");
      if (state.regionSort.key === key) {
        state.regionSort.dir = state.regionSort.dir === "asc" ? "desc" : "asc";
      } else {
        state.regionSort = { key, dir: "asc" };
      }
      rerender();
    });
  });

  document.querySelectorAll("#regions-table tbody tr[data-region]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedRegion = row.getAttribute("data-region");
      rerender();
    });
  });

  const regionSelect = document.querySelector("#region-select");
  if (regionSelect) {
    regionSelect.addEventListener("change", () => {
      state.selectedRegion = regionSelect.value;
      rerender();
    });
  }

  const compareA = document.querySelector("#compare-a");
  const compareB = document.querySelector("#compare-b");
  if (compareA) {
    compareA.addEventListener("change", () => {
      state.compareA = compareA.value;
      rerender();
    });
  }
  if (compareB) {
    compareB.addEventListener("change", () => {
      state.compareB = compareB.value;
      rerender();
    });
  }
  const swap = document.querySelector("#compare-swap");
  if (swap) {
    swap.addEventListener("click", () => {
      const held = state.compareA;
      state.compareA = state.compareB;
      state.compareB = held;
      rerender();
    });
  }

  document.querySelectorAll("[data-csv]").forEach((button) => {
    button.addEventListener("click", () => {
      const csv = buildCsv(button.getAttribute("data-csv"), figuresForPage(button.getAttribute("data-csv")));
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `velmarra-${button.getAttribute("data-csv")}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    });
  });
}
