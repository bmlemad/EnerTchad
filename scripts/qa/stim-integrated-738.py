import asyncio, json, pathlib, threading, os, http.server, functools, time
from playwright.async_api import async_playwright
ROOT=pathlib.Path('artifacts/stim-integrated').resolve()
OUT=ROOT/'screens'
OUT.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def translate_path(self,path):
  p=super().translate_path(path)
  if not os.path.exists(p) and os.path.isfile(p+'.html'): return p+'.html'
  return p
 def log_message(self,*args): pass
base=os.environ.get('STIM_PUBLIC_BASE','').rstrip('/')
if base:
 if base!='https://enertchad.com': raise ValueError('Unexpected production origin')
else:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(pathlib.Path('out').resolve())))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_address[1]}'
PAGES=[
 ('stim-fr','/stim/','fr','activites'),('stim-en','/stim-en.html','en','activites'),
 ('ofs-fr','/amont/services-ep.html','fr','porteur-stim'),('ofs-en','/amont/services-ep-en.html','en','porteur-stim'),
 ('eor-fr','/amont/eor.html','fr','eor-stim'),('eor-en','/amont/eor-en.html','en','eor-stim'),
 ('groupe-fr','/groupe.html','fr','stim'),('groupe-en','/groupe-en.html','en','stim'),
 ('societe-ar','/ar-societe.html','ar','stim'),('amont-ar','/ar-amont.html','ar',None)]
SIZES=[(390,844),(768,1024),(1440,900)]
async def main():
 results=[]; sem=asyncio.Semaphore(2)
 async with async_playwright() as p:
  browser=await p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
  async def one(item,size,theme):
   label,path,lang,anchor=item;w,h=size;tag=f'{label}-{theme}-{w}'
   rec={'page':label,'width':w,'theme':theme,'errors':[],'expectedRevision':os.environ.get('EXPECTED_SHA','')}
   async with sem:
    ctx=await browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',color_scheme=theme,service_workers='block')
    await ctx.add_init_script(f"localStorage.setItem('et-plight','{int(theme=='light')}');localStorage.setItem('et-jlight','{int(theme=='light')}')")
    page=await ctx.new_page()
    page.on('pageerror',lambda e: rec['errors'].append(str(e)))
    await page.route('**/*',lambda route: route.continue_() if (route.request.url.startswith(base+'/') and route.request.method in ('GET','HEAD')) or route.request.url.startswith('data:') else route.abort())
    try:
     r=await page.goto(base+path,wait_until='load',timeout=40000)
     rec['status']=r.status
     rec['url']=page.url
     await page.evaluate('document.fonts.ready')
     refusal=page.locator('#et-consent .et-choices button').first
     if await refusal.is_visible(): await refusal.click()
     rec.update(await page.evaluate("""() => ({lang:document.documentElement.lang,dir:getComputedStyle(document.documentElement).direction,light:document.documentElement.classList.contains('et-plight'),scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,h1:document.querySelector('h1')?.textContent.trim()})"""))
     if label.startswith('stim-'):
      rec['cards']=await page.locator('#activites .pp-cell').count()
      rec['mobilisation']=await page.locator('#mobilisation').count()
      if w in (320,390,768,1440):
       await page.screenshot(path=str(OUT/(tag+'-hero.png')),animations='disabled',timeout=15000)
     if anchor:
      l=page.locator('#'+anchor)
      rec['anchorCount']=await l.count()
      if rec['anchorCount']==1:
       rec['anchorTextHasStim']= 'STIM' in await l.inner_text() or label.startswith('stim-')
       rec['sectionOverflow']=await l.evaluate("""e => { const b=e.getBoundingClientRect();return [...e.querySelectorAll('p,h2,h3,a,li,.pp-cell')].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&(r.left < -2 || r.right > innerWidth + 2)}).map(n=>n.textContent.trim().slice(0,80)).slice(0,8) }""")
       if w in (390,1440) or label.startswith('stim-') and w in (320,768):
        await l.evaluate("e => window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top+scrollY-125))")
        await page.wait_for_timeout(100)
        await page.screenshot(path=str(OUT/(tag+'-section.png')),animations='disabled',timeout=15000)
     else:
      rec['anchorTextHasStim']='STIM SA' in await page.locator('main').inner_text()
     if label.startswith('eor-'):
      rec['calculator']=await page.locator('#aeorRange').count()
     rec['pass']=rec['status']==200 and rec.get('lang','').startswith(lang) and (lang!='ar' or rec.get('dir')=='rtl') and rec.get('light')==(theme=='light') and rec.get('scrollWidth',99999) <= w+1 and not rec['errors'] and rec.get('anchorTextHasStim') and (not anchor or rec.get('anchorCount')==1) and not rec.get('sectionOverflow') and (not label.startswith('stim-') or rec.get('cards')==6 and rec.get('mobilisation')==1) and (not label.startswith('eor-') or rec.get('calculator')==1)
    except Exception as e: rec['exception']=str(e);rec['pass']=False
    finally:
     results.append(rec)
     (ROOT/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
     print(tag,'PASS' if rec.get('pass') else 'FAIL',rec.get('exception',''),flush=True)
     await ctx.close()
  await asyncio.gather(*(one(item,size,theme) for item in PAGES for size in SIZES for theme in ('light','dark')))
  await browser.close()
 print('TOTAL',len(results),'PASS',sum(bool(x.get('pass')) for x in results),'FAIL',sum(not x.get('pass') for x in results))
 for r in results:
  if not r.get('pass'):print(json.dumps(r,ensure_ascii=False))
 return int(any(not x.get('pass') for x in results))
raise SystemExit(asyncio.run(main()))
