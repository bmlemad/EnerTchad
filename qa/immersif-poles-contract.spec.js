const { test, expect } = require('@playwright/test');

// Lot 113 (10 novembre 2026) : direction immersive, phase B — pages d'entrée des huit pôles, FR et EN.
// Posé au build par lib/immersif-poles.js : la section #conviction est une scène (photo de fond décorative, chargée
// au défilement, manifeste dans une carte en verre au texte clair) ; dans #statut-reel, les libellés d'état sont des
// pastilles. Ce contrat vérifie la présence et la forme sur les 16 pages, et l'absence de débordement à 390 px.

const base = process.env.SITE_URL || 'https://enertchad.com/';
const hubs = ['/amont/', '/intermediaire/', '/aval/', '/petrochimie/', '/transition-energetique/', '/technologies/', '/academie/', '/enerconseils/',
  '/pole-amont-en', '/pole-intermediaire-en', '/pole-aval-en', '/pole-enerchimie-en', '/energy-transition-en', '/technologies-en', '/academie-en', '/engineering-services-en'];
const withStatus = new Set(['/amont/', '/intermediaire/', '/aval/', '/petrochimie/', '/pole-amont-en', '/pole-intermediaire-en', '/pole-aval-en', '/pole-enerchimie-en']);
const SEGMENTS = ['/amont/', '/pole-amont-en', '/intermediaire/', '/pole-intermediaire-en', '/aval/', '/pole-aval-en', '/petrochimie/', '/pole-enerchimie-en'];

function luminance(color) {
  const m = String(color).match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
}

// 2 décembre 2026 (remise à niveau de la suite) : depuis le 30 novembre (décision du DG, lib/realistic-images.js) la scène porte une
// photo de synthèse des collections ; un bandeau n'est jamais plus haut qu'un écran (premium-chrome.css).
test.describe('immersive pole hubs — conviction scene and status pills', () => {
  for (const path of hubs) {
    test(path, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });
      expect(response && response.status(), path).toBe(200);
      const report = await page.evaluate(async () => {
        const scene = document.querySelector('#conviction.im-scene');
        // La section est en content-visibility:auto : hors écran, son contenu n'est pas mis en page et la photo mesure 0.
        // On l'amène à l'écran et on attend deux images avant de mesurer (contrat instable sinon, relevé au lot 116).
        if (scene) { scene.scrollIntoView(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
        const bg = scene && scene.querySelector(':scope > img.im-bg, :scope > picture > img.im-bg') /* 7 décembre 2026 : depuis le lot portrait mobile (#436), l’image peut être enveloppée dans un <picture> en display:contents */;
        // 23 novembre 2026 (refonte des segments, décision du DG) : sur les quatre segments, la scène est une bande éditoriale
        // encre (.et-ed) et le bloc n'est plus une carte en verre ; les autres pôles gardent la carte.
        const edito = !!scene && scene.classList.contains('et-ed');
        const glass = scene && scene.querySelector(edito ? '.pp-sig:not(.im-glass)' : '.pp-sig.im-glass');
        const text = glass && glass.querySelector('p');
        return {
          scene: !!scene, glass: !!glass, edito,
          bg: bg && { hidden: bg.getAttribute('aria-hidden'), alt: bg.getAttribute('alt'), loading: bg.getAttribute('loading'), src: bg.getAttribute('src') },
          cover: bg && scene && [Math.round(bg.getBoundingClientRect().height), Math.round(scene.getBoundingClientRect().height)],
          textColor: text && getComputedStyle(text).color,
          pills: [...document.querySelectorAll('#statut-reel .im-status')].map(e => e.className),
          inlineStyle: !!document.getElementById('et-immersif-poles'),
          viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth
        };
      });
      expect(report.scene, path + ' scene').toBe(true);
      expect(report.edito, path + ' editorial band on the segments').toBe(SEGMENTS.includes(path));
      expect(report.glass, path + ' text block (glass card, or flat block on the segments)').toBe(true);
      expect(report.inlineStyle, path + ' inline rules').toBe(true);
      expect(report.bg, path + ' background image').toBeTruthy();
      expect(report.bg.hidden, path + ' decorative image').toBe('true');
      // Le gabarit impose height:auto aux images : la photo doit malgré tout couvrir toute la scène, y compris sur mobile.
      expect(report.cover[0], path + ' photo covers the scene').toBeGreaterThanOrEqual(Math.min(report.cover[1], 844) - 1);
      expect(report.bg.alt, path + ' decorative image alt').toBe('');
      expect(report.bg.loading, path + ' lazy image').toBe('lazy');
      expect(report.bg.src, path + ' published photo').toMatch(/^\/assets\/img\/collection-2026\d{4}\/[a-z-]+-1400\.webp$/);
      expect(luminance(report.textColor), path + ' light text on the scene').toBeGreaterThan(0.7);
      if (withStatus.has(path)) expect(report.pills.length, path + ' status pills').toBeGreaterThanOrEqual(3);
      else expect(report.pills.length, path + ' no status section').toBe(0);
      expect(report.scrollWidth, path + ' no horizontal overflow').toBeLessThanOrEqual(report.viewport + 2);
    });
  }
});
