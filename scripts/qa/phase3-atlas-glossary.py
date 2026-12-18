"""Phase 3 browser QA against a local export only; all non-loopback requests blocked."""
import json, os, re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE='http://127.0.0.1:4173'
OUT=Path('artifacts/phase3-atlas-glossary')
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
    response=page.goto(BASE+path,wait_until='load',timeout=45000)
    assert response and response.ok, path
    for text in ('Refuser la mesure d’audience','Refuse audience measurement','J’ai compris','Got it','I understand'):
        loc=page.get_by_role('button',name=text,exact=True).first
        if loc.is_visible():loc.click()
def open_details(loc):
    loc.evaluate("el=>{for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true}")
def unique_ids(page):
    return page.locator('#grid .term').evaluate_all("els=>els.map(e=>e.id)")
def glossary_nojs(page,lang):
    route='/glossaire-petrolier'+('-en' if lang=='en' else '')
    visit(page,route+'#t-eor')
    ids=unique_ids(page)
    assert len(ids)==len(set(ids))==79
    expect(page.locator('#t-eor')).to_be_visible()
    expect(page.locator('#q')).to_be_hidden()
    schema=page.locator('[data-glossary-schema][itemtype="https://schema.org/DefinedTermSet"]')
    expect(schema).to_have_count(1)
    expect(schema.locator('[itemprop=hasDefinedTerm][itemtype="https://schema.org/DefinedTerm"]')).to_have_count(79)
    expect(schema.locator('[itemprop=description]')).to_have_count(79)
    return {'terms':len(ids),'structuredTerms':79}
def glossary_js(page,lang):
    route='/glossaire-petrolier'+('-en' if lang=='en' else '')
    visit(page,route)
    q=page.locator('#q')
    expect(q).to_be_visible()
    assert len(set(unique_ids(page)))==79
    expect(page.locator('#grid .term:visible')).to_have_count(79)
    q.fill('zzzz-phase3-no-result')
    expect(page.locator('#grid .term:visible')).to_have_count(0)
    expect(page.locator('#empty')).to_be_visible()
    q.fill('EOR')
    expect(page.locator('#t-eor')).to_be_visible()
    q.fill('')
    suffix='t-local-content-tchad' if lang=='en' else 't-contenu-local-tchad'
    page.locator('.cats button[data-c="cadre"]').click()
    expect(page.locator('#'+suffix)).to_be_hidden()
    assert len(set(unique_ids(page)))==79
    page.evaluate("value=>location.hash=value",'#'+suffix)
    expect(page.locator('#'+suffix)).to_be_visible()
    expect(page.locator('.cats button[data-c="all"]')).to_have_attribute('aria-pressed','true')
    assert len(set(unique_ids(page)))==79
    expect(page.locator('[data-glossary-schema]')).to_have_count(1)
    expect(page.locator('[data-glossary-schema] [itemprop=hasDefinedTerm]')).to_have_count(79)
    return {'terms':79,'filterAndAnchor':True}
def atlas_search(page,lang):
    path='/index-en' if lang=='en' else '/'
    expected='/atlas-en' if lang=='en' else '/atlas/'
    visit(page,path)
    page.keyboard.press('Control+k')
    q=page.locator('#cmdk-input')
    expect(q).to_be_visible()
    q.fill('Atlas')
    first=page.locator('#cmdk-option-0')
    expect(first).to_have_attribute('href',expected)
    expect(first).to_have_attribute('aria-selected','true')
    expect(q).to_have_attribute('aria-activedescendant','cmdk-option-0')
    q.press('Enter')
    expect(page).to_have_url(BASE+expected)
    return {'canonicalRoute':expected}
