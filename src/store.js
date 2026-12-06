// The queue entries in a scan have empty storage. The real storage is in the scan's fleet list.
function compactPlanet(planet, storageByFleet) {
  return {
    orbital_number: planet.orbital_number,
    planetType: planet.planetType,
    gas: planet.gas,
    miningQueue: (planet.miningQueue || []).map(entry => ({
      owner: { user_name: entry.owner && entry.owner.user_name },
      fleet_id: entry.fleet_id,
      ships: entry.ships,
      storage: storageByFleet.get(entry.fleet_id) || entry.storage,
      skills: entry.skills,
    })),
  };
}

const Store = {
  readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn('[SpaceAlpha Helper] Cannot read', key, error);
      return fallback;
    }
  },

  writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('[SpaceAlpha Helper] Cannot save', key, error);
    }
  },

  loadSettings() {
    const saved = this.readJson(CONFIG.SETTINGS_KEY, {});
    const defaults = CONFIG.DEFAULT_SETTINGS;
    const filters = {};
    for (const [tab, values] of Object.entries(defaults.filters)) {
      filters[tab] = { ...values, ...(saved.filters && saved.filters[tab]) };
    }
    const limits = { ...defaults.limits, ...saved.limits };
    return { ...defaults, ...saved, filters, limits, sorts: { ...defaults.sorts, ...saved.sorts } };
  },

  saveSettings(settings) {
    this.writeJson(CONFIG.SETTINGS_KEY, settings);
  },

  loadCache() {
    return this.readJson(CONFIG.CACHE_KEY, { systems: {} });
  },

  saveSystem(cache, groupIndex, scanResult) {
    const storageByFleet = new Map((scanResult.fleets || []).map(fleet => [fleet._id, fleet.storage]));
    cache.systems[groupIndex] = {
      scannedAt: Date.now(),
      hasFleetStorage: true,
      planets: scanResult.planets
        .filter(planet => planet.gas !== undefined)
        .map(planet => compactPlanet(planet, storageByFleet)),
    };
    this.writeJson(CONFIG.CACHE_KEY, cache);
  },
};
