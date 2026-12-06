# Development

## Modules

Each file in `src/` is one module. `build.sh` joins them in this order inside one function scope:

| Module | Content |
|---|---|
| `header.js` | userscript metadata, outside the function scope |
| `config.js` | constants and default settings |
| `util.js` | formatting and parsing helpers |
| `store.js` | `localStorage` for the scan cache and settings |
| `game.js` | access to the game services and game data |
| `planner.js` | scan plan and scan run with the energy reserve |
| `ranking.js` | Planets tab rows |
| `systems.js` | Systems tab rows |
| `fleets.js` | Fleets tab rows |
| `myplanets.js` | My planets tab rows |
| `general.js` | General tab view |
| `scanning.js` | scan log and Scanning tab view |
| `map.js` | Map tab view |
| `table.js` | sortable table |
| `tabs.js` | columns and row sources of each tab |
| `panel-view.js` | panel styles and markup |
| `panel.js` | panel controller |
| `main.js` | start when the game services are available |

A new module must be added to the `modules` list in `build.sh`. A module can use names from modules that come before it in the list.

## Build

```sh
./build.sh
```

The output is `dist/spacealpha-helper.user.js`. The `dist/` folder is not committed.

## Test in the game page

The script needs the live game page. To test a build without installing it:

1. Disable the installed script and reload spacealpha.net.
2. Open the browser developer tools console.
3. Paste the content of `dist/spacealpha-helper.user.js` and press Enter.

Scans cost energy. Use cheap systems for tests. The Systems tab shows the scan cost of each system.

## Rules

- Requests must run one at a time. Keep the delays in `CONFIG` (`SCAN_DELAY_MS`, `SWITCH_DELAY_MS`, `BUSY_RETRY_DELAYS_MS`).
- Use the game's own functions (`GameLogic`, `StarLogic`, `dataService`) instead of copies of formulas. See [Game API](game-api.md).
- Keep each source file at 300 lines or fewer and each function at 75 lines or fewer.
- Colors and fonts follow the game's Factory page. See the comment at the top of `PANEL_CSS` in `src/panel-view.js`.
