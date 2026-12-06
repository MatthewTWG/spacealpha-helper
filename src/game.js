// Access to the game's own Angular services. The script uses the game's
// request functions, so every request carries the same headers as the game.

function collectService(found, item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return;
  if (!found.local && item.localService && item.localService.GameLogic) found.local = item.localService;
  if (!found.data && item.dataService && item.dataService.getPlanetsOfSystem) found.data = item.dataService;
  if (!found.render && item.renderService && item.renderService.starGroup) found.render = item.renderService;
  if (!found.fleet && item.fleetService && item.fleetService.addScannedFleets) found.fleet = item.fleetService;
  if (found.planets) return;
  if (typeof item.switchSelectedPlanet === 'function') {
    found.planets = item;
    return;
  }
  for (const value of Object.values(item)) {
    if (value && typeof value.switchSelectedPlanet === 'function') found.planets = value;
  }
}

function findServices() {
  const found = {};
  for (const element of document.querySelectorAll('*')) {
    const context = element.__ngContext__;
    if (!Array.isArray(context)) continue;
    for (const item of context) collectService(found, item);
    if (found.local && found.data && found.render && found.fleet && found.planets) return found;
  }
  return null;
}

const Game = {
  services: null,

  ready() {
    this.services = this.services || findServices();
    return Boolean(this.services);
  },

  logic() { return this.services.local.GameLogic; },
  stars() { return this.services.render.starGroup.stars; },
  ownedPlanets() { return this.services.local.ownedPlanets || []; },
  currentPlanet() { return this.services.local.planet; },
  currentPlanetIndex() { return this.services.local.currentOwnedPlanetIndex || 0; },

  factoryQueue(planetId) { return (this.services.local.factoryQueue || {})[planetId]; },
  trainingQueue(planetId) { return (this.services.local.training || {})[planetId]; },
  // The galaxy camera: vertical field of view in degrees and the window aspect ratio.
  camera() {
    const camera = this.services.render.camera;
    return { fov: (camera && camera.fov) || 25, aspect: (camera && camera.aspect) || window.innerWidth / window.innerHeight };
  },

  maxFleets(planet) { return this.logic().max_fleet_movements(planet, this.services.local.isBrainEffected()); },

  // Current research with the time left, from the research points of all planets per tick.
  research() {
    const local = this.services.local;
    const current = local.user && local.user.current_research;
    if (!current || !current.research) return null;
    const brain = local.isBrainEffected();
    const perTick = this.ownedPlanets().reduce((sum, planet) => sum + this.logic().researchPointsProduction(planet, 0, brain), 0);
    const ticks = perTick > 0 ? (current.required - current.points) / perTick : Infinity;
    return { name: current.research, level: current.level, points: current.points, required: current.required, hours: (ticks * this.logic().TICK_LEN) / 3600 };
  },

  brain() {
    const local = this.services.local;
    const endsAt = local.brainEffect instanceof Date ? local.brainEffect.getTime() : Date.parse(local.user && local.user.brainEffect);
    return { active: local.isBrainEffected(), endsAt, stock: (local.user && local.user.brains) || 0 };
  },

  star(groupIndex) {
    return this.stars().find(star => star.group_index === Number(groupIndex));
  },

  distance(a, b) {
    return Math.hypot(a.position_x - b.position_x, a.position_y - b.position_y, a.position_z - b.position_z);
  },

  // Scan cost depends only on distance and target star mass, so the closest planet is also the cheapest.
  closestPlanet(star) {
    let best = null;
    this.ownedPlanets().forEach((planet, index) => {
      if (planet.group_seed !== star.group_seed) return;
      const distance = this.distance(this.star(planet.group_index), star);
      if (!best || distance < best.distance) best = { planet, index, distance };
    });
    return best;
  },

  scanCost(distance, star) {
    return this.services.render.StarLogic.scanCost(distance, star.mass);
  },

  async switchPlanet(index) {
    const target = this.ownedPlanets()[index];
    if (!target || this.currentPlanet()._id === target._id) return;
    this.services.planets.switchSelectedPlanet(index);
    for (let attempt = 0; attempt < 50; attempt++) {
      await sleep(200);
      if (this.currentPlanet()._id === target._id) {
        await sleep(CONFIG.SWITCH_DELAY_MS);
        return;
      }
    }
    throw new Error(`Cannot switch to planet ${target.name}`);
  },

  async scanSystem(star) {
    for (let attempt = 0; ; attempt++) {
      const result = await this.services.data.getPlanetsOfSystem(star.group_seed, String(star.group_index));
      if (result && result.planets) {
        this.services.local.update_response_values(result);
        star.scannedPlanets = result.planets;
        return result;
      }
      const message = (result && result.message) || 'No response';
      if (!/busy/i.test(message) || attempt >= CONFIG.BUSY_RETRY_DELAYS_MS.length) throw new Error(message);
      await sleep(CONFIG.BUSY_RETRY_DELAYS_MS[attempt]);
    }
  },

  // The same steps as the send fleet button on the game's Empire page. The popup needs the
  // full planet object, so a planet in another system must be scanned in this page session.
  openSendFleet(groupIndex, orbitalNumber) {
    const local = this.services.local;
    const inCurrentSystem = Number(local.planet.group_index) === groupIndex;
    const planets = inCurrentSystem ? this.services.render.planetsInView : this.star(groupIndex).scannedPlanets;
    const target = planets && planets[orbitalNumber];
    if (!target || target.gas === undefined) return false;
    local.selectedTarget = target;
    local.popupService.open('SendFleetPopupComponent');
    return true;
  },

  // The same popup as a fleet name in the game's Active fleets list.
  openFleetControl(fleetId) {
    const fleet = this.services.fleet.fleets.find(item => item._id === fleetId);
    if (!fleet) return false;
    this.services.local.popupService.open('FleetControlPopup', 'Fleet control', fleet);
    return true;
  },

  // The same request as the game's Empire page: fleets of all owned planets.
  async ownFleets() {
    const fleets = await this.services.data.api_get('empire_fleets');
    if (!Array.isArray(fleets)) throw new Error((fleets && fleets.message) || 'No fleet list');
    this.services.fleet.addScannedFleets(fleets);
    return fleets;
  },
};
