const { test, expect } = require('@playwright/test');

// 2 décembre 2026 (QA images, demande du DG) : aucune photo posée sur une autre photo.
// Depuis les images réalistes (30 novembre), le dessin au trait placé à côté de la carte en verre des scènes « conviction »
// devenait une seconde photo sur la photo de fond (EnerConseils, GreenTech, EnerTech, TchadiTude, FR et EN) ;
// lib/immersif-poles.js retire désormais cette figure. Relevé du même jour sur les 293 pages du plan du site, 390 et 1440 px :
// 8 pages en défaut avant correctif, 0 après. Ce contrat garde les pages d'entrée des pôles et quelques gabarits à scène.

const base = process.env.SITE_URL || 'https://enertchad.com/';
const pages = ['/amont/', '/intermediaire/', '/aval/', '/petrochimie/', '/transition-energetique/', '/technologies/', '/academie/', '/enerconseils/',
  '/pole-amont-en', '/pole-intermediaire-en', '/pole-aval-en', '/pole-enerchimie-en', '/energy-transition-en', '/technologies-en',
  '/academie-en', '/engineering-services-en', '/gouvernance', '/boutique/clients', '/petrochimie/raffinage', '/carrieres', '/cadre-hse'];

for (const width of [390, 1440]) test(`mobile navigation — secondary scene artwork and frame ${width}`, async ({browser}) => {
  test.setTimeout(180000);
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const path of ['/journal-former-avant-extraire','/journal-former-avant-extraire-en','/journal-criblage-eor','/journal-criblage-eor-en','/gouvernance','/gouvernance-en','/amont/developpement','/amont/developpement-en','/aval/reseau','/aval/reseau-en','/enerconseils/','/engineering-services-en']){
    await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});
    if (path.startsWith('/journal-')) {
      const image = page.locator('.im-journal [data-journal-visual] img');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(element => element.complete && element.naturalWidth > 0)).toBe(true);
      const frame = await image.boundingBox();
      expect(frame.width / frame.height, path).toBeCloseTo(16 / 10, 1);
      const firstLetter = page.locator('.im-journal .jbody>p').first();
      expect(await firstLetter.evaluate(element => getComputedStyle(element, '::first-letter').color), path).toBe('rgb(232, 205, 127)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
      continue;
    }
    const images=page.locator('picture[data-et-bg-portrait]>img');
    expect(await images.count(),path).toBeGreaterThan(0);
    for(const image of await images.all()){
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
      const frame=await image.evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('section').getBoundingClientRect();return{src:e.currentSrc,width:r.width,sceneWidth:s.width,height:r.height,sceneHeight:s.height,position:getComputedStyle(e).position,wrapper:getComputedStyle(e.parentElement).display,photoRatio:e.naturalWidth/e.naturalHeight}});
      expect(frame.wrapper).toBe('contents');
      expect(frame.position).toBe('absolute');
      expect(Math.abs(frame.width-frame.sceneWidth),path).toBeLessThan(2);
      expect(Math.abs(frame.height-Math.min(frame.sceneHeight,900)),path).toBeLessThan(2);
      expect(frame.src,path).toMatch(width===390?/-m720\.(avif|webp)$/:/-(800|1400)\.webp$/);
      if(width===390)expect(frame.photoRatio).toBeLessThan(1);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path).toBe(true);
  }
  await page.close();
});

for (const width of [390, 1440]) {
  test(`images — no photo over another photo at ${width}px`, async ({ browser }) => {
    test.setTimeout(240000);
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const faults = [];
    for (const path of pages) {
      await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 45000 });
      const found = await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise(r => setTimeout(r, 300));
        window.scrollTo(0, 0);
        const photo = i => /\/assets\/img\/collection-/.test(i.currentSrc || i.src || '');
        const visible = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 40 && r.height > 40 && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05; };
        const share = (a, b) => { const r = a.getBoundingClientRect(), q = b.getBoundingClientRect(); const x = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)), y = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)); return x * y / (r.width * r.height); };
        const all = [...document.querySelectorAll('img')].filter(i => photo(i) && visible(i));
        const backs = all.filter(i => i.matches('.im-bg, .vi-band-img, .pp-hero-img, [aria-hidden="true"]'));
        const content = all.filter(i => !backs.includes(i) && i.closest('main'));
        const out = [];
        for (const c of content) {
          for (const b of backs) if (share(c, b) > 0.15) out.push(`${(c.currentSrc || '').split('/').pop()} sur ${(b.currentSrc || '').split('/').pop()}`);
          for (const d of content) if (d !== c && c.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING && share(c, d) > 0.15) out.push(`${(c.currentSrc || '').split('/').pop()} et ${(d.currentSrc || '').split('/').pop()}`);
        }
        return out;
      });
      for (const f of found) faults.push(`${path} : ${f}`);
    }
    expect(faults, 'photos superposées').toEqual([]);
    await page.close();
  });
}

for (const width of [320,390,600,1440]) test(`mobile navigation — home background portraits and readable copy ${width}`,async({browser})=>{
  test.setTimeout(120000);
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const path of ['/','/index-en']){
    await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});
    for(const dark of [false,true]){
      if(await page.locator('#etThemeHdr').getAttribute('aria-pressed')!==String(dark))await page.locator('#etThemeHdr').click();
      for(const id of ['vision','impact','contact-accueil']){
        const section=page.locator('#'+id),image=section.locator('picture[data-et-bg-portrait]>img');
        await section.locator('h2').click();
        await expect.poll(()=>image.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
        const frame=await image.evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('section').getBoundingClientRect(),c=getComputedStyle(e);return{src:e.currentSrc,width:r.width,height:r.height,sceneWidth:s.width,sceneHeight:s.height,position:c.position,focus:c.objectPosition}});
        expect(Math.abs(frame.width-frame.sceneWidth),path+' '+id).toBeLessThan(2);
        expect(Math.abs(frame.height-Math.min(frame.sceneHeight,900)),path+' '+id).toBeLessThan(2);
        expect(frame.position).toBe('absolute');
        expect(frame.src).toMatch(width<=900?/-m720\.(avif|webp)$/:/-(800|1400)\.webp$/);
        if(width<=900)expect(frame.focus).toBe('50% 50%');
      }
      expect(await page.locator('#impact .hm-flag').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(14);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      if(width<=900){
        const hero=await page.locator('.et-hero-bg').evaluate(e=>{const r=e.getBoundingClientRect(),copy=e.closest('header').querySelector('.et-inner').getBoundingClientRect();return{ratio:r.width/r.height,photoTop:r.top,copyBottom:copy.bottom}});
        expect(hero.ratio).toBeCloseTo(16/9,1);expect(hero.photoTop).toBeGreaterThanOrEqual(hero.copyBottom-2);
      }
    }
  }
  await page.close();
});
