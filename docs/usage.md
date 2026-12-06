# Usage

Open spacealpha.net and click the `Helper` button at the top right. To move the panel, drag its title bar. The panel opens at the same position after a reload.

The title bar has the action buttons of the active tab:

| Tab | Actions |
|---|---|
| General, Map | Reload fleets |
| Scanning | Plan scan, Run plan, Stop |
| Planets, Systems | Rescan selected |
| Fleets, My planets | Reload fleets |
| Settings | none |

The line under the tabs shows the row count and short messages, for example the number of loaded fleets.

## Scanning

- Each system is scanned from the owned planet with the lowest scan cost. The cost grows with the cube of the distance, so the nearest planet is used.
- Scans run from the cheapest to the most expensive. The script switches planets as necessary and selects your start planet again at the end.
- Scan settings are on the Settings tab:
  - `Energy reserve (EU)`: the script does not start a scan if the energy of the scanning planet would go below this value.
  - `Max cost per scan (EU)`: `Plan scan` does not include systems that cost more than this value.
  - `Skip systems scanned in last (h)`: `Plan scan` does not include systems with a newer scan. The default is 168 hours (7 days). Cached systems without queue storage data always count as stale, so `Plan scan` always includes them.
- Requests run one at a time. The script waits 3 seconds after each scan and 3 seconds after each planet switch. When the server reports "Resource is busy", the script waits 5, 10 and then 20 seconds before each new try.
- On the Scanning tab, `Plan scan` shows the number of scans and the cost for each planet. `Run plan` starts the scans. `Stop` stops after the current scan.
- The `Send` button on a Planets row opens the game's send fleet popup for that planet. The fleet starts from your selected planet. If the system was not scanned since the last page reload, the button scans it first, with the same rules as `Rescan`. Select the ships and send the fleet in the game's popup.
- The `Rescan` button on a row and `Rescan selected` scan again from the cheapest planet. These scans use the energy reserve but not the max cost per scan.
- The Scanning tab shows the plan or the result of the last run, and a scan log, newest first: time, system, scanning planet, EU spent, result (`ok`, `skipped: energy reserve`, `failed: <message>`) and the number of minable planets. The log keeps the last 200 entries of the current page session. A page reload clears it.
- While scans run, the Scanning tab button shows the progress, for example `Scanning 3/10`.

## Tabs

The panel has eight tabs: General, Scanning, Map, Planets, Systems, Fleets, My planets and Settings. Each tab shows only its own filters. Click a column header to sort. Click it again to reverse the order. The panel saves the selected tab, the sort of each tab and all filter values.

### General

An overview and a list of items that need attention. This tab has no table. It uses the game page data and the shared fleet list (one request, the same as the Fleets tab).

- Overview: research (topic, level, progress, done in), brain bonus (active, time left, brains in stock), fleets out over all planets, and the scan cache.
- Base levels: set them on the Settings tab.
- Needs attention: account items (research, brain bonus) are a list. Planet items are a grid with one card for each planet that has problems. Planets without problems have no card. Cards with a red item come first, then the order is by name. Mining-fleet items are on the card of the home planet.
- Red items: no research, an empty factory queue, an empty training queue.
- Yellow items: research or brain bonus ends in less than 24 hours, brain bonus inactive, free fleet slots, a factory or training queue that ends in less than 24 hours, a resource outside the base level, a mining fleet that is full or full in less than 24 hours.

### Map

A top-down map of the galaxy. It uses the game page data and the shared fleet list. It sends no other requests.

- Each star system is a dot. The color comes from the cached minable planets: blue for a system with tritium, rust brown for a system with only iron, grey for a system that is not scanned or has no minable planets.
- A white ring marks a system with your fleets.
- A system with your planet has the planet color, a larger dot and a name label.
- Hover over a dot to see the system number, your planets, the scan age, the minable planets by resource, the free planets, and your fleets in the system.
- The rectangle around each of your planets is the area that the planet can see in the game's galaxy view. The game calculates it from the astronomy level:
  - Effective astronomy = planet astronomy × (1 + 0.05 × astronomy skill) × (1 + hero view bonus %).
  - Camera height = (effective astronomy / 1000)² × (21,000,000 − star height).
  - Visible area = camera height × (0.2 pan limit + tan(half the field of view)) in each direction. The horizontal size is multiplied by the window aspect ratio, so the area changes with the shape of the browser window.
