// Static markup and styles for the panel.
// Colors and fonts follow the game's Factory page (.factory_sidebar, tab labels, BUILD button).
const PANEL_CSS = `
#sam-toggle { position: fixed; top: 8px; right: 8px; z-index: 100000; padding: 6px 16px; background: rgba(1, 14, 25, 0.95); color: #7afafa; border: 2px solid #1a6969; border-radius: 0; cursor: pointer; font: 14px "Lucida Console", Monaco, monospace; letter-spacing: 2px; text-transform: uppercase; }
#sam-toggle:hover { color: #00ff7f; background: #002020; }
#sam-panel { position: fixed; top: 40px; right: 8px; width: min(1100px, 96vw); max-height: 88vh; z-index: 100000; display: none; flex-direction: column; background: rgba(1, 14, 25, 0.95); color: #7afafa; border: 2px solid #1a6969; border-radius: 0; font: 12px "Lucida Console", Monaco, monospace; box-shadow: 0 4px 20px #000c; }
#sam-panel.sam-open { display: flex; }
#sam-panel > * { flex: 0 0 auto; height: auto; }
#sam-panel > .sam-wrap { flex: 1 1 auto; min-height: 0; }
#sam-panel .sam-head { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: transparent; color: #7afafa; letter-spacing: 2px; text-transform: uppercase; border-bottom: 2px solid #1a6969; cursor: move; user-select: none; }
#sam-panel .sam-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 4px 10px; }
#sam-panel label { color: #7afafa; }
#sam-panel input, #sam-panel select { width: auto; background: #213221; color: #aaffff; border: 1px solid #ccc; border-radius: 0; padding: 2px 4px; font: 12px "Lucida Console", Monaco, monospace; }
#sam-panel input[type=number] { width: 110px; }
#sam-panel input[type=checkbox] { width: auto; }
#sam-panel input.sam-limit { width: 70px; }
#sam-toggle, #sam-panel button { width: auto; margin: 0; display: inline-block; }
#sam-panel button { background: #8fbc8f; color: #000; border: 1px solid #ccc; border-radius: 2px; padding: 2px 8px; font: 12px "Lucida Console", Monaco, monospace; letter-spacing: normal; text-transform: none; cursor: pointer; }
#sam-panel button:hover { filter: brightness(1.15); }
#sam-panel button.sam-btn-blue { background: #002020; color: #fff; }
#sam-panel button.sam-btn-red { background: red; color: #fff; }
#sam-panel button:disabled { background: #999; color: #777; cursor: default; filter: none; }
#sam-panel .sam-actions { display: flex; gap: 4px; }
#sam-panel .sam-message { color: #f0c674; margin-left: 12px; }
#sam-panel .sam-plan { color: #f0c674; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.4; margin: 4px 0; }
#sam-panel .sam-wrap { overflow: auto; flex: 1; background: #002020; border: 2px solid #1a6969; margin: 0 8px 8px; }
#sam-panel table { width: 100%; margin: 0; font-size: 11px; border-collapse: collapse; table-layout: auto; }
#sam-panel th { position: sticky; top: 0; background: #010e19; color: #7afafa; font-weight: normal; font-size: 11px; letter-spacing: 1px; cursor: pointer; text-align: center; padding: 4px 6px; white-space: nowrap; border: 1px solid #1a6969; }
#sam-panel td { padding: 2px 6px; color: #7afafa; border: 1px solid #1a6969; white-space: nowrap; max-width: 200px; overflow: hidden; text-overflow: ellipsis; }
#sam-panel tbody tr:hover td { background: rgba(26, 105, 105, 0.35); }
#sam-panel table.sam-log th { position: static; cursor: default; }
#sam-panel tr.sam-free td { color: #7dffb8; }
#sam-panel tr.sam-busy td { color: #7afafa; }
#sam-panel tr td.sam-warn { color: #f0c674; }
#sam-panel tr td.sam-info { color: #6fb3ff; }
#sam-panel tr td.sam-good { color: #00ff7f; font-weight: bold; }
#sam-panel tr td.sam-bad { color: #ff6b6b; font-weight: bold; }
#sam-panel .sam-general { padding: 4px 10px 10px; }
#sam-panel .sam-general h4 { margin: 10px 0 6px; font-size: 12px; font-weight: normal; color: #7afafa; text-transform: uppercase; letter-spacing: 2px; }
#sam-panel .sam-general table.sam-kv { width: auto; background: #010e19; }
#sam-panel .sam-general table.sam-kv th { position: static; cursor: default; text-align: left; }
#sam-panel .sam-general table.sam-kv td { max-width: none; }
#sam-panel .sam-general ul { margin: 0; padding-left: 18px; line-height: 1.6; }
#sam-panel .sam-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; margin-top: 6px; }
#sam-panel .sam-card { border: 2px solid #1a6969; padding: 6px 8px; background: #010e19; }
#sam-panel .sam-card b { color: #7afafa; font-weight: normal; letter-spacing: 2px; }
#sam-panel .sam-card ul { padding-left: 16px; line-height: 1.5; }
#sam-panel p.sam-good { color: #00ff7f; margin: 4px 0; }
#sam-panel li.sam-warn { color: #f0c674; }
#sam-panel li.sam-good { color: #00ff7f; }
#sam-panel li.sam-bad { color: #ff6b6b; font-weight: bold; }
#sam-panel .sam-map-layout { display: flex; gap: 10px; align-items: flex-start; margin-top: 6px; }
#sam-panel .sam-map-svg { display: block; flex: 1 1 auto; min-width: 0; max-height: 72vh; background: #000; border: 2px solid #1a6969; }
#sam-panel .sam-legend tr[data-map-toggle] { cursor: pointer; }
#sam-panel .sam-legend tr.sam-off td { opacity: 0.4; }
#sam-panel .sam-swatch { display: inline-block; width: 12px; height: 12px; border-radius: 50%; }
#sam-panel .sam-tabs { display: flex; gap: 2px; padding: 8px 10px 0; }
#sam-panel .sam-tabs button { background: transparent; color: #fff; border: 2px solid transparent; border-bottom: none; border-radius: 0; padding: 6px 14px; font-size: 13px; }
#sam-panel .sam-tabs button:hover { color: #00ff7f; filter: none; }
#sam-panel .sam-tabs button.sam-active { background: #002020; color: #00ff7f; border-color: #1a6969; }
`;

