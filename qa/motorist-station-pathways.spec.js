const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const locales = [
  { lang: 'fr', home: '/', stations: '/aval/reseau', contact: '/contact', reason: 'Client particulier / stations', status: /n’exploite actuellement aucune station-service/ },
  { lang: 'en', home: '/index-en', stations: '/aval/reseau-en', contact: '/contact-en', reason: 'Individual customer / stations', status: /currently operates no service stations/ },
  { lang: 'ar', home: '/ar', stations: '/ar-aval#stations', contact: '/ar-contact', reason: 'Individual customer / stations', status: /لا تشغّل إينيرتشاد حاليًا أي محطة وقود/ }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

async function checkContact(page, locale) {
  await expect(page).toHaveURL(new URL(locale.contact + '?profil=particulier#ctForm', base).href);
  await expect(page.locator('#ctType')).toHaveValue(locale.reason);
  await expect(page.locator('#ctType')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

for (const width of [390, 1440]) {
  for (const locale of locales) {
    test(`forms, anchors and interactive — motorist station pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      page.setDefaultTimeout(9000);
      await page.route('**/*', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort());
      await page.setViewportSize({ width, height: 900 });

      await open(page, locale.home);
      const entry = page.locator(`.hm-maquette-routing a[href="${locale.stations}"]`);
      await entry.click();
      await expect(page).toHaveURL(new URL(locale.stations, base).href);
      await expect(page.locator('#station-status')).toBeInViewport({ ratio: 0.6 });
      await expect(page.locator('#station-status')).toHaveText(locale.status);
      const arabic = locale.lang === 'ar';
      if (arabic) {
        await expect(page.locator('#stations')).toBeInViewport();
        await expect(page.locator('#stations a[href="/aval/reseau#reseau-carte"]')).toHaveAttribute('hreflang', 'fr');
        await expect(page.locator('#stations a[href="/aval/reseau-en#reseau-carte"]')).toHaveAttribute('hreflang', 'en');
      } else {
        await expect(page.locator('#nav a.nx-langx')).toHaveAttribute('href', '/ar-aval#stations');
        await expect(page.locator('#top-pole a[href*="profil=partenariat"]')).toBeVisible();
        await expect(page.locator('#top-pole a[href*="profil=particulier"]')).toBeVisible();
        await page.locator('#top-pole a[href="#reseau-carte"]').click();
        await expect(page.locator('#reseau-carte')).toBeInViewport();
        await expect(page).toHaveURL(new URL(locale.stations + '#reseau-carte', base).href);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
      const action = page.locator(`${arabic ? '#stations' : '#reseau-carte'} a[href*="profil=particulier"]`);
      await action.click();
      await checkContact(page, locale);

      const target = arabic ? locales[1] : locales[2];
      const switcher = page.locator(arabic ? 'header.arh .arh-tools a[href^="/contact-en?"]' : '#nav a.nx-langx[href^="/ar-contact?"]').first();
      await expect(switcher).toHaveAttribute('href', /profil=particulier#ctForm$/);
      await open(page, await switcher.getAttribute('href'));
      await checkContact(page, target);
      if (!arabic) {
        const path = locale.lang === 'en' ? '/boutique/en/clients#particuliers' : '/boutique/clients#particuliers';
        await open(page, path);
        await expect(page.locator(`#particuliers a[href="${locale.stations}#reseau-carte"]`)).toBeVisible();
        await page.locator('#particuliers a[href*="profil=particulier"]').click();
        await checkContact(page, locale);
      }
    });
  }
}
