const { test, expect } = require('@playwright/test');

// Lot 132 (16 novembre 2026, choix du DG après relecture de la PR #159) : la page Contact replie « Contact rapide »
// sous son titre pour rapprocher le formulaire. Texte et liens sont conservés : ils s'affichent à l'ouverture.

const base = process.env.SITE_URL || 'https://enertchad.com/';

for (const en of [false, true]) {
  const lang = en ? 'en' : 'fr';
  // Lot 136 (17 novembre 2026, choix du DG) : le repli mobile des cas et de la méthode de la page Amont est remplacé par le repli
  // du détail de chaque page de pôle, valable à toutes les largeurs (voir lib/pole-folds.js).
  // Lot 141 (17 novembre 2026, choix du DG) : GreenTech, EnerConseils, EnerTech et TchadiTude s'ajoutent (cinq rubriques chacun).
  // Lot 3 (1er décembre 2026, #374) : l'index « Toutes les pages du segment » rejoint le détail replié sur les quatre segments
  // industriels, et l'offre technique aussi sur Exploration & Production (ses liens d'action restent visibles sous les solutions).
  for (const [path, count] of en
    ? [['/pole-amont-en', 8], ['/pole-aval-en', 8], ['/pole-intermediaire-en', 8], ['/pole-enerchimie-en', 5], ['/energy-transition-en', 5], ['/engineering-services-en', 4], ['/technologies-en', 5], ['/academie-en', 4]]
    : [['/amont/', 8], ['/aval/', 8], ['/intermediaire/', 8], ['/petrochimie/', 5], ['/transition-energetique/', 5], ['/enerconseils/', 4], ['/technologies/', 5], ['/academie/', 4]]) {
    test(`mobile navigation — pole detail folds ${path}`, async ({ browser }) => {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
        const folds = page.locator('details[data-detail-fold]');
        await expect(folds).toHaveCount(count);
        await expect(page.locator('details[data-mobile-fold]')).toHaveCount(0);
        // Correctif de recette du 20 novembre 2026 : aucun lien d'action n'est caché dans un repli fermé.
        expect(await page.locator('details[data-detail-fold] a.pp-link, details[data-detail-fold] a.pp-btn, details[data-detail-fold] a[data-et-action]').count(), 'action links inside folds').toBe(0);
        for (const row of await page.locator('.pp-dfold-a a').all()) await expect(row).toBeVisible();
        for (let i = 0; i < count; i++) {
          await expect(folds.nth(i)).not.toHaveAttribute('open', '');
          expect((await folds.nth(i).locator('> summary').boundingBox()).height).toBeGreaterThanOrEqual(44);
        }
        // Clavier : Entrée ouvre, Espace referme ; le titre de la rubrique s'affiche à l'ouverture.
        await folds.first().locator('> summary').press('Enter');
        await expect(folds.first()).toHaveAttribute('open', '');
        await expect(folds.first().locator('h2')).toBeVisible();
        await folds.first().locator('> summary').press('Space');
        await expect(folds.first()).not.toHaveAttribute('open', '');
        // Un lien d'ancre de la sous-navigation ouvre la rubrique visée.
        const id = await page.evaluate(() => {
          const targets = [...document.querySelectorAll('.pp-sub a[href^="#"]')]
            .map(link => link.hash.slice(1))
            .filter(anchor => document.getElementById(anchor)?.querySelector(':scope > details'));
          return targets.includes('cas') ? 'cas' : targets[0];
        });
        expect(id, 'a sub-navigation link leads to a folded section').toBeTruthy();
        await page.locator(`.pp-sub a[href="#${id}"]`).first().click();
        await expect.poll(() => new URL(page.url()).hash).toBe(`#${id}`);
        await expect(page.locator(`#${id} > details`)).toHaveAttribute('open', '');
        await expect(page.locator(`#${id} h2`)).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        await page.close();
      }
    });
  }
  // Identifiants les plus liés depuis le reste du site (lot 141) : chacun ouvre sa rubrique, à 390 et 1440 px.
  for (const [route, enRoute, id, other] of [['/aval/', '/pole-aval-en', 'chiffres', 'approche'], ['/transition-energetique/', '/energy-transition-en', 'hseq', 'impact'], ['/transition-energetique/', '/energy-transition-en', 'impact', 'hseq'],
    ['/enerconseils/', '/engineering-services-en', 'esg', 'cas'], ['/technologies/', '/technologies-en', 'rd', 'socle'], ['/technologies/', '/technologies-en', 'socle', 'rd'],
    ['/technologies/', '/technologies-en', 'recits', 'innovations'], ['/technologies/', '/technologies-en', 'innovations', 'recits'],
    ['/academie/', '/academie-en', 'academie', 'partenariats'], ['/academie/', '/academie-en', 'partenariats', 'academie']]) {
    test(`mobile navigation — pole detail opens from a deep link ${lang} ${route}#${id}`, async ({ browser }) => {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.goto(new URL((en ? enRoute : route) + '#' + id, base).href, { waitUntil: 'networkidle' });
        await expect(page.locator(`#${id} > details`)).toHaveAttribute('open', '');
        await expect(page.locator(`#${id} h2`)).toBeInViewport();
        if (await page.locator(`#${other} > details`).count()) await expect(page.locator(`#${other} > details`)).not.toHaveAttribute('open', '');
        await page.close();
      }
    });
  }

  test(`mobile navigation — contact ${lang}: quick contact folded, form closer, links kept`, async ({ browser }) => {
    const path = en ? '/contact-en' : '/contact';
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const fold = page.locator('#contact-rapide details.ct-fold');
    await expect(fold).toHaveCount(1);
    await expect(fold).not.toHaveAttribute('open', '');
    await expect(fold.locator('> summary h2')).toBeVisible();
    expect(await fold.locator('a[href^="https://wa.me/"]').count(), 'WhatsApp links kept').toBeGreaterThanOrEqual(4);
    await fold.locator('> summary').click();
    await expect(fold).toHaveAttribute('open', '');
    await expect(fold.locator('a[href^="https://wa.me/"]').first()).toBeVisible();
    await fold.locator('> summary').click();
    const top = await page.evaluate(() => Math.round(document.getElementById('ctForm').getBoundingClientRect().top + scrollY));
    // 19 décembre 2026 : le libellé validé « Gestion des flottes (GALYAM) » occupe sa propre ligne à 390 px (+56 px, formulaire à 3010 px) ;
    // le seuil passe à 3100 px, le formulaire restant 600 px plus haut qu’avant le repli.
    expect(top, 'form position before the fold work was 3610 px').toBeLessThan(3100);
    const hero = await page.locator('#top-pole').boundingBox();
    expect(hero.height).toBeLessThan(600);
    await expect(page.locator('#top-pole a[href="#ctForm"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.close();
  });
}

// Lot 137 (17 novembre 2026, choix du DG) : sur Investisseurs et Services parapétroliers, la suite de chaque bloc long se replie
// sous « En savoir plus » (libellé unique depuis l'harmonisation du 20 novembre 2026) ; le titre et le premier paragraphe restent visibles (voir lib/block-folds.js).
// Lot 140 : même règle sur Engagements, Société et Produits raffinés.
for (const [path, anchor, least = 8] of [['/investisseurs', 'jalons'], ['/investisseurs-en', 'jalons'], ['/amont/services-ep', 'ofs-pourquoi'], ['/amont/services-ep-en', 'ofs-pourquoi'], ['/engagements', null, 4], ['/engagements-en', null, 4], ['/societe', null], ['/societe-en', null], ['/aval/produits', null], ['/aval/produits-en', null]]) {
  test(`mobile navigation — long block folds ${path}`, async ({ browser }) => {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const folds = page.locator('details[data-block-fold]');
      expect(await folds.count()).toBeGreaterThanOrEqual(least);
      expect(await page.locator('details[data-block-fold][open]').count()).toBe(0);
      const first = folds.first(), summary = first.locator('> summary');
      await summary.scrollIntoViewIfNeeded();
      expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(summary).toHaveAttribute('aria-label', / — /);
      // Le titre du bloc reste visible à côté du repli fermé.
      await expect(first.locator('xpath=ancestor::div[contains(@class,"pp-block")][1]//div[contains(@class,"pp-bh")]//h3')).toBeVisible();
      await summary.press('Enter');
      await expect(first).toHaveAttribute('open', '');
      await expect(first.locator('.pp-bfold-b > *').first()).toBeVisible();
      await summary.press('Space');
      await expect(first).not.toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.close();
    }
    // Un lien profond vers un bloc l'ouvre.
    if (!anchor) return;
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL(path + '#' + anchor, base).href, { waitUntil: 'networkidle' });
    await expect(page.locator(`#${anchor} details[data-block-fold]`)).toHaveAttribute('open', '');
    await page.close();
  });
}

