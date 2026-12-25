// 25 décembre 2026 (revue du design, lot 4, choix du DG « Sommaire visible ») : sur ordinateur large (1 380 px et plus),
// le sommaire des sections de la page Investisseurs, replié jusque-là dans « Sommaire investisseur détaillé », devient
// une colonne fixe à gauche. Il apparaît une fois l'en-tête dépassé et signale la section en cours de lecture.
// Les sections passent à droite de la colonne. En dessous de 1 380 px, rien ne change (le sommaire replié reste).
const ROUTES = new Set(['/investisseurs', '/investisseurs-en']);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Dans la couche et-liens, déclarée la première de la page (scripts/next/critical.mjs) : ses !important passent devant
// les marges et soulignements imposés par le gabarit pôle.
const CSS = '@layer et-liens{@media (min-width:1380px){'
  + '.et-inv-toc{position:fixed;z-index:20;left:24px;top:calc(var(--nav-h,146px) + 24px);width:212px;max-height:calc(100vh - var(--nav-h,146px) - 48px);overflow:auto;'
  + 'padding:16px 12px 16px 16px;background:var(--vc-fond,transparent)!important;border-left:1px solid color-mix(in srgb,currentColor 18%,transparent);font:500 13px/1.4 Inter,InterRepli,system-ui,sans-serif;'
  + 'opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}'
  + '.et-inv-toc.is-on{opacity:1;visibility:visible}'
  + '.et-inv-toc p{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.2em;text-transform:uppercase}'
  + '.et-inv-toc ol{margin:0;padding:0;list-style:none}'
  + '.et-inv-toc li a{display:flex;gap:8px;min-height:32px;align-items:baseline;padding:4px 0;text-decoration:none!important}'
  + '.et-inv-toc li a span{flex:none;width:20px;opacity:.6;font-variant-numeric:tabular-nums}'
  + '.et-inv-toc li a:is(:hover,:focus-visible,[aria-current]){text-decoration:underline!important;text-underline-offset:3px}'
  + '.et-inv-toc li a[aria-current]{font-weight:600}'
  + 'main.ppl>section{padding-left:max(0px,calc(1720px - 100vw))!important}'
  + '}}'
  + '@media (max-width:1379px){.et-inv-toc{display:none}}'
  + '@media (prefers-reduced-motion:reduce){.et-inv-toc{transition:none}}';

// Visible après l'en-tête ; section en cours signalée par aria-current.
const JS = '(function(){var n=document.querySelector(".et-inv-toc"),h=document.getElementById("top-pole");if(!n||!("IntersectionObserver" in window))return;'
  + 'if(h)new IntersectionObserver(function(e){n.classList.toggle("is-on",!e[0].isIntersecting)}).observe(h);else n.classList.add("is-on");'
  + 'var l=[].slice.call(n.querySelectorAll("a")),m={};l.forEach(function(a){var t=document.getElementById(a.getAttribute("href").slice(1));if(t)m[t.id]=a});'
  + 'var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){l.forEach(function(a){a.removeAttribute("aria-current")});var a=m[e.target.id];if(a)a.setAttribute("aria-current","location")}})},{rootMargin:"-30% 0px -60% 0px"});'
  + 'Object.keys(m).forEach(function(id){o.observe(document.getElementById(id))})})();';

export function withInvestorToc(html) {
  if (html.includes('class="et-inv-toc"')) return html;
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  if (!ROUTES.has(route)) return html;
  const index = html.match(/<details class="et-topic-index">[\s\S]*?<\/details>/)?.[0];
  if (!index) return html;
  const items = [...index.matchAll(/<a class="pp-cell" href="(#[\w-]+)"><span>(\d+)<\/span><b>([\s\S]*?)<\/b>/g)]
    .map(([, href, n, title]) => `<li><a href="${href}"><span>${n}</span>${esc(title.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\.\s*$/, ''))}</a></li>`);
  if (items.length < 4) return html;
  const en = route.endsWith('-en');
  const nav = `<nav class="et-inv-toc" aria-label="${en ? 'Page contents' : 'Sommaire de la page'}"><p>${en ? 'Contents' : 'Sommaire'}</p><ol>${items.join('')}</ol></nav>`;
  return html.replace('</main>', `${nav}<style data-et-inv-toc>${CSS}</style><script>${JS}</script></main>`);
}
