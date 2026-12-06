// Scan log for the current page session and the Scanning tab view.

const ScanLog = {
  entries: [],

  add(entry) {
    this.entries.unshift({ time: Date.now(), ...entry });
    this.entries.length = Math.min(this.entries.length, CONFIG.SCAN_LOG_SIZE);
  },
};

const RESULT_CLASSES = { ok: 'sam-good', skipped: 'sam-warn', failed: 'sam-bad' };

function logRowHtml(entry) {
  return `<tr><td>${new Date(entry.time).toLocaleTimeString()}</td><td>#${entry.groupIndex}</td>`
    + `<td>${escapeHtml(entry.planetName)}</td><td>${formatNumber(entry.spent)}</td>`
    + `<td class="${RESULT_CLASSES[entry.status]}">${escapeHtml(entry.message)}</td><td>${formatCount(entry.minable)}</td></tr>`;
}

const ScanView = {
  html(state) {
    const plan = `<div class="sam-plan">${escapeHtml(state.planText || 'No plan. Press "Plan scan".')}</div>`;
    const rows = ScanLog.entries.map(logRowHtml).join('') || '<tr><td colspan="6">No scans in this page session.</td></tr>';
    const head = '<tr><th>Time</th><th>System</th><th>Planet</th><th>EU spent</th><th>Result</th><th>Minable planets</th></tr>';
    return `<h4>Plan</h4>${plan}<h4>Scan log</h4><table class="sam-log"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
  },
};
