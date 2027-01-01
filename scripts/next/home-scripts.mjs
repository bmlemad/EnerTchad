// 31 décembre 2026 (choix du DG « next » après la mise en ligne de la Signature 2027) : sur l'accueil FR et EN, les
// scripts différés ne sont plus demandés pendant le premier affichage mais après le premier paint.
//
// Mesure (Lighthouse mobile, 3 essais, comme la CI) : LCP médian 2 638 ms → 2 310 ms. L'image du héros s'affiche à
// 0,26 s sans limitation ; en 4G simulée, Lighthouse impute au LCP toutes les requêtes lancées avant ce premier
// affichage (29 requêtes, 332 Ko), dont ces scripts (≈ 75 Ko), qui ne servent pas au premier écran.
//
// Depuis la recette 1257877 : attendre le premier affichage de contenu ET l’image du héros, puis laisser deux
// frames avant les requêtes. Replis : interaction utilisateur, événement load et délai borné. DOMContentLoaded seul
// demandait encore les scripts avant l’affichage. `async = false` garde l'ordre d'exécution
// des balises d'origine ; `defer`, sans effet sur un script inséré par code, le marque comme non bloquant pour les
// contrats qui comptent les scripts synchrones (qa/performance-budget-contract.spec.js). Les démarrages sur DOMContentLoaded testent tous `document.readyState` et s'exécutent aussitôt.
// Plusieurs scripts posent des écouteurs `load` sans tester `document.readyState` (nav_a.js, c_ac04328f0f47.js,
// u_cd226c00eb4b.js, coherence-20261013.js, page-share.js) : insérés avant `load`, ils le retardent jusqu'à leur
// exécution et leurs écouteurs partent comme avant ; si la page est déjà chargée, `window.addEventListener('load', f)`
// exécute f aussitôt (setTimeout 0) au lieu de ne jamais l'appeler.
//
// Restent des balises : audience-consent.js (async, pour peindre le bandeau sans attendre — lot 89), les scripts
// sans defer, les modules et les scripts externes.
const HOME_PAGES = new Set(['index.html', 'index-en.html']);
// The FR/EN segment overviews share the same header controller and contain a large
// critical CSS set. Apply the already tested after-paint scheduling to these two
// routes only, so the hero competes with neither decoration nor layout scripts.
const SEGMENT_OVERVIEWS = new Set(['nos-activites.html', 'nos-activites-en.html']);
const DEFERRED = /<script\b(?=[^>]*\sdefer\b)(?![^>]*\stype=)([^>]*)\ssrc="(\/assets\/chrome\/[^"?]+\.js\?v=[0-9a-f]{12})"([^>]*)><\/script>/g;

// The visible mobile menu can be activated while its deferred controller is still downloading.
// Do not emulate the controller: deliver the intended activation only once it has installed
// aria-expanded and its listener. A second activation, Escape, leaving the toggle, desktop
// resize, pagehide or a timeout cancels the pending intent.
export function queueEarlyMenu(doc, win, start) {
  if (!doc.addEventListener || !win.matchMedia || !win.MutationObserver) return;
  const mobile = win.matchMedia('(max-width:1240px)');
  let pending = null;
  function cancel() {
    if (!pending) return;
    const q = pending;
    pending = null;
    clearTimeout(q.timer);
    q.observer.disconnect();
    q.toggle.removeAttribute('aria-busy');
  }
  doc.addEventListener('click', function (event) {
    const toggle = event.target?.closest?.('#navTog');
    if (!toggle || !mobile.matches || toggle.hasAttribute('aria-expanded') || toggle.disabled) {
      if (pending && toggle !== pending.toggle) cancel();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (pending) { cancel(); return; }
    const q = { toggle };
    q.observer = new win.MutationObserver(function () {
      if (pending !== q || !toggle.hasAttribute('aria-expanded')) return;
      cancel();
      if (toggle.isConnected && mobile.matches && !toggle.disabled &&
          toggle.getAttribute('aria-expanded') === 'false') toggle.click();
    });
    pending = q;
    toggle.setAttribute('aria-busy', 'true');
    q.observer.observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
    q.timer = setTimeout(cancel, 15000);
    start();
  }, true);
  doc.addEventListener('keydown', event => { if (event.key === 'Escape') cancel(); }, true);
  doc.addEventListener('focusin', event => {
    if (pending && !pending.toggle.contains(event.target)) cancel();
  }, true);
  win.addEventListener('resize', () => { if (!mobile.matches) cancel(); });
  win.addEventListener('pagehide', cancel);
}

// A preloaded image can be complete before the parser reaches the end of the
// page. FCP alone is not a guarantee that this hero has been painted. Wait for
// both the image and the first contentful paint, then yield two frames before
// starting the noncritical work. Interaction, load/error, unsupported APIs and
// a bounded timeout all have explicit fallbacks. No LCP trace or threshold is
// changed. The same gate is used for the deferred styles on the two overviews.
export function scheduleAfterHero(doc, win, start, selector) {
  let done = false, queued = false, ready = false, painted = false;
  let image, observer, timer;
  const raf = typeof win.requestAnimationFrame === 'function'
    ? fn => win.requestAnimationFrame(fn) : fn => setTimeout(fn, 0);
  const events = ['pointerdown', 'keydown', 'scroll'];
  function run() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    observer?.disconnect();
    for (const event of events) doc.removeEventListener?.(event, run, true);
    doc.removeEventListener?.('DOMContentLoaded', wait);
    win.removeEventListener?.('load', loaded);
    image?.removeEventListener('load', imageReady);
    image?.removeEventListener('error', imageReady);
    start();
  }
  function afterFrames() {
    if (done || queued) return;
    queued = true;
    raf(() => raf(() => setTimeout(run, 0)));
  }
  function maybe() { if (ready && painted) afterFrames(); }
  function imageReady() { ready = true; maybe(); }
  function loaded() { ready = painted = true; maybe(); }
  function wait() {
    if (done || timer !== undefined) return;
    timer = setTimeout(run, 2500);
    image = doc.querySelector(selector);
    if (!image || image.complete) imageReady();
    else {
      image.addEventListener('load', imageReady, { once: true });
      image.addEventListener('error', imageReady, { once: true });
      if (image.complete) imageReady();
    }
  }
  try {
    observer = new win.PerformanceObserver(list => {
      if (list.getEntries().some(entry => entry.name === 'first-contentful-paint')) {
        painted = true;
        observer.disconnect();
        maybe();
      }
    });
    observer.observe({ type: 'paint', buffered: true });
  } catch (_) { observer?.disconnect(); painted = true; }
  for (const event of events) doc.addEventListener(event, run, { capture: true, passive: true });
  win.addEventListener('load', loaded, { once: true });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', wait, { once: true });
  else wait();
}

