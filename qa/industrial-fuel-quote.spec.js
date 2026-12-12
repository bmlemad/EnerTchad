const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const variants = [
  { lang: 'fr', home: '/', industry: '/boutique/clients#industriels', contact: '/contact', label: 'Demander un devis indicatif de carburant', profile: 'Approvisionnement / Contrat B2B' },
  { lang: 'en', home: '/index-en', industry: '/boutique/en/clients#industriels', contact: '/contact-en', label: 'Request an indicative fuel quote', profile: 'Supply / B2B contract' },
  { lang: 'ar', home: '/ar', industry: '/ar-aval#industriels', contact: '/ar-contact', label: 'اطلب عرض سعر استرشادي للوقود', profile: 'Supply' }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

function checkLink(href, path) {
  const url = new URL(href, base);
  expect(url.pathname).toBe(path);
  expect(url.hash).toBe('#ctForm');
  expect(Object.fromEntries(url.searchParams)).toEqual({ profil: 'b2b', secteur: 'industrie-chantiers' });
}

async function checkForm(page, variant) {
  checkLink(page.url(), variant.contact);
  await expect(page.locator('#ctType')).toHaveValue(variant.profile);
  await expect(page.locator('#ctType')).toBeInViewport();
  if (variant.lang === 'ar') {
    await expect(page.locator('#ct-industry-guidance')).toBeVisible();
    await expect(page.locator('#ct-industry-guidance')).toContainText('موقع التسليم');
  } else {
    await expect(page.locator('#et-enquiry-mode')).toHaveValue('supply');
    await expect(page.locator('[data-enquiry-kind="supply"]')).toBeVisible();
    await expect(page.locator('#et-enquiry-context')).toContainText(variant.lang === 'en' ? 'Industry & worksites' : 'Industrie & chantiers');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

for (const width of [390, 1440]) {
  for (const variant of variants) {
    test(`forms, anchors and interactive — industrial fuel quote ${variant.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      await page.setViewportSize({ width, height: 900 });
      const blocked = [];
      await page.route('**/*', route => {
        if (['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) return route.continue();
        blocked.push(route.request().method());
        return route.abort();
      });

      await open(page, variant.home);
      await page.locator(`.hm-maquette-routing a[href="${variant.industry}"]`).click();
      await expect(page).toHaveURL(new URL(variant.industry, base).href);
      await expect(page.locator('#industriels')).toBeInViewport();
      const action = page.locator('#industriels').getByRole('link', { name: variant.label });
      checkLink(await action.getAttribute('href'), variant.contact);
      await action.click();
      await checkForm(page, variant);

      const ar = variant.lang === 'ar';
      await page.locator('#ctMsg').fill('QA industries, local draft only');
      if (!ar) {
        await page.locator('[data-enquiry-kind="supply"] summary').click();
        await page.locator('#eq-product').fill('Diesel');
        await page.locator('#eq-volume').fill('2400 L/month');
        await page.locator('#eq-supply-location').fill('QA delivery location');
        const payload = await page.locator('#ctForm').evaluate(form => new FormData(form).get('requirements'));
        for (const value of ['Diesel', '2400 L/month', 'QA delivery location']) expect(payload).toContain(value);
      }
      const target = ar ? variants[1] : variants[2];
      const alternate = page.locator(ar ? 'header.arh .arh-tools a[href^="/contact-en?"]' : '#nav a.nx-langx[href^="/ar-contact?"]').first();
      await expect(alternate).toHaveAttribute('href', /secteur=industrie-chantiers/);
      checkLink(await alternate.getAttribute('href'), target.contact);
      if (ar) {
        await page.locator('#ctType').selectOption('Other');
        await expect(page.locator('#ct-industry-guidance')).toBeHidden();
        await expect(alternate).not.toHaveAttribute('href', /secteur=industrie-chantiers/);
        await page.locator('#ctType').selectOption(variant.profile);
      } else {
        await page.locator('#et-enquiry-mode').selectOption('fleet');
        await expect(alternate).toHaveAttribute('href', /besoin=flotte/);
        await expect(alternate).not.toHaveAttribute('href', /secteur=industrie-chantiers/);
        await page.locator('#et-enquiry-mode').selectOption('supply');
      }
      await expect(alternate).toHaveAttribute('href', /secteur=industrie-chantiers/);
      await open(page, await alternate.getAttribute('href'));
      await checkForm(page, target);
      await expect(page.locator('#ctMsg')).toHaveValue('');
      expect(blocked).toEqual([]);
    });
  }
}
