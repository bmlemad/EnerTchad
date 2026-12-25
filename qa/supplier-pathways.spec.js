const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok(), path).toBe(true);
  const consent = page.getByRole('button', { name: /^(Refuser|Refuse)(?: la mesure d’audience| audience measurement)?$/ });
  if (await consent.isVisible()) await consent.first().click();
}

for (const width of [390, 1440]) {
  for (const en of [false, true]) {
    test(`forms, anchors and interactive — supplier and industrial pathways ${en ? 'en' : 'fr'} at ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      await page.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue());
      await page.setViewportSize({ width, height: 900 });
      const suffix = en ? '-en' : '';
      const contacts = en
        ? ['Central purchasing membership', 'Purchasing enquiry']
        : ['Adhésion à la centrale d’achat', 'Demande au service achats'];
      await open(page, '/achats' + suffix);
      // 25 déc. 2026 : le sommaire de la page (replié sur téléphone, fixe sur ordinateur) reprend ce lien ; on suit le lien visible.
      await page.locator('main a[href="#referencement"]:visible').first().click();
      await expect(page.locator('#sfForm')).toBeVisible();
      await expect(page.locator('#sfForm [name="request_type"]')).toHaveValue(en ? 'Supplier listing' : 'Référencement fournisseur');
      const profiles = ['centrale-achat', 'achats'];
      const procurementLinks = [];
      for (const profile of profiles) {
        const link = page.locator(`main a[href="/contact${suffix}?profil=${profile}#ctForm"]`).first();
        await expect(link).toBeVisible();
        procurementLinks.push(await link.getAttribute('href'));
      }
      for (const [i, link] of procurementLinks.entries()) {
        await open(page, link);
        await expect(page.locator('#ctType')).toHaveValue(contacts[i]);
      }

      await open(page, '/services-tiers' + suffix);
      const cards = page.locator('main a[href*="profil=ep"][href*="service="]');
      const links = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
      expect(links).toHaveLength(4);
      for (const [i, service] of ['amont', 'depot', 'petrochimie', 'distribution'].entries()) {
        expect(new URL(links[i], base).searchParams.get('service')).toBe(service);
        await open(page, links[i]);
        await expect(page.locator('[data-enquiry-kind="engineering"]')).toBeVisible();
        await expect(page.locator('#eq-service')).toHaveValue(service);
        await expect(page.locator('#et-enquiry-summary')).toHaveValue(/Mission|Assignment/);
      }

      const alternateLink = page.locator('#nav a.nx-lang');
      await expect(alternateLink).toHaveAttribute('href', /service=distribution/);
      const alternate = await alternateLink.getAttribute('href');
      expect(new URL(alternate, base).searchParams.get('service')).toBe('distribution');
      await open(page, alternate);
      await expect(page.locator('#eq-service')).toHaveValue('distribution');

      await open(page, '/intermediaire/services' + suffix);
      const logistics = page.locator('main a.go[href*="activite=intermediaire"][href*="service="]');
      const logisticsLinks = await logistics.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
      expect(logisticsLinks.map(link => new URL(link, base).searchParams.get('service'))).toEqual(['transport', 'depot', 'metrologie']);
      await expect(logistics.nth(1)).toHaveText(en ? /Discuss a capacity requirement/ : /Étudier un besoin de capacité/);
      await logistics.nth(1).click();
      await expect(page.locator('#eq-service')).toHaveValue('depot');
      await expect(page.locator('#et-enquiry-context')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }

  test(`forms, anchors and interactive — Arabic supplier and partnership pathways at ${width}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue());
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/ar-intermediaire');
    const actions = page.locator('[data-et-ar-partner-actions] a');
    const links = await actions.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
    expect(links).toEqual(['/ar-contact?profil=partenariat#ctForm', '/ar-contact?profil=fournisseur#ctForm']);
    await actions.first().click();
    await expect(page.locator('#ctType')).toHaveValue('Partnership');
    await open(page, links[1]);
    await expect(page.locator('#ctType')).toHaveValue('Supplier');
    await expect(page.locator('#ct-supplier-next')).toBeVisible();
    for (const [profile, expected] of [['centrale-achat', 'Central purchasing membership'], ['achats', 'Purchasing enquiry']]) {
      await open(page, `/ar-contact?profil=${profile}#ctForm`);
      await expect(page.locator('#ctType')).toHaveValue(expected);
      const french = page.locator('main a[href^="/contact?"]').filter({ hasText: 'صفحة الاتصال بالفرنسية' }).first();
      await expect(french).toHaveAttribute('href', new RegExp('profil=' + profile));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
