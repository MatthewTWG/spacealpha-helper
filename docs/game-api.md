# Game API

This page records how the game works where the script depends on it. The values come from the game's `main.js` bundle and from measurements on the live game. The game can change them without notice.

## Access to game services

The game is an Angular application. The script reads the services from the `__ngContext__` arrays on DOM elements (`findServices()` in `src/game.js`):

| Service | Found by | Used for |
|---|---|---|
| `localService` | has `GameLogic` | game formulas, owned planets, selected planet, user, factory and training queues |
| `dataService` | has `getPlanetsOfSystem` | requests to the game server |
| `renderService` | has `starGroup` | star positions, `StarLogic.scanCost`, galaxy camera |
| planet switcher | has `switchSelectedPlanet` | selecting the scanning planet |

The script sends requests only through `dataService`. The game adds its own headers to each request: `x-access-token` from `localStorage.auth_token`, and `Cookies: psd=<value>`. The `psd` value is the result of the game's automation check. The script does not set or change these headers.

## Requests

| Request | Cost | Content |
|---|---|---|
| `GET /api/scanSystem/{seed}/{system}` | energy of the selected planet | planets with `gas` (richness) and `miningQueue`, and a `fleets` list |
| `GET /api/solar_info/{seed}/{system}` | none | orbit list with planet type and size, no richness or queue |
| `api_get('empire_fleets')` | none | all fleets of all owned planets, the same request as the Empire page |
| `GET /api/all_fleets` | none | fleets visible from the selected planet only |
| `GET /api/switchPlanet/{planetId}` | none | changes the selected planet |

Notes:

- Queue entries in a scan response have empty `storage`. The real storage of each queued fleet is in the `fleets` list of the same response, matched by `fleet_id`.
- When the server is busy, a request returns `Request failed: Resource is busy.`
- Scan responses have `$inc` and `$set` lists. `localService.update_response_values()` applies them, for example the energy cost.

## Scan cost

```
cost = ceil(ceil(distance / starMass)^3 / 500000)
```

`distance` is between the selected planet's star and the target star. The game function is `StarLogic.scanCost(distance, mass)`. The cost is charged to the selected planet. Because the cost depends only on distance and target star mass, the closest owned planet is also the cheapest scanning planet. The real cost differs by a few percent from the star-to-star calculation, because the planet moves on its orbit.

## Mining

- Minable planets are the hot outer orbits of a system. Their `planetType` is `uncolonized` (iron) or `gas giant` (tritium).
- Richness as the game shows it: `GameLogic.gas_giants_tritium_production(gas)` = `gas / 180000`. This is the mining amount per tick for one miner at skill level 0.
- Fleet mining speed per tick: `GameLogic.get_fleet_mining_speed(fleet, planet)`:

```
Y = 1 - 0.005 * 0.95^skill
speed = gas / 180000 * (Y^miners - 1) / (Y - 1)
```

  The skill is `metallurgy` for iron and `tritium_mining` for tritium.
- Fleet capacity: `GameLogic.calc_fleet_storage(fleet)`. Current storage: `GameLogic.calc_fleet_storage_current(fleet)`.
- The mining queue is first in, first out. Only the first fleet mines.
- One tick is `GameLogic.TICK_LEN` = 60 seconds. The server adds fleet storage in steps of 5 ticks, about every 5 minutes.

## Research and brain bonus

- Current research: `user.current_research` with `research`, `level`, `points` and `required`.
- Research points per tick: the sum of `GameLogic.researchPointsProduction(planet, 0, brainActive)` over all owned planets.
- Brain bonus: `localService.isBrainEffected()`. The end time is `localService.brainEffect`. The stock is `user.brains`.

## Planets

- Factory queue: `localService.factoryQueue[planetId]`. Total time in ticks: `GameLogic.calc_total_factory_time(planet, queue)`.
- Training queue: `localService.training[planetId]` with `capacity` and `queue`. The training speed per tick is `GameLogic.calc_planet_training_speed(planet, unit)`, split evenly across the items in the queue.
- Fleet limit: `GameLogic.max_fleet_movements(planet, brainActive)`.
- Energy limit: `GameLogic.planet_power_storage(planet)`. The `energy_limit` field is filled only for the selected planet.

## View range

The galaxy camera of the game sets what a planet can see:

```
effectiveAstronomy = planet.astronomy * (1 + 0.05 * planet.skills.astronomy) * (1 + heroViewBonus / 100)
cameraHeight = (effectiveAstronomy / 1000)^2 * (21000000 - star.position_z)
halfHeight = cameraHeight * (0.2 + tan(fov / 2))
halfWidth = halfHeight * aspect
```

The pan limit is 0.2 of the camera height. The vertical field of view (`fov`) is 25 degrees. `aspect` is the window aspect ratio.
