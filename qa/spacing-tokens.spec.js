const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

// Jetons d'espacement (27 décembre 2026, choix du DG « Jetons pour le neuf ») : l'échelle --et-sp-* est définie dans
// premium-chrome.css ; le CSS nouveau l'emploie. L'existant n'est pas réécrit (2 à 6 Ko de plus par page), mais le nombre
// d'espacements écrits en px dans les feuilles partagées ne doit plus augmenter : plafond mesuré le 27 décembre 2026.
const scale = { 2: '2px', 4: '4px', 6: '6px', 8: '8px', 12: '12px', 16: '16px', 20: '20px', 24: '24px', 32: '32px', 40: '40px', 48: '48px', 64: '64px' };
const pages = ['/', '/index-en', '/ar', '/amont/', '/aval/reseau', '/contact', '/carrieres', '/atlas/', '/boutique/', '/achats', '/journal-criblage-eor', '/publications'];
const RAW_SPACING_CAP = 2051; // 37 feuilles partagées lues par les 12 pages, mesure du 27 décembre 2026

function rawSpacing(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let n = 0;
  for (const m of clean.matchAll(/(?<![\w-])(?:(?:margin|padding)(?:-[a-z]+)*|(?:row-|column-)?gap)\s*:\s*([^;{}]+)/g)) {
    const value = m[1].replace(/var\([^()]*(?:\([^()]*\))*[^()]*\)/g, '');
    for (const px of value.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)px/g)) {
      const v = parseFloat(px[1]);
      if (v >= 3 && v <= 64) n++;
    }
  }
  return n;
}

test('visual system — consolidated tokens: spacing scale is defined and raw px spacing does not grow', async ({ request }) => {
  const chrome = await request.get(new URL('/assets/chrome/premium-chrome.css', base).href, { timeout: 30000 });
  expect(chrome.status()).toBe(200);
  const tokens = await chrome.text();
  for (const [step, value] of Object.entries(scale)) {
    expect(tokens, `--et-sp-${step}`).toContain(`--et-sp-${step}:${value}`);
  }

  const sheets = new Set();
  for (const path of pages) {
    const response = await request.get(new URL(path, base).href, { timeout: 45000 });
    expect(response.status(), path).toBe(200);
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/gi, '');
    for (const m of html.matchAll(/<link\b[^>]*rel=["']?stylesheet["']?[^>]*>/gi)) {
      const href = (m[0].match(/href=["']?([^"' >]+)/) || [])[1];
      if (href && href.startsWith('/assets/chrome/')) sheets.add(href.split('?')[0]);
    }
  }
  let total = 0;
  for (const href of [...sheets].sort()) {
    const response = await request.get(new URL(href, base).href, { timeout: 30000 });
    expect(response.status(), href).toBe(200);
    total += rawSpacing(await response.text());
  }
  if (process.env.SPACING_REPORT) console.log(`SPACING ${sheets.size} ${total}`);
  expect(sheets.size, 'feuilles partagées lues').toBeGreaterThan(10);
  expect(total, 'espacements écrits en px (3 à 64 px, hors var()) dans les feuilles partagées').toBeLessThanOrEqual(RAW_SPACING_CAP);
});
