const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

async function loadPage(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
}

const localizations = [
  { suffix: '', distribution: '/aval/', station: '12 stations fixes', mobile: 'Les unités mobiles font l’objet d’un volet distinct', supply: 'approvisionnement en brut, autorisations et financement à confirmer', firstTrain: 'une hypothèse de 2 000 barils par jour pour le premier train', extension: 'une hypothèse d’extension soumise à faisabilité', approval: 'Tarif sous réserve d’homologation', oldApproval: 'Prix ARSAT homologué' },
  { suffix: '-en', distribution: '/pole-aval-en', station: '12 fixed stations', mobile: 'Mobile units form a separate part', supply: 'crude supply, approvals and funding remain to be confirmed', firstTrain: 'assumes 2,000 barrels per day for the first train', extension: 'an expansion scenario subject to feasibility', approval: 'Tariff subject to approval', oldApproval: 'Approved ARSAT price' }
];

for (const width of [390, 1440]) {
  for (const text of localizations) {
    test(`forms, anchors and interactive — project claims ${text.suffix || 'fr'} at ${width}`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      const { suffix } = text;
      await loadPage(page, '/cibles-2030' + suffix);
      const main = page.locator('main');
      await expect(main.locator('[data-count="12"]')).toContainText(text.station);
      await expect(main).toContainText(text.mobile);
      await expect(main).toContainText(text.supply);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

      await loadPage(page, '/projets' + suffix);
      await expect(main.getByRole('link', { name: 'Rig-Rig (Kanem)', exact: true }).first()).toHaveAttribute('href', '/petrochimie/rig-rig' + suffix);

      await loadPage(page, '/petrochimie/rig-rig' + suffix);
      await expect(main).toContainText(text.firstTrain);
      await expect(main).toContainText(text.extension);

      await loadPage(page, text.distribution);
      await expect(main).toContainText(text.approval);
      await expect(main).not.toContainText(text.oldApproval);

      await loadPage(page, '/aval/reseau' + suffix);
      await expect(main).toContainText(text.approval);
      await expect(main).not.toContainText(text.oldApproval);
    });
  }

  test(`forms, anchors and interactive — project claims ar at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await loadPage(page, '/ar-aval');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('main')).toContainText('١٢ محطة ثابتة');
    await expect(page.locator('main')).toContainText('الوحدات المتنقلة ضمن مسار منفصل');
    await expect(page.locator('main')).toContainText('تطبيق التعرفة خاضعًا للاعتماد');
  });
}
