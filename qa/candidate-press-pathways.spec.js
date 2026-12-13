const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const locales = [
  { lang: 'fr', home: '/', careers: '/carrieres', press: '/presse', releases: '/communiques', contact: '/contact', candidate: 'Candidature / Talents', media: 'Presse', feed: '/feed.xml' },
  { lang: 'en', home: '/index-en', careers: '/carrieres-en', press: '/presse-en', releases: '/communiques-en', contact: '/contact-en', candidate: 'Application / Talent', media: 'Press', feed: '/feed-en.xml' },
  { lang: 'ar', home: '/ar', careers: '/ar-contact#candidature', press: '/ar-presse', contact: '/ar-contact', candidate: 'Application / Talent', media: 'Press', feed: '/feed.xml' }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

async function homeLink(page, locale, width, path) {
  await open(page, locale.home);
  if (locale.lang === 'ar') {
    if (width < 768) await page.locator('#arh-tog').click();
    // 13 décembre 2026 : Presse, Fournisseurs et Investisseurs sont sortis du menu « Le Groupe » pour la bande d'outils de l'en-tête arabe.
    if (await page.locator(`#arh-mega-group a[href="${path}"]`).count()) {
      await page.locator('#arh-mega-group > summary').click();
      await page.locator(`#arh-mega-group a[href="${path}"]`).click();
    } else {
      await page.locator(`header.arh a[href="${path}"]`).first().click();
    }
  } else {
    if (width < 768) await page.locator('footer [data-et-footer-access] .pft-acc-btn').click();
    await page.locator(`footer a[href="${path}"]`).first().click();
  }
  await expect(page).toHaveURL(new URL(path, base).href);
}

async function checkEnquiry(page, contact, profile, value) {
  await expect(page).toHaveURL(new URL(`${contact}?profil=${profile}#ctForm`, base).href);
  await expect(page.locator('#ctType')).toHaveValue(value);
  await expect(page.locator('#ctForm')).toBeVisible();
  await expect(page.locator('#ctType')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

async function switchContact(page, source, target, profile, value) {
  const container = source === 'ar' ? 'header.arh .arh-tools' : '#nav';
  const switcher = page.locator(`${container} a[href^="${target}?"]`).first();
  await expect(switcher).toHaveAttribute('href', new RegExp('profil=' + profile + '#ctForm$'));
  await open(page, await switcher.getAttribute('href'));
  await checkEnquiry(page, target, profile, value);
}

test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(9000);
  await page.route('**/*', route => ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.continue() : route.abort());
});

for (const width of [390, 1440]) {
  for (const locale of locales) {
    test(`forms, anchors and interactive — candidate pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(75000);
      await page.setViewportSize({ width, height: 900 });
      await homeLink(page, locale, width, locale.careers);
      const arabic = locale.lang === 'ar';
      if (arabic) {
        await expect(page.locator('#candidature')).toBeInViewport();
        await expect(page.locator('#candidature a[href="/carrieres"]')).toBeVisible();
        await expect(page.locator('#candidature a[href="/carrieres-en"]')).toBeVisible();
        await page.locator('#candidature a[href*="profil=talents"]').click();
      } else {
        await expect(page.locator('main a[href^="mailto:"][href*="subject"]').first()).toBeAttached();
        await expect(page.locator('#et-careers-ar-contact')).toHaveAttribute('href', '/ar-contact#candidature');
        await page.locator('#et-careers-web-contact').click();
      }
      await checkEnquiry(page, locale.contact, 'talents', locale.candidate);
      if (arabic) {
        await switchContact(page, 'ar', '/contact', 'talents', locales[0].candidate);
      } else {
        await switchContact(page, locale.lang, '/ar-contact', 'talents', locales[2].candidate);
      }
    });

    test(`forms, anchors and interactive — press pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      await page.setViewportSize({ width, height: 900 });
      await homeLink(page, locale, width, locale.press);
      await expect(page.locator('main a[href="/kit-presse-enertchad.zip"]').first()).toBeVisible();
      await expect(page.locator(`main a[href="${locale.feed}"]`).first()).toBeVisible();
      if (locale.lang === 'ar') {
        await expect(page.locator('header.arh a[lang="ar"][aria-current="page"]')).toHaveAttribute('href', '/ar-presse');
      }
      if (locale.releases) {
        const pressForm = page.locator('main a[href*="profil=presse"]').first();
        await pressForm.click();
        await checkEnquiry(page, locale.contact, 'presse', locale.media);
        await open(page, locale.releases);
      }
      await page.locator('main a[href*="profil=presse"]').first().click();
      await checkEnquiry(page, locale.contact, 'presse', locale.media);
      if (locale.lang === 'ar') {
        await switchContact(page, 'ar', '/contact-en', 'presse', locales[1].media);
        await open(page, '/ar-societe');
        await page.locator('main a[href*="profil=presse"]').click();
        await checkEnquiry(page, '/ar-contact', 'presse', 'Press');
      } else {
        await switchContact(page, locale.lang, '/ar-contact', 'presse', locales[2].media);
      }
    });
  }
}
