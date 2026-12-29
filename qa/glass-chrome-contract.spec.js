const { test, expect } = require('@playwright/test');

// Lot 90, étape 1 (1er novembre 2026) : un seul verre sur le chrome.
// Les surfaces qui glissent sur le contenu (en-tête, barre utilitaire, sous-navigation collante, en-tête arabe,
// en-tête Espace clients, barre mobile) portent la même règle : teinte à 95 % depuis le 12 décembre 2026 (80 % avant), flou 16 px (10 px sous 760 px),
// saturation 1,2. Le méga-menu (descendant de l'en-tête flouté : il ne peut pas flouter la page, racine de fond)
// reste opaque ; les surfaces de contenu (bande de chiffres des héros, cartes de l'accueil) sont opaques à 96 %,
// sans flou. Source : assets/chrome/verre-2026.css, mise en ligne en tête
// de chaque page à l'export (scripts/next/critical.mjs, glassChrome). Ce contrat lit les styles calculés,
// dans les deux thèmes, à 390 et 1440 px, en haut de page puis après défilement (état « scrolled »).

const base = process.env.SITE_URL || 'https://enertchad.com/';
const paths = ['/', '/amont/', '/aval-en', '/investisseurs', '/boutique/clients', '/ar', '/publications']; // /aval-en : lot 113, scène des pôles en EN
const widths = [390, 1440];
const themes = [{ name: 'clair', value: '1' }, { name: 'sombre', value: '0' }];
const CHROME = ['#nav.nx', '#nav.nx .nx-util', 'nav.pp-sub', 'header.arh', 'nav.et-space-header', '#nezBar'];
// Lot 112 (10 novembre 2026, choix du DG : « verre sur images seulement ») : les cartes posées sur une photo (.im-scene .im-glass,
// assets/chrome/immersif-2026.css) sont en verre de contenu : teinte à 58 % et flou 18 px à partir de 761 px, teinte à 88 % sans flou
// en dessous. Les autres surfaces de contenu restent opaques.
// Verre clair (23 novembre 2026, choix du DG) : la bande de chiffres des héros devient du verre (72 % + flou 18 px dès 761 px,
// 86 % sans flou en dessous) ; le reste du verre clair (fond de lumières, sections transparentes, cartes à 50 %) est borné
// par scripts/test_verre_clair_contrast.py.
// 29 décembre 2026 (QA) : sur l'accueil arabe, les segments suivent la carte unifiée décidée par le DG le 21 décembre (#775,
// surface « verre maison ») ; la règle des surfaces pleines continue de s'appliquer aux accueils FR et EN.
const SOLID = ['#nav.nx .pn-mega', '#main-content.et-home .et-paths > *', 'html:not([lang^="ar"]) #main-content.et-home .et-segments > *:not(.im-glass)'];
const FIGS = '.pp-figs';
const SCENE = '.im-scene .im-glass';
const SEGMENTS = ['/amont/', '/amont-en', '/intermediaire/', '/intermediaire-en', '/petrochimie/', '/petrochimie-en', '/aval/', '/aval-en'];

function alphaOf(color) {
  const m = String(color).match(/rgba?\(([^)]+)\)/);
  if (!m) return color === 'transparent' ? 0 : 1;
  const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
  return parts.length > 3 ? parseFloat(parts[3]) : 1;
}

