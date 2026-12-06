// Column lists and row sources for the Planets, Systems and Fleets tabs.

const formatDistance = row => (Number.isFinite(row.distanceM) ? row.distanceM.toFixed(2) : '-');
// Same number as the game: mining per tick for one miner at skill level 0.
const formatRichness = row => (Number.isFinite(row.richness) ? row.richness.toFixed(2) : '-');

// Lower limits of the blue and green richness colors for each resource.
const RICHNESS_LIMITS = { tritium: { blue: 3, green: 4 }, iron: { blue: 4, green: 5 } };

function richnessClass(row) {
  const limits = RICHNESS_LIMITS[row.resource];
  if (!limits || !Number.isFinite(row.richness)) return '';
  const value = Number(row.richness.toFixed(2));
  if (value >= limits.green) return 'sam-good';
  if (value >= limits.blue) return 'sam-info';
  return 'sam-warn';
}

const PLANET_COLUMNS = [
  { key: 'key', label: 'Target', format: row => row.key },
  { key: 'resource', label: 'Resource', format: row => row.resource },
  { key: 'richness', label: 'Richness', format: formatRichness, className: richnessClass },
  { key: 'queueLength', label: 'Queue', format: row => (row.queueLength ? `${row.queueLength}: ${row.queueOwners}` : 'free') },
  { key: 'freeInHours', label: 'Free in', format: row => (row.freeInHours > 0 ? formatHours(row.freeInHours) : 'now') },
  { key: 'closestPlanet', label: 'Closest planet', format: row => row.closestPlanet },
  { key: 'distanceM', label: 'Distance (M)', format: formatDistance },
  { key: 'scannedAt', label: 'Scanned', format: row => formatAge(row.scannedAt) },
];

const SYSTEM_COLUMNS = [
  { key: 'groupIndex', label: 'System', format: row => '#' + row.groupIndex },
  { key: 'scannedAt', label: 'Last scanned', format: row => (row.scannedAt ? formatAge(row.scannedAt) : 'never') },
  { key: 'minable', label: 'Minable planets', format: row => formatCount(row.minable) },
  { key: 'freeNow', label: 'Free now', format: row => formatCount(row.freeNow) },
  { key: 'closestPlanet', label: 'Closest planet', format: row => row.closestPlanet },
  { key: 'distanceM', label: 'Distance (M)', format: formatDistance },
  { key: 'scanCost', label: 'Scan cost (EU)', format: row => formatNumber(row.scanCost) },
];

const FLEET_COLUMNS = [
  { key: 'homePlanet', label: 'Home planet', format: row => row.homePlanet },
  { key: 'status', label: 'Status', format: row => row.status },
  { key: 'target', label: 'Target', format: row => row.target },
  { key: 'resource', label: 'Resource', format: row => row.resource },
  { key: 'richness', label: 'Richness', format: formatRichness, className: richnessClass },
  { key: 'miners', label: 'Miners', format: row => formatNumber(row.miners) },
  { key: 'storedShare', label: 'Storage', format: row => `${formatNumber(row.stored)} / ${formatNumber(row.capacity)}` },
  { key: 'perHour', label: 'Per hour', format: row => formatNumber(row.perHour) },
  { key: 'queuePosition', label: 'Queue', format: row => (row.queuePosition > 0 ? `${row.queuePosition} of ${row.queueLength}` : '-') },
  { key: 'fullInHours', label: 'Full in', format: row => formatHours(row.fullInHours) },
  { key: 'fullAt', label: 'Full at', format: row => formatDate(row.fullAt) },
];

const MY_PLANET_COLUMNS = [
  { key: 'name', label: 'Planet', format: row => `${row.name} (${row.location})` },
  {
    key: 'fleetsOut',
    label: 'Fleets',
    format: row => (Number.isFinite(row.fleetsOut) ? `${row.fleetsOut}/${row.fleetsMax}` : '-'),
    className: row => row.classes.fleets,
  },
  { key: 'energy', label: 'Energy', format: row => `${formatNumber(row.energy)} / ${formatNumber(row.energyLimit)}` },
  ...PLANET_RESOURCES.map(resource => ({
    key: resource,
    label: resource[0].toUpperCase() + resource.slice(1),
    format: row => formatNumber(row[resource]),
    className: row => row.classes[resource],
  })),
  { key: 'factoryText', label: 'Factory', format: row => row.factoryText },
  { key: 'factoryHours', label: 'Factory done in', format: row => formatHours(row.factoryHours), className: row => row.classes.factory },
  { key: 'trainingText', label: 'Training', format: row => row.trainingText },
  { key: 'trainingHours', label: 'Training done in', format: row => formatHours(row.trainingHours), className: row => row.classes.training },
];

const TABS = {
  general: { custom: true, container: '.sam-general[data-only="general"]', render: state => General.html(state) },
  scanning: { custom: true, container: '.sam-scanning', render: state => ScanView.html(state) },
  map: { custom: true, container: '.sam-map', render: state => GalaxyMap.html(state) },
  planets: {
    columns: PLANET_COLUMNS,
    selectable: true,
    rowAction: { name: 'send', header: 'Send', label: 'Send', scans: true },
    rows: state => Ranking.filter(Ranking.build(state.cache), state.settings.filters.planets),
  },
  systems: {
    columns: SYSTEM_COLUMNS,
    selectable: true,
    rows: state => Systems.filter(Systems.build(state.cache, Ranking.build(state.cache)), state.settings.filters.systems),
  },
  fleets: {
    columns: FLEET_COLUMNS,
    rowAction: { name: 'fleet', header: 'Fleet', label: 'Open' },
    selectable: false,
    rows: state => Fleets.filter(Fleets.build(state.fleets, state.cache), state.settings.filters.fleets),
  },
  myPlanets: {
    columns: MY_PLANET_COLUMNS,
    selectable: false,
    rescan: false,
    rows: state => MyPlanets.build(state.fleets, state.settings.limits),
  },
  settings: { custom: true },
};
