"""Phase 4 read-only browser QA of compiled catalogue and customer journeys."""
import json, os, re
from pathlib import Path
from urllib.parse import urlparse, parse_qs, urljoin
from playwright.sync_api import sync_playwright, expect

BASE='http://127.0.0.1:4173'
OUT=Path('artifacts/phase4-boutique-clients')
OUT.mkdir(parents=True,exist_ok=True)
rows=[]
def intercept(route):
    req=route.request
    url=urlparse(req.url)
    if req.method in ('GET','HEAD') and (url.netloc=='127.0.0.1:4173' and url.scheme=='http' or url.scheme in ('data','blob')):
        route.continue_()
    else:
        route.abort()
def visit(page,path):
    response=page.goto(urljoin(BASE,path),wait_until='load',timeout=45000)
    assert response and response.ok, path
    for label in ('Refuser la mesure d’audience','Refuse audience measurement','J’ai compris','Got it','I understand'):
        loc=page.get_by_role('button',name=label,exact=True).first
        if loc.is_visible(): loc.click()
def settle_order(page):
    order=page.locator('#order')
    expect(order).to_be_focused()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'horizontal overflow'
    assert order.evaluate("el=>{const r=el.getBoundingClientRect();const n=document.querySelector('#nav').getBoundingClientRect();return r.top>=Math.max(0,n.bottom)-2&&r.top<innerHeight-40}"),'quote heading obscured'
def run_case(page, lang, w, h, theme):
    start='/boutique/en/' if lang=='en' else '/boutique/'
    other='/boutique/' if lang=='en' else '/boutique/en/'
    visit(page,start)
    order=page.locator('#order')
    expect(order).to_have_css('position','sticky' if w>=901 and h>=700 else 'static')
    expect(page.locator('#oCta')).to_be_disabled()
    expect(page.locator('#cartCount')).to_have_text('0')
    expect(page.locator('.btop-r .bback')).to_be_visible()
    # Use a multi-variant product; prove an invalid fractional quantity is refused.
    card=page.locator('#grid .pc').filter(has=page.locator('select.pc-pack')).first
    expect(card).to_be_visible()
    qty=card.locator('input[type=number]')
    pack=card.locator('select.pc-pack')
    index=1
    pack.select_option(index=index)
    qty.fill('1.5')
    card.locator('.pc-add').click()
    expect(page.locator('#cartCount')).to_have_text('0')
    qty.fill('2')
    card.locator('.pc-add').click()
    expect(page.locator('#cartCount')).to_have_text('1')
    expect(page.locator('#oTotal')).to_have_text('2')
    if w<=900: settle_order(page)
    # Explicit quote access has the correct focus and respects the header.
    page.locator('.cart-btn').click()
    settle_order(page)
    page.screenshot(path=str(OUT/f'{lang}-{w}-{h}-{theme}-panel.png'),animations='disabled')
    expect(page.locator('#oCta')).to_be_enabled()
    first_variant=page.locator('#olist .oi-q').inner_text()
    expect(page.locator('#olist .oitem')).to_have_count(1)
    expect(page.locator('#olist .oi-q')).to_contain_text('2 ×')
    same_data=page.evaluate("JSON.parse(sessionStorage.getItem('et-catalogue-selection-v1'))")
    assert same_data['items'][0]['q']==2 and same_data['items'][0]['variant']==index,same_data
    # Quote is a preview, not a purchase. Verify payload, never follow send links.
    cta=page.locator('#oCta')
    cta.click()
    modal=page.locator('#modal')
    expect(modal).to_be_visible()
    expect(modal.locator('#msum>div')).to_have_count(1)
    expect(modal.locator('#msum')).to_contain_text('2 ×')
    mail=urlparse(modal.locator('#mMail').get_attribute('href'))
    wa=urlparse(modal.locator('#mWa').get_attribute('href'))
    assert mail.scheme=='mailto' and mail.path=='contact@enertchad.com'
    assert wa.scheme=='https' and wa.netloc=='wa.me'
    assert '2 ×' in parse_qs(mail.query)['body'][0] and '2 ×' in parse_qs(wa.query)['text'][0]
    # Tab trapping and Escape focus restoration.
    for _ in range(7):
        page.keyboard.press('Tab')
        assert modal.evaluate('(el)=>el.contains(document.activeElement)')
    page.screenshot(path=str(OUT/f'{lang}-{w}-{h}-{theme}-quote.png'),animations='disabled')
    page.keyboard.press('Escape')
    expect(modal).to_be_hidden()
    expect(cta).to_be_focused()
    order.locator('.quote-return').click()
    expect(page.locator('#catalogue-filters')).to_be_focused()
    # Reload, change language and move to the corresponding customer space.
    page.reload(wait_until='load')
    expect(page.locator('#oTotal')).to_have_text('2')
    expect(page.locator('#olist .oi-q')).to_have_text(first_variant)
    visit(page,other)
    expect(page.locator('#cartCount')).to_have_text('1')
    expect(page.locator('#oTotal')).to_have_text('2')
    assert page.evaluate("JSON.parse(sessionStorage.getItem('et-catalogue-selection-v1'))")==same_data
    visit(page,start)
    expect(page.locator('#oTotal')).to_have_text('2')
    page.locator('.btop-r .bback').click()
    expect(page.locator('#vitrine-boutique')).to_have_count(1)
    assert 'clients' in urlparse(page.url).path
    b2b=page.locator('#industriels a[href*="profil=b2b"]').first
    expect(b2b).to_have_count(1)
    assert parse_qs(urlparse(b2b.get_attribute('href')).query)['profil']==['b2b']
    expect(page.locator('#fournisseurs a[href*="achats"]').first).to_have_count(1)
    page.screenshot(path=str(OUT/f'{lang}-{w}-{h}-{theme}-clients.png'),animations='disabled')
    back=page.locator('#vitrine-boutique a[href*="boutique"]').first
    expect(back).to_have_count(1)
    visit(page,back.get_attribute('href'))
    expect(page.locator('#oTotal')).to_have_text('2')
    expect(page.locator('#olist .oi-q')).to_have_text(first_variant)
    rm=page.locator('#olist .oi-rm')
    rm.click()
    expect(page.locator('#cartCount')).to_have_text('0')
    expect(page.locator('#oCta')).to_be_disabled()
    expect(page.locator('#order')).to_be_focused()
    return {'quantityValidation':True,'quotePreview':True,'sessionRoundtrip':True,'b2bRoute':True}

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for lang in ('fr','en'):
        for w,h in ((390,844),(768,1024),(1440,936),(1280,600)):
            for theme in ('light','dark'):
                row=dict(lang=lang,width=w,height=h,theme=theme,passed=False)
                ctx=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block')
                ctx.route('**/*',intercept)
                ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"')")
                page=ctx.new_page()
                try:
                    row.update(run_case(page,lang,w,h,theme));row['passed']=True
                except Exception as exc:
                    row['error']=str(exc)
                    page.screenshot(path=str(OUT/f'{lang}-{w}-{h}-{theme}-failure.png'),animations='disabled',timeout=30000)
                finally:
                    rows.append(row);(OUT/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
                    print(row,flush=True);ctx.close()
    browser.close()
fails=[r for r in rows if not r['passed']]
print(f'Phase 4 QA: {len(rows)-len(fails)}/{len(rows)} passed.')
raise SystemExit(bool(fails))