const PANEL_HTML = `
<div class="sam-head"><span>SpaceAlpha Helper</span><span class="sam-actions">
  <button data-act="plan" data-only="scanning">Plan scan</button>
  <button data-act="run" data-only="scanning" disabled>Run plan</button>
  <button data-act="stop" data-only="scanning" class="sam-btn-red" disabled>Stop</button>
  <button data-act="rescan-selected" data-only="planets systems">Rescan selected</button>
  <button data-act="reload-fleets" data-only="general map fleets myPlanets" class="sam-btn-blue">Reload fleets</button>
  <button data-act="close" class="sam-btn-blue">Close</button>
</span></div>
<div class="sam-tabs">
  <button data-tab="general">General</button>
  <button data-tab="scanning">Scanning</button>
  <button data-tab="map">Map</button>
  <button data-tab="planets">Planets</button>
  <button data-tab="systems">Systems</button>
  <button data-tab="fleets">Fleets</button>
  <button data-tab="myPlanets">My planets</button>
  <button data-tab="settings">Settings</button>
</div>
<div class="sam-row" data-only="planets">
  <label>Resource <select data-filter="planets:resource">
    <option value="all">all</option><option value="iron">iron</option><option value="tritium">tritium</option>
  </select></label>
  <label>Status <select data-filter="planets:status">
    <option value="all">all</option><option value="free">free now</option><option value="busy">in use</option>
  </select></label>
  <label>Max distance (M) <input type="number" data-filter="planets:maxDistance" step="0.1" min="0"></label>
  <label>Min richness <input type="number" data-filter="planets:minRichness" step="0.01" min="0"></label>
  <label>Max scan age (h) <input type="number" data-filter="planets:maxAgeHours" min="0"></label>
</div>
<div class="sam-row" data-only="systems">
  <label>Scan state <select data-filter="systems:scanState">
    <option value="all">all</option><option value="never">never scanned</option><option value="scanned">scanned</option>
  </select></label>
  <label>Min scan age (h) <input type="number" data-filter="systems:minAgeHours" min="0"></label>
  <label>Max distance (M) <input type="number" data-filter="systems:maxDistance" step="0.1" min="0"></label>
  <label>Closest planet <select data-filter="systems:closestPlanet" data-planet-options="all"></select></label>
</div>
<div class="sam-row" data-only="fleets">
  <label>Home planet <select data-filter="fleets:homePlanet" data-planet-options="all"></select></label>
  <label>Status <select data-filter="fleets:status">
    <option value="all">all</option><option value="mining">mining</option><option value="other">other</option>
  </select></label>
  <label>Resource <select data-filter="fleets:resource">
    <option value="all">all</option><option value="iron">iron</option><option value="tritium">tritium</option>
  </select></label>
  <label>Max full in (days) <input type="number" data-filter="fleets:maxFullInDays" min="0"></label>
</div>
<div class="sam-row"><span class="sam-count"></span><span class="sam-message"></span></div>
<div class="sam-wrap" data-only="planets systems fleets myPlanets"><table><thead></thead><tbody></tbody></table></div>
<div class="sam-wrap sam-general" data-only="general"></div>
<div class="sam-wrap sam-general sam-scanning" data-only="scanning"></div>
<div class="sam-wrap sam-general sam-map" data-only="map"></div>
<div class="sam-wrap sam-general" data-only="settings">
  <h4>Scanning</h4>
  <div class="sam-row">
    <label>Energy reserve (EU) <input type="number" data-setting="reserveEnergy" min="0"></label>
    <label>Max cost per scan (EU) <input type="number" data-setting="maxScanCost" min="0"></label>
    <label>Skip systems scanned in last (h) <input type="number" data-setting="skipFreshHours" min="0"></label>
  </div>
  <h4>Base levels</h4>
  <div class="sam-row">
    <label>Main planet <select data-limit="mainPlanet" data-planet-options="none"></select></label>
    ${PLANET_RESOURCES.map(resource => `<label>${resource}
      <input class="sam-limit" data-limit="${resource}Min" placeholder="min">
      <input class="sam-limit" data-limit="${resource}Max" placeholder="max"></label>`).join('\n    ')}
  </div>
</div>
`;

