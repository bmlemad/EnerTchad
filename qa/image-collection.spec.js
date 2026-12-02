const {test,expect}=require('@playwright/test');
const base=process.env.SITE_URL||'https://enertchad.com/';
// 23 novembre 2026 (décision du DG) : les quatre segments reprennent les dessins au trait ; voir le test suivant.
const routes=[['/enerconseils/','/pole-enerconseils-en','engineering'],['/greentech/','/pole-greentech-en','transition']];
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
    expect(actual).toContain(width===320?`${key}-m720.avif`:`${key}-1400.webp`);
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
    // 30 novembre 2026 (décision du DG, premium-chrome.css) : une image de fond n'occupe plus que la hauteur d'un écran
    // (au moins 640 px) et s'efface en fondu dans la section ; elle couvre toute la largeur et part du haut de la scène.
    const frame=await clientImage.evaluate(e=>{const i=e.getBoundingClientRect(),s=e.closest('.im-scene').getBoundingClientRect();return{top:i.top-s.top,imageWidth:i.width,imageHeight:i.height,sceneWidth:s.width,sceneHeight:s.height,cap:Math.max(innerHeight,640),mask:getComputedStyle(e).maskImage||getComputedStyle(e).webkitMaskImage};});
    expect(Math.abs(frame.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(frame.imageWidth-frame.sceneWidth)).toBeLessThanOrEqual(2);
    expect(Math.abs(frame.imageHeight-Math.min(frame.sceneHeight,frame.cap))).toBeLessThanOrEqual(2);
    expect(frame.mask).toContain('linear-gradient');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.screenshot({path:`artifacts/collection-clients-${en?'en':'fr'}-${width}-${dark?'dark':'light'}.png`,animations:'disabled'});
  }
  await expect(page.locator('.ec-hero h1')).toBeVisible();
  await page.goto(new URL('/credits-photos'+(en?'-en':''),base).href,{waitUntil:'networkidle'});
  await expect(page.locator('#collection-20261117 .cr-item')).toHaveCount(7);
  await expect(page.locator('#collection-20261117')).toContainText(en?'AI-generated':'générées par IA');
  await page.close();
});

// 23 novembre 2026 : les quatre segments ouvraient sur un dessin au trait. 30 novembre 2026 (décision du DG, « utilise uniquement
// les images réalistes », lib/realistic-images.js) : le dessin est remplacé au build par l'illustration de synthèse du sujet,
// avec la mention « illustration de synthèse générée par IA » et le lien vers les crédits.
for(const path of ['/amont/','/pole-amont-en','/intermediaire/','/pole-intermediaire-en','/petrochimie/','/pole-enerchimie-en','/aval/','/pole-aval-en'])test(`mobile navigation — segment hero uses a realistic illustration ${path}`,async({page})=>{
  await page.goto(new URL(path,base).href,{waitUntil:'load'});
  const en=/-en$/.test(path);
  const src=await page.locator('#top-pole img').first().evaluate(e=>e.currentSrc||e.src);
  expect(src).toMatch(/\/assets\/img\/collection-(20261117|20261125)\//);
  expect(src).not.toMatch(/\/assets\/img\/p\//);
  await expect(page.locator('[data-et-image-credit] a').first()).toHaveAttribute('href',new RegExp(`^/credits-photos${en?'-en':''}#collection-(20261117|20261125)$`));
});
