// One row per star system: scan age, minable planets, free planets and scan cost.

const Systems = {
  build(cache, planetRows) {
    const freeCount = new Map();
    for (const row of planetRows) {
      if (row.freeInHours === 0) freeCount.set(row.groupIndex, (freeCount.get(row.groupIndex) || 0) + 1);
    }
    return Game.stars().map(star => {
      const system = cache.systems[star.group_index];
      const closest = Game.closestPlanet(star);
      return {
        key: String(star.group_index),
        groupIndex: star.group_index,
        scannedAt: system ? system.scannedAt : 0,
        minable: system ? system.planets.length : NaN,
        freeNow: system ? freeCount.get(star.group_index) || 0 : NaN,
        closestPlanet: closest ? closest.planet.name : '-',
        distanceM: closest ? closest.distance / 1e6 : NaN,
        scanCost: closest ? Game.scanCost(closest.distance, star) : NaN,
      };
    });
  },

  // Systems that were never scanned count as older than any minimum scan age.
  filter(rows, filters) {
    const minAgeHours = parseOptionalNumber(filters.minAgeHours);
    const maxDistance = parseOptionalNumber(filters.maxDistance);
    const now = Date.now();
    return rows.filter(row =>
      (filters.scanState === 'all' || (filters.scanState === 'never') === (row.scannedAt === 0)) &&
      (minAgeHours === null || row.scannedAt === 0 || now - row.scannedAt >= minAgeHours * 3.6e6) &&
      (maxDistance === null || row.distanceM <= maxDistance) &&
      (filters.closestPlanet === 'all' || row.closestPlanet === filters.closestPlanet));
  },
};
