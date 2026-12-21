const { test, expect } = require('@playwright/test');

const base = process.env.SITE_URL || 'https://enertchad.com/';

const matrix = [
  ['/amont/', 'fr', '/amont/', { fr: '/amont/', en: '/amont-en', ar: '/ar-amont', 'x-default': '/amont/' }],
  ['/amont-en', 'en', '/amont-en', { fr: '/amont/', en: '/amont-en', ar: '/ar-amont', 'x-default': '/amont/' }],
  ['/ar-amont', 'ar', '/ar-amont', { fr: '/amont/', en: '/amont-en', ar: '/ar-amont', 'x-default': '/amont/' }],
  ['/aval/', 'fr', '/aval/', { fr: '/aval/', en: '/aval-en', ar: '/ar-aval', 'x-default': '/aval/' }],
  ['/aval-en', 'en', '/aval-en', { fr: '/aval/', en: '/aval-en', ar: '/ar-aval', 'x-default': '/aval/' }],
  ['/ar-aval', 'ar', '/ar-aval', { fr: '/aval/', en: '/aval-en', ar: '/ar-aval', 'x-default': '/aval/' }],
  ['/intermediaire/', 'fr', '/intermediaire/', { fr: '/intermediaire/', en: '/intermediaire-en', ar: '/ar-intermediaire', 'x-default': '/intermediaire/' }],
  ['/intermediaire-en', 'en', '/intermediaire-en', { fr: '/intermediaire/', en: '/intermediaire-en', ar: '/ar-intermediaire', 'x-default': '/intermediaire/' }],
  ['/ar-intermediaire', 'ar', '/ar-intermediaire', { fr: '/intermediaire/', en: '/intermediaire-en', ar: '/ar-intermediaire', 'x-default': '/intermediaire/' }],
  ['/transition-energetique/', 'fr', '/transition-energetique/', { fr: '/transition-energetique/', en: '/transition-energetique-en', 'x-default': '/transition-energetique/' }],
  ['/transition-energetique-en', 'en', '/transition-energetique-en', { fr: '/transition-energetique/', en: '/transition-energetique-en', 'x-default': '/transition-energetique/' }],
];

test('hubs — FR/EN/AR canonical and available hreflang mappings stay reciprocal', async ({ browser }) => {
  test.setTimeout(60000); // Lot 121 (12 novembre 2026) : 27 à 44 s mesurés en ligne, contre 30 s par défaut
  for (const [path, lang, canonicalPath, expected] of matrix) {
    const page = await browser.newPage();
    await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded', timeout: 45000 });

    expect(await page.locator('html').getAttribute('lang'), path).toBe(lang);
    expect(await page.locator('link[rel="canonical"]').getAttribute('href'), path).toBe(new URL(canonicalPath, base).href);

    const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll(nodes =>
      Object.fromEntries(nodes.map(link => [link.getAttribute('hreflang'), link.href]))
    );

    for (const [alternateLang, alternatePath] of Object.entries(expected)) {
      expect(alternates[alternateLang], path + ' ' + alternateLang).toBe(new URL(alternatePath, base).href);
    }

    await page.close();
  }
});
