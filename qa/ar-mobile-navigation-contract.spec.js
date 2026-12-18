const { test, expect } = require('@playwright/test');

// Lot 108 (9 novembre 2026) : menu mobile des pages arabes.
// Avant : pas de bouton, six liens sur deux lignes, en-tête collant de 160 px à 390 px (19 % de l'écran).
// Contrat : à 390 px, une ligne marque + bouton « القائمة » (en-tête fermé ≤ 80 px), tiroir opaque
// dans les deux thèmes, aria-expanded fidèle, Échap ferme et rend le focus au bouton, aucun
// débordement horizontal ; lot 128 : le bouton « إبداء الاهتمام » est dans le tiroir ; à 1280 px, bouton caché et six liens visibles comme avant.
// Bouton et tiroir posés au build par lib/ar-nav.js ; styles dans assets/chrome/ar-nav.css.

const base = process.env.SITE_URL || 'https://enertchad.com/';
const paths = ['/ar', '/ar-societe', '/ar-leadership', '/ar-investisseurs', '/ar-presse'];
const themes = [{ name: 'clair', value: '1' }, { name: 'sombre', value: '0' }];

function alphaOf(color) {
  const m = String(color).match(/rgba?\(([^)]+)\)/);
  if (!m) return color === 'transparent' ? 0 : 1;
  const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
  return parts.length > 3 ? parseFloat(parts[3]) : 1;
}

