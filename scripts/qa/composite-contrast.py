"""Targeted diagnostic on a pinned EnerTchad export, not a WCAG certification.
No external requests, no real opt-ins and no transactions.
"""
import asyncio
import io
import json
import os
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:4173"
ROOT = Path(os.environ.get("COMPOSITE_OUTPUT", "artifacts/composite-contrast"))
ROOT.mkdir(parents=True, exist_ok=True)
PAGES = {
    "home-fr": ("/", [("status", ".hm-home-status"), ("editorial", ".hm-note")]),
    "home-en": ("/index-en", [("status", ".hm-home-status"), ("editorial", ".hm-note")]),
    "home-ar": ("/ar", [("editorial", "#main-content .pp-link")]),
    "galyam-fr": ("/achats", [("hero-operator", ".pp-hero a.pp-link[href$='#operateurs']"), ("hero-surplus", ".pp-hero a.pp-link[href$='#surplus-management']"), ("label", ".gp-section-head .gp-label"), ("note", ".gp-note")]),
    "galyam-en": ("/achats-en", [("hero-operator", ".pp-hero a.pp-link[href$='#operateurs']"), ("hero-surplus", ".pp-hero a.pp-link[href$='#surplus-management']"), ("label", ".gp-section-head .gp-label"), ("note", ".gp-note")]),
    "boutique-fr": ("/boutique/", [("hero-secondary", ".pp-hero .pp-link-l"), ("small-print", "#main-content small > a")]),
    "boutique-en": ("/boutique/en/", [("hero-secondary", ".pp-hero .pp-link-l"), ("small-print", "#main-content small > a")]),
    "clients-fr": ("/boutique/clients", [("status-link", ".ec-status > a[href$='#parcours']"), ("status-copy", ".ec-status > p"), ("action", ".ec-primary")]),
    "clients-en": ("/boutique/en/clients", [("status-link", ".ec-status > a[href$='#parcours']"), ("status-copy", ".ec-status > p"), ("action", ".ec-primary")]),
    "contact-fr": ("/contact", [("caption-link", "#main-content small > a"), ("privacy-link", ".et-privacy > a")]),
    "contact-en": ("/contact-en", [("caption-link", "#main-content small > a"), ("privacy-link", ".et-privacy > a")]),
    "contact-ar": ("/ar-contact", [("hero-secondary", ".pp-hero .pp-link-l"), ("content-link", "#main-content .pp-link")]),
    "atlas-fr": ("/atlas/carte", [("heading", ".et-map .et-map-title"), ("caption", ".et-map .et-map-hint")]),
    "atlas-en": ("/atlas/carte-en", [("heading", ".et-map .et-map-title"), ("caption", ".et-map .et-map-hint")]),
    "stim-fr": ("/stim/", [("caption-link", "#main-content small > a"), ("content-link", "#main-content .pp-link")]),
    "stim-en": ("/stim-en", [("caption-link", "#main-content small > a"), ("content-link", "#main-content .pp-link")]),
}
SHARED = [("footer-motto", ".pft-motto"), ("footer-contact", ".pft-contact a[href^='mailto:']"), ("footer-legal", ".pft-legal")]
def lum(a):
    x = np.asarray(a, dtype=float) / 255
    return np.sum(np.where(x <= .04045, x/12.92, ((x+.055)/1.055)**2.4)*[.2126,.7152,.0722], axis=-1)
def rgb(im):
    return np.asarray(Image.open(io.BytesIO(im)).convert("RGB"), dtype=float)

async def sample(page, selector, key):
    rec = {"selector":selector}
    loc = None
    for item in await page.locator(selector).all():
        if await item.is_visible():
            loc = item
            break
    if loc is None:
        return {**rec,"status":"not-measured","reason":"no visible matching element"}
    try:
        await loc.scroll_into_view_if_needed(timeout=10000)
        props = await loc.evaluate("""e=>{
          const cs=getComputedStyle(e),canvas=document.createElement('canvas');canvas.width=canvas.height=1;
          let ctx=canvas.getContext('2d');ctx.fillStyle=cs.webkitTextFillColor||cs.color;ctx.fillRect(0,0,1,1);
          const ancestors=[];for(let n=e;n;n=n.parentElement){let s=getComputedStyle(n);if(+s.opacity<.999||s.mixBlendMode!=='normal'||s.filter!=='none')ancestors.push(n.tagName+':'+s.opacity+';'+s.mixBlendMode+';'+s.filter)}
          const descendants=[...e.querySelectorAll('*')].filter(n=>[...n.childNodes].some(x=>x.nodeType===3&&x.textContent.trim())&&n.getBoundingClientRect().width&&n.getBoundingClientRect().height);
          return {text:e.innerText.trim().slice(0,220),color:cs.webkitTextFillColor||cs.color,rgba:[...ctx.getImageData(0,0,1,1).data],size:parseFloat(cs.fontSize),weight:parseInt(cs.fontWeight),clip:cs.backgroundClip,ancestors,
           mixed:descendants.some(n=>getComputedStyle(n).webkitTextFillColor!==cs.webkitTextFillColor||getComputedStyle(n).fontSize!==cs.fontSize||getComputedStyle(n).fontWeight!==cs.fontWeight),decoration:cs.textDecorationLine}
        }""")
        rec.update(props)
        if (not props["text"] or props["rgba"][3]!=255 or "text" in props["clip"] or props["ancestors"] or props["mixed"]):
            return {**rec,"status":"not-measured","reason":"mixed/transparent/filtered foreground or absent text"}
        original = await loc.screenshot(animations="disabled",timeout=10000)
        # Hide glyph fill, not element color (which can also colour its border, SVG or background).
        old = await loc.evaluate("""e=>{let nodes=[e,...e.querySelectorAll('*')].filter(n=>n===e||[...n.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()));return nodes.map(n=>{let old=n.getAttribute('style');n.style.setProperty('-webkit-text-fill-color','transparent','important');n.style.setProperty('text-shadow','none','important');n.style.setProperty('text-decoration-color','transparent','important');return old})}""")
        try:
            hidden = await loc.screenshot(animations="disabled",timeout=10000)
        finally:
            await loc.evaluate("""(e,old)=>{let nodes=[e,...e.querySelectorAll('*')].filter(n=>n===e||[...n.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()));nodes.forEach((n,i)=>old[i]===null?n.removeAttribute('style'):n.setAttribute('style',old[i]))}""",old)
        a,b=rgb(original),rgb(hidden)
        if a.shape!=b.shape:
            return {**rec,"status":"not-measured","reason":"dimensions changed"}
        fg=np.array(props["rgba"][:3])
        mask=(np.linalg.norm(a-b,axis=-1)>12)&(np.linalg.norm(a-fg,axis=-1)<55)
        if int(mask.sum())<45:
            return {**rec,"status":"not-measured","reason":"insufficient glyph sample","pixels":int(mask.sum())}
        l=lum(b[mask]); f=lum(fg)
        ratios=(np.maximum(f,l)+.05)/(np.minimum(f,l)+.05)
        threshold=3 if props["size"]>=24 or (props["size"]>=18.67 and props["weight"]>=700) else 4.5
        (ROOT/f"{key}-text.png").write_bytes(original)
        (ROOT/f"{key}-background.png").write_bytes(hidden)
        return {**rec,"status":"measured","pixels":int(mask.sum()),"threshold":threshold,
                "minimum":round(float(ratios.min()),3),"p05":round(float(np.percentile(ratios,5)),3),
                "median":round(float(np.median(ratios)),3),"below":round(float(np.mean(ratios<threshold)),4),
                "diagnosis":"review" if ratios.min()<threshold else "pass"}
    except Exception as exc:
        return {**rec,"status":"not-measured","reason":str(exc)[:250]}

