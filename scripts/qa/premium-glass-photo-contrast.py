"""Sampling guard for photographic hero contrast in a real Chromium export.
Tests actual glyph backgrounds (not a CSS token or nominal image average).
Only opaque, single-color hero titles are assessed; other text, gradients,
focus/hover and all other WCAG criteria still require separate review.
"""
import argparse
import asyncio
import io
import json
import re
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

PAGES = [
    ('home-fr','/index.html'),('home-en','/index-en.html'),('home-ar','/ar.html'),
    ('galyam-fr','/achats.html'),('galyam-en','/achats-en.html'),
    ('partners-fr','/groupe.html'),('partners-en','/groupe-en.html'),
    ('boutique-fr','/boutique/index.html'),('boutique-en','/boutique/en/index.html'),
]

def luminance(a):
    x=a/255.
    return np.sum(np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)*[.2126,.7152,.0722],axis=-1)

async def main():
    p=argparse.ArgumentParser()
    p.add_argument('--base',default='http://127.0.0.1:8770')
    p.add_argument('--chromium')
    p.add_argument('--output',default='artifacts/premium-glass/photo-contrast')
    p.add_argument('--jobs',type=int,default=3)
    args=p.parse_args()
    out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    results=[]
    sem=asyncio.Semaphore(args.jobs)
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=args.chromium)
        async def run(label,path,theme,width):
            async with sem:
                r=dict(page=label,theme=theme,width=width)
                ctx=await browser.new_context(viewport={'width':width,'height':900},color_scheme=theme,
                    reduced_motion='reduce',service_workers='block',device_scale_factor=1)
                await ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"')")
                page=await ctx.new_page()
                await page.route('**/*',lambda x:x.continue_() if x.request.url.startswith(args.base+'/') or x.request.url.startswith('data:') else x.abort())
                try:
                    nav=await page.goto(args.base+path,wait_until='load')
                    assert nav.status==200
                    refusal=page.locator('#et-consent .et-choices button').first
                    if await refusal.is_visible():await refusal.click()
                    await page.evaluate('document.fonts.ready')
                    h=page.locator('h1').first
                    await h.scroll_into_view_if_needed()
                    await page.wait_for_timeout(250)
                    props=await h.evaluate("""e=>{const s=getComputedStyle(e);return {color:s.webkitTextFillColor||s.color,size:parseFloat(s.fontSize),weight:parseInt(s.fontWeight),text:e.innerText,backgroundClip:s.backgroundClip}}""")
                    # Reject rather than silently pass an unsupported foreground.
                    channels=[float(x) for x in re.findall(r'[\d.]+',props['color'])]
                    assert len(channels) in (3,4) and (len(channels)==3 or channels[3]==1) and props['backgroundClip']!='text', 'Unsupported foreground'
                    original=await h.screenshot(animations='disabled')
                    previous=await h.evaluate("""e=>{let old=e.getAttribute('style');e.style.setProperty('color','transparent','important');e.style.setProperty('-webkit-text-fill-color','transparent','important');e.style.setProperty('text-shadow','none','important');return old}""")
                    hidden=await h.screenshot(animations='disabled')
                    await h.evaluate("(e,old)=>old===null?e.removeAttribute('style'):e.setAttribute('style',old)",previous)
                    a=np.asarray(Image.open(io.BytesIO(original)).convert('RGB'),dtype=float)
                    b=np.asarray(Image.open(io.BytesIO(hidden)).convert('RGB'),dtype=float)
                    assert a.shape==b.shape, 'Screenshot sizes differ'
                    fg=np.array(channels[:3])
                    # Find changed pixels close to the computed glyph color, excluding
                    # antialiased fringes and unrelated moving background pixels.
                    mask=(np.linalg.norm(a-b,axis=-1)>12)&(np.linalg.norm(a-fg,axis=-1)<55)
                    assert mask.sum()>=100,'Insufficient glyph samples'
                    l=luminance(b[mask]);f=luminance(fg)
                    ratio=(np.maximum(l,f)+.05)/(np.minimum(l,f)+.05)
                    threshold=3 if props['size']>=24 or props['size']>=18.67 and props['weight']>=700 else 4.5
                    r.update(props,threshold=threshold,minimum=round(float(ratio.min()),3),
                             p05=round(float(np.percentile(ratio,5)),3),pixels=int(mask.sum()),
                             passed=bool(ratio.min()>=threshold))
                    (out/f'{label}-{theme}-{width}.png').write_bytes(original)
                    (out/f'{label}-{theme}-{width}-background.png').write_bytes(hidden)
                except Exception as exc:r.update(error=str(exc),passed=False)
                finally:
                    await ctx.close()
                    results.append(r)
                    (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
                    print(label,theme,width,r.get('minimum'),r.get('passed'),r.get('error',''),flush=True)
        await asyncio.gather(*(run(*x,t,w) for x in PAGES for t in ('light','dark') for w in (390,768,1440)))
        await browser.close()
    failures=[r for r in results if not r.get('passed')]
    print(f'{len(results)} photographic title samples; {len(failures)} failures.')
    return bool(failures)
if __name__=='__main__':raise SystemExit(asyncio.run(main()))
