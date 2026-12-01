// QA verre du 1er décembre 2026 (« applique ») : sur l'accueil, une seule matière de verre et deux rayons, dans les deux thèmes.
// Avant : quatre recettes de flou en thème clair (14 à 22 px, saturation 1,4), six rayons (18 à 28 px), cartes Leadership à 0,
// liens posés sur la photo de la Vision en boîte de verre en thème clair et en simple lien en thème sombre.
const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com';
const RECETTES = ['blur(16px) saturate(1.2)', 'blur(20px) saturate(1.3)']; // barre de navigation, surfaces de contenu
const RAYONS = ['18px', '28px']; // cartes, panneaux

for (const theme of ['clair', 'sombre']) {
  test(`accueil ${theme} : une matière de verre, deux rayons, liens sur photo identiques`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
    const page = await ctx.newPage();
    await page.goto(new URL('/', base).href, { waitUntil: 'networkidle', timeout: 60000 });
    const r = await page.evaluate(() => {
      const rec = new Set(), rad = new Set();
      for (const e of document.querySelectorAll('body *')) {
        for (const ps of [null, '::before']) {
          const c = getComputedStyle(e, ps); const b = e.getBoundingClientRect();
          if (c.backdropFilter && c.backdropFilter !== 'none' && b.width >= 60) rec.add(c.backdropFilter);
        }
        if (e.closest('#main-content')) {
          const c = getComputedStyle(e); const b = e.getBoundingClientRect(); const rr = parseFloat(c.borderTopLeftRadius);
          if (b.width > 120 && b.height > 60 && rr > 0 && rr < 100 &&
              (c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0)) rad.add(c.borderTopLeftRadius);
        }
      }
      const a = document.querySelector('#vision .et-actions a');
      const ab = a && getComputedStyle(a, '::before');
      return { rec: [...rec], rad: [...rad], lead: getComputedStyle(document.querySelector('#gouvernance-accueil .mod-card')).borderTopLeftRadius,
               lien: a ? { pad: getComputedStyle(a).padding, filtre: ab.backdropFilter } : null };
    });
    for (const x of r.rec) expect(RECETTES, `recette de verre hors charte : ${x}`).toContain(x);
    for (const x of r.rad) expect(RAYONS, `rayon hors charte : ${x}`).toContain(x);
    expect(r.lead).toBe('18px');
    expect(r.lien && r.lien.pad).toBe('10px 18px');
    expect(r.lien && r.lien.filtre).toBe('blur(20px) saturate(1.3)');
    await ctx.close();
  });
}
