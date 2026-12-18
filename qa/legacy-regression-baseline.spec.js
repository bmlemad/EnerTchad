const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
// Historical assertions from PR 686: diagnose current baseline, do not assume fixes are still applicable.
test.use({serviceWorkers:'block'});
test.beforeEach(async ({context}) => {
  await context.route('**/*',route => {
    const req=route.request(),u=new URL(req.url());
    return ['GET','HEAD'].includes(req.method())&&u.origin==='https://enertchad.com' ? route.continue() : route.abort();
  });
});
const visit = async (page, path, width) => {
  await page.setViewportSize({ width, height: 936 });
  await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 45000 });
  const consent = page.getByRole('button', { name: /^(Refuser la mesure d’audience|Refuse audience measurement)$/ });
  if (await consent.isVisible()) await consent.click();
  const notice = page.getByRole('button', { name: /^(J’ai compris|Got it|I understand)$/i });
  if (await notice.isVisible()) await notice.click();
};

for (const [path, atlasPath] of [['/', '/atlas/'], ['/index-en', '/atlas-en']]) {
  test(`mobile navigation — visual QA utility contrast at top and after scroll ${path}`, async ({ page }) => {
    await visit(page, path, 1363);
    await expect(page.locator('html')).toHaveClass(/et-plight/);
    const measure = () => page.locator('.et-utility-bar').evaluate(bar => {
      const lin = n => (n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
      const lum = c => c.match(/[\d.]+/g).slice(0, 3).map(Number).reduce((a, v, i) => a + [0.2126, 0.7152, 0.0722][i] * lin(v), 0);
      const bg = lum(getComputedStyle(bar).backgroundColor);
      return Math.min(...[...bar.querySelectorAll('a, a b')].map(a => {
        const fg = lum(getComputedStyle(a).webkitTextFillColor || getComputedStyle(a).color);
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      }));
    });
    await expect.poll(measure).toBeGreaterThanOrEqual(4.5);
    await page.evaluate(() => scrollTo(0, 1000));
    await expect.poll(measure).toBeGreaterThanOrEqual(4.5);
  });

  for (const width of [390, 1363]) {
    test(`mobile navigation — visual QA exact Atlas search ${path} ${width}`, async ({ page }) => {
      await visit(page, path, width);
      await page.keyboard.press('Control+k');
      const input = page.locator('#cmdk-input');
      await expect(input).toBeVisible();
      await input.fill('Atlas');
      const first = page.locator('#cmdk-option-0');
      await expect(first).toHaveAttribute('href', atlasPath);
      await expect(first).toHaveAttribute('aria-selected', 'true');
      await expect(input).toHaveAttribute('aria-activedescendant', 'cmdk-option-0');
      await input.press('Enter');
      await expect.poll(() => new URL(page.url()).pathname).toBe(atlasPath);
    });
  }

  for (const width of [320, 768, 1363]) {
    test(`mobile navigation — visual QA home sections remain readable ${path} ${width}`, async ({ page }) => {
      await visit(page, path, width);
      const sections = page.locator('main > section[data-et-reveal]');
      expect(await sections.count()).toBeGreaterThan(0);
      const opacities = await sections.evaluateAll(els => els.map(el => Number(getComputedStyle(el).opacity)));
      expect(Math.min(...opacities)).toBeGreaterThanOrEqual(0.95);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * .75));
      expect(await sections.evaluateAll(els => Math.min(...els.map(el => Number(getComputedStyle(el).opacity))))).toBeGreaterThanOrEqual(0.95);
    });
  }
}

for (const path of ['/boutique/', '/boutique/en/']) {
  test(`mobile navigation — visual QA quote panel stays below header ${path}`, async ({ page }) => {
    await visit(page, path, 1363);
    await page.locator('.shop').evaluate(el => scrollTo(0, scrollY + el.getBoundingClientRect().top + 300));
    const top = () => page.locator('#order').evaluate(el => el.getBoundingClientRect().top - document.querySelector('#nav').getBoundingClientRect().bottom);
    await expect.poll(top).toBeGreaterThanOrEqual(8);
    await expect.poll(top).toBeLessThanOrEqual(24);
  });
  test(`mobile navigation — visual QA quote panel is in the flow on mobile ${path}`, async ({ page }) => {
    await visit(page, path, 390);
    await expect(page.locator('#order')).toHaveCSS('position', 'static');
  });
}

for (const path of ['/atlas/carte', '/atlas/carte-en']) {
  test(`mobile navigation — visual QA Atlas selected basin remains visible ${path}`, async ({ page }) => {
    await visit(page, path, 1363);
    const marker = page.locator('#atc-map .atc-zone[data-k="doba"]').first();
    await marker.evaluate(el => { for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });
    await marker.scrollIntoViewIfNeeded();
    await marker.click();
    await expect(page.locator('#atc-pt')).toContainText(/Doba/i);
    await expect.poll(() => page.locator('#atc-panel').evaluate(el => {
      const r = el.getBoundingClientRect(), nav = document.querySelector('#nav').getBoundingClientRect();
      return r.top >= nav.bottom - 1 && r.bottom <= innerHeight + 1;
    })).toBe(true);
  });
  test(`mobile navigation — visual QA Atlas panel remains in normal flow on mobile ${path}`, async ({ page }) => {
    await visit(page, path, 390);
    await expect(page.locator('#atc-panel')).toHaveCSS('position', 'static');
  });
}

// PR 685: static glossary terms must exist even when JavaScript is disabled.
for (const path of ['/glossaire-petrolier','/glossaire-petrolier-en']) {
  test('glossary without JavaScript '+path,async ({browser}) => {
    const context=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block'});
    try {
      await context.route('**/*',route => {
        const req=route.request(),u=new URL(req.url());
        return ['GET','HEAD'].includes(req.method())&&u.origin==='https://enertchad.com' ? route.continue() : route.abort();
      });
      const page=await context.newPage();
      const response=await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'});
      expect(response.ok()).toBeTruthy();
      const ids=await page.locator('#grid [id^="t-"]').evaluateAll(els=>els.map(x=>x.id));
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(79);
      await expect(page.locator('#t-eor')).toBeVisible();
    } finally { await context.close(); }
  });
}
