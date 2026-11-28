// T32 + T35: chart-bounds and extreme-value tests (PLAN.md §7.5).
// T32 is the regression test for v1's defect D2 (the economy growth chart
// clipped out of its frame). Every plotted coordinate must lie inside the
// chart's viewBox, with no NaN/Infinity anywhere in the SVG.
import test from "node:test";
import assert from "node:assert/strict";
import { barChart, lineChart, donutChart } from "../app/charts.js";
import * as population from "../app/data-population.js";
import * as economy from "../app/data-economy.js";
import * as work from "../app/data-work.js";
import * as housing from "../app/data-housing.js";
import * as environment from "../app/data-environment.js";
import * as health from "../app/data-health.js";
import * as education from "../app/data-education.js";
import * as regions from "../app/data-regions.js";

function svgViewBox(svg) {
  const match = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  assert.ok(match, `no viewBox in ${svg.slice(0, 120)}`);
  return { width: Number(match[1]), height: Number(match[2]) };
}

function assertSvgInBounds(svg, label) {
  const box = svgViewBox(svg);
  assert.ok(!/NaN|Infinity/.test(svg), `${label}: NaN or Infinity in SVG`);
  const numbers = [];
  for (const match of svg.matchAll(/(?:cx|cy|x|y|width|height|r)="(-?[\d.]+)"/g)) {
    numbers.push(Number(match[1]));
  }
  for (const match of svg.matchAll(/points="([^"]+)"/g)) {
    for (const pair of match[1].trim().split(/\s+/)) {
      for (const piece of pair.split(",")) numbers.push(Number(piece));
    }
  }
  assert.ok(numbers.length > 0, `${label}: no coordinates found in SVG`);
  for (const value of numbers) {
    assert.ok(Number.isFinite(value), `${label}: non-finite coordinate`);
    assert.ok(value >= -0.5 && value <= Math.max(box.width, box.height) + 0.5,
      `${label}: coordinate ${value} outside viewBox ${box.width}x${box.height}`);
  }
  // x-like coordinates must fit the width, y-like the height (checked
  // separately by attribute name where the SVG gives them).
  for (const match of svg.matchAll(/(?:cx|x)="(-?[\d.]+)"/g)) {
    assert.ok(Number(match[1]) >= -0.5 && Number(match[1]) <= box.width + 0.5,
      `${label}: x ${match[1]} outside width ${box.width}`);
  }
  for (const match of svg.matchAll(/(?:cy|y)="(-?[\d.]+)"/g)) {
    assert.ok(Number(match[1]) >= -0.5 && Number(match[1]) <= box.height + 0.5,
      `${label}: y ${match[1]} outside height ${box.height}`);
  }
}

const CHART_CASES = [
  ["age structure bars", () => barChart({
    label: "Population by age group, 2025",
    values: population.AGE_GROUPS.map((group) => ({ label: group.group, value: group.share.value })),
  })],
  ["population history line", () => lineChart(population.POPULATION_HISTORY)],
  ["GDP growth line", () => lineChart(economy.GDP_GROWTH)],
  ["GDP by sector donut", () => donutChart({
    label: "GDP by sector, 2024",
    parts: economy.GDP_BY_SECTOR.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["employment by sector bars", () => barChart({
    label: "Employment by sector, 2025",
    values: economy.EMPLOYMENT_BY_SECTOR.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["age structure bars (population page)", () => barChart({
    label: "Population by age group, 2025",
    values: population.AGE_GROUPS.map((group) => ({ label: group.group, value: group.share.value })),
  })],
  ["CPI by group bars", () => barChart({
    label: "CPI inflation by group, 2025",
    values: economy.CPI_BY_GROUP.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["wage by sector bars", () => barChart({
    label: "Median monthly wage by sector, 2024",
    values: work.WAGE_BY_SECTOR.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["tenure donut", () => donutChart({
    label: "Households by tenure, 2024",
    parts: housing.TENURE.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["energy mix bars", () => barChart({
    label: "Electricity mix, 2024",
    values: environment.ENERGY_MIX.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["infant mortality line", () => lineChart(health.INFANT_MORTALITY)],
  ["smoking and obesity bars", () => barChart({
    label: "Adults smoking and with obesity, 2024",
    values: [
      { label: "Smoking", value: health.SMOKING.value },
      { label: "Obesity", value: health.OBESITY.value },
    ],
  })],
  ["enrolment bars", () => barChart({
    label: "Net enrolment by level, 2025",
    values: education.ENROLMENT.map((part) => ({ label: part.label, value: part.value })),
  })],
  ["regional population bars", () => barChart({
    label: "Population by region, 2025",
    values: regions.REGIONS.map((region) => ({ label: region.name, value: region.population.value })),
  })],
  ["regional unemployment bars", () => barChart({
    label: "Unemployment rate by region, 2025",
    values: regions.REGIONS.map((region) => ({ label: region.name, value: region.unemployment.value })),
  })],
  ["compare dual bars", () => barChart({
    label: "Anselm vs Northreach",
    values: [
      { label: "Anselm pop.", value: 1102300 },
      { label: "Northreach pop.", value: 684500 },
    ],
  })],
];

test("T32 every chart renders inside its viewBox (v1 D2 regression test)", () => {
  assert.equal(CHART_CASES.length, 16, "chart inventory changed — update the title count if this is real");
  for (const [label, build] of CHART_CASES) {
    assertSvgInBounds(build(), label);
  }
});

test("T32b the 2020 GDP dip (-1.8%) is rendered with its label inside the frame", () => {
  const svg = lineChart(economy.GDP_GROWTH);
  assert.ok(svg.includes("-1.8"), "the 2020 value -1.8 must be printed on the chart");
  assertSvgInBounds(svg, "GDP growth line");
});

test("T35 chart builders handle 0, huge and negative values without NaN/Infinity", () => {
  const wild = [
    { label: "Zero", value: 0 },
    { label: "Huge", value: 1e12 },
    { label: "Negative", value: -42 },
  ];
  assertSvgInBounds(barChart({ label: "Wild values", values: wild }), "wild bar chart");
  const wildLine = lineChart({
    label: "Wild line",
    sourceId: "S1",
    unit: "units",
    points: [
      { year: 2020, value: 0 },
      { year: 2021, value: 1e12 },
      { year: 2022, value: -42 },
    ],
  });
  assertSvgInBounds(wildLine, "wild line chart");
  assertSvgInBounds(donutChart({
    label: "Wild donut",
    parts: [
      { label: "A", value: 0 },
      { label: "B", value: 100 },
    ],
  }), "wild donut chart");
});
