"""Color Harmony: compare the exact baseline export with the candidate, offline.

No form submission or audience opt-in. All network requests other than local
GET/HEAD are blocked. Screenshots and JSON are diagnostic test artifacts.
"""
import asyncio
import io
import json
import os
import re
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

ROOT=Path("artifacts/color-harmony")
ROOT.mkdir(parents=True,exist_ok=True)
BASE=os.environ["BASE_URL"]
CAND=os.environ["CANDIDATE_URL"]
AXE=Path(os.environ["AXE_JS"]).read_text()
PAGES=[
 ("home-fr","/","fr"),("home-en","/index-en","en"),("home-ar","/ar","ar"),
 ("atlas-fr","/atlas/carte","fr"),("atlas-en","/atlas/carte-en","en"),
 ("boutique-fr","/boutique/","fr"),("boutique-en","/boutique/en/","en"),
 ("clients-fr","/boutique/clients","fr"),("clients-en","/boutique/en/clients","en"),
 ("galyam-fr","/achats","fr"),("galyam-en","/achats-en","en"),
 ("stim-fr","/stim/","fr"),("stim-en","/stim-en","en"),
 ("contact-fr","/contact","fr"),("contact-en","/contact-en","en"),("contact-ar","/ar-contact","ar")
]
COOKIE_PAGES={"home-fr","home-en","home-ar","boutique-fr","boutique-en"}
ORIGINAL={"home-fr","home-en","home-ar","atlas-fr","boutique-fr","clients-fr","galyam-fr","stim-fr"}
CONTROL={
 "atlas-fr":".et-map-picker select","atlas-en":".et-map-picker select",
 "contact-fr":"#ctForm #ctName","contact-en":"#ctForm #ctName","contact-ar":"#ctForm #ctName",
 "galyam-fr":"#sfForm input[name=organization]","galyam-en":"#sfForm input[name=organization]"
}
def lum(a):
    x=np.asarray(a,dtype=float)/255.0
    return np.sum(np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)*[.2126,.7152,.0722],axis=-1)
def ratio(a,b):
    x,y=lum(a),lum(b)
    return float((max(x,y)+.05)/(min(x,y)+.05))
def rgb(s):
    if not s.startswith("rgb"):return None
    v=[float(x) for x in re.findall(r"[\d.]+",s)]
    if len(v)<3:return None
    return v[:3]
async def axe(page,selector=None):
    return await page.evaluate("""async sel=>{const a=await window.axe.run(sel?document.querySelector(sel):document,{runOnly:{type:'rule',values:['color-contrast','link-in-text-block']}});const pack=v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary||'',checks:[...(n.any||[]),...(n.all||[]),...(n.none||[])].map(c=>({id:c.id,message:c.message,data:c.data}))}))});return {violations:a.violations.map(pack),incomplete:a.incomplete.map(pack)}}""",selector)
