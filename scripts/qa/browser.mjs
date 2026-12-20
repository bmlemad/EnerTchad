import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base='http://127.0.0.1:4173';
const routes=['/','/ar','/boutique/','/boutique/en/','/atlas/','/atlas-en','/boutique/clients','/boutique/en/clients'];
const sizes=[[390,844],[768,1024],[1440,900]];
await mkdir('qa-results/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[];
const coverage=[];

// Consent banner remains visible in these fresh contexts; no consent is submitted.
const consentContrast=[];
const consentRoutes=['/stim/','/stim-en','/amont/eor','/amont/eor-en','/ar-societe','/ar-amont'];
function rgba(value){
 const m=/^rgba?\(([^)]+)\)$/.exec(value);
 if(!m)throw Error('Unsupported computed color: '+value);
 const v=m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
 if(v.length<3||v.length>4||v.some(n=>!Number.isFinite(n)))throw Error('Invalid computed color: '+value);
 return [v[0],v[1],v[2],v[3]??1];
}
function luminance(rgb){
 const s=rgb.slice(0,3).map(x=>x/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
 return 0.2126*s[0]+0.7152*s[1]+0.0722*s[2];
}
function contrastBound(fg,bg){
 if(fg[3]!==1)throw Error('Foreground must be opaque');
 const f=luminance(fg),lo=luminance(bg.slice(0,3).map(c=>c*bg[3])),hi=luminance(bg.slice(0,3).map(c=>c*bg[3]+255*(1-bg[3])));
 return f>=lo&&f<=hi?1:Math.min((Math.max(f,lo)+0.05)/(Math.min(f,lo)+0.05),(Math.max(f,hi)+0.05)/(Math.min(f,hi)+0.05));
}
async function auditConsentContrast(){
 for(const route of consentRoutes)for(const [width,height] of [[390,844],[1440,900]])for(const theme of ['light','dark']){
  const entry={route,width,theme};
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:'block'});
  try{
   await context.addInitScript(theme=>{localStorage.setItem('et-plight',theme==='light'?'1':'0');localStorage.setItem('et-jlight',theme==='light'?'1':'0')},theme);
   await context.route('**/*',r=>{const u=new URL(r.request().url());return (u.origin===base&&['GET','HEAD'].includes(r.request().method()))||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   const page=await context.newPage();
   const response=await page.goto(base+route,{waitUntil:'load',timeout:45000});
   if(response?.status()!==200)throw Error('Unexpected response '+response?.status());
   const link=page.locator('#et-consent p a:visible').first();
   await link.waitFor({state:'visible',timeout:10000});
   Object.assign(entry,await link.evaluate(e=>{
    const cs=getComputedStyle(e),banner=getComputedStyle(e.closest('#et-consent'));
    return {lang:document.documentElement.lang,light:document.documentElement.classList.contains('et-plight'),foreground:cs.webkitTextFillColor||cs.color,background:banner.backgroundColor,backgroundImage:banner.backgroundImage};
   }));
   if(entry.light!==(theme==='light'))throw Error('Theme mismatch');
   if(entry.backgroundImage!=='none')throw Error('Cannot bound contrast over banner image');
   entry.minRatio=contrastBound(rgba(entry.foreground),rgba(entry.background));
   entry.pass=entry.minRatio>=4.5;
  }catch(e){entry.pass=false;entry.error=String(e);}finally{consentContrast.push(entry);await context.close();}
  console.log('CONSENT_CONTRAST',JSON.stringify(entry));
 }
 await writeFile('qa-results/consent-contrast.json',JSON.stringify(consentContrast,null,2));
}

try {
 for(const route of routes) for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  await context.route('**/*', route => { const url=new URL(route.request().url()); return url.origin===base || ['data:','blob:'].includes(url.protocol) ? route.continue() : route.abort(); });
  const page=await context.newPage();
  const errors=[];
  await page.coverage.startCSSCoverage({resetOnNavigation:false});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
  const name=(route.replaceAll('/','-').replace(/^-|-$/g,'')||'home')+'-'+width;
  try{
   const response=await page.goto(base+route,{waitUntil:'load',timeout:45000});
   await page.evaluate(()=>document.fonts.ready);
   const metrics=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,canonical:document.querySelector('link[rel=canonical]')?.href||null,overflow:document.documentElement.scrollWidth>innerWidth+2}));
   await page.screenshot({path:'qa-results/screenshots/'+name+'.png',fullPage:true,animations:'disabled',timeout:30000});
   const css=await page.coverage.stopCSSCoverage();
   coverage.push({route,width,styles:css.map(({url,text,ranges})=>({url,total:text.length,used:ranges.reduce((sum,r)=>sum+r.end-r.start,0)}))});
   results.push({route,width,status:response?.status(),finalUrl:page.url(),...metrics,errors});
  }catch(e){results.push({route,width,errors:[...errors,e.message]});}
  finally{await context.close();}
 }
 await auditConsentContrast();
}finally{await browser.close();await writeFile('qa-results/browser.json',JSON.stringify(results,null,2));await writeFile('qa-results/css-coverage.json',JSON.stringify(coverage,null,2));}
if(results.some(r=>r.status!==200||r.overflow||r.errors.length||!r.title)||consentContrast.length!==24||consentContrast.some(r=>!r.pass))process.exitCode=1;
