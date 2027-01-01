const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
const open = (page, path) => page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });

for (const width of [390, 1440]) {
  test(`forms, anchors and interactive — four French business areas and Rig-Rig at ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/tchad');
    await page.evaluate(() => document.querySelector('#et-consent')?.remove());
    const chain = page.locator('#chaine-integree');
    await expect(chain.locator('.pp-grid')).toHaveCSS('display', 'grid');
    const cards = chain.locator('article');
    await expect(cards).toHaveCount(4); // 1er janv. 2027 : trois segments + Ingénierie & Services
    await expect(cards.locator('.pp-k')).toHaveText([
      '01 · Produire', '02 · Raffiner, transformer', '03 · Distribuer, vendre', 'Au service des trois'
    ]);
    await expect(cards.last().getByRole('link', { name: 'Ingénierie & Services' })).toHaveAttribute('href', '/stim/ingenierie');
    await expect(chain.getByRole('link', { name: 'Rig-Rig' })).toHaveAttribute('href', '/petrochimie/rig-rig');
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

for (const width of [390, 1440]) {
  test(`forms, anchors and interactive — English programme alignment at ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/tchad-en');
    const chain = page.locator('#chaine-integree');
    await expect(chain.locator('.pp-k')).toHaveText([
      '01 · Produce', '02 · Refine, transform', '03 · Distribute, sell', 'Serving all three'
    ]);
    await expect(chain.locator('.pp-grid')).toHaveCSS('display', 'grid');
    await expect(chain.getByRole('link', { name: 'Rig-Rig' })).toHaveAttribute('href', '/petrochimie/rig-rig-en');
    await expect(chain).toContainText('2,000 barrels per day per train');
    await expect(page.locator('#carte figure')).toContainText('Sédigui');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

    const alias = await request.get(new URL('/impact-en', base).href, { maxRedirects: 0 });
    expect(alias.status()).toBe(308);
    expect(new URL(alias.headers().location, base).pathname).toBe('/communautes-en');
    await open(page, '/communautes-en');
    await expect(page.locator('#contenu-local')).toContainText('80% Chadian personnel');
    await expect(page.locator('#industrialisation')).toContainText('first proposed site');
    await expect(page.locator('#securite-energetique')).toContainText('12 fixed stations');
    await expect(page.locator('#preuves')).toContainText('OGMP 2.0');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

    await open(page, '/faq-en');
    await page.evaluate(() => document.querySelector('#et-consent')?.remove());
    const faq = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts =>
      scripts.flatMap(script => JSON.parse(script.textContent)).find(data => data['@type'] === 'FAQPage')
    );
    for (const number of [1, 6, 10, 14, 16]) {
      const question = page.locator(`#q${String(number).padStart(2, '0')}`);
      const label = (await question.locator('summary').textContent()).replace(/^\d+\s*/, '');
      expect(faq.mainEntity[number - 1].name).toBe(label);
    }
    const refinery = page.locator('#q14');
    await refinery.locator('summary').click();
    await expect(refinery.getByRole('link', { name: 'Rig-Rig' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
  });

  test(`forms, anchors and interactive — Arabic programme alignment at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, topic] of [['/ar-poles', '#cibles-poles'], ['/ar-societe', '#hawkama'], ['/ar-investisseurs', '#namudhaj']]) {
      await open(page, path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('main')).toContainText('٢٬٠٠٠ برميل');
      await expect(page.locator('main .pp-figs')).toContainText('قطاعات صناعية');
      await expect(page.locator('main a[href="/petrochimie/rig-rig"]')).toHaveAttribute('hreflang', 'fr');
      await expect(page.locator(topic)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
      if (path === '/ar-poles') {
        const cards = page.locator('#chaine .pp-cell');
        await expect(cards.locator('.pp-k')).toHaveText([
          '01 · الإنتاج', '02 · النقل', '03 · التكرير والتحويل', '04 · التوزيع والبيع', '05 · التطوير'
        ]);
        await expect(page.locator('#cibles-poles .pp-cell')).toHaveCount(5);
        await expect(cards.last().locator('a')).toHaveAttribute('href', '/stim/ingenierie');
      } else {
        await expect(page.locator(topic)).toContainText('ISO 37001');
        await expect(page.locator(topic)).toContainText('OGMP 2.0');
      }
    }
    await expect(page.locator('#namudhaj')).toContainText('لا يوجد اكتتاب عام مفتوح حاليًا');
  });
}
