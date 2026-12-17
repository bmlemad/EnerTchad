const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com';
const variants = {
  fr: {
    routes: ['/achats', '/projets', '/cibles-2030', '/petrochimie/rig-rig'],
    procurement: '#operateurs', stock: /stock tampon au Tchad est envisagé/i,
    status: /à l’étude/i, stage: /scénario indicatif/i, output: /2 000/,
    mapLink: '/petrochimie/rig-rig#fiche-reference'
  },
  en: {
    routes: ['/achats-en', '/projets-en', '/cibles-2030-en', '/petrochimie/rig-rig-en'],
    procurement: '#operateurs', stock: /considering a buffer stock/i,
    status: /under study/i, stage: /indicative scenario/i, output: /2,000/,
    mapLink: '/petrochimie/rig-rig-en#fiche-reference'
  },
  ar: {
    routes: ['/ar-contact', '/ar-projets', '/ar-projets', '/ar-rig-rig'],
    procurement: '#achats', stock: /تدرس إينيرتشاد إنشاء مخزون احتياطي/,
    status: /قيد الدراسة/, stage: /سيناريو استرشادي/, output: /٢٬٠٠٠/,
    mapLink: '/ar-rig-rig#fiche-reference'
  }
};

for (const [lang, copy] of Object.entries(variants)) {
  for (const width of [390, 1440]) {
    test(`forms, anchors and interactive — project status ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const [procurement, portfolio, map, factsheet] = copy.routes;
      async function visit(path) {
        const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
        if (response) expect(response.ok()).toBeTruthy();
        await expect(page).toHaveURL(new URL(path, base).href);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      }
      async function fits(block) {
        await expect(block).toBeVisible();
        const bounds = await block.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(-1);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 2);
      }
      await visit(procurement + copy.procurement);
      const purchasing = page.locator(copy.procurement);
      await expect(purchasing).toContainText(copy.stock);
      await fits(purchasing);

      await visit(portfolio);
      if (lang === 'ar') {
        await expect(page.locator('#implantations')).toContainText(copy.status);
      } else {
        const card = page.locator('#avancement article').filter({ hasText: copy.status });
        await expect(card).toHaveCount(1);
        await expect(card.locator('a[href*="cp-2026-020"]')).toHaveText('CP-2026-020');
        const row = page.locator('#avancement tr').filter({ hasText: copy.status });
        await expect(row.locator('a[href*="cp-2026-020"]')).toHaveText('CP-2026-020');
      }
      await visit(map + '#carte-operations');
      const mapSection = page.locator('#carte-operations');
      const graphic = mapSection.locator(lang === 'ar' ? '[data-ar-operations-map] svg' : '.et-map-viewport svg');
      await fits(graphic);
      if (lang === 'ar') await expect(graphic.locator('text').filter({ hasText: 'ريغ ريغ' })).toHaveCount(1);
      await expect(mapSection).toContainText(copy.status);
      await expect(mapSection).toContainText(copy.output);
      const rigLink = mapSection.locator(`a[href="${copy.mapLink}"]`);
      await fits(rigLink);
      const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
      if (await consent.first().isVisible()) await consent.first().click();
      await rigLink.click();
      await expect(page).toHaveURL(new URL(factsheet + '#fiche-reference', base).href);
      await expect(page.locator('#fiche-reference')).toContainText(copy.status);
      await expect(page.locator('#etapes')).toContainText(copy.stage);
      await expect(page.locator('#etapes')).toContainText(copy.output);
      await fits(page.locator('#etapes'));
    });
  }
}
