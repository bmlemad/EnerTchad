const { test, expect } = require('@playwright/test');
const content = require('../assets/data/local-content.json');

const base = process.env.SITE_URL || 'https://enertchad.com';
const versions = {
  fr: { home: '/', hub: '/communautes', dashboard: '/cibles-2030' },
  en: { home: '/index-en', hub: '/communautes-en', dashboard: '/cibles-2030-en' },
  ar: { home: '/ar', hub: '/ar-societe' }
};

for (const [lang, version] of Object.entries(versions)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — local content indicators ${lang} ${width}`, async ({ page }) => {
      const viewport = { width, height: 900 };
      const hub = version.hub + '#contenu-local';
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(new URL(version.home, base).href, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelector('#et-consent')?.remove());
      const access = page.locator(`#impact a[href="${hub}"]`);
      await expect(access).toHaveText(content[lang].linkLabel);
      await access.click();
      await expect(page).toHaveURL(new URL(hub, base).href);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      const panel = page.locator('#contenu-local [data-local-content]');
      await expect(panel.locator('time')).toHaveAttribute('datetime', content.reviewed);
      await expect(panel.locator('[data-local-metric]')).toHaveCount(3);

      for (const [key, metric] of Object.entries(content[lang].metrics)) {
        const card = panel.locator(`[data-local-metric="${key}"]`);
        await expect(card.getByRole('heading')).toHaveText(metric.title);
        await expect(card.locator('dt')).toHaveText(content[lang].labels);
        for (const field of ['target', 'result', 'method', 'period']) {
          await expect(card.locator(`[data-local-field="${field}"] dd`)).toHaveText(metric[field]);
        }
        const links = card.locator('[data-local-field="sources"] a');
        await expect(links).toHaveCount(metric.sources.length);
        for (const [index, [, href, language]] of metric.sources.entries()) {
          await expect(links.nth(index)).toHaveAttribute('href', href);
          if (lang === 'ar') await expect(links.nth(index)).toHaveAttribute('hreflang', language);
        }
        const bounds = await card.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 2);
      }

      const training = panel.locator('.local-content-index a[href="#contenu-local-formation"]');
      await training.click();
      await expect(page).toHaveURL(new URL(version.hub + '#contenu-local-formation', base).href);
      const trainingTitle = panel.locator('[data-local-metric="formation"] h3');
      await expect(trainingTitle).toBeInViewport();
      await expect.poll(() => trainingTitle.evaluate(heading =>
        heading.getBoundingClientRect().top - document.querySelector('#nav, header.arh').getBoundingClientRect().bottom
      )).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

      const other = lang === 'ar' ? 'fr' : 'ar';
      const translations = panel.locator('.local-content-languages');
      const translatedLink = translations.locator(`a[hreflang="${other}"]`);
      await translatedLink.click();
      await expect(page).toHaveURL(new URL(versions[other].hub + '#contenu-local', base).href);
      await expect(page.locator('#contenu-local [data-local-metric]')).toHaveCount(3);
    });
  }
}