async def sample_text(locator,key,save=True):
    # Same image-based method as the 20 December audit, for one opaque font color.
    try:
        await locator.scroll_into_view_if_needed(timeout=12000)
        props=await locator.evaluate("""e=>{let s=getComputedStyle(e),c=document.createElement('canvas');c.width=c.height=1;let x=c.getContext('2d');x.fillStyle=s.webkitTextFillColor||s.color;x.fillRect(0,0,1,1);return {text:e.innerText.slice(0,220),color:s.webkitTextFillColor||s.color,rgba:[...x.getImageData(0,0,1,1).data],size:parseFloat(s.fontSize),weight:parseInt(s.fontWeight),clip:s.backgroundClip,mixed:[...e.querySelectorAll('span,em,strong,a')].some(n=>getComputedStyle(n).webkitTextFillColor!==s.webkitTextFillColor)}}""")
        if props["rgba"][3]!=255 or props["clip"]=="text" or props["mixed"]:
            return {"status":"not-measured","reason":"mixed/translucent/gradient foreground",**props}
        orig=await locator.screenshot(animations="disabled",timeout=12000)
        old=await locator.evaluate("""e=>{const old=e.getAttribute('style');e.style.setProperty('color','transparent','important');e.style.setProperty('-webkit-text-fill-color','transparent','important');e.style.setProperty('text-shadow','none','important');e.style.setProperty('text-decoration-color','transparent','important');return old}""")
        try: hidden=await locator.screenshot(animations="disabled",timeout=12000)
        finally: await locator.evaluate("(e,old)=>old===null?e.removeAttribute('style'):e.setAttribute('style',old)",old)
        a=np.asarray(Image.open(io.BytesIO(orig)).convert("RGB"),dtype=float)
        b=np.asarray(Image.open(io.BytesIO(hidden)).convert("RGB"),dtype=float)
        if a.shape!=b.shape:return {"status":"not-measured","reason":"dimensions changed",**props}
        fg=np.array(props["rgba"][:3])
        mask=(np.linalg.norm(a-b,axis=-1)>12)&(np.linalg.norm(a-fg,axis=-1)<55)
        if int(mask.sum())<100:return {"status":"not-measured","reason":"insufficient glyph sample",**props}
        l=lum(b[mask]);f=lum(fg)
        ratios=(np.maximum(f,l)+.05)/(np.minimum(f,l)+.05)
        threshold=3 if props["size"]>=24 or props["size"]>=18.67 and props["weight"]>=700 else 4.5
        result={"status":"measured",**props,"pixels":int(mask.sum()),"minimum":round(float(ratios.min()),3),"p05":round(float(np.percentile(ratios,5)),3),"threshold":threshold,"passed":bool(ratios.min()>=threshold)}
        if save:
            (ROOT/(key+"-text.png")).write_bytes(orig)
            (ROOT/(key+"-background.png")).write_bytes(hidden)
        return result
    except Exception as err:
        return {"status":"not-measured","reason":str(err)[:400]}
async def control(page,selector,key,theme):
    c=page.locator(selector).first
    await c.scroll_into_view_if_needed(timeout=12000)
    props=await c.evaluate("""e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {border:s.borderTopColor,borderWidth:parseFloat(s.borderTopWidth),background:s.backgroundColor,foreground:s.color,box:{x:r.x,y:r.y,width:r.width,height:r.height}}}""")
    image=await page.screenshot(animations="disabled",timeout=12000)
    a=np.asarray(Image.open(io.BytesIO(image)).convert("RGB"),dtype=float)
    b=props["box"];y=round(b["y"]);x0=max(0,round(b["x"]+b["width"]*.25));x1=min(a.shape[1],round(b["x"]+b["width"]*.75))
    bc=rgb(props["border"])
    expected=[120,138,148] if theme=="light" else [103,142,136]
    ret={**props,"expected":expected,"expectedBorder":bc==expected,"pixelMeasured":False}
    if y>3 and y+5<a.shape[0] and x1>x0 and bc:
        outside=np.median(a[y-3:y-1,x0:x1],axis=(0,1));inside=np.median(a[y+3:y+5,x0:x1],axis=(0,1))
        actual=np.median(a[y:y+1,x0:x1],axis=(0,1))
        ret.update(pixelMeasured=True,borderPixels=actual.tolist(),outside=outside.tolist(),inside=inside.tolist(),
                   borderVsOutside=round(ratio(bc,outside),3),borderVsInside=round(ratio(bc,inside),3),
                   fillVsOutside=round(ratio(inside,outside),3))
    # Programmatic focus (no click or submission); record actual :focus-visible and outline.
    await c.focus()
    focus=await c.evaluate("""e=>{const s=getComputedStyle(e);return {focused:document.activeElement===e,focusVisible:e.matches(':focus-visible'),outline:s.outlineStyle,outlineColor:s.outlineColor,outlineWidth:s.outlineWidth}}""")
    ret["focus"]=focus
    await page.screenshot(path=str(ROOT/(key+"-control.png")),animations="disabled",timeout=12000)
    return ret
async def ctx_for(browser,base,width,theme):
    ctx=await browser.new_context(viewport={"width":width,"height":900},color_scheme=theme,reduced_motion="reduce",service_workers="block",device_scale_factor=1)
    val="1" if theme=="light" else "0"
    await ctx.add_init_script("localStorage.setItem('et-plight','"+val+"');localStorage.setItem('et-jlight','"+val+"')")
    await ctx.route("**/*",lambda r:r.continue_() if r.request.method in ("GET","HEAD") and (r.request.url.startswith(base+"/") or r.request.url.startswith("data:")) else r.abort())
    return ctx
