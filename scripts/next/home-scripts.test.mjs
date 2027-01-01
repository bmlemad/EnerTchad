import test from 'node:test';
import assert from 'node:assert/strict';
import { homeScriptsAfterPaint, homeLoaderScripts, queueEarlyMenu, scheduleAfterHero } from './home-scripts.mjs';
import { loader } from './critical.mjs';

const head = '<html lang="fr"><head><link rel="stylesheet" href="/assets/chrome/home-route-blocking.css?v=b806c50875e1">' +
  '<script defer src="/assets/chrome/modern-home-2026.js?v=444ef1ac94e0"></script>' +
  '<script async src="/assets/chrome/audience-consent.js?v=2f112a5de835"></script>' +
  '<script src="/assets/chrome/nav_a.js?v=482122e663ea" defer></script></head>';
const body = '<body><main id="main-content" data-et-signature="2027"></main>' +
  '<script defer id="coherence-js" src="/assets/chrome/coherence-20261013.js?v=6f1b9be70b37"></script>' +
  '<script>window.x=1</script><script defer src="/assets/chrome/map-system.js?v=a723eb2e1547"></script></body></html>';
const page = head + body;

test('deferred home scripts await hero readiness and paint, in their original order', () => {
  const out = homeScriptsAfterPaint(page, 'index.html');
  assert.deepEqual(homeLoaderScripts(out), [
    '/assets/chrome/modern-home-2026.js?v=444ef1ac94e0',
    '/assets/chrome/nav_a.js?v=482122e663ea',
    '/assets/chrome/coherence-20261013.js?v=6f1b9be70b37',
    '/assets/chrome/map-system.js?v=a723eb2e1547',
  ]);
  assert(!/<script[^>]*\sdefer\b/.test(out), 'no deferred tag left');
  assert(out.includes('["/assets/chrome/coherence-20261013.js?v=6f1b9be70b37","coherence-js"]'), 'id kept');
  assert(out.includes('s.async=false;s.defer=true'), 'execution order kept, marked non-blocking');
  assert.equal(out.match(/function scheduleAfterHero/g).length, 1, 'one loader');
  assert(out.includes("win.addEventListener('load', loaded, { once: true })"), 'load fallback');
});

test('the consent banner script stays an async tag in the head (lot 89)', () => {
  const out = homeScriptsAfterPaint(page, 'index.html');
  const h = out.slice(0, out.indexOf('</head>'));
  assert(h.includes('<script async src="/assets/chrome/audience-consent.js?v=2f112a5de835"></script>'));
  assert(!homeLoaderScripts(out).some(s => s.includes('audience-consent')));
});

