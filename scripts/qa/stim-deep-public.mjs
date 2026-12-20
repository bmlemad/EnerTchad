import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const require=createRequire(import.meta.url), AXE=require.resolve('axe-core/axe.min.js');
const out=process.argv[2], base=process.env.PUBLIC_ORIGIN;
if(base!=='https://enertchad.com'||!out||!process.env.EXPECTED_SHA)throw Error('Invalid audit target');
await mkdir(out,{recursive:true});
const pages=[['stim-fr','/stim/','fr'],['stim-en','/stim-en','en'],['eor-fr','/amont/eor','fr'],['eor-en','/amont/eor-en','en'],['societe-ar','/ar-societe','ar'],['amont-ar','/ar-amont','ar']];
const sizes=[{width:390,height:844},{width:1440,height:900}];
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']});
const reports=[];
for(const [label,path,lang] of pages)for(const viewport of sizes)for(const theme of ['light','dark']){
 const tag=label+'-'+viewport.width+'-'+theme;
 const entry={tag,path,lang,viewport,theme,revision:process.env.EXPECTED_SHA};
 const context=await browser.newContext({viewport,colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'});
 try{
  await context.addInitScript(({theme})=>{localStorage.setItem('et-plight',theme==='light'?'1':'0');localStorage.setItem('et-jlight',theme==='light'?'1':'0')},{theme});
  // QA instrumentation in the isolated Playwright browser, before navigating.
  // Production CSP and all response headers remain intact; no bypassCSP option.
  await context.addInitScript({path:AXE});
  const page=await context.newPage();
  await page.route('**/*',route=>{const request=route.request(),url=request.url();return ((url.startsWith(base+'/')&&['GET','HEAD'].includes(request.method()))||url.startsWith('data:'))?route.continue():route.abort()});
  const response=await page.goto(base+path,{waitUntil:'load',timeout:45000});
  entry.http=response.status(); entry.finalUrl=page.url();
  await page.evaluate(()=>document.fonts.ready);
  const refusal=page.locator('#et-consent .et-choices button').first();if(await refusal.isVisible())await refusal.click();
  entry.document=await page.evaluate(()=>({lang:document.documentElement.lang,dir:getComputedStyle(document.documentElement).direction,light:document.documentElement.classList.contains('et-plight'),width:document.documentElement.scrollWidth,h1:document.querySelector('h1')?.textContent.trim()}));
  if(entry.http!==200||!entry.document.lang.startsWith(lang)||(lang==='ar'&&entry.document.dir!=='rtl')||entry.document.light!==(theme==='light'))throw Error('Invalid response, language or theme');
  entry.csp={headerPresent:!!response.headers()['content-security-policy'],metaPresent:await page.locator('meta[http-equiv="Content-Security-Policy" i]').count()>0};
  if(!(await page.evaluate(()=>typeof window.axe?.run==='function')))throw Error('QA engine not initialized');
  const result=await page.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
  entry.axe={tool:result.testEngine,violations:result.violations,incomplete:result.incomplete,passes:result.passes.map(r=>({id:r.id,impact:r.impact,nodeCount:r.nodes.length})),inapplicable:result.inapplicable.map(r=>({id:r.id}))};
  await page.evaluate(()=>{document.activeElement?.blur()});
  entry.keyboard=[];
  for(let n=0;n<8;n++){await page.keyboard.press('Tab');entry.keyboard.push(await page.evaluate(()=>{const e=document.activeElement,r=e?.getBoundingClientRect();const c=e&&getComputedStyle(e);return{tag:e?.tagName,role:e?.getAttribute('role'),label:(e?.getAttribute('aria-label')||e?.textContent||'').trim().slice(0,100),focusVisible:!!e?.matches(':focus-visible'),outline:c?.outlineStyle,box:r&&{x:r.x,y:r.y,w:r.width,h:r.height}}}));}
  entry.status='measured';console.log(tag, 'violations',entry.axe.violations.length,'incomplete', entry.axe.incomplete.length);
  for(const v of entry.axe.violations)console.log('AXE_FINDING',JSON.stringify({tag,id:v.id,impact:v.impact,nodes:v.nodes.length,targets:v.nodes.slice(0,4).map(n=>n.target)}));
 }catch(e){entry.error=String(e);entry.status='error';console.log(tag,'ERROR',entry.error);}finally{reports.push(entry);await context.close();await writeFile(join(out,'axe-keyboard.json'),JSON.stringify(reports,null,2));}
}
await browser.close();
console.log('TOTAL',reports.length,'MEASURED',reports.filter(r=>r.status==='measured').length,'ERRORS',reports.filter(r=>r.status==='error').length,'AXE_VIOLATION_INSTANCES',reports.reduce((a,r)=>a+(r.axe?.violations.length||0),0));
const counts={};for(const r of reports)for(const v of r.axe?.violations||[]){const a=counts[v.id]??={scenarios:0,nodes:0,impact:v.impact};a.scenarios++;a.nodes+=v.nodes.length;}
console.log('AXE_BY_RULE',JSON.stringify(counts));
const focus=reports.flatMap(r=>r.keyboard||[]);console.log('KEYBOARD_OBSERVATIONS',JSON.stringify({count:focus.length,focusVisible:focus.filter(f=>f.focusVisible).length,outlineNone:focus.filter(f=>f.outline==='none').length}));
if(reports.some(r=>r.status==='error'))process.exitCode=1;