// Lot 142 (17 novembre 2026) : la section principale de la page Distribution ne range plus ses conteneurs en colonnes de 266 px.
for (const path of ['/aval/distribution', '/aval/distribution-en']) {
  test(`mobile navigation — distribution grid uses the full width ${path}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: '*{content-visibility:visible!important}' });
    // Lot 146 : les chapitres sont repliés ; hauteur mesurée fermée, colonnes mesurées une fois tout ouvert.
    expect(await page.evaluate(() => document.querySelector('#distribution').getBoundingClientRect().height), 'folded section').toBeLessThan(3600);
    await page.evaluate(() => document.querySelectorAll('#distribution details[data-block-fold]').forEach(fold => { fold.open = true; }));
    const report = await page.evaluate(() => {
      const section = document.querySelector('#distribution'), detail = document.querySelector('#dx'), grid = detail.parentElement;
      const cards = [...detail.querySelectorAll(':scope > .pp-cell > .pp-grid, :scope > .pp-cell > details > .pp-bfold-b > .pp-grid')].map(list => new Set([...list.children].map(card => Math.round(card.getBoundingClientRect().left))).size);
      return { section: section.getBoundingClientRect().height, ratio: detail.getBoundingClientRect().width / grid.getBoundingClientRect().width, cards, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    expect(report.ratio, 'detail chapter spans the grid').toBeGreaterThan(0.98);
    expect(Math.min(...report.cards), 'every card list has several columns').toBeGreaterThanOrEqual(3);
    expect(report.section, 'section height was about 10 100 px').toBeLessThan(6500);
    expect(report.overflow).toBe(false);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.close();
  });
}

// Lot 143 (17 novembre 2026) : même réparation sur Récupération assistée ; plus aucune carte étroite et haute dans les deux pages.
for (const [path, id] of [['/amont/eor', 'eor'], ['/amont/eor-en', 'eor'], ['/aval/distribution', 'distribution'], ['/aval/distribution-en', 'distribution']]) {
  test(`mobile navigation — legacy grid has no squeezed column ${path}`, async ({ browser }) => {
    for (const width of [1440, 1024, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: '*{content-visibility:visible!important}' });
      // Lot 146 : chapitres fermés à l'arrivée, puis tous ouverts pour mesurer la grille complète.
      const folds = page.locator(`#${id} details[data-block-fold]`);
      expect(await folds.count(), 'chapter folds').toBe(id === 'eor' ? 3 : 5);
      expect(await page.locator(`#${id} details[data-block-fold][open]`).count()).toBe(0);
      if (width === 390) { await folds.first().locator('> summary').press('Enter'); await expect(folds.first()).toHaveAttribute('open', ''); }
      await page.evaluate(id => document.querySelectorAll(`#${id} details[data-block-fold]`).forEach(fold => { fold.open = true; }), id);
      const report = await page.evaluate(id => ({
        squeezed: [...document.querySelectorAll(`#${id} .pp-cell`)].filter(cell => { const box = cell.getBoundingClientRect(); return box.width < 200 && box.height > 400; }).length,
        outside: [...document.querySelectorAll(`#${id} *`)].filter(node => node.getBoundingClientRect().right > innerWidth + 1).length,
        overflow: document.documentElement.scrollWidth > innerWidth + 1
      }), id);
      expect(report, `${path} at ${width}px`).toEqual({ squeezed: 0, outside: 0, overflow: false });
      await page.close();
    }
  });
}

