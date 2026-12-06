const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '-';
  const abs = Math.abs(value);
  const units = [[1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  for (const [size, suffix] of units) {
    if (abs >= size) return (value / size).toFixed(2) + suffix;
  }
  return String(Math.round(value));
}

function formatHours(hours) {
  if (!Number.isFinite(hours)) return '-';
  if (hours < 1) return Math.round(hours * 60) + 'm';
  if (hours < 48) return hours.toFixed(1) + 'h';
  return (hours / 24).toFixed(1) + 'd';
}

function formatAge(timestamp) {
  return formatHours((Date.now() - timestamp) / 3.6e6) + ' ago';
}

function formatDate(timestamp) {
  if (!Number.isFinite(timestamp)) return '-';
  return new Date(timestamp).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatCount(value) {
  return Number.isFinite(value) ? String(value) : '-';
}

// Parses "250", "1.5M" or "10Qi". Returns null for an empty or invalid value.
function parseAmount(value) {
  const match = String(value || '').trim().match(/^([0-9]*\.?[0-9]+)\s*(k|m|b|t|qa|qi)?$/i);
  if (!match) return null;
  const factors = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, qa: 1e15, qi: 1e18 };
  return Number(match[1]) * (match[2] ? factors[match[2].toLowerCase()] : 1);
}

function parseOptionalNumber(value) {
  return value === '' || value === null || value === undefined ? null : Number(value);
}
