// Five explicitly conceptual scenes requested after the 4 December image audit.
// Keep these page-specific: the generic collection remains valid elsewhere.
const ROOT = '/assets/img/collection-20261204/';
export const PRIORITY_IMAGES = {
  'eau-production': ['Traitement et réinjection de l’eau de production', 'Produced-water treatment and reinjection'],
  methane: ['Inspection de vannes avec une caméra de détection de gaz', 'Valve inspection using a gas imaging camera'],
  gpl: ['Point d’échange de bouteilles GPL en espace ventilé', 'LPG cylinder exchange point in a ventilated area'],
  tchadium: ['Concept de station-service sous enseigne EnerTchad', 'Concept for an EnerTchad-branded service station'],
  'station-mobile': ['Concept d’unité de distribution de carburant sur châssis mobile', 'Concept for a mobile chassis-mounted fuel dispensing unit']
};
const pair = (route, key) => [[route, key], [route + '-en', key]];
const HERO = Object.fromEntries([
  ...pair('/amont/eau', 'eau-production'), ...pair('/amont/methane-torchage', 'methane'),
  ...pair('/stations', 'tchadium'), ...pair('/aval/reseau', 'tchadium')
]);
const JOURNAL = Object.fromEntries([
  ...pair('/journal-eau-de-production', 'eau-production'), ...pair('/journal-gpl-bois-energie', 'gpl'),
  ...pair('/journal-methane-ogmp', 'methane'),
  ...pair('/journal-mobile-stations', 'tchadium')
]);
const disclosure = en => en
  ? 'AI-generated conceptual illustration — fictional scene. No actual EnerTchad facility, employee or completed project depicted. This is not a technical design.'
  : 'Illustration de synthèse générée par IA — scène fictive. Aucune installation, équipe ou réalisation existante d’EnerTchad représentée. Ce visuel ne constitue pas un plan technique.';
