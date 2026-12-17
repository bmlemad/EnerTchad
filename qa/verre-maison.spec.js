// QA verre du 1er décembre 2026 (« applique ») : sur l'accueil, une seule matière de verre et deux rayons, dans les deux thèmes.
// Avant : quatre recettes de flou en thème clair (14 à 22 px, saturation 1,4), six rayons (18 à 28 px), cartes Leadership à 0,
// liens posés sur la photo de la Vision en boîte de verre en thème clair et en simple lien en thème sombre.
const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com';
const RECETTES = ['blur(12px) saturate(1.2)', 'blur(10px) saturate(1.3)']; // barre de navigation, surfaces de contenu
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
    expect(r.lien && r.lien.filtre).toBe('blur(10px) saturate(1.3)');
    await ctx.close();
  });
}

// Lot 2 du 1er décembre 2026 (« next ») : même matière sur les pages intérieures. Bande de chiffres des héros, cellules de la
// bande Gouvernance, cartes posées sur photo et tableaux passent à la recette des surfaces (20 px, saturation 1,3) et au rayon 18 px.
// Exclu à dessein : l'encadré de statut daté (aside.et-status), note éditoriale à filet or de 4 px, rayon 0,4 rem.
const INTERIEURES = ['/investisseurs', '/groupe', '/gouvernance', '/amont/', '/carrieres', '/aval/', '/pole-amont-en'];
for (const theme of ['clair', 'sombre']) {
  for (const path of INTERIEURES) {
    test(`${path} ${theme} : une matière de verre, deux rayons`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 60000 });
      const r = await page.evaluate(() => {
        const rec = new Set(), rad = new Set();
        for (const e of document.querySelectorAll('body *')) {
          for (const ps of [null, '::before']) {
            const c = getComputedStyle(e, ps); const b = e.getBoundingClientRect();
            if (c.backdropFilter && c.backdropFilter !== 'none' && b.width >= 60) rec.add(c.backdropFilter);
          }
          if (e.closest('main') && !e.closest('aside.et-status')) {
            const c = getComputedStyle(e); const b = e.getBoundingClientRect(); const rr = parseFloat(c.borderTopLeftRadius);
            if (b.width > 120 && b.height > 60 && rr > 0 && rr < 100 &&
                (c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0)) rad.add(c.borderTopLeftRadius);
          }
        }
        return { rec: [...rec], rad: [...rad] };
      });
      for (const x of r.rec) expect(RECETTES, `${path} : recette de verre hors charte : ${x}`).toContain(x);
      for (const x of r.rad) expect(RAYONS, `${path} : rayon hors charte : ${x}`).toContain(x);
      await ctx.close();
    });
  }
}

// Lot 3 du 1er décembre 2026 (« NEXT ») : les gabarits hérités (journal, boutique, fiches produits, outils, glossaire, contact)
// prennent les deux mêmes recettes. Lot 4 (même soir) : leurs grandes surfaces passent aussi aux deux rayons 18 et 28 px (images exclues).
const HERITES = ['/intermediaire/sites-en', '/atlas/bassins-champs', '/cibles-2030', '/aval/reseau-en', '/journal-corridor-doba-kribi', '/journal-atlas-secteur-en', '/boutique/en/', '/petrochimie/produits-en', '/technologies/outils-en', '/glossaire-petrolier-en', '/contact-en', '/nos-activites-en'];
for (const theme of ['clair', 'sombre']) {
  for (const path of HERITES) {
    test(`${path} ${theme} : deux recettes de verre, deux rayons`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 60000 });
      const rec = await page.evaluate(() => {
        const s = new Set();
        for (const e of document.querySelectorAll('body *')) for (const ps of [null, '::before']) {
          const c = getComputedStyle(e, ps);
          if (c.backdropFilter && c.backdropFilter !== 'none' && e.getBoundingClientRect().width >= 60) s.add(c.backdropFilter);
        }
        const rad = new Set();
        for (const e of document.querySelectorAll('main *')) {
          if (e.closest('aside.et-status') || e.tagName === 'IMG') continue;
          const c = getComputedStyle(e); const b = e.getBoundingClientRect(); const rr = parseFloat(c.borderTopLeftRadius);
          if (b.width > 120 && b.height > 60 && rr > 0 && rr < 100 &&
              (c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0)) rad.add(c.borderTopLeftRadius);
        }
        return { rec: [...s], rad: [...rad] };
      });
      for (const x of rec.rec) expect(RECETTES, `${path} : recette de verre hors charte : ${x}`).toContain(x);
      for (const x of rec.rad) expect(RAYONS, `${path} : rayon hors charte : ${x}`).toContain(x);
      await ctx.close();
    });
  }
}

