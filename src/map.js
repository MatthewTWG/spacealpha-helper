// Map tab: top-down galaxy map with star systems, own planets, their view areas,
// and systems with own fleets. Uses the game page data and the shared fleet list.

const PLANET_COLORS = ['#ff7b72', '#7ee787', '#6fb3ff', '#f0c674', '#d2a8ff', '#ffa657', '#56d4dd', '#ff9bce'];
const STAR_COLOR = '#5c6b7a';
const TRITIUM_COLOR = '#2f81f7';
const IRON_COLOR = '#b5651d';
const FLEET_COLOR = '#e6edf3';

// Same as the game's maximum zoom-out: planet astronomy with skill and hero bonus.
function effectiveAstronomy(planet) {
  let value = planet.astronomy || 0;
  if (planet.skills && planet.skills.astronomy) value *= 1 + 0.05 * planet.skills.astronomy;
  const hero = planet.active_hero && planet.active_hero.effects && planet.active_hero.effects.INC_VIEW_RADIUS_PERCENTAGE;
  if (hero && hero.strength) value *= 1 + hero.strength / 100;
  return value;
}

// Camera height from the game, then pan limit (0.2 of the height) plus half the field of view.
function viewHalfSize(planet, star) {
  const camera = Game.camera();
  const zoom = Math.min(1, effectiveAstronomy(planet) / 1000);
  const height = zoom * zoom * (21e6 - star.position_z);
  const half = height * (0.2 + Math.tan((camera.fov / 2) * (Math.PI / 180)));
  return { x: half * camera.aspect, y: half };
}

// Counts of cached minable planets by resource, or null for a system that is not in the cache.
function systemResources(system) {
  if (!system) return null;
  const tritium = system.planets.filter(planet => planet.planetType === 'gas giant').length;
  return { tritium, iron: system.planets.length - tritium };
}

// Blue when the system has tritium, rust when it has only iron, grey otherwise.
function resourceColor(counts) {
  if (counts && counts.tritium > 0) return TRITIUM_COLOR;
  if (counts && counts.iron > 0) return IRON_COLOR;
  return STAR_COLOR;
}

function systemTooltip(star, systemRow, counts, fleets, planets) {
  const lines = [`System #${star.group_index}`];
  if (planets.length) lines.push(`My planets: ${planets.join(', ')}`);
  lines.push(counts
    ? `Scanned ${formatAge(systemRow.scannedAt)}: ${systemRow.minable} minable (${counts.tritium} tritium, ${counts.iron} iron), ${systemRow.freeNow} free now`
    : 'Not scanned');
  for (const fleet of fleets) lines.push(`Fleet: ${fleet.homePlanet}, ${fleet.status} @ ${fleet.target}`);
  return lines.join('\n');
}

function mapLegendHtml(planetEntries, hidden) {
  const rows = planetEntries.map(entry => {
    const off = hidden.has(entry.planet.name);
    return `<tr data-map-toggle="${escapeHtml(entry.planet.name)}" class="${off ? 'sam-off' : ''}">`
      + `<td><span class="sam-swatch" style="background:${entry.color}"></span></td>`
      + `<td>${escapeHtml(entry.planet.name)}</td><td>${entry.planet.astronomy || 0}</td>`
      + `<td>${Math.round(effectiveAstronomy(entry.planet))}</td>`
      + `<td>±${formatNumber(entry.half.x)} × ±${formatNumber(entry.half.y)}</td><td>${off ? 'hidden' : 'shown'}</td></tr>`;
  }).join('');
  const swatchRow = (style, text) => `<tr><td><span class="sam-swatch" style="${style}"></span></td><td colspan="5">${text}</td></tr>`;
  const fixed = swatchRow(`background:${TRITIUM_COLOR}`, 'System with tritium')
    + swatchRow(`background:${IRON_COLOR}`, 'System with only iron')
    + swatchRow(`background:${STAR_COLOR}`, 'Not scanned or no minable planets')
    + swatchRow(`border:2px solid ${FLEET_COLOR}; box-sizing:border-box`, 'Ring: system with my fleets');
  const head = '<tr><th></th><th>Planet</th><th>Astronomy</th><th>Effective</th><th>View area (x × y)</th><th>Area</th></tr>';
  return `<table class="sam-kv sam-legend"><thead>${head}</thead><tbody>${rows}${fixed}</tbody></table>`;
}

