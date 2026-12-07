const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

// 3 décembre 2026 (décision du DG) : /essentiel est fondue dans /en-bref. Les deux contrôles propres à la page
// (canonique, chaîne à huit maillons) sont retirés ; la redirection permanente est vérifiée plus bas.

// 7 décembre 2026 : sept projets depuis le retrait de l'oléoduc Doba–Kribi de la page (55feeb9a3, 6 décembre).
test('project roadmap — all seven flagship projects expose an explicit target status', async ({ page }) => {
  for (const path of ['/projets', '/projets-en']) {
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await expect(page.locator('.et-proj-legend')).toHaveCount(1);
    await expect(page.locator('.et-proj-state')).toHaveCount(7);
  }
});

test('investor page — evidence and risk exits remain visible', async ({ page }) => {
  for (const path of ['/investisseurs', '/investisseurs-en']) {
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const hrefs = await page.locator('a[href]').evaluateAll(nodes => nodes.map(a => a.getAttribute('href')));
    expect(hrefs).toContain('/Fiche_Investisseur_EnerTchad.pdf');
    expect(hrefs).toContain('/Data_Book_EnerTchad.xlsx');
    expect(hrefs.some(h => h && h.includes('avertissements')), path + ' risk disclosure link').toBeTruthy();
    expect(hrefs.some(h => h === 'mailto:invest@enertchad.com'), path + ' investor contact').toBeTruthy();
  }
});

test('shared navigation — no 90-second shortcut in the header; /essentiel redirects to /en-bref', async ({ page }) => {
  for (const path of ['/societe', '/gouvernance', '/aval/reseau']) {
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(300);
    await expect(page.locator('#nav a[href="/essentiel"]'), path + ' header has no 90-second shortcut').toHaveCount(0);
    await expect(page.locator('a[href="/essentiel"], a[href="/essentiel-en"]'), path + ' no link to the retired page').toHaveCount(0);
  }
  for (const [from, to] of [['/essentiel', '/en-bref'], ['/essentiel-en', '/en-bref-en'], ['/essentiel.html', '/en-bref']]) {
    const response = await page.goto(new URL(from, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    expect(response && response.status(), from + ' resolves').toBe(200);
    expect(new URL(page.url()).pathname, from + ' redirects').toBe(to);
    await expect(page.locator('#reperes h2'), to + ' carries the reference points taken over from /essentiel').toHaveCount(1);
    await expect(page.locator('#documents a[href="/Data_Book_EnerTchad.xlsx"]'), to + ' Data book').toHaveCount(1);
  }
});

test('strategic SVGs — exposed vectors have a semantic name or are hidden', async ({ page }) => {
  const paths = ['/en-bref', '/en-bref-en', '/projets', '/projets-en', '/aval/reseau', '/aval/reseau-en'];
  for (const path of paths) {
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const report = await page.locator('svg').evaluateAll(nodes => nodes.map((svg, index) => {
      const hiddenAncestor = svg.closest('[aria-hidden="true"]');
      return {
        index,
        hidden: svg.getAttribute('aria-hidden') === 'true' || !!hiddenAncestor,
        label: svg.getAttribute('aria-label') || '',
        role: svg.getAttribute('role') || ''
      };
    }));
    for (const svg of report) {
      expect(
        svg.hidden || svg.label.trim().length > 0 || ['img', 'group'].includes(svg.role),
        path + ' svg ' + svg.index + ' must be hidden or named'
      ).toBeTruthy();
    }
  }
});