// 7 décembre 2026 (audit verre, choix du DG : filet 1 px) : une seule épaisseur de filet sur les surfaces de verre hors scènes
// (les liserés or de 2 px des bandes et scènes restent des accents), un seul voile pour le verre posé sur photo (88 % depuis le verre architectural du 8 décembre 2026, 58 % avant).
const MATIERE = ['/investisseurs', '/amont/services-ep-en', '/technologies/outils-en', '/gouvernance', '/journal-corridor-doba-kribi', '/carrieres'];
for (const theme of ['clair', 'sombre']) {
  for (const path of MATIERE) {
    test(`${path} ${theme} : filet de 1 px, voile de scène unique`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 60000 });
      const r = await page.evaluate(() => {
        const thick = [], veils = new Set();
        for (const e of document.querySelectorAll('main *')) {
          const c = getComputedStyle(e), b = e.getBoundingClientRect();
          if (b.width < 80 || b.height < 30) continue;
          const glass = /inset/.test(c.boxShadow) || (c.backdropFilter && c.backdropFilter !== 'none');
          if (!glass || /^(TD|TH)$/.test(e.tagName)) continue;
          if (e.closest('aside.et-status')) continue; // encadré daté : filet or de 4 px, accent voulu
          const inScene = e.closest('.vi-band, .im-scene, .hm-dark, .et-ed');
          if (inScene) { const m = c.backgroundColor.match(/rgba\(10, 20, 36, ([\d.]+)\)|rgba\(12, 22, 38, ([\d.]+)\)/); if (m) veils.add(m[1] || m[2]); continue; }
          for (const side of ['Top', 'Right', 'Bottom', 'Left']) { const w = parseFloat(c['border' + side + 'Width']); if (w > 1) thick.push(`${e.tagName}.${(e.className + '').split(' ')[0]} ${side} ${w}px`); }
        }
        return { thick: [...new Set(thick)], veils: [...veils] };
      });
      expect(r.thick, `${path} : filets plus épais que 1 px hors scènes`).toEqual([]);
      for (const v of r.veils) expect(v, `${path} : voile de scène`).toBe('0.88');
      await ctx.close();
    });
  }
}

// Lot B de l'audit du verre (7 décembre 2026, choix du DG : « encadrés en verre de contenu » sur les pages de lecture).
// Glossaire et Atlas : chaque encadré porte le verre des surfaces (voile 92 % depuis le 8 décembre 2026, 50 % avant ; reflet, rayon 18 px). Un trait de plus de
// 1 px n'est admis que s'il garde sa couleur de catégorie : un trait épais à la couleur du filet est un reste d'accent effacé.
const LECTURE = { '/glossaire-petrolier': 79, '/atlas/carte': 10, '/atlas/bassins-champs': 10, '/atlas/infrastructures': 7, '/atlas/cadre-sectoriel': 15, '/atlas/sources': 4 };
const ENCADRES = '.term,.atc-panel,.atc-stat,.atlas-method,.atl-note,.card-m,.atlas-blue-panel,.atlas-gold-panel,.qx3_39,.qx3_54,.qx3_66,.qx3_68,.qx3_71,.qx3_76,.stoiip-wrap>div,.atl-dc div.reveal[style*="border-radius"],.atlas-note';
for (const theme of ['clair', 'sombre']) {
  for (const [path, min] of Object.entries(LECTURE)) {
    test(`${path} ${theme} : encadrés en verre de contenu`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 60000 });
      const r = await page.evaluate(sel => {
        const bad = []; let n = 0;
        const filet = getComputedStyle(document.documentElement).getPropertyValue('--vc-filet').replace(/\s/g, '');
        for (const e of document.querySelectorAll('#main-content :is(' + sel + ')')) {
          const c = getComputedStyle(e); n++;
          const id = `${e.tagName}.${(e.className + '').split(' ')[0]}`;
          const a = c.backgroundColor.match(/rgba\([^)]*,\s*([\d.]+)\)/);
          const alpha = document.documentElement.classList.contains('et-plight') ? 0.65 : 0.70;
          if (!a || Math.abs(Number(a[1])-alpha) > 0.01) bad.push(`${id} voile ${c.backgroundColor}`);
          if (c.borderTopLeftRadius !== '18px') bad.push(`${id} rayon ${c.borderTopLeftRadius}`);
          if (!/inset/.test(c.boxShadow)) bad.push(`${id} sans reflet`);
          for (const s of ['Top', 'Right', 'Bottom', 'Left']) {
            if (parseFloat(c['border' + s + 'Width']) > 1 && c['border' + s + 'Color'].replace(/\s/g, '').replace('0.12', '.12').replace('0.1)', '.10)') === filet.replace('0.', '.')) bad.push(`${id} trait ${s} épais sans couleur`);
          }
        }
        return { n, bad: [...new Set(bad)] };
      }, ENCADRES);
      expect(r.n, `${path} : encadrés trouvés`).toBeGreaterThanOrEqual(min);
      expect(r.bad, `${path} : encadrés hors du verre de contenu`).toEqual([]);
      await ctx.close();
    });
  }
}

