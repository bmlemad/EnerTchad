"""Read-only QA of a loopback export, never the live site. Zero external requests."""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:4173'
engine = os.environ.get('QA_ENGINE', 'chromium')
assert engine in ('chromium','firefox','webkit')
out = pathlib.Path('artifacts/ultra-phase1') / engine
out.mkdir(parents=True, exist_ok=True)
results = []
widths = [320,360,390,414,768,1024,1440,2560]
homes = [('/', 'fr'), ('/index-en','en'),('/ar','ar')]
forms = [('/contact','ctForm'),('/contact-en','ctForm'),('/ar-contact','ctForm'),('/achats','sfForm'),('/achats-en','sfForm')]
def persist():
    (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
def run(browser, route, width, theme, motion, kind):
    result=dict(browser=engine,route=route,width=width,theme=theme,motion=motion,kind=kind,passed=False)
    ctx=browser.new_context(viewport={'width':width,'height':900},color_scheme=theme,
                            reduced_motion=motion,service_workers='block')
    ctx.add_init_script("localStorage.setItem('et-plight', '"+('1' if theme=='light' else '0')+"')")
    posts=[]
    def intercept(r):
        q=r.request
        if q.method not in ('GET','HEAD'):
            posts.append(q.method+' '+q.url)
            r.abort()
        elif q.url.startswith(BASE+'/'):
            r.continue_()
        else:
            r.abort()
    ctx.route('**/*',intercept)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        link=BASE+route+('#contact-accueil' if kind=='home' else '')
        response=page.goto(link,wait_until='load',timeout=45000)
        assert response and response.ok
        if kind=='home':
            a=page.locator('#contact-accueil .hm-maquette-routing article').first
            expect(a).to_be_visible()
            a.scroll_into_view_if_needed()
            assert a.evaluate("""el => {
              for(let n=el;n;n=n.parentElement) {
                const c=getComputedStyle(n);
                if(Number(c.opacity)<0.99 || c.display==='none' || c.visibility==='hidden')return false;
              }
              return true;
            }"""), 'routing card/ancestor not readable immediately'
            assert page.locator('#contact-accueil .hm-maquette-routing article').count()==8
        elif kind=='catalogue':
            page.locator('#grid .pc-add').first.click()
            page.locator('#oCta').click()
            expect(page.locator('#modal')).to_have_class(__import__('re').compile('on'))
            expect(page.locator('#mMail')).to_be_disabled()
            assert page.locator('#mMail').get_attribute('href') is None
            assert page.evaluate('Boolean(window.__qtxt)')
            expect(page.locator('#mCopy')).to_be_enabled()
            page.keyboard.press('Escape')
        else:
            form=page.locator('#'+kind)
            expect(form).to_have_attribute('data-et-delivery','disabled')
            expect(form.locator('button[type=submit]')).to_be_disabled()
            status=page.locator('#ctDeliveryStatus' if kind=='ctForm' else '#sfStatus')
            expect(status).to_be_visible()
            # A synthetic submit event must not attempt any transmission.
            form.evaluate("el=>el.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))")
            expect(form.locator('button[type=submit]')).to_be_disabled()
            status.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'horizontal overflow'
        assert not posts, posts
        assert not errors, errors
        result['passed']=True
    except Exception as e:
        result['error']=str(e)
    finally:
        result['attemptedNonReadRequests']=len(posts)
        result['errors']=errors
        results.append(result)
        if not result['passed'] or width in (390,768,1440) and motion=='no-preference':
            try:
                page.screenshot(path=str(out/f"{kind}-{route.strip('/').replace('/','-') or 'fr'}-{width}-{theme}-{motion}.png"),animations='disabled')
            except Exception as e:
                result['screenshotError']=str(e)
        persist()
        print(json.dumps(result,ensure_ascii=False),flush=True)
        ctx.close()
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    for route,lang in homes:
        for w in widths:
            for theme in ('light','dark'):
                for motion in ('no-preference','reduce'):
                    run(browser,route,w,theme,motion,'home')
    for route,form in forms + [('/boutique/','catalogue'),('/boutique/en/','catalogue')]:
        for w in (390,1440):
            for theme in ('light','dark'):
                run(browser,route,w,theme,'reduce',form)
    browser.close()
failed=[r for r in results if not r['passed']]
print(f'{engine} — {len(results)-len(failed)}/{len(results)} passed; failures={len(failed)}')
sys.exit(bool(failed))
