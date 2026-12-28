// 25 décembre 2026 (revue du design, lot 4, choix du DG « Sommaire visible ») : sur ordinateur large (1 380 px et plus),
// le sommaire des sections d'une page longue devient une colonne fixe à gauche. Il apparaît une fois l'en-tête dépassé
// et signale la section en cours de lecture. Les sections passent à droite de la colonne. En dessous de 1 380 px, rien
// ne change. Pages : Investisseurs (sommaire replié « Sommaire investisseur détaillé »), puis, le même jour (DG,
// « Sommaire sur d'autres pages »), Le Groupe (barre « Dans cette page ») et Réseau de stations (titres des sections).
// 25 décembre 2026, après-midi (revue mobile, choix du DG « Sommaire mobile ») : Achats et Gouvernance rejoignent la liste ;
// sur les pages à titres de section ('h2'), un sommaire repliable est aussi posé avant la première section, pour les
// écrans de moins de 1 380 px (téléphone, tablette), où la colonne fixe n'apparaît pas.
const ROUTES = { '/investisseurs': 'index', '/investisseurs-en': 'index', '/groupe': 'sub', '/groupe-en': 'sub', '/aval/reseau': 'h2', '/aval/reseau-en': 'h2',
  '/achats': 'h2', '/achats-en': 'h2', '/gouvernance': 'h2', '/gouvernance-en': 'h2' };
