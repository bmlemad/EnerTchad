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

  const sheets = new Set(), variants = new Map();
  // A generated route partition is not new authored CSS: count its original
  // sources once, and independently prove the delivered variant does not
  // introduce any raw spacing. Explicit allowlist; never ignore a stylesheet.
  const routeGroups = new Set([
    'bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css','home-2026.css','immersif-2026.css','accueil-chrome.css'
  ]);
  function addVariant(group, value) {
    expect(routeGroups.has(group), 'known route CSS provenance').toBe(true);
    const sources = group.split(',').map(n => '/assets/chrome/' + n);
    for (const href of sources) sheets.add(href);
    if (variants.has(group)) expect(variants.get(group)).toEqual(value);
    variants.set(group, value);
  }
  for (const path of pages) {
    const response = await request.get(new URL(path, base).href, { timeout: 45000 });
    expect(response.status(), path).toBe(200);
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/gi, '');
    for (const m of html.matchAll(/<link\b[^>]*rel=["']?stylesheet["']?[^>]*>/gi)) {
      const href = (m[0].match(/href=["']?([^"' >]+)/) || [])[1];
      const group = m[0].match(/data-et-home-route-css="([^"]+)"/)?.[1];
      if (!href || !href.startsWith('/assets/chrome/')) continue;
      const p = href.split('?')[0];
      if (group) {
        expect(p).toBe(group==='bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css'?'/assets/chrome/home-route-blocking.css':'/assets/chrome/home-route-' + group.split(',')[0]);
        addVariant(group, { url: p });
      } else {
        expect(p.startsWith('/assets/chrome/home-route-')).toBe(false);
        sheets.add(p);
      }
    }
    for (const m of html.matchAll(/<style\b[^>]*data-et-home-route-css="([^"]+)"[^>]*>([\s\S]*?)<\/style>/g)) {
      addVariant(m[1], { css: m[2] });
    }
    for (const m of html.matchAll(/<style\b[^>]*data-et-home-css-inline="[^"]+"[^>]*>([\s\S]*?)<\/style>/g)) {
      sheets.add('/assets/chrome/home-signature-2027.css');
      expect(rawSpacing(m[1]), path + ' new Signature inline CSS').toBe(0);
    }
  }
  let total = 0;
  const counts = new Map();
  for (const href of [...sheets].sort()) {
    const response = await request.get(new URL(href, base).href, { timeout: 30000 });
    expect(response.status(), href).toBe(200);
    const n = rawSpacing(await response.text());
    if (href.endsWith('/home-signature-2027.css')) expect(n, 'new Signature stylesheet').toBe(0);
    counts.set(href, n); total += n;
  }
  if (variants.size) expect([...variants.keys()].sort()).toEqual([...routeGroups].sort());
  for (const [group, variant] of variants) {
    let css = variant.css;
    if (variant.url) {
      const response = await request.get(new URL(variant.url, base).href, { timeout: 30000 });
      expect(response.status(), variant.url).toBe(200); css = await response.text();
    }
    const original = group.split(',').reduce((n, name) => n + counts.get('/assets/chrome/' + name), 0);
    expect(rawSpacing(css), group + ' delivered variant').toBeLessThanOrEqual(original);
  }
  if (process.env.SPACING_REPORT) console.log(`SPACING ${sheets.size} ${total}`);
  expect(sheets.size, 'feuilles partagées lues').toBeGreaterThan(10);
  expect(total, 'espacements écrits en px (3 à 64 px, hors var()) dans les feuilles partagées').toBeLessThanOrEqual(RAW_SPACING_CAP);
});