test.describe('arabic mobile navigation — menu button and drawer', () => {
  for (const path of paths) {
    for (const theme of themes) for (const width of [390, 768, 900]) {
      test(`${path} — ${theme.name} — ${width}px`, async ({ page }) => {
        await page.addInitScript(value => {
          try { localStorage.setItem('et-plight', value); localStorage.setItem('et-jlight', value); } catch (e) {}
        }, theme.value);
        await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
        await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 45000 });

        const toggle = page.locator('header.arh #arh-tog');
        const drawer = page.locator('header.arh #arh-drawer');
        const links = page.locator('header.arh .arh-nav > a');
        await expect(toggle, path).toBeVisible();
        await expect(toggle, path).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle, path).toHaveAttribute('aria-controls', 'arh-drawer');
        await expect(toggle, path).toHaveAttribute('aria-label', 'القائمة');
        await expect(drawer, path).toBeHidden();
        const closed = await page.locator('header.arh').boundingBox();
        expect(closed.height, path + ' closed header height').toBeLessThanOrEqual(80);
        const box = await toggle.boundingBox();
        expect(box.width, path + ' toggle target').toBeGreaterThanOrEqual(44);
        expect(box.height, path + ' toggle target').toBeGreaterThanOrEqual(44);

        await toggle.click();
        await expect(toggle, path).toHaveAttribute('aria-expanded', 'true');
        await expect(drawer, path).toBeVisible();
        expect(await links.count(), path + ' direct links').toBe(3);
        for (let i = 0; i < 3; i++) await expect(links.nth(i), path + ' link ' + i).toBeVisible();
        const cta = page.locator('header.arh #arh-drawer .arh-cta');
        await expect(cta, path + ' investor button in the drawer').toBeVisible();
        await expect(cta, path + ' investor button target').toHaveAttribute('href', '/ar-contact');
        await expect(cta, path + ' investor button label').toHaveText('قدّم طلبك');
        const ctaBox = await cta.boundingBox();
        expect(ctaBox.height, path + ' investor button height').toBeGreaterThanOrEqual(44);
        expect(ctaBox.width, path + ' investor button width').toBeGreaterThanOrEqual(240);
        // Le tiroir utilise une colonne centrée, et les actions occupent cette colonne.
        const geometry = await page.evaluate(() => {
          const box = sel => document.querySelector(sel).getBoundingClientRect();
          const drawer=box('#arh-drawer'), nav=box('#arh-drawer .arh-nav'), tools=box('#arh-drawer .arh-tools'), cta=box('#arh-drawer .arh-cta');
          return {drawer:drawer.width,nav:nav.width,tools:tools.width,cta:cta.width,
            centered:Math.abs((nav.left+nav.right)-(drawer.left+drawer.right))/2,
            mainInert:document.querySelector('main').inert,footerInert:document.querySelector('footer').inert};
        });
        expect(geometry.nav).toBeLessThanOrEqual(641);
        expect(geometry.centered).toBeLessThanOrEqual(6);
        expect(Math.abs(geometry.nav-geometry.tools)).toBeLessThanOrEqual(4);
        expect(geometry.cta).toBeGreaterThanOrEqual(geometry.tools-4);
        expect(geometry.mainInert).toBe(true);
        expect(geometry.footerInert).toBe(true);
        await toggle.focus();
        await page.keyboard.press('Shift+Tab');
        await expect(cta).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(toggle).toBeFocused();
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => !!document.activeElement.closest('#arh-drawer'))).toBe(true);
        await page.keyboard.press('Shift+Tab');
        await expect(toggle).toBeFocused();
        const report = await page.evaluate(() => ({
          bg: getComputedStyle(document.getElementById('arh-drawer')).backgroundColor,
          viewport: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth
        }));
        expect(alphaOf(report.bg), path + ' drawer surface must be opaque').toBe(1);
        expect(report.scrollWidth, path + ' no horizontal overflow').toBeLessThanOrEqual(report.viewport + 2);

        await page.keyboard.press('Escape');
        await expect(toggle, path).toHaveAttribute('aria-expanded', 'false');
        await expect(drawer, path).toBeHidden();
        expect(await page.locator('main').evaluate(e => e.inert)).toBe(false);
        expect(await page.locator('footer').evaluate(e => e.inert)).toBe(false);
        expect(await page.evaluate(() => document.activeElement && document.activeElement.id), path + ' focus after Escape').toBe('arh-tog');
      });
    }

    // QA iOS du 3 décembre 2026 : tiroir ouvert, la page défilait derrière (le menu français la bloque) et,
    // iPhone en paysage, le bas du tiroir (bouton « اتصل بنا ») sortait de l'écran sous l'en-tête collant.
    test(`${path} — tiroir ouvert : page figée, tiroir dans l'écran, Échap libère`, async ({ page }) => {
      await page.setViewportSize({ width: 667, height: 375 });
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 45000 });
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.locator('header.arh #arh-tog').click();
      const y0 = await page.evaluate(() => window.scrollY);
      await page.mouse.move(200, 300);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(300);
      const open = await page.evaluate(() => {
        const w = document.getElementById('arh-drawer');
        return { y: window.scrollY, overflow: getComputedStyle(document.documentElement).overflow, bottom: w.getBoundingClientRect().bottom, vh: window.innerHeight, scrolls: w.scrollHeight > w.clientHeight };
      });
      expect(open.y, path + ' page must not scroll behind the open drawer').toBe(y0);
      expect(open.overflow, path + ' page locked').toBe('hidden');
      expect(open.bottom, path + ' drawer fits the screen').toBeLessThanOrEqual(open.vh + 1);
      const cta = page.locator('header.arh #arh-drawer .arh-cta');
      await cta.scrollIntoViewIfNeeded();
      await expect(cta, path + ' contact button reachable').toBeInViewport();
      await page.keyboard.press('Escape');
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), path + ' page released after Escape').not.toBe('hidden');
    });

    test(`${path} — 1280px — desktop header, main links and two panels`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 45000 });
      await expect(page.locator('header.arh #arh-tog'), path).toBeHidden();
      const links = page.locator('header.arh .arh-nav > a');
      await expect(links, path).toHaveCount(3);
      await expect(page.locator('.arh-nav > details > summary'), path).toHaveText(['المجموعة', 'الأنشطة']);
      const expected = ['/ar-projets', '/ar#impact', '/carnets'];
      const labels = ['المشاريع والمواقع', 'الالتزامات', 'الدفاتر (بالفرنسية)']; // 5 décembre 2026 : « الأثر » devient « الاستدامة »
      for (let i = 0; i < 3; i++) {
        await expect(links.nth(i), path + ' link ' + i).toBeVisible();
        await expect(links.nth(i), path + ' href ' + i).toHaveAttribute('href', expected[i]);
        await expect(links.nth(i), path + ' label ' + i).toHaveText(labels[i]);
      }
      await expect(page.locator('header.arh .arh-cta'), path + ' contact button').toHaveAttribute('href', '/ar-contact');
      await expect(page.locator('header.arh a[href="/recherche"]'), path + ' no search link in the header').toHaveCount(0);
      await expect(page.locator('footer a[href="/recherche"]').first(), path + ' search stays in the footer').toBeAttached();
    });
  }

  test('/ar — 900/901px breakpoint releases the drawer and keeps navigation usable', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1024 });
    await page.goto(new URL('/ar', base).href, { waitUntil: 'networkidle', timeout: 45000 });
    const toggle = page.locator('#arh-tog');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('html')).toHaveClass(/arh-locked/);
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await page.setViewportSize({ width: 901, height: 1024 });
    await expect(toggle).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('html')).not.toHaveClass(/arh-locked/);
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');
    await expect(page.locator('.arh-nav > a').first()).toBeVisible();
    await page.setViewportSize({ width: 900, height: 1024 });
    await expect(toggle).toBeVisible();
    await expect(page.locator('#arh-drawer')).toBeHidden();
  });

  test('/ar — « الالتزامات » ferme le tiroir et mène à la section #impact', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL('/ar', base).href, { waitUntil: 'networkidle', timeout: 45000 });
    await page.locator('header.arh #arh-tog').click();
    await page.locator('header.arh #arh-drawer a[href="/ar#impact"]').click();
    await expect(page.locator('header.arh #arh-tog')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('header.arh #arh-drawer')).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
    await expect(page.locator('#impact')).toBeInViewport();
  });
});

