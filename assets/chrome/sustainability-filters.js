(() => {
  const panel = document.querySelector('#donnees-esg');
  const filters = panel?.querySelector('[data-esg-filters]');
  if (!filters) return;

  const theme = filters.querySelector('#esg-filter-theme');
  const status = filters.querySelector('#esg-filter-status');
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
  }

  theme.addEventListener('change', update);
  status.addEventListener('change', update);
  filters.querySelector('[data-esg-reset]').addEventListener('click', () => {
    theme.value = '';
    status.value = '';
    update();
  });
  window.addEventListener('pageshow', update);
  update();
  filters.hidden = false;
})();
