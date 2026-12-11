const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
const open = (page, path) => page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });

for (const width of [390, 1440]) {
  test(`forms, anchors and interactive — five French business areas and Rig-Rig at ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/tchad');
    await page.evaluate(() => document.querySelector('#et-consent')?.remove());
    const chain = page.locator('#chaine-integree');
    await expect(chain.locator('.pp-grid')).toHaveCSS('display', 'grid');
    const cards = chain.locator('article');
    await expect(cards).toHaveCount(5);
    await expect(cards.locator('.pp-k')).toHaveText([
      '01 · Produire', '02 · Transporter', '03 · Raffiner, transformer', '04 · Distribuer, vendre', '05 · Développer'
    ]);
    await expect(cards.last().getByRole('link', { name: 'Ingénierie & Services' })).toHaveAttribute('href', '/ingenierie-services');
    await expect(chain.getByRole('link', { name: 'Rig-Rig' })).toHaveAttribute('href', '/aval/rig-rig');
    await expect(page.locator('#carte figure')).toContainText('Sédigui');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

    const alias = await request.get(new URL('/impact', base).href, { maxRedirects: 0 });
    expect(alias.status()).toBe(308);
    expect(new URL(alias.headers().location, base).pathname).toBe('/communautes');
    await open(page, '/communautes');
    await expect(page.locator('#contenu-local')).toContainText('80 % de personnel tchadien');
    await expect(page.locator('#industrialisation')).toContainText('Rig-Rig');
    await expect(page.locator('#securite-energetique')).toContainText('12 stations fixes');
    await expect(page.locator('#preuves')).toContainText('OGMP 2.0');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

    await open(page, '/faq');
    const faq = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts =>
      scripts.flatMap(script => JSON.parse(script.textContent)).find(data => data['@type'] === 'FAQPage')
    );
    for (const number of [1, 6, 10, 14, 16]) {
      const question = page.locator(`#q${String(number).padStart(2, '0')}`);
      const label = (await question.locator('summary').textContent()).replace(/^\d+\s*/, '');
      expect(faq.mainEntity[number - 1].name.replace(/\s+/g, ' ')).toBe(label.replace(/\s+/g, ' '));
    }
    const refinery = page.locator('#q14');
    await refinery.locator('summary').click();
    await expect(refinery.getByRole('link', { name: 'Rig-Rig' })).toBeVisible();
    await expect(refinery).toContainText('2 000 b/j');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
  });
}
