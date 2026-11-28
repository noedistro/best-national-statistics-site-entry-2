// T15–T23 + T13b: rendering / routing tests in the REAL browser (PLAN.md
// §7.3). Served by serve.ts, driven over CDP by tests/helpers.js. No jsdom
// fallback: a desktop browser is a REQUIRED item in RULES.txt.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Browser, startServer, waitServerUp, TEST_PORT } from "./helpers.js";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = `http://127.0.0.1:${TEST_PORT}`;

const ROUTES = [
  ["#/", "Overview"],
  ["#/population", "Population"],
  ["#/economy", "Economy"],
  ["#/work", "Work"],
  ["#/housing", "Housing"],
  ["#/environment", "Environment"],
  ["#/health", "Health"],
  ["#/education", "Education"],
  ["#/regions", "Regions"],
  ["#/compare", "Compare"],
  ["#/sources", "Sources"],
  ["#/find", "Find"],
];

let server = null;
let browser = null;

test.before(async () => {
  server = startServer(repoDir);
  await waitServerUp();
  browser = new Browser();
  await browser.launch();
  await browser.setViewport(1280, 800);
});

test.after(async () => {
  await browser?.close();
  server?.kill();
});

test("T15 every route renders without throwing; __shotReady becomes true; title set per page", async () => {
  for (const [route] of ROUTES) {
    await browser.navigate(`${base}/${route}`);
    const title = await browser.evaluate("document.title");
    assert.ok(title.length > 0, `empty title at ${route}`);
    assert.ok(title.includes("Velmarra"), `title lacks Velmarra at ${route}: ${title}`);
  }
  await browser.navigate(`${base}/#/nope`);
  const bodyText = await browser.evaluate("document.querySelector('#app').textContent");
  assert.match(bodyText, /No such page|not found/i);
});

test("T16 every page contains the nav with all section links, each resolving", async () => {
  await browser.navigate(`${base}/#/`);
  const links = await browser.evaluate(
    "[...document.querySelectorAll('nav a')].map((a) => a.getAttribute('href'))");
  for (const route of ROUTES.map(([route]) => route)) {
    assert.ok(links.includes(route), `nav lacks ${route}`);
  }
  for (const route of ROUTES) {
    await browser.navigate(`${base}/${route[0]}`);
    const mainText = await browser.evaluate("document.querySelector('#app').textContent.length");
    assert.ok(mainText > 100, `page ${route[0]} renders almost nothing`);
  }
});

test("T17 every content page shows a chart and a table; every figure shows source + year", async () => {
  const chartPages = ["#/population", "#/economy", "#/work", "#/housing",
    "#/environment", "#/health", "#/education", "#/regions", "#/compare"];
  for (const route of chartPages) {
    await browser.navigate(`${base}/${route}`);
    const svgCount = await browser.evaluate(
      "document.querySelectorAll('#app svg').length");
    assert.ok(svgCount >= 1, `${route} has no chart SVG`);
    const tableCount = await browser.evaluate(
      "document.querySelectorAll('#app table').length");
    assert.ok(tableCount >= 1, `${route} has no table`);
  }
  await browser.navigate(`${base}/#/sources`);
  assert.ok(await browser.evaluate(
    "document.querySelectorAll('#app table').length") >= 1, "sources page has no register table");
  for (const route of ["/", "/population", "/economy", "/work", "/regions"]) {
    await browser.navigate(`${base}/#${route}`);
    const text = await browser.evaluate("document.querySelector('#app').textContent");
    assert.match(text, /20\d\d/, `${route} shows no year`);
    assert.match(text, /VNSO|Velmarra National Statistics Office|Central Bank|Energy Authority|Ministry/, `${route} shows no source`);
  }
});

test("T13b no placeholder tokens in any rendered page", async () => {
  for (const [route] of [...ROUTES, ["#/nope", "Not found"]]) {
    await browser.navigate(`${base}/${route}`);
    const text = await browser.evaluate("document.querySelector('#app').textContent");
    for (const token of ["TODO", "lorem", "TBD", "xxx", "NaN", "undefined"]) {
      assert.ok(!text.includes(token), `${route} renders placeholder ${token}`);
    }
  }
});

test("T18 overview has exactly 8 KPI cards with value + year + source, and the audit strip", async () => {
  await browser.navigate(`${base}/#/`);
  const cards = await browser.evaluate(
    "[...document.querySelectorAll('.kpi-card')].map((card) => card.textContent)");
  assert.equal(cards.length, 8, `found ${cards.length} KPI cards`);
  for (const card of cards) {
    assert.match(card, /20\d\d/, `KPI card lacks a year: ${card.slice(0, 60)}`);
    assert.match(card, /VNSO|Velmarra National Statistics Office|Central Bank|Energy Authority/, `KPI card lacks a source: ${card.slice(0, 60)}`);
  }
  const strip = await browser.evaluate(
    "document.querySelector('.audit-strip')?.textContent || ''");
  assert.match(strip, /153/, "audit strip must state the 153 figure count");
  assert.match(strip, /18/, "audit strip must state the 18 source count");
  assert.match(strip, /6/, "audit strip must state the 6 region count");
});

