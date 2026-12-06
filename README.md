# SpaceAlpha Helper

SpaceAlpha Helper is a userscript for [spacealpha.net](https://spacealpha.net). It adds a panel to the game page with an empire overview, mining planet scans with an energy reserve, a galaxy map, fleet status, and planet status.

## Install

1. Install a userscript manager, for example Violentmonkey or Tampermonkey. See [Installation](docs/installation.md) for ungoogled-chromium.
2. Open the latest release file: <https://github.com/MatthewTWG/spacealpha-helper/releases/latest/download/spacealpha-helper.user.js>
3. Confirm the install in the userscript manager.
4. Reload spacealpha.net and click the `Helper` button at the top right.

The userscript manager checks the same URL for updates.

## Build

```sh
./build.sh
```

The build joins the modules in `src/` into `dist/spacealpha-helper.user.js` and checks the syntax with Node.js. The build needs a POSIX shell and Node.js.

## Release

1. Increase `@version` in `src/header.js`.
2. Commit the change and push it to `main`.
3. Push a tag with the same version, for example `v0.16.0`.

The `BUILD` workflow builds the script on each push and pull request. For a `v*` tag, it checks that the tag matches `@version` and publishes a GitHub release with the script file.

## Documentation

- [Usage](docs/usage.md): tabs, settings, colors and scan behavior.
- [Installation](docs/installation.md): userscript manager setup and updates.
- [Game API](docs/game-api.md): game services, requests and formulas that the script uses.
- [Development](docs/development.md): modules, build order and tests in the game page.
