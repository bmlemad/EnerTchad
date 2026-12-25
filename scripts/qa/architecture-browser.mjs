// Targeted browser regression of the branch export. Loopback only; block all non-GET/HEAD.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base='http://127.0.0.1:4174';
const dir='artifacts/architecture-browser';
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['scripts/bench/serve.mjs','out','4174'],{stdio:'ignore'});
const results=[];
let browser;
async function offlineBoundary(browser) {
  const worker=await readFile('out/sw.js');
  const fixture=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/sw.js') {res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});res.end(worker);return;}
    if(url.pathname==='/'||url.pathname==='/ar') {
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'public, max-age=0, must-revalidate'});
      res.end('<html><body><h1>Synthetic public fixture</h1></body></html>');return;
    }
    if(url.pathname==='/salle-de-donnees') {
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'private, no-store'});
      res.end('<html><body><h1>Synthetic private fixture</h1></body></html>');return;
    }
    res.writeHead(404,{'Cache-Control':'no-store'});res.end();
  });
  await new Promise(resolve=>fixture.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+fixture.address().port;
  const context=await browser.newContext();
  try {
    const page=await context.newPage();
    await page.goto(origin+'/');
    await page.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;});
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await page.goto(origin+'/ar');
    assert.equal(await page.locator('h1').textContent(),'Synthetic public fixture');
    await page.goto(origin+'/salle-de-donnees');
    assert.equal(await page.locator('h1').textContent(),'Synthetic private fixture');
    const cache=await page.evaluate(async()=>{const entries=[];for(const name of await caches.keys()){for(const key of await (await caches.open(name)).keys())entries.push(new URL(key.url).pathname);}return entries;});
    assert(cache.includes('/ar')&&!cache.includes('/salle-de-donnees'), JSON.stringify(cache));
    await page.goto(origin+'/ar');
    await context.setOffline(true);
    const offline=await context.newPage();
    await offline.goto(origin+'/ar');
    assert.equal(await offline.locator('h1').textContent(),'Synthetic public fixture');
    await assert.rejects(offline.goto(origin+'/salle-de-donnees'));
    return {passed:true,cacheEntries:cache,privateOfflineBlocked:true};
  } finally {await context.close();await new Promise(resolve=>fixture.close(resolve));}
}
try {
  let ready=false;
  for(let i=0;i<50;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{} await delay(200);}
  assert(ready,"loopback server not ready");
  browser=await chromium.launch({headless:true, ...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{}),args:['--disable-dev-shm-usage','--disable-background-networking']});
  const pages=[['/','fr'],['/index-en','en'],['/ar','ar'],['/ar-societe','ar'],['/nos-activites','fr'],['/nos-activites-en','en'],['/stim/','fr'],['/atlas/','fr'],['/boutique/','fr'],['/boutique/clients','fr'],['/achats','fr'],['/projets-en','en']];
  for (const [path,lang] of pages) for (const width of [320,768,1440]) for (const theme of ['light','dark']) {
    const record={path,lang,width,theme,passed:false,errors:[],unexpectedLocalHttp:[],nonReadRequests:0};
    const ctx=await browser.newContext({viewport:{width,height:900},colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'});
    await ctx.addInitScript(value=>localStorage.setItem('et-plight',value),theme==='light'?'1':'0');
    await ctx.route('**/*',route=>{
      const req=route.request();
      if(!['GET','HEAD'].includes(req.method())){record.nonReadRequests++;return route.abort();}
      return req.url().startsWith(base+'/')?route.continue():route.abort();
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>record.errors.push(String(e).slice(0,300)));
    page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)record.unexpectedLocalHttp.push([r.status(),r.url().slice(base.length)]);});
    try {
      record.status=(await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000})).status();
      await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
      await page.waitForTimeout(250);
      record.dom=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,h1:document.querySelectorAll('h1').length,width:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth}));
      assert.equal(record.status,200);assert.equal(record.dom.lang,lang);assert.equal(record.dom.h1,1);
      if(lang==='ar')assert.equal(record.dom.dir,'rtl');
      assert(record.dom.width<=record.dom.clientWidth+8,'document overflow '+record.dom.width);
      assert(!record.errors.length,'page errors '+record.errors.join('; '));
      assert(!record.unexpectedLocalHttp.length,'local HTTP failures');
      assert.equal(record.nonReadRequests,0);
      // Target the affected Arabic paths. Search terms are real visible source terms;
      // no real contact or private session is initiated.
      if(path==='/ar') {
        await page.locator('#arh-srch').click();
        await page.locator('#arh-sd input').fill('الوقود');
        await page.locator('#arh-sd ol a').first().waitFor({state:'visible',timeout:10000});
        record.searchResults=await page.locator('#arh-sd ol a').count();
        assert(record.searchResults>=1);
        if(width===320 && theme==='light')await page.screenshot({path:dir+'/ar-search-320-light.png'});
        await page.keyboard.press('Escape');
      }
      if((path==='/'||path==='/ar'||path==='/boutique/clients') && (width===320||width===1440) && theme==='light')
        await page.screenshot({path:dir+'/'+(path==='/'?'home':path.slice(1).replaceAll('/','-'))+'-'+width+'-'+theme+'.png'});
      record.passed=true;
    }catch(error){record.failure=String(error).slice(0,400);}
    finally{results.push(record);await ctx.close();await writeFile(dir+'/results.json',JSON.stringify(results,null,2));}
  }
  try {await writeFile(dir+'/offline-boundary.json',JSON.stringify(await offlineBoundary(browser),null,2));}
  catch(error) {await writeFile(dir+'/offline-boundary.json',JSON.stringify({passed:false,failure:String(error)},null,2));process.exitCode=1;}
} finally {if(browser)await browser.close();server.kill();}
const failed=results.filter(r=>!r.passed);
console.log(JSON.stringify({scenarios:results.length,passed:results.length-failed.length,failed:failed.map(r=>[r.path,r.width,r.theme,r.failure]).slice(0,25)}));
if(failed.length)process.exitCode=1;
