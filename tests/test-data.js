// T07–T14: data-consistency tests (PLAN.md §7.2). Derived from RULES.txt
// criterion 2 (each figure with its source and year; internally consistent)
// and the PLAN.md §4 data plan. All numbers are the plan's own figures.
import test from "node:test";
import assert from "node:assert/strict";
import { SOURCES, sourceById } from "../app/data-sources.js";
import * as population from "../app/data-population.js";
import * as economy from "../app/data-economy.js";
import * as work from "../app/data-work.js";
import * as housing from "../app/data-housing.js";
import * as environment from "../app/data-environment.js";
import * as health from "../app/data-health.js";
import * as education from "../app/data-education.js";
import * as regions from "../app/data-regions.js";
import * as disputes from "../app/data-disputes.js";
import { collectFigureObjects } from "./figures-walk.js";

const ALL_MODULES = [population, economy, work, housing, environment, health, education, regions, disputes];

test("T07 regional populations sum to the national total exactly", () => {
  const sum = regions.REGIONS.reduce((total, region) => total + region.population.value, 0);
  assert.equal(sum, population.POPULATION_TOTAL.value);
  assert.equal(sum, 4284600);
});

test("T08 age-group counts sum to the total; shares sum to 100.0", () => {
  const countSum = population.AGE_GROUPS.reduce((total, group) => total + group.count.value, 0);
  assert.equal(countSum, population.POPULATION_TOTAL.value);
  const shareSum = population.AGE_GROUPS.reduce((total, group) => total + group.share.value, 0);
  assert.ok(Math.abs(shareSum - 100) <= 0.05, `age shares sum to ${shareSum}`);
});

test("T09 sector, tenure and energy shares each sum to 100.0; renewable = hydro + wind + geothermal", () => {
  const sumShares = (figures) => figures.reduce((total, figure) => total + figure.value, 0);
  assert.ok(Math.abs(sumShares(economy.GDP_BY_SECTOR) - 100) <= 0.05);
  assert.ok(Math.abs(sumShares(economy.EMPLOYMENT_BY_SECTOR) - 100) <= 0.05);
  assert.ok(Math.abs(sumShares(housing.TENURE) - 100) <= 0.05);
  assert.ok(Math.abs(sumShares(environment.ENERGY_MIX) - 100) <= 0.05);
  const renewable = environment.ENERGY_MIX
    .filter((part) => ["Hydro", "Wind", "Geothermal"].includes(part.label))
    .reduce((total, part) => total + part.value, 0);
  assert.ok(Math.abs(renewable - environment.RENEWABLE_SHARE.value) <= 0.05);
});

test("T10 births - deaths + net migration = population change", () => {
  const vital = population.VITAL_STATISTICS;
  const computed = vital.births.value - vital.deaths.value + vital.netMigration.value;
  assert.equal(computed, population.POPULATION_CHANGE.value);
  assert.equal(computed, 34000);
});

test("T11 exports - imports = surplus; regional GDP within 1%; weighted unemployment rounds to 4.6%", () => {
  const trade = economy.TRADE;
  const surplus = trade.exports.value - trade.imports.value;
  assert.ok(Math.abs(surplus - trade.surplus.value) < 0.05, `surplus ${surplus}`);
  const regionalGdp = regions.REGIONS.reduce(
    (total, region) => total + region.population.value * region.gdpPerCapita.value, 0);
  const nationalGdp = economy.GDP.value;
  assert.ok(Math.abs(regionalGdp - nationalGdp) / nationalGdp < 0.01,
    `regional GDP ${regionalGdp} vs national ${nationalGdp}`);
  const weightedUnemployment = regions.REGIONS.reduce(
    (total, region) => total + region.population.value * region.unemployment.value, 0)
    / population.POPULATION_TOTAL.value;
  assert.equal(Math.round(weightedUnemployment * 10) / 10, 4.6);
});

test("T12 every figure has value, unit, year, sourceId; every sourceId exists; every source has publisher + year", () => {
  for (const figure of collectFigureObjects(ALL_MODULES)) {
    assert.equal(typeof figure.value, "number", JSON.stringify(figure));
    assert.equal(typeof figure.unit, "string");
    assert.ok(figure.unit.length > 0);
    assert.equal(typeof figure.year, "number");
    assert.equal(typeof figure.sourceId, "string");
    assert.ok(sourceById(figure.sourceId), `unknown source ${figure.sourceId}`);
  }
  for (const source of SOURCES) {
    assert.ok(source.publisher && source.publisher.length > 0, source.id);
    assert.equal(typeof source.year, "number", source.id);
    assert.ok(source.title && source.title.length > 0, source.id);
  }
  assert.equal(SOURCES.length, 18);
});

test("T13 no placeholder tokens in any data file", () => {
  const blob = JSON.stringify(ALL_MODULES.map((module) => Object.values(module)));
  for (const token of ["TODO", "lorem", "Lorem", "TBD", "xxx", "NaN", "undefined"]) {
    assert.ok(!blob.includes(token), `placeholder token ${token} found in data`);
  }
  for (const figure of collectFigureObjects(ALL_MODULES)) {
    assert.ok(!Number.isNaN(figure.value), JSON.stringify(figure));
    assert.ok(figure.value !== "" && figure.value !== null);
  }
});

test("T14 new-section invariants: pay gap, household size, towns, CPI groups", () => {
  const gap = (work.MEDIAN_WAGE_MEN.value - work.MEDIAN_WAGE_WOMEN.value)
    / work.MEDIAN_WAGE_MEN.value * 100;
  assert.ok(Math.abs(gap - work.PAY_GAP.value) <= 0.1, `pay gap ${gap}`);
  const size = population.POPULATION_TOTAL.value / housing.HOUSEHOLDS.value;
  assert.ok(Math.abs(size - housing.AVERAGE_HOUSEHOLD_SIZE.value) <= 0.01, `household size ${size}`);
  for (const region of regions.REGIONS) {
    assert.ok(region.largestTown.value < region.population.value, region.name);
  }
  for (const figure of economy.CPI_BY_GROUP) {
    assert.ok(figure.value >= 0 && figure.value <= 10, JSON.stringify(figure));
  }
  assert.equal(disputes.DISPUTES.length, 3);
  for (const dispute of disputes.DISPUTES) {
    assert.ok(dispute.headline && dispute.alternative && dispute.ourCall);
    assert.notEqual(dispute.headline.value, dispute.alternative.value);
  }
});