- The legend shows each planet's astronomy, effective astronomy and view area. Click a legend row to hide or show that planet's area. This choice is kept until the page reloads.

### Planets

One row for each minable planet in the cache. Filters: resource, status (free now or in use), max distance, min richness and max scan age.

- `Richness`: the same number as the game shows. It is the mining amount per tick for one miner at skill level 0 (raw value / 180,000). Mining speed increases with richness. This is the default sort, highest first. The color shows the class: tritium below 3.00 is yellow, 3.00 to 3.99 is blue and 4.00 or higher is green. Iron below 4.00 is yellow, 4.00 to 4.99 is blue and 5.00 or higher is green. The Fleets tab uses the same colors.
- `Queue`: the number of fleets in the mining queue and their owners.
- `Free in`: the time until the current queue is done. It uses the storage of each queued fleet at scan time and assumes that each fleet stays until its storage is full.
- `Closest planet`: your planet nearest to the system. Rescans use this planet because it has the lowest scan cost.
- `Distance (M)`: the distance in millions of units from the closest planet. Flight time is not calculated.

### Systems

One row for each star system in the galaxy. The default sort is the oldest scan first. Systems that were never scanned show `never` and come first. Filters: scan state (never scanned or scanned), min scan age, max distance and closest planet. A system that was never scanned passes the min scan age filter.

- `Minable planets` and `Free now` show `-` for systems that are not in the cache.
- `Scan cost (EU)`: the cost of a scan from the closest planet.

### Fleets

One row for each fleet of all your planets. The tab loads the fleets with one request (the same request as the game's Empire page). `Reload fleets` loads them again. Filters: home planet, status (mining or other), resource and max full in (days).

- `Storage`: stored resources and storage capacity.
- `Per hour` and `Full in` use the game's mining formula and the cached richness of the target planet. They show `-` if the fleet does not mine or if the target system is not in the cache.
- `Queue`: the position of the fleet in the mining queue, from the last scan.
- `Full in`: the wait for the fleets ahead in the queue plus the time to fill the free storage. The server adds storage in steps of 5 ticks, so the value can be up to 5 minutes off. This is the default sort, soonest first.
- `Full at`: the local date and time when the fleet is full.
- `Open`: opens the game's Fleet control popup for the fleet.

### My planets

One row for each of your planets. The values come from the game page data, the same data as the game's Empire page, plus the shared fleet list for the fleet counts. The tab reads the values again each time you open it. The default sort is by planet name.

- `Fleets`: fleets out and the fleet limit, for example `10/11`. Green when all slots are in use, yellow when a slot is free.
- `Energy`: current energy and the energy limit.
- `Credits`, `Iron`, `Coal`, `Steel`, `Tritium`, `Gold`: the stock on the planet. `Qa` is 10^15 and `Qi` is 10^18.
- Resource colors: on each planet except the main planet, a value inside the base level is green and a value outside is yellow. Set the base levels on the Settings tab.
- `Factory` and `Factory done in`: the factory queue and the game's total factory time for the full queue.
- `Training` and `Training done in`: the barracks queue with used and total slots, and the time until the longest item is done. The game splits the training speed evenly across the items in the queue.
- `Factory done in` and `Training done in` colors: red when the queue is empty, yellow when it ends in less than 24 hours, green otherwise.

### Settings

- Scanning: energy reserve, max cost per scan and skip window. See [Scanning](#scanning).
- Base levels: `Main planet` and a min and max value for each resource. Values accept suffixes, for example `100M` or `25Qi`. An empty value means no limit on that side. The General and My planets tabs use these values. The main planet has no resource checks.
