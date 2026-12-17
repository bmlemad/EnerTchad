const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  for (const label of [/Refuser la mesure d’audience|Refuse audience measurement/, /J’ai compris|Got it|I understand/]) {
    const button = page.getByRole('button', { name: label });
    if (await button.isVisible()) await button.click();
  }
}

const versions = [
  { language: 'fr', home: '/', company: '/societe', investor: '/investisseurs', strategy: '/strategie', dashboard: '/cibles-2030', refinery: '/petrochimie/rig-rig',
    focus: /Les actifs industriels.*au Tchad/, surplus: /zéro exportation tant que le Tchad importe ses carburants/, price: /coût d’approvisionnement du produit/, proposed: /La première implantation envisagée se situe/ },
  { language: 'en', home: '/index-en', company: '/societe-en', investor: '/investisseurs-en', strategy: '/strategie-en', dashboard: '/cibles-2030-en', refinery: '/petrochimie/rig-rig-en',
    focus: /industrial assets.*located in Chad/, surplus: /zero exports while Chad imports fuel/, price: /product supply cost/, proposed: /The first proposed site lies/ },
  { language: 'ar', home: '/ar', company: '/ar-societe', investor: '/ar-investisseurs', strategy: '/ar-societe',
    focus: /المشاريع الصناعية في تشاد/, surplus: /بعدم التصدير ما دامت تشاد تستورد وقودها/ }
];

for (const width of [390, 1440]) {
  for (const version of versions) {
    test(`forms, anchors and interactive — Mono-pays ${version.language} at ${width}`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      const expectedLink = version.strategy + '#perimetre-monopays';
      await open(page, version.home);
      const home = page.locator('main #vision [data-et-monopays-summary] a');
      await expect(home).toBeVisible();
      await expect(home).toHaveAttribute('href', expectedLink);
      if (version.price) await expect(page.locator(`main #vision a[href="${version.strategy}#hypotheses-prix"]`)).toBeVisible();

      await home.click();
      await expect(page).toHaveURL(new RegExp(version.strategy + '#perimetre-monopays$'));
      const doctrine = page.locator('#perimetre-monopays');
      await expect(doctrine).toBeVisible();
      await expect(doctrine.locator('li')).toHaveCount(4);
      await expect(doctrine).toContainText(version.focus);
      await expect(doctrine).toContainText(version.surplus);
      await expect(page.locator('#conditions-surplus')).toBeVisible();
      if (version.price) await expect(page.locator('#hypotheses-prix')).toContainText(version.price);
      if (version.language === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

      await open(page, version.company);
      await expect(page.locator(`main a[href="${version.language === 'ar' ? '/strategie#perimetre-monopays' : expectedLink}"]`).first()).toBeAttached();
      await open(page, version.investor);
      await expect(page.locator('main [data-et-monopays-summary] a')).toHaveAttribute('href', expectedLink);

      if (version.dashboard) {
        await open(page, version.dashboard);
        const method = page.locator('#methode-contenu-local');
        await expect(method).toBeVisible();
        await expect(method).toContainText(version.language === 'fr' ? 'la valeur effectivement créée au Tchad' : 'value actually created in Chad');
        await open(page, version.refinery);
        await expect(page.locator('main')).toContainText(version.proposed);
      }
    });
  }
}
