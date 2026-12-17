const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com';
const copies = [
  ['fr', '/', '/projets', '/petrochimie/rig-rig', 'Projets et implantations', 'Fiche de référence Rig-Rig', '2 000'],
  ['en', '/index-en', '/projets-en', '/petrochimie/rig-rig-en', 'Projects and locations', 'Rig-Rig project factsheet', '2,000'],
  ['ar', '/ar', '/ar-projets', '/ar-rig-rig', 'المشاريع والمواقع', 'اطّلع على ملخّص المشروع بالعربية', '٢٬٠٠٠']
];
for (const width of [390, 1440]) {
  for (const [lang, home, projects, rig, label, linkLabel, capacity] of copies) {
    test(`forms, anchors and interactive — project architecture ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(new URL(home, base).href, { waitUntil: 'domcontentloaded' });
      const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
      if (await consent.isVisible()) await consent.first().click();
      const menu = page.locator(lang === 'ar' ? '.arh-nav' : '#navLinks');
      if (width === 390) await page.locator(lang === 'ar' ? '#arh-tog' : '#navTog').click();
      const entry = menu.locator(lang === 'ar' ? `:scope > a[href="${projects}"]` : `:scope > .nav-item > a[href="${projects}"]`);
      await expect(entry).toHaveText(label);
      await expect(entry).toBeVisible();
      const bounds = await entry.boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 2);
      await entry.click();
      await expect(page).toHaveURL(new URL(projects, base).href);
      await expect(entry).toHaveAttribute('aria-current', 'page');
      const factsheet = page.locator('#implantations').getByRole('link', { name: linkLabel });
      await factsheet.click();
      await expect(page).toHaveURL(new URL(rig, base).href);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(entry).toHaveAttribute('aria-current', 'true');
      const card = page.locator('#fiche-reference');
      await expect(card).toContainText(capacity);
      await expect(page.locator('main a[href*="cp-2026-020"]').first()).toBeVisible();
      for (const [otherLang, , , otherRig] of copies) {
        await expect(page.locator(`head link[rel="alternate"][hreflang="${otherLang}"]`)).toHaveAttribute('href', 'https://enertchad.com' + otherRig);
      }
      if (lang !== 'ar') {
        await expect(page.locator('#nav .nx-langx')).toHaveAttribute('href', '/ar-rig-rig');
        await expect(page.locator('main iframe[src*="maquette-rig-rig"]')).toHaveCount(1);
      } else {
        await expect(page.locator('.arh-lang a[lang="en"]')).toHaveAttribute('href', '/petrochimie/rig-rig-en');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
    });
  }
}
