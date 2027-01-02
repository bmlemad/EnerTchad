"""Read-only QA of a loopback export, never the live site. Zero external requests."""
import http.client, http.server, json, os, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:4173'
engine = os.environ.get('QA_ENGINE', 'chromium')
assert engine in ('chromium','firefox','webkit')
out = pathlib.Path('artifacts/ultra-phase1') / engine
out.mkdir(parents=True, exist_ok=True)
# Reject-only loopback proxy for WebKit. Unlike Playwright route interception,
# it leaves local stylesheet responses to the browser's native HTTP/CSSOM stack.
class DenyProxy(http.server.BaseHTTPRequestHandler):
    def deny(self):
        self.send_response(403)
        self.send_header('Content-Length', '0')
        self.end_headers()
    do_CONNECT = do_GET = do_HEAD = do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_TRACE = deny
    def log_message(self, *args):
        pass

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
    # A route handler, even when its matcher excludes local URLs, enables
    # WebKit's global request interception. Native CSSOM is the test subject:
    # use no route handlers at all for this engine. The launch proxy rejects
    # external traffic; local server independently rejects non-GET/HEAD (405).
    if engine=='webkit':
        ctx.on('request',lambda q:posts.append(q.method+' '+q.url)
               if q.method not in ('GET','HEAD') else None)
    else:
        ctx.route('**/*',intercept)
    page=ctx.new_page()
    errors=[]
    failed_resources=[]
    bad_responses=[]
    console_errors=[]
    unexpected_external_responses=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda req:failed_resources.append({
        'url':req.url,'resourceType':req.resource_type,'failure':req.failure
    }) if req.url.startswith(BASE+'/') else None)
    page.on('response',lambda res:bad_responses.append({
        'url':res.url,'status':res.status,'resourceType':res.request.resource_type
    }) if res.url.startswith(BASE+'/') and res.status>=400 else None)
    page.on('console',lambda msg:console_errors.append(msg.text[:500]) if msg.type=='error' else None)
    if engine=='webkit':
        page.on('response',lambda res:unexpected_external_responses.append({'url':res.url,'status':res.status})
                if res.url.startswith(('http://','https://')) and not res.url.startswith(BASE+'/') and 200<=res.status<400 else None)
    css_state="""() => [...document.querySelectorAll('head link[rel="stylesheet"]')].map(l=>{
      let count=0,error=null;
      try {count=l.sheet?.cssRules.length||0}catch(e){error=String(e)}
      return {href:l.getAttribute('href'),pendingHref:l.getAttribute('data-h'),
        media:l.media,deferred:l.hasAttribute('data-et-defer'),rules:count,error,
        ready:!!l.href&&!!l.sheet&&count>0&&(!l.hasAttribute('data-et-defer')||l.media!=='not all')};
    })"""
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
        if kind=='home':
            # A visible card alone is insufficient: WebKit can render only inline
            # critical styles while all external CSS is still missing. Preserve
            # the immediate visibility/overflow check above, then verify the
            # documented deferred-css loader completes in every browser.
            result['cssAtInitialCheck']=page.evaluate(css_state)
            page.wait_for_function("() => {const sheets=("+css_state+")();return sheets.length>0&&sheets.every(x=>x.ready)}",timeout=12000)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'horizontal overflow after full CSS'
            assert not [x for x in bad_responses if x['resourceType'] in ('stylesheet','script')], bad_responses
            # Signature 2027: verify the rendered cards, image and language-specific layout.
            if page.locator('main[data-et-signature="2027"]').count():
                assert page.locator('main h1').count()==1
                assert page.locator('#signature-hub .sig-card').count()==4
                assert page.locator('#signature-projects .sig-card').count()==3
                # 1er janvier 2027 : trois segments + STIM SA sur l'accueil FR et EN ; l'arabe garde cinq cartes.
                assert page.locator('#chaine article[data-pole-card]').count()==(5 if route=='/ar' else 4)
                assert page.locator('#tchad').count()==1
                if route=='/ar':
                    expect(page.locator('html')).to_have_attribute('dir','rtl')
                cards=page.locator('.sig-card')
                cards.first.scroll_into_view_if_needed()
                result['signature']=cards.evaluate_all(r"""els=>{
                  const lum=c=>{const rgb=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255);
                    return rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)};
                  return els.map(a=>{const c=getComputedStyle(a),r=a.getBoundingClientRect();
                    const ratios=[...a.querySelectorAll('.sig-title,.sig-description')].map(n=>{
                      const t=getComputedStyle(n), l=lum(t.webkitTextFillColor||t.color), b=lum(c.backgroundColor);
                      return (Math.max(l,b)+.05)/(Math.min(l,b)+.05)});
                    return {href:a.getAttribute('href'),width:r.width,height:r.height,contrast:Math.min(...ratios), background:c.backgroundColor,
                      inBounds:r.left>=-2&&r.right<=innerWidth+2,scrollWidth:a.scrollWidth,clientWidth:a.clientWidth};
                  });
                }""")
                assert all(c['contrast']>=4.5 and c['height']>=44 and c['inBounds'] and c['scrollWidth']<=c['clientWidth']+2 for c in result['signature']), result['signature']
                page.locator('#signature-hub .sig-card').first.focus()
                assert page.locator('#signature-hub .sig-card').first.evaluate("el=>el===document.activeElement")
                hero=page.locator('main.et-home > header.et-hero')
                assert hero.count()==1
                assert page.locator('#top').count()==1, 'duplicate top anchor'
                hero.scroll_into_view_if_needed()
                image=hero.locator('img.et-hero-bg')
                assert image.count()==1
                image.scroll_into_view_if_needed()
                page.wait_for_function("()=>{const i=document.querySelector('main.et-home > header.et-hero img.et-hero-bg');return i.complete&&i.naturalWidth>0}",timeout=10000)
                # Verify the selected responsive candidate and priority at runtime.
                # Resource timings are diagnostic: a browser may expose the reused
                # preload as the link entry, the image entry, or both.
                result['heroPriority'] = image.evaluate(r"""img=>{
                  const link=document.querySelector('link#et-bg-hero-preload');
                  const source=img.parentElement.querySelector('source[type="image/avif"]');
                  const viewport=document.querySelector('meta[name="viewport"]');
                  const timing=performance.getEntriesByType('resource').filter(e=>/\/refining-(320|480|800|1400)\.(avif|webp)$/.test(e.name)).map(e=>({
                    url:e.name,initiator:e.initiatorType,startMs:e.startTime,endMs:e.responseEnd,transferBytes:e.transferSize
                  }));
                  return {loading:img.getAttribute('loading'),priority:img.getAttribute('fetchpriority'),
                    src:img.currentSrc,preloadCount:document.querySelectorAll('link#et-bg-hero-preload').length,
                    preloadPriority:link?.getAttribute('fetchpriority'),preloadMedia:link?.getAttribute('media'),
                    viewportBeforeHint:!!viewport&&!!link&&!!(viewport.compareDocumentPosition(link)&Node.DOCUMENT_POSITION_FOLLOWING),
                    responsiveMatch:!!link&&!!source&&link.getAttribute('imagesrcset')===source.getAttribute('srcset')
                      &&link.getAttribute('imagesizes')===source.getAttribute('sizes'),timing};
                }""")
                priority=result['heroPriority']
                assert priority['loading']=='eager' and priority['priority']=='high' and priority['preloadCount']==1, priority
                assert priority['preloadPriority']=='high' and priority['preloadMedia'] is None and priority['responsiveMatch'], priority
                assert priority['viewportBeforeHint'], priority
                assert priority['src'].startswith(BASE+'/assets/img/collection-20261117/refining-'), priority
                assert not [r for r in priority['timing'] if r['transferBytes']>0 and r['url']!=priority['src']], priority
                result['cssInline'] = page.evaluate("""() => {
                  const hints=[...document.querySelectorAll('head link[data-et-home-css-preload]')];
                  const sheets=[...document.querySelectorAll('head link[rel="stylesheet"]')];
                  const routeInline=[...document.querySelectorAll('head style[data-et-home-route-inline]')];
                  const inline=document.querySelector('head style[data-et-home-css-inline]');
                  const hero=document.querySelector('#et-bg-hero-preload');
                  return {hints:hints.length,hintDetails:hints.map(h=>({href:h.href,rel:h.rel,as:h.as,marker:h.dataset.etHomeCssPreload,ordered:!!hero&&!!(hero.compareDocumentPosition(h)&4)&&sheets.every(s=>!!(h.compareDocumentPosition(s)&4))})),sheets:sheets.map(s=>s.href),groups:sheets.map(s=>s.getAttribute('data-et-home-route-css')),routeInline:routeInline.map(s=>({group:s.dataset.etHomeRouteCss,applied:!!s.sheet&&s.sheet.cssRules.length>0,hash:s.dataset.etHomeRouteInline,ordered:sheets.every(x=>!!(x.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING))&&!!(s.compareDocumentPosition(inline)&Node.DOCUMENT_POSITION_FOLLOWING)})),inline:inline?{hash:inline.dataset.etHomeCssInline,applied:!!inline.sheet&&inline.sheet.cssRules.length>0,ordered:sheets.every(s=>!!(s.compareDocumentPosition(inline)&Node.DOCUMENT_POSITION_FOLLOWING))}:null,
                    duplicateSignature:performance.getEntriesByType('resource').some(e=>e.name.includes('home-signature-2027.css'))};
                }""")
                css_inline=result['cssInline']
                if route=='/ar':
                    assert css_inline['hints']==0 and css_inline['inline'] is None,css_inline
                else:
                    assert css_inline['hints']==1 and len(css_inline['sheets'])==1,css_inline
                    assert css_inline['hintDetails']==[{'href':css_inline['sheets'][0],'rel':'preload','as':'style','marker':'combined','ordered':True}],css_inline
                    assert css_inline['groups']==['bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css'],css_inline
                    assert [s['group'] for s in css_inline['routeInline']]==['home-2026.css','immersif-2026.css'] and all(s['applied'] and s['ordered'] and len(s['hash'])==12 for s in css_inline['routeInline']),css_inline
                    assert len(css_inline['sheets'])==1 and '/assets/chrome/home-route-blocking.css?v=' in css_inline['sheets'][0] and css_inline['inline']['applied'] and css_inline['inline']['ordered'] and not css_inline['duplicateSignature'],css_inline
                    # The independently named layers are synchronous, with their
                    # precedence declared before the external blocking links.
                    layers=page.evaluate(r"""()=>[...document.querySelectorAll('head style[data-et-home-layer]')].map(s=>{
                      const n=s.dataset.etHomeLayer, earlier=[...document.querySelectorAll('head style')].find(x=>x!==s&&x.textContent.includes('@layer '+n+';'));
                      const links=[...document.querySelectorAll('head link[rel=stylesheet]')];
                      return {name:n,applied:!!s.sheet&&s.sheet.cssRules.length>0,
                        ordered:!!earlier&&links.every(l=>(earlier.compareDocumentPosition(l)&4)&&(l.compareDocumentPosition(s)&4))};
                    })""")
                    assert [x['name'] for x in layers]==['et-verre.et-map-ui','et-image-qa','et-visual-coherence','et-design-system'] and all(x['applied'] and x['ordered'] for x in layers),layers
                    result['homeLayers']=layers
                    # Scroll the previously off-screen SVG into view. Its reserved
                    # geometry must remain stable and its keyboard target usable.
                    viewport=page.locator('#tchad .et-map--energy .et-map-viewport')
                    assert viewport.count()==1
                    before=viewport.bounding_box()
                    viewport.scroll_into_view_if_needed()
                    viewport.focus()
                    page.wait_for_function("()=>{const s=document.querySelector('#tchad .et-map--energy .et-map-viewport > svg');return !!s&&s.getBoundingClientRect().height>100&&s.getBoundingClientRect().width>100}")
                    after=viewport.bounding_box()
                    assert before and after and min(after['width'],after['height'])>100 and abs(before['width']-after['width'])<=1 and abs(before['height']-after['height'])<=1,(before,after)
                    assert viewport.evaluate("e=>document.activeElement===e"), 'map keyboard focus'
                    result['mapGeometry']={'width':after['width'],'height':after['height']}

                result['visualSignature']=page.evaluate(r"""()=>{
                  const rect=n=>n.getBoundingClientRect();
                  const hero=document.querySelector('main.et-home > header.et-hero'), panel=hero.querySelector('.hm-verre'),
                    credit=hero.querySelector('.sig-photo-credit'), pic=hero.querySelector('img.et-hero-bg'),
                    hub=document.querySelector('#signature-hub'), title=hub.querySelector('h2'), grid=hub.querySelector('.sig-grid');
                  const H=rect(hero), P=rect(panel), C=rect(credit), I=rect(pic), T=rect(title), G=rect(grid);
                  const nested=[...document.querySelectorAll('.sig-card :is(.sig-title,.sig-description)')].map(n=>{
                    const s=getComputedStyle(n);return {background:s.backgroundColor,image:s.backgroundImage,shadow:s.boxShadow,border:s.borderTopWidth}
                  });
                  return {headingGap:G.top-T.bottom, panelTop:P.top-H.top, panelLeft:P.left-H.left,
                    panelRight:H.right-P.right, captionGap:C.top-I.bottom, captionToBottom:H.bottom-C.bottom,
                    creditOverlapsPanel:P.left<C.right&&P.right>C.left&&P.top<C.bottom&&P.bottom>C.top,
                    creditInHero:C.left>=H.left-2&&C.right<=H.right+2&&C.bottom<=H.bottom+2,
                    nestedGlass:nested.filter(s=>s.background!=='rgba(0, 0, 0, 0)'||s.image!=='none'||s.shadow!=='none'||s.border!=='0px')};
                }""")
                visual=result['visualSignature']
                assert visual['headingGap']>=12 and visual['creditInHero'] and not visual['nestedGlass'] and not visual['creditOverlapsPanel'], visual
                if width<=900:
                    assert abs(visual['captionGap'])<=4, visual
                else:
                    assert 0<=visual['captionToBottom']<=24, visual
                    assert visual['panelLeft']>=16 and visual['panelRight']>=16, visual
                if route=='/ar':
                    assert visual['panelTop']<=100, visual
                if width in (390,768,1440) and motion=='no-preference':
                    label=route.strip('/') or 'fr'
                    page.evaluate('window.scrollTo(0,0)')
                    page.screenshot(path=str(out/f"hero-consent-{label}-{width}-{theme}.png"),animations='disabled')
                    consent=page.locator('#et-consent button').first
                    if consent.is_visible():
                        consent.click()  # Refuse optional measurement on the isolated QA origin.
                        expect(page.locator('#et-consent')).not_to_be_visible()
                    page.evaluate('document.activeElement?.blur()')
                    page.locator('#signature-hub').scroll_into_view_if_needed()
                    page.screenshot(path=str(out/f"signature-hub-{label}-{width}-{theme}.png"),animations='disabled')
                    page.locator('#signature-projects').scroll_into_view_if_needed()
                    page.screenshot(path=str(out/f"signature-projects-{label}-{width}-{theme}.png"),animations='disabled')
            if width in (390,768,1440) and motion=='no-preference':
                page.evaluate('window.scrollTo(0,0)')
                expect(page.locator('h1').first).to_be_visible()
                page.screenshot(path=str(out/f"hero-{route.strip('/').replace('/','-') or 'fr'}-{width}-{theme}.png"),animations='disabled')
                page.locator('#contact-accueil .hm-maquette-routing article').first.scroll_into_view_if_needed()
        assert not posts, posts
        assert not unexpected_external_responses, unexpected_external_responses
        assert not errors, errors
        result['passed']=True
    except Exception as e:
        result['error']=str(e)
    finally:
        result['attemptedNonReadRequests']=len(posts)
        result['unexpectedExternalResponses']=unexpected_external_responses
        result['errors']=errors
        result['failedLocalResources']=failed_resources[:40]
        result['badLocalResponses']=bad_responses[:40]
        result['consoleErrors']=console_errors[:20]
        if kind=='home':
            try:
                result['cssFinal']=page.evaluate(css_state)
                result['layout']=page.evaluate("""() => {
                    const w=innerWidth, root=document.documentElement;
                    const overs=[...document.querySelectorAll('body *')].map(n=>{
                        const r=n.getBoundingClientRect();return {tag:n.tagName,id:n.id,cls:String(n.className).slice(0,100),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width)}
                    }).filter(x=>x.width>w+2||x.right>w+2||x.left<-2).sort((a,b)=>b.width-a.width).slice(0,12);
                    const title=document.querySelector('#contact-accueil h2');
                    const c=title&&getComputedStyle(title);
                    return {viewport:w,documentWidth:root.scrollWidth,cssReady:root.hasAttribute('data-et-css'),
                        fontStatus:document.fonts.status,bodyMargin:getComputedStyle(document.body).margin,
                        heading:c?{color:c.color,fontFamily:c.fontFamily,fontSize:c.fontSize}:null,overflow:overs};
                }""")
                if result['passed'] and (not result['cssFinal'] or not all(x['ready'] for x in result['cssFinal'])):
                    result['passed']=False;result['error']='stylesheet not fully applied at final capture'
            except Exception as e:
                result['diagnosticError']=str(e)
        results.append(result)
        if not result['passed'] or width in (390,768,1440) and motion=='no-preference':
            try:
                page.screenshot(path=str(out/f"{kind}-{route.strip('/').replace('/','-') or 'fr'}-{width}-{theme}-{motion}.png"),animations='disabled')
            except Exception as e:
                result['screenshotError']=str(e)
        persist()
        print(json.dumps(result,ensure_ascii=False),flush=True)
        ctx.close()
