// Shared figure-counting walk for the tests (T12, T31).
// A "sourced figure" is one distinct rendered number carrying its own source
// and year (PLAN.md §4.12): a figure object { value, year, sourceId } counts
// once; a series { label, sourceId, points: [{ year, value }] } counts once
// per point. A value shared across pages (same label + value + year +
// sourceId) counts ONCE; the same number from a different dataset (different
// sourceId) counts separately, as v1's method did.
export function collectFigures(modules) {
  const found = new Map();
  function walk(node, label) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item) => walk(item, label));
      return;
    }
    if (typeof node.value === "number" && typeof node.year === "number"
      && typeof node.sourceId === "string") {
      const key = `${node.label || label || ""}|${node.value}|${node.year}|${node.sourceId}`;
      found.set(key, node);
      return;
    }
    if (Array.isArray(node.points) && typeof node.sourceId === "string") {
      node.points.forEach((point) => {
        const key = `${node.label || label || ""}|${point.value}|${point.year}|${node.sourceId}`;
        found.set(key, {
          label: node.label || label || "",
          value: point.value,
          year: point.year,
          sourceId: node.sourceId,
        });
      });
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      walk(value, node.label || label || key);
    }
  }
  for (const module of modules) walk(module, "");
  return [...found.values()];
}

// Every figure object found by the walk, without dedupe (for validation).
export function collectFigureObjects(modules) {
  const found = [];
  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node.value === "number" && typeof node.year === "number"
      && typeof node.sourceId === "string") {
      found.push(node);
      return;
    }
    if (Array.isArray(node.points) && typeof node.sourceId === "string") return;
    for (const value of Object.values(node)) walk(value);
  }
  for (const module of modules) walk(module);
  return found;
}