// Accueil en thème clair (7 décembre 2026, proposition 7 de l'audit, choix du DG) : les bandes sans photo passent au verre
// clair ; les scènes à photo (#impact, #contact-accueil) et le thème sombre ne changent pas.
for (const path of ['/', '/index-en']) {
  for (const theme of ['clair', 'sombre']) for (const width of [390, 1440]) {
    test(`visual system budgets — ${path} ${theme} à ${width} px : bandes de l'accueil selon le thème`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      await page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 60000 });
      const r = await page.evaluate(() => {
        const bg = id => getComputedStyle(document.getElementById(id)).backgroundColor;
        const carte = getComputedStyle(document.querySelector('#equipes-accueil .eq-list>li'), '::after').backgroundColor;
        return { tchad: bg('tchad'), chaine: bg('chaine'), equipes: bg('equipes-accueil'), impact: bg('impact'), contact: bg('contact-accueil'), carte,
          titre: getComputedStyle(document.querySelector('#tchad h2')).color, inv: getComputedStyle(document.querySelector('.hm-inv')).backgroundColor };
      });
      const sombre = theme === 'clair' ? 'rgba(16, 42, 42, 0.9)' : 'rgba(16, 42, 42, 0.6)'; // --vc-bande de chaque thème
      for (const k of ['impact', 'contact']) expect(r[k], `${path} : scène à photo ${k}`).toBe(sombre);
      if (theme === 'clair') {
        for (const k of ['tchad', 'chaine', 'equipes']) expect(r[k], `${path} : bande ${k} en clair`).toBe('rgba(0, 0, 0, 0)');
        const verreClair = 'rgba(255, 255, 255, 0.5)'; // Verre clair commun de home-2026.css.
        expect(r.carte, `${path} : cartes des équipes`).toBe(verreClair);
        expect(r.inv, `${path} : panneau investisseurs`).toBe(verreClair);
        expect(r.titre, `${path} : titre de bande`).toBe('rgb(10, 26, 47)');
      } else {
        for (const k of ['tchad', 'chaine', 'equipes']) expect(r[k], `${path} : bande ${k} en sombre`).toBe(sombre);
      }
      await ctx.close();
    });
  }
}

