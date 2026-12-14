const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
const canonical = 'https://enertchad.com/ingenierie-services';

test('forms, anchors and interactive — engineering migration keeps links, translations and indexability', async ({ page, request }) => {
  const link = path => new URL(path, base).href;
  for (const source of ['/enerconseils', '/enerconseils/', '/enerconseils/index', '/enerconseils/index.html', '/pole-enerconseils']) {
    const result = await request.get(link(source), { maxRedirects: 0 });
    expect([301, 308], source).toContain(result.status());
    expect(new URL(result.headers().location, base).pathname, source).toBe('/ingenierie-services');
  }

  await page.goto(link('/enerconseils/#ingenierie'));
  await expect(page).toHaveURL(link('/ingenierie-services#ingenierie'));
  await expect(page.locator('#ingenierie')).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
  await expect(page.locator('meta[name=robots]').first()).toHaveAttribute('content', /index,\s*follow,\s*max-image-preview:large/);
  await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href', 'https://enertchad.com/engineering-services-en');
  await expect(page.locator('#navLinks a.nx-direct[href="/nos-activites"]')).toHaveAttribute('aria-current', 'true'); // 12 déc. 2026 : pôle 05 sous Activités
  await page.goto(link('/engineering-services-en'));
  await expect(page.locator('link[rel=alternate][hreflang=fr]')).toHaveAttribute('href', canonical);

  const sitemap = await (await request.get(link('/sitemap.xml'))).text();
  expect(sitemap).toContain(`<loc>${canonical}</loc>`);
  expect(sitemap).not.toMatch(/https:\/\/enertchad\.com\/enerconseils\/?(?:<|")/);
  const robots = await (await request.get(link('/robots.txt'))).text();
  for (const path of ['/api/', '/staging/', '/preview/', '/docs-sources/']) {
    expect(robots).toContain(`Disallow: ${path}`);
  }
  expect(robots).toContain('Sitemap: https://enertchad.com/sitemap.xml');
});
