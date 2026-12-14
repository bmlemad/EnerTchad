const {test,expect}=require('@playwright/test');
const base=process.env.SITE_URL||'https://enertchad.com/';
// 23 novembre 2026 (décision du DG) : les quatre segments reprennent les dessins au trait ; voir le test suivant.
const routes=[['/transition-energetique/','/energy-transition-en','transition']];
for(const en of [false,true])for(const width of [320,1440])test(`mobile navigation — conceptual image collection ${en?'en':'fr'} ${width}`,async({browser})=>{
  test.setTimeout(180000);
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const [fr,english,key] of routes){
    await page.goto(new URL(en?english:fr,base).href,{waitUntil:'networkidle'});
    const refuse=page.locator('#et-consent button').filter({hasText:/Refuser|Refuse/});if(await refuse.isVisible())await refuse.click();
    const image=page.locator(`#top-pole [data-et-collection="${key}"] img`);
    await expect(image).toBeVisible();
    expect(await image.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
    await expect(image).toHaveAttribute('alt',en?/Conceptual illustration/:/Illustration de synthèse/);
    const actual=await image.evaluate(e=>e.currentSrc);
    expect(actual).toMatch(new RegExp(`${key}-(800|1400)\\.(webp|avif)`)); // 12 décembre 2026 : depuis le lot 6 du QA mobile (#606), l'image est servie en AVIF, WebP en repli
    if(width===320){
      const photo=await image.boundingBox();
      expect(Math.abs(photo.width/photo.height-16/9)).toBeLessThan(.02);
      const copy=await page.locator('#top-pole>.pp-wrap').first().boundingBox();
      expect(photo.y).toBeGreaterThanOrEqual(copy.y+copy.height-1);
    }
    await expect(page.locator('[data-et-image-credit] a')).toHaveAttribute('href',`/credits-photos${en?'-en':''}#collection-20261117`);
    for(const dark of [false,true]){
      const toggle=page.locator('#etThemeHdr');
      if((await toggle.getAttribute('aria-pressed'))!==(dark?'true':'false'))await toggle.click();
      await expect(page.locator('#top-pole h1')).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      await page.screenshot({path:`artifacts/collection-${key}-${en?'en':'fr'}-${width}-${dark?'dark':'light'}.png`});
    }
  }
  await page.goto(new URL(en?'/boutique/en/clients':'/boutique/clients',base).href,{waitUntil:'networkidle'});
  const clientImage=page.locator('[data-et-collection="clients"]');
  await clientImage.scrollIntoViewIfNeeded();
  await expect(clientImage).toBeVisible();
  await expect.poll(()=>clientImage.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
  // A contained landscape image left most of the tall mobile scene blank.
  for(const dark of [false,true]){
    const toggle=page.locator('.et-theme-hdr');
    if((await toggle.getAttribute('aria-pressed'))!==(dark?'true':'false'))await toggle.click();
    await expect(clientImage).toHaveCSS('object-fit','cover');
    // 30 novembre 2026 (#349) : la photo ne dépasse jamais 900 px de haut ; elle couvre la scène jusqu'à ce plafond.
    const frame=await clientImage.evaluate(e=>{const i=e.getBoundingClientRect(),s=e.closest('.im-scene').getBoundingClientRect();return{imageWidth:i.width,imageHeight:i.height,sceneWidth:s.width,sceneHeight:Math.min(s.height,parseFloat(getComputedStyle(e).maxHeight)||Infinity)};});
    expect(Math.abs(frame.imageWidth-frame.sceneWidth)).toBeLessThanOrEqual(2);
    expect(Math.abs(frame.imageHeight-frame.sceneHeight)).toBeLessThanOrEqual(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.screenshot({path:`artifacts/collection-clients-${en?'en':'fr'}-${width}-${dark?'dark':'light'}.png`,animations:'disabled'});
  }
  await expect(page.locator('.ec-hero h1')).toBeVisible();
  await page.goto(new URL('/credits-photos'+(en?'-en':''),base).href,{waitUntil:'networkidle'});
  await expect(page.locator('#collection-20261117 .cr-item')).toHaveCount(7);
  await expect(page.locator('#collection-20261117')).toContainText(en?'AI-generated':'générées par IA');
  await page.close();
});

// 30 novembre 2026 (décision du DG : « utilise uniquement les images réalistes », #349) : les quatre segments ouvrent sur une
// illustration de synthèse réaliste (remplace les dessins au trait du 23 novembre), avec la mention « générée par IA ».
for(const path of ['/amont/','/pole-amont-en','/intermediaire/','/pole-intermediaire-en','/petrochimie/','/pole-enerchimie-en','/aval/','/pole-aval-en','/ingenierie-services','/engineering-services-en'])test(`mobile navigation — segment hero uses a realistic illustration ${path}`,async({page})=>{
  await page.goto(new URL(path,base).href,{waitUntil:'load'});
  await expect(page.locator('[data-et-image-credit]')).toHaveCount(1);
  const src=await page.locator('#top-pole img').first().evaluate(e=>e.currentSrc||e.src);
  expect(src).toMatch(/\/assets\/img\/poles-20261211\/[^/]+\.avif$/);
  expect(src).not.toMatch(/\/assets\/img\/p\//);
});
