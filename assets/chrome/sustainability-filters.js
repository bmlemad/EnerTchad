(() => {
  const filterKeys = ['theme', 'status'];

  function filterUrl(path, values) {
    const url = new URL(path, location.origin);
    for (const key of filterKeys) {
      const value = values.get(key);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    return url;
  }

  const relativeUrl = url => url.pathname + url.search + url.hash;
  const panel = document.querySelector('#donnees-esg');
  const filters = panel?.querySelector('[data-esg-filters]');
  if (!filters) {
    const incoming = new URLSearchParams(location.search);
    for (const link of document.querySelectorAll('[data-esg-backlink]')) {
      link.setAttribute('href', relativeUrl(filterUrl(link.href, incoming)));
    }
    return;
  }

  const theme = filters.querySelector('#esg-filter-theme');
  const status = filters.querySelector('#esg-filter-status');
  const exportButton = filters.querySelector('[data-esg-export]');
  const pdfLink = filters.querySelector('[data-esg-pdf]');
  const shareButton = filters.querySelector('[data-esg-share]');
  const shareFeedback = filters.querySelector('[data-esg-share-feedback]');
  const shareInput = filters.querySelector('[data-esg-share-url]');
  const filterControls = Object.entries({ theme, status });
  const languagePaths = Array.from(panel.querySelectorAll('.esg-language a[href]'), link => link.pathname);
  const defaultLanguageLinks = new WeakMap();
  const factsheetLinks = Array.from(panel.querySelectorAll('[data-esg-factsheet]'),
    link => [link, link.getAttribute('href')]);
  const selectedFilters = () => new Map(filterControls.map(([key, select]) => [key, select.value]));
  const headers = JSON.parse(exportButton.dataset.esgExport);
  const root = document.documentElement;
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
  const number = new Intl.NumberFormat(root.lang);

  function update() {
    shareFeedback.textContent = '';
    shareInput.hidden = true;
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
    pdfLink.setAttribute('aria-disabled', String(visible === 0));
    if (visible) {
      pdfLink.href = `${pdfLink.dataset.esgPdf}-${theme.value || 'all'}-${status.value || 'all'}.pdf`;
    } else {
      pdfLink.removeAttribute('href');
    }
    const selected = selectedFilters();
    updateLanguageLinks(selected);
    for (const [link, href] of factsheetLinks) {
      link.setAttribute('href', relativeUrl(filterUrl(href, selected)));
    }
  }

  function updateSelection() {
    const url = filterUrl(location.href, selectedFilters());
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    update();
  }

  theme.addEventListener('change', updateSelection);
  status.addEventListener('change', updateSelection);
  filters.querySelector('[data-esg-reset]').addEventListener('click', () => {
    theme.value = '';
    status.value = '';
    updateSelection();
  });
  function quoteCsv(value) {
    // Keep text from being interpreted as a spreadsheet formula.
    const text = /^[\t\r\n]|^\s*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  const visibleRows = () => Array.from(panel.querySelectorAll('[data-esg-export-row]:not([hidden])'),
    card => JSON.parse(card.dataset.esgExportRow));

  exportButton.addEventListener('click', () => {
    const rows = visibleRows().map(row => {
      const sources = row.pop().map(([label, url]) => `${label} — ${url}`).join(' | ');
      return [...row, sources];
    });
    if (!rows.length) return;

    const csv = [headers, ...rows].map(row => row.map(quoteCsv).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `enertchad-cibles-2030-${root.lang}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  });

  function dashboardUrl(path, values) {
    const url = filterUrl(path, values);
    url.hash = panel.id;
    return url;
  }

  function updateLanguageLinks(selected) {
    for (const path of languagePaths) {
      const url = dashboardUrl(path, selected);
      const links = document.querySelectorAll(`a[href="${path}"], a[href="${path}#${panel.id}"], a[href^="${path}?"]`);
      for (const link of links) {
        const current = link.getAttribute('href');
        if (!defaultLanguageLinks.has(link)) defaultLanguageLinks.set(link, current);
        const target = url.search ? relativeUrl(url) : defaultLanguageLinks.get(link);
        if (current !== target) link.setAttribute('href', target);
      }
    }
  }

  const shareUrl = () => dashboardUrl(shareButton.dataset.esgShare, selectedFilters()).href;

  shareButton.addEventListener('click', async () => {
    const url = shareUrl();
    shareFeedback.textContent = '';
    shareInput.hidden = true;
    try {
      await navigator.clipboard.writeText(url);
      if (shareUrl() === url) shareFeedback.textContent = shareFeedback.dataset.copied;
    } catch {
      if (shareUrl() !== url) return;
      shareFeedback.textContent = shareFeedback.dataset.manual;
      shareInput.value = url;
      shareInput.hidden = false;
      shareInput.focus();
      shareInput.select();
    }
  });

  function restoreSelection() {
    const incoming = new URLSearchParams(location.search);
    for (const [key, select] of filterControls) {
      const value = incoming.get(key);
      select.value = Array.from(select.options).some(option => option.value === value) ? value : '';
    }
    update();
  }

  window.addEventListener('pageshow', restoreSelection);
  window.addEventListener('popstate', restoreSelection);
  restoreSelection();
  filters.hidden = false;
})();
