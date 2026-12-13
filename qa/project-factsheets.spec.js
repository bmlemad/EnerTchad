const { test, expect } = require('@playwright/test');
const { reviewed, projects } = require('../assets/data/project-factsheets.json');

const base = process.env.SITE_URL || 'https://enertchad.com';
const routes = { fr: '/projets', en: '/projets-en', ar: '/ar-projets' };
const fields = ['location', 'status', 'milestone', 'decision', 'source'];

for (const [lang, route] of Object.entries(routes)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — portfolio factsheets ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const index = lang === 'ar' ? '#fiches-projets' : '#avancement';
      const response = await page.goto(new URL(route + index, base).href);
      expect(response.ok()).toBeTruthy();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('[data-project-facts]')).toHaveCount(6);
      if (lang !== 'ar') await expect(page.locator('#avancement article[data-project-reference]')).toHaveCount(7);

      for (const [key, data] of Object.entries(projects)) {
        const card = page.locator('#projet-' + key);
        const factsheet = card.locator(`[data-project-facts="${key}"]`);
        await expect(card).toBeVisible();
        await expect(factsheet.locator('dt')).toHaveCount(5);
        await expect(factsheet.locator('[data-fact]')).toHaveCount(5);
        for (const field of fields) await expect(factsheet.locator(`[data-fact="${field}"] dd`)).not.toBeEmpty();
        await expect(factsheet.locator('[data-fact="location"]')).toContainText(data[lang].location);
        await expect(factsheet.locator('[data-fact="status"] time')).toHaveAttribute('datetime', reviewed);
        await expect(factsheet.locator('[data-fact="source"] time')).toHaveAttribute('datetime', data.source.date);
        await expect(factsheet.locator('[data-fact="source"] a')).toHaveAttribute('href', data.source.path + (lang === 'en' ? '-en' : ''));
        const dimensions = await factsheet.evaluate(el => ({ width: el.scrollWidth, available: el.clientWidth }));
        expect(dimensions.width).toBeLessThanOrEqual(dimensions.available + 1);
        for (const [otherLang, otherRoute] of Object.entries(routes)) {
          if (otherLang === lang) continue;
          await expect(card.locator(`.et-project-languages [hreflang="${otherLang}"]`))
            .toHaveAttribute('href', otherRoute + '#projet-' + key);
        }
      }

      const key = 'water-to-value';
      const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
      if (await consent.first().isVisible()) await consent.first().click();
      const nextLanguage = lang === 'ar' ? 'en' : 'ar';
      await page.locator(`#projet-${key} .et-project-languages [hreflang="${nextLanguage}"]`).click();
      await expect(page).toHaveURL(new URL(routes[nextLanguage] + '#projet-' + key, base).href);
      await expect(page.locator(`#projet-${key} [data-fact="location"]`)).toContainText(projects[key][nextLanguage].location);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
    });
  }
}
