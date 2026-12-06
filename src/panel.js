// Panel controller: settings, scan plan, tabs, filters and table events.

const Panel = {
  state: {
    settings: null,
    cache: null,
    fleets: null,
    plan: null,
    planText: '',
    mapHidden: new Set(),
    selected: new Set(),
    rows: [],
    shownRows: [],
    running: false,
    stopRequested: false,
  },

  init() {
    this.state.settings = Store.loadSettings();
    this.state.cache = Store.loadCache();
    this.validateSettings();
    const { toggle, panel } = createPanelElements();
    this.panel = panel;
    this.fillInputs();
    placePanel(panel, this.state.settings.panelPosition);
    makeDraggable(panel, this.$('.sam-head'), position => {
      this.state.settings.panelPosition = position;
      this.saveSettings();
    });
    toggle.addEventListener('click', () => this.toggle());
    panel.addEventListener('click', event => this.onClick(event));
    panel.addEventListener('change', event => this.onChange(event));
    this.showTabControls();
  },

  // Saved tab or sort keys can point to tabs or columns that no longer exist.
  validateSettings() {
    const { settings } = this.state;
    if (!TABS[settings.tab]) settings.tab = CONFIG.DEFAULT_SETTINGS.tab;
    for (const [name, tab] of Object.entries(TABS)) {
      if (tab.custom) continue;
      const sort = settings.sorts[name];
      if (!sort || !tab.columns.some(column => column.key === sort.key)) {
        settings.sorts[name] = { ...CONFIG.DEFAULT_SETTINGS.sorts[name] };
      }
    }
  },

  $(selector) { return this.panel.querySelector(selector); },

  setMessage(text) { this.$('.sam-message').textContent = text; },

  saveSettings() { Store.saveSettings(this.state.settings); },

  fillInputs() {
    const { settings } = this.state;
    for (const input of this.panel.querySelectorAll('[data-setting]')) {
      input.value = settings[input.dataset.setting];
    }
    const planetOptions = Game.ownedPlanets()
      .map(planet => `<option value="${escapeHtml(planet.name)}">${escapeHtml(planet.name)}</option>`)
      .join('');
    for (const select of this.panel.querySelectorAll('[data-planet-options]')) {
      const first = select.dataset.planetOptions === 'none' ? '<option value="">none</option>' : '<option value="all">all</option>';
      select.innerHTML = first + planetOptions;
    }
    for (const input of this.panel.querySelectorAll('[data-limit]')) {
      input.value = settings.limits[input.dataset.limit];
    }
    for (const input of this.panel.querySelectorAll('[data-filter]')) {
      const [tab, key] = input.dataset.filter.split(':');
      input.value = settings.filters[tab][key];
    }
  },

  async toggle() {
    if (this.panel.classList.toggle('sam-open')) await this.showTab(this.state.settings.tab);
  },

  showTabControls() {
    const name = this.state.settings.tab;
    for (const button of this.panel.querySelectorAll('[data-tab]')) {
      button.classList.toggle('sam-active', button.dataset.tab === name);
    }
    for (const element of this.panel.querySelectorAll('[data-only]')) {
      element.style.display = element.dataset.only.split(' ').includes(name) ? '' : 'none';
    }
  },

  async showTab(name) {
    if (name !== this.state.settings.tab) this.state.selected.clear();
    this.setMessage('');
    this.state.settings.tab = name;
    this.saveSettings();
    this.showTabControls();
    if (['general', 'map', 'fleets', 'myPlanets'].includes(name) && !this.state.fleets) await this.loadFleets();
    else this.refreshTable();
  },

  async loadFleets() {
    this.setMessage('Loading fleets...');
    try {
      this.state.fleets = await Game.ownFleets();
      this.setMessage(`${this.state.fleets.length} fleets loaded.`);
    } catch (error) {
      this.setMessage(`Cannot load fleets: ${error.message}`);
    }
    this.refreshTable();
  },

  refreshTable() {
    const { settings, cache, selected, running } = this.state;
    const tab = TABS[settings.tab];
    if (tab.custom) {
      if (tab.render) this.$(tab.container).innerHTML = tab.render(this.state);
      this.$('.sam-count').textContent = '';
      return;
    }
    const sort = settings.sorts[settings.tab];
    const rows = sortRows(tab.rows(this.state), sort);
    const view = { columns: tab.columns, sort, selectable: tab.selectable, rescan: tab.rescan !== false, rowAction: tab.rowAction, selected, disabled: running };
    this.state.rows = rows;
    this.state.shownRows = Table.render(this.$('table'), rows, view);
    const systems = Object.keys(cache.systems).length;
    this.$('.sam-count').textContent = `${rows.length} rows (${this.state.shownRows.length} shown), ${systems} systems cached`;
  },

  onClick(event) {
    const target = event.target;
    if (target.dataset.tab) return this.showTab(target.dataset.tab);
    if (target.dataset.sort) return this.changeSort(target.dataset.sort);
    if (target.dataset.rescan) return this.rescan([Number(target.dataset.rescan)]);
    if (target.dataset.rowAction) return this.runRowAction(target.dataset.rowAction, target.dataset.row);
    const mapToggle = target.closest('[data-map-toggle]');
    if (mapToggle) return this.toggleMapArea(mapToggle.dataset.mapToggle);
    const actions = {
      close: () => this.panel.classList.remove('sam-open'),
      plan: () => this.planScan(),
      run: () => this.runPlan(this.state.plan),
      stop: () => { this.state.stopRequested = true; this.setPlanText('Stopping after the current scan...'); },
      'rescan-selected': () => this.rescanSelected(),
      'reload-fleets': () => this.loadFleets(),
    };
    const action = actions[target.dataset.act];
    if (action) action();
  },

  onChange(event) {
    const target = event.target;
    const { settings } = this.state;
    if (target.dataset.setting) {
      settings[target.dataset.setting] = Number(target.value);
      this.state.plan = null;
      this.$('[data-act="run"]').disabled = true;
    } else if (target.dataset.limit) {
      settings.limits[target.dataset.limit] = target.value;
    } else if (target.dataset.filter) {
      const [tab, key] = target.dataset.filter.split(':');
      settings.filters[tab][key] = target.value;
    } else if (target.dataset.select) {
      this.toggleSelected(target.dataset.select, target.checked);
    } else if (target.dataset.act === 'select-all') {
      this.state.shownRows.forEach(row => this.toggleSelected(row.key, target.checked));
    } else {
      return;
    }
    this.saveSettings();
    this.refreshTable();
  },

  toggleMapArea(planetName) {
    const hidden = this.state.mapHidden;
    if (hidden.has(planetName)) hidden.delete(planetName);
    else hidden.add(planetName);
    this.refreshTable();
  },

  toggleSelected(key, selected) {
    if (selected) this.state.selected.add(key);
    else this.state.selected.delete(key);
  },

  changeSort(key) {
    const sort = this.state.settings.sorts[this.state.settings.tab];
    sort.dir = sort.key === key ? -sort.dir : 1;
    sort.key = key;
    this.saveSettings();
    this.refreshTable();
  },

  planScan() {
    const { settings, cache } = this.state;
    const candidates = Planner.staleSystems(cache, settings.skipFreshHours);
    this.state.plan = Planner.build(candidates, settings.maxScanCost);
    const tooExpensive = candidates.length - this.state.plan.length;
    this.setPlanText(`${Planner.summary(this.state.plan)}\n${tooExpensive} systems cost more than the max cost per scan.`);
    this.$('[data-act="run"]').disabled = this.state.plan.length === 0 || this.state.running;
  },

  rescan(groupIndexes) {
    const plan = Planner.build(groupIndexes);
    this.setPlanText(`Rescan: ${Planner.summary(plan)}`);
    if (this.state.settings.tab !== 'scanning') this.setMessage('Rescan started. The Scanning tab shows the progress.');
    return this.runPlan(plan);
  },

  runRowAction(name, key) {
    const row = this.state.shownRows.find(item => item.key === key);
    if (!row) return;
    if (name === 'send') return this.sendFleet(row.groupIndex, row.orbitalNumber);
    if (name === 'fleet' && !Game.openFleetControl(row.key)) this.setMessage('Fleet not found. Reload the fleets.');
  },

  // Opens the game's send fleet popup. A system that is not scanned in this page session is scanned first.
  async sendFleet(groupIndex, orbitalNumber) {
    if (Game.openSendFleet(groupIndex, orbitalNumber)) return;
    await this.rescan([groupIndex]);
    if (!Game.openSendFleet(groupIndex, orbitalNumber)) this.setMessage(`Cannot open the send fleet popup for #${groupIndex}-${orbitalNumber}. See the Scanning tab.`);
  },

  rescanSelected() {
    const systems = new Set();
    for (const row of this.state.rows) {
      if (this.state.selected.has(row.key) && row.groupIndex !== null) systems.add(row.groupIndex);
    }
    if (systems.size === 0) return this.setMessage('No rows selected.');
    return this.rescan([...systems]);
  },

  setRunning(running) {
    this.state.running = running;
    this.state.stopRequested = false;
    this.$('[data-act="stop"]').disabled = !running;
    for (const act of ['plan', 'run', 'rescan-selected']) {
      this.$(`[data-act="${act}"]`).disabled = running || (act === 'run' && !this.state.plan);
    }
    for (const button of this.panel.querySelectorAll('[data-rescan], [data-scans]')) button.disabled = running;
  },

  setPlanText(text) {
    this.state.planText = text;
    if (this.state.settings.tab === 'scanning') this.refreshTable();
  },

  setScanProgress(report, total) {
    const done = report ? report.scanned + report.skipped + report.failed : 0;
    this.$('[data-tab="scanning"]').textContent = this.state.running ? `Scanning ${done}/${total}` : 'Scanning';
  },

  onScanResult({ entry, status, message, spent, result }) {
    if (status === 'ok') Store.saveSystem(this.state.cache, entry.groupIndex, result);
    const minable = result ? result.planets.filter(planet => planet.gas !== undefined).length : NaN;
    ScanLog.add({ groupIndex: entry.groupIndex, planetName: entry.planetName, spent, status, message, minable });
    this.refreshTable();
  },

  async runPlan(plan) {
    if (this.state.running || !plan || plan.length === 0) return;
    this.setRunning(true);
    this.setScanProgress(null, plan.length);
    try {
      const report = await Planner.run(plan, {
        reserveEnergy: this.state.settings.reserveEnergy,
        shouldStop: () => this.state.stopRequested,
        onResult: item => this.onScanResult(item),
        onProgress: report => this.setScanProgress(report, plan.length),
      });
      const text = `Done: ${report.scanned} scanned, ${report.skipped} skipped (reserve), ${report.failed} failed, ${formatNumber(report.spent)} EU spent.`;
      this.state.planText = text;
      this.setMessage(text);
    } catch (error) {
      this.state.planText = `Scan stopped: ${error.message}`;
      this.setMessage(this.state.planText);
    } finally {
      this.state.plan = null;
      this.setRunning(false);
      this.setScanProgress(null, 0);
      this.refreshTable();
    }
  },
};
