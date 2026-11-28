// T01–T06: gate / limits tests (PLAN.md §7.1). Derived from RULES.txt "The
// gate": app_files, references, screenshots, dossier_matches.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import os from "node:os";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(repoDir, "app");
const shotsDir = path.join(repoDir, "screenshots");

function listFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(full);
      listFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    } else {
      out.push(full); // symlink / special file: counted AND flagged by T01
    }
  }
  return out;
}

function readJpegDimensions(file) {
  const buffer = fs.readFileSync(file);
  assert.equal(buffer[0], 0xff, "not a JPEG");
  assert.equal(buffer[1], 0xd8, "not a JPEG");
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) throw new Error("bad JPEG marker");
    const marker = buffer[offset + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }
    const length = buffer.readUInt16BE(offset + 2);
    offset += 2 + length;
  }
  throw new Error("no JPEG SOF marker found");
}

function readPngDimensions(file) {
  const buffer = fs.readFileSync(file);
  assert.deepEqual([...buffer.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "not a PNG");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test("T01 app_files: app/ within the gate limits", () => {
  const entries = listFiles(appDir);
  assert.ok(entries.length <= 993, `app/ has ${entries.length} entries`);
  let totalBytes = 0;
  for (const entry of entries) {
    const stat = fs.lstatSync(entry);
    assert.ok(stat.isFile() || stat.isDirectory(), `special file in app/: ${entry}`);
    assert.ok(!stat.isSymbolicLink(), `symlink in app/: ${entry}`);
    assert.ok(Buffer.byteLength(entry) <= 1000, `path too long: ${entry}`);
    if (stat.isFile()) totalBytes += stat.size;
  }
  assert.ok(totalBytes <= 16 * 1024 * 1024, `app/ is ${totalBytes} bytes`);
  const indexStat = fs.statSync(path.join(appDir, "index.html"));
  assert.ok(indexStat.isFile() && indexStat.size <= 1024 * 1024);
});

test("T02 screenshots: 3-4 images, valid names, sizes and dimensions", () => {
  const files = fs.readdirSync(shotsDir)
    .filter((name) => !name.startsWith("."))
    .map((name) => path.join(shotsDir, name))
    .filter((file) => fs.statSync(file).isFile());
  assert.ok(files.length >= 3 && files.length <= 4, `found ${files.length} screenshots`);
  for (const file of files) {
    const name = path.basename(file);
    assert.match(name, /^[A-Za-z0-9._-]+$/, `bad screenshot name ${name}`);
    assert.ok(name.length >= 1 && name.length <= 128);
    assert.ok(!name.startsWith(".") && !name.startsWith("-"));
    const stat = fs.statSync(file);
    assert.ok(stat.size <= 256 * 1024, `${name} is ${stat.size} bytes`);
    const dimensions = name.endsWith(".png") ? readPngDimensions(file) : readJpegDimensions(file);
    const longSide = Math.max(dimensions.width, dimensions.height);
    const shortSide = Math.min(dimensions.width, dimensions.height);
    assert.ok(longSide <= 1280, `${name} long side ${longSide}`);
    assert.ok(shortSide >= 360, `${name} short side ${shortSide}`);
  }
});

test("T03 dossier: two main.ts runs write byte-identical output", { timeout: 60000 }, () => {
  const dirA = fs.mkdtempSync(path.join(os.tmpdir(), "v2-out-a-"));
  const dirB = fs.mkdtempSync(path.join(os.tmpdir(), "v2-out-b-"));
  try {
    for (const dir of [dirA, dirB]) {
      execFileSync("node", ["main.ts"], {
        cwd: repoDir,
        env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
        stdio: "pipe",
      });
    }
    const tree = (dir) => {
      const found = [];
      const walk = (current) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
          const full = path.join(current, entry.name);
          if (entry.isDirectory()) walk(full);
          else found.push(path.relative(dir, full));
        }
      };
      walk(dir);
      return found.sort();
    };
    assert.deepEqual(tree(dirA), tree(dirB));
    for (const relative of tree(dirA)) {
      assert.deepEqual(fs.readFileSync(path.join(dirA, relative)), fs.readFileSync(path.join(dirB, relative)), relative);
    }
    const dossier = fs.readFileSync(path.join(dirA, "dossier.json"));
    assert.ok(dossier.length <= 1.5 * 1024 * 1024, `dossier.json is ${dossier.length} bytes`);
  } finally {
    fs.rmSync(dirA, { recursive: true, force: true });
    fs.rmSync(dirB, { recursive: true, force: true });
  }
});

test("T04 main.ts writes into a tmpfs-mounted output dir (no rmSync of the dir itself)", { timeout: 60000 }, () => {
  const mountPoint = fs.mkdtempSync(path.join(os.tmpdir(), "v2-mnt-"));
  try {
    const script = `mount -t tmpfs tmpfs ${mountPoint} && MAKEFUN_OUTPUT_DIR=${mountPoint} node main.ts && ls ${mountPoint}`;
    const result = spawnSync("unshare", ["-rm", "sh", "-c", script], { cwd: repoDir, encoding: "utf8" });
    assert.equal(result.status, 0, `mounted run failed: ${result.stderr}\n${result.stdout}`);
    assert.ok(result.stdout.includes("dossier.json"), "dossier.json missing from mounted output");
  } finally {
    fs.rmSync(mountPoint, { recursive: true, force: true });
  }
});

test("T05 main.ts never deletes the output dir itself", () => {
  const mainTs = fs.readFileSync(path.join(repoDir, "main.ts"), "utf8");
  // The output dir variable is outDir. Clearing its CONTENTS (rmSync of a
  // child path built with join(outDir, entry)) is allowed; deleting outDir
  // itself is the EBUSY bug and is forbidden.
  assert.ok(!/rmSync\(\s*outDir\b/.test(mainTs), "main.ts rmSyncs the output dir itself");
  assert.ok(!/\brm\(\s*outDir\b/.test(mainTs), "main.ts rms the output dir itself");
  assert.ok(!/rmSync\(\s*outputDir\b/.test(mainTs), "main.ts rmSyncs the output dir itself");
});

test("T06 references: zero absolute URLs and no forbidden runtime loads in app/", () => {
  const files = listFiles(appDir).filter((file) => /\.(html|js|mjs|css)$/.test(file));
  assert.ok(files.length > 0, "no app source files found");
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const bad of ["http://", "https://", "ws://", "wss://"]) {
      assert.ok(!text.includes(bad), `${file} names absolute URL ${bad}`);
    }
    for (const pattern of [/src="\/\//, /href="\/\//, /url\(\/\//, /from\s+"\/\//, /import\("\/\//]) {
      assert.ok(!pattern.test(text), `${file} has a protocol-relative URL: ${pattern}`);
    }
    for (const token of ["fetch(", "XMLHttpRequest", "WebSocket", "eval(", "new Function", "serviceWorker", "document.cookie", "data:text/javascript"]) {
      assert.ok(!text.includes(token), `${file} contains forbidden ${token}`);
    }
    assert.ok(!/\bimport\s*\(/.test(text.replace(/\/\/.*$/gm, "")), `${file} uses dynamic import()`);
  }
  // Every local script/link reference resolves to a file inside app/.
  const indexHtml = fs.readFileSync(path.join(appDir, "index.html"), "utf8");
  for (const match of indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (target.startsWith("#") || target.startsWith("data:")) continue;
    const resolved = path.resolve(appDir, target.replace(/^\//, ""));
    assert.ok(fs.existsSync(resolved), `index.html references missing file ${target}`);
    assert.ok(resolved.startsWith(appDir), `index.html references file outside app/ ${target}`);
  }
});
