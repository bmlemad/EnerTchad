import test from 'node:test';
import assert from 'node:assert/strict';
import { homeScriptsAfterPaint, homeLoaderScripts } from './home-scripts.mjs';

const head = '<html lang="fr"><head><link rel="stylesheet" href="/assets/chrome/home-route-blocking.css?v=b806c50875e1">' +
  '<script defer src="/assets/chrome/modern-home-2026.js?v=444ef1ac94e0"></script>' +
  '<script async src="/assets/chrome/audience-consent.js?v=2f112a5de835"></script>' +
  '<script src="/assets/chrome/nav_a.js?v=482122e663ea" defer></script></head>';
const body = '<body><main id="main-content" data-et-signature="2027"></main>' +
  '<script defer id="coherence-js" src="/assets/chrome/coherence-20261013.js?v=6f1b9be70b37"></script>' +
  '<script>window.x=1</script><script defer src="/assets/chrome/map-system.js?v=a723eb2e1547"></script></body></html>';
const page = head + body;

test('deferred home scripts are requested at DOMContentLoaded, in their original order', () => {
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
  assert.equal(out.match(/PerformanceObserver/g).length, 1, 'one loader');
  assert(out.includes('a.call(w,"load",go,{once:true})'), 'load fallback');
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

test('only the Signature home pages change, and the transform is idempotent', () => {
  for (const rel of ['ar.html', 'amont/index.html', 'contact.html']) assert.equal(homeScriptsAfterPaint(page, rel), page);
  assert.equal(homeScriptsAfterPaint(page.replace('data-et-signature="2027"', ''), 'index.html'), page.replace('data-et-signature="2027"', ''));
  const once = homeScriptsAfterPaint(page, 'index-en.html');
  assert.equal(homeScriptsAfterPaint(once, 'index-en.html'), once);
});

test('a load listener added after the page has loaded still runs', async () => {
  const out = homeScriptsAfterPaint(page, 'index.html');
  const code = out.match(/<script>(\(function\(\)\{var w=window[^<]*)<\/script>/)[1];
  const calls = [];
  const win = { addEventListener(t, f) { calls.push(['native', t]); } };
  const doc = { readyState: 'complete', head: { appendChild() {} }, createElement: () => ({}) };
  new Function('window', 'document', 'PerformanceObserver', code)(win, doc, undefined);
  let ran = false;
  win.addEventListener('load', () => { ran = true; });
  await new Promise(r => setTimeout(r, 5));
  assert(ran, 'late load listener executed');
  assert.deepEqual(calls, [['native', 'load']], 'only the loader fallback reached the native listener');
});
