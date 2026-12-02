const {test,expect}=require('@playwright/test');
const base=process.env.SITE_URL||'https://enertchad.com/';
async function open(page,path){await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});const refuse=page.locator('#et-consent button').filter({hasText:/Refuser|Refuse/});if(await refuse.isVisible())await refuse.click();}
async function themes(page,name,lang,width){
  for(const theme of ['light','dark']){
    const toggle=page.locator('#etThemeHdr');
    if((await toggle.getAttribute('aria-pressed'))!==(theme==='dark'?'true':'false'))await toggle.click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.screenshot({path:`artifacts/visual-${name}-${lang}-${width}-${theme}.png`});
  }
}
for(const en of [false,true])for(const width of [320,1440]){
  test(`mobile navigation — visual priorities ${en?'en':'fr'} ${width}`,async({browser})=>{
    test.setTimeout(120000);
    const page=await browser.newPage({viewport:{width,height:900}});
    const lang=en?'en':'fr',suffix=en?'-en':'';
    await open(page,en?'/boutique/en/clients':'/boutique/clients');
    // Both themes keep the primary action legible. Since the button audit of 22 November 2026 it carries no arrow
    // (internal anchor): any remaining decoration must share the label colour.
    for(const theme of ['light','dark']){
      const toggle=page.locator('.et-theme-hdr');
      if((await toggle.getAttribute('aria-pressed'))!==(theme==='dark'?'true':'false'))await toggle.click();
      const colors=await page.locator('.ec-primary').evaluate(e=>{const s=e.querySelector('span');return {label:getComputedStyle(e).color,arrow:s?getComputedStyle(s).color:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor}});
      expect(colors.arrow).toBe(colors.label);
      expect(colors.label).not.toBe(colors.bg);
      await page.screenshot({path:`artifacts/visual-clients-${lang}-${width}-${theme}.png`});
    }
    if(width===320){
      for(const path of [en?'/atlas-en':'/atlas/',en?'/boutique/en/clients':'/boutique/clients']){
        await open(page,path);
        const summary=page.locator('#nav details.et-al-tog > summary');
        await expect(summary).toHaveAttribute('aria-label','Menu');
        await expect(summary.locator('.bz')).toHaveCount(3);
        await summary.click();await expect(page.locator('#nav details.et-al-tog')).toHaveAttribute('open','');
        await page.keyboard.press('Escape');await expect(page.locator('#nav details.et-al-tog')).not.toHaveAttribute('open','');
      }
    }
    await open(page,en?'/pole-amont-en':'/amont/');
    await expect(page.locator('.pp-sub a')).toHaveCount(5);
    const folds=page.locator('[data-upstream-details] > details');await expect(folds).toHaveCount(3);
    // 1er décembre 2026 (lot 3, #374) : l'offre technique de l'Amont est rangée dans le détail replié ; on ouvre d'abord sa rubrique.
    const parent=page.locator('details[data-detail-fold]').filter({has:page.locator('[data-upstream-details]')});
    if(await parent.count()&&!(await parent.first().getAttribute('open')!==null))await parent.first().locator('> summary').click();
    for(let i=0;i<3;i++){
      await expect(folds.nth(i)).not.toHaveAttribute('open','');
      await folds.nth(i).locator('summary').click();
      await expect(folds.nth(i).locator('li').first()).toBeVisible();
      await folds.nth(i).locator('summary').press('Space');
      await expect(folds.nth(i)).not.toHaveAttribute('open','');
    }
    await page.locator('.pp-sub a[href="#offre"]').click();
    await page.locator('#offre').scrollIntoViewIfNeeded();
    await themes(page,'upstream',lang,width);
    // 1er décembre 2026 (lot 3, #374) : les liens d'action de l'offre technique passent sous les offres (#solutions).
    const enquiry=page.locator('#solutions a[href*="activite=amont"]').first();
    await expect(enquiry).toHaveAttribute('href',new RegExp(`^/contact${suffix}\\?activite=amont.*#ctForm$`));
    await open(page,'/contact'+suffix);
    const hero=page.locator('#top-pole');expect((await hero.boundingBox()).height).toBeLessThan(700);
    await expect(hero.locator('a[href="#ctForm"]')).toBeVisible();
    await themes(page,'contact',lang,width);
    await hero.locator('a[href="#ctForm"]').click();
    await expect(page).toHaveURL(/#ctForm$/);
    await expect(page.locator('#ctForm')).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await open(page,en?'/pole-enerconseils-en':'/enerconseils/');
    const img=page.locator('#top-pole img.pp-hero-img');
    await expect(img).toHaveAttribute('src',/collection-20261117\/engineering-1400\.webp$/);
    await expect(img).toHaveAttribute('alt',en?/engineering drawings/:/plans d’ingénierie/);
    expect(await img.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
    await themes(page,'engineering',lang,width);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.close();
  });
}
