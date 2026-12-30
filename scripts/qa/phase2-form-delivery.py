"""Browser checks of actual exported communication forms with entirely mocked POST responses."""
import json, pathlib
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE='http://127.0.0.1:4173'
OUT=pathlib.Path('artifacts/phase2-form-qa')
OUT.mkdir(parents=True,exist_ok=True)
forms=[('/contact','fr','ct'),('/contact-en','en','ct'),('/ar-contact','ar','ct'),
       ('/achats','fr','sf'),('/achats-en','en','sf')]
modes=['inactive','accepted','html-200','malformed-json','rate-limit','transport-failure']
rows=[]
with sync_playwright() as p:
    browser=p.chromium.launch()
    for path,lang,kind in forms:
        for width,height in [(390,844),(1440,900)]:
            for mode in modes:
                row={'route':path,'lang':lang,'form':kind,'width':width,'mode':mode,'pass':False}
                ctx=browser.new_context(viewport={'width':width,'height':height},service_workers='block',reduced_motion='reduce')
                sent=[]
                errors=[]
                def intercept(r):
                    req=r.request
                    if req.method=='POST':
                        target=urlparse(req.url)
                        if target.netloc!='127.0.0.1:4173' or target.path not in ('/contact-received','/contact-received-en','/contact-received-ar'):
                            r.abort();return
                        sent.append({'accept':req.headers.get('accept'),'path':target.path})
                        if mode=='accepted': r.fulfill(status=202,content_type='application/json',body='{"status":"accepted","deliveryConfirmed":false}')
                        elif mode=='html-200': r.fulfill(status=200,content_type='text/html',body='<html>Not an acknowledgement</html>')
                        elif mode=='malformed-json': r.fulfill(status=202,content_type='application/json',body='invalid')
                        elif mode=='rate-limit': r.fulfill(status=429,headers={'Retry-After':'600'},body='')
                        else: r.fulfill(status=502,body='')
                    elif req.method in ('GET','HEAD') and (req.url.startswith(BASE+'/') or req.url.startswith(('data:','blob:'))):
                        r.continue_()
                    else: r.abort()
                ctx.route('**/*',intercept)
                page=ctx.new_page()
                page.on('pageerror',lambda e:errors.append(str(e)))
                try:
                    response=page.goto(BASE+path,wait_until='load',timeout=45000)
                    assert response and response.ok
                    refuse=page.locator('#et-consent .et-choices button').first
                    if refuse.is_visible(): refuse.click()
                    form=page.locator('#'+kind+'Form')
                    status=page.locator('#ctDeliveryStatus' if kind=='ct' else '#sfStatus')
                    button=page.locator('#ctSend') if kind=='ct' else form.locator('button[type=submit]')
                    expect(form).to_have_attribute('data-et-delivery','disabled')
                    expect(button).to_be_disabled()
                    expect(status).to_be_visible()
                    if mode=='inactive':
                        # Attempt programmatic submit event; handler must refuse before touching data.
                        form.evaluate("(el)=>el.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))")
                        expect(button).to_be_disabled()
                        assert not sent, sent
                        assert not errors,errors
                        row['pass']=True
                        continue
                    # Future transport behaviour tested only in this isolated loopback fixture.
                    # Every POST is mocked above, not forwarded to a receiver.
                    form.evaluate("(el)=>{el.setAttribute('data-et-delivery','enabled');const b=el.querySelector('button[type=submit]');b.disabled=false;b.removeAttribute('aria-disabled');}")
                    form.locator('[name=name]').fill('Synthetic QA')
                    form.locator('[name=organization]').fill('QA only')
                    form.locator('[name=email]').fill('qa@example.invalid')
                    if kind=='ct':
                        select=form.locator('[name=request_type]')
                        select.select_option(index=select.locator('option').count()-1)
                        form.locator('[name=message]').fill('Synthetic form QA, no mail is being sent.')
                    else:
                        form.locator('[name=sf_famille]').first.check()
                        form.locator('[name=sf_code]').check()
                    assert form.evaluate('e=>e.checkValidity()'), 'invalid synthetic test form'
                    button.click()
                    if mode=='accepted':
                        token={'fr':'a accepté la transmission','en':'accepted','ar':'قبل خادم الموقع'}[lang]
                        expect(status).to_contain_text(token,timeout=10000)
                        expect(form.locator('[name=name]')).to_have_value('')
                        expect(button).to_be_disabled()
                    else:
                        token=({'fr':'dix minutes','en':'ten minutes','ar':'عشر دقائق'} if mode=='rate-limit' else {'fr':'n’a pas pu être confirmée','en':'could not be confirmed','ar':'لم يتم تأكيد الاستلام'})[lang]
                        expect(status).to_contain_text(token,timeout=10000)
                        expect(form.locator('[name=name]')).to_have_value('Synthetic QA')
                        expect(form.locator('[name=email]')).to_have_value('qa@example.invalid')
                        if kind=='ct': expect(form.locator('[name=message]')).to_have_value('Synthetic form QA, no mail is being sent.')
                        expect(button).to_be_enabled()
                    assert len(sent)==1 and sent[0]['accept']=='application/json',sent
                    assert not errors,errors
                    row['pass']=True
                except Exception as e:
                    row['error']=str(e)
                finally:
                    row['requests']=sent
                    rows.append(row)
                    page.screenshot(path=str(OUT/f'{kind}-{lang}-{width}-{mode}.png'),animations='disabled')
                    (OUT/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
                    print(path,width,mode,row['pass'],row.get('error',''),flush=True)
                    ctx.close()
    browser.close()
fail=[r for r in rows if not r['pass']]
print(f'Form delivery browser QA: {len(rows)-len(fail)}/{len(rows)} passed.')
if fail: raise SystemExit(1)