# Isolated cold-menu regression. The controller response is deliberately held,
# not the whole page, so the first real keyboard/touch activation occurs before
# the actual controller initializes. This is separate from native CSSOM QA.
def run_early_menu(browser, route, scenario):
    result=dict(browser=engine,route=route,width=390,kind='early-menu',scenario=scenario,passed=False)
    ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block',
                            reduced_motion='reduce',has_touch=True)
    if route=='/index-en':
        ctx.add_init_script("window.PerformanceObserver=undefined")
    held=[]
    posts=[]
    errors=[]
    def intercept(r):
        q=r.request
        if q.method not in ('GET','HEAD'):
            posts.append(q.method+' '+q.url)
            r.abort()
        elif not q.url.startswith(BASE+'/'):
            r.abort()
        elif '/c_ac04328f0f47.js?' in q.url:
            held.append(r)
        else:
            r.continue_()
    ctx.route('**/*',intercept)
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        response=page.goto(BASE+route,wait_until='domcontentloaded',timeout=30000)
        assert response and response.ok
        toggle=page.locator('#navTog')
        expect(toggle).to_be_visible(timeout=10000)
        assert toggle.get_attribute('aria-expanded') == 'false', 'initial collapsed state must be explicit'
        assert toggle.get_attribute('data-et-menu-ready') is None, 'controller was not held'
        if scenario=='touch':
            toggle.tap(timeout=10000)
        else:
            toggle.focus()
            toggle.press('Enter')
        expect(toggle).to_have_attribute('aria-busy','true',timeout=3000)
        if scenario=='double':
            toggle.press('Enter')
        elif scenario=='escape':
            page.keyboard.press('Escape')
        elif scenario=='focus':
            page.locator('h1').first.evaluate("el => {el.setAttribute('tabindex','-1');el.focus()}")
        if scenario in ('double','escape','focus'):
            expect(toggle).not_to_have_attribute('aria-busy','true')
        for _ in range(100):
            if held: break
            page.wait_for_timeout(50)
        assert len(held)==1, 'expected exactly one delayed controller request'
        held.pop().continue_()
        expected='true' if scenario in ('keyboard','touch') else 'false'
        expect(toggle).to_have_attribute('data-et-menu-ready','true',timeout=15000)
        expect(toggle).to_have_attribute('aria-expanded',expected,timeout=15000)
        expect(toggle).not_to_have_attribute('aria-busy','true')
        # Confirm the unmodified controller handles the next activation normally.
        toggle.focus()
        toggle.press('Enter')
        expect(toggle).to_have_attribute('aria-expanded','false' if expected=='true' else 'true')
        if expected=='false':
            toggle.press('Enter')
            expect(toggle).to_have_attribute('aria-expanded','false')
        assert not posts, posts
        assert not errors, errors
        result['passed']=True
    except Exception as e:
        result['error']=str(e)
    finally:
        result['attemptedNonReadRequests']=len(posts)
        result['errors']=errors
        results.append(result)
        persist()
        print(json.dumps(result,ensure_ascii=False),flush=True)
        ctx.close()