test.describe('glass chrome — one rule for every sliding surface', () => {
  for (const path of paths) {
    for (const theme of themes) {
      for (const width of widths) {
        test(`${path} — ${theme.name} — ${width}px`, async ({ page }) => {
          await page.addInitScript(value => {
            try { localStorage.setItem('et-plight', value); } catch (e) {}
          }, theme.value);
          await page.setViewportSize({ width, height: 844 });
          const response = await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 45000 });
          expect(response && response.status(), path).toBe(200);

          const read = (chrome, solid) => page.evaluate(([chrome, solid]) => {
            const pick = sel => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { sel, background: cs.backgroundColor, filter: cs.backdropFilter }; };
            return { chrome: chrome.map(pick).filter(Boolean), solid: solid.map(pick).filter(Boolean) };
          }, [chrome, solid]);

          const blur = width < 760 ? 'blur(10px) saturate(1.2)' : 'blur(12px) saturate(1.2)';
          const check = report => {
            expect(report.chrome.length, `${path} : aucune surface de chrome trouvée`).toBeGreaterThan(0);
            for (const s of report.chrome) {
              expect(alphaOf(s.background), `${path} ${theme.name} ${width}px : teinte de ${s.sel} = ${s.background}`).toBeCloseTo(0.95, 2); // 12 décembre 2026 (DG) : teinte portée de 80 % à 95 %, le texte défilé ne se lit plus au travers
              expect(s.filter, `${path} ${theme.name} ${width}px : flou de ${s.sel}`).toBe(blur);
            }
            for (const s of report.solid) {
              expect(alphaOf(s.background), `${path} ${theme.name} ${width}px : ${s.sel} doit être opaque`).toBeGreaterThanOrEqual(0.95);
              expect(s.filter, `${path} ${theme.name} ${width}px : ${s.sel} ne doit pas flouter`).toBe('none');
            }
          };
          check(await read(CHROME, SOLID));

          const figs = await page.evaluate(sel => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { background: cs.backgroundColor, filter: cs.backdropFilter }; }, FIGS);
          if (figs) {
            expect(alphaOf(figs.background), `${path} ${theme.name} ${width}px : teinte de la bande de chiffres`).toBeCloseTo(width < 761 ? 0.96 : 0.88, 2);
            // 8 décembre 2026 (verre architectural, « Applique ») : recette des surfaces de contenu ramenée à blur(10px) saturate(1.3), teinte 88 %.
            expect(figs.filter, `${path} ${theme.name} ${width}px : flou de la bande de chiffres`).toBe(width < 761 ? 'none' : 'blur(10px) saturate(1.3)');
          }

          const scene = await page.evaluate(sel => [...document.querySelectorAll(sel)].map(el => {
            const cs = getComputedStyle(el); return { background: cs.backgroundColor, filter: cs.backdropFilter };
          }), SCENE);
          for (const s of scene) {
            // Direction éditoriale (11 novembre 2026, décision du DG du 10 novembre) : sur l'accueil, plus de carte en verre ;
            // les blocs sont posés à plat sur des bandes pleines. Le verre de contenu reste la règle des scènes des pôles.
            // Refonte des segments (23 novembre 2026, décision du DG) : les quatre segments adoptent la bande éditoriale de l'accueil.
            if (path === '/' || SEGMENTS.includes(path)) {
              expect(alphaOf(s.background), `${path} ${theme.name} ${width}px : pas de verre de contenu (accueil, segments)`).toBe(0);
              expect(s.filter, `${path} ${theme.name} ${width}px : pas de flou de contenu (accueil, segments)`).toBe('none');
            } else if (width < 760) {
              expect(alphaOf(s.background), `${path} ${theme.name} ${width}px : verre de contenu sur mobile`).toBeCloseTo(0.96, 2);
              expect(s.filter, `${path} ${theme.name} ${width}px : pas de flou de contenu sur mobile`).toBe('none');
            } else {
              expect(alphaOf(s.background), `${path} ${theme.name} ${width}px : teinte du verre de contenu`).toBeCloseTo(0.88, 2);
              expect(s.filter, `${path} ${theme.name} ${width}px : flou du verre de contenu`).toBe('blur(10px) saturate(1.3)');
            }
          }

          // Après défilement, l'en-tête garde la même règle (pas d'état « scrolled » à part).
          await page.evaluate(() => window.scrollTo(0, 400));
          await page.waitForTimeout(400);
          check(await read(CHROME, []));
        });
      }
    }
  }
});
