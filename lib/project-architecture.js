import { readFileSync } from 'node:fs';

const pairs = [
  ['/projets', '/projets-en', '/ar-projets'],
  ['/petrochimie/rig-rig', '/petrochimie/rig-rig-en', '/ar-rig-rig'],
  ['/cibles-2030', '/cibles-2030-en', '/ar-cibles-2030']
];

const blocks = {
  '/projets': `<section id="implantations" class="pp-mist" aria-labelledby="project-entry-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><h2 id="project-entry-title">Projets et implantations</h2><p>Rig-Rig est la première implantation envisagée pour une mini-raffinerie modulaire au Kanem. Retrouvez son état publié, sa capacité indicative, ses prérequis et ses sources publiques.</p><ul><li><a class="pp-link" href="/petrochimie/rig-rig">Fiche de référence Rig-Rig</a></li><li><a class="pp-link" href="#avancement">Fiches du portefeuille</a></li><li><a class="pp-link" href="/cibles-2030#carte-operations">Carte des implantations envisagées</a></li><li><a class="pp-link" href="/atlas/">Atlas du secteur pétrolier tchadien</a></li></ul></div></div></section>`,
  '/projets-en': `<section id="implantations" class="pp-mist" aria-labelledby="project-entry-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><h2 id="project-entry-title">Projects and locations</h2><p>Rig-Rig is the first proposed location for a modular mini-refinery in Kanem. See its published status, indicative capacity, prerequisites and public sources.</p><ul><li><a class="pp-link" href="/petrochimie/rig-rig-en">Rig-Rig project factsheet</a></li><li><a class="pp-link" href="#avancement">Portfolio factsheets</a></li><li><a class="pp-link" href="/cibles-2030-en#carte-operations">Proposed locations map</a></li><li><a class="pp-link" href="/atlas-en">Chad oil and gas atlas</a></li></ul></div></div></section>`,
  '/petrochimie/rig-rig': `<section id="fiche-reference" aria-labelledby="reference-heading"><div class="pp-wrap"><div class="pp-head"><h2 id="reference-heading">Fiche de référence du projet</h2></div><div class="pp-prose pp-prose-w"><div class="pp-grid"><div class="pp-cell"><b>État publié</b><p>Projet à l’étude. Aucun actif en exploitation ni date de mise en service annoncée.</p></div><div class="pp-cell"><b>Implantation envisagée</b><p>Rig-Rig, Kanem, Tchad. Première implantation envisagée de la mini-raffinerie modulaire.</p></div><div class="pp-cell"><b>Capacité indicative</b><p>Jusqu’à 2 000 barils par jour pour le premier train dans le scénario à l’étude. Toute extension reste à confirmer.</p></div><div class="pp-cell"><b>Prochaine décision</b><p>Confirmer la faisabilité, l’approvisionnement en brut, le site et les exigences environnementales avant toute décision d’investissement. Le projet dépend des autorisations, du financement et des accords nécessaires.</p></div></div><p>Annonce publique du <time datetime="2026-12-02">2 décembre 2026</time> · <a href="/communique/cp-2026-020">CP-2026-020</a> · <a href="/sources">Sources et méthode</a></p><p><a class="pp-link" href="/projets#implantations">Tous les projets et implantations</a></p></div></div></section>`,
  '/petrochimie/rig-rig-en': `<section id="fiche-reference" aria-labelledby="reference-heading"><div class="pp-wrap"><div class="pp-head"><h2 id="reference-heading">Project factsheet</h2></div><div class="pp-prose pp-prose-w"><div class="pp-grid"><div class="pp-cell"><b>Published status</b><p>Under study. No operating asset or commissioning date announced.</p></div><div class="pp-cell"><b>Proposed location</b><p>Rig-Rig, Kanem, Chad. First proposed location for the modular mini-refinery.</p></div><div class="pp-cell"><b>Indicative capacity</b><p>Up to 2,000 barrels per day for the first train in the scenario under study. Any expansion requires separate confirmation.</p></div><div class="pp-cell"><b>Next decision</b><p>Confirm feasibility, crude supply, site and environmental requirements before any investment decision. The project requires approvals, funding and formal agreements.</p></div></div><p>Public announcement dated <time datetime="2026-12-02">2 December 2026</time> · <a href="/communique/cp-2026-020-en">CP-2026-020</a> · <a href="/sources-en">Sources and method</a></p><p><a class="pp-link" href="/projets-en#implantations">All projects and locations</a></p></div></div></section>`,
};

const origin = 'https://enertchad.com';
const alternateTags = /(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/?>(?:\s*))+/;
const pageMain = /<main\b[\s\S]*?<\/main>/;
const titleTag = /<title>[^<]+<\/title>/;
const descriptionTag = /<meta name="description" content="([^"]*)">/;
let arabicShell;