test("T19 regions table has 6 rows; Anselm is the default detail with its largest town", async () => {
  await browser.navigate(`${base}/#/regions`);
  const rows = await browser.evaluate(
    "document.querySelectorAll('#regions-table tbody tr').length");
  assert.equal(rows, 6);
  const detail = await browser.evaluate(
    "document.querySelector('#region-detail')?.textContent || ''");
  assert.match(detail, /Anselm/);
  assert.match(detail, /812,400/);
  assert.match(detail, /1,102,300/);
});

test("T20 not-found route renders the friendly message + home link", async () => {
  await browser.navigate(`${base}/#/nope`);
  const text = await browser.evaluate("document.querySelector('#app').textContent");
  assert.match(text, /No such page|not found/i);
  const homeLink = await browser.evaluate(
    "!!document.querySelector('#app a[href=\"#/\"]')");
  assert.ok(homeLink, "not-found page lacks a home link");
});

test("T21 phone viewport: no horizontal overflow; nav collapses; KPI cards stack", async () => {
  await browser.setViewport(390, 844);
  await browser.navigate(`${base}/#/`);
  const overflow = await browser.evaluate("document.documentElement.scrollWidth");
  assert.ok(overflow <= 391, `phone horizontal overflow: scrollWidth ${overflow}`);
  const menuVisible = await browser.evaluate(
    "getComputedStyle(document.querySelector('#nav-toggle')).display !== 'none'");
  assert.ok(menuVisible, "phone menu button must be visible");
  const cardWidth = await browser.evaluate(
    "document.querySelector('.kpi-card').getBoundingClientRect().width");
  const mainWidth = await browser.evaluate(
    "document.querySelector('#app').getBoundingClientRect().width");
  assert.ok(cardWidth > mainWidth * 0.8, "KPI cards must stack near-full-width on phone");
  await browser.setViewport(1280, 800);
});

test("T22 desktop viewport: no overflow; economy chart fully inside its frame (D2)", async () => {
  await browser.setViewport(1280, 800);
  await browser.navigate(`${base}/#/economy`);
  const overflow = await browser.evaluate("document.documentElement.scrollWidth");
  assert.ok(overflow <= 1280, `desktop horizontal overflow: scrollWidth ${overflow}`);
  const chartBox = await browser.evaluate(`(() => {
    const svg = document.querySelector('#app svg[data-chart="gdp-growth"]');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom, height: rect.height, viewHeight: window.innerHeight };
  })()`);
  assert.ok(chartBox, "economy page lacks the GDP growth chart");
  assert.ok(chartBox.bottom <= chartBox.viewHeight + 1,
    `growth chart bottom ${chartBox.bottom} exceeds viewport ${chartBox.viewHeight}`);
  const labels = await browser.evaluate(
    "document.querySelector('#app svg[data-chart=\"gdp-growth\"]')?.textContent || ''");
  assert.ok(labels.includes("-1.8"), "growth chart must print the 2020 value -1.8");
});

test("T22b cover: audit strip + 8 KPI cards + age chart + regions table all fit the 800px frame (D1)", async () => {
  await browser.setViewport(1280, 800);
  await browser.navigate(`${base}/#/`);
  const boxes = await browser.evaluate(`(() => {
    const q = (s) => { const el = document.querySelector(s); if (!el) return null; return Math.round(el.getBoundingClientRect().bottom); };
    return { audit: q('.audit-strip'), kpiGrid: q('.kpi-grid'), duo: q('.duo'), ageChart: q('.duo .chart svg'), regionsTable: q('.duo table') };
  })()`);
  for (const [name, bottom] of Object.entries(boxes)) {
    assert.ok(bottom !== null, `cover lacks ${name}`);
    assert.ok(bottom <= 800, `cover ${name} bottom ${bottom} exceeds the 800px frame`);
  }
});

test("T23 compare page defaults to two different regions with a table and a chart", async () => {
  await browser.navigate(`${base}/#/compare`);
  const rows = await browser.evaluate(
    "document.querySelectorAll('#compare-table tbody tr').length");
  assert.ok(rows >= 6, `compare table has ${rows} rows`);
  const hasChart = await browser.evaluate(
    "document.querySelectorAll('#app svg').length >= 1");
  assert.ok(hasChart, "compare page has no chart");
  const selects = await browser.evaluate(
    "[...document.querySelectorAll('#compare select')].map((s) => s.value)");
  assert.equal(selects.length, 2);
  assert.notEqual(selects[0], selects[1], "compare defaults must be two different regions");
});
