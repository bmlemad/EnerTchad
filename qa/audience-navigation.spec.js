const { test, expect } = require('@playwright/test');
const { audiences, header: headerNav } = require('../assets/data/navigation.json');

const base = process.env.SITE_URL || 'https://enertchad.com';
const languages = {
  fr: { home: '/', projects: '/projets', projectsLabel: 'Projets et implantations' },
  en: { home: '/index-en', projects: '/projets-en', projectsLabel: 'Projects and locations' },
  ar: { home: '/ar', projects: '/ar-projets', projectsLabel: 'المشاريع والمواقع' }
};

for (const [lang, language] of Object.entries(languages)) {
  for (const width of [390, 1440]) {
    test(`mega-menu — audience links and distinct sections ${lang} ${width}`, async ({ page }) => {
      const mobile = width === 390;
      const ar = lang === 'ar';
      await page.setViewportSize({ width, height: 900 });
      const toggle = page.locator(ar ? '#arh-tog' : '#navTog');
      const header = page.locator(ar ? 'header.arh' : '#nav');
      const audience = header.locator(`.et-audience-${ar ? 'arabic' : mobile ? 'mobile' : 'desktop'}`);
      async function open(path = language.home) {
        await page.goto(new URL(path, base).href, { waitUntil: 'load' });
        await page.evaluate(() => document.querySelector('#et-consent')?.remove());
        if (mobile) await toggle.click();
        await expect(audience).toBeVisible();
        if (ar && !mobile) {
          const strip = await audience.boundingBox();
          const search = await header.locator('#arh-srch').boundingBox();
          expect(Math.abs(strip.y + strip.height / 2 - search.y - search.height / 2)).toBeLessThan(20);
        }
      }

      // 20 décembre 2026 (revue de design, accord du DG) : sur ordinateur, la bande d'outils française et anglaise garde
      // Investisseurs et Presse, Fournisseurs passe au pied de page et au tiroir mobile, Espace clients rejoint la bande.
      const desktopBand = !mobile && !ar;
      const entries = desktopBand
        ? [...audiences[lang].links.filter(([, href]) => !/^\/achats(?:-en)?$/.test(href)), headerNav[lang].client]
        : audiences[lang].links;
      for (const [label, href] of entries) {
        await open();
        const links = audience.getByRole('link');
        await expect(links).toHaveCount(3);
        await expect(header.locator(`a[href="${href}"]:visible`)).toHaveCount(1);
        const link = audience.getByRole('link', { name: label, exact: true });
        await expect(link).toBeInViewport();
        const bounds = await link.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
        if (mobile) expect(Math.round(bounds.height)).toBeGreaterThanOrEqual(44);
        await link.click();
        await expect(page).toHaveURL(new URL(href, base).href);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        if (href.includes('#')) await expect(page.locator(href.slice(href.indexOf('#')))).toBeInViewport();
        else if (!desktopBand || href !== headerNav[lang].client[1]) await expect(audience.getByRole('link', { name: label, exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'page');
      }

      await open();
      const projects = header.getByRole('link', { name: language.projectsLabel, exact: true });
      await expect(projects).toHaveCount(1);
      await expect(projects).toBeVisible();
      await expect(projects).toHaveAttribute('href', language.projects);
      const group = header.locator(ar ? '#arh-mega-group .arh-mega-panel' : '#et-sub-groupe');
      const activities = header.locator(ar ? '#arh-mega-activities .arh-mega-panel' : '#et-sub-activites');
      const paths = locator => locator.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      const groupPaths = await paths(group);
      const activityPaths = await paths(activities);
      expect(groupPaths.filter(href => activityPaths.includes(href))).toEqual([]);
      // 14 décembre 2026 (audit des menus, décision du DG) : en français et en anglais, trois appuis s'ajoutent sous les segments
      // (Académie EnerTchad, Technologies, Durabilité). Le menu arabe distingue quatre segments et six accès filiale/ressources.
      expect(activityPaths).toHaveLength(ar ? 10 : 9);
      if (ar) {
        for (const href of ["/ar-societe#stim", "/ar-societe#galyam", "/atlas/", "/boutique/clients"]) expect(activityPaths).toContain(href);
        for (const href of ["/atlas/", "/boutique/clients", "/stim/ingenierie"]) await expect(activities.locator(`a[href="${href}"]`)).toHaveAttribute("hreflang", "fr");
      }
      expect([...groupPaths, ...activityPaths]).not.toContain(language.projects);
      await projects.click();
      await expect(page).toHaveURL(new URL(language.projects, base).href);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
    });
  }
}
