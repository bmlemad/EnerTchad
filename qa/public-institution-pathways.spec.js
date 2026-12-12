const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const locales = [
  { lang: 'fr', home: '/', client: '/boutique/clients', contact: '/contact', press: '/presse', reason: 'Marchés publics / Institutions (B2G)', guidance: /canal indiqué dans l’avis/ },
  { lang: 'en', home: '/index-en', client: '/boutique/en/clients', contact: '/contact-en', press: '/presse-en', reason: 'Public contracts / Institutions (B2G)', guidance: /channel specified in the notice/ },
  { lang: 'ar', home: '/ar', contact: '/ar-contact', press: '/ar-presse', reason: 'Public contracts / Institutions (B2G)', guidance: /القناة المحدّدة في الإعلان/ }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

async function checkContact(page, locale) {
  await expect(page).toHaveURL(new URL(locale.contact + '?profil=b2g#ctForm', base).href);
  await expect(page.locator('#ctType')).toHaveValue(locale.reason);
  await expect(page.locator('#ct-public-guidance')).toHaveText(locale.guidance);
  await expect(page.locator('#ctType')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

for (const width of [390, 1440]) {
  for (const locale of locales) {
    test(`forms, anchors and interactive — public institution pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      page.setDefaultTimeout(9000);
      await page.route('**/*', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort());
      await page.setViewportSize({ width, height: 900 });
      await open(page, locale.home);
      const routes = page.locator('#contact-accueil .hm-maquette-routing');
      await expect(routes.locator(`a[href="${locale.press}"]`)).toBeVisible();
      const entry = locale.client ? locale.client + '#collectivites' : '/ar-contact#institutions';
      await routes.locator(`a[href="${entry}"]`).click();
      await expect(page).toHaveURL(new URL(entry, base).href);

      if (locale.client) {
        const institutions = page.locator('#collectivites');
        await expect(institutions.locator('a[href*="profil=b2g"]')).toBeVisible();
        await institutions.locator('a[href="#b2g"]').click();
        await expect(page).toHaveURL(new URL(locale.client + '#b2g', base).href);
        await page.locator('#b2g a[href*="profil=b2g"]').click();
      } else {
        await expect(page.locator('#institutions')).toBeInViewport();
        await expect(page.locator('#institutions a[href="/boutique/clients#b2g"]')).toBeVisible();
        await expect(page.locator('#institutions a[href="/boutique/en/clients#b2g"]')).toBeVisible();
        await page.locator('#institutions a[href*="profil=b2g"]').click();
      }
      await checkContact(page, locale);

      const target = locale.lang === 'ar' ? locales[1] : locales[2];
      const switcher = page.locator(locale.lang === 'ar' ? 'header.arh .arh-tools a[href^="/contact-en?"]' :
        '#nav a.nx-langx[href^="/ar-contact?"]').first();
      await expect(switcher).toHaveAttribute('href', /profil=b2g#ctForm$/);
      await open(page, await switcher.getAttribute('href'));
      await checkContact(page, target);

      if (locale.lang === 'ar') {
        await open(page, '/ar-aval');
        await page.locator('#top-pole a[href="/ar-contact#institutions"]').click();
        await expect(page.locator('#institutions')).toBeInViewport();
      } else {
        await open(page, locale.client + '#collectivites');
        await page.locator('#collectivites a[href*="profil=b2g"]').click();
        await checkContact(page, locale);
      }
    });
  }
}
