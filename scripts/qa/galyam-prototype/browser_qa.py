"""Synthetic Galyam demo browser QA; no network outside loopback and no non-read requests."""
import os, json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
BASE=os.getenv('GALYAM_DEMO_URL','http://127.0.0.1:8785/')
OUT=Path(os.getenv('GALYAM_DEMO_REPORT','artifacts/galyam-prototype'));OUT.mkdir(parents=True,exist_ok=True)
rows=[]
with sync_playwright() as pw:
    opts={'headless':True}
    if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**opts)
    for lang in ('fr','en'):
        for width,height in ((390,844),(768,1024),(1440,936)):
            for theme in ('light','dark'):
                row={'lang':lang,'width':width,'height':height,'theme':theme,'passed':False}
                ctx=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce',service_workers='block')
                external=[];errors=[]
                def intercept(route):
                    req=route.request;url=urlparse(req.url)
                    if req.method in ('GET','HEAD') and (url.netloc==urlparse(BASE).netloc or url.scheme in ('data','blob')):route.continue_()
                    else:external.append(req.url);route.abort()
                ctx.route('**/*',intercept);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
                try:
                    assert page.goto(BASE,wait_until='load').ok
                    if lang=='en':page.locator('#language').click()
                    if theme=='light':page.locator('#theme').click()
                    expect(page.locator('html')).to_have_attribute('lang',lang)
                    assert page.locator('html').evaluate("e=>e.classList.contains('light')")== (theme=='light')
                    expect(page.locator('[data-record]')).to_have_count(4)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                    page.screenshot(path=str(OUT/f'{lang}-{width}-{theme}-initial.png'),animations='disabled')
                    for id in ('D-101','D-102'):
                        card=page.locator('[data-record="'+id+'"]')
                        if id=='D-101':
                            card.locator('[data-action="qualify"]').click()
                            expect(card.locator('.tag')).to_have_text('Déclaré' if lang=='fr' else 'Declared')
                        for c in card.locator('input[type=checkbox]').all():c.check()
                        card.locator('[data-action="qualify"]').click()
                    expect(page.locator('[data-action="propose"]')).to_have_count(1)
                    page.locator('[data-action="propose"]').click()
                    expect(page.locator('[data-action="plan"]')).to_be_disabled()
                    page.locator('#role').select_option('a')
                    expect(page.locator('[data-record]')).to_have_count(2)
                    expect(page.locator('[data-record="D-102"]')).to_have_count(0)
                    expect(page.locator('[data-action="qualify"]')).to_have_count(0)
                    page.locator('[data-action="approve"]').click()
                    expect(page.locator('[data-action="approve"]')).to_have_count(0)
                    page.locator('#role').select_option('galyam');expect(page.locator('[data-action="plan"]')).to_be_disabled()
                    page.locator('#role').select_option('b');expect(page.locator('[data-record="D-101"]')).to_have_count(0)
                    page.locator('[data-action="approve"]').click()
                    page.locator('#role').select_option('enertchad');expect(page.locator('[data-view="aggregate"]')).to_be_visible()
                    expect(page.locator('[data-record]')).to_have_count(0);expect(page.locator('[data-proposal]')).to_have_count(0);expect(page.locator('#audit')).to_have_count(0)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                    page.screenshot(path=str(OUT/f'{lang}-{width}-{theme}-observer.png'),animations='disabled')
                    page.locator('#role').select_option('galyam');expect(page.locator('[data-action="plan"]')).to_be_enabled();page.locator('[data-action="plan"]').click()
                    proposal=page.locator('[data-proposal="P-1"]')
                    for c in proposal.locator('input[type=checkbox]').all():c.check()
                    proposal.locator('[data-action="close"]').click()
                    expect(proposal.locator('.tag')).to_have_text('Clôturé' if lang=='fr' else 'Closed')
                    expect(page.locator('#audit li')).to_have_count(7)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                    page.screenshot(path=str(OUT/f'{lang}-{width}-{theme}-galyam.png'),animations='disabled',full_page=True)
                    page.locator('#reset').click();expect(page.locator('[data-record]')).to_have_count(4);expect(page.locator('[data-proposal]')).to_have_count(0)
                    assert not external and not errors,(external,errors)
                    assert page.evaluate('localStorage.length===0 && sessionStorage.length===0')
                    row['passed']=True
                except Exception as exc:
                    row['error']=str(exc);page.screenshot(path=str(OUT/f'{lang}-{width}-{theme}-failure.png'),animations='disabled')
                finally:
                    rows.append(row);(OUT/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print(row,flush=True);ctx.close()
    browser.close()
print(f'{sum(r["passed"] for r in rows)}/{len(rows)} prototype scenarios passed.')
raise SystemExit(not all(r['passed'] for r in rows))
