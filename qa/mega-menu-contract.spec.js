const {test,expect}=require('@playwright/test');
const base=process.env.SITE_URL||'https://enertchad.com/';
for(const en of [false,true])for(const width of [320,390,1241,1440]){
 test(`mega-menu — global header and legal footer ${en?'en':'fr'} ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto(new URL(en?'/index-en':'/',base).href,{waitUntil:'load'});
  if(width<1241)await page.locator('#navTog').click();
  const links=page.locator('#navLinks>.nav-item>a.nx-direct');
  await expect(links).toHaveText(en?['The Group','Activities','Projects and locations','Commitments','Investors','Journal & Documents']:['Le Groupe','Activités','Projets et implantations','Engagements','Investisseurs','Carnets & Documents']);
  for(let i=0;i<6;i++)await expect(links.nth(i)).toBeVisible();
  const geometry=await links.evaluateAll(items=>items.map(a=>{const r=a.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top};}));
  for(const r of geometry){expect(r.left).toBeGreaterThanOrEqual(0);expect(r.right).toBeLessThanOrEqual(width+1);}
  if(width>=1241)expect(new Set(geometry.map(r=>Math.round(r.top))).size).toBe(1);
  const legal=await page.locator('footer a[href]').evaluateAll(items=>items.map(a=>a.getAttribute('href')).filter(h=>/^\/(mentions-legales|confidentialite|cookies|accessibilite|avertissements|ethique)(-en)?(#alerte)?\/?$/.test(h)));
  expect(new Set(legal).size).toBe(legal.length);
  if(width<1241)await page.keyboard.press('Escape');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
 });
}
test('mega-menu — Arabic visitors can select complete resources in FR and EN',async({page})=>{
 await page.goto(new URL('/ar',base).href);
 await expect(page.locator('aside[aria-label="اللغات المتاحة"] a[hreflang="fr"]')).toHaveCount(2);
 await expect(page.locator('aside[aria-label="اللغات المتاحة"] a[hreflang="en"]')).toHaveCount(2);
});

for (const lang of ['fr', 'en', 'ar']) for (const width of [390, 1440]) {
 test(`mega-menu — localized panels, destinations and keyboard ${lang} ${width}`, async ({page, request}) => {
  const arabic = lang === 'ar';
  const mobile = width === 390;
  await page.setViewportSize({width, height:900});
  await page.goto(new URL({fr:'/', en:'/index-en', ar:'/ar'}[lang], base).href, {waitUntil:'load'});
  await page.evaluate(() => document.querySelector('#et-consent')?.remove());
  const menu = page.locator(arabic ? '#arh-tog' : '#navTog');
  if (mobile) await menu.click();
  const ids = arabic ? ['group','engineering'] : ['groupe','activites'] // 12 déc. 2026 : le panneau Ingénierie & Services est retiré (pôle 05 sous Activités);
  const destinations = new Set();
  for (const id of ids) {
   const toggle = page.locator(arabic ? `#arh-mega-${id} summary` : `[aria-controls="et-sub-${id}"]`);
   const panel = page.locator(arabic ? `#arh-mega-${id} .arh-mega-panel` : `#et-sub-${id}`);
   await toggle.focus();
   await page.keyboard.press('Enter');
   await expect(panel).toBeVisible();
   const links = panel.locator('a[href]');
   expect(await links.count()).toBeGreaterThanOrEqual(arabic ? 9 : 6);
   for (const link of await links.all()) {
    const href = await link.getAttribute('href');
    destinations.add(href);
    if (arabic && !href.startsWith('/ar')) {
     await expect(link).toHaveAttribute('hreflang','fr');
     await expect(link).toContainText('بالفرنسية');
    }
   }
   await page.keyboard.press('Tab');
   await expect(links.first()).toBeFocused();
   const box = await panel.boundingBox();
   expect(box.x).toBeGreaterThanOrEqual(0);
   expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
   await page.keyboard.press('Escape');
   await expect(panel).toBeHidden();
   await expect(toggle).toBeFocused();
  }
  if (mobile) {
   await page.keyboard.press('Escape');
   await expect(menu).toHaveAttribute('aria-expanded','false');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  const linkResults = await Promise.all([...destinations].map(async href => {
   const url = new URL(href, base);
   const response = await request.get(url.href);
   return {href, status:response.status(), found:!url.hash || (await response.text()).includes(`id="${url.hash.slice(1)}"`)};
  }));
  for (const {href, status, found} of linkResults) {
   expect(status, href).toBe(200);
   expect(found, href).toBe(true);
  }
 });
}

for (const width of [390, 1241, 1440]) {
 test(`mega-menu — switch languages from the header at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height:900});
  for (const [from, to, language] of [['/','/index-en','en'], ['/index-en','/ar','ar'], ['/ar','/','fr']]) {
   await page.goto(new URL(from, base).href, {waitUntil:'load'});
   await page.evaluate(() => document.querySelector('#et-consent')?.remove());
   if (width < 1241) await page.locator(from === '/ar' ? '#arh-tog' : '#navTog').click();
   const scope = from === '/ar' ? 'header.arh .arh-lang' : width < 1241 ? '#nav .nx-util-m' : '#nav .et-utility-bar';
   const link = page.locator(`${scope} a[href="${to}"]:visible`);
   const cta = page.locator(from === '/ar' ? 'header.arh .arh-cta' : width < 1241 ? '#nav .nx-util-m .cta' : '#nav .et-utility-bar .nx-invest');
   await expect(cta).toBeVisible();
   const action = await cta.boundingBox();
   expect(action.x).toBeGreaterThanOrEqual(0);
   expect(action.x + action.width).toBeLessThanOrEqual(width + 1);
   await expect(link).toHaveCount(1);
   const box = await link.boundingBox();
   expect(box.x).toBeGreaterThanOrEqual(0);
   expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
   await link.click();
   await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+language+'(?:-|$)'));
  }
 });
}