test('loader takes the place of the first moved tag and has no inline handler (page CSP)', () => {
  const out = homeScriptsAfterPaint(page, 'index.html');
  assert(out.indexOf('PerformanceObserver') < out.indexOf('audience-consent.js'));
  assert(!/\bon[a-z]+=\\?["']/i.test(out.match(/<script>\(function\(\)\{var w=window[^<]*<\/script>/)[0]));
});

test('only the Signature home pages and verified segment overviews change; the transform is idempotent', () => {
  for (const rel of ['ar.html', 'ar-poles.html', 'amont/index.html', 'contact.html', 'nos-activites.html']) assert.equal(homeScriptsAfterPaint(page, rel), page);
  assert.equal(homeScriptsAfterPaint(page.replace('data-et-signature="2027"', ''), 'index.html'), page.replace('data-et-signature="2027"', ''));
  const once = homeScriptsAfterPaint(page, 'index-en.html');
  assert.equal(homeScriptsAfterPaint(once, 'index-en.html'), once);
});

test('FR and EN segment overviews share the after-paint loader and retain the async consent script', () => {
  const overview = page.replace('data-et-signature="2027"></main>', 'class="ppl"><img class="pp-hero-img"><section id="interfaces-segments"></section></main>');
  for (const rel of ['nos-activites.html','nos-activites-en.html']) {
    const out = homeScriptsAfterPaint(overview,rel);
    assert.equal(homeLoaderScripts(out).length,4);
    assert(out.includes('<script async src="/assets/chrome/audience-consent.js?v=2f112a5de835"></script>'));
    assert.equal(homeScriptsAfterPaint(out,rel),out);
  }
  for (const rel of ['ar-poles.html','aval/index.html','index.html']) assert.equal(homeScriptsAfterPaint(overview,rel),overview);
});

test('FR/EN overviews discover the original responsive hero before inline CSS, without changing cascade order', () => {
  const charset = '<meta charset="UTF-8">';
  const viewport = '<meta name="viewport" content="width=device-width,initial-scale=1">';
  const hero = '<link id="et-bg-hero-preload" rel="preload" as="image" type="image/avif" href="/upstream-1400.avif" imagesrcset="/upstream-800.avif 800w, /upstream-1400.avif 1400w" imagesizes="(max-width:600px) 60vw, 100vw" fetchpriority="high">';
  const styles = ['<style data-et-verre>.x{color:red}</style>', '<style data-et-allege>.x{color:blue}</style>', '<style data-et-critical>.x{color:green}</style>'];
  const original = '<!DOCTYPE html><html lang="fr">' + styles[0] + styles[1] + '<head>' + styles[2] +
    charset + viewport + hero + '</head><body><img class="pp-hero-img"><section id="interfaces-segments"></section></body></html>';
  for (const rel of ['nos-activites.html','nos-activites-en.html']) {
    const out = homeScriptsAfterPaint(original, rel);
    assert(out.startsWith('<!DOCTYPE html><html lang="fr"><head>' + charset + viewport + hero));
    assert.deepEqual(out.match(/<style[^>]*>[\s\S]*?<\/style>/g), styles);
    assert.equal(out.split(hero).length, 2, 'only one responsive hint');
    assert.equal(homeScriptsAfterPaint(out, rel), out);
    assert.equal(homeScriptsAfterPaint(original.replace(hero, hero + hero), rel), original.replace(hero, hero + hero), 'duplicate hint remains untouched');
    assert.equal(homeScriptsAfterPaint(original.replace('type="image/avif"', 'type="image/webp"'), rel), original.replace('type="image/avif"', 'type="image/webp"'));
    assert.equal(homeScriptsAfterPaint(original.replace('<head>', '<script>window.x=1</script><head>'), rel), original.replace('<head>', '<script>window.x=1</script><head>'));
  }
  assert.equal(homeScriptsAfterPaint(original, 'ar-poles.html'), original);
});

test('a load listener added after the page has loaded still runs', async () => {
  const out = homeScriptsAfterPaint(page, 'index.html');
  const code = out.match(/<script>(\(function\(\)\{var w=window[^<]*)<\/script>/)[1];
  const calls = [];
  const win = { addEventListener(t, f) { calls.push(['native', t]); } };
  const doc = { readyState: 'complete', head: { appendChild() {} }, createElement: () => ({}), querySelector: () => null, addEventListener() {}, removeEventListener() {} };
  new Function('window', 'document', 'PerformanceObserver', code)(win, doc, undefined);
  let ran = false;
  win.addEventListener('load', () => { ran = true; });
  await new Promise(r => setTimeout(r, 20));
  assert(ran, 'late load listener executed');
  assert.deepEqual(calls, [], 'already completed load does not reach the native listener');
});


function heroFixture({complete = false, readyState = 'loading', paintAPI = true} = {}) {
  const frames = [], listeners = new Map();
  function target(scope) {
    return {
      addEventListener(type, fn) { listeners.set(scope+type, fn); },
      removeEventListener(type, fn) { if(listeners.get(scope+type)===fn) listeners.delete(scope+type); },
      emit(type) { listeners.get(scope+type)?.({type}); }
    };
  }
  const image = Object.assign(target('image:'),{complete});
  const doc = Object.assign(target('doc:'),{readyState, querySelector: selector => {
    assert.equal(selector,'.pp-hero-img'); return image;
  }});
  let paint, disconnected = 0, starts = 0;
  const win = Object.assign(target('win:'), {
    requestAnimationFrame: fn => frames.push(fn),
    PerformanceObserver: paintAPI ? class {
      constructor(fn) { paint = name => fn({getEntries:()=>[{name}]}); }
      observe(o) { assert.deepEqual(o,{type:'paint',buffered:true}); }
      disconnect() { disconnected++; }
    } : undefined
  });
  scheduleAfterHero(doc, win, () => starts++, '.pp-hero-img');
  return { image, doc, win, frames, listeners, paint: name=>paint?.(name), frame:()=>frames.shift()?.(), get starts(){return starts},get disconnected(){return disconnected} };
}

test('a cached hero waits for contentful paint, then two frames, not merely a first paint', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const f = heroFixture({complete:true});
  f.doc.emit('DOMContentLoaded');
  f.paint('first-paint');
  assert.equal(f.frames.length,0);
  f.paint('first-contentful-paint');
  assert.equal(f.frames.length,1);
  f.frame(); assert.equal(f.starts,0);
  f.frame(); assert.equal(f.starts,0);
  t.mock.timers.tick(0); assert.equal(f.starts,1);
  f.win.emit('load'); f.doc.emit('pointerdown'); t.mock.timers.tick(2500);
  assert.equal(f.starts,1,'no duplicate start');
});

for (const event of ['load','error']) test('first paint waits for an uncached hero '+event, t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const f = heroFixture();
  f.paint('first-contentful-paint'); f.doc.emit('DOMContentLoaded');
  assert.equal(f.frames.length,0);
  f.image.emit(event);
  f.frame(); f.frame(); t.mock.timers.tick(0);
  assert.equal(f.starts,1);
});

for (const event of ['pointerdown','keydown','scroll']) test('early '+event+' starts immediately and cancels the gate', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const f = heroFixture();
  f.doc.emit('DOMContentLoaded'); f.doc.emit(event);
  assert.equal(f.starts,1);
  f.paint('first-contentful-paint'); f.image.emit('load'); f.win.emit('load'); t.mock.timers.tick(2500);
  assert.equal(f.starts,1);
});

test('load, unsupported paint API and timeout retain functional fallbacks', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const load = heroFixture(); load.doc.emit('DOMContentLoaded'); load.win.emit('load');
  load.frame(); load.frame(); t.mock.timers.tick(0); assert.equal(load.starts,1);
  const noAPI = heroFixture({complete:true,readyState:'complete',paintAPI:false});
  noAPI.frame(); noAPI.frame(); t.mock.timers.tick(0); assert.equal(noAPI.starts,1);
  const hidden = heroFixture({complete:true,readyState:'complete'});
  t.mock.timers.tick(2500); assert.equal(hidden.starts,1);
});

