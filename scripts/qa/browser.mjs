import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base='http://127.0.0.1:4173';
const routes=['/','/index-en','/ar','/boutique/','/boutique/en/','/atlas/','/atlas-en','/boutique/clients','/boutique/en/clients'];
const sizes=[[390,844],[768,1024],[1440,900]];
await mkdir('qa-results/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[];
const coverage=[];
const heroPriority=[];
const homeRoutes=['/','/index-en','/ar'];
async function consentBoxGeometry(page){
 await page.waitForFunction(()=>{
  const b=document.querySelector('#et-consent'),bar=document.getElementById('nezBar')||document.getElementById('arBar');
  if(!b||b.hidden||!b.getBoundingClientRect().height)return false;
  const nh=bar&&innerWidth<=768?bar.getBoundingClientRect().height:0,r=b.getBoundingClientRect(),st=document.documentElement.style;
  return st.getPropertyValue('--et-nez-h')===Math.round(nh)+'px'&&
   st.getPropertyValue('--et-consent-h')===Math.round(nh+r.height+8)+'px'&&Math.abs(r.bottom-(innerHeight-nh))<=1.5;
 },null,{timeout:10000});
 return page.evaluate(()=>{
  const b=document.querySelector('#et-consent'),r=b.getBoundingClientRect(),st=document.documentElement.style;
  return {width:innerWidth,bar:st.getPropertyValue('--et-nez-h'),reserved:st.getPropertyValue('--et-consent-h'),bannerHeight:r.height,bottom:innerHeight-r.bottom};
 });
}
try {
 for(const route of routes) for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  await context.route('**/*', route => { const url=new URL(route.request().url()); return url.origin===base || ['data:','blob:'].includes(url.protocol) ? route.continue() : route.abort(); });
  const page=await context.newPage();
  const errors=[],analyticsRequests=[];
  page.on('request',r=>{if(/(?:googletagmanager\.com|google-analytics\.com)/.test(new URL(r.url()).hostname))analyticsRequests.push(r.url());});
  await page.coverage.startCSSCoverage({resetOnNavigation:false});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
  const name=(route.replaceAll('/','-').replace(/^-|-$/g,'')||'home')+'-'+width;
  try{
   const response=await page.goto(base+route,{waitUntil:'load',timeout:45000});
   await page.evaluate(()=>document.fonts.ready);
   const consentGeometry=homeRoutes.includes(route)?{initial:await consentBoxGeometry(page)}:null;
   const metrics=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,canonical:document.querySelector('link[rel=canonical]')?.href||null,overflow:document.documentElement.scrollWidth>innerWidth+2}));
   // Preserve the unscrolled first-load evidence. The fullPage screenshot
   // alone does not guarantee that native lazy pictures below the fold are
   // decoded. Capture a separate, deterministic Vision section afterwards.
   await page.screenshot({path:'qa-results/screenshots/'+name+'.png',fullPage:true,animations:'disabled',timeout:30000});
   let visionBackground=null,scrollRegression=null;
   if(route==='/'||route==='/index-en'){
    const mobile=width===390;
    await page.evaluate(()=>window.scrollTo({top:600,behavior:'instant'}));
    await page.waitForFunction(m=>document.querySelector('#nav').classList.contains('scrolled')&&(!m||document.querySelector('#nezBar').classList.contains('nez-cache')),mobile,{timeout:10000});
    const image=page.locator('#vision img.im-bg');
    if(await image.count()!==1)throw Error('Vision must have exactly one background picture');
    await image.scrollIntoViewIfNeeded({timeout:10000});
    await page.waitForFunction(()=>{const img=document.querySelector('#vision img.im-bg');return img?.complete&&img.naturalWidth>0},null,{timeout:15000});
    visionBackground=await image.evaluate(async img=>{
      await img.decode();
      const css=getComputedStyle(img),r=img.getBoundingClientRect();
      return {src:img.currentSrc,complete:img.complete,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,
        display:css.display,visibility:css.visibility,opacity:css.opacity,width:r.width,height:r.height};
    });
    if(!visionBackground.width||!visionBackground.height||visionBackground.display==='none'||visionBackground.visibility==='hidden'||Number(visionBackground.opacity)===0)
      throw Error('Vision image decoded but not displayed: '+JSON.stringify(visionBackground));
    await page.locator('#vision').screenshot({path:'qa-results/screenshots/'+name+'-vision-loaded.png',animations:'disabled',timeout:30000});
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForFunction(m=>!document.querySelector('#nav').classList.contains('scrolled')&&(!m||!document.querySelector('#nezBar').classList.contains('nez-cache')),mobile,{timeout:10000});
    scrollRegression={top:true,down:true,backToTop:true,mobileBar:mobile?'hidden on downward scroll, restored at top':null};
   }
   if(consentGeometry){
    if(width===390){
     await page.setViewportSize({width:900,height});consentGeometry.desktopResize=await consentBoxGeometry(page);
     await page.setViewportSize({width,height});consentGeometry.mobileResize=await consentBoxGeometry(page);
    }
    const consent=page.locator('#et-consent'),settings=page.locator('#et-consent-settings');
    await consent.locator('button').first().click();
    await page.waitForFunction(()=>document.getElementById('et-consent').hidden&&window.etAudienceConsent.status()==='denied');
    await settings.click();consentGeometry.reopened=await consentBoxGeometry(page);
    if(!(await consent.locator('button').first().evaluate(b=>document.activeElement===b)))throw Error('Consent reopen must focus the first choice');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.getElementById('et-consent').hidden&&document.activeElement===document.getElementById('et-consent-settings'));
    if(analyticsRequests.length||await page.locator('#et-gtm').count())throw Error('Analytics loaded without acceptance');
    consentGeometry.refused=true;consentGeometry.focusRestored=true;consentGeometry.analyticsRequests=analyticsRequests.length;
   }
   const css=await page.coverage.stopCSSCoverage();
   coverage.push({route,width,styles:css.map(({url,text,ranges})=>({url,total:text.length,used:ranges.reduce((sum,r)=>sum+r.end-r.start,0)}))});
   results.push({route,width,status:response?.status(),finalUrl:page.url(),...metrics,visionBackground,scrollRegression,consentGeometry,errors});
  }catch(e){results.push({route,width,errors:[...errors,e.message]});}
  finally{await context.close();}
 }
 // True mobile emulation matters: the preload scanner must see the viewport
 // meta before selecting the responsive image. A desktop viewport merely
 // resized to 390px would not catch the wrong 1400w + 800w double download.
 for (const route of ['/', '/index-en', '/ar']) {
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:1.75,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const images=[],styles=[],errors=[];
  await context.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   return (u.origin===base&&['GET','HEAD'].includes(q.method()))||['data:','blob:'].includes(u.protocol) ? r.continue() : r.abort();
  });
  const page=await context.newPage();
  page.on('request',r=>{if(/\/refining-(320|480|800|1400)\.(avif|webp)$/.test(r.url())) images.push(r.url());if(/\.css(?:\?|$)/.test(r.url()))styles.push(r.url());});
  page.on('pageerror',e=>errors.push(e.message));
  try {
   await page.goto(base+route,{waitUntil:'load',timeout:45000});
   await page.waitForFunction(()=>{const i=document.querySelector('img.et-hero-bg');return i?.complete&&i.naturalWidth>0;});
   const m=await page.evaluate(()=>{
    const i=document.querySelector('img.et-hero-bg'), link=document.querySelector('#et-bg-hero-preload'), viewport=document.querySelector('meta[name="viewport"]');
    const hints=[...document.querySelectorAll('head link[data-et-home-css-preload]')];
    const sheets=[...document.querySelectorAll('head link[rel="stylesheet"]')];
    const routeInline=[...document.querySelectorAll('head style[data-et-home-route-inline]')];
    const inline=document.querySelector('head style[data-et-home-css-inline]');
    return {width:innerWidth,dpr:devicePixelRatio,src:i.currentSrc,loading:i.loading,priority:i.fetchPriority,cssPreload:hints.length,
      cssHint:hints.map(h=>({href:h.href,rel:h.rel,as:h.as,marker:h.dataset.etHomeCssPreload,ordered:!!(link.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_FOLLOWING)&&sheets.every(s=>!!(h.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING))})),
      cssInline:inline?{hash:inline.dataset.etHomeCssInline,applied:!!inline.sheet&&inline.sheet.cssRules.length>0,afterSheets:sheets.every(s=>!!(s.compareDocumentPosition(inline)&Node.DOCUMENT_POSITION_FOLLOWING))}:null,
      routeInline:routeInline.map(s=>({group:s.dataset.etHomeRouteCss,hash:s.dataset.etHomeRouteInline,applied:!!s.sheet&&s.sheet.cssRules.length>0,ordered:sheets.every(x=>!!(x.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING))&&!!(s.compareDocumentPosition(inline)&Node.DOCUMENT_POSITION_FOLLOWING)})),
      cssStyles:sheets.map(s=>({href:s.href,group:s.getAttribute('data-et-home-route-css'),applies:!!s.sheet,timings:performance.getEntriesByName(s.href,'resource').map(e=>({bytes:e.transferSize}))})),
      viewportBeforeHint:!!(viewport.compareDocumentPosition(link)&Node.DOCUMENT_POSITION_FOLLOWING),
      timings:performance.getEntriesByName(i.currentSrc,'resource').map(e=>({startMs:e.startTime,endMs:e.responseEnd,bytes:e.transferSize,initiator:e.initiatorType}))};
   });
   const cssPass=(route==='/ar'?m.cssPreload===0&&m.cssInline===null:m.cssPreload===1&&m.cssHint[0].href===m.cssStyles[0]?.href&&m.cssHint[0].rel==='preload'&&m.cssHint[0].as==='style'&&m.cssHint[0].marker==='combined'&&m.cssHint[0].ordered&&
      !!m.cssInline?.applied&&m.cssInline.afterSheets&&/^[a-f0-9]{12}$/.test(m.cssInline.hash)&&m.cssStyles.length===1&&m.cssStyles[0].group==='bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css'&&/\/home-route-blocking\.css\?v=[a-f0-9]{12}$/.test(m.cssStyles[0].href)&&!styles.some(u=>/home-route-(?:bundle_head_b2|premium-chrome)\.css/.test(u))&&m.routeInline.map(s=>s.group).join('|')==='home-2026.css|immersif-2026.css'&&m.routeInline.every(s=>s.applied&&s.ordered&&/^[a-f0-9]{12}$/.test(s.hash))&&!styles.some(u=>/home-route-(?:home-2026|immersif-2026)\.css/.test(u))&&
      !styles.some(u=>u.includes('home-signature-2027.css'))&&m.cssStyles.every(s=>s.applies&&styles.filter(u=>u===s.href).length===1&&s.timings.filter(t=>t.bytes>0).length===1));
   heroPriority.push({route,...m,requests:images,cssRequests:styles,cssPass,errors,passed:cssPass&&m.width===412&&m.loading==='eager'&&m.priority==='high'&&m.viewportBeforeHint&&images.length===1&&images[0]===m.src&&!errors.length});
  } catch(e){heroPriority.push({route,requests:images,errors:[...errors,e.message],passed:false});}
  finally{await context.close();}
 }
}finally{await browser.close();await writeFile('qa-results/browser.json',JSON.stringify(results,null,2));await writeFile('qa-results/css-coverage.json',JSON.stringify(coverage,null,2));await writeFile('qa-results/hero-priority-mobile.json',JSON.stringify(heroPriority,null,2));}
if(results.some(r=>r.status!==200||r.overflow||r.errors.length||!r.title)||heroPriority.length!==3||heroPriority.some(r=>!r.passed))process.exitCode=1;