// On the FR/EN overviews the responsive hero hint was ~176 kB into the
// exported HTML, behind legacy glass styles and the inline critical CSS.
// Move the exact hint (not another URL) after charset and viewport, preserving
// all stylesheet positions relative to one another. As on the Signature
// home, normalize the legacy styles emitted before the explicit head tag.
function prioritizeOverviewHero(html) {
  const end = html.indexOf('</head>');
  if (end < 0) return html;
  const head = html.slice(0, end);
  const htmlTag = /<html\b[^>]*>/i.exec(head);
  const headTag = /<head\b[^>]*>/i.exec(head);
  const charsets = [...head.matchAll(/<meta\s+charset="utf-8"[^>]*>/gi)];
  const viewports = [...head.matchAll(/<meta\b[^>]*name="viewport"[^>]*>/g)];
  const heroes = [...head.matchAll(/<link\b[^>]*id="et-bg-hero-preload"[^>]*>/g)];
  if (!htmlTag || !headTag || charsets.length !== 1 || viewports.length !== 1 || heroes.length !== 1) return html;
  const [charset] = charsets, [viewport] = viewports, [hero] = heroes;
  const at = htmlTag.index + htmlTag[0].length;
  if (headTag.index < at || charset.index < headTag.index || viewport.index < headTag.index || hero.index < headTag.index ||
      !/\brel="preload"/.test(hero[0]) || !/\bas="image"/.test(hero[0]) ||
      !/\btype="image\/avif"/.test(hero[0]) || !/\bimagesrcset="[^"]+"/.test(hero[0]) ||
      !/\bimagesizes="[^"]+"/.test(hero[0]) || !/\bfetchpriority="high"/.test(hero[0])) return html;
  if (head.slice(at, headTag.index).replace(/<style\b[^>]*data-et-(?:verre|allege)[^>]*>[\s\S]*?<\/style>/g, '').trim()) return html;
  let rest = head.slice(at);
  for (const tag of [headTag[0], charset[0], viewport[0], hero[0]]) rest = rest.replace(tag, '');
  return head.slice(0, at) + headTag[0] + charset[0] + viewport[0] + hero[0] + rest + html.slice(end);
}

export function homeScriptsAfterPaint(html, rel) {
  const path = String(rel).split('\\').join('/');
  const signature = HOME_PAGES.has(path) && html.includes('data-et-signature="2027"');
  const overview = SEGMENT_OVERVIEWS.has(path) && html.includes('id="interfaces-segments"') && html.includes('class="pp-hero-img"');
  if (!signature && !overview) return html;
  if (overview) html = prioritizeOverviewHero(html);
  const items = [];
  let first = -1;
  const out = html.replace(DEFERRED, (tag, before, src, after, offset) => {
    if (/\sasync\b/.test(before + after)) return tag;
    const id = /\sid="([^"]+)"/.exec(before + after);
    items.push(id ? [src, id[1]] : [src]);
    if (first < 0) first = offset;
    return '\u0000';
  });
  if (!items.length) return html;
  const loader = '<script>(function(){var w=window,a=w.addEventListener,d=0,L=' + JSON.stringify(items) + ';' +
    'w.addEventListener=function(t,f){if(t==="load"&&typeof f==="function"&&document.readyState==="complete"){setTimeout(f,0);return}return a.apply(this,arguments)};' +
    '(' + queueEarlyMenu.toString() + ')(document,w,go);' +
    'function go(){if(d)return;d=1;L.forEach(function(x){var s=document.createElement("script");s.src=x[0];s.async=false;s.defer=true;if(x[1])s.id=x[1];document.head.appendChild(s)})}' +
    '(' + scheduleAfterHero.toString() + ')(document,w,go,' + JSON.stringify(signature ? '.et-hero-bg' : '.pp-hero-img') + ');})();</script>';
  let placed = false;
  const result = out.replace(/\u0000/g, () => (placed ? '' : (placed = true, loader)));
  return result;
}

export function homeLoaderScripts(html) {
  const m = /<script>\(function\(\)\{var w=window,a=w\.addEventListener,d=0,L=(\[\[.*?\]\]);/.exec(html);
  return m ? JSON.parse(m[1]).map(x => x[0]) : [];
}