// Lot 143 (17 novembre 2026, décision du DG) : le pied de page arabe n'a plus que deux colonnes, comme le français ; la colonne qui répétait
// l'en-tête est retirée, « بحث (FR) » reste dans la colonne d'informations, le bloc de marque occupe la place libérée (lib/navigation-review.js).
for (const path of ['/ar', '/ar-societe', '/ar-poles', '/ar-amont', '/ar-contact', '/ar-presse']) {
  test(`arabic footer — two columns ${path}`, async ({ browser }) => {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      // 20 novembre 2026 : le test mesure des hauteurs de liens ; à « domcontentloaded » les feuilles de style n'étaient pas toujours
      // appliquées sur le site en ligne (20 liens à 20 px, puis 0 une fois la page chargée). On attend l'événement « load ».
      await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 45000 });
      const footer = page.locator('footer.pft-ar');
      await expect(footer).toHaveAttribute('data-et-footer-columns', '2');
      await expect(footer.locator('.foot-col')).toHaveCount(2);
      await expect(footer.locator('h3', { hasText: 'بالعربية' })).toHaveCount(0);
      await expect(footer.locator('.foot-col:last-child a[href="/recherche"]')).toHaveCount(1);
      for (const sel of ['a[href="/ar"]', 'a[href="/ar-contact"]', 'a[lang="en"]', 'a[href="/ar-cookies"]']) await expect(footer.locator(sel).first(), sel).toBeAttached();
      const boxes = await page.evaluate(() => {
        const f = document.querySelector('footer.pft-ar');
        const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.right, b.width]; };
        return { dir: getComputedStyle(f).direction, brand: r(f.querySelector('.foot-brand')), cols: [...f.querySelectorAll('.foot-col')].map(r), overflow: document.documentElement.scrollWidth > innerWidth + 1,
          shortLinks: [...f.querySelectorAll('a')].filter(a => a.offsetParent && a.getBoundingClientRect().height < 24).length };
      });
      expect(boxes.dir).toBe('rtl');
      expect(boxes.overflow, `${path} ${width}`).toBe(false);
      expect(boxes.shortLinks, 'footer links keep a 24 px target').toBe(0);
      if (width === 1440) {
        // Lecture de droite à gauche : le bloc de marque est le plus à droite et couvre deux colonnes ; les deux colonnes de liens sont à sa gauche.
        expect(boxes.brand[1]).toBeGreaterThan(boxes.cols[0][1]);
        expect(boxes.brand[2]).toBeGreaterThan(boxes.cols[0][2] * 2);
        expect(boxes.cols[0][0]).toBeGreaterThan(boxes.cols[1][0]);
      }
      await page.close();
    }
  });
}
