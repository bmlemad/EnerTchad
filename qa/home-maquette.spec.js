const {test, expect} = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
// 23 déc. 2026 (QA de la home, texte validé par le DG) : le bouton principal du héros mène à la distribution, cœur de métier.
const cases = [
  ['fr', '/', '/aval/', '/boutique/clients#industriels',
    '/gouvernance', '/groupe#modele-integre', ['/amont/', '/intermediaire/', '/petrochimie/', '/aval/', '/stim/'], '/carnets'],
  ['en', '/index-en', '/aval-en', '/boutique/en/clients#industriels',
    '/gouvernance-en', '/groupe-en#modele-integre', ['/amont-en', '/intermediaire-en', '/petrochimie-en', '/aval-en', '/stim-en'], '/carnets-en'], // 21 déc. 2026 : cinquième carte = STIM SA
  ['ar', '/ar', '/ar-aval', '/ar-aval#industriels',
    '/ar-societe#hawkama', '/ar-poles', ['/ar-amont', '/ar-intermediaire', '/ar-petrochimie', '/ar-aval', '/stim/ingenierie'], '/carnets']
];

for (const [lang, path, engineering, client, governance, model, poles, journal] of cases) for (const width of [320, 390, 1440]) {
  test(`forms, anchors and interactive — homepage mockup ${lang} ${width}`, async ({page, request}) => {
    await page.setViewportSize({width, height:900});
    await page.goto(new URL(path, base).href, {waitUntil:'load'});
    await page.evaluate(() => {
      document.querySelector('#et-consent')?.remove();
      document.documentElement.classList.add('et-reduce-motion');
    });

    const home = page.locator('main.et-home');
    await expect(home.locator('h1')).toHaveCount(1);
    await expect(home.locator('.hm-home-status')).toHaveAttribute('href', governance);
    await expect(home.locator('.et-hero .et-primary')).toHaveAttribute('href', engineering);
    await expect(home.locator('.et-hero .et-secondary')).toHaveAttribute('href', model);
    // 20 décembre 2026 (revue de design, validé par le DG) : « Repères clés », « Carnets » et « Équipes » quittent l'accueil.
    await expect(home.locator('#hm-reperes, #hm-carnets, #equipes-accueil')).toHaveCount(0);
    const segments = home.locator('#chaine .et-segments article');
    await expect(segments).toHaveCount(5);
    for (const [index, href] of poles.entries()) {
      await expect(segments.nth(index).locator('a').first()).toHaveAttribute('href', href);
      await expect(segments.nth(index).locator('.hm-seg-description')).toBeVisible();
    }
    await expect(segments.last()).toHaveAttribute('data-et-featured-pole', '');
    await expect(segments.last().locator('.hm-seg-journal')).toHaveAttribute('href', journal);
    await segments.last().locator('a').first().click({trial:true});
    await segments.last().locator('.hm-seg-journal').click({trial:true});
    await expect(home.locator('#hm-framework article')).toHaveCount(3);
    await expect(home.locator('#contact-accueil .hm-maquette-routing article')).toHaveCount(8);
    await expect(home.locator(`#contact-accueil a[href="${client}"]`)).toHaveCount(1);
    if (lang === 'ar') await expect(page.locator('html')).toHaveAttribute('dir','rtl');

    const links = await home.locator(':is(#chaine,#hm-framework,.hm-maquette-routing,.et-hero) a[href]').evaluateAll(items =>
      items.map(a => [a.getAttribute('href'), a.getAttribute('hreflang')]));
    const paths = new Set();
    for (const [href, targetLang] of links) {
      if (!href.startsWith('/') && !href.startsWith('#')) continue;
      if (href.startsWith('#')) {
        await expect(page.locator(href)).toHaveCount(1);
        continue;
      }
      if (lang === 'ar' && /^(?:\/boutique|\/journal|\/stim\/ingenierie|\/gouvernance|\/ethique|\/cadre-hse|\/carnets|\/petrochimie)/.test(href)) expect(targetLang, href).toBe('fr');
      paths.add(href);
    }
    for (const href of paths) {
      const url = new URL(href, base);
      const response = await request.get(url.href);
      expect(response.status(), href).toBe(200);
      if (lang === 'ar' && href === '/ar-petrochimie') {
        const html = await response.text();
        expect(html, href).toMatch(/<html\b[^>]*\blang="ar"[^>]*>/i);
        expect(html, href).toMatch(/<html\b[^>]*\bdir="rtl"[^>]*>/i);
      }
      if (url.hash) expect(await response.text(), href).toContain(`id="${url.hash.slice(1)}"`);
    }

    const contrast = await home.locator('.hm-maquette-card').evaluateAll(cards => {
      const luminance = color => color.match(/[0-9.]+/g).slice(0,3).map(channel => Number(channel)/255)
        .map(channel => channel <= .04045 ? channel/12.92 : ((channel+.055)/1.055)**2.4)
        .reduce((sum, channel, i) => sum + channel*[.2126,.7152,.0722][i], 0);
      return cards.map(card => {
        const colors = [getComputedStyle(card).backgroundColor, getComputedStyle(card.querySelector('a')).color];
        const [light, dark] = colors.map(luminance).sort((a,b) => b-a);
        return (light+.05)/(dark+.05);
      });
    });
    for (const ratio of contrast) expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await home.locator('#contact-accueil').scrollIntoViewIfNeeded();
    const routeCard=home.locator('.hm-maquette-routing article').first();
    await expect(routeCard).toBeVisible();
    // Playwright visibility does not include opacity. The section must be immediately readable.
    expect(await routeCard.evaluate(el => {
      for(let n=el;n;n=n.parentElement) {
        if(Number(getComputedStyle(n).opacity)<0.99) return false;
      }
      return true;
    })).toBe(true);
    await page.screenshot({path:`artifacts/home-maquette-${lang}-${width}.png`});
  });
}
