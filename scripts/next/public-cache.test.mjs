import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { stampPublicCache } from './public-cache.mjs';

const origin = 'https://enertchad.com';
const sitemap = '<loc>https://enertchad.com/</loc><loc>https://enertchad.com/ar</loc><loc>https://enertchad.com/salle-de-donnees</loc><loc>https://enertchad.com/boutique/clients</loc>';
const source = stampPublicCache(readFileSync('sw.js', 'utf8'), sitemap);
function harness() {
  const handlers = {}, stores = new Map();
  let network = async () => new Response('public', {headers: {'Cache-Control':'public, max-age=0, must-revalidate','Content-Type':'text/html'}});
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    open: async key => {
      if (!stores.has(key)) stores.set(key, new Map());
      const store = stores.get(key);
      return {put: async (r,v) => store.set(r.url,v), match: async r => store.get(r.url), delete: async r => store.delete(r.url)};
    }
  };
  const context = {URL,Request,Response,caches,fetch: (...args) => network(...args),
    self:{location:{origin},addEventListener:(name,cb)=>handlers[name]=cb,skipWaiting:async()=>{},clients:{claim:async()=>{}}}};
  vm.runInNewContext(source, context);
  const dispatch = (name, args={}) => { let result; handlers[name]({...args,waitUntil:p=>result=p,respondWith:p=>result=p}); return result; };
  const request = (path, options={}) => ({method:'GET',url:origin+path,headers:new Headers(),mode:'navigate',destination:'document',...options});
  return {stores,caches,dispatch,request,setNetwork:fn=>network=fn};
}
test('private, unlisted, query, non-GET and credentialed navigations bypass both caches',()=>{
  const h=harness();
  for(const path of ['/salle-de-donnees','/salle-de-donnees/?action=download&id=1','/dataroom.php','/dataroom.php/x','/contact-handler.php','/api/order','/boutique/clients','/unknown','/ar?secret=1','/salle%2dde%2ddonnees'])
    assert.equal(h.dispatch('fetch',{request:h.request(path)}),undefined,path);
  assert.equal(h.dispatch('fetch',{request:h.request('/ar',{method:'POST'})}),undefined);
  assert.equal(h.dispatch('fetch',{request:h.request('/ar',{headers:new Headers({authorization:'synthetic'})})}),undefined);
  assert.equal(h.stores.size,0);
});
test('public offline navigation works, but private/no-store responses evict and never return cached data',async()=>{
  const h=harness(), req=h.request('/ar');
  assert.equal(await (await h.dispatch('fetch',{request:req})).text(),'public');
  h.setNetwork(async()=>{throw Error('offline');});
  assert.equal(await (await h.dispatch('fetch',{request:req})).text(),'public');
  h.setNetwork(async()=>new Response('synthetic private',{headers:{'cache-control':'public, private, no-store','content-type':'text/html'}}));
  assert.equal(await (await h.dispatch('fetch',{request:req})).text(),'synthetic private');
  h.setNetwork(async()=>{throw Error('offline');});
  await assert.rejects(h.dispatch('fetch',{request:req}),/offline/);
});
test('redirects, varying cookie, missing public header, 503, and HTML under assets never cache',async()=>{
  const h=harness(), req=h.request('/ar'), asset=h.request('/assets/chrome/nav.js?v=xyz',{mode:'cors',destination:'script'});
  for (const [response,request] of [
    [new Response('x',{headers:{'cache-control':'public','vary':'Cookie','content-type':'text/html'}}),req],
    [new Response('x',{headers:{'content-type':'text/html'}}),req],
    [new Response('closed',{status:503,headers:{'cache-control':'public','content-type':'text/html'}}),req],
    [new Response('html',{headers:{'cache-control':'public','content-type':'text/html'}}),asset],
    [new Response('x',{status:302,headers:{'cache-control':'public','location':'/salle-de-donnees'}}),req]
  ]) {
    h.setNetwork(async()=>response); await h.dispatch('fetch',{request});
    assert([...h.stores.values()].every(s=>!s.has(request.url)));
  }
});
test('activate purges only old EnerTchad cache namespace and preserves other apps',async()=>{
  const h=harness();
  await h.caches.open('et-old'); await h.caches.open('other-app'); await h.caches.open('et-architecture-20261226');
  await h.dispatch('activate');
  assert.deepEqual(await h.caches.keys(),['other-app','et-architecture-20261226']);
});
test('sitemap stamp rejects duplicates and malformed paths',()=>{
  assert.throws(()=>stampPublicCache(readFileSync('sw.js','utf8'),sitemap+sitemap));
  assert.throws(()=>stampPublicCache(readFileSync('sw.js','utf8'),'<loc>https://enertchad.com/foo</loc>'));
});
