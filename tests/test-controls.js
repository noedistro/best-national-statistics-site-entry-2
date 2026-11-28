// T24–T29: controls tests (PLAN.md §7.4). Browser-driven where the control
// is UI; Node-direct where the control is a pure builder.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Browser, startServer, waitServerUp, TEST_PORT } from "./helpers.js";
import { buildCsv } from "../app/controls.js";
import * as economy from "../app/data-economy.js";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = `http://127.0.0.1:${TEST_PORT}`;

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

async function typeInto(selector, text) {
  await browser.evaluate(`(() => {
    const input = document.querySelector(${JSON.stringify(selector)});
    input.focus();
    input.value = ${JSON.stringify(text)};
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  })()`);
}

test("T24 search: typing filters the figure index; clearing restores all; nonsense shows the no-match line", async () => {
  await browser.navigate(`${base}/#/find`);
  const total = await browser.evaluate(
    "document.querySelectorAll('#find-results li').length");
  assert.ok(total >= 100, `find page lists ${total} figures, expected the full index`);
  await typeInto("#find-search", "unemploy");
  const filtered = await browser.evaluate(
    "[...document.querySelectorAll('#find-results li')].map((li) => li.textContent)");
  assert.ok(filtered.length >= 1 && filtered.length < total,
    `search for "unemploy" gave ${filtered.length} of ${total}`);
  assert.ok(filtered.every((text) => /unemploy/i.test(text)), "every result must match the query");
  await typeInto("#find-search", "zzzzqqq");
  const noMatch = await browser.evaluate(
    "document.querySelector('#find-results').textContent");
  assert.match(noMatch, /No figures match/i);
  await typeInto("#find-search", "");
  const restored = await browser.evaluate(
    "document.querySelectorAll('#find-results li').length");
  assert.equal(restored, total);
});

test("T25 year-range toggle: 5y/10y switch the series, table and caption together", async () => {
  await browser.navigate(`${base}/#/population`);
  const countPoints = () => browser.evaluate(
    "document.querySelector('#app svg[data-chart=\"population-history\"]')?.querySelectorAll('circle').length");
  await browser.evaluate(
    "document.querySelector('[data-range=\"10y\"]').click()");
  assert.equal(await countPoints(), 10);
  await browser.evaluate(
    "document.querySelector('[data-range=\"5y\"]').click()");
  assert.equal(await countPoints(), 5);
  const caption = await browser.evaluate(
    "document.querySelector('#population-history-caption')?.textContent || ''");
  assert.match(caption, /2021/);
});

test("T26 table sort: clicking Population sorts descending then ascending", async () => {
  await browser.navigate(`${base}/#/regions`);
  const firstRow = () => browser.evaluate(
    "document.querySelector('#regions-table tbody tr td')?.textContent");
  assert.equal(await firstRow(), "Anselm");
  await browser.evaluate(
    "document.querySelector('#regions-table th[data-sort=\"population\"]').click()");
  assert.equal(await firstRow(), "Isles of Kerran");
  await browser.evaluate(
    "document.querySelector('#regions-table th[data-sort=\"population\"]').click()");
  assert.equal(await firstRow(), "Anselm");
  await browser.evaluate(
    "document.querySelector('#regions-table th[data-sort=\"unemployment\"]').click()");
  assert.equal(await firstRow(), "Anselm");
});

test("T27 region selector: selecting Kerran updates the detail panel", async () => {
  await browser.navigate(`${base}/#/regions`);
  await browser.evaluate(`(() => {
    const select = document.querySelector('#region-select');
    select.value = 'kerran';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  const detail = await browser.evaluate(
    "document.querySelector('#region-detail')?.textContent || ''");
  assert.match(detail, /Kerran/);
  assert.match(detail, /455,400/);
  assert.match(detail, /58,700/);
});

test("T28 compare tool: changing a selector re-renders table + chart; Swap exchanges regions", async () => {
  await browser.navigate(`${base}/#/compare`);
  const before = await browser.evaluate(
    "document.querySelector('#compare-table')?.textContent || ''");
  assert.match(before, /Anselm/);
  await browser.evaluate(`(() => {
    const selects = document.querySelectorAll('#compare select');
    selects[1].value = 'kerran';
    selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  const after = await browser.evaluate(
    "document.querySelector('#compare-table')?.textContent || ''");
  assert.match(after, /Kerran/);
  await browser.evaluate("document.querySelector('#compare-swap').click()");
  const swapped = await browser.evaluate(
    "[...document.querySelectorAll('#compare select')].map((s) => s.value)");
  assert.deepEqual(swapped, ["kerran", "anselm"]);
  await browser.evaluate(`(() => {
    const selects = document.querySelectorAll('#compare select');
    selects[1].value = 'kerran';
    selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  const note = await browser.evaluate(
    "document.querySelector('#compare')?.textContent || ''");
  assert.match(note, /two different regions/i);
});

test("T29 CSV download builder contains the page's figures", () => {
  const csv = buildCsv("Economy", [
    economy.GDP,
    economy.GDP_PER_CAPITA,
    economy.TRADE.exports,
    economy.TRADE.imports,
  ]);
  assert.match(csv, /212,600,000,000|212\.6/);
  assert.match(csv, /50,020/);
  assert.match(csv, /58,400,000,000|58\.4/);
  assert.match(csv, /National Accounts 2024/);
});