for (const width of [390, 1440]) for (const theme of ['clair', 'sombre']) {
  test(`visual system budgets — /ar ${theme} à ${width} px : panneau Investisseurs et bascule de thème`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 });
    const light = theme === 'clair';
    await page.addInitScript(on => {
      if (!sessionStorage.getItem('qa-ar-theme')) {
        localStorage.setItem('et-plight', on ? '1' : '0');
        sessionStorage.setItem('qa-ar-theme', '1');
      }
    }, light);
    await page.goto(new URL('/ar', base).href, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.querySelector('#et-consent')?.remove());
    const root = page.locator('html');
    await expect(root).toHaveAttribute('lang', 'ar');
    await expect(root).toHaveAttribute('dir', 'rtl');

    const panel = page.locator('#investisseurs-accueil .hm-inv');
    const glass = on => on ? 'rgba(255, 255, 255, 0.5)' : 'rgba(10, 18, 32, 0.86)';
    await expect(panel).toHaveCSS('background-color', glass(light));
    await expect(panel).toHaveCSS('border-top-left-radius', '28px');
    await expect(panel).toHaveCSS('direction', 'rtl');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);

    const contrast = await panel.evaluate(node => {
      const channels = color => color.match(/[\d.]+/g).map(Number);
      const background = channels(getComputedStyle(node).backgroundColor);
      const backdrop = channels(getComputedStyle(document.documentElement).backgroundColor);
      const blended = backdrop.slice(0, 3).map((c, i) => background[i] * background[3] + c * (1 - background[3]));
      const luminance = rgb => rgb.slice(0, 3).map(c => c / 255)
        .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
        .reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
      return [...node.querySelectorAll('h2, p, a')].map(text => {
        const foreground = luminance(channels(getComputedStyle(text).webkitTextFillColor));
        const surface = luminance(blended);
        return (Math.max(foreground, surface) + .05) / (Math.min(foreground, surface) + .05);
      });
    });
    expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5);

    for (const href of ['/ar-investisseurs', '/publications', '/publications#pub-inv']) {
      const link = panel.locator(`a[href="${href}"]`);
      await expect(link).toBeVisible();
      if (href.startsWith('/publications')) await expect(link).toHaveAttribute('hreflang', 'fr');
      expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await link.click({ trial: true });
      const url = new URL(href, base);
      const response = await request.get(url.href);
      expect(response.status()).toBe(200);
      if (url.hash) expect(await response.text()).toContain(`id="${url.hash.slice(1)}"`);
    }

    const themeSwitch = page.locator('#arh-theme');
    if (width === 390) await page.locator('#arh-tog').click();
    await expect(themeSwitch).toHaveAttribute('aria-pressed', light ? 'false' : 'true');
    await themeSwitch.click();
    await expect(themeSwitch).toHaveAttribute('aria-pressed', light ? 'true' : 'false');
    await expect(panel).toHaveCSS('background-color', glass(!light));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(panel).toHaveCSS('background-color', glass(!light));
  });
}

// Menu et pied de page, « version mesurée » (7 décembre 2026, décision du DG ; pas de méga-menu, cf. 21 novembre).
for (const theme of ['clair', 'sombre']) {
  test(`/amont/ ${theme} : panneau Activités en chaîne et pied resserré`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(t => { try { localStorage.setItem('et-plight', t === 'clair' ? '1' : '0'); } catch (e) {} }, theme);
    const page = await ctx.newPage();
    await page.goto(new URL('/amont/', base).href, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(() => document.querySelector('#et-consent')?.remove());
    await page.click('[aria-controls="et-sub-activites"]');
    const r = await page.evaluate(() => {
      const p = document.getElementById('et-sub-activites'), c = getComputedStyle(p);
      const tops = [...p.querySelectorAll('a.et-sub-link b')].map(b => Math.round(b.getBoundingClientRect().top));
      const f = document.querySelector('footer.pft'), fr = f.getBoundingClientRect();
      const legal = f.querySelector('.foot-legal').getBoundingClientRect();
      const inRow = ['lum-ctl', 'et-consent-settings'].map(id => { const r2 = document.getElementById(id).getBoundingClientRect(); return r2.top >= legal.top - 4 && r2.bottom <= fr.bottom; });
      return { bg: c.backgroundColor, radius: c.borderBottomLeftRadius, tops, right: p.getBoundingClientRect().right, footerH: Math.round(fr.height), inRow, cta: !!f.querySelector('.pft-cta a[href="/contact#ctForm"]') };
    });
    expect(['rgb(255, 255, 255)', 'rgb(250, 248, 243)', 'rgb(15, 27, 44)']).toContain(r.bg); // clair : blanc institutionnel depuis le 14 décembre 2026 (avant : papier crème rgb(250, 248, 243))
    expect(r.radius).toBe('18px');
    expect(new Set(r.tops).size, 'cinq segments sur une ligne').toBe(1);
    expect(r.right).toBeLessThanOrEqual(1440);
    expect(r.footerH, 'pied sans grand vide').toBeLessThanOrEqual(900);
    expect(r.inRow, 'pause et préférences sur la ligne légale').toEqual([true, true]);
    expect(r.cta).toBe(true);
    await ctx.close();
  });
}
for (const path of ['/', '/index-en', '/contact', '/contact-en']) {
  test(`${path} : pas d'invitation en double dans le pied`, async ({ page }) => {
    await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 60000 });
    await expect(page.locator('footer .pft-cta')).toHaveCount(0);
  });
}
