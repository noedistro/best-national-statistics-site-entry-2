// T31: the binding figure count (PLAN.md §7.5). The title number comes from
// this count — never the reverse. Derived from RULES.txt criterion 2.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as population from "../app/data-population.js";
import * as economy from "../app/data-economy.js";
import * as work from "../app/data-work.js";
import * as housing from "../app/data-housing.js";
import * as environment from "../app/data-environment.js";
import * as health from "../app/data-health.js";
import * as education from "../app/data-education.js";
import * as regions from "../app/data-regions.js";
import * as disputes from "../app/data-disputes.js";
import * as overview from "../app/data-overview.js";
import { collectFigures } from "./figures-walk.js";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("T31 figure count equals the number in TITLE.txt and README.md", () => {
  const figures = collectFigures([population, economy, work, housing,
    environment, health, education, regions, disputes, overview]);
  const title = fs.readFileSync(path.join(repoDir, "TITLE.txt"), "utf8").trim();
  const titleMatch = title.match(/(\d+) sourced figures/);
  assert.ok(titleMatch, `TITLE.txt has no figure count: ${title}`);
  const titleCount = Number(titleMatch[1]);
  assert.equal(figures.length, titleCount,
    `counted ${figures.length} figures but TITLE.txt says ${titleCount}`);
  assert.equal(figures.length, 153, `expected 153 figures, counted ${figures.length}`);
  const readme = fs.readFileSync(path.join(repoDir, "README.md"), "utf8");
  assert.ok(readme.includes("153 sourced figures"), "README must state 153 sourced figures");
  assert.ok(readme.includes("16 charts"), "README must state 16 charts");
  const titleLength = [...title].length;
  assert.ok(titleLength >= 85 && titleLength <= 104, `title is ${titleLength} chars`);
});
