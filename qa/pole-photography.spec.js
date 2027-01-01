const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';
const poles = ['produire', 'transporter', 'raffiner', 'distribuer', 'developper'];
const pages = [
  ['/', ['/amont/', '/aval/depots', '/petrochimie/raffinage', '/aval/', '/stim/ingenierie'], /Illustration de synthèse/, /Aucune installation réelle/],
  ['/index-en', ['/amont-en', '/aval/depots-en', '/petrochimie/raffinage-en', '/aval-en', '/stim/ingenierie-en'], /Conceptual illustration/, /No actual EnerTchad facility/],
  ['/ar', ['/ar-amont', '/ar-intermediaire', null, '/ar-aval', null], /صورة توضيحية/, /لا تمثّل أي منشأة فعلية/]
];

async function openPage(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  expect(response.ok()).toBe(true);
  for (const label of [/Refuser la mesure d’audience|Refuse audience measurement/, /J’ai compris|Got it|I understand/]) {
    const button = page.getByRole('button', { name: label });
    if (await button.isVisible()) await button.click();
  }
}

async function verifyImage(image, pole, altPattern) {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('alt', altPattern);
  await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  expect(await image.evaluate(el => el.currentSrc)).toMatch(new RegExp(pole + '-(640|1400)\\.avif$'));
}

for (const width of [390, 1440]) {
  for (const [home, routes, alt, notice] of pages) {
    test(`mobile navigation — five-pole photographs ${home} at ${width}px`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await openPage(page, home);
      const cards = page.locator('[data-pole-card]');
      // 1er janvier 2027 : trois segments + STIM SA sur l'accueil FR et EN ; l'arabe garde cinq cartes.
      const cardPoles = home === '/ar' ? poles : poles.filter(p => p !== 'transporter');
      await expect(cards).toHaveCount(cardPoles.length);
      for (const [i, pole] of cardPoles.entries()) {
        const card = cards.nth(i);
        await expect(card).toHaveAttribute('data-pole-card', pole);
        const image = card.locator('img');
        await verifyImage(image, pole, alt);
        const frame = await image.boundingBox();
        expect(frame.width / frame.height).toBeCloseTo(16 / 10, 1);
      }
      await expect(page.locator('#chaine [data-pole-disclosure]')).toContainText(notice);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

      for (const [i, path] of routes.entries()) {
        if (!path) continue;
        await openPage(page, path);
        const header = page.locator('#top-pole');
        await expect(header.locator('h1')).toBeVisible();
        await verifyImage(header.locator('picture img').first(), poles[i], alt);
        const area = await header.locator('picture img').first().boundingBox();
        if (width < 600) expect(area.width / area.height).toBeCloseTo(16 / 9, 1);
        await expect(page.locator('[data-pole-disclosure]')).toContainText(notice);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      }
    });
  }
}
