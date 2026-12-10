import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base='http://127.0.0.1:4173';
const routes=['/','/boutique/','/atlas/','/clients/'];
const sizes=[[390,844],[768,1024],[1440,900]];
await mkdir('qa-results/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[];
try {
 for(const route of routes) for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
  const name=(route.replaceAll('/','-').replace(/^-|-$/g,'')||'home')+'-'+width;
  try{
   const response=await page.goto(base+route,{waitUntil:'load',timeout:45000});
   await page.evaluate(()=>document.fonts.ready);
   const metrics=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,canonical:document.querySelector('link[rel=canonical]')?.href||null,overflow:document.documentElement.scrollWidth>innerWidth+2}));
   await page.screenshot({path:'qa-results/screenshots/'+name+'.png',fullPage:true,animations:'disabled',timeout:30000});
   results.push({route,width,status:response?.status(),...metrics,errors});
  }catch(e){results.push({route,width,errors:[...errors,e.message]});}
  finally{await context.close();}
 }
}finally{await browser.close();await writeFile('qa-results/browser.json',JSON.stringify(results,null,2));}
if(results.some(r=>r.status!==200||r.overflow||r.errors.length||!r.title))process.exitCode=1;
