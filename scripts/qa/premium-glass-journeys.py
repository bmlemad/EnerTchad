"""Exercise the real static-export journeys; never send a quote, mail or form.
Only local GET/HEAD requests are permitted. The server resolves the same pretty
HTML paths as hosting, but does not emulate production submission endpoints.
"""
import argparse
import asyncio
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.async_api import async_playwright, expect

async def main():
    p = argparse.ArgumentParser()
    p.add_argument('--base', default='http://127.0.0.1:8769')
    p.add_argument('--chromium')
    p.add_argument('--axe', type=Path, help='axe-core JS bundle for open overlays')
    p.add_argument('--jobs', type=int, default=3)
    p.add_argument('--only', nargs='+', choices=['fleet','galyam','catalogue','atlas','search'])
    p.add_argument('--serve', type=Path, help='Serve an exported folder with pretty HTML paths')
    p.add_argument('--output', default='artifacts/premium-glass/journeys')
    args = p.parse_args()
    out = Path(args.output); out.mkdir(parents=True, exist_ok=True)
    cases = [(kind,lang,width,theme) for kind,langs in [
        ('fleet',['fr','en','ar']),('galyam',['fr','en']),
        ('catalogue',['fr','en']),('atlas',['fr','en']),('search',['fr','en'])]
        for lang in langs for width in (390,768,1440) for theme in ('light','dark')
        if not args.only or kind in args.only]
    results = []
    server = None
    if args.serve:
        class PrettyHandler(SimpleHTTPRequestHandler):
            def translate_path(self, path):
                original = super().translate_path(path)
                if not Path(original).exists() and Path(original + '.html').is_file():
                    return original + '.html'
                return original
        url = urlsplit(args.base)
        if url.hostname != '127.0.0.1':
            p.error('--serve requires loopback address 127.0.0.1')
        server = ThreadingHTTPServer((url.hostname, url.port), partial(PrettyHandler, directory=str(args.serve)))
        Thread(target=server.serve_forever, daemon=True).start()
    sem = asyncio.Semaphore(args.jobs)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=args.chromium)
        async def run(kind,lang,width,theme):
            result = dict(kind=kind,lang=lang,width=width,theme=theme,checks={},errors=[])
            c = result['checks']; en = lang=='en'; ar = lang=='ar'
            async with sem:
                ctx = await browser.new_context(viewport={'width':width,'height':900},
                       color_scheme=theme,reduced_motion='reduce',service_workers='block')
                await ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"');localStorage.setItem('et-jlight','" + ('1' if theme=='light' else '0')+"')")
                page = await ctx.new_page()
                page.set_default_timeout(10000)
                page.on('pageerror',lambda e:result['errors'].append(str(e)))
                async def route(r):
                    if r.request.url.startswith(args.base+'/') and r.request.method in ('GET','HEAD'):
                        await r.continue_()
                    else:
                        await r.abort()
                await page.route('**/*',route)
                async def open_page(path):
                    response = await page.goto(args.base+path,wait_until='load')
                    assert response.status==200, f'{path} HTTP {response.status}'
                    refusal = page.locator('#et-consent .et-choices button').first
                    if await refusal.is_visible(): await refusal.click()
                async def nav_click(loc):
                    async with page.expect_navigation(wait_until='load') as resp:
                        await loc.click()
                    response = await resp.value
                    if response is not None: assert response.status==200
                    await page.wait_for_load_state('load')
                    refusal = page.locator('#et-consent .et-choices button').first
                    if await refusal.is_visible(): await refusal.click()
                async def snap(suffix):
                    await page.screenshot(path=str(out/f'{kind}-{lang}-{width}-{theme}-{suffix}.png'),animations='disabled')
                async def overlay_axe():
                    if not args.axe: return
                    await page.evaluate(args.axe.read_text())
                    result['axe'] = await page.evaluate("""async()=>{const a=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),incomplete:a.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))}}""")
                    c['overlayAxe'] = not result['axe']['violations']
                try:
                    if kind=='fleet':
                        await open_page('/ar' if ar else '/index-en' if en else '/')
                        dst = '/ar-aval#flottes' if ar else '/boutique/en/clients#flottes' if en else '/boutique/clients#flottes'
                        await nav_click(page.locator(f'.hm-maquette-routing a[href="{dst}"]').first)
                        c['anchor'] = (await page.locator('#flottes').is_visible()) and urlsplit(page.url).fragment=='flottes'
                        await nav_click(page.locator('#flottes a[href*="secteur=transport-flottes"]').first)
                        await page.locator('#ctType').wait_for()
                        params = parse_qs(urlsplit(page.url).query)
                        c['qualifiedLink'] = all(params.get(k)==[v] for k,v in {'profil':'b2b','besoin':'flotte','secteur':'transport-flottes'}.items())
                        c['profileSelected'] = await page.locator('#ctType').input_value() == ('Fleet management / quote request' if ar else 'Supply / B2B contract' if en else 'Approvisionnement / Contrat B2B')
                        c['fleetFields'] = await page.locator('#ct-fleet-guidance' if ar else '[data-enquiry-kind="fleet"]').is_visible()
                        await page.locator('#ctMsg').fill('QA local draft — not sent')
                        c['draft'] = await page.locator('#ctMsg').input_value() == 'QA local draft — not sent'
                        await snap('draft')
                    elif kind=='galyam':
                        await open_page('/achats-en' if en else '/achats')
                        await page.locator('.gp-button[href="#surplus-management"]').click()
                        c['surplusAnchor'] = urlsplit(page.url).fragment=='surplus-management' and await page.locator('#surplus-management').is_visible()
                        await snap('surplus')
                        await nav_click(page.locator('.gp-button[href*="profil=surplus"]').first)
                        c['surplusProfile'] = parse_qs(urlsplit(page.url).query).get('profil')==['surplus']
                        c['contactVisible'] = await page.locator('#ctForm').is_visible()
                        c['selectedProfile'] = bool(await page.locator('#ctType').input_value())
                        await snap('contact')
                    elif kind=='catalogue':
                        await open_page('/boutique/en/' if en else '/boutique/')
                        c['items'] = await page.locator('#grid .pc').count()>0
                        await page.locator('#grid .pc-add').first.click()
                        c['cartEnabled'] = await page.locator('#oCta').is_enabled()
                        await page.locator('#oCta').click()
                        c['quotePreview'] = 'on' in (await page.locator('#modal').get_attribute('class')).split()
                        c['quoteSummary'] = bool((await page.locator('#msum').inner_text()).strip())
                        c['shareLinks'] = '?text=' in (await page.locator('#mWa').get_attribute('href')) and await page.locator('#mMail').is_disabled() and await page.locator('#mMail').get_attribute('href') is None and bool(await page.evaluate('window.__qtxt'))
                        c['dialogFocus'] = await page.evaluate("document.querySelector('#modal').contains(document.activeElement)")
                        c['backgroundInert'] = await page.evaluate("!!document.querySelector('#main-content').closest('[inert]')")
                        await page.keyboard.press('Shift+Tab')
                        c['dialogWrapBack'] = await page.evaluate("document.activeElement === document.querySelector('#modal .mclose')")
                        await page.keyboard.press('Tab')
                        c['dialogWrapForward'] = await page.evaluate("document.activeElement === document.querySelector('#modal .mx')")
                        await snap('quote')
                        await overlay_axe()
                        await page.keyboard.press('Escape')
                        c['escapeCloses'] = 'on' not in (await page.locator('#modal').get_attribute('class')).split()
                        c['focusReturned'] = await page.locator('#oCta').evaluate("el=>document.activeElement===el")
                        c['backgroundRestored'] = await page.evaluate("!document.querySelector('#main-content').closest('[inert]')")
                    elif kind=='search':
                        await open_page('/index-en' if en else '/')
                        trigger=page.locator('#navSearch')
                        await trigger.click()
                        inp=page.locator('#cmdk-input')
                        await inp.wait_for()
                        # The production search deliberately sets focus 30 ms after opening.
                        await expect(inp).to_be_focused(timeout=10000)
                        c['inputFocused']=True
                        await page.locator('#cmdk-option-0').wait_for()
                        c['initialSelection']=await inp.get_attribute('aria-activedescendant')=='cmdk-option-0'
                        await inp.fill('zzqaaucunresultat')
                        await expect(page.locator('#cmdk-results [role=option]')).to_have_count(0, timeout=10000)
                        c['emptySelection']=not await inp.get_attribute('aria-activedescendant')
                        c['expandedFalse']=await inp.get_attribute('aria-expanded')=='false'
                        status='0 results' if en else '0 résultats'
                        await expect(page.locator('#cmdk [role=status]')).to_have_text(status, timeout=10000)
                        c['liveStatus']=True
                        await inp.press('ArrowDown'); await inp.press('Enter')
                        c['staysOpen']=await page.locator('#cmdk').is_visible()
                        await snap('empty')
                        await overlay_axe()
                        await inp.fill('')
                        await page.locator('#cmdk-option-0').wait_for()
                        c['selectionRestored']=await inp.get_attribute('aria-activedescendant')=='cmdk-option-0'
                        await inp.press('Escape')
                        c['escapeCloses']=not await page.locator('#cmdk').is_visible()
                        c['focusReturned']=await trigger.evaluate("el=>document.activeElement===el")
                    else:
                        await open_page('/atlas/carte-en' if en else '/atlas/carte')
                        for detail in await page.locator('details:has(.et-map)').all():
                            if await detail.get_attribute('open') is None: await detail.locator(':scope > summary').click()
                        m = page.locator('[data-et-map]').first
                        await m.wait_for()
                        c['mapReady'] = await m.get_attribute('data-map-ready')=='true'
                        svg = m.locator('.et-map-viewport > svg')
                        initial=await svg.get_attribute('viewBox')
                        await m.locator('[data-map-action="in"]').click()
                        c['zoom'] = (await m.locator('output').inner_text()).strip()=='150 %' and await svg.get_attribute('viewBox') != initial
                        await m.locator('[data-map-action="right"]').click()
                        await snap('zoom')
                        await m.locator('.et-map-viewport').press('Home')
                        c['reset'] = await svg.get_attribute('viewBox')==initial and await m.locator('[data-map-action="out"]').is_disabled()
                    c['noOverflow'] = await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                except Exception as exc:
                    result['errors'].append(str(exc))
                    await snap('failure')
                finally:
                    await ctx.close()
                    results.append(result)
                    (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
                    print(kind,lang,width,theme,c,result['errors'],flush=True)
        await asyncio.gather(*(run(*x) for x in cases))
        await browser.close()
    if server:
        server.shutdown()
        server.server_close()
    failed = [r for r in results if r['errors'] or not all(r['checks'].values())]
    print(f'{len(results)} journeys; {len(failed)} failures.')
    return bool(failed)

if __name__=='__main__': raise SystemExit(asyncio.run(main()))
