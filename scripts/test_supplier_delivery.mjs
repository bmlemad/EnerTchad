import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script=readFileSync('assets/chrome/fournisseur-form.js','utf8');
const accepted=()=>({ok:true,status:202,headers:{get:()=> 'application/json'},json:async()=>({status:'accepted',deliveryConfirmed:false})});
function fixture({lang='fr',enabled=true,fetchImpl=async()=>accepted(),checked=true}={}){
  let resets=0,fetches=0,timer,focused=false,validity='';
  const handlers={};
  const fam={checked,value:'Chemicals',setCustomValidity(s){validity=s;},addEventListener(){}};
  const button={disabled:false},status={hidden:true,textContent:'',focus(){focused=true;}};
  const form={getAttribute(key){return key==='data-et-delivery'?(enabled?'enabled':'disabled'):null;},action:'https://enertchad.com/contact-received',addEventListener(n,fn){handlers[n]=fn;},
    querySelector(selector){if(selector==='button[type=submit]')return button;if(selector==='input[name=sf_famille]')return fam;if(selector==='input[name=sf_code]')return {checked:true};throw Error(selector);},
    querySelectorAll(selector){if(selector==='input[name=sf_famille]')return [fam];if(selector==='fieldset')return [];throw Error(selector);},
    reportValidity(){return !validity;},reset(){resets++;}};
  class FakeFormData{get(k){return {'form-name':'enertchad-contact-'+lang,language:lang,name:'Synthetic Test',email:'test@example.invalid',organization:'QA only',request_type:'Supplier listing'}[k]||'';}}
  runInNewContext(script,{AbortController,URLSearchParams,FormData:FakeFormData,
    setTimeout(fn,ms){assert.equal(ms,30000);timer=fn;return 1;},clearTimeout(){},
    fetch(url,opts){fetches++;assert.equal(opts.headers.Accept,'application/json');assert.equal(opts.redirect,'error');return fetchImpl(url,opts);},
    document:{documentElement:{lang},getElementById(id){return id==='sfForm'?form:status;},createElement(){return {};},head:{appendChild(){}}}});
  return {button,status,get resets(){return resets;},get fetches(){return fetches;},get focused(){return focused;},timeout(){timer();},submit(){return handlers.submit({preventDefault(){}});}};
}
test('supplier FR/EN only resets after explicit transport acceptance',async()=>{
  for(const lang of ['fr','en']){const f=fixture({lang});await f.submit();assert.equal(f.resets,1);assert.equal(f.focused,true);assert.match(f.status.textContent,/transmission|transmission/i);await f.submit();assert.equal(f.fetches,1);}
});
test('supplier HTML 200, invalid acknowledgement, 502 and 429 keep form enabled',async()=>{
  for(const r of [{ok:true,status:200},{...accepted(),json:async()=>({status:'accepted',deliveryConfirmed:true})},{ok:false,status:502},{ok:false,status:429}]){
    const f=fixture({fetchImpl:async()=>r});await f.submit();assert.equal(f.resets,0);assert.equal(f.button.disabled,false);
  }
});
test('supplier refuses missing purchasing family and ignores late success',async()=>{
  const invalid=fixture({checked:false});await invalid.submit();assert.equal(invalid.fetches,0);
  let resolve;const f=fixture({fetchImpl:()=>new Promise(r=>{resolve=r;})});const pending=f.submit();await f.submit();assert.equal(f.fetches,1);f.timeout();resolve(accepted());await pending;assert.equal(f.resets,0);assert.equal(f.button.disabled,false);
});

test('inactive supplier listing blocks all synthetic submissions in FR/EN',async()=>{
  for(const lang of ['fr','en']){const f=fixture({lang,enabled:false});assert.equal(f.button.disabled,true);await f.submit();assert.equal(f.fetches,0);assert.equal(f.resets,0);assert.equal(f.status.hidden,false);}
});
