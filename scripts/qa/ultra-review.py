"""Browser QA on the final Next export. Local Chromium only; no deployment.
Run: python scripts/qa/premium-glass.py --base http://127.0.0.1:8765 --axe /path/to/axe.min.js
"""
import argparse, asyncio, json, pathlib, time
from playwright.async_api import async_playwright

PAGES = [
    ('home-fr','/index.html','fr',None), ('home-en','/index-en.html','en',None),
    ('home-ar','/ar.html','ar',None), ('galyam-fr','/achats.html','fr','#galyam'),
    ('galyam-en','/achats-en.html','en','#galyam'), ('galyam-ar','/ar-societe.html','ar','#galyam'),
    ('partners-fr','/groupe.html','fr','#galyam'), ('partners-en','/groupe-en.html','en','#galyam'),
    ('atlas-fr','/atlas/index.html','fr',None), ('atlas-en','/atlas-en.html','en',None),
    ('map-fr','/atlas/carte.html','fr',None), ('map-en','/atlas/carte-en.html','en',None),
    ('shop-fr','/boutique/index.html','fr',None), ('shop-en','/boutique/en/index.html','en',None),
    ('clients-fr','/boutique/clients.html','fr',None), ('clients-en','/boutique/en/clients.html','en',None),
]
SIZES = [(320,720), (360,800), (390,844), (414,896), (768,1024), (1024,768), (1440,900), (2560,1440)]