def atlas(page,lang):
    route='/atlas/carte'+('-en' if lang=='en' else '')
    visit(page,route)
    cad=page.locator('#cadmap')
    open_details(cad)
    listing=page.locator('.cdm-list')
    open_details(listing.locator('summary'))
    listing.evaluate("e=>e.open=true")
    plot=cad.locator('.cdm-blk')
    expect(plot).to_have_count(72)
    expect(listing.locator('button[data-i]')).to_have_count(72)
    ids=plot.evaluate_all("els=>els.map(e=>e.dataset.i)")
    list_ids=listing.locator('button[data-i]').evaluate_all("els=>els.map(e=>e.dataset.i)")
    assert len(set(ids))==72 and set(ids)==set(list_ids)
    picker=page.locator('[data-et-map="cadastre"] .et-map-picker select')
    expect(picker).to_be_visible()
    expect(picker.locator('option[data-map-id]')).to_have_count(72)
    for key,count in [('att',11),('lib',40),('chg',8),('con',13),('all',72)]:
        chip=page.locator('.cdm-chip[data-f="'+key+'"]')
        expect(chip.locator('b')).to_have_text(str(count))
        chip.click()
        expect(chip).to_have_attribute('aria-pressed','true')
        expect(listing.locator('summary b')).to_have_text(str(count))
        expect(listing.locator('.cdm-g:not([hidden]) button[data-i]')).to_have_count(count)
        expect(picker.locator('option[data-map-id]:not([disabled])')).to_have_count(count)
    page.locator('.cdm-chip[data-f="att"]').click()
    two=listing.locator('.cdm-g-att button[data-i]')
    first,second=two.nth(0),two.nth(1)
    key=first.get_attribute('data-i')
    option=picker.locator('option[data-map-id="'+key+'"]')
    picker.select_option(value=option.get_attribute('value'))
    title=cad.locator('.cdm-blk[data-i="'+key+'"] title').text_content()
    expect(page.locator('[data-cdm-selection]')).to_have_text(title)
    expect(first).to_have_attribute('aria-pressed','true')
    expect(cad).to_have_attribute('data-f','att')
    key2=second.get_attribute('data-i')
    second.focus()
    second.press('Enter')
    expect(second).to_be_focused()
    expect(second).to_have_attribute('aria-pressed','true')
    expect(first).to_have_attribute('aria-pressed','false')
    expect(cad.locator('.cdm-blk[data-i="'+key2+'"]')).to_have_class(re.compile(r'\bhl\b'))
    expect(cad).to_have_attribute('data-f','att')
    second.scroll_into_view_if_needed()
    theme=page.locator('html').evaluate("e=>e.classList.contains('et-plight')?'light':'dark'")
    page.screenshot(path=str(OUT/f'{lang}-cadastre-{page.viewport_size["width"]}-{theme}.png'),animations='disabled')
    page.locator('.cdm-chip[data-f="lib"]').click()
    expect(second).to_have_attribute('aria-pressed','false')
    expect(picker).to_have_value('')
    refs=[listing.locator('button[data-i="'+str(i)+'"]').text_content() for i in (23,32)]
    assert refs[0]!=refs[1]
    page.locator('.cdm-chip[data-f="all"]').click()
    # Basin picker and direct keyboard activation, no synthetic coordinate click.
    basin=page.locator('[data-et-map="basins"] .et-map-picker select')
    open_details(basin)
    expect(basin).to_be_visible()
    doba=page.locator('#atc-map [data-k="doba"]')
    bongor=page.locator('#atc-map [data-k="bongor"]')
    basin.select_option(label=doba.get_attribute('aria-label'))
    expect(doba).to_have_attribute('aria-pressed','true')
    expect(page.locator('#atc-pt')).to_contain_text('Doba')
    page.locator('[data-et-map="basins"] [data-map-action="reset"]').click()
    bongor.focus()
    bongor.press('Enter')
    expect(bongor).to_have_attribute('aria-pressed','true')
    expect(doba).to_have_attribute('aria-pressed','false')
    expect(page.locator('#atc-pt')).to_contain_text('Bongor')
    expect(basin.locator('option:checked')).to_have_attribute('data-map-key','bongor')
    expect(bongor).to_have_class(re.compile(r'\bis-map-target\b'))
    expect(doba).not_to_have_class(re.compile(r'\bis-map-target\b'))
    expect(page.locator('#atc-panel')).to_have_css('position','sticky' if page.viewport_size['width']>=901 else 'static')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'horizontal overflow'
    return {'entries':72,'counts':[11,40,8,13],'directoryAndPicker':True,'keyboard':True}
with sync_playwright() as pw:
    launch={'headless':True}
    if os.environ.get('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**launch)
    for lang in ('fr','en'):
        cases=[('glossary-nojs',False,390,844,'default',glossary_nojs)]
        for width,height in ((390,844),(768,1024),(1440,936)):
            for theme in ('light','dark'):
                cases.extend([('glossary',True,width,height,theme,glossary_js),('atlas',True,width,height,theme,atlas),('atlas-search',True,width,height,theme,atlas_search)])
        for name,js,width,height,theme,test in cases:
            if os.environ.get('GLOSSARY_ONLY') and not name.startswith('glossary'):continue
            row=dict(case=name,lang=lang,width=width,theme=theme,passed=False)
            context=browser.new_context(java_script_enabled=js,viewport={'width':width,'height':height},service_workers='block',reduced_motion='reduce')
            context.route('**/*',intercept)
            if js:context.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"')")
            page=context.new_page()
            try:
                row.update(test(page,lang));row['passed']=True
            except Exception as exc:
                row['error']=str(exc)
            finally:
                page.screenshot(path=str(OUT/f'{lang}-{name}-{width}-{theme}.png'),animations='disabled',timeout=30000)
                rows.append(row);(OUT/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
                print(row,flush=True);context.close()
    browser.close()
fails=[r for r in rows if not r['passed']]
print(f'Phase 3 QA: {len(rows)-len(fails)}/{len(rows)} passed.')
raise SystemExit(bool(fails))
