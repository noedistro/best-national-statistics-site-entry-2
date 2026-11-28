// SVG chart builders only. Pure functions, no DOM, no data.
// Every chart is drawn inside an explicit viewBox with padding on all four
// sides, value labels printed inside the frame, and no coordinate ever
// outside the viewBox — the 2020 GDP dip that v1 clipped off the bottom of
// its frame cannot happen here (see T32).
import { formatNumber, escapeHtml } from "./format.js";

const PALETTE = ["#0f4c5c", "#1d6f5c", "#e9a23b", "#4a6fa5", "#b3402e", "#8a97a0"];
const WIDTH = 640;

function shortValue(value, unit) {
  if (unit === "%") return `${value}%`;
  if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(2)}m`;
  if (Math.abs(value) >= 1000) return `${Math.round(value / 1000)}k`;
  return formatNumber(value);
}

function emptyChart(label, height) {
  return `<svg viewBox="0 0 ${WIDTH} ${height}" role="img" aria-label="${escapeHtml(label)}"><text x="320" y="${height / 2}" text-anchor="middle" font-size="16" fill="#14232b">No data</text></svg>`;
}

function chartTitle(label) {
  return `<text x="16" y="24" font-size="15" font-weight="700" fill="#14232b">${escapeHtml(label)}</text>`;
}

export function barChart({ label, values, id = "", height = 360 }) {
  if (!values || values.length === 0) return emptyChart(label, height);
  const padLeft = 64;
  const padRight = 24;
  const padTop = 36;
  const padBottom = 44;
  const chartWidth = WIDTH - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;
  const allValues = values.map((item) => item.value);
  const maxValue = Math.max(0, ...allValues);
  const minValue = Math.min(0, ...allValues);
  const span = maxValue - minValue || 1;
  const yFor = (value) => padTop + ((maxValue - value) / span) * chartHeight;
  const baseline = yFor(0);
  const slot = chartWidth / values.length;
  const barWidth = Math.min(64, slot * 0.64);
  let bars = "";
  let labels = "";
  values.forEach((item, index) => {
    const x = padLeft + index * slot + (slot - barWidth) / 2;
    const top = yFor(Math.max(item.value, 0));
    const bottom = yFor(Math.min(item.value, 0));
    const color = PALETTE[index % PALETTE.length];
    // The value label goes INSIDE a tall bar (white, just below its top)
    // and above a short one. A label above the tallest bar would collide
    // with the chart title at y=24 — the compare chart's "1.10m" sat on
    // top of its own title before this rule.
    const barHeight = Math.max(0, bottom - top);
    const labelInside = barHeight >= 24;
    const labelY = item.value >= 0
      ? (labelInside ? top + 18 : top - 8)
      : bottom + 18;
    const labelFill = labelInside && item.value >= 0 ? "#ffffff" : "#14232b";
    bars += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${barHeight.toFixed(1)}" fill="${color}"/>`;
    bars += `<text x="${(x + barWidth / 2).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${labelFill}">${escapeHtml(shortValue(item.value, item.unit || ""))}</text>`;
    const centreX = padLeft + index * slot + slot / 2;
    labels += `<text x="${centreX.toFixed(1)}" y="${(height - 16).toFixed(1)}" text-anchor="middle" font-size="13" fill="#14232b">${escapeHtml(item.label)}</text>`;
  });
  const idAttr = id ? ` data-chart="${escapeHtml(id)}"` : "";
  return `<svg viewBox="0 0 ${WIDTH} ${height}"${idAttr} role="img" aria-label="${escapeHtml(label)}">${chartTitle(label)}<line x1="${padLeft}" y1="${baseline.toFixed(1)}" x2="${WIDTH - padRight}" y2="${baseline.toFixed(1)}" stroke="#8a97a0" stroke-width="1"/>${bars}${labels}</svg>`;
}

export function lineChart(series, id = "", height = 360) {
  const label = series.label || "Line chart";
  if (!series.points || series.points.length === 0) return emptyChart(label, height);
  const padLeft = 64;
  const padRight = 24;
  const padTop = 36;
  const padBottom = 44;
  const chartWidth = WIDTH - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;
  const points = [...series.points].sort((a, b) => a.year - b.year);
  const allValues = points.map((point) => point.value);
  let minValue = Math.min(...allValues);
  let maxValue = Math.max(...allValues);
  const padding = (maxValue - minValue || Math.abs(maxValue) || 1) * 0.1;
  minValue -= padding;
  maxValue += padding;
  const span = maxValue - minValue || 1;
  const xFor = (index) => points.length === 1
    ? padLeft + chartWidth / 2
    : padLeft + (index / (points.length - 1)) * chartWidth;
  const yFor = (value) => padTop + ((maxValue - value) / span) * chartHeight;
  const coords = points.map((point, index) => ({ x: xFor(index), y: yFor(point.value), point }));
  const polyline = coords.map((coord) => `${coord.x.toFixed(1)},${coord.y.toFixed(1)}`).join(" ");
  let marks = "";
  for (const coord of coords) {
    marks += `<circle cx="${coord.x.toFixed(1)}" cy="${coord.y.toFixed(1)}" r="5" fill="#0f4c5c"/>`;
    // Point labels sit above their point but never above y=40, so a high
    // first point's label cannot collide with the chart title at y=24.
    marks += `<text x="${coord.x.toFixed(1)}" y="${Math.max(40, coord.y - 10).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#14232b">${escapeHtml(shortValue(coord.point.value, series.unit || ""))}</text>`;
    marks += `<text x="${coord.x.toFixed(1)}" y="${(height - 16).toFixed(1)}" text-anchor="middle" font-size="13" fill="#14232b">${coord.point.year}</text>`;
  }
  const idAttr = id ? ` data-chart="${escapeHtml(id)}"` : "";
  return `<svg viewBox="0 0 ${WIDTH} ${height}"${idAttr} role="img" aria-label="${escapeHtml(label)}">${chartTitle(label)}<polyline points="${polyline}" fill="none" stroke="#0f4c5c" stroke-width="2.5"/>${marks}</svg>`;
}

export function donutChart({ label, parts, id = "", height = 360 }) {
  const total = (parts || []).reduce((sum, part) => sum + part.value, 0);
  if (!parts || parts.length === 0 || total <= 0) return emptyChart(label, height);
  const centreX = 170;
  const centreY = 180;
  const radius = 110;
  let offset = 0;
  let segments = "";
  let legend = "";
  parts.forEach((part, index) => {
    const share = (part.value / total) * 100;
    const color = PALETTE[index % PALETTE.length];
    segments += `<circle cx="${centreX}" cy="${centreY}" r="${radius}" fill="none" stroke="${color}" stroke-width="56" pathLength="100" stroke-dasharray="${share.toFixed(2)} ${(100 - share).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${centreX} ${centreY})"/>`;
    const legendY = 120 + index * 36;
    legend += `<rect x="340" y="${legendY - 12}" width="14" height="14" fill="${color}"/>`;
    legend += `<text x="362" y="${legendY}" font-size="14" fill="#14232b">${escapeHtml(part.label)} — ${escapeHtml(shortValue(part.value, "%"))}</text>`;
    offset += share;
  });
  const idAttr = id ? ` data-chart="${escapeHtml(id)}"` : "";
  return `<svg viewBox="0 0 ${WIDTH} ${height}"${idAttr} role="img" aria-label="${escapeHtml(label)}">${chartTitle(label)}${segments}<text x="${centreX}" y="${centreY - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#14232b">100%</text><text x="${centreX}" y="${centreY + 18}" text-anchor="middle" font-size="13" fill="#14232b">of total</text>${legend}</svg>`;
}
