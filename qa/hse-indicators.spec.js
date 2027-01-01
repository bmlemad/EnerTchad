const { test, expect } = require('@playwright/test');
const data = require('../assets/data/hse-indicators.json');

const base = process.env.SITE_URL || 'https://enertchad.com';
const routes = {
  fr: ['/', '/transition-energetique/'],
  en: ['/index-en', '/transition-energetique-en'],
  ar: ['/ar', '/ar-societe']
};
const anchor = '#indicateurs-hse-eau';

for (const [lang, [home, hub]] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — sustainability indicators ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(new URL(home, base).href, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelector('#et-consent')?.remove());
      await page.locator('#impact a[data-hse-link]').click();
      await expect(page).toHaveURL(new URL(hub + anchor, base).href);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      const section = page.locator(anchor);
      await expect(section.locator('time')).toHaveAttribute('datetime', data.reviewed);
      await expect(section.locator('[data-local-metric]')).toHaveCount(5);
      for (const [key, record] of Object.entries(data[lang].metrics)) {
        const card = section.locator(`[data-local-metric="${key}"]`);
        await expect(card.getByRole('heading')).toHaveText(record.title);
        await expect(card.locator('dt')).toHaveText(data[lang].labels);
        for (const field of ['target', 'result', 'method', 'period']) {
          await expect(card.locator(`[data-local-field="${field}"] dd`)).toHaveText(record[field]);
        }
        const sources = card.locator('[data-local-field="sources"] a');
        await expect(sources).toHaveCount(record.sources.length);
        for (const [index, [, href, code]] of record.sources.entries()) {
          await expect(sources.nth(index)).toHaveAttribute('href', href);
          if (code) await expect(sources.nth(index)).toHaveAttribute('hreflang', code);
        }
        await section.locator(`.local-content-index a[href="${anchor}-${key}"]`).click();
        await expect(page).toHaveURL(new URL(hub + anchor + '-' + key, base).href);
        const title = card.getByRole('heading');
        await expect(title).toBeInViewport();
        await expect.poll(() => title.evaluate(el =>
          el.getBoundingClientRect().top - document.querySelector('#nav, header.arh').getBoundingClientRect().bottom
        )).toBeGreaterThanOrEqual(0);
        const box = await card.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 2);
      }
      const other = lang === 'ar' ? 'fr' : 'ar';
      await section.locator(`.local-content-languages [hreflang="${other}"]`).click();
      await expect(page).toHaveURL(new URL(routes[other][1] + anchor, base).href);
      await expect(page.locator(anchor + ' [data-local-metric]')).toHaveCount(5);
    });
  }
}
