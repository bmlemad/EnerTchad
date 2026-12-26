// Public-only offline cache. The build injects canonical sitemap paths; never infer
// private eligibility from a same-origin URL, response status or navigation mode.
const V='et-architecture-20261226';
const PUBLIC_DOCUMENTS = new Set(/* PUBLIC_SITEMAP */ ['/']);
const CORE = ['/', '/site.webmanifest', '/favicon-32.png', '/icon-192.png', '/enertchad-logo.svg'];
const PRIVATE = /(?:^|\/)(?:salle-de-donnees|dataroom(?:-private)?|contact(?:-received|-handler)?(?:-en|-ar)?|api|auth|account|admin|private|portail(?:-client)?|clients?)(?:[/.]|$)|\.php(?:[/.]|$)/i;

function eligible(request) {
  if (request.method !== 'GET' || request.headers.has('authorization') || request.headers.has('range')) return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  let path;
  try { path = decodeURIComponent(url.pathname); } catch (_) { return false; }
  if (path !== url.pathname || PRIVATE.test(path)) return false;
  const document = request.mode === 'navigate' || request.destination === 'document';
  if (document) return !url.search && PUBLIC_DOCUMENTS.has(path);
  return (CORE.includes(path) || /^\/assets\/[A-Za-z0-9_./-]+\.(?:css|js|json|svg|webp|avif|png|jpe?g|woff2?|ico|csv)$/i.test(path))
    && (!url.search || /^\?v=[a-zA-Z0-9._-]+$/.test(url.search));
}

function explicitlyPublic(response) {
  const cc = response.headers.get('cache-control') || '';
  return response.ok && !response.redirected && /(?:^|,)\s*public\s*(?:,|$)/i.test(cc)
    && !/(?:^|,)\s*(?:private|no-store|no-cache)(?:\s*[=,]|\s*$)/i.test(cc)
    && !/(?:^|,)\s*(?:\*|cookie|authorization)(?:\s*,|\s*$)/i.test(response.headers.get('vary') || '');
}

function safeForRequest(response, request) {
  if (!explicitlyPublic(response)) return false;
  const url = new URL(request.url);
  const html = /text\/html/i.test(response.headers.get('content-type') || '');
  if (request.mode === 'navigate' || request.destination === 'document') return html && PUBLIC_DOCUMENTS.has(url.pathname);
  return !html;
}

async function publicFetch(request) {
  let cache;
  try { cache = await caches.open(V); } catch (_) { return fetch(request); }
  try {
    const response = await fetch(request);
    if (safeForRequest(response, request)) {
      try { await cache.put(request, response.clone()); } catch (_) { /* storage unavailable */ }
    } else {
      // Never substitute old content for a non-public response, including a closed service.
      try { await cache.delete(request); } catch (_) { /* storage unavailable */ }
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached && safeForRequest(cached, request)) return cached;
    throw error;
  }
}

self.addEventListener('install', event => {
  // Fetch independently: absence of a public cache header or one offline icon cannot
  // prevent a security update from installing.
  event.waitUntil(Promise.all(CORE.map(async path => {
    try {
      const request = new Request(new URL(path, self.location.origin));
      const response = await fetch(request, { cache: 'reload' });
      const html = path === '/' && /text\/html/i.test(response.headers.get('content-type') || '');
      if (explicitlyPublic(response) && (html || (path !== '/' && !/text\/html/i.test(response.headers.get('content-type') || ''))))
        await (await caches.open(V)).put(request, response);
    } catch (_) { /* best-effort public precache */ }
  })).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  // Remove old EnerTchad caches (including the former unrestricted cache), not
  // unrelated caches belonging to another app on this origin.
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^et-/.test(key) && key !== V).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (eligible(event.request)) event.respondWith(publicFetch(event.request));
  // Private, unknown, query-based and non-GET requests are never intercepted.
});
