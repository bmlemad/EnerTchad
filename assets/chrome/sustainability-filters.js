(() => {
  const panel = document.querySelector('#donnees-esg');
  const filters = panel?.querySelector('[data-esg-filters]');
  if (!filters) return;

  const theme = filters.querySelector('#esg-filter-theme');
  const status = filters.querySelector('#esg-filter-status');
  const exportButton = filters.querySelector('[data-esg-export]');
  const summary = filters.querySelector('[data-esg-count]');
  const empty = filters.querySelector('[data-esg-empty]');
  const groups = Array.from(panel.querySelectorAll('[data-esg-group]'), group => ({
    group,
    cards: Array.from(group.querySelectorAll('[data-esg-metric]'), card => ({
      card,
      state: card.querySelector('[data-esg-state]').dataset.esgState
    }))
  }));
  const total = groups.reduce((count, { cards }) => count + cards.length, 0);
  const number = new Intl.NumberFormat(document.documentElement.lang);

  function update() {
    let visible = 0;
    for (const { group, cards } of groups) {
      const matchesTheme = !theme.value || group.dataset.esgGroup === theme.value;
      let groupCount = 0;
      for (const { card, state } of cards) {
        const matches = matchesTheme && (!status.value || state === status.value);
        card.hidden = !matches;
        if (matches) groupCount++;
      }
      group.hidden = groupCount === 0;
      visible += groupCount;
    }
    summary.textContent = `${number.format(visible)} / ${number.format(total)}`;
    empty.hidden = visible !== 0;
    exportButton.disabled = visible === 0;
  }

  theme.addEventListener('change', update);
  status.addEventListener('change', update);
  filters.querySelector('[data-esg-reset]').addEventListener('click', () => {
    theme.value = '';
    status.value = '';
    update();
  });
  function quoteCsv(value) {
    // Keep text from being interpreted as a spreadsheet formula.
    const text = /^[\t\r\n]|^\s*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  exportButton.addEventListener('click', () => {
    const rows = Array.from(panel.querySelectorAll('[data-esg-csv-row]:not([hidden])'), card =>
      JSON.parse(card.dataset.esgCsvRow)
    );
    if (!rows.length) return;

    const headers = JSON.parse(exportButton.dataset.esgExport);
    const csv = [headers, ...rows].map(row => row.map(quoteCsv).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `enertchad-cibles-2030-${document.documentElement.lang}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  });

  window.addEventListener('pageshow', update);
  update();
  filters.hidden = false;
})();