const text = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/\s+/g, ' ').trim().replace(/\.\s*$/, '');
function entries(html, kind) {
  if (kind === 'index') {
    const index = html.match(/<details class="et-topic-index">[\s\S]*?<\/details>/)?.[0] || '';
    return [...index.matchAll(/<a class="pp-cell" href="(#[\w-]+)"><span>\d+<\/span><b>([\s\S]*?)<\/b>/g)].map(([, href, t]) => [href, text(t)]);
  }
  if (kind === 'sub') {
    const sub = html.match(/<nav class="pp-sub"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';
    return [...sub.matchAll(/<a href="(#[\w-]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, t]) => [href, text(t)]);
  }
  // Le titre doit appartenir à la section elle-même (avant la section suivante), sinon le libellé glisse d'un cran.
  // Cible : l'id de la section, à défaut celui du titre ; une section sans l'un ni l'autre est ignorée.
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const out = [];
  for (const s of main.matchAll(/<section\b([^>]*)>/g)) {
    const rest = main.slice(s.index + s[0].length);
    const end = rest.search(/<section\b|<\/section>/);
    const h2 = (end < 0 ? rest : rest.slice(0, end)).match(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/);
    const id = s[1].match(/\bid="([\w-]+)"/)?.[1] || h2?.[1].match(/\bid="([\w-]+)"/)?.[1];
    if (h2 && id) out.push(['#' + id, text(h2[2])]);
  }
  return out;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Dans la couche et-liens, déclarée la première de la page (scripts/next/critical.mjs) : ses !important passent devant
// les marges et soulignements imposés par le gabarit pôle.
const CSS = '@layer et-liens{@media (min-width:1380px){'
  + '.et-page-toc{position:fixed;z-index:20;left:24px;top:calc(var(--nav-h,146px) + 24px);width:212px;max-height:calc(100vh - var(--nav-h,146px) - 48px);overflow:auto;'
  + 'padding:16px 12px 16px 16px;background:var(--et-surface-fond,transparent)!important;border-left:1px solid color-mix(in srgb,currentColor 18%,transparent);font:500 13px/1.4 Inter,InterRepli,system-ui,sans-serif;'
  + 'opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}'
  + '.et-page-toc.is-on{opacity:1;visibility:visible}'
  + '.et-page-toc p{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.2em;text-transform:uppercase}'
  + '.et-page-toc ol{margin:0;padding:0;list-style:none}'
  + '.et-page-toc li a{display:flex;gap:8px;min-height:32px;align-items:baseline;padding:4px 0;text-decoration:none!important}'
  + '.et-page-toc li a span{flex:none;width:20px;opacity:.6;font-variant-numeric:tabular-nums}'
  + '.et-page-toc li a:is(:hover,:focus-visible,[aria-current]){text-decoration:underline!important;text-underline-offset:3px}'
  + '.et-page-toc li a[aria-current]{font-weight:600}'
  + 'main.ppl>section{padding-left:max(0px,calc(1720px - 100vw))!important}'
  + '}}'
  + '@media (max-width:1379px){.et-page-toc{display:none}}'
  // Sommaire repliable des écrans étroits : grande surface (18 px), filet de 1 px, cibles de 48 px.
  + '@layer et-liens{.et-page-toc-m{display:block;margin:16px max(16px,calc((100vw - 1200px)/2))!important;border:1px solid color-mix(in srgb,currentColor 22%,transparent)!important;border-radius:18px!important;font:500 15px/1.4 Inter,InterRepli,system-ui,sans-serif}'
  + '.et-page-toc-m summary{display:flex!important;align-items:center;justify-content:space-between;gap:12px;min-height:48px!important;padding:0 18px!important;cursor:pointer;font-weight:600;list-style:none}'
  + '.et-page-toc-m summary::-webkit-details-marker{display:none}'
  + '.et-page-toc-m summary::after{content:"+";font-size:20px;line-height:1}.et-page-toc-m[open] summary::after{content:"\\2212"}'
  + '.et-page-toc-m ol{margin:0!important;padding:0 18px 12px!important;list-style:none!important}'
  + '.et-page-toc-m li a{display:flex!important;gap:10px;align-items:center;min-height:44px!important;padding:4px 0!important;text-decoration:none!important;border-top:1px solid color-mix(in srgb,currentColor 12%,transparent)!important}'
  + '.et-page-toc-m li a span{flex:none;width:22px;opacity:.6;font-variant-numeric:tabular-nums}'
  + '.et-page-toc-m li a:is(:hover,:focus-visible){text-decoration:underline!important;text-underline-offset:3px}'
  + '@media (min-width:1380px){.et-page-toc-m{display:none!important}}}'
  + '@media (prefers-reduced-motion:reduce){.et-page-toc{transition:none}}';

// Visible après l'en-tête. Section en cours (aria-current) : la dernière dont le haut a passé 35 % de la hauteur de
// l'écran. Position : sous la dernière barre de navigation empilée en haut (en-tête, puis barre de sous-pages qui se
// cale en dessous au défilement sur Réseau de stations). Les deux sont recalculés au défilement.
const JS = '(function(){var n=document.querySelector(".et-page-toc"),h=document.getElementById("top-pole");if(!n)return;'
  + 'if(h&&"IntersectionObserver" in window)new IntersectionObserver(function(e){n.classList.toggle("is-on",!e[0].isIntersecting)}).observe(h);else n.classList.add("is-on");'
  + 'var v=[].filter.call(document.querySelectorAll("nav"),function(x){return x!==n}),l=[].filter.call(n.querySelectorAll("a"),function(a){return a.t=document.getElementById(a.getAttribute("href").slice(1))}),r=0;'
  + 'function p(){var b=0,c=1,y=innerHeight*.35,k=null;while(c){c=0;v.forEach(function(x){var q=x.getBoundingClientRect();if(q.height&&q.top<=b+2&&q.bottom>b+1&&q.width>innerWidth/2){b=q.bottom;c=1}})}'
  + 'n.style.top=b+24+"px";n.style.maxHeight="calc(100vh - "+(b+48)+"px)";'
  + 'l.forEach(function(a){if(a.t.getBoundingClientRect().top<=y)k=a});l.forEach(function(a){a===k?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current")})}'
  + 'function f(){if(!r)r=requestAnimationFrame(function(){r=0;p()})}p();addEventListener("scroll",f,{passive:true});addEventListener("resize",f)})();';

export function withPageToc(html) {
  if (html.includes('class="et-page-toc"')) return html; // idempotent (le sommaire mobile est posé dans le même passage)
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  const kind = ROUTES[route];
  if (!kind) return html;
  const list = entries(html, kind).filter(([href]) => html.includes(`id="${href.slice(1)}"`));
  if (list.length < 4) return html;
  const items = list.map(([href, t], i) => `<li><a href="${href}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</a></li>`);
  const en = route.endsWith('-en');
  const nav = `<nav class="et-page-toc" aria-label="${en ? 'Page contents' : 'Sommaire de la page'}"><p>${en ? 'Contents' : 'Sommaire'}</p><ol>${items.join('')}</ol></nav>`;
  let out = html;
  if (kind === 'h2') {
    const mobile = `<details class="et-page-toc-m"><summary>${en ? 'On this page' : 'Sommaire de la page'} · ${list.length}</summary><ol>${items.join('')}</ol></details>`;
    const at = out.indexOf('<section', out.indexOf('<main'));
    if (at > 0) out = out.slice(0, at) + mobile + out.slice(at);
  }
  return out.replace('</main>', `${nav}<style data-et-page-toc>${CSS}</style><script>${JS}</script></main>`);
}
