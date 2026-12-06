// One row per own fleet: target, storage, mining speed and the time until the fleet is full.

function fleetTarget(fleet, cache) {
  const destination = fleet.destination;
  if (!destination || destination.group_index === undefined) return { groupIndex: null };
  const groupIndex = Number(destination.group_index);
  const system = cache.systems[groupIndex];
  const planet = system && system.planets.find(p => String(p.orbital_number) === String(destination.orbital_number));
  return { groupIndex, orbit: destination.orbital_number, system, planet };
}

// Wait for the fleets ahead of this fleet in the queue, from the last scan of the system.
function queueAhead(logic, target, fleetId, now) {
  const queue = target.planet.miningQueue || [];
  const position = queue.findIndex(entry => entry.fleet_id === fleetId);
  if (position <= 0) return { position, waitMs: 0 };
  const ahead = { ...target.planet, miningQueue: queue.slice(0, position) };
  const endsAt = target.system.scannedAt + queueWaitTicks(logic, ahead) * logic.TICK_LEN * 1000;
  return { position, waitMs: Math.max(0, endsAt - now) };
}

function baseFleetRow(logic, fleet, target, planetNames) {
  const capacity = logic.calc_fleet_storage(fleet);
  const stored = logic.calc_fleet_storage_current(fleet);
  return {
    key: fleet._id,
    groupIndex: target.groupIndex,
    homePlanet: planetNames.get(fleet.planet_id) || '-',
    status: [fleet.action, fleet.sub_action].filter(Boolean).join(' ') || '-',
    mining: fleet.action === 'mine',
    target: target.groupIndex === null ? '-' : `${target.groupIndex}:${target.orbit}`,
    resource: fleet.sub_action || '-',
    richness: NaN,
    miners: (fleet.ships && fleet.ships.miners) || 0,
    stored,
    capacity,
    storedShare: capacity > 0 ? stored / capacity : NaN,
    perHour: NaN,
    queuePosition: NaN,
    queueLength: NaN,
    fullInHours: NaN,
    fullAt: NaN,
  };
}

function fleetRow(logic, fleet, context) {
  const target = fleetTarget(fleet, context.cache);
  const row = baseFleetRow(logic, fleet, target, context.planetNames);
  if (!row.mining || !target.planet || row.miners === 0) return row;
  const tickMs = logic.TICK_LEN * 1000;
  const speed = logic.get_fleet_mining_speed(fleet, target.planet);
  const queue = queueAhead(logic, target, fleet._id, context.now);
  const fillMs = speed > 0 ? (Math.max(0, row.capacity - row.stored) / speed) * tickMs : Infinity;
  const fullInMs = queue.waitMs + fillMs;
  return {
    ...row,
    resource: target.planet.planetType === 'gas giant' ? 'tritium' : 'iron',
    richness: logic.gas_giants_tritium_production(target.planet.gas),
    perHour: (speed * 3600) / logic.TICK_LEN,
    queuePosition: queue.position + 1,
    queueLength: (target.planet.miningQueue || []).length,
    fullInHours: fullInMs / 3.6e6,
    fullAt: context.now + fullInMs,
  };
}

const Fleets = {
  build(fleets, cache) {
    const logic = Game.logic();
    const planetNames = new Map(Game.ownedPlanets().map(planet => [planet._id, planet.name]));
    const context = { cache, planetNames, now: Date.now() };
    return (fleets || []).map(fleet => fleetRow(logic, fleet, context));
  },

  filter(rows, filters) {
    const maxFullInDays = parseOptionalNumber(filters.maxFullInDays);
    return rows.filter(row =>
      (filters.homePlanet === 'all' || row.homePlanet === filters.homePlanet) &&
      (filters.status === 'all' || (filters.status === 'mining') === row.mining) &&
      (filters.resource === 'all' || row.resource === filters.resource) &&
      (maxFullInDays === null || row.fullInHours <= maxFullInDays * 24));
  },
};
