"""Compiled-site Galyam intent routes; no submission or outbound traffic."""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
BASE='http://127.0.0.1:4173';OUT=Path('artifacts/galyam-site');OUT.mkdir(parents=True,exist_ok=True)
rows=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for lang in ('fr','en','ar'):
  for w,h in ((390,844),(768,1024),(1440,936)):
   for theme in ('light','dark'):
    row=dict(lang=lang,width=w,theme=theme,passed=False);errors=[];blocked=[]
    ctx=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block')
    def intercept(route):
     u=urlparse(route.request.url)
     if route.request.method in ('GET','HEAD') and (u.netloc=='127.0.0.1:4173' or u.scheme in ('data','blob')):route.continue_()
     else:blocked.append(route.request.method);route.abort()
    ctx.route('**/*',intercept);ctx.add_init_script("localStorage.setItem('et-plight','"+('1' if theme=='light' else '0')+"')")
    p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
    try:
     path='/ar-contact' if lang=='ar' else '/achats-en' if lang=='en' else '/achats'
     assert p.goto(BASE+path,wait_until='load').ok
     for label in ('Refuser la mesure d’audience','Refuse audience measurement','J’ai compris','Got it','I understand','رفض قياس الجمهور'):
      loc=p.get_by_role('button',name=label,exact=True).first
      if loc.is_visible():loc.click()
     refusal=p.locator('#et-consent .et-choices button').first
     if refusal.is_visible():refusal.click()
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     if lang=='ar':expect(p.locator('html')).to_have_attribute('dir','rtl')
     notice=p.locator('[data-galyam-contact-boundary]');expect(notice).to_be_visible();notice.scroll_into_view_if_needed()
     expect(notice).to_contain_text({'fr':'modalités de transmission','en':'arrangements for forwarding','ar':'آلية إحالة الطلب'}[lang])
     expect(notice).to_contain_text({'fr':'confidentiels','en':'confidential','ar':'السرية'}[lang])
     p.screenshot(path=str(OUT/f'{lang}-{w}-{theme}-boundary.png'),animations='disabled')
     anchor=notice.locator('a[href*="profil=surplus"]') if lang=='ar' else p.locator('#surplus-management .gp-contact a[href*="profil=surplus"]')
     expect(anchor).to_have_count(1)
     anchor.click();expect(p.locator('#ctType')).to_have_value('Surplus Management — Galyam Procurement')
     privacy=p.locator('#ctForm .et-privacy:not([role=status])')
     expect(privacy).to_have_count(1)
     expect(privacy).to_contain_text({'fr':'Aucun envoi ni dépôt de dossier','en':'Submission and file intake are unavailable','ar':'لا يمكن إرسال النموذج أو إيداع ملف'}[lang])
     expect(privacy.locator('a')).to_have_attribute('href','/confidentialite-en' if lang=='en' else '/confidentialite')
     expect(p.locator('#ctDeliveryStatus')).to_be_visible()
     expect(p.locator('#ctForm [type=submit]')).to_be_disabled()
     expect(p.locator('#ctForm')).to_have_attribute('data-et-delivery','disabled')
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     p.screenshot(path=str(OUT/f'{lang}-{w}-{theme}-contact.png'),animations='disabled')
     assert not errors,errors;assert all(m in ('GET','HEAD') for m in blocked),blocked
     row['passed']=True
    except Exception as e:
     row['error']=str(e);p.screenshot(path=str(OUT/f'{lang}-{w}-{theme}-failure.png'),animations='disabled')
    finally:
     rows.append(row);(OUT/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print(row,flush=True);ctx.close()
 browser.close()
print(f'{sum(r["passed"] for r in rows)}/{len(rows)} Galyam site intent cases passed.')
raise SystemExit(not all(r['passed'] for r in rows))