test('the opt-in critical CSS loader uses the shared gate and retains forced load recovery', () => {
  const improved = loader('.pp-hero-img',true,true), original = loader('.pp-hero-img',true);
  assert(improved.includes('function scheduleAfterHero'));
  assert(improved.includes('function(){st();go()}'));
  assert(improved.includes('st();f=1;go()},4000)'));
  assert(!original.includes('function scheduleAfterHero'));
  assert(original.includes('else{st();go()}'));
});

function earlyMenuFixture() {
  const listeners = new Map(), windowListeners = new Map(), attrs = new Map();
  const mq = { matches: true };
  let observed, starts = 0, clicks = 0;
  const toggle = {
    isConnected: true, disabled: false,
    closest: sel => sel === '#navTog' ? toggle : null,
    contains: el => el === toggle,
    hasAttribute: name => attrs.has(name),
    getAttribute: name => attrs.get(name),
    setAttribute: (name, val) => attrs.set(name, val),
    removeAttribute: name => attrs.delete(name),
    click: () => { clicks++; }
  };
  const doc = { addEventListener: (type, fn) => listeners.set(type, fn) };
  const win = {
    matchMedia: () => mq,
    MutationObserver: class {
      constructor(fn) { observed = fn; }
      observe() {}
      disconnect() { observed = null; }
    },
    addEventListener: (type, fn) => windowListeners.set(type, fn)
  };
  queueEarlyMenu(doc, win, () => starts++);
  function activate() {
    let prevented = false;
    listeners.get('click')({ target: toggle, preventDefault() { prevented = true; }, stopImmediatePropagation() {} });
    return prevented;
  }
  function ready() { attrs.set('aria-expanded', 'false'); observed?.(); }
  return { listeners, windowListeners, toggle, mq, activate, ready,
    get clicks() { return clicks; }, get starts() { return starts; } };
}

test('early activation starts loading and opens only once when the real controller is ready', () => {
  const f = earlyMenuFixture();
  assert(f.activate());
  assert.equal(f.toggle.getAttribute('aria-busy'), 'true');
  assert.equal(f.starts, 1);
  f.ready();
  assert.equal(f.clicks, 1);
  assert(!f.toggle.hasAttribute('aria-busy'));
  assert.equal(f.activate(), false, 'normal later click belongs to the real controller');
});

for (const [name, abandon] of [
  ['second activation', f => f.activate()],
  ['Escape', f => f.listeners.get('keydown')({ key: 'Escape' })],
  ['focus leaves', f => f.listeners.get('focusin')({ target: {} })],
  ['outside click', f => f.listeners.get('click')({ target: {} })],
  ['desktop resize', f => { f.mq.matches = false; f.windowListeners.get('resize')(); }],
  ['pagehide', f => f.windowListeners.get('pagehide')()]
]) {
  test('pending menu intent is canceled by ' + name, () => {
    const f = earlyMenuFixture();
    f.activate(); abandon(f); f.ready();
    assert.equal(f.clicks, 0);
    assert(!f.toggle.hasAttribute('aria-busy'));
  });
}

test('desktop and already initialized menu are not intercepted', () => {
  const f = earlyMenuFixture();
  f.mq.matches = false;
  assert(!f.activate());
  f.mq.matches = true; f.ready();
  assert(!f.activate());
  assert.equal(f.starts, 0);
});

test('pending menu intent times out without opening a later menu', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const f = earlyMenuFixture();
  assert(f.activate());
  t.mock.timers.tick(15000);
  assert(!f.toggle.hasAttribute('aria-busy'));
  f.ready();
  assert.equal(f.clicks, 0);
});
