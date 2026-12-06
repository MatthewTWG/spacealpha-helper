// Planet resources that have base levels on the My planets tab.
const PLANET_RESOURCES = ['credits', 'iron', 'coal', 'steel', 'tritium', 'gold'];

const CONFIG = {
  // Requests run one at a time, with pauses, to keep the load on the game server low.
  SCAN_DELAY_MS: 3000,
  SWITCH_DELAY_MS: 3000,
  BUSY_RETRY_DELAYS_MS: [5000, 10000, 20000],
  // Real scan cost differs a little from the prediction (planet position in orbit).
  COST_SAFETY_FACTOR: 1.1,
  // Factory and training queues that end sooner than this are yellow.
  QUEUE_WARNING_HOURS: 24,
  MAX_TABLE_ROWS: 300,
  SCAN_LOG_SIZE: 200,
  CACHE_KEY: 'saMiner.cache.v1',
  SETTINGS_KEY: 'saMiner.settings.v1',
  DEFAULT_SETTINGS: {
    reserveEnergy: 5000000,
    maxScanCost: 2000000,
    skipFreshHours: 168,
    panelPosition: null,
    tab: 'general',
    filters: {
      planets: { resource: 'all', status: 'all', maxDistance: '', minRichness: '', maxAgeHours: '' },
      systems: { scanState: 'all', minAgeHours: '', maxDistance: '', closestPlanet: 'all' },
      fleets: { homePlanet: 'all', status: 'all', resource: 'all', maxFullInDays: '' },
    },
    limits: Object.fromEntries([
      ['mainPlanet', ''],
      ...PLANET_RESOURCES.flatMap(resource => [[resource + 'Min', ''], [resource + 'Max', '']]),
    ]),
    sorts: {
      planets: { key: 'richness', dir: -1 },
      systems: { key: 'scannedAt', dir: 1 },
      fleets: { key: 'fullInHours', dir: 1 },
      myPlanets: { key: 'name', dir: 1 },
    },
  },
};