async def main():
    p=argparse.ArgumentParser()
    p.add_argument('--base',default='http://127.0.0.1:8765')
    p.add_argument('--axe')
    p.add_argument('--axe-all-viewports',action='store_true',help='Run axe on desktop and tablet as well as mobile')
    p.add_argument('--strict-a11y',action='store_true',help='Fail the run on any detected WCAG violation (manual review remains necessary)')
    p.add_argument('--output',default='artifacts/ultra-review')
    p.add_argument('--browser', choices=['chromium','firefox','webkit'], default='chromium')
    p.add_argument('--motion', choices=['reduce','no-preference'], default='reduce')
    p.add_argument('--chromium', help='Optional Chromium executable; otherwise use Playwright browser')
    p.add_argument('--mobile-perf',action='store_true',help='Also measure a cold mobile navigation on six routes with CPU/network throttling')
    p.add_argument('--jobs',type=int,default=3)
    args=p.parse_args()
    out=pathlib.Path(args.output); out.mkdir(parents=True,exist_ok=True)
    sem=asyncio.Semaphore(args.jobs)
    records=[]
    async with async_playwright() as pw:
        if args.mobile_perf and args.browser != 'chromium': p.error('--mobile-perf requires Chromium')
        browser=await getattr(pw,args.browser).launch(**({'executable_path':args.chromium,'args':['--no-sandbox']} if args.browser=='chromium' else {}))
        async def run(item,theme,size):
            label,path,lang,anchor=item
            w,h=size
            result={'page':label,'path':path,'theme':theme,'width':w,'height':h,'errors':[]}
            async with sem:
                context=await browser.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion=args.motion,color_scheme=theme)
                await context.add_init_script("localStorage.setItem('et-plight', '"+('1' if theme=='light' else '0')+"');localStorage.setItem('et-jlight','"+('1' if theme=='light' else '0')+"')")
                page=await context.new_page()
                page.on('pageerror', lambda e:result['errors'].append(str(e)))
                # Do not visit external tracking or live backends.
                await page.route('**/*',lambda r: r.continue_() if r.request.url.startswith(args.base+'/') or r.request.url.startswith('data:') else r.abort())
                try:
                    start=time.monotonic()
                    response=await page.goto(args.base+path,wait_until='load',timeout=45000)
                    await page.evaluate('document.fonts.ready')
                    result['status']=response.status
                    result['load_ms']=round((time.monotonic()-start)*1000)
                    refusal=page.locator('#et-consent .et-choices button').first
                    if await refusal.is_visible(): await refusal.click()
                    await page.evaluate('window.scrollTo(0,0)')
                    await page.screenshot(path=str(out/f'{label}-{theme}-{w}.png'),animations='disabled',timeout=15000)
                    result.update(await page.evaluate("""() => ({
                      lang:document.documentElement.lang, dir:document.documentElement.dir, light:document.documentElement.classList.contains('et-plight'),
                      scrollWidth:document.documentElement.scrollWidth, viewport:innerWidth,
                      background:getComputedStyle(document.documentElement).backgroundColor,
                      nav:[...document.querySelectorAll('#nav,header.arh')].map(n=>({bg:getComputedStyle(n).backgroundColor,blur:getComputedStyle(n).backdropFilter})),
                      resources:performance.getEntriesByType('resource').length,
                      transferBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0),
                      painted:performance.getEntriesByType('paint').map(r=>({name:r.name,ms:Math.round(r.startTime)})),
                      glassNodes:[...document.querySelectorAll('main *')].filter(e=>getComputedStyle(e).backdropFilter!=='none').length
                    })"""))
                    if anchor:
                        a=page.locator(anchor).first
                        if await a.count():
                            await a.scroll_into_view_if_needed()
                            await page.evaluate('(s)=>window.scrollTo(0,Math.max(0,document.querySelector(s).getBoundingClientRect().top+scrollY-170))',anchor)
                            await page.screenshot(path=str(out/f'{label}-{theme}-{w}-detail.png'),animations='disabled')
                        else: result['anchorMissing']=True
                    # Full WCAG rules at mobile size; axe cannot assess every photographic/transparent background.
                    if args.axe and (w==390 or args.axe_all_viewports):
                        await page.evaluate(pathlib.Path(args.axe).read_text())
                        a=await page.evaluate("""async()=>{const a=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:a.incomplete.map(v=>({id:v.id,count:v.nodes.length,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary||'',checks:[...(n.any||[]),...(n.all||[]),...(n.none||[])].map(c=>({id:c.id,message:c.message}))}))}))}}""")
                        result['axe']=a
                    # Verify the real theme button and storage, without resetting on reload.
                    switch=page.locator('#arh-theme,.et-theme-hdr').first
                    if not await switch.is_visible() and lang=='ar':
                        menu=page.locator('#arh-tog')
                        if await menu.is_visible(): await menu.click()
                    if await switch.is_visible():
                        await switch.click()
                        await page.wait_for_timeout(150)
                        state=await page.evaluate("({light:document.documentElement.classList.contains('et-plight'),stored:localStorage.getItem('et-plight')})")
                        result['themeToggle']=state['light'] != result['light'] and state['stored']==('0' if theme=='light' else '1')
                    else: result['themeToggle']=False
                except Exception as ex: result['error']=str(ex)
                finally:
                    records.append(result)
                    (out/'results.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
                    print(label,theme,w,result.get('status'),result.get('scrollWidth'),result.get('error',''),flush=True)
                    await context.close()
        await asyncio.gather(*(run(item,t,s) for item in PAGES for t in ('light','dark') for s in SIZES))
        if args.mobile_perf:
            performance=[]
            for label,path,lang,_ in [PAGES[i] for i in (0,2,3,8,12,14)]:
                ctx=await browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block')
                page=await ctx.new_page()
                await page.route('**/*',lambda r: r.continue_() if r.request.url.startswith(args.base+'/') or r.request.url.startswith('data:') else r.abort())
                cdp=await ctx.new_cdp_session(page)
                await cdp.send('Network.enable')
                await cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
                await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':93750})
                await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
                await page.add_init_script("""window.__pgLcp=0; new PerformanceObserver(list=>{for(const e of list.getEntries())window.__pgLcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});""")
                try:
                    nav=await page.goto(args.base+path,wait_until='load',timeout=60000)
                    await page.evaluate('document.fonts.ready')
                    await page.wait_for_timeout(500)
                    m=await page.evaluate("""()=>({fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),lcp:Math.round(window.__pgLcp),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),transferBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)})""")
                    performance.append({'page':label,'status':nav.status,**m})
                except Exception as e: performance.append({'page':label,'error':str(e)})
                await ctx.close()
                (out/'mobile-performance.json').write_text(json.dumps(performance,indent=2))
        await browser.close()
    bad=[r for r in records if r.get('status')!=200 or r.get('error') or r.get('errors') or r.get('scrollWidth',0)>r['width']+1 or r.get('anchorMissing') or r.get('themeToggle') is False or r.get('light')!=(r['theme']=='light') or (r['page'].endswith('-ar') and r.get('dir')!='rtl')]
    violations=[r for r in records if r.get('axe',{}).get('violations')]
    print(f'{len(records)} browser cases; {len(bad)} technical failures; {len(violations)} cases with axe violations.')
    return bool(bad or (args.strict_a11y and violations))

if __name__=='__main__': raise SystemExit(asyncio.run(main()))
