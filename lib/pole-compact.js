// 1er décembre 2026 (critique de design validée par le DG, « lot 3 ») : les pages d'entrée des trois segments industriels
// raccourcissent sans rien perdre. Le statut réel absorbe l'encart « Services aux tiers » (un lien) ; la conviction reprend
// les trois blocs « À qui · Notre réponse · Le gain visé » et le paragraphe qui répétait son accroche est retiré ; l'index des
// pages du segment et, sur l'Exploration & Production, l'offre technique rejoignent le détail replié (lib/pole-folds.js) ;
// sur mobile, les étapes du métier passent en grille 2 × 2 et les projets défilent à l'horizontale.
// Rien n'est supprimé du site : chaque lien retiré d'un bloc reste présent ailleurs sur la page (sinon le bloc est gardé),
// et les identifiants d'ancre (#offre-services, #enjeux) restent posés.
const ROUTES = {
  '/amont/': 'fr', '/amont-en': 'en',
  // 1er janvier 2027 : /aval/depots quitte la liste (page Dépôts & logistique du segment 03, plus une page d'entrée).
  '/aval/': 'fr', '/aval-en': 'en',
  '/petrochimie/': 'fr', '/petrochimie-en': 'en',
};
// 2 décembre 2026 : chaîne ramenée de 30 à 23 :not(#…). Styles calculés comparés élément par élément sur les 8 pages,
// 2 thèmes, 390 et 1440 px : 0 écart à 23 ; à 22, une règle concurrente reprend la main (500 écarts). -126 :not(#…) par page.
const P = 'html' + Array.from({ length: 23 }, (_, i) => `:not(#lc${i})`).join('') + ' body main.ppl';
const STYLE = `<style id="pp-compact-css">${[
  `${P} #statut-reel .pp-links{display:flex!important;flex-wrap:wrap;gap:8px 24px}`,
  `${P} #conviction .pp-wrap.pp-conv-promise{margin-top:clamp(28px,4vw,48px)!important}`,
  `${P} #conviction .pp-conv-promise .pp-promise{margin-top:0!important}`,
  // Sur la scène sombre de la conviction, le texte des trois blocs garde un contraste AA.
  `${P} #conviction .pp-conv-promise .pp-promise p:not(.pp-k){color:rgba(244,240,230,.86)!important}`,
  `${P} #conviction .pp-conv-promise .pp-promise h3{color:#F4F0E6!important}`,
  // Les étiquettes reprennent l'or du surtitre de la scène : l'or foncé du thème clair
  // (#7A5A12) tombait à ~2,9:1 sur ce fond sombre (audit des couleurs du 1er déc.).
  `${P} #conviction .pp-conv-promise .pp-promise .pp-k{color:#E0BD70!important}`,
  `${P} #solutions .pp-actions{margin-top:24px!important}`,
  `${P} #pages-segment ul.pp-index{columns:2;column-gap:32px;padding:0!important;list-style:none!important}`,
  `${P} #pages-segment ul.pp-index>li{break-inside:avoid;border-bottom:1px solid var(--pp-line)}`,
  `${P} #pages-segment ul.pp-index>li>a{display:block;padding:12px 0;min-height:44px;box-sizing:border-box}`,
  // Chaîne du métier à trois maillons (Transport & Logistique, 7 déc. 2026) : trois colonnes sur ordinateur, sans case vide.
  '@media (min-width:1001px){' + `${P} #metier .pp-steps:has(>li:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))!important}` + '}',
  '@media (max-width:760px){' + [
    `${P} #conviction figure{display:none!important}`,
    `${P} #metier .pp-steps{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}`,
    `${P} #metier .pp-steps a{gap:6px!important;padding-top:14px!important}`,
    `${P} #metier .pp-steps b{font-size:1.22rem!important}`,
    `${P} #metier .pp-steps span{font-size:.92rem!important;line-height:1.45!important}`,
    `${P} #chantiers .pp-proj{display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px!important;padding-bottom:12px;align-items:flex-start}`,
    `${P} #chantiers .pp-proj>article{flex:0 0 84%;scroll-snap-align:start}`,
    `${P} #pages-segment ul.pp-index{columns:1}`,
  ].join('') + '}',
].join('')}</style>`;

const text = fragment => fragment.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const section = (html, id) => html.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?</section>`))?.[0];
const hrefs = fragment => [...fragment.matchAll(/href="([^"#?]+)/g)].map(m => m[1]);
// Vrai si chaque lien du fragment se retrouve ailleurs dans la page (fragment retiré de la page).
const linksElsewhere = (html, fragment) => {
  const rest = html.replace(fragment, '');
  return hrefs(fragment).every(href => rest.includes(`href="${href}"`) || rest.includes(`href="${href}#`));
};

export function withPoleCompact(html) {
  if (html.includes('id="pp-compact-css"')) return html;
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  const lang = ROUTES[route];
  if (!lang) return html;
  const en = lang === 'en';

  // 1. Statut réel : l'encart « Services aux tiers » devient un lien à côté de « Comment lire nos chiffres ».
  const statut = section(html, 'statut-reel');
  const services = section(html, 'offre-services');
  if (statut && services) {
    const link = services.match(/<a class="pp-link"[^>]*>[^<]*<\/a>/)?.[0];
    const tail = [...statut.matchAll(/<p>(<a class="pp-link"[^>]*>[^<]*<\/a>)<\/p>/g)].pop();
    if (link && tail) {
      const merged = statut.replace(tail[0], `<p class="pp-links" id="offre-services">${tail[1]}${link}</p>`);
      html = html.replace(statut, merged).replace(services, '');
    }
  }

  // 2. Conviction : les trois blocs de « enjeux » rejoignent la conviction ; le paragraphe qui répète l'accroche est retiré.
  const conviction = section(html, 'conviction');
  const enjeux = section(html, 'enjeux');
  const promise = enjeux?.match(/<div class="pp-promise">[\s\S]*?<\/div><\/div>(?=<div class="pp-doors">|<\/div><\/section>)/)?.[0];
  if (conviction && enjeux && promise) {
    const doors = enjeux.match(/<div class="pp-doors">[\s\S]*?<\/a><\/div>/)?.[0] || '';
    const keepDoors = Boolean(doors) && !linksElsewhere(html, doors);
    const block = `<div class="pp-wrap pp-conv-promise" id="enjeux">${promise}${keepDoors ? doors : ''}</div>`;
    let next = conviction.replace(/<div class="pp-cap">[\s\S]*?<\/div>/, '');
    next = next.replace(/<\/section>$/, `${block}</section>`);
    html = html.replace(conviction, next).replace(enjeux, '');
  }

  // 3. Offres : l'index des pages du segment rejoint le détail replié (section repliée par lib/pole-folds.js).
  const solutions = section(html, 'solutions');
  const pages = solutions?.match(/<div class="pp-pages">([\s\S]*?)<\/ul><\/div>/);
  let index = '';
  if (pages) {
    const label = text(pages[1].match(/<p class="pp-k">([\s\S]*?)<\/p>/)?.[1] || (en ? 'All pages of the segment' : 'Toutes les pages du segment'));
    const items = pages[1].match(/<ul>([\s\S]*)$/)?.[1] || '';
    index = `<section id="pages-segment" aria-labelledby="pp-index-h"><div class="pp-wrap"><div class="pp-head"><p class="pp-k">Index</p><h2 id="pp-index-h">${label}</h2></div><ul class="pp-index">${items}</ul></div></section>`;
    let next = solutions.replace(pages[0], '');
    // Exploration & Production : l'offre technique se replie ; ses liens d'action passent sous les offres, toujours visibles.
    const offre = route === '/amont/' || route === '/amont-en' ? section(html, 'offre') : null;
    if (offre) {
      const actions = [...offre.matchAll(/<div class="pp-actions[^"]*">([\s\S]*?)<\/div>/g)].map(m => m[1]).join('');
      if (actions) {
        const stripped = offre.replace(/<div class="pp-actions[^"]*">[\s\S]*?<\/div>/g, '').replace(/<div class="pp-wrap"><\/div>/g, '');
        html = html.replace(offre, stripped);
        next = next.replace(/<\/div><\/section>$/, `<div class="pp-actions">${actions}</div></div></section>`);
      }
    }
    html = html.replace(solutions, next);
  }
  if (index) html = html.replace(/<section id="approche"/, `${index}<section id="approche"`);

  // 4. Projets : le bloc « Ce segment contribue aussi à » est retiré quand ses liens figurent déjà ailleurs (chaîne de valeur).
  const chantiers = section(html, 'chantiers');
  const contrib = chantiers?.match(/<div class="pp-contrib">[\s\S]*?<\/ul><\/div>/)?.[0];
  if (contrib && linksElsewhere(html, contrib)) html = html.replace(contrib, '');

  return html.replace('</main>', `${STYLE}</main>`);
}
