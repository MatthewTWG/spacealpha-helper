// Waits until the game has loaded its services, then adds the panel.
(async function start() {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (Game.ready()) {
      Panel.init();
      return;
    }
    await sleep(2000);
  }
  console.warn('[SpaceAlpha Helper] Game services not found. Reload the page to try again.');
})();
