// One row per owned planet: fleets, resources, factory queue and barracks training queue.
// The planet data is the game's own page data, the same as on the Empire page.

function factorySummary(logic, planet, factory) {
  const queue = (factory && factory.queue) || [];
  if (queue.length === 0) return { text: 'empty', hours: NaN };
  const ticks = logic.calc_total_factory_time(planet, factory);
  return {
    text: queue.map(item => `${item.unit} ${formatNumber(Number(item.amount))}`).join(', '),
    hours: (ticks * logic.TICK_LEN) / 3600,
  };
}

// The game splits the training speed evenly across the items in the queue.
function trainingSummary(logic, planet, training) {
  const queue = (training && training.queue) || [];
  const capacity = (training && training.capacity) || '?';
  if (queue.length === 0) return { text: `0/${capacity}`, hours: NaN };
  let longestTicks = 0;
  for (const item of queue) {
    const speed = logic.calc_planet_training_speed(planet, item.unit) / queue.length;
    if (speed > 0) longestTicks = Math.max(longestTicks, (item.amount - item.trained) / speed);
  }
  const items = queue.map(item => `${item.unit} ${formatNumber(item.amount)}`).join(', ');
  return { text: `${queue.length}/${capacity}: ${items}`, hours: (longestTicks * logic.TICK_LEN) / 3600 };
}

// Red when the queue is empty, yellow when it ends soon, green otherwise.
function queueClass(hours) {
  if (!Number.isFinite(hours)) return 'sam-bad';
  return hours < CONFIG.QUEUE_WARNING_HOURS ? 'sam-warn' : 'sam-good';
}

// Green inside the base level, yellow outside. No color for the main planet or without limits.
function resourceClass(value, limits, resource, isMain) {
  const min = parseAmount(limits[resource + 'Min']);
  const max = parseAmount(limits[resource + 'Max']);
  if (isMain || (min === null && max === null)) return '';
  if ((min !== null && value < min) || (max !== null && value > max)) return 'sam-warn';
  return 'sam-good';
}

function countFleets(fleets) {
  const counts = new Map();
  for (const fleet of fleets || []) counts.set(fleet.planet_id, (counts.get(fleet.planet_id) || 0) + 1);
  return counts;
}

function planetRow(logic, planet, context) {
  const factory = factorySummary(logic, planet, Game.factoryQueue(planet._id));
  const training = trainingSummary(logic, planet, Game.trainingQueue(planet._id));
  const fleetsOut = context.fleetCounts ? context.fleetCounts.get(planet._id) || 0 : NaN;
  const fleetsMax = Game.maxFleets(planet);
  const isMain = planet.name === context.limits.mainPlanet;
  const classes = {
    fleets: Number.isFinite(fleetsOut) ? (fleetsOut >= fleetsMax ? 'sam-good' : 'sam-warn') : '',
    factory: queueClass(factory.hours),
    training: queueClass(training.hours),
  };
  for (const resource of PLANET_RESOURCES) {
    classes[resource] = resourceClass(planet[resource], context.limits, resource, isMain);
  }
  return {
    key: planet._id,
    groupIndex: null,
    name: planet.name,
    location: `${planet.group_index}:${planet.orbital_number}`,
    fleetsOut,
    fleetsMax,
    ...Object.fromEntries(PLANET_RESOURCES.map(resource => [resource, planet[resource]])),
    energy: planet.energy,
    // The game fills energy_limit only for the selected planet, so use its storage formula.
    energyLimit: logic.planet_power_storage(planet),
    factoryText: factory.text,
    factoryHours: factory.hours,
    trainingText: training.text,
    trainingHours: training.hours,
    classes,
  };
}

const MyPlanets = {
  build(fleets, limits) {
    const logic = Game.logic();
    const context = { fleetCounts: fleets ? countFleets(fleets) : null, limits };
    return Game.ownedPlanets().map(planet => planetRow(logic, planet, context));
  },
};
