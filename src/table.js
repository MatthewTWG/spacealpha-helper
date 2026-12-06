// Generic sortable table with optional row selection and a rescan button per row.

// Missing values (NaN, Infinity) always sort last.
function sortRows(rows, sort) {
  return [...rows].sort((a, b) => {
    const x = a[sort.key];
    const y = b[sort.key];
    if (typeof x === 'string' || typeof y === 'string') {
      return String(x).localeCompare(String(y), undefined, { numeric: true }) * sort.dir;
    }
    const xMissing = !Number.isFinite(x);
    const yMissing = !Number.isFinite(y);
    if (xMissing || yMissing) return xMissing - yMissing;
    return (x - y) * sort.dir;
  });
}

const Table = {
  headerHtml(view, allSelected) {
    const cells = view.columns.map(column => {
      const arrow = view.sort.key === column.key ? (view.sort.dir > 0 ? ' ▲' : ' ▼') : '';
      return `<th data-sort="${column.key}">${column.label}${arrow}</th>`;
    });
    const selectAll = view.selectable
      ? `<th><input type="checkbox" data-act="select-all"${allSelected ? ' checked' : ''}></th>`
      : '';
    const rescan = view.rescan ? '<th>Rescan</th>' : '';
    const action = view.rowAction ? `<th>${view.rowAction.header}</th>` : '';
    return `<tr>${selectAll}${cells.join('')}${rescan}${action}</tr>`;
  },

  rescanHtml(row, cost, view) {
    if (!view.rescan) return '';
    if (row.groupIndex === null || row.groupIndex === undefined) return '<td></td>';
    const disabled = view.disabled;
    const label = cost === null ? '-' : formatNumber(cost) + ' EU';
    return `<td><button data-rescan="${row.groupIndex}"${disabled ? ' disabled' : ''}>${label}</button></td>`;
  },

  // A button that can start a scan has data-scans and is disabled while scans run.
  actionHtml(row, view) {
    const action = view.rowAction;
    if (!action) return '';
    const scans = action.scans ? ' data-scans' : '';
    const disabled = action.scans && view.disabled ? ' disabled' : '';
    return `<td><button data-row-action="${action.name}" data-row="${escapeHtml(row.key)}"${scans}${disabled}>${action.label}</button></td>`;
  },

  rowHtml(row, view, cost) {
    const cells = view.columns.map(column => {
      const className = column.className ? column.className(row) : '';
      return `<td${className ? ` class="${className}"` : ''}>${escapeHtml(column.format(row))}</td>`;
    });
    const checked = view.selected.has(row.key) ? ' checked' : '';
    const checkbox = view.selectable ? `<td><input type="checkbox" data-select="${escapeHtml(row.key)}"${checked}></td>` : '';
    return `<tr class="${row.rowClass || ''}">${checkbox}${cells.join('')}${this.rescanHtml(row, cost, view)}${this.actionHtml(row, view)}</tr>`;
  },

  render(table, rows, view) {
    const shown = rows.slice(0, CONFIG.MAX_TABLE_ROWS);
    const costs = new Map();
    const costOf = groupIndex => {
      if (groupIndex === null || groupIndex === undefined) return null;
      if (!costs.has(groupIndex)) {
        const star = Game.star(groupIndex);
        const entry = star && Planner.cheapestSource(star);
        costs.set(groupIndex, entry ? entry.cost : null);
      }
      return costs.get(groupIndex);
    };
    const allSelected = shown.length > 0 && shown.every(row => view.selected.has(row.key));
    table.tHead.innerHTML = this.headerHtml(view, allSelected);
    table.tBodies[0].innerHTML = shown.map(row => this.rowHtml(row, view, costOf(row.groupIndex))).join('');
    return shown;
  },
};
