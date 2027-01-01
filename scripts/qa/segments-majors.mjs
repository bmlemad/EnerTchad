import { chromium, firefox, webkit } from 'playwright';
import axe from 'axe-core';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:4173';
const routes = [
  ['/nos-activites', '/nos-activites-en', '/ar-poles'],
  ...['amont', 'intermediaire', 'petrochimie', 'aval'].map(s => ['/'+s+'/', '/'+s+'-en', '/ar-'+s])
];
const engine = process.env.QA_ENGINE || 'chromium';
const browser = await ({ chromium, firefox, webkit }[engine]).launch();
const sizes = [[320, 800], [390, 844], [768, 1024], [1440, 900]];
const languages = ['fr', 'en', 'ar'];
const reports = [];
const folder = 'artifacts/segments';
await mkdir(folder, {recursive: true});
try {
  for (const [group, paths] of routes.entries()) for (const [i, path] of paths.entries()) {
    for (const [width,height] of sizes) for (const light of [true,false]) {
      const name = path.replace(/^\/|\/$/g,'').replaceAll('/','-')+'-'+width+'-'+(light?'light':'dark');
      const ctx = await browser.newContext({viewport:{width,height}, reducedMotion:'reduce', colorScheme:light?'light':'dark', serviceWorkers:'block'});
      await ctx.addInitScript(v=>localStorage.setItem('et-plight',v), light?'1':'0');
      // No outgoing third-party traffic or user submissions.
      await ctx.route('**/*', r => {
        const u=new URL(r.request().url());
        return (u.origin===origin && ['GET','HEAD'].includes(r.request().method())) || ['blob:','data:'].includes(u.protocol) ? r.continue():r.abort();
      });
      const page = await ctx.newPage();
      const row = {path, language:languages[i], width, theme:light?'light':'dark', errors:[], axe:[]};
      page.on('pageerror', e => row.errors.push('JS: '+e.message));
      page.on('response', r => {if (r.url().startsWith(origin) && r.status()>=400) row.errors.push(r.status()+' '+r.url());});
      try {
        const r = await page.goto(origin+path,{waitUntil:'commit',timeout:45000});
        assert.equal(r.status(),200);
        // Firefox can miss the protocol-level DOMContentLoaded notification.
        // Establish that the actual document and main are ready instead.
        await page.waitForFunction(()=>document.readyState!=='loading'&&!!document.querySelector('main h1'),null,{timeout:45000});
        // Test the final CSS cascade as well as the initial hero, including late styles.
        await page.waitForFunction(()=>!document.querySelector('link[data-et-defer]')||(
          document.documentElement.hasAttribute('data-et-css')&&
          [...document.querySelectorAll('link[data-et-defer]')].every(l=>l.sheet&&l.media!=='not all')
        ),null,{timeout:45000});
        if(i!==2 && width===390) await page.waitForFunction(()=>document.querySelector('#navTog')?.hasAttribute('aria-expanded'),null,{timeout:45000});
        await page.waitForFunction(()=>document.fonts.status==='loaded',null,{timeout:45000});
        // Wait for the above-the-fold image, not unrelated third-party load events.
        await page.waitForFunction(()=>[...document.querySelectorAll('main .pp-hero-img')].every(img=>img.complete&&img.naturalWidth>0),null,{timeout:45000});
        const actual = await page.evaluate(({group}) => {
          const main=document.querySelector('main');
          const links=[...document.querySelectorAll('head link[rel=alternate][hreflang]')].map(a=>[a.hreflang,new URL(a.href).pathname]);
          const block=document.querySelector(group?'#pilotage-segment':'#interfaces-segments');
          return {lang:document.documentElement.lang,rtl:document.documentElement.dir==='rtl',h1:main?.querySelectorAll('h1').length,
            links, hasBlock:!!block, blockVisible:!!block?.getClientRects().length,
            overflow:document.documentElement.scrollWidth-innerWidth, theme:document.documentElement.classList.contains('et-plight')};
        },{group});
        row.actual=actual;
        assert.equal(actual.lang,languages[i]);
        assert.equal(actual.rtl,i===2);
        assert.equal(actual.h1,1);
        assert(actual.hasBlock);
        assert(actual.overflow<=2,'horizontal overflow '+actual.overflow+'px');
        assert.equal(actual.theme,light);
        for (const [j, expected] of paths.entries()) {
          assert(actual.links.some(([lang,href])=>lang===languages[j] && href.replace(/\/$/,'')===expected.replace(/\/$/,'')),'missing alternate '+expected);
        }
        // Capture viewport and the new management/interface block.
        if (width===390 || width===1440) {
          await page.screenshot({path:folder+'/'+name+'.png',animations:'disabled',timeout:30000});
          const b=page.locator(group?'#pilotage-segment':'#interfaces-segments');
          if(await b.isVisible()) await b.screenshot({path:folder+'/'+name+'-pilotage.png',animations:'disabled',timeout:30000});
        }
        if (engine==='chromium' && [390,1440].includes(width)) {
          // Native evaluation, not injecting an inline script tag or changing server CSP.
          await page.evaluate(axe.source);
          const result=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
          row.axe=result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
          row.axePasses=result.passes.length;
          if(row.axe.length) row.errors.push('WCAG automated violations: '+row.axe.map(x=>x.id).join(', '));
        }
        if(group===0 && i!==2 && width===390) {
          await page.evaluate(()=>window.scrollTo(0,0));
          const btn=page.locator('#navTog');
          await btn.focus(); await page.keyboard.press('Enter');
          await page.waitForFunction(()=>document.querySelector('#navTog')?.getAttribute('aria-expanded')==='true');
          await btn.focus(); await page.keyboard.press('Enter');
          await page.waitForFunction(()=>document.querySelector('#navTog')?.getAttribute('aria-expanded')==='false');
        }
        if(i===2 && width===390) {
          await page.evaluate(()=>window.scrollTo(0,0));
          const btn=page.locator('#arh-tog');
          await btn.focus(); await page.keyboard.press('Enter');
          await page.waitForFunction(()=>document.querySelector('#arh-tog')?.getAttribute('aria-expanded')==='true');
          await page.keyboard.press('Escape');
          await page.waitForFunction(()=>document.querySelector('#arh-tog')?.getAttribute('aria-expanded')==='false'&&document.activeElement===document.querySelector('#arh-tog'));
        }
      } catch(e) {row.errors.push(String(e));}
      finally {
        reports.push(row);
        await writeFile(folder+'/report.json',JSON.stringify({engine,revision:process.env.GITHUB_SHA||'local',reports},null,2));
        console.log(JSON.stringify({path,width,theme:row.theme,errors:row.errors,axe:row.axe.map(v=>v.id)}));
        await ctx.close();
      }
    }
  }
} finally {await browser.close();}
const failed=reports.filter(r=>r.errors.length);
console.log(JSON.stringify({engine,total:reports.length,passed:reports.length-failed.length,failed:failed.length}));
if(failed.length) process.exitCode=1;
