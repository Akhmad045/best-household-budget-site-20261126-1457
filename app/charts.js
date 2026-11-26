// Willowbank Budget — small pure-SVG chart builders. No libraries, no network.
// Every chart is drawn from the numbers passed in, with readable labels.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function money2(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function pct(n) { return Math.round(n * 10) / 10 + '%'; }

// Horizontal bars: budget (pale) against actual (solid) per category.
function budgetBars(rows, width) {
  const w = width || 640, rowH = 34, top = 8;
  const max = Math.max.apply(null, rows.map(r => Math.max(r.budget, r.actual))) * 1.08;
  const labelW = 118, valW = 132, barW = w - labelW - valW - 8;
  const h = top + rows.length * rowH + 6;
  let out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Budget against actual spending by category" class="chart">';
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    const bw = Math.max(2, r.budget / max * barW);
    const aw = Math.max(2, r.actual / max * barW);
    const over = r.actual > r.budget;
    const diff = over ? 'over ' + money(r.actual - r.budget) : (r.actual < r.budget ? 'under ' + money(r.budget - r.actual) : 'on plan');
    out += '<text x="0" y="' + (y + 13) + '" class="chart-label">' + esc(r.label) + '</text>';
    out += '<rect x="' + labelW + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="9" rx="2" class="bar-budget"/>';
    out += '<rect x="' + labelW + '" y="' + (y + 11) + '" width="' + aw.toFixed(1) + '" height="9" rx="2" fill="' + (over ? '#b0483e' : r.color) + '"/>';
    out += '<text x="' + (labelW + barW + 6) + '" y="' + (y + 13) + '" class="chart-value">' + money(r.actual) + '</text>';
    out += '<text x="' + (labelW + barW + 6) + '" y="' + (y + 24) + '" class="chart-sub">of ' + money(r.budget) + ' · ' + diff + '</text>';
  });
  return out + '</svg>';
}

// Donut of category shares for one month.
function donut(rows, size) {
  const s = size || 260, cx = s / 2, cy = s / 2, rad = s / 2 - 14, ir = rad - 34;
  const total = rows.reduce((a, r) => a + r.value, 0) || 1;
  let a0 = -Math.PI / 2, paths = '';
  rows.forEach(r => {
    const frac = r.value / total, a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + rad * Math.cos(a0), y0 = cy + rad * Math.sin(a0);
    const x1 = cx + rad * Math.cos(a1), y1 = cy + rad * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    paths += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + rad + ' ' + rad + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) + ' A ' + ir + ' ' + ir + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + r.color + '"><title>' + esc(r.label) + ': ' + money(r.value) + '</title></path>';
    a0 = a1;
  });
  return '<svg viewBox="0 0 ' + s + ' ' + s + '" role="img" aria-label="Spending by category" class="chart donut">' + paths +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' + money(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" class="donut-sub">spent this month</text></svg>';
}

// Line chart: two series over the eleven months, with dots and month labels.
function lineChart(seriesA, seriesB, width) {
  const w = width || 640, h = 260, padL = 52, padR = 14, padT = 18, padB = 28;
  const all = seriesA.values.concat(seriesB.values);
  const max = Math.max.apply(null, all) * 1.06, min = Math.min.apply(null, all) * 0.94;
  const x = i => padL + i * (w - padL - padR) / (seriesA.values.length - 1);
  const y = v => padT + (1 - (v - min) / (max - min)) * (h - padT - padB);
  const path = s => s.values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  let grid = '';
  [0.25, 0.5, 0.75, 1].forEach(f => {
    const v = min + (max - min) * f, gy = y(v);
    grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" class="gridline"/>' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="chart-sub">' + money(v) + '</text>';
  });
  let dots = '';
  seriesA.values.forEach((v, i) => { dots += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3.5" fill="' + seriesA.color + '"><title>' + seriesA.labels[i] + ' — ' + seriesA.name + ' ' + money(v) + '</title></circle>'; });
  seriesB.values.forEach((v, i) => { dots += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3.5" fill="' + seriesB.color + '"><title>' + seriesB.labels[i] + ' — ' + seriesB.name + ' ' + money(v) + '</title></circle>'; });
  let labs = '';
  seriesA.labels.forEach((lb, i) => { labs += '<text x="' + x(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-sub">' + esc(lb) + '</text>'; });
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(seriesA.name) + ' against ' + esc(seriesB.name) + ' by month" class="chart">' + grid +
    '<path d="' + path(seriesA) + '" fill="none" stroke="' + seriesA.color + '" stroke-width="2.5"/>' +
    '<path d="' + path(seriesB) + '" fill="none" stroke="' + seriesB.color + '" stroke-width="2.5"/>' + dots + labs + '</svg>';
}

// Simple vertical bars (e.g. savings rate by month).
function columnChart(values, labels, color, width) {
  const w = width || 640, h = 190, padL = 40, padB = 26, padT = 22;
  const max = Math.max.apply(null, values) * 1.12;
  const bw = (w - padL - 10) / values.length;
  let out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Monthly savings rate" class="chart">';
  values.forEach((v, i) => {
    const bh = (v / max) * (h - padT - padB);
    const bx = padL + i * bw + 5;
    out += '<rect x="' + bx.toFixed(1) + '" y="' + (h - padB - bh).toFixed(1) + '" width="' + (bw - 10).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + color + '"><title>' + labels[i] + ': ' + v + '% saved</title></rect>';
    out += '<text x="' + (bx + (bw - 10) / 2).toFixed(1) + '" y="' + (h - padB - bh - 6).toFixed(1) + '" text-anchor="middle" class="chart-value">' + v + '%</text>';
    out += '<text x="' + (bx + (bw - 10) / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-sub">' + esc(labels[i]) + '</text>';
  });
  return out + '</svg>';
}
