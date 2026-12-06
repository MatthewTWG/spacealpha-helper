// General tab: overview of research, brain bonus, fleets and scan cache, and a list of items
// that need attention. The data is the game's own page data plus the shared fleet list.

function researchOverview(research) {
  if (!research) return { value: 'none', className: 'sam-bad' };
  const share = research.required > 0 ? (100 * research.points) / research.required : 0;
  return {
    value: `${research.name} level ${research.level}: ${share.toFixed(1)}%, done in ${formatHours(research.hours)} (${formatDate(Date.now() + research.hours * 3.6e6)})`,
    className: research.hours < CONFIG.QUEUE_WARNING_HOURS ? 'sam-warn' : 'sam-good',
  };
}

function brainOverview(brain) {
  if (!brain.active) return { value: `inactive, ${brain.stock} brains in stock`, className: 'sam-warn' };
  const hours = (brain.endsAt - Date.now()) / 3.6e6;
  return {
    value: `active, ends in ${formatHours(hours)} (${formatDate(brain.endsAt)}), ${brain.stock} brains in stock`,
    className: hours < CONFIG.QUEUE_WARNING_HOURS ? 'sam-warn' : 'sam-good',
  };
}

function overviewItems(state, planetRows) {
  const research = researchOverview(Game.research());
  const brain = brainOverview(Game.brain());
  const out = planetRows.reduce((sum, row) => sum + (Number.isFinite(row.fleetsOut) ? row.fleetsOut : 0), 0);
  const max = planetRows.reduce((sum, row) => sum + row.fleetsMax, 0);
  const scans = Object.values(state.cache.systems).map(system => system.scannedAt);
  const oldest = scans.length ? formatAge(Math.min(...scans)) : '-';
  return [
    { label: 'Research', ...research },
    { label: 'Brain bonus', ...brain },
    { label: 'Fleets', value: state.fleets ? `${out}/${max} out` : 'not loaded', className: out >= max ? 'sam-good' : 'sam-warn' },
    { label: 'Scan cache', value: `${scans.length}/${Game.stars().length} systems, oldest scan ${oldest}`, className: '' },
  ];
}

function queueIssue(issues, label, hours) {
  if (!Number.isFinite(hours)) issues.push({ text: `${label} queue empty`, className: 'sam-bad' });
  else if (hours < CONFIG.QUEUE_WARNING_HOURS) issues.push({ text: `${label} ends in ${formatHours(hours)}`, className: 'sam-warn' });
}

function planetIssues(row, limits) {
  const issues = [];
  const free = row.fleetsMax - row.fleetsOut;
  if (free > 0) issues.push({ text: `${free} free fleet slot${free > 1 ? 's' : ''}`, className: 'sam-warn' });
  queueIssue(issues, 'factory', row.factoryHours);
  queueIssue(issues, 'training', row.trainingHours);
  for (const resource of PLANET_RESOURCES) {
    if (row.classes[resource] !== 'sam-warn') continue;
    const min = parseAmount(limits[resource + 'Min']);
    const side = min !== null && row[resource] < min ? 'below' : 'above';
    issues.push({ text: `${resource} ${formatNumber(row[resource])}, ${side} base`, className: 'sam-warn' });
  }
  return issues;
}

function accountIssues() {
  const issues = [];
  const research = Game.research();
  if (!research) issues.push({ text: 'No research is running', className: 'sam-bad' });
  else if (research.hours < CONFIG.QUEUE_WARNING_HOURS) issues.push({ text: `Research ends in ${formatHours(research.hours)}`, className: 'sam-warn' });
  const brain = Game.brain();
  if (!brain.active) issues.push({ text: `Brain bonus inactive (${brain.stock} brains in stock)`, className: 'sam-warn' });
  else if (brain.endsAt - Date.now() < CONFIG.QUEUE_WARNING_HOURS * 3.6e6) issues.push({ text: 'Brain bonus ends in less than 24h', className: 'sam-warn' });
  return issues;
}

// One entry per planet with problems. Planets with a red problem come first, then by name.
function planetCards(state, planetRows) {
  const issuesByPlanet = new Map(planetRows.map(row => [row.name, planetIssues(row, state.settings.limits)]));
  for (const fleet of Fleets.build(state.fleets, state.cache)) {
    if (!fleet.mining || !(fleet.fullInHours < CONFIG.QUEUE_WARNING_HOURS)) continue;
    const when = fleet.fullInHours > 0 ? `full in ${formatHours(fleet.fullInHours)}` : 'full';
    const issues = issuesByPlanet.get(fleet.homePlanet);
    if (issues) issues.push({ text: `fleet at ${fleet.target} ${when}`, className: 'sam-warn' });
  }
  const hasRed = issues => issues.some(issue => issue.className === 'sam-bad');
  return [...issuesByPlanet]
    .filter(([, issues]) => issues.length > 0)
    .sort(([nameA, a], [nameB, b]) => hasRed(b) - hasRed(a) || nameA.localeCompare(nameB));
}

const issueHtml = issue => `<li class="${issue.className}">${escapeHtml(issue.text)}</li>`;

function attentionHtml(state, planetRows) {
  const account = accountIssues();
  const cards = planetCards(state, planetRows);
  if (account.length === 0 && cards.length === 0) return '<p class="sam-good">Nothing needs attention.</p>';
  const list = account.length ? `<ul>${account.map(issueHtml).join('')}</ul>` : '';
  const grid = cards
    .map(([name, issues]) => `<div class="sam-card"><b>${escapeHtml(name)}</b><ul>${issues.map(issueHtml).join('')}</ul></div>`)
    .join('');
  return `${list}<div class="sam-cards">${grid}</div>`;
}

const General = {
  html(state) {
    const planetRows = MyPlanets.build(state.fleets, state.settings.limits);
    const overview = overviewItems(state, planetRows)
      .map(item => `<tr><th>${item.label}</th><td class="${item.className}">${escapeHtml(item.value)}</td></tr>`)
      .join('');
    return `<h4>Overview</h4><table class="sam-kv">${overview}</table><h4>Needs attention</h4>${attentionHtml(state, planetRows)}`;
  },
};
