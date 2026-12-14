const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com';
const routes = { fr: '/cibles-2030', en: '/cibles-2030-en', ar: '/ar-cibles-2030' };
const groups = [
  ['hse', ['hse','methane','torchage','renouvelables','eau','biodiversite']],
  ['local', ['achats-locaux','emplois-tchadiens','formation']],
  ['gouvernance', ['gouvernance','capital']]
];

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability dashboard ${lang} ${width}`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const url = new URL(route + '#donnees-esg', base).href;
      await page.goto(url, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelector('#et-consent')?.remove());
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      const panel = page.locator('#donnees-esg');
      await expect(panel.locator('[data-esg-metric]')).toHaveCount(11);
      await expect(panel.locator('[data-esg-state="0"]')).toHaveCount(4);
      await expect(panel.locator('[data-esg-state="1"]')).toHaveCount(5);
      await expect(panel.locator('[data-esg-state="2"]')).toHaveCount(2);
      const heading = panel.locator('h2');
      await expect(heading).toBeInViewport();
      expect(await heading.evaluate(el =>
        el.getBoundingClientRect().top - document.querySelector('#nav, header.arh').getBoundingClientRect().bottom
      )).toBeGreaterThanOrEqual(0);

      for (const [group, keys] of groups) {
        const cards = panel.locator(`[data-esg-group="${group}"] [data-esg-metric]`);
        expect(await cards.evaluateAll(items => items.map(item => item.dataset.esgMetric))).toEqual(keys);
        for (const card of await cards.all()) {
          const box = await card.boundingBox();
          expect(box.x).toBeGreaterThanOrEqual(-1);
          expect(box.x + box.width).toBeLessThanOrEqual(width + 2);
          const link = card.locator('a');
          await expect(link).toHaveCount(1);
          const href = await link.getAttribute('href');
          if (lang === 'ar' && !href.startsWith('/ar-')) await expect(link).toHaveAttribute('hreflang', 'fr');
          const destination = new URL(href, base);
          const response = await request.get(destination.href);
          expect(response.ok(), href).toBeTruthy();
          if (destination.hash) expect(await response.text(), href).toContain(`id="${destination.hash.slice(1)}"`);
        }
      }

      const other = lang === 'ar' ? 'en' : 'ar';
      const language = panel.locator(`.esg-language a[hreflang="${other}"]`);
      await language.click();
      await expect(page).toHaveURL(new URL(routes[other] + '#donnees-esg', base).href);
      await expect(panel.locator('[data-esg-metric]')).toHaveCount(11);
      const biodiversity = panel.locator('[data-esg-metric="biodiversite"] a');
      const factsheet = new URL(await biodiversity.getAttribute('href'), base);
      await biodiversity.click();
      await expect(page).toHaveURL(factsheet.href);
      await expect(page.locator(factsheet.hash)).toBeVisible();
      await expect(page.locator('#indicateurs-hse-eau [data-esg-backlink]')).toBeVisible();
    });
  }
}
