// Turns cached scans into table rows: queue wait, closest owned planet and distance.

function queueWaitTicks(logic, planet) {
  let ticks = 0;
  for (const entry of planet.miningQueue || []) {
    const speed = logic.get_fleet_mining_speed(entry, planet);
    const left = logic.calc_fleet_storage(entry) - logic.calc_fleet_storage_current(entry);
    if (speed > 0) ticks += Math.max(0, left) / speed;
  }
  return ticks;
}

function buildRow(logic, planet, context) {
  const queue = planet.miningQueue || [];
  const queueEndsAt = context.system.scannedAt + queueWaitTicks(logic, planet) * logic.TICK_LEN * 1000;
  const freeInHours = Math.max(0, queueEndsAt - context.now) / 3.6e6;
  return {
    key: `${context.groupIndex}:${planet.orbital_number}`,
    groupIndex: context.groupIndex,
    orbitalNumber: planet.orbital_number,
    resource: planet.planetType === 'gas giant' ? 'tritium' : 'iron',
    richness: logic.gas_giants_tritium_production(planet.gas),
    queueLength: queue.length,
    queueOwners: [...new Set(queue.map(entry => entry.owner.user_name))].join(', '),
    freeInHours,
    rowClass: freeInHours > 0 ? 'sam-busy' : 'sam-free',
    closestPlanet: context.closest ? context.closest.planet.name : '-',
    distanceM: context.closest ? context.closest.distance / 1e6 : NaN,
    scannedAt: context.system.scannedAt,
  };
}

const Ranking = {
  build(cache) {
    const logic = Game.logic();
    const now = Date.now();
    const rows = [];
    for (const [groupIndex, system] of Object.entries(cache.systems)) {
      const star = Game.star(groupIndex);
      const closest = star ? Game.closestPlanet(star) : null;
      for (const planet of system.planets) {
        rows.push(buildRow(logic, planet, { groupIndex: Number(groupIndex), system, closest, now }));
      }
    }
    return rows;
  },

  filter(rows, filters) {
    const maxDistance = parseOptionalNumber(filters.maxDistance);
    const minRichness = parseOptionalNumber(filters.minRichness);
    const maxAgeHours = parseOptionalNumber(filters.maxAgeHours);
    const now = Date.now();
    return rows.filter(row =>
      (filters.resource === 'all' || row.resource === filters.resource) &&
      (filters.status === 'all' || (filters.status === 'free') === (row.freeInHours === 0)) &&
      (maxDistance === null || row.distanceM <= maxDistance) &&
      (minRichness === null || row.richness >= minRichness) &&
      (maxAgeHours === null || now - row.scannedAt <= maxAgeHours * 3.6e6));
  },
};
