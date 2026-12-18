"""Focused layout and keyboard checks for Premium Glass 2.1, on the local export.
Chromium and WebKit are distinct engines; WebKit Linux is not a physical iPhone.
No network outside the local preview and no form submissions."""
import argparse, asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--base',default='http://127.0.0.1:8766')
    ap.add_argument('--engine',choices=['chromium','webkit'],required=True)
    args=ap.parse_args()
    out=Path('artifacts/premium-glass/tablet')/args.engine
    out.mkdir(parents=True,exist_ok=True)
    results=[]
    async with async_playwright() as pw:
        browser=await getattr(pw,args.engine).launch()
        for path in ['/ar.html','/ar-societe.html']:
            for theme in ['light','dark']:
                for width in [390,768,900]:
                    tag=path[1:-5]+'-'+theme+'-'+str(width)
                    row={'path':path,'theme':theme,'width':width,'engine':args.engine,'pass':False,'errors':[]}
                    ctx=await browser.new_context(viewport={'width':width,'height':844 if width==390 else 1024},color_scheme=theme,reduced_motion='reduce',service_workers='block')
                    await ctx.route('**/*',lambda r:r.continue_() if ((r.request.url.startswith(args.base+'/') and r.request.method in ('GET','HEAD')) or r.request.url.startswith('data:')) else r.abort())
                    await ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"');localStorage.setItem('et-jlight','"+('1' if theme=='light' else '0')+"')")
                    page=await ctx.new_page()
                    page.on('pageerror',lambda exc:row['errors'].append(str(exc)))
                    try:
                        response=await page.goto(args.base+path,wait_until='load',timeout=45000)
                        assert response.status==200
                        consent=page.locator('#et-consent .et-choices button').first
                        if await consent.is_visible(): await consent.click()
                        toggle=page.locator('#arh-tog'); menu=page.locator('#arh-drawer')
                        await expect(toggle).to_be_visible()
                        await toggle.focus()
                        await toggle.press('Enter')
                        await expect(menu).to_be_visible()
                        await expect(toggle).to_have_attribute('aria-expanded','true')
                        geom=await page.evaluate("""()=>{const b=s=>document.querySelector(s).getBoundingClientRect(),d=b('#arh-drawer'),n=b('.arh-drawer .arh-nav'),t=b('.arh-drawer .arh-tools'),c=b('.arh-drawer .arh-cta');
                        return {nav:n.width,tools:t.width,cta:c.width,center:Math.abs(n.left+n.right-d.left-d.right)/2,inert:document.querySelector('main').inert,overflow:document.documentElement.scrollWidth>innerWidth+2}}""")
                        row['geometry']=geom
                        assert geom['nav']<=641 and geom['center']<=6, geom
                        assert abs(geom['nav']-geom['tools'])<=4 and geom['cta']>=geom['tools']-4, geom
                        assert geom['inert'] and not geom['overflow'], geom
                        await page.screenshot(path=str(out/(tag+'-open.png')),animations='disabled')
                        await page.keyboard.press('Escape')
                        await expect(menu).to_be_hidden()
                        await expect(toggle).to_be_focused()
                        assert not await page.locator('main').evaluate('e=>e.inert')
                        assert not await page.locator('footer').evaluate('e=>e.inert')
                        if width==900:
                            await toggle.press('Enter')
                            await page.set_viewport_size({'width':901,'height':1024})
                            await expect(toggle).to_be_hidden()
                            await expect(toggle).to_have_attribute('aria-expanded','false')
                            assert not await page.locator('main').evaluate('e=>e.inert')
                            await page.set_viewport_size({'width':900,'height':1024})
                            await expect(toggle).to_be_visible()
                            await expect(menu).to_be_hidden()
                        await page.screenshot(path=str(out/(tag+'-closed.png')),animations='disabled')
                        assert not row['errors'],row['errors']
                        row['pass']=True
                    except Exception as exc:
                        row['error']=str(exc)
                    finally:
                        results.append(row)
                        (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
                        print(tag,row['pass'],row.get('error',''),flush=True)
                        await ctx.close()
        await browser.close()
    print(f"{args.engine}: {sum(x['pass'] for x in results)}/{len(results)} targeted cases.")
    return 0 if all(x['pass'] for x in results) else 1

if __name__=='__main__':raise SystemExit(asyncio.run(main()))
