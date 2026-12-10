const { test, expect } = require('@playwright/test');
const base = process.env.SITE_URL || 'https://enertchad.com/';
const open = (page, path) => page.goto(new URL(path, base).href, {waitUntil:'load'});

for (const [path, menu, href] of [
  ['/','#navTog','/boutique/clients'],
  ['/index-en','#navTog','/boutique/en/clients'],
  ['/ar','#arh-tog','/boutique/clients']
]) {
  test(`mobile navigation — direct client shortcut ${path}`, async ({page}) => {
    await page.setViewportSize({width:390,height:900});
    await open(page,path);
    await page.evaluate(()=>document.querySelector('#et-consent')?.remove());
    await page.locator(menu).click();
    const shortcut=page.locator(path==='/ar'?'.arh-client-shortcut a':'.et-mobile-client');
    await expect(shortcut).toBeVisible();
    await expect(shortcut).toHaveAttribute('href',href);
    if(path==='/ar')await expect(shortcut).toHaveAttribute('hreflang','fr');
    await shortcut.click();
    await expect(page).toHaveURL(new URL(href,base).href);
  });
}

for (const path of ['/','/index-en']) {
  test(`forms, anchors and interactive — visible map reset label is in the accessible name ${path}`, async ({page}) => {
    await open(page,path);
    const reset=page.locator('button[data-map-action="reset"]').first();
    const text=(await reset.textContent()).trim();
    expect(text).not.toBe('');
    expect(await reset.getAttribute('aria-label')).toContain(text);
  });
}

for (const path of ['/contact','/contact-en']) {
  test(`forms, anchors and interactive — Contact loads its layout before first paint ${path}`, async ({page}) => {
    await open(page,path);
    const sheets=page.locator('head link[rel="stylesheet"][href*="/assets/chrome/"]');
    expect(await sheets.count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('head link[data-et-defer]')).toHaveCount(0);
    const form=page.locator('#ctForm');
    await expect(form).toBeVisible();
    await expect(form.locator('[type="submit"]')).toBeVisible();
  });

  for (const width of [390, 1024, 1440]) {
    test(`forms, anchors and interactive — Contact stays in place with late navigation ${path} at ${width}px`, async ({page}) => {
      await page.setViewportSize({width,height:900});
      let releaseNavigation;
      const navigationReady = new Promise(resolve => { releaseNavigation = resolve; });
      await page.route('**/u_cd226c00eb4b.js*', async route => {
        await navigationReady;
        await route.continue();
      });

      const positions = () => page.evaluate(() => {
        const bottom = document.querySelector('#nav').getBoundingClientRect().bottom;
        const top = selector => document.querySelector(selector).getBoundingClientRect().top;
        return {
          bottom,
          heading: top('#top-pole h1'),
          action: top('#top-pole a[href="#ctForm"]'),
          scope: top('#commercial-scope')
        };
      });

      let before;
      try {
        await page.goto(new URL(path, base).href, {waitUntil:'commit'});
        await expect(page.locator('footer.pft')).toBeAttached();
        await page.waitForFunction(() =>
          [...document.querySelectorAll('link[rel="stylesheet"]')].every(link => link.sheet)
        );
        // Resolve layout so the font set includes the faces used by the complete page.
        await positions();
        await page.evaluate(() => document.fonts.ready.then(() => {}));
        before = await positions();
        expect(before.heading).toBeGreaterThan(before.bottom);
      } finally {
        releaseNavigation();
      }

      await page.waitForLoadState('load');
      await expect.poll(() => page.evaluate(() =>
        parseInt(document.documentElement.style.getPropertyValue('--nav-h'), 10)
      )).toBe(Math.round(before.bottom));
      const after = await positions();
      for (const element of ['heading', 'action', 'scope']) {
        expect(Math.abs(after[element] - before[element]), element).toBeLessThanOrEqual(1);
      }
    });
  }
}

test('forms, anchors and interactive — mobile footer controls meet text contrast in both themes', async ({page}) => {
  await page.setViewportSize({width:390,height:900});
  await open(page,'/ingenierie-services');
  const buttons=page.locator('footer.pft .pft-acc-btn');
  expect(await buttons.count()).toBeGreaterThanOrEqual(2);
  for(const light of [true,false]){
    await page.evaluate(light=>document.documentElement.classList.toggle('et-plight',light),light);
    const contrasts=await buttons.evaluateAll(nodes=>{
      const l=s=>s.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
        .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      return nodes.map(n=>{
        const colors=[l(getComputedStyle(n).backgroundColor),l(getComputedStyle(n.querySelector('span')).color)].sort((a,b)=>b-a);
        return (colors[0]+.05)/(colors[1]+.05);
      });
    });
    for(const value of contrasts)expect(value).toBeGreaterThanOrEqual(4.5);
  }
});

test('forms, anchors and interactive — duplicate URLs redirect to their canonical pages', async ({request}) => {
  for(const [alias, canonical] of [
    ['/index','/'],['/ingenierie-services/','/ingenierie-services'],['/index-en/','/index-en'],
    ['/ar/','/ar'],['/societe/','/societe'],['/contact/','/contact'],
    ['/atlas/infrastructures-en/','/atlas/infrastructures-en'],['/carnets/','/carnets']
  ]){
    const response=await request.get(new URL(alias,base).href,{maxRedirects:0});
    expect(response.status(),alias).toBe(308);
    expect(new URL(response.headers().location,base).pathname,alias).toBe(canonical);
  }
  for(const directory of ['/atlas/','/amont/','/petrochimie/']){
    const response=await request.get(new URL(directory,base).href,{maxRedirects:0});
    expect(response.status(),directory).toBe(200);
  }
});
