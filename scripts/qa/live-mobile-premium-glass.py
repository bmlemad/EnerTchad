"""Read-only targeted live QA; no forms, no mutation requests."""
import asyncio, json, os
from pathlib import Path
from playwright.async_api import async_playwright, expect

BASE=os.environ['SITE_URL'].rstrip('/')
OUT=Path('artifacts/live-premium-glass/tablet')
OUT.mkdir(parents=True,exist_ok=True)
AR=['/ar','/ar-societe','/ar-leadership','/ar-investisseurs','/ar-presse']
SHOPS=['/boutique','/boutique/en']
records=[]

async def main():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(args=['--no-sandbox'])
        async def run(path,theme,w,kind):
            key=path.strip('/').replace('/','-')+'-'+theme+'-'+str(w)+'-'+kind
            result={'route':path,'width':w,'theme':theme,'kind':kind,'errors':[]}
            ctx=await browser.new_context(viewport={'width':w,'height':1024},color_scheme=theme,service_workers='block',reduced_motion='reduce')
            await ctx.route('**/*',lambda r: r.continue_() if ((r.request.url.startswith(BASE+'/') and r.request.method in ('GET','HEAD')) or r.request.url.startswith('data:')) else r.abort())
            await ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"');localStorage.setItem('et-jlight','"+('1' if theme=='light' else '0')+"')")
            page=await ctx.new_page()
            page.on('pageerror',lambda e:result['errors'].append(str(e)))
            try:
                response=await page.goto(BASE+path,wait_until='load',timeout=45000)
                result['status']=response.status
                assert response.status==200
                await page.evaluate('document.fonts.ready')
                refuse=page.locator('#et-consent .et-choices button').first
                if await refuse.is_visible(): await refuse.click()
                assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
                if kind in ('arabic','boundary'):
                    toggle=page.locator('#arh-tog')
                    drawer=page.locator('#arh-drawer')
                    await expect(toggle).to_be_visible()
                    await expect(toggle).to_have_attribute('aria-expanded','false')
                    await expect(drawer).to_be_hidden()
                    result['closedHeaderHeight']=(await page.locator('header.arh').bounding_box())['height']
                    assert result['closedHeaderHeight']<=80
                    box=await toggle.bounding_box()
                    assert box['width']>=44 and box['height']>=44
                    await toggle.click()
                    await expect(toggle).to_have_attribute('aria-expanded','true')
                    await expect(drawer).to_be_visible()
                    await expect(page.locator('.arh-nav > a')).to_have_count(3)
                    for link in await page.locator('.arh-nav > a').all(): await expect(link).to_be_visible()
                    cta=drawer.locator('.arh-cta')
                    await expect(cta).to_be_visible()
                    await expect(cta).to_have_attribute('href','/ar-contact')
                    assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
                    await page.screenshot(path=str(OUT/(key+'-open.png')),animations='disabled')
                    if kind=='boundary':
                        await expect(page.locator('html')).to_have_class(__import__('re').compile('arh-locked'))
                        await page.set_viewport_size({'width':901,'height':1024})
                        await expect(toggle).to_be_hidden()
                        await expect(toggle).to_have_attribute('aria-expanded','false')
                        await expect(page.locator('html')).not_to_have_class(__import__('re').compile('arh-locked'))
                        await expect(page.locator('.arh-nav > a').first).to_be_visible()
                        await page.set_viewport_size({'width':900,'height':1024})
                        await expect(toggle).to_be_visible()
                        await expect(drawer).to_be_hidden()
                    else:
                        await page.keyboard.press('Escape')
                        await expect(toggle).to_have_attribute('aria-expanded','false')
                        await expect(drawer).to_be_hidden()
                        assert await page.evaluate('document.activeElement.id')=='arh-tog'
                else:
                    hero=page.locator('#top-pole > .pp-wrap')
                    result['heroPaddingTop']=await hero.evaluate('e=>parseFloat(getComputedStyle(e).paddingTop)')
                    assert result['heroPaddingTop']<=40
                    await expect(page.locator('#nav.et-space-header')).to_be_visible()
                    await expect(page.locator('h1')).to_have_count(1)
                await page.screenshot(path=str(OUT/(key+'.png')),animations='disabled')
                assert not result['errors'], result['errors']
                result['pass']=True
            except Exception as e:
                result['pass']=False
                result['error']=str(e)
            finally:
                records.append(result)
                (OUT/'results.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
                print(key,'PASS' if result.get('pass') else result.get('error'),flush=True)
                await ctx.close()
        for p in AR:
            for t in ('light','dark'): await run(p,t,900,'arabic')
        for p in SHOPS:
            for t in ('light','dark'): await run(p,t,768,'shop')
        await run('/ar','light',900,'boundary')
        await browser.close()
    print(f'{sum(r["pass"] for r in records)}/{len(records)} targeted tablet cases passed.')
    return 0 if all(r['pass'] for r in records) else 1

if __name__=='__main__': raise SystemExit(asyncio.run(main()))
