import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script = readFileSync('assets/chrome/contact-delivery.js','utf8');
const accepted = () => ({ok:true,status:202,headers:{get:()=> 'application/json; charset=utf-8'},json:async()=>({status:'accepted',deliveryConfirmed:false})});
function fixture({lang='en', enabled=true, fetchImpl=async()=>accepted(), valid=true, fields={name:'Test',message:'Enquiry',website:''}}={}) {
  const handlers={};let timer,cleared=false,resets=0,events=0,focused=false,fetches=0,signal;
  const status={hidden:true,textContent:'',focus(){focused=true;}};
  const button={disabled:false,setAttribute(k,v){this[k]=String(v);},removeAttribute(k){delete this[k];}};
  const form={action:'https://enertchad.com/contact-received',getAttribute(key){return key==='data-et-delivery'?(enabled?'enabled':'disabled'):'enertchad-contact-'+lang;},setAttribute(){},reportValidity(){return valid;},addEventListener(name,fn){handlers[name]=fn;},dispatchEvent(){events++;},reset(){resets++;}};
  class FakeFormData { *[Symbol.iterator](){yield* Object.entries(fields);} }
  runInNewContext(script,{AbortController,URLSearchParams,FormData:FakeFormData,CustomEvent:class{},setTimeout(fn,ms){assert.equal(ms,30000);timer=fn;return 1;},clearTimeout(){cleared=true;},fetch(url,options){fetches++;signal=options.signal;assert.equal(options.headers.Accept,'application/json');assert.equal(options.redirect,'error');return fetchImpl(url,options);},document:{documentElement:{lang},getElementById(id){return id==='ctForm'?form:id==='ctSend'?button:status;}}});
  return {status,button,get resets(){return resets;},get events(){return events;},get fetches(){return fetches;},get focused(){return focused;},get cleared(){return cleared;},get signal(){return signal;},timeout(){timer();},submit(){return handlers.submit({preventDefault(){}});}};
}
test('accepted requests reset once and acknowledge in each supported language',async()=>{
  for(const lang of ['fr','en','ar']){const f=fixture({lang});await f.submit();assert.equal(f.resets,1);assert.equal(f.events,1);assert.equal(f.cleared,true);assert.equal(f.focused,true);await f.submit();assert.equal(f.fetches,1);}
});
test('HTTP and network failures keep text and enable retry',async()=>{
  for(const fetchImpl of [async()=>({ok:false}),async()=>{throw new Error('Network failed');}]){const f=fixture({fetchImpl});await f.submit();assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.button.disabled,false);assert.equal(f.cleared,true);assert.match(f.status.textContent,/could not be confirmed/);await f.submit();assert.equal(f.fetches,2);}
});
test('a stalled request is aborted, retains text and releases the send control',async()=>{
  const f=fixture({fetchImpl:(_,options)=>new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('Aborted'))))});
  const pending=f.submit();assert.equal(f.button.disabled,true);f.timeout();await pending;assert.equal(f.signal.aborted,true);assert.equal(f.button.disabled,false);assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.cleared,true);assert.equal(f.focused,true);
});
test('a response arriving after timeout never clears the enquiry or acknowledges success',async()=>{
  let resolve;const f=fixture({fetchImpl:()=>new Promise(r=>{resolve=r;})});const pending=f.submit();f.timeout();resolve(accepted());await pending;assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.button.disabled,false);
});
test('repeated clicks during an active request create only one send',async()=>{
  let resolve;const f=fixture({fetchImpl:()=>new Promise(r=>{resolve=r;})});const pending=f.submit();await f.submit();assert.equal(f.fetches,1);resolve(accepted());await pending;
});
test('invalid or honeypot forms never send',async()=>{
  for(const opts of [{valid:false},{fields:{name:'Test',message:'Enquiry',website:'robot'}}]){const f=fixture(opts);await f.submit();assert.equal(f.fetches,0);assert.equal(f.resets,0);}
});

test('HTML success, invalid JSON or falsely confirmed delivery never discard an enquiry',async()=>{
  for (const response of [
    {ok:true,status:200,headers:{get:()=> 'text/html'}},
    {ok:true,status:202,headers:{get:()=> 'text/html'}},
    {ok:true,status:202,headers:{get:()=> 'application/json'},json:async()=>{throw new SyntaxError('bad JSON')}},
    {...accepted(),json:async()=>({status:'accepted',deliveryConfirmed:true})},
    {...accepted(),json:async()=>({status:'unknown'})}
  ]) {
    const f=fixture({fetchImpl:async()=>response});
    await f.submit();
    assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.button.disabled,false);
    assert.match(f.status.textContent,/could not be confirmed/);
  }
});
test('rate limiting retains input and gives a specific recovery instruction',async()=>{
  for(const lang of ['fr','en','ar']){
    const f=fixture({lang,fetchImpl:async()=>({ok:false,status:429})});
    await f.submit();assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.button.disabled,false);
    assert.match(f.status.textContent, /dix minutes|ten minutes|عشر دقائق/);
  }
});
test('JSON decoded after the timeout is not an acknowledgement',async()=>{
  let resolve,signalStarted;
  const started=new Promise(r=>{signalStarted=r;});
  const response={...accepted(),json:()=>new Promise(r=>{resolve=r;signalStarted();})};
  const f=fixture({fetchImpl:async()=>response});const pending=f.submit();
  await started;
  assert.equal(typeof resolve,'function');f.timeout();resolve({status:'accepted',deliveryConfirmed:false});
  await pending;assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.button.disabled,false);
});

test('inactive messaging blocks synthetic submissions before FormData in FR/EN/AR',async()=>{
  for(const lang of ['fr','en','ar']){const f=fixture({lang,enabled:false});assert.equal(f.button.disabled,true);assert.equal(f.button['aria-disabled'],'true');await f.submit();assert.equal(f.fetches,0);assert.equal(f.resets,0);assert.equal(f.events,0);assert.equal(f.status.hidden,false);}
});
