(() => {
  const panel = document.querySelector('#donnees-esg');
  const filters = panel?.querySelector('[data-esg-filters]');
  if (!filters) return;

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
    updateLanguageLinks();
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

  function filteredUrl(path) {
    const url = new URL(path, location.origin);
    for (const [key, select] of filterControls) {
      if (select.value) url.searchParams.set(key, select.value);
    }
    url.hash = panel.id;
    return url;
  }

  function updateLanguageLinks() {
    for (const path of languagePaths) {
      const url = filteredUrl(path);
      const links = document.querySelectorAll(`a[href="${path}"], a[href="${path}#${panel.id}"], a[href^="${path}?"]`);
      for (const link of links) {
        const current = link.getAttribute('href');
        if (!defaultLanguageLinks.has(link)) defaultLanguageLinks.set(link, current);
        const target = url.search ? url.pathname + url.search + url.hash : defaultLanguageLinks.get(link);
        if (current !== target) link.setAttribute('href', target);
      }
    }
  }

  const shareUrl = () => filteredUrl(shareButton.dataset.esgShare).href;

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

  const incoming = new URLSearchParams(location.search);
  for (const [key, select] of filterControls) {
    const value = incoming.get(key);
    select.value = Array.from(select.options).some(option => option.value === value) ? value : '';
  }

  window.addEventListener('pageshow', update);
  update();
  filters.hidden = false;
})();
