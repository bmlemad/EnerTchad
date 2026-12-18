"""Read-only paired navigation geometry check for the home-frame experiment."""
import json, pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('artifacts/paired/navigation')
out.mkdir(parents=True,exist_ok=True)
rows=[]
with sync_playwright() as p:
    for engine in ('chromium','webkit'):
        browser=getattr(p,engine).launch()
        for variant,port in [('baseline',4175),('candidate',4176)]:
            base=f'http://127.0.0.1:{port}'
            for route,lang in [('/','fr'),('/index-en.html','en')]:
                for theme in ('light','dark'):
                    ctx=browser.new_context(viewport={'width':390,'height':844},color_scheme=theme,service_workers='block')
                    ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith(base+'/') or r.request.url.startswith(('data:','blob:')) else r.abort())
                    page=ctx.new_page()
                    for seq,size in enumerate([(390,844),(768,1024),(1440,900),(390,844)]):
                        try:
                            page.set_viewport_size({'width':size[0],'height':size[1]})
                            if page.url=='about:blank':
                                response=page.goto(base+route,wait_until='load',timeout=45000)
                                assert response and response.ok, f'HTTP {response.status if response else None}'
                            page.wait_for_function("""() => {
                                const n=document.getElementById('nav');
                                const a=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
                                return n&&Math.abs(n.offsetHeight-a)<=1;
                            }""", timeout=7000)
                            metrics=page.evaluate("""() => {
                                const n=document.getElementById('nav');
                                return {actual:n.offsetHeight,declared:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')),overflow:document.documentElement.scrollWidth>innerWidth+2};
                            }""")
                            assert not metrics['overflow'], 'horizontal overflow'
                            rows.append(dict(engine=engine,variant=variant,lang=lang,theme=theme,sequence=seq,width=size[0],metrics=metrics))
                            page.screenshot(path=str(out/f'{engine}-{variant}-{lang}-{theme}-{seq}-{size[0]}.png'),animations='disabled')
                        except Exception as e:
                            rows.append(dict(engine=engine,variant=variant,lang=lang,theme=theme,sequence=seq,width=size[0],error=str(e)))
                    ctx.close()
        browser.close()
(out/'results.json').write_text(json.dumps(rows,indent=2))
failed=[r for r in rows if 'error' in r]
print(f'Navigation geometry: {len(rows)-len(failed)}/{len(rows)} checks passed; failures: {len(failed)}')
if failed:
    print(json.dumps(failed,indent=2))
    raise SystemExit(1)