async def one(browser,base,kind,label,path,lang,width,theme,sem):
    async with sem:
      key=f"{kind}-{label}-{width}-{theme}";rec={"kind":kind,"page":label,"path":path,"width":width,"theme":theme,"errors":[]}
      ctx=await ctx_for(browser,base,width,theme);page=await ctx.new_page()
      page.on("pageerror",lambda e:rec["errors"].append(str(e)))
      try:
        resp=await page.goto(base+path,wait_until="load",timeout=45000)
        rec["status"]=resp.status;rec["finalURL"]=page.url
        assert resp.status==200
        await page.evaluate("document.fonts.ready")
        await page.evaluate(AXE)
        banner=page.locator("#et-consent")
        try: await banner.wait_for(state="visible",timeout=15000)
        except Exception: pass
        rec["bannerVisible"]=await banner.is_visible()
        if rec["bannerVisible"]:
            rec["banner"]=await banner.evaluate("""e=>{const s=getComputedStyle(e),a=getComputedStyle(e.querySelector('a')),b=getComputedStyle(e.querySelector('button'));return {background:s.backgroundColor,link:a.color,linkFill:a.webkitTextFillColor,underline:a.textDecorationLine,buttonBorder:b.borderTopColor,filter:s.backdropFilter}}""")
            rec["cookieAxe"]=await axe(page,"#et-consent")
            if width==390 and label in COOKIE_PAGES:
                await page.screenshot(path=str(ROOT/(key+"-cookie.png")),animations="disabled")
                if theme=="light":
                    rec["cookieText"]=await sample_text(banner.locator("a"),key+"-cookie")
            if kind=="candidate" and theme=="light":
                assert rec["banner"]["linkFill"]=="rgb(14, 78, 138)",rec["banner"]
                assert "underline" in rec["banner"]["underline"]
                if width<=768:assert rec["banner"]["background"] in ("rgba(255, 255, 255, 0.95)","rgb(255, 255, 255)"),rec["banner"]
                assert rec["banner"]["buttonBorder"]=="rgb(120, 138, 148)",rec["banner"]
            if kind=="candidate" and width==390 and label in COOKIE_PAGES:
                assert not rec["cookieAxe"]["violations"],rec["cookieAxe"]["violations"]
                if theme=="light":
                    assert rec.get("cookieText",{}).get("passed"),rec.get("cookieText")
            await banner.locator(".et-choices button").first.click()
            assert not await banner.is_visible()
            rec["consentState"]=await page.evaluate("window.etAudienceConsent.status()")
            assert rec["consentState"]=="denied"
        if kind=="baseline":
            return rec
        assert rec["bannerVisible"],"audience choice absent on tested page"
        await page.evaluate("window.scrollTo(0,0)")
        rec["dom"]=await page.evaluate("""()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,light:document.documentElement.classList.contains('et-plight')||document.documentElement.classList.contains('et-jlight'),width:innerWidth,scroll:document.documentElement.scrollWidth,tokens:Object.fromEntries(['--et-ui-action','--et-premium-emerald','--et-premium-link','--et-ch-control-border'].map(k=>[k,getComputedStyle(document.documentElement).getPropertyValue(k).trim()]))})""")
        assert rec["dom"]["lang"].startswith(lang) and rec["dom"]["light"]==(theme=="light") and (lang!="ar" or rec["dom"]["dir"]=="rtl"),rec["dom"]
        assert rec["dom"]["scroll"]<=width+2,rec["dom"]
        rec["colorAxe"]=await axe(page)
        await page.screenshot(path=str(ROOT/(key+".png")),animations="disabled",timeout=20000)
        if label in ORIGINAL and width in (390,1440,768):
            rec["h1"]=await sample_text(page.locator("h1").first,key+"-h1")
            assert rec["h1"].get("passed"),rec["h1"]
        if label=="home-ar":
            editorial=page.locator('#main-content.et-home .pp-link[href$="#contenu-local"]').first
            rec["arabicEditorial"]=await sample_text(editorial,key+"-arabic-editorial")
            assert rec["arabicEditorial"].get("passed"),rec["arabicEditorial"]
            assert rec["arabicEditorial"]["rgba"]==([14,78,138,255] if theme=="light" else [145,206,255,255]),rec["arabicEditorial"]
        if label in CONTROL and width in (390,1440):
            rec["control"]=await control(page,CONTROL[label],key,theme)
            assert rec["control"]["expectedBorder"],rec["control"]
            if rec["control"]["pixelMeasured"]:
                assert max(rec["control"]["borderVsOutside"],rec["control"]["borderVsInside"],rec["control"]["fillVsOutside"])>=3,rec["control"]
            assert rec["control"]["focus"]["focused"],rec["control"]
        if label.startswith("clients"):
            link=page.locator('.ec-status > a[href$="#parcours"]').first
            if await link.count():
                rec["clientLink"]=await link.evaluate("e=>({color:getComputedStyle(e).color,fill:getComputedStyle(e).webkitTextFillColor,decoration:getComputedStyle(e).textDecorationLine})")
                assert "underline" in rec["clientLink"]["decoration"],rec["clientLink"]
            action=page.locator(".ec-primary").first
            if await action.count():
                rec["action"]=await action.evaluate("e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).webkitTextFillColor})")
                assert rec["action"]["background"]==("rgb(0, 111, 100)" if theme=="light" else "rgb(212, 166, 74)"),rec["action"]
        assert not rec["errors"],rec["errors"]
        # Existing composite indeterminates are not declared compliant.
        # Confirmed violations in post-consent content are reported, not hidden.
        rec["technicalPass"]=True
      except Exception as e:
        rec["error"]=str(e)[:1200];rec["technicalPass"]=False
      finally:
        await ctx.close()
        print(key,rec.get("status"),rec.get("technicalPass"),rec.get("error",""),flush=True)
      return rec

