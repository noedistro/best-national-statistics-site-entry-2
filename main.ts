// Velmarra in Numbers v2 — the hand-in program (Node 22, standard library
// only). It copies app/ and screenshots/ from beside this file into /output
// (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-frontend.ts, the summary the judge
// reads: the screenshots, the first load's files and bytes, and the source.
//
// The grader mounts /output as a volume, so this program NEVER deletes the
// output directory itself: removing it outright throws EBUSY there and the
// grade run fails. It clears the directory's CONTENTS instead, one entry at
// a time, then writes fresh files. Two runs write identical bytes.
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// Remove every entry INSIDE a directory, never the directory itself.
function clearContents(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// Copy a directory tree file by file (plain files and directories only).
function copyTree(source, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(source)) {
    const from = join(source, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

mkdirSync(outDir, { recursive: true });
clearContents(outDir);
copyTree(join(here, "app"), join(outDir, "app"));
if (existsSync(join(here, "screenshots"))) {
  copyTree(join(here, "screenshots"), join(outDir, "screenshots"));
} else {
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
