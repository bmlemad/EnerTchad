const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const sector = 'transport-flottes';
const locales = [
  { lang: 'fr', home: '/', fleet: '/boutique/clients#flottes', contact: '/contact', reason: 'Approvisionnement / Contrat B2B', quote: 'Demander un devis indicatif pour ma flotte' },
  { lang: 'en', home: '/index-en', fleet: '/boutique/en/clients#flottes', contact: '/contact-en', reason: 'Supply / B2B contract', quote: 'Request an indicative fleet quote' },
  { lang: 'ar', home: '/ar', fleet: '/ar-aval#flottes', contact: '/ar-contact', reason: 'Fleet management / quote request', quote: 'اطلب عرض سعر استرشادي لأسطولك' }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

function expectFleetURL(href, target) {
  const url = new URL(href, base);
  expect(url.pathname).toBe(target);
  expect(url.hash).toBe('#ctForm');
  expect(url.searchParams.get('profil')).toBe('b2b');
  expect(url.searchParams.get('besoin')).toBe('flotte');
  expect(url.searchParams.get('secteur')).toBe(sector);
  expect([...url.searchParams.keys()].sort()).toEqual(['besoin', 'profil', 'secteur']);
}

async function checkForm(page, locale) {
  expectFleetURL(page.url(), locale.contact);
  await expect(page.locator('#ctType')).toHaveValue(locale.reason);
  await expect(page.locator('#ctType')).toBeInViewport();
  if (locale.lang === 'ar') {
    await expect(page.locator('#ct-fleet-guidance')).toContainText('عدد المركبات');
    await expect(page.locator('#ct-fleet-guidance')).toBeVisible();
  } else {
    await expect(page.locator('#et-enquiry-mode')).toHaveValue('fleet');
    await expect(page.locator('[data-enquiry-kind="fleet"]')).toBeVisible();
    await expect(page.locator('[data-enquiry-kind="supply"]')).toBeHidden();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

for (const width of [390, 1440]) {
  for (const locale of locales) {
    test(`forms, anchors and interactive — fleet quote pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      page.setDefaultTimeout(9000);
      const blocked = [];
      await page.route('**/*', route => {
        if (['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) return route.continue();
        blocked.push(route.request().method());
        return route.abort();
      });
      await page.setViewportSize({ width, height: 900 });

      await open(page, locale.home);
      await page.locator(`.hm-maquette-routing a[href="${locale.fleet}"]`).click();
      await expect(page).toHaveURL(new URL(locale.fleet, base).href);
      await expect(page.locator('#flottes')).toBeInViewport();
      const quote = page.locator('#flottes').getByRole('link', { name: locale.quote });
      const href = await quote.getAttribute('href');
      expectFleetURL(href, locale.contact);
      await quote.click();
      await checkForm(page, locale);

      const ar = locale.lang === 'ar';
      await page.locator('#ctName').fill('Fleet QA');
      await page.locator('#ctMsg').fill(ar ? 'اختبار محلي: ١٢ مركبة، ١٢٠٠ لتر شهريًا.' : 'QA vehicle fleet enquiry, no submission.');
      if (!ar) {
        await page.locator('[data-enquiry-kind="fleet"] summary').click();
        await page.locator('#eq-vehicles').fill('12');
        await page.locator('#eq-fleet-location').fill('QA test area');
        await page.locator('#eq-fleet-volume').fill('1200');
        const requirements = await page.locator('#ctForm').evaluate(form => new FormData(form).get('requirements'));
        expect(requirements).toMatch(/(?:Consommation mensuelle|Monthly consumption) \(L\/(?:mois|month)\): 1200/);
      }
      await expect(page.locator('#ctMail')).toHaveAttribute('required', '');
      expect(await page.locator('#ctMsg').evaluate(field => field.checkValidity())).toBe(true);
      await expect(page.locator('#ctForm')).toHaveAttribute('data-et-delivery','disabled');
      await expect(page.locator('#ctSend')).toBeDisabled();

      const target = ar ? locales[1] : locales[2];
      const alternate = page.locator(ar ? 'header.arh .arh-tools a[href^="/contact-en?"]' : '#nav a.nx-langx[href^="/ar-contact?"]').first();
      expectFleetURL(await alternate.getAttribute('href'), target.contact);
      if (ar) {
        await page.locator('#ctType').selectOption('Other');
        await expect(page.locator('#ct-fleet-guidance')).toBeHidden();
        await expect(alternate).not.toHaveAttribute('href', /besoin=flotte/);
        await page.locator('#ctType').selectOption(locale.reason);
      } else {
        await page.locator('#et-enquiry-mode').selectOption('supply');
        await expect(alternate).not.toHaveAttribute('href', /besoin=flotte/);
        await page.locator('#et-enquiry-mode').selectOption('fleet');
      }
      const alternateHref = await alternate.getAttribute('href');
      expectFleetURL(alternateHref, target.contact);
      await open(page, alternateHref);
      await checkForm(page, target);
      await expect(page.locator('#ctMsg')).toHaveValue('');
      expect(blocked).toEqual([]);
    });
  }
}