async def run():
    sem=asyncio.Semaphore(3)
    async with async_playwright() as p:
        browser=await p.chromium.launch()
        # The exact previous export is used for the original failed cookie scenes
        # and language/theme comparison in matching local environments.
        baseline=await asyncio.gather(*(one(browser,BASE,"baseline",*pg,390,t,sem) for pg in PAGES if pg[0] in COOKIE_PAGES for t in ("light","dark")))
        (ROOT/"baseline.json").write_text(json.dumps(baseline,ensure_ascii=False,indent=2))
        cases=[]
        for pg in PAGES:
            widths=[390,1440]+([320,768,2560] if pg[0] in ("home-fr","home-ar") else [])
            cases.extend((pg,w,t) for w in widths for t in ("light","dark"))
        candidate=await asyncio.gather(*(one(browser,CAND,"candidate",*pg,w,t,sem) for pg,w,t in cases))
        (ROOT/"candidate.json").write_text(json.dumps(candidate,ensure_ascii=False,indent=2))
        await browser.close()
    bad=[x for x in candidate if not x.get("technicalPass")]
    basebad=[x for x in baseline if "error" in x or not x.get("bannerVisible")]
    confirmed=[x for x in candidate if x.get("colorAxe",{}).get("violations")]
    incompletes=sum(len(v["nodes"]) for x in candidate for v in x.get("colorAxe",{}).get("incomplete",[]))
    summary={"baselineCases":len(baseline),"baselineFailed":len(basebad),"candidateCases":len(candidate),"technicalPass":len(candidate)-len(bad),"cookieScans":sum("cookieAxe" in x for x in candidate),"cookieViolationCases":sum(bool(x.get("cookieAxe",{}).get("violations")) for x in candidate),"contentViolationCases":len(confirmed),"incompleteOccurrences":incompletes,"titleMeasured":sum(x.get("h1",{}).get("status")=="measured" for x in candidate),"titlePassed":sum(bool(x.get("h1",{}).get("passed")) for x in candidate),"functionalControlsMeasured":sum("control" in x for x in candidate),"arabicEditorialMeasured":sum(x.get("arabicEditorial",{}).get("status")=="measured" for x in candidate),"arabicEditorialPassed":sum(bool(x.get("arabicEditorial",{}).get("passed")) for x in candidate)}
    (ROOT/"summary.json").write_text(json.dumps(summary,indent=2))
    print(json.dumps(summary,indent=2))
    if bad or basebad or confirmed or summary["cookieViolationCases"]:raise SystemExit(1)
asyncio.run(run())

