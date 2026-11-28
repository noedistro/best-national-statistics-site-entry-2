// T30, T33, T34: edge cases (PLAN.md §7.5). Extreme scanning: empty input,
// malformed data, duplicates, ordering, boundaries, extreme numbers.
import test from "node:test";
import assert from "node:assert/strict";
import { barChart, lineChart } from "../app/charts.js";
import { formatNumber, formatPercent, formatMoney } from "../app/format.js";
import { searchFigures, buildFigureIndex, sortRows } from "../app/controls.js";
import { validateRegions } from "../app/data-regions.js";
import { figureLine } from "../app/views.js";

test("T30 empty input: empty search shows all figures; empty series renders an honest line", () => {
  const index = buildFigureIndex();
  assert.ok(index.length > 0, "figure index must not be empty");
  assert.equal(searchFigures("", index).length, index.length);
  assert.ok(barChart({ label: "Empty", values: [] }).includes("No data"));
  assert.ok(lineChart({ label: "Empty", sourceId: "S1", unit: "units", points: [] }).includes("No data"));
});

test("T33 malformed data: a figure missing year/sourceId renders 'Source not stated', never throws", () => {
  const broken = { label: "Broken figure", value: 42, unit: "things" };
  const html = figureLine(broken);
  assert.ok(html.includes("42"), "value still renders");
  assert.ok(html.includes("Source not stated"), "missing source must be stated honestly");
  const brokenYear = { label: "No year", value: 7, unit: "things", sourceId: "S1" };
  assert.ok(figureLine(brokenYear).includes("Source not stated"));
});

test("T34 duplicates, ordering, boundaries, extreme formatters", () => {
  // Duplicate region names are rejected by the data validator.
  assert.throws(() => validateRegions([
    { name: "Anselm", population: { value: 1, year: 2025, sourceId: "S1" } },
    { name: "Anselm", population: { value: 2, year: 2025, sourceId: "S1" } },
  ]), /duplicate/i);
  // Sorting is stable for equal values.
  const rows = [
    { name: "B", value: 5 },
    { name: "A", value: 5 },
    { name: "C", value: 3 },
  ];
  const sorted = sortRows(rows, "value", "desc");
  assert.deepEqual(sorted.map((row) => row.name), ["B", "A", "C"]);
  // A one-point series renders a single point without error.
  const single = lineChart({
    label: "One point",
    sourceId: "S1",
    unit: "units",
    points: [{ year: 2025, value: 9 }],
  });
  assert.ok(single.includes("2025") && single.includes("9"));
  // Formatters: 0, negatives, huge numbers.
  assert.equal(formatNumber(0), "0");
  assert.equal(formatNumber(-1234567), "-1,234,567");
  assert.equal(formatNumber(1234567890), "1,234,567,890");
  assert.equal(formatPercent(-1.8), "-1.8%");
  assert.equal(formatMoney(0), "VLM 0");
  assert.equal(formatMoney(1000000000000), "VLM 1,000,000,000,000");
});
