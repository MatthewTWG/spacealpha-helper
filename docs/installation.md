# Installation

## Userscript manager

The script runs in a userscript manager. It uses `@grant none`, so it runs in the page and can read the game's objects.

### Violentmonkey on ungoogled-chromium

Ungoogled-chromium has no Chrome Web Store access, and current Chromium versions do not run Manifest V2 extensions. Use the Manifest V3 build of Violentmonkey from its GitHub releases.

1. Download `Violentmonkey-mv3-<version>.zip` from <https://github.com/violentmonkey/violentmonkey/releases/latest>.
2. Extract the zip file into a permanent folder.
3. Open `chrome://extensions` and turn on `Developer mode`.
4. Click `Load unpacked` and select the extracted folder.
5. Open the details of Violentmonkey and turn on `Allow User Scripts`.

An unpacked extension does not update itself. To update Violentmonkey, extract the new zip file into the same folder and click the reload button of the extension on `chrome://extensions`.

### Other browsers

Install Violentmonkey or Tampermonkey from the browser's extension store. Manifest V3 userscript managers need the `Allow User Scripts` setting in the extension details.

## Script

1. Open <https://github.com/MatthewTWG/spacealpha-helper/releases/latest/download/spacealpha-helper.user.js>.
2. Confirm the install in the userscript manager.
3. Reload spacealpha.net.

The script header has `@updateURL` and `@downloadURL` set to the latest release file. The userscript manager uses them to check for and install new versions.

### Local build

To test a local build, open the userscript manager dashboard, create a new script, paste the content of `dist/spacealpha-helper.user.js`, and save. Remove or disable the release version first, or two panels open.

## Saved data

The script stores the scan cache and settings in the `localStorage` of spacealpha.net (`saMiner.cache.v1`, `saMiner.settings.v1`). A new version keeps this data. Clearing the site data of spacealpha.net removes it.