def run_all():
    proxy = None
    try:
        launch_args={}
        if engine=='webkit':
            proxy = http.server.ThreadingHTTPServer(('127.0.0.1',0),DenyProxy)
            threading.Thread(target=proxy.serve_forever,daemon=True).start()
            port=proxy.server_address[1]
            # Verify that our proxy rejects an absolute-form HTTP target and CONNECT
            # locally, without issuing any external request.
            for method,target in [('GET','http://example.invalid/'),('CONNECT','example.invalid:443')]:
                probe=http.client.HTTPConnection('127.0.0.1',port,timeout=5)
                probe.request(method,target)
                resp=probe.getresponse()
                assert resp.status==403, 'reject-only proxy not operational'
                resp.read(); probe.close()
            launch_args['proxy']={'server':f'http://127.0.0.1:{port}','bypass':'127.0.0.1'}
        with sync_playwright() as p:
            browser=getattr(p,engine).launch(**launch_args)
            home_cases=[(route,w,theme,motion,'home') for route,lang in homes
                        for w in widths for theme in ('light','dark') for motion in ('no-preference','reduce')]
            # Diagnose the three representative home pages first. A systemic
            # CSSOM failure is a failed QA (not a skip or acceptance) and avoids
            # ninety-six repeated 12s timeouts with no new diagnostic evidence.
            if engine=='webkit':
                initial=[(route,390,'light','no-preference','home') for route,lang in homes]
                for case in initial:
                    run(browser,*case)
                def cssom_failure(row):
                    styles=row.get('cssFinal',[])
                    return not row['passed'] and bool(styles) and all('SecurityError' in str(x.get('error')) for x in styles)
                if all(cssom_failure(row) for row in results):
                    browser.close()
                    print('WebKit: systemic CSSOM SecurityError on all three home languages; full QA NOT validated.',flush=True)
                    return
                home_cases=[case for case in home_cases if case not in initial]
            for case in home_cases:
                run(browser,*case)
            for route,form in forms + [('/boutique/','catalogue'),('/boutique/en/','catalogue')]:
                for w in (390,1440):
                    for theme in ('light','dark'):
                        run(browser,route,w,theme,'reduce',form)
            for route in ('/','/index-en'):
                for scenario in ('keyboard','touch','double','escape','focus'):
                    run_early_menu(browser,route,scenario)
            browser.close()
    finally:
        if proxy is not None:
            proxy.shutdown()
            proxy.server_close()

run_all()
failed=[r for r in results if not r['passed']]
expected=134
print(f'{engine} — {len(results)-len(failed)}/{expected} passed; failures={len(failed)}; executed={len(results)}')
sys.exit(bool(failed) or len(results)!=expected)
