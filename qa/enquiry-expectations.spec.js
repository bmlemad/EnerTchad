const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

async function open(page, route) {
  const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), route).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

const pages = [
  { lang: 'fr', client: '/boutique/clients', distribution: '/aval/distribution', investor: '/investisseurs',
    contact: '/contact', supply: 'Approvisionnement / Contrat B2B', investment: 'Investissement',
    qualifier: /chiffrage indicatif peut être communiqué/, notice: /ce formulaire ouvre un premier échange/i },
  { lang: 'en', client: '/boutique/en/clients', distribution: '/aval/distribution-en', investor: '/investisseurs-en',
    contact: '/contact-en', supply: 'Supply / B2B contract', investment: 'Investment',
    qualifier: /indicative quote may be provided/i, notice: /this form starts a conversation/i },
  { lang: 'ar', client: '/ar-aval', investor: '/ar-investisseurs', contact: '/ar-contact',
    supply: 'Supply', investment: 'Investment', notice: /تتيح هذه الاستمارة بدء التواصل/ }
];

for (const width of [390, 1440]) {
  for (const pageInfo of pages) {
    test(`forms, anchors and interactive — early enquiries ${pageInfo.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(90000);
      await page.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue());
      await page.setViewportSize({ width, height: 900 });
      const { client, contact, distribution, investor, lang, notice, qualifier } = pageInfo;

      await open(page, client);
      if (lang === 'ar') {
        const action = page.locator('#top-pole [data-et-ar-supply]');
        await expect(action).toHaveAttribute('href', '/ar-contact?profil=b2b#ctForm');
        await action.click();
      } else {
        await expect(page.locator('main')).toContainText(qualifier);
        const action = page.locator('#besoin-client .ec-contact[href*="secteur=industrie-chantiers"]').first();
        await action.click();
        await expect(page.locator('#et-enquiry-context')).toBeVisible();
      }
      await expect(page).toHaveURL(new RegExp(contact + '\\?'));
      await expect(page.locator('#ctType')).toHaveValue(pageInfo.supply);
      await expect(page.locator('#ct-intake-status')).toBeVisible();
      await expect(page.locator('#ct-intake-status')).toContainText(notice);
      await expect(page.locator('#ctForm')).toHaveAttribute('aria-describedby', /ct-intake-status/);

      if (distribution) {
        await open(page, distribution);
        await expect(page.locator('main')).toContainText(qualifier);
      }

      await open(page, investor);
      const investorContact = page.locator(`main a[href="${contact}?profil=invest#ctForm"]`).first();
      await investorContact.click();
      await expect(page.locator('#ctType')).toHaveValue(pageInfo.investment);
      await expect(page.locator('#ct-intake-status')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }
}
