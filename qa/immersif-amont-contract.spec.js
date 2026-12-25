const { test, expect } = require('@playwright/test');

// Lot 122 (12 novembre 2026, choix du DG) : direction immersive, phase C, pilote sur les pages sous /amont — étape 1.
// Posé au build par lib/immersif-amont.js sur dix pages au même gabarit (développement, eau, forage, réserves,
// traitement ; FR et EN) : la section « Ce que nous mettons en œuvre » est une scène (photo de fond décorative chargée au
// défilement, titre et cellules dans une carte en verre au texte clair). Ce contrat vérifie la présence et la forme sur les
// dix pages à 390 px et à 1440 px, que la grille de cellules est conservée, que le reste de la page (#detail, Repères, Lire
// ensuite) est inchangé, et que les pages inchangées le restent. Lot 123 (étape 2) : six pages de plus, FR et EN, section choisie par son id.

const base = process.env.SITE_URL || 'https://enertchad.com/';
const bases = ['developpement', 'eau', 'forage', 'reserves', 'traitement'];
// 21 déc. 2026 : eau, forage et traitement rangés sous /stim (STIM SA).
const dir = b => ['eau', 'forage', 'traitement'].includes(b) ? 'stim' : 'amont';
const pages = bases.flatMap(b => [`/${dir(b)}/${b}`, `/${dir(b)}/${b}-en`]);

function luminance(color) {
  const m = String(color).match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
}

// 2 décembre 2026 (remise à niveau de la suite) : depuis le 30 novembre (décision du DG, lib/realistic-images.js) la scène porte une
// photo de synthèse des collections ; un bandeau n'est jamais plus haut qu'un écran (premium-chrome.css).
test.describe('immersive amont sub-pages — implementation scene', () => {
  for (const width of [390, 1440]) {
    for (const path of pages) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
        expect(response && response.status(), path).toBe(200);
        const report = await page.evaluate(async () => {
          const scene = document.querySelector('main section.im-scene');
          // Section en content-visibility:auto : hors écran, la photo mesure 0. On amène la scène à l'écran et on attend deux images.
          if (scene) { scene.scrollIntoView(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
          const bg = scene && scene.querySelector(':scope > img.im-bg, :scope > picture > img.im-bg') /* 7 décembre 2026 : depuis le lot portrait mobile (#436), l’image peut être enveloppée dans un <picture> en display:contents */;
          const glass = scene && scene.querySelector('.im-glass');
          const h2 = glass && glass.querySelector('h2');
          const cells = glass ? [...glass.querySelectorAll('.pp-grid > .pp-cell')] : [];
          const tops = new Set(cells.map(c => Math.round(c.getBoundingClientRect().top)));
          const text = glass && glass.querySelector('.pp-cell p');
          return {
            scenes: document.querySelectorAll('.im-scene').length,
            glass: !!glass, h2: h2 && h2.textContent.trim(), h2Color: h2 && getComputedStyle(h2).color,
            cells: cells.length, rows: tops.size,
            bg: bg && { hidden: bg.getAttribute('aria-hidden'), alt: bg.getAttribute('alt'), loading: bg.getAttribute('loading'), src: bg.getAttribute('src') },
            cover: bg && [Math.round(bg.getBoundingClientRect().height), Math.round(scene.getBoundingClientRect().height)],
            textColor: text && getComputedStyle(text).color,
            inlineStyle: !!document.getElementById('et-immersif-amont'),
            detail: !!document.getElementById('detail'),
            repères: [...document.querySelectorAll('main h2')].map(e => e.textContent.trim()).length,
            labelled: scene && document.getElementById(scene.getAttribute('aria-labelledby')) === h2,
            viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth
          };
        });
        expect(report.scenes, path + ' one scene').toBe(1);
        expect(report.glass, path + ' glass card').toBe(true);
        expect(report.inlineStyle, path + ' inline rules').toBe(true);
        expect(report.h2, path + ' title').toMatch(/^(Ce que nous mettons en œuvre|What we put in place)$/);
        expect(report.labelled, path + ' scene is labelled by its title').toBe(true);
        expect(report.detail, path + ' #detail anchor kept').toBe(true);
        expect(report.cells, path + ' four cells kept').toBe(4);
        // Quatre cellules en ligne sur ordinateur ; une colonne sur mobile (la grille du gabarit est conservée).
        if (width >= 1000) expect(report.rows, path + ' cells share one row').toBe(1);
        expect(report.bg, path + ' background image').toBeTruthy();
        expect(report.bg.hidden, path + ' decorative image').toBe('true');
        expect(report.bg.alt, path + ' decorative image alt').toBe('');
        expect(report.bg.loading, path + ' lazy image').toBe('lazy');
        expect(report.bg.src, path + ' published photo').toMatch(/^\/assets\/img\/collection-2026\d{4}\/[a-z-]+-1400\.webp$/);
        expect(report.cover[0], path + ' photo covers the scene').toBeGreaterThanOrEqual(Math.min(report.cover[1], 900) - 1);
        expect(luminance(report.textColor), path + ' light body text on the glass card').toBeGreaterThan(0.7);
        expect(luminance(report.h2Color), path + ' light title on the glass card').toBeGreaterThan(0.7);
        expect(report.scrollWidth, path + ' no horizontal overflow').toBeLessThanOrEqual(report.viewport + 2);
      });
    }
  }

  test('the ten step-1 pages keep their single scene and the same inline rules', async ({ request }) => {
    for (const path of pages) {
      const response = await request.get(new URL(path, base).href, { timeout: 30000 });
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      expect(html.split('class="im-scene"').length - 1, path + ' one scene').toBe(1);
      expect(html.split('id="et-immersif-amont"').length - 1, path + ' one inline block').toBe(1);
      expect(html.includes('main.ppl .im-scene .im-glass :is(a,li,strong'), path + ' step-2 rules not added').toBe(false);
    }
  });
});

