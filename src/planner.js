// Plans scans from the cheapest owned planet and runs them with an energy reserve.

function groupByPlanet(plan) {
  const groups = new Map();
  for (const entry of plan) {
    if (!groups.has(entry.planetIndex)) {
      groups.set(entry.planetIndex, { planetIndex: entry.planetIndex, planetName: entry.planetName, entries: [] });
    }
    groups.get(entry.planetIndex).entries.push(entry);
  }
  return [...groups.values()];
}

function energySpent(result) {
  return -(result.$inc || []).reduce((sum, change) => sum + (change.energy || 0), 0);
}

const Planner = {
  cheapestSource(star) {
    const closest = Game.closestPlanet(star);
    if (!closest) return null;
    return {
      groupIndex: star.group_index,
      planetIndex: closest.index,
      planetName: closest.planet.name,
      cost: Game.scanCost(closest.distance, star),
    };
  },

  build(groupIndexes, maxScanCost = Infinity) {
    const plan = [];
    for (const groupIndex of groupIndexes) {
      const star = Game.star(groupIndex);
      const entry = star && this.cheapestSource(star);
      if (entry && entry.cost <= maxScanCost) plan.push(entry);
    }
    return plan.sort((a, b) => a.cost - b.cost);
  },

  // Systems cached without fleet storage come from an older version and always count as stale.
  staleSystems(cache, skipFreshHours) {
    const freshAfter = Date.now() - skipFreshHours * 3.6e6;
    const isFresh = system => system && system.hasFleetStorage && system.scannedAt > freshAfter;
    return Game.stars()
      .map(star => star.group_index)
      .filter(groupIndex => !isFresh(cache.systems[groupIndex]));
  },

  summary(plan) {
    const total = plan.reduce((sum, entry) => sum + entry.cost, 0);
    const parts = groupByPlanet(plan).map(group => {
      const cost = group.entries.reduce((sum, entry) => sum + entry.cost, 0);
      const energy = Game.ownedPlanets()[group.planetIndex].energy || 0;
      return `${group.planetName}: ${group.entries.length} scans, ${formatNumber(cost)} EU (has ${formatNumber(energy)})`;
    });
    return `${plan.length} systems, about ${formatNumber(total)} EU. ${parts.join(' | ')}`;
  },

  async run(plan, options) {
    const startIndex = Game.currentPlanetIndex();
    const report = { scanned: 0, skipped: 0, failed: 0, spent: 0 };
    try {
      for (const group of groupByPlanet(plan)) {
        if (options.shouldStop()) break;
        await Game.switchPlanet(group.planetIndex);
        await this.runGroup(group, options, report);
      }
    } finally {
      await Game.switchPlanet(startIndex);
    }
    return report;
  },

  // Entries are sorted by cost, so when one scan hits the reserve, the rest of the group does too.
  // options.onResult gets one item per entry: status ok, skipped or failed.
  async runGroup(group, options, report) {
    for (let i = 0; i < group.entries.length; i++) {
      if (options.shouldStop()) return;
      const entry = group.entries[i];
      const energy = Game.currentPlanet().energy || 0;
      if (energy - entry.cost * CONFIG.COST_SAFETY_FACTOR < options.reserveEnergy) {
        for (const skipped of group.entries.slice(i)) {
          report.skipped++;
          options.onResult({ entry: skipped, status: 'skipped', message: 'skipped: energy reserve', spent: 0 });
        }
        options.onProgress(report);
        return;
      }
      try {
        const result = await Game.scanSystem(Game.star(entry.groupIndex));
        const spent = energySpent(result);
        report.scanned++;
        report.spent += spent;
        options.onResult({ entry, status: 'ok', message: 'ok', spent, result });
      } catch (error) {
        report.failed++;
        options.onResult({ entry, status: 'failed', message: `failed: ${error.message}`, spent: 0 });
      }
      options.onProgress(report);
      await sleep(CONFIG.SCAN_DELAY_MS);
    }
  },
};
