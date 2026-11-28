// Number formatting helpers only. Pure functions, no DOM.
export function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const negative = value < 0;
  const absolute = Math.abs(value);
  const whole = Math.trunc(absolute);
  const fraction = absolute - whole;
  let wholeText = String(whole);
  wholeText = wholeText.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  let text = wholeText;
  if (fraction > 0) {
    const fractionText = fraction.toFixed(2).slice(2).replace(/0+$/, "");
    if (fractionText.length > 0) text += `.${fractionText}`;
  }
  return negative ? `-${text}` : text;
}

export function formatPercent(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}%`;
}

export function formatMoney(value) {
  return `VLM ${formatNumber(value)}`;
}

export function formatBillions(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return (Math.round((value / 1000000000) * 10) / 10).toFixed(1);
}

export function formatChange(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return value >= 0 ? `+${formatNumber(value)}` : formatNumber(value);
}

// One display string for a figure: the value in the form a reader expects
// ("VLM 50,020", "4.6%", "212.6 billion VLM"). Shared by views and controls.
export function displayFigureValue(figure) {
  if (figure.unit === "%") return formatPercent(figure.value);
  if (figure.unit === "VLM" && figure.value >= 1000000000) {
    return `${formatBillions(figure.value)} billion VLM`;
  }
  if (figure.unit === "VLM") return formatMoney(figure.value);
  if (figure.unit === "VLM per month") return `VLM ${formatNumber(figure.value)} per month`;
  return `${formatNumber(figure.value)} ${figure.unit}`;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