const arabicMapLabels = {
  'N’Djamena': 'انجمينا',
  'Rig-Rig': 'ريغ ريغ',
  'Bassin de Doba': 'حوض دوبا',
  'Sédigui': 'سيديغي',
  'Moundou': 'موندو',
  'Sarh': 'سارح',
  'Abéché': 'أبشي',
  'Sahara — logistique nord': 'الصحراء'
};

function renderArabicOperationsMap(main) {
  const source = readFileSync('cibles-2030.html', 'utf8');
  const graphic = source.match(/<figure class="cops-map">(<svg[\s\S]*?<\/svg>)/)?.[1];
  const styles = source.match(/<style id="carte-ops-css">[\s\S]*?<\/style>/)?.[0];
  if (!graphic || !styles) return main;
  const translated = graphic.replace(/(<title[^>]*>)[^<]+/, '$1خريطة المواقع المقترحة لإينيرتشاد')
    .replace(/(<desc[^>]*>)[^<]+/, '$1خريطة استرشادية تُظهر ريغ ريغ في كانم، وسيديغي وحوض دوبا ومواقع التوزيع المقترحة')
    .replace(/(<text[^>]*)(>)([^<]+)(<\/text>)/g, (_, attributes, open, label, close) =>
      `${attributes} direction="ltr"${open}${arabicMapLabels[label] ?? label}${close}`);
  return main.replace('<div data-ar-operations-map></div>', () =>
    `${styles}<figure class="cops-map" data-ar-operations-map style="max-width:27rem;margin-inline:auto">${translated}<figcaption>مواقع تقريبية · إينيرتشاد شركة حديثة التأسيس</figcaption></figure>`);
}

function renderArabic(html, [fr, en, ar]) {
  // Reuse the shared Arabic layout, then run the usual site-wide decoration.
  arabicShell ??= readFileSync('ar-amont.html', 'utf8');
  const main = html.match(pageMain)?.[0];
  const title = html.match(titleTag)?.[0];
  const description = html.match(descriptionTag);
  if (!main || !title || !description) return html;
  return arabicShell.replace(pageMain, () => ar === '/ar-projets' ? renderArabicOperationsMap(main) : main)
    .replace(titleTag, () => title)
    .replace(descriptionTag, () => description[0])
    .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${origin + ar}">`)
    // 25 décembre 2026 (audit référencement) : les données structurées du gabarit (celles d'ar-amont) cèdent la place à
    // celles de la page quand sa source en porte (WebPage et fil d'Ariane propres) ; sinon elles sont retirées comme avant.
    .replace(/<script type="application\/ld\+json">[^<]+<\/script>/, () => html.match(/<script type="application\/ld\+json">[^<]+<\/script>/)?.[0] || '')
    .replace(/<link[^>]+rel="preload"[^>]*as="image"[^>]*>/, '')
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]+/g, '$1' + title.slice(7, -8))
    .replace(/(<meta (?:property="og:description"|name="twitter:description") content=")[^"]+/g, '$1' + description[1])
    .replace(/(<meta property="og:url" content=")[^"]+/g, '$1' + origin + ar)
    .replace('href="/amont/">FR</a>', 'href="/amont/" lang="fr">FR</a>')
    .replace('href="/amont-en">EN</a>', 'href="/amont-en" lang="en">EN</a>')
    .replace(/href="(\/amont\/|\/amont-en|\/ar-amont)"/g, (_, path) => `href="${({ '/amont/': fr, '/amont-en': en, '/ar-amont': ar })[path]}"`);
}

export function withProjectArchitecture(html) {
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  const pair = pairs.find(paths => paths.includes(route));
  if (!pair) return html;
  const [fr, en, ar] = pair;
  const alternates = [fr, en, ar, fr].map((path, i) =>
    `<link rel="alternate" hreflang="${['fr', 'en', 'ar', 'x-default'][i]}" href="${origin + path}">`).join('');
  if (route === ar) {
    const rendered = renderArabic(html, pair);
    return rendered.replace(alternateTags, alternates);
  }
  let output = html.replace(alternateTags, alternates)
    .replace(/href="\/ar"(?= (?:class="nx-langx"|lang="ar"))/g, `href="${ar}"`);
  const block = blocks[route];
  if (!block) return output;
  if (route.startsWith('/aval/')) {
    if (!output.includes('id="fiche-reference"')) output = output.replace('<section id="en-bref"', block + '<section id="en-bref"');
  } else if (!output.includes('id="implantations"')) {
    output = output.replace(/(<header\b[^>]*id="top-pole"[^>]*>[\s\S]*?<\/header>)/, '$1' + block);
  }
  return output;
}

export function withDirectMobileLinks(path, content) {
  if (path !== 'assets/chrome/c_ac04328f0f47.js') return content;
  // The legacy accordion handles buttons. Direct links keep native navigation.
  return content.replace('if(!mqM.matches)return;', "if(!mqM.matches || btn.matches('a[href]'))return;");
}