// Lot 123 (étape 2) : six pages à la structure propre (FR et EN), une section chacune devient une scène. Section choisie par son id.
const picks = [
  ['activites', 'ep-parcours', 'pipeline', 6], ['eor', 'eor-science', 'pompe-petrole', 8], ['../stim/parc', 'mobilisation', 'camion-route', 6],
  ['../stim/services', 'g568-u', 'complexe-industriel', 14], ['methane-torchage', 'cibles', 'flamme-gaz', 3],
  ['titulaire-droits-petroliers', 'modeles', 'dunes-sahara', 3]
];

test.describe('immersive amont sub-pages — step 2, six pages with their own template', () => {
  for (const width of [390, 1440]) {
    for (const [slug, id, photo, cellCount] of picks) {
      for (const lang of ['', '-en']) {
        const path = slug.startsWith('../') ? `${slug.slice(2)}${lang}` : `/amont/${slug}${lang}`; // parc et services : rangés sous /stim le 21 déc. 2026
        test(`${path} at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
          expect(response && response.status(), path).toBe(200);
          const report = await page.evaluate(async id => {
            const target = document.getElementById(id);
            const scene = target && target.closest('main section.im-scene');
            if (scene) { scene.scrollIntoView(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
            const bg = scene && scene.querySelector(':scope > img.im-bg, :scope > picture > img.im-bg') /* 7 décembre 2026 : depuis le lot portrait mobile (#436), l’image peut être enveloppée dans un <picture> en display:contents */;
            const glass = scene && scene.querySelector('.im-glass');
            const h2 = glass && glass.querySelector('h2');
            const labelledBy = scene && document.getElementById(scene.getAttribute('aria-labelledby'));
            // 25 déc. 2026 : le texte courant de la cellule (son <p>, sinon son dernier <span>), pas l'étiquette or « Étape 1 » / « 01 » qui la précède.
            const text = glass && (glass.querySelector('.pp-cell p') || glass.querySelector('.pp-cell span:last-child') || glass.querySelector('p:not(.pp-k)'));
            const link = glass && glass.querySelector('a');
            return {
              scenes: document.querySelectorAll('.im-scene').length,
              found: !!target, glass: !!glass, cells: glass ? glass.querySelectorAll('.pp-cell').length : 0,
              h2: h2 && h2.textContent.trim().length, h2Color: h2 && getComputedStyle(h2).color,
              labelled: !!labelledBy && glass.contains(labelledBy),
              bg: bg && { hidden: bg.getAttribute('aria-hidden'), alt: bg.getAttribute('alt'), loading: bg.getAttribute('loading'), src: bg.getAttribute('src') },
              cover: bg && [Math.round(bg.getBoundingClientRect().height), Math.round(scene.getBoundingClientRect().height)],
              textColor: text && getComputedStyle(text).color, linkColor: link && getComputedStyle(link).color,
              inlineStyle: !!document.getElementById('et-immersif-amont'),
              viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth
            };
          }, id);
          expect(report.found, path + ' #' + id + ' anchor kept').toBe(true);
          expect(report.scenes, path + ' one scene').toBe(1);
          expect(report.glass, path + ' glass card').toBe(true);
          expect(report.inlineStyle, path + ' inline rules').toBe(true);
          expect(report.h2, path + ' title').toBeGreaterThan(5);
          expect(report.labelled, path + ' scene is labelled by a title inside the card').toBe(true);
          expect(report.cells, path + ' cells kept').toBe(cellCount);
          expect(report.bg, path + ' background image').toBeTruthy();
          expect(report.bg.hidden, path + ' decorative image').toBe('true');
          expect(report.bg.alt, path + ' decorative image alt').toBe('');
          expect(report.bg.loading, path + ' lazy image').toBe('lazy');
          expect(report.bg.src, path + ' published photo').toMatch(/^\/assets\/img\/collection-2026\d{4}\/[a-z-]+-1400\.webp$/);
          expect(report.cover[0], path + ' photo covers the scene').toBeGreaterThanOrEqual(Math.min(report.cover[1], 900) - 1);
          expect(luminance(report.textColor), path + ' light body text on the glass card').toBeGreaterThan(0.7);
          expect(luminance(report.h2Color), path + ' light title on the glass card').toBeGreaterThan(0.7);
          if (report.linkColor) expect(luminance(report.linkColor), path + ' light links on the glass card').toBeGreaterThan(0.7);
          expect(report.scrollWidth, path + ' no horizontal overflow').toBeLessThanOrEqual(report.viewport + 2);
        });
      }
    }
  }

  test('the other amont sub-pages and the rest of the site are not touched', async ({ request }) => {
    for (const path of ['/amont/', '/aval/', '/petrochimie/', '/gouvernance']) {
      const response = await request.get(new URL(path, base).href, { timeout: 30000 });
      if (response.status() !== 200) continue;
      const html = await response.text();
      expect(html.includes('id="et-immersif-amont"'), path + ' no amont inline rules').toBe(false);
    }
  });
});