function createPanelElements() {
  const style = document.createElement('style');
  style.textContent = PANEL_CSS;
  document.head.appendChild(style);

  const toggle = document.createElement('button');
  toggle.id = 'sam-toggle';
  toggle.textContent = 'Helper';
  document.body.appendChild(toggle);

  const panel = document.createElement('div');
  panel.id = 'sam-panel';
  panel.innerHTML = PANEL_HTML;
  document.body.appendChild(panel);
  return { toggle, panel };
}

function placePanel(panel, position) {
  if (!position) return;
  const left = Math.min(Math.max(0, position.left), window.innerWidth - 100);
  const top = Math.min(Math.max(0, position.top), window.innerHeight - 40);
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
  panel.style.right = 'auto';
  panel.style.maxHeight = (window.innerHeight - top - 8) + 'px';
}

// Drags the panel by its title bar. Calls onMoved with the new position when the drag ends.
function makeDraggable(panel, handle, onMoved) {
  handle.addEventListener('mousedown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    event.preventDefault();
    const start = panel.getBoundingClientRect();
    const offsetX = event.clientX - start.left;
    const offsetY = event.clientY - start.top;
    const move = moveEvent => placePanel(panel, { left: moveEvent.clientX - offsetX, top: moveEvent.clientY - offsetY });
    const stop = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', stop);
      const rect = panel.getBoundingClientRect();
      onMoved({ left: rect.left, top: rect.top });
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', stop);
  });
}
