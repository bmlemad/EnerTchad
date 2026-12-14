const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
const routes = ['/', '/index-en', '/tchad', '/tchad-en', '/atlas/carte', '/atlas/carte-en', '/atlas/infrastructures', '/atlas/infrastructures-en', '/aval/reseau', '/aval/reseau-en', '/cibles-2030', '/cibles-2030-en', '/technologies/outils', '/technologies/outils-en', '/petrochimie/chimie-eor', '/petrochimie/chimie-eor-en'];

for (const width of [320, 1440]) {
  for (const route of routes) {
    test(`mobile navigation — geographic map ${route} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const consent = page.getByRole('button', { name: /^(Refuser la mesure d’audience|Refuse audience measurement)$/ });
      if (await consent.isVisible()) await consent.click();
      const notice = page.getByRole('button', { name: /^(J’ai compris|Got it|I understand)$/i });
      if (await notice.isVisible()) await notice.click();
      if (route.startsWith('/technologies/outils')) await page.locator('button[data-app="basins"]').click();
      // Some Atlas maps intentionally live in expandable editorial chapters.
      for (const detail of await page.locator('details:has(.et-map)').all()) {
        if (!(await detail.getAttribute('open'))) await detail.locator(':scope > summary').click();
      }
      const maps = page.locator('[data-et-map]');
      expect(await maps.count()).toBeGreaterThan(0);
      for (const map of await maps.all()) {
        await expect(map).toHaveAttribute('data-map-ready', 'true');
        await expect(map.locator('.et-map-legend')).toHaveCount(1);
        expect(await map.locator('.et-map-legend').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(14);
        const svg = map.locator('.et-map-viewport > svg');
        const initial = await svg.getAttribute('viewBox');
        await map.locator('[data-map-action="in"]').click();
        await expect(map.locator('output')).toHaveText('150 %');
        const enlarged = await svg.getAttribute('viewBox');
        expect(enlarged).not.toBe(initial);
        await map.locator('[data-map-action="right"]').click();
        expect(await svg.getAttribute('viewBox')).not.toBe(enlarged);
        await map.locator('.et-map-viewport').press('Home');
        await expect(svg).toHaveAttribute('viewBox', initial);
        await expect(map.locator('output')).toHaveText('100 %');
        await expect(map.locator('[data-map-action="out"]')).toBeDisabled();
        const picker = map.locator('.et-map-picker select');
        if (await picker.isVisible()) {
          await picker.selectOption('0');
          const kind = await map.getAttribute('data-et-map');
          await expect(map.locator('output')).toHaveText(width <= 600 && ['energy', 'pipeline'].includes(kind) ? '300 %' : '200 %');
          await expect(map.locator('.is-map-target')).toHaveCount(1);
          if (['energy', 'pipeline'].includes(kind)) {
            for (const value of await picker.locator('option').evaluateAll(els => els.map(o => o.value).filter(Boolean))) {
              await map.locator('[data-map-action="reset"]').click();
              await picker.selectOption(value);
              const bounds = await map.evaluate(el => {
                const t=el.querySelector('.is-map-target').getBoundingClientRect(),v=el.querySelector('.et-map-viewport').getBoundingClientRect();
                return {left:t.left-v.left,right:v.right-t.right,top:t.top-v.top,bottom:v.bottom-t.bottom};
              });
              for (const edge of Object.values(bounds)) expect(edge).toBeGreaterThanOrEqual(-2);
            }
          }
        }
        const report = await map.evaluate(el => ({
          width: el.clientWidth, scroll: el.scrollWidth,
          rootPadding: parseFloat(getComputedStyle(el).paddingTop),
          padding: parseFloat(getComputedStyle(el.querySelector('.et-map-heading')).paddingLeft),
          buttons: [...el.querySelectorAll('[data-map-action]')].filter(b => b.getClientRects().length).map(b => ({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height}))
        }));
        expect(report.scroll).toBeLessThanOrEqual(report.width + 2);
        expect(report.padding).toBeGreaterThanOrEqual(10);
        expect(report.rootPadding).toBe(0);
        for (const button of report.buttons) { expect(button.w).toBeGreaterThanOrEqual(44); expect(button.h).toBeGreaterThanOrEqual(44); }
      }
      const theme = page.getByRole('button', { name: /^(Mode sombre|Dark mode)$/ });
      if (await theme.isVisible()) {
        for (let pass = 0; pass < 2; pass++) {
          await theme.click();
          // Le fond du sélecteur suit le thème par une transition (jusqu'à 0,6 s mesuré) : attendre qu'elle soit finie.
          await expect.poll(() => maps.evaluateAll(els => els.every(el => {
            const hex = getComputedStyle(el).getPropertyValue('--map-wash').trim();
            const want = 'rgb(' + hex.replace('#', '').match(/../g).map(n => parseInt(n, 16)).join(', ') + ')';
            return getComputedStyle(el.querySelector('.et-map-picker select')).backgroundColor === want;
          })), { timeout: 5000 }).toBe(true);
          const colors = await maps.evaluateAll(els => els.map(el => ({
            background: getComputedStyle(el).backgroundColor,
            heading: getComputedStyle(el.querySelector('.et-map-heading')).backgroundColor,
            picker: getComputedStyle(el.querySelector('.et-map-picker select')).backgroundColor,
            expectedPicker: getComputedStyle(el).getPropertyValue('--map-wash').trim(),
            ink: getComputedStyle(el.querySelector('.et-map-picker select')).color,
            expectedInk: getComputedStyle(el).getPropertyValue('--map-ink').trim()
          })));
          for (const color of colors) {
            expect(color.background).not.toBe('rgba(0, 0, 0, 0)');
            expect(color.heading).not.toBe('rgba(0, 0, 0, 0)');
            const rgb = hex => 'rgb(' + hex.replace('#', '').match(/../g).map(n => parseInt(n,16)).join(', ') + ')';
            expect(color.picker).toBe(rgb(color.expectedPicker));
            expect(color.ink).toBe(rgb(color.expectedInk));
          }
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 2);
    });
  }
}