const alt = (key, en) => (en ? 'Conceptual illustration: ' : 'Illustration de synthèse : ') + PRIORITY_IMAGES[key][en ? 1 : 0];
function image(key, en, cls, eager = false) {
  return `<img class="${cls}" data-et-priority-image="${key}" src="${ROOT}${key}-1400.webp" srcset="${ROOT}${key}-800.webp 800w, ${ROOT}${key}-1400.webp 1400w" sizes="100vw" alt="${alt(key, en)}" width="1400" height="788" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} style="object-position:50% ${key === 'tchadium' ? '0%' : '50%'}">`;
}
function removeDiv(html, start) {
  let depth = 0;
  const tags = /<\/?div\b[^>]*>/g; tags.lastIndex = start;
  for (let m; (m = tags.exec(html));) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (!depth) return { block: html.slice(start, tags.lastIndex), html: html.slice(0, start) + html.slice(tags.lastIndex) };
  }
  throw new Error('Unclosed Tchadium figures');
}
const sceneCss = `<style data-et-priority-css>
@layer et-priority-images {
  @media(min-width:761px) {
    [data-et-priority-hero="tchadium"] img {top:var(--nav-h,108px)!important;height:calc(100% - var(--nav-h,108px))!important;object-position:50% 0%!important}
  }
  [data-et-priority-scene] .im-bg {position:relative!important;inset:auto!important;display:block!important;width:100%!important;height:auto!important;max-height:none!important;object-fit:contain!important;transform:none!important;mask-image:none!important;-webkit-mask-image:none!important}
  [data-et-priority-scene]::before,[data-et-priority-scene]::after {display:none!important}
  [data-et-priority-scene] .im-jin {padding-block:32px!important}
  .et-priority-figure {max-width:680px;margin:32px auto;padding:0 20px;box-sizing:border-box}
  .et-priority-figure img {display:block;width:100%;height:auto;object-fit:contain}
  .et-priority-figure figcaption {margin-top:12px;font-size:15px;line-height:1.6}
  [data-et-tchadium-figures] .pp-figs>div {padding:18px 20px!important}
}
</style>`;
export function withPriorityImagery(html) {
  if (html.includes('data-et-priority-imagery=')) return html;
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  const en = /<html\b[^>]*lang="en/.test(html);
  const credits = route === '/credits-photos' || route === '/credits-photos-en';
  if (!HERO[route] && !JOURNAL[route] && !credits) return html;
  html = html.replace('<body', '<body data-et-priority-imagery="20261204"');
  const creditUrl = `/credits-photos${en ? '-en' : ''}#collection-20261204`;
  if (HERO[route]) {
    const key = HERO[route];
    html = html.replace(/<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?class="pp-hero-img"(?:(?!<\/picture>)[\s\S])*?<\/picture>/,
      `<picture data-et-priority-hero="${key}">${image(key, en, 'pp-hero-img', true)}</picture>`);
    html = html.replace(/<link\b[^>]*id="et-bg-hero-preload"[^>]*>/,
      `<link id="et-bg-hero-preload" rel="preload" as="image" href="${ROOT}${key}-1400.webp" imagesrcset="${ROOT}${key}-800.webp 800w, ${ROOT}${key}-1400.webp 1400w" imagesizes="100vw" fetchpriority="high">`);
    html = html.replace(/(<div\b[^>]*data-et-image-credit[^>]*>[\s\S]*?<\/div>)/,
      note => note.replace(/href="[^"]*"/, `href="${creditUrl}"`).replace(/(<a\b[^>]*>)[\s\S]*?(<\/a>)/, '$1' + disclosure(en) + '$2'));
    if (key === 'tchadium') html = html.replace('</head>', sceneCss + '</head>');
    // The status remains in the introduction; the three large figures follow the
    // image instead of pushing it below the first mobile screen.
    if (route === '/stations' || route === '/stations-en') {
      const start = html.indexOf('<div class="pp-figs"');
      if (start >= 0) {
        const moved = removeDiv(html, start); html = moved.html;
        html = html.replace(/<nav\b[^>]*class="pp-sub"/, `<div class="pp-wrap" data-et-tchadium-figures>${moved.block}</div>$&`);
      }
    }
  }
  if (JOURNAL[route]) {
    html = html.replace(/<section\b([^>]*class="im-scene im-journal"[^>]*)>/, '<section data-et-priority-scene$1>');
    html = html.replace(/<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?class="im-bg"(?:(?!<\/picture>)[\s\S])*?<\/picture>/,
      image(JOURNAL[route], en, 'im-bg'));
    // Also handle source without a portrait wrapper.
    html = html.replace(/<img\b(?![^>]*data-et-priority-image)[^>]*class="im-bg"[^>]*>/, image(JOURNAL[route], en, 'im-bg'));
    html = html.replace(/(<div\b[^>]*data-et-image-credit[^>]*>[\s\S]*?<\/div>)/,
      note => note.replace(/href="[^"]*"/, `href="${creditUrl}"`).replace(/(<a\b[^>]*>)[\s\S]*?(<\/a>)/, '$1' + disclosure(en) + '$2'));
    if (/^\/journal-mobile-stations(?:-en)?$/.test(route)) {
      const figure = `<figure class="et-priority-figure" data-et-mobile-station-concept>${image('station-mobile', en, 'et-priority-content')}<figcaption>${disclosure(en)} <a href="${creditUrl}">${en ? 'Image credits' : 'Crédits du visuel'}</a></figcaption></figure>`;
      // Show the mobile unit at the start of the article, before the paragraphs
      // explaining it; the later Tchadium scene retains its network context.
      html = html.replace('<div class="jbody">', figure + '<div class="jbody">');
    }
    html = html.replace('</head>', sceneCss + '</head>');
  }
  if (credits) {
    html = html.replace(/Since 30 November 2026, every image on this site is an AI-generated conceptual illustration, from the collections created on 17 and 25 November 2026\./,
      'The realistic illustrations of activities and projects are AI-generated conceptual scenes from the collections of 17 and 25 November and 4 December 2026.');
    html = html.replace(/Depuis le 30 novembre 2026, toutes les images de ce site sont des visuels de synthèse générés par IA, issus des collections du 17 et du 25 novembre 2026\./,
      'Les illustrations réalistes des métiers et projets sont des visuels de synthèse générés par IA, issus des collections des 17 et 25 novembre et du 4 décembre 2026.');
    const cards = Object.entries(PRIORITY_IMAGES).map(([key, labels]) => `<article class="cr-item"><span class="cr-th"><picture><source type="image/avif" srcset="${ROOT}${key}-320.avif"><img src="${ROOT}${key}-800.webp" alt="" width="112" height="63" loading="lazy" decoding="async"></picture></span><div><h3>${labels[en ? 1 : 0]}</h3><p>${disclosure(en)}</p></div></article>`).join('');
    const section = `<section id="collection-20261204" aria-labelledby="collection-20261204-title"><div class="pp-wrap"><div class="pp-head"><h2 id="collection-20261204-title">${en ? 'Activity collection · 4 December 2026' : 'Collection métiers · 4 décembre 2026'}</h2></div><div class="cr-list">${cards}</div></div></section>`;
    html = html.replace('<section id="collection-20261125"', section + '<section id="collection-20261125"');
  }
  return html;
}
