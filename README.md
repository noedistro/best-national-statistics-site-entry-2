# Velmarra in Numbers — the Chief Statistician's Yearbook

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/noedistro/best-national-statistics-site-entry-2/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/noedistro/best-national-statistics-site-entry-2/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

Velmarra Yearbook v2 — 6 regions, 153 sourced figures, 11 sections, 16 charts, 18 sources.

A national statistics site for the fictional Republic of Velmarra, built for the
[make.fun best-national-statistics-site bounty](https://make.fun/c/best-national-statistics-site-20261126-0539).
It is a working site, not a demo: twelve sections reached by links, sixteen
charts, a region comparison tool, a search index across all 153 figures, and a
sources page that shows three disputed figures in two versions each, with the
Office's call on which version is the headline. Every figure carries its value,
its year and its source. The site is static files under `app/` and works with
no network request, on a desktop and on a phone.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080>. The overview is the cover: an audit strip,
eight headline indicators, an age-structure chart beside a regions table, and
the latest releases.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with the kit's
`buildDossier`. It never deletes the output directory itself — it clears the
directory's contents instead, so it is safe where the grader mounts `/output`.

## Screenshots

Four JPEGs in `screenshots/`, taken in a real browser of the site's own code:
the dense overview (cover), the compare tool, the economy page, and the
overview at phone size. `shots.json` records which route and viewport each
one was taken of.

## Tests

```sh
node --test tests/test-data.js tests/test-count.js tests/test-charts.js tests/test-edge.js tests/test-gate.js tests/test-render.js tests/test-controls.js
```

Node's built-in test runner, standard library only. The data tests encode the
consistency invariants (regional populations sum to the national total, shares
sum to 100%, births minus deaths plus migration equals the population change);
the chart tests assert every plotted coordinate lies inside its chart's frame
(the previous version's growth chart was clipped out of its frame); the
browser tests drive the real site over Chrome DevTools Protocol.

## About the country

Velmarra is a fictional country. Its figures are illustrative statistics made
for this site; they describe no real person. The site speaks in the voice of
its Chief Statistician, Mara Ellison.
