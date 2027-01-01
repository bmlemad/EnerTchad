const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const translations = {
  fr: /première implantation (?:cible est )?envisagée/i,
  en: /first proposed site/i,
  ar: /أول موقع مقترح/
};

async function openPage(page, route) {
  const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok()).toBe(true);
  for (const label of [/Refuser la mesure d’audience|Refuse audience measurement/, /J’ai compris|Got it|I understand/]) {
    const button = page.getByRole('button', { name: label });
    if (await button.isVisible()) await button.click();
  }
}

for (const width of [390, 1440]) {
  test(`forms, anchors and interactive — Rig-Rig map markers at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const { route, kind, en } of [
      { route: '/tchad', kind: 'energy' },
      { route: '/tchad-en', kind: 'energy', en: true },
      { route: '/cibles-2030', kind: 'operations' },
      { route: '/cibles-2030-en', kind: 'operations', en: true },
      { route: '/atlas/carte', kind: 'cadastre' },
      { route: '/atlas/carte-en', kind: 'cadastre', en: true }
    ]) {
      await openPage(page, route);
      const map = page.locator(`[data-et-map="${kind}"]`);
      for (const detail of await page.locator(`details:has([data-et-map="${kind}"])`).all()) {
        if ((await detail.getAttribute('open')) === null) await detail.locator(':scope > summary').click();
      }
      await expect(map).toHaveAttribute('data-map-ready', 'true');
      const note = map.locator('[data-map-refinery]');
      await expect(note).toBeVisible();
      await expect(note).toContainText(translations[en ? 'en' : 'fr']);
      await expect(note.getByRole('link')).toHaveAttribute('href', en ? '/petrochimie/rig-rig-en' : '/petrochimie/rig-rig');
      const picker = map.locator('select');
      if (kind === 'cadastre') {
        await expect(picker.locator('option', { hasText: /Moussoro/i })).toHaveCount(1);
        await expect(note).toContainText(en ? /petroleum block/i : /bloc pétrolier/i);
      } else if (kind === 'energy' && width <= 760) {
        // 20 décembre 2026 : carte fixe sur téléphone (pas de liste de repères) ; le repère Rig-Rig reste dessiné.
        await expect(map.locator('.et-map-viewport svg text', { hasText: 'Rig-Rig' })).toHaveCount(1);
      } else {
        const option = picker.locator('option', { hasText: en ? /Rig-Rig.*First proposed/i : /Rig-Rig.*Premier site envisagé/i });
        await picker.selectOption(await option.getAttribute('value'));
        await expect(map.locator('.is-map-target')).toHaveText('Rig-Rig');
      }
      expect(await map.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(2);
    }
  });

  test(`forms, anchors and interactive — Rig-Rig editorial and archives at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang, routes] of Object.entries({
      fr: ['/tchad', '/impact', '/faq', '/groupe', '/nos-activites'],
      en: ['/tchad-en', '/impact-en', '/faq-en', '/groupe-en', '/nos-activites-en'],
      ar: ['/ar-poles', '/ar-societe', '/ar-investisseurs', '/ar-aval']
    })) {
      for (const route of routes) {
        await openPage(page, route);
        const main = page.locator('main').first();
        await expect(main, route).toContainText(translations[lang]);
        await expect(main, route).toContainText(lang === 'ar' ? 'ريغ ريغ' : 'Rig-Rig');
        if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      }
    }
    for (const suffix of ['', '-en']) {
      const confirmation = '/communique/cp-2026-020' + suffix;
      for (const route of ['/communique/cp-2026-014' + suffix, '/communiques' + suffix]) {
        await openPage(page, route);
        const notice = page.locator('[data-rig-rig-archive]');
        await expect(notice).toContainText(translations[suffix ? 'en' : 'fr']);
        await expect(notice.getByRole('link')).toHaveAttribute('href', confirmation);
      }
    }
    await openPage(page, '/ar-presse');
    await expect(page.locator('main a[href="/communique/cp-2026-014"]')).toContainText('استُبدل الموقع');
  });
}

for (const lang of ['fr', 'en']) {
  test(`forms, anchors and interactive — Rig-Rig archive in search (${lang})`, async ({ page }) => {
    const suffix = lang === 'en' ? '-en' : '';
    const archived = '/communique/cp-2026-014' + suffix;
    const label = lang === 'en' ? /Archive · Site superseded/ : /Archive · Implantation remplacée/;
    await openPage(page, '/recherche' + suffix + '?q=Moussoro');
    const result = page.locator(`main a[href="${archived}"]`);
    await expect(result).toContainText(label);
    const payload = await page.request.get(new URL(`/assets/chrome/ftx_${lang}.json`, base).href);
    expect(payload.ok()).toBe(true);
    const archive = (await payload.json()).find(entry => entry.u === archived);
    expect(archive.t).toMatch(label);
    expect(archive.b.split('|')).toContain('kanem');
  });
}
