(() => {
  const panel = document.querySelector('#donnees-esg');
  const filters = panel?.querySelector('[data-esg-filters]');
  if (!filters) return;

  const theme = filters.querySelector('#esg-filter-theme');
  const status = filters.querySelector('#esg-filter-status');
  const exportButton = filters.querySelector('[data-esg-export]');
  const pdfButton = filters.querySelector('[data-esg-pdf]');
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
    pdfButton.disabled = visible === 0;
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

  function printNode(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }

  pdfButton.addEventListener('click', () => {
    const rows = visibleRows();
    if (!rows.length || root.classList.contains('esg-printing')) return;

    const report = printNode(document.body, 'article');
    report.id = 'esg-print-report';
    report.lang = root.lang;
    report.dir = root.dir || 'ltr';
    const heading = printNode(report, 'div', '', 'esg-print-header');
    printNode(printNode(heading, 'p', '', 'esg-print-brand'), 'bdi', 'EnerTchad').dir = 'ltr';
    printNode(heading, 'h1', pdfButton.dataset.esgPdf);
    printNode(heading, 'p', `${theme.selectedOptions[0].textContent} · ${status.selectedOptions[0].textContent}`);
    const count = printNode(heading, 'p', summary.previousElementSibling.textContent + ' ');
    printNode(count, 'bdi', number.format(rows.length) + ' / ' + number.format(total)).dir = 'ltr';

    for (const [title, group, state, target, result, method, period, sources] of rows) {
      const item = printNode(report, 'section', '', 'esg-print-item');
      printNode(item, 'h2', title);
      printNode(item, 'p', `${group} · ${state}`);
      const details = printNode(item, 'dl');
      for (const [index, value] of [target, result, method, period].entries()) {
        printNode(details, 'dt', headers[index + 3]);
        printNode(details, 'dd', value);
      }
      printNode(details, 'dt', headers[7]);
      const list = printNode(printNode(details, 'dd'), 'ul');
      for (const [label, url] of sources) {
        const link = printNode(printNode(list, 'li'), 'a', label);
        const source = new URL(url);
        // Keep same-page references as links to the website in the PDF.
        if (url.split('#')[0] === location.href.split('#')[0]) source.searchParams.set('view', 'source');
        link.href = source.href;
        printNode(link, 'bdi', url, 'esg-print-url').dir = 'ltr';
      }
    }

    const originalTitle = document.title;
    document.title = `EnerTchad - Cibles 2030 - ${root.lang.toUpperCase()}`;
    root.classList.add('esg-printing');
    const cleanup = () => {
      root.classList.remove('esg-printing');
      report.remove();
      document.title = originalTitle;
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  });

  window.addEventListener('pageshow', update);
  update();
  filters.hidden = false;
})();