// Preserve authored minimum widths after multiple resize/intersection passes.
for(const path of ['/amont/eor','/amont/eor-en'])test(`mobile navigation — authored EOR grid survives viewport round trip ${path}`,async({page})=>{
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});
  for(const summary of await page.locator('#eor details[data-block-fold]>summary').all())await summary.click();
  for(const width of [1440,390,1024,1440]){
    await page.setViewportSize({width,height:1000});
    await page.locator('#eor details[data-block-fold]').last().scrollIntoViewIfNeeded();
    await expect.poll(()=>page.locator('#eor .pp-cell').evaluateAll(cells=>cells.filter(c=>{const r=c.getBoundingClientRect();return r.width<200&&r.height>400}).length)).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
});

// Lot 147 (17 novembre 2026) : chapitres repliés sur Produits raffinés (2) et Réseau de stations (5).
for (const [path, count, anchor] of [['/aval/produits', 2, 'gpl'], ['/aval/produits-en', 2, 'gpl'], ['/aval/reseau', 5, 'modele-distribution'], ['/aval/reseau-en', 5, 'modele-distribution']]) {
  test(`mobile navigation — page chapter folds ${path}`, async ({ browser }) => {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const folds = page.locator('details[data-page-fold]');
      await expect(folds).toHaveCount(count);
      expect(await page.locator('details[data-page-fold][open]').count()).toBe(0);
      const fold = page.locator(`#${anchor} details[data-page-fold]`), summary = fold.locator('> summary');
      await summary.scrollIntoViewIfNeeded();
      expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(summary).toHaveAttribute('aria-label', / — /);
      await summary.press('Enter');
      await expect(fold).toHaveAttribute('open', '');
      await expect(fold.locator('.pp-bfold-b > *').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await summary.press('Space');
      await expect(fold).not.toHaveAttribute('open', '');
      await page.close();
    }
  });
}
