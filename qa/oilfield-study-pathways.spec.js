const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const actor = 'operateurs-petroliers';
const locales = [
  { lang: 'fr', home: '/', operator: '/boutique/clients#operateurs', contact: '/contact', reason: 'Ingénierie / services techniques — étude / projet', action: 'Demander une étude technique' },
  { lang: 'en', home: '/index-en', operator: '/boutique/en/clients#operateurs', contact: '/contact-en', reason: 'Engineering / technical services — study / project', action: 'Request a technical study' },
  { lang: 'ar', home: '/ar', operator: '/ar-amont#operateurs', contact: '/ar-contact', reason: 'Engineering / technical services — study / project', action: 'اطلب دراسة فنية' }
];

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse|رفض)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

function expectStudyURL(href, target, area) {
  const url = new URL(href, base);
  expect(url.pathname).toBe(target);
  expect(url.hash).toBe('#ctForm');
  expect(url.searchParams.get('profil')).toBe('ep');
  expect(url.searchParams.get('secteur')).toBe(actor);
  expect(url.searchParams.get('service')).toBe(area);
  expect([...url.searchParams.keys()].sort()).toEqual(['profil', 'secteur', 'service']);
}

async function checkForm(page, locale, area) {
  expectStudyURL(page.url(), locale.contact, area);
  await expect(page.locator('#ctType')).toHaveValue(locale.reason);
  await expect(page.locator('#ctType')).toBeInViewport();
  if (locale.lang === 'ar') {
    await expect(page.locator('#ct-study-fields')).toBeVisible();
    await expect(page.locator('#ct-study-guide')).toContainText('مرحلة العمل');
    await expect(page.locator('#ct-study-service option:checked')).toHaveAttribute('data-service', area);
  } else {
    await expect(page.locator('[data-enquiry-kind="engineering"]')).toBeVisible();
    await expect(page.locator('#et-enquiry-context')).toContainText(locale.lang === 'en' ? 'Oilfield operators' : 'Opérateurs pétroliers');
    await expect(page.locator('#eq-service')).toHaveValue(area);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

for (const width of [390, 1440]) {
  for (const locale of locales) {
    test(`forms, anchors and interactive — oilfield study pathways ${locale.lang} at ${width}`, async ({ page }) => {
      test.setTimeout(80000);
      page.setDefaultTimeout(10000);
      const blocked = [];
      await page.route('**/*', route => {
        if (['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) return route.continue();
        blocked.push(route.request().method());
        return route.abort();
      });
      await page.setViewportSize({ width, height: 900 });
      await open(page, locale.home);
      await page.locator(`.hm-maquette-routing a[href="${locale.operator}"]`).click();
      await expect(page).toHaveURL(new URL(locale.operator, base).href);
      await expect(page.locator('#operateurs')).toBeInViewport();
      const entry = page.locator('#operateurs').getByRole('link', { name: locale.action });
      expectStudyURL(await entry.getAttribute('href'), locale.contact, 'faisabilite');
      await entry.click();
      await checkForm(page, locale, 'faisabilite');

      const ar = locale.lang === 'ar';
      await page.locator('#ctMsg').fill(ar ? 'اختبار محلي لمسار الدراسة الفنية.' : 'Local QA technical study request, no submission.');
      if (ar) {
        const select = page.locator('#ct-study-service');
        await select.selectOption(await select.locator('option[data-service="amont"]').getAttribute('value'));
        const payload = await page.locator('#ctForm').evaluate(form => new FormData(form).get('requirements'));
        expect(payload).toBe('الاستكشاف والإنتاج');
      } else {
        await page.locator('[data-enquiry-kind="engineering"] summary').click();
        await page.locator('#eq-service').selectOption('amont');
        await page.locator('#eq-installation').fill('QA non-personal facility description');
        const payload = await page.locator('#ctForm').evaluate(form => new FormData(form).get('requirements'));
        expect(payload).toContain('Exploration & production');
        expect(payload).toContain('QA non-personal facility description');
      }
      await expect(page.locator('#ctMail')).toHaveAttribute('required', '');
      await expect(page.locator('#ctForm')).toHaveAttribute('data-et-delivery','disabled');
      await expect(page.locator('#ctSend')).toBeDisabled();

      const target = ar ? locales[1] : locales[2];
      const alternate = page.locator(ar ? 'header.arh .arh-tools a[href^="/contact-en?"]' : '#nav a.nx-langx[href^="/ar-contact?"]').first();
      await expect(alternate).toHaveAttribute('href', /service=amont/);
      expectStudyURL(await alternate.getAttribute('href'), target.contact, 'amont');
      if (ar) {
        await page.locator('#ctType').selectOption('Other');
        await expect(page.locator('#ct-study-fields')).toBeHidden();
        await expect(page.locator('#ct-study-service')).toBeDisabled();
        await expect(alternate).not.toHaveAttribute('href', /service=amont/);
        expect(await page.locator('#ctForm').evaluate(form => new FormData(form).has('requirements'))).toBe(false);
        await page.locator('#ctType').selectOption(locale.reason);
      }
      await open(page, await alternate.getAttribute('href'));
      await checkForm(page, target, 'amont');
      await expect(page.locator('#ctMsg')).not.toHaveValue(/Local QA|اختبار محلي|QA non-personal facility/);
      if (target.lang === 'ar') {
        await expect(page.locator('#ctMsg')).toHaveValue('');
        await page.locator('#ctForm').evaluate(form => form.reset());
        await expect(page.locator('#ct-study-fields')).toBeHidden();
        await expect(page.locator('#ct-study-service')).toBeDisabled();
      }
      expect(blocked).toEqual([]);
    });
  }
}