const MAP_WIDTH = 1000;

// Projection from game coordinates to a 0..MAP_WIDTH map. Game y points up, SVG y points down.
function mapProjection(stars) {
  const xs = stars.map(star => star.position_x);
  const ys = stars.map(star => star.position_y);
  const pad = 0.03 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const minX = Math.min(...xs) - pad;
  const maxY = Math.max(...ys) + pad;
  const scale = MAP_WIDTH / (Math.max(...xs) + pad - minX);
  return {
    height: (maxY - Math.min(...ys) + pad) * scale,
    point: star => [(star.position_x - minX) * scale, (maxY - star.position_y) * scale],
    length: value => value * scale,
  };
}

function fleetsBySystem(state) {
  const groups = new Map();
  for (const fleet of Fleets.build(state.fleets, state.cache)) {
    if (fleet.groupIndex === null) continue;
    if (!groups.has(fleet.groupIndex)) groups.set(fleet.groupIndex, []);
    groups.get(fleet.groupIndex).push(fleet);
  }
  return groups;
}

function mapSvg(state, planetEntries, hidden) {
  const stars = Game.stars();
  const map = mapProjection(stars);
  const areas = planetEntries.filter(entry => !hidden.has(entry.planet.name)).map(entry => {
    const [x, y] = map.point(entry.star);
    const halfX = map.length(entry.half.x);
    const halfY = map.length(entry.half.y);
    return `<rect x="${x - halfX}" y="${y - halfY}" width="${2 * halfX}" height="${2 * halfY}" fill="${entry.color}" fill-opacity="0.06" stroke="${entry.color}" stroke-width="1.5"/>`;
  }).join('');
  const systemRows = new Map(Systems.build(state.cache, Ranking.build(state.cache)).map(row => [row.groupIndex, row]));
  const fleetGroups = fleetsBySystem(state);
  const dots = stars.map(star => {
    const planets = planetEntries.filter(entry => Number(entry.planet.group_index) === star.group_index);
    const fleets = fleetGroups.get(star.group_index) || [];
    const counts = systemResources(state.cache.systems[star.group_index]);
    const color = planets.length ? planets[0].color : resourceColor(counts);
    const radius = planets.length ? 7 : fleets.length ? 5 : 3.5;
    const ring = fleets.length ? ` stroke="${FLEET_COLOR}" stroke-width="2"` : '';
    const [x, y] = map.point(star);
    const title = escapeHtml(systemTooltip(star, systemRows.get(star.group_index), counts, fleets, planets.map(entry => entry.planet.name)));
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"${ring}><title>${title}</title></circle>`;
  }).join('');
  const labels = planetEntries.map(entry => {
    const [x, y] = map.point(entry.star);
    return `<text x="${x + 9}" y="${y - 9}" fill="${entry.color}" font-size="18" font-weight="bold">${escapeHtml(entry.planet.name)}</text>`;
  }).join('');
  return `<svg class="sam-map-svg" viewBox="0 0 ${MAP_WIDTH} ${map.height}">${areas}${dots}${labels}</svg>`;
}

const GalaxyMap = {
  html(state) {
    const planetEntries = Game.ownedPlanets().map((planet, index) => {
      const star = Game.star(planet.group_index);
      return { planet, star, color: PLANET_COLORS[index % PLANET_COLORS.length], half: viewHalfSize(planet, star) };
    });
    return `<div class="sam-map-layout">${mapSvg(state, planetEntries, state.mapHidden)}${mapLegendHtml(planetEntries, state.mapHidden)}</div>`;
  },
};