async def scenario(browser,label,path,targets,width,theme,sem):
    async with sem:
        key=f"{label}-{width}-{theme}"
        rec={"page":label,"route":path,"width":width,"theme":theme,"samples":[],"errors":[]}
        ctx=await browser.new_context(viewport={"width":width,"height":900},color_scheme=theme,reduced_motion="reduce",device_scale_factor=1,service_workers="block")
        await ctx.add_init_script("localStorage.setItem('et-plight','"+("1" if theme=="light" else "0")+"');localStorage.setItem('et-jlight','"+("1" if theme=="light" else "0")+"')")
        await ctx.route("**/*",lambda r:r.continue_() if r.request.method in ("GET","HEAD") and (r.request.url.startswith(BASE+"/") or r.request.url.startswith("data:")) else r.abort())
        page=await ctx.new_page()
        page.on("pageerror",lambda e:rec["errors"].append(str(e)))
        try:
            response=await page.goto(BASE+path,wait_until="load",timeout=45000)
            assert response.status==200
            await page.evaluate("document.fonts.ready")
            banner=page.locator("#et-consent")
            await banner.wait_for(state="visible",timeout=10000)
            await banner.locator(".et-choices button").first.click()
            assert await page.evaluate("window.etAudienceConsent.status()")=="denied"
            actual=await page.evaluate("document.documentElement.classList.contains('et-plight')||document.documentElement.classList.contains('et-jlight')")
            assert actual==(theme=="light")
            for name,selector in targets+SHARED:
                result=await sample(page,selector,key+"-"+name)
                rec["samples"].append({"role":name,**result})
            rec["technicalPass"]=not rec["errors"]
        except Exception as e:
            rec["technicalPass"]=False
            rec["error"]=str(e)[:400]
        finally:
            await ctx.close()
        print(key,rec["technicalPass"],[(x["role"],x.get("minimum"),x.get("diagnosis")) for x in rec["samples"]],flush=True)
        return rec

async def main():
    sem=asyncio.Semaphore(3)
    async with async_playwright() as p:
        browser=await p.chromium.launch()
        # All 16 routes at 390 px; primary routes also desktop.
        cases=[(label,path,targets,width,theme) for label,(path,targets) in PAGES.items() for width in ([390,1440] if label in ("home-fr","home-ar","galyam-fr","galyam-en","boutique-fr","clients-fr","contact-fr","atlas-fr") else [390]) for theme in ("light","dark")]
        records=await asyncio.gather(*(scenario(browser,*case,sem) for case in cases))
        await browser.close()
    samples=[{**{k:r[k] for k in ("page","width","theme")},**x} for r in records for x in r["samples"]]
    measured=[x for x in samples if x["status"]=="measured"]
    suspects=[x for x in measured if x["diagnosis"]=="review"]
    summary={"cases":len(records),"technicalPass":sum(r["technicalPass"] for r in records),"samples":len(samples),"measured":len(measured),"pass":len(measured)-len(suspects),"review":len(suspects),"notMeasured":len(samples)-len(measured)}
    (ROOT/"report.json").write_text(json.dumps(records,ensure_ascii=False,indent=2))
    (ROOT/"review.json").write_text(json.dumps(suspects,ensure_ascii=False,indent=2))
    (ROOT/"summary.json").write_text(json.dumps(summary,indent=2))
    print(json.dumps(summary,indent=2))
    # Diagnostic findings deliberately retained; CI fails for technical execution failure.
    if summary["technicalPass"]!=summary["cases"] or not measured:
        raise SystemExit(1)
asyncio.run(main())
