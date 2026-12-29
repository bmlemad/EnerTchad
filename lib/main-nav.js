// Lot 124 (14 novembre 2026, décision du DG) : l'en-tête est minimaliste. Cinq liens simples (clé « header » de
// assets/data/navigation.json : Vision, Activités, Impact, Investisseurs, Contact), la barre d'outils réduite aux langues et à la
// recherche, un bouton « Investisseurs » et le slogan « L'énergie du Tchad. Intégrée. » sous le logo. Les menus complets du lot 80
// (structure validée le 31 octobre 2026) restent dans le fichier : ils alimentent le pied de page et les liens de contexte.
// Lot 80 : menu principal du site (structure validée par le DG le 31 octobre 2026).
// Une seule définition (assets/data/navigation.json, FR et EN) remplace au build les entrées
// .nav-item du <nav id="nav" class="nav nx pn"> de chaque page ; la barre utilitaire, le logo,
// les boutons et le menu mobile restent ceux de la page. Appliqué avant navigation-review.js.
// Les styles des colonnes sont posés en ligne dans le menu (#et-main-nav) : une feuille de
// plus changerait l'empreinte des pages et désactiverait leur CSS critique.
import { audienceLinks, audienceStyle, navigation as NAV } from './navigation-publics.js';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
const path = href => href.split('#')[0].split('?')[0];

// Fin du dernier .nav-item frère : équilibre des <div> à partir du premier.
function itemsEnd(html, start, limit) {
  const rx = /<div\b|<\/div>/g; rx.lastIndex = start;
  let depth = 0, end = start, m;
  while ((m = rx.exec(html)) && m.index < limit) {
    depth += m[0] === '</div>' ? -1 : 1;
    if (depth === 0) {
      end = rx.lastIndex;
      // s'arrêter au premier frère qui n'est pas une entrée du menu (ex. .nx-util-m)
      if (!/^\s*<div class="nav-item pn-item">/.test(html.slice(end, end + 40))) break;
    }
    if (depth < 0) break;
  }
  return end;
}

// Lot 124 : liens simples. Le gabarit style les entrées .nav-item avec des sélecteurs à identifiants (!important) : le bloc en ligne
// #et-main-nav (préfixe Q, 30 identifiants) rend le lien semblable à l'ancien bouton, sans panneau.
const HQ = 'html' + Array.from({ length: 30 }, (_, i) => `:not(#q${i})`).join('') + ' #nav.pn .nx-direct';
// 21 décembre 2026 : valeurs de départ de --nav-h et --et-anc, égales à celles que les scripts mesurent
// (64/82 px, 146/164 px à partir de 1241 px). Sans elles, chaque script écrivait la variable sur la racine
// et faisait recalculer les styles de toute la page.
const HSTYLE = '<style id="et-main-nav">'
  + ':root{--nav-h:64px;--et-anc:82px}@media(min-width:1241px){:root{--nav-h:146px;--et-anc:164px}}'
  + audienceStyle
  + '#nav.pn .et-audience-mobile{display:none}'
  + '@media(max-width:1240px){#nav.pn #navLinks .et-audience-mobile{display:flex;gap:6px 8px;padding:10px 10px 12px;border-block-end:1px solid color-mix(in srgb,currentColor 18%,transparent)}#nav.pn .et-audience-mobile a{min-height:44px;padding-inline:7px;font-size:.85rem}}'
  + `${HQ}{display:inline-flex!important;align-items:center;gap:6px;text-decoration:none!important;color:inherit!important;white-space:nowrap}`
  + `${HQ}:hover,${HQ}:focus-visible,${HQ}[aria-current="page"]{color:var(--et-gold-300,#D9B567)!important}`
  + `${HQ}[aria-current="page"]{font-weight:600}`
  // 17 novembre 2026 : le slogan sous le logo debordait de 56 px sous la premiere entree du menu (mesure : slogan jusqu'a 288 px,
  // « Vision » a partir de 232 px). La premiere entree est decalee de 80 px (barre d'ordinateur seulement, pas le tiroir mobile) : le menu commence apres le slogan (293 px en francais, 271 px en anglais).
  // 20 décembre 2026 (QA du design) : l'ancien sélecteur #et-main-nav+.nav-item ne trouvait plus rien (le bloc de style n'est plus
  // juste avant la première entrée) et le slogan (78-288 px) passait sous « Le Groupe » (232 px) de 1241 à 1920 px. Première entrée
  // ciblée par position : décalage de 80 px, soit 24 px d'air après le slogan ; 196 px restent libres avant les boutons à 1241 px.
  + '@media(min-width:1241px){#nav.pn #navLinks>.nav-item:not(.nav-item~.nav-item){margin-inline-start:80px}}'
  + '@media(min-width:1241px) and (max-width:1536px){#nav.pn{--et-corporate-nav-size:13px;--et-corporate-nav-pad:5px}}'
  + '#nav.pn .et-mobile-client{display:none}'
  + '@media(max-width:1240px){#nav.pn #navLinks .et-mobile-client{display:flex;align-items:center;min-height:44px;padding:8px 10px;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}}'
  + '#nav.pn .et-utility-bar{display:none}'
  + '@media(min-width:1241px){'
  + '#nav.pn .et-utility-bar{display:block;background:#0F1B2C;color:#F1F3F6;border-bottom:1px solid rgba(255,255,255,.14)}'
  + 'html.et-plight #nav.pn .et-utility-bar{background:#ffffff;color:#18273A;border-color:rgba(16,26,44,.16)}'
  + '#nav.pn .et-utility-inner{display:flex;align-items:center;gap:16px;box-sizing:border-box;max-width:1536px;min-height:36px;margin-inline:auto;padding-inline:24px;font:500 13px/1.2 Inter,InterRepli,system-ui,sans-serif}'
  + '#nav.pn .et-utility-inner>a{display:inline-flex;align-items:center;min-height:28px;color:inherit;text-decoration:none;white-space:nowrap}'
  + '#nav.pn .et-utility-inner>a:hover,#nav.pn .et-utility-inner>a:focus-visible{text-decoration:underline;text-underline-offset:3px}'
  + '#nav.pn .et-utility-inner .nx-lang{margin-inline-start:auto}'
  + '#nav.pn .et-utility-inner .nx-invest{padding-inline:12px;border:1px solid currentColor;border-radius:2px;font-weight:600}}'
  + '</style>';
// 20 décembre 2026 (QA du design) : en thème clair, la barre de l'accueil est blanche, mais home-photos.css et home-2026.css peignent
// ses boutons en crème (#F3F1EC, prévu pour la barre transparente posée sur la photo) : les flèches de « Le Groupe », « Activités » et
// « Carnets & Documents » disparaissaient. Cette règle est dans la couche « et-verre-correctifs » (un !important en couche bat tout !important hors
// couche) et ne sort que sur les accueils où la couche est déjà déclarée plus haut : l'ordre des couches ne change pas. La flèche
// (::before en currentColor) reprend la couleur du lien.
const HOMEFIX = '<style id="et-main-nav-home">@layer et-verre-correctifs{html.et-plight' + Array.from({ length: 30 }, (_, i) => `:not(#q${i})`).join('')
  + ' body.hm #nav.pn .et-has-sub .et-sub-tog{color:inherit!important}}</style>';
const homeFix = before => /<body\b[^>]*class="[^"]*\bhm\b/.test(before) && /@layer et-verre-correctifs\b|\/(?:home-photos|home-2026|nav_a)\.css/.test(before) ? HOMEFIX : '';
const H = NAV.header;
// Les pages de pôle (et leurs sous-pages) relèvent de « Activités » : l'entrée est marquée page courante.
const POLES = /^\/(amont|intermediaire|aval|transition-energetique|energy-transition|petrochimie|technologies|enerconseils|engineering-services|academie|pole-[a-z-]+)(?:[\/-]|$)/;
// 17 novembre 2026 (revue des menus) : une page secondaire (gouvernance, FAQ, communiqués…) ne mettait aucune entrée en évidence.
// Sa rubrique d'en-tête est déduite de navigation.json : chaque destination d'un menu complet relève de l'entrée d'en-tête de ce menu
// (Entreprise → Vision, Activités & Ingénierie → Activités, Engagements → Impact, Centre de connaissances → Centre, Investisseurs).
// Une destination présente dans deux menus relève du premier qui a une entrée.
// L'entrée de rubrique est marquée aria-current="true" ; la page elle-même garde aria-current="page". Les deux reçoivent la classe
// « is-active » : c'est elle que la feuille de style premium-chrome.css habille (filet d'or de la direction éditoriale du 11 novembre) ;
// les règles [aria-current] de ce fichier, hors couche « et-verre-correctifs », sont écrasées par les règles de la couche « et-verre-habillage ».
// 20 novembre 2026 (décision du DG) : deux espaces sur un seul domaine. Le site principal inspire et convainc (Vision, Activités,
// Impact, Leadership, Investisseurs, bouton Contact) ; le Centre de Connaissances documente et démontre, avec son propre en-tête
// (clé « centre » de navigation.json : Gouvernance, Publications, HSE, Éthique, Atlas, FAQ, Documentation) et un bouton de retour
// vers le site principal. « Carrières » et le lien vers le Centre passent au pied de page (lib/navigation-review.js).
const MENU_TO_HEADER = { a: 0, b: 1, c: 2, e: 3, f: 4 };
const C = NAV.centre || {};
const trim = p => (p.length > 1 ? p.replace(/\/+$/, '') : p);
const SECTION = {};
for (const lang of Object.keys(H)) {
  SECTION[lang] = {};
  for (const menu of NAV[lang] || []) {
    const entry = MENU_TO_HEADER[menu.id] === undefined ? null : H[lang].links[MENU_TO_HEADER[menu.id]];
    if (!entry) continue;
    const targets = [menu.overview[2], ...menu.groups.flatMap(g => g.links.map(l => l[l.length - 1]))];
    for (const t of targets) if (!(trim(path(t)) in SECTION[lang])) SECTION[lang][trim(path(t))] = trim(path(entry[1]));
  }
}
// Les articles de carnets (« journal-… ») et les communiqués individuels relèvent des Publications du Centre de Connaissances.
const CENTRE_PREFIX = /^\/(?:journal-|communique\/)/;
const sectionOf = (lang, route) => SECTION[lang]?.[trim(route)] || '';
// Pages du Centre : son accueil, ses sept entrées, les pages rattachées (clé « sections ») et les articles ou communiqués individuels.
// Renvoie la configuration d'en-tête du Centre et l'entrée à marquer, ou null pour une page du site principal.
export function centreOf(lang, route) {
  const c = C[lang];
  if (!c || !route) return null;
  const r = trim(route);
  if (r === trim(c.home)) return { cfg: c, section: '' };
  if (c.links.some(l => trim(path(l[1])) === r)) return { cfg: c, section: '' };
  if (c.sections[r]) return { cfg: c, section: trim(c.sections[r]) };
  if (CENTRE_PREFIX.test(route)) return { cfg: c, section: trim(path(c.links[1][1])) };
  return null;
}
// Une page qui est elle-même une entrée de l'en-tête (Carrières) ou le bouton (Contact) ne marque pas de rubrique en plus.
function panelsForRoute(lang, route) {
  const r = trim(route);
  if (POLES.test(r)) return '/nos-activites' + (lang === 'en' ? '-en' : '');
  if (CENTRE_PREFIX.test(r)) return '/carnets' + (lang === 'en' ? '-en' : '');
  for (const p of H[lang].panels) {
    const destinations = [...p.links, p.extra, p.spotlight].filter(Boolean);
    if (destinations.some(l => trim(path(l[2])) === r)) return p.for;
  }
  return '';
}
const direct = ([label, href], route, section) => {
  const current = trim(path(href)) === trim(route) ? ' aria-current="page"'
    : ((section && section === trim(path(href))) || (!section && path(href).startsWith('/nos-activites') && POLES.test(route))) ? ' aria-current="true"' : '';
  return `<div class="nav-item pn-item"><a class="nav-trigger nx-direct${current ? ' is-active' : ''}" href="${esc(href)}"${current} style="font-size:var(--et-corporate-nav-size,14px)!important;padding-inline:var(--et-corporate-nav-pad,8px)!important">${esc(label)}</a></div>`;
};
// 21 novembre 2026 (décision du DG, comparaison avec les majors) : un seul panneau sous « Activités », les quatre métiers et la vue
// d'ensemble (clé « panel » de l'en-tête dans navigation.json). « Activités » reste un lien ; un bouton voisin (révélé par nav_a.js,
// absent sans JavaScript) ouvre le panneau : au survol et au clic à partir de 1 241 px, en accordéon dans le tiroir mobile. Classes
// neuves (et-has-sub, et-sub-tog, et-sub) : la logique des méga-menus du lot 80, encore dans nav_a.js, ne les voit pas.
const subId = panel => 'et-sub-' + panel.id;
// Spécificité mesurée (CSSOM, 21 novembre 2026) : `html #nav.pn .pn-item` met l'entrée en position statique et
// `html.et-jlight a:not(#_):not(.jback):not(.jlang)` colore les liens ; les règles ci-dessous les dépassent d'une classe, sans
// !important ni chaîne :not(#…). Les liens du panneau portent une classe : la règle de soulignement des liens nus des listes
// (`:is(p,li,dd) a:not([class])`) ne les touche pas. Le panneau d'ordinateur peint son propre fond crème : ses couleurs sont fixes. Dans le tiroir
// mobile, il hérite des couleurs du tiroir (clair ou sombre).
const SQ = 'html #nav.pn .pn-item.et-has-sub';
const S = '#nav .et-has-sub';
const SUBSTYLE = '<style id="et-sub-css">'
  + `${SQ}{position:relative;display:flex;align-items:stretch}`
  + `${SQ} .et-sub a{color:inherit;text-decoration:none}`
  + `${S} .et-sub-tog{display:inline-grid;place-items:center;align-self:center;flex:none;width:28px;height:28px;margin-inline-start:-6px;padding:0;border:0;background:none;color:inherit;cursor:pointer}`
  + `${S} .et-sub-tog::before{content:"";width:7px;height:7px;border-right:1.5px solid;border-bottom:1.5px solid;transform:translateY(-2px) rotate(45deg);transition:transform .2s}`
  + `${S} [aria-expanded=true]::before{transform:translateY(2px) rotate(-135deg)}`
  + `${S} :focus-visible{outline:2px solid #B08A3A;outline-offset:2px}`
  + `${S} [hidden]{display:none}`
  + `${S} ul{display:grid;gap:2px 24px;margin:0;padding:0;list-style:none}`
  + `${S} li a{display:block;padding:10px 0}`
  + `${S} b{display:block;font:600 15px/1.3 Inter,InterRepli,system-ui,sans-serif}`
  + `${S} li span{display:block;margin-top:2px;font:400 13px/1.4 Inter,InterRepli,system-ui,sans-serif;opacity:.78}`
  + `${S} .et-sub-all{display:inline-block;margin-top:6px;font:600 14px/1.4 Inter,InterRepli,system-ui,sans-serif}`
  + `${S} .et-sub-extra{display:block;margin-top:6px;padding:10px 0;border-top:1px solid rgba(10,26,47,.12)}${S} .et-sub-extra span{display:block;margin-top:2px;font:400 13px/1.4 Inter,InterRepli,system-ui,sans-serif;opacity:.78}`
  + `${S} a:hover b,${S} .et-sub-all:hover{text-decoration:underline;text-underline-offset:3px}`
  + `${S} [aria-current] b{text-decoration:underline 2px #D9B567;text-underline-offset:4px}`
  // À partir de 1 241 px, l'entrée finit 17 px au-dessus du bas de la barre (mesuré de 1 241 à 1 600 px, barre défilée ou non) : le
  // panneau commence au bas de la barre ; un pont invisible couvre cet espace pour que le survol ne se perde pas.
  + '@media(min-width:1241px){html #nav.nav.nx.pn{overflow:visible}'
  + `${S} .et-sub{position:absolute;top:calc(100% + 17px);left:-20px;z-index:60;width:540px;padding:18px 24px 20px;background:#ffffff;color:#0A1A2F;border-top:2px solid #D9B567;box-shadow:0 18px 40px rgba(10,26,47,.16)}`
  + `${S} #et-sub-ressources{left:auto;right:0}${S} .et-sub::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:19px}${S} ul{grid-template-columns:1fr 1fr}${S} li span,${S} .et-sub-extra span{color:#4F5968;opacity:1}`
  + `${SQ} .et-sub a.et-sub-all{display:block;margin-top:10px;padding-top:12px;border-top:1px solid rgba(10,26,47,.12);color:#7A5B12}`
  // Thème sombre (bouton de luminosité) : le panneau suit la barre, fond encre et textes clairs.
  + `html:not(.et-plight) ${S} .et-sub{background:#0F1B2C;color:#F1F3F6}html:not(.et-plight) ${S} li span,html:not(.et-plight) ${S} .et-sub-extra span{color:#AEB9C9}html:not(.et-plight) ${S} .et-sub-extra{border-top-color:rgba(241,243,246,.16)}`
  + `html:not(.et-plight) ${SQ.slice(5)} .et-sub a.et-sub-all{color:#D9B567;border-top-color:rgba(241,243,246,.16)}}`
  // 7 décembre 2026 (décision du DG, « version mesurée » : pas de méga-menu, cf. 21 novembre) : les quatre panneaux prennent le
  // verre clair des surfaces (filet, reflet, coins bas de 18 px, ombre douce) ; le panneau « Activités » s'élargit en chaîne de
  // valeur : les cinq segments sur une ligne, reliés par un filet or, le verbe de chaque étape en surtitre, puis « Projets &
  // jalons » et la vue d'ensemble côte à côte. Même balisage, mêmes liens. Le fond reste opaque (essayé à 96 % : le titre du héros
  // se lisait à travers) : la barre porte un flou d'arrière-plan qui devient la racine du flou de ses enfants, un panneau
  // translucide montrerait la page nette derrière le texte.
  + '@media(min-width:1241px){'
  + `${S} .et-sub{border-radius:0 0 18px 18px;border:1px solid rgba(16,26,44,.10);border-top:2px solid #D9B567;background:#ffffff;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 18px 40px -12px rgba(10,26,47,.22)}`
  + `html:not(.et-plight) ${S} .et-sub{background:#0F1B2C;border-color:rgba(255,255,255,.12);border-top-color:#D9B567;box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 18px 40px -12px rgba(0,0,0,.5)}`
  // 22 déc. 2026 (QA navigateur) : entre 1 241 et 1 315 px, le panneau large de 900 px dépassait la fenêtre ; il se resserre
  // pour finir à 24 px du bord (il part à 391 px du bord gauche). Octets compensés par le retrait du sélecteur mort #et-sub-clients.
  + `${S} #et-sub-activites{width:min(900px,calc(100vw - 415px));padding:22px 28px 18px;display:grid;grid-template-columns:1fr auto;column-gap:24px;align-items:end}`
  + `${S} #et-sub-activites ul{grid-column:1/-1;grid-template-columns:repeat(5,1fr);gap:0 16px}`
  + `${S} #et-sub-activites li{position:relative;padding-top:22px}`
  + `${S} #et-sub-activites li::before{content:"";position:absolute;top:2px;left:0;width:9px;height:9px;border-radius:50%;border:1.5px solid #B08A3A;background:#ffffff}`
  + `${S} #et-sub-activites li:nth-child(-n+3)::after{content:"";position:absolute;top:7px;left:16px;right:-10px;height:1px;background:#D9B567}`
  + `${S} #et-sub-activites li:last-child::before{border-style:dashed}`
  + `${S} #et-sub-activites li a{display:flex;flex-direction:column;padding:4px 0 10px}`
  + `${S} #et-sub-activites li span{order:-1;display:flex;align-items:flex-end;min-height:2.6em;margin:0 0 6px;font:600 11px/1.3 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#7A5B12;opacity:1}`
  + `${S} #et-sub-activites .et-sub-extra,${SQ} #et-sub-activites a.et-sub-all{margin-top:8px;padding:12px 0 0;border-top:1px solid rgba(10,26,47,.12)}`
  + `${SQ} #et-sub-activites a.et-sub-all{grid-column:1/-1;text-align:end;align-self:stretch;display:flex;align-items:flex-end;justify-content:flex-end;padding-bottom:10px}`
  + `html:not(.et-plight) ${S} #et-sub-activites li::before{background:#0F1B2C}html:not(.et-plight) ${S} #et-sub-activites li span{color:#D9B567}`
  + `html:not(.et-plight) ${S} #et-sub-activites .et-sub-extra,html:not(.et-plight) ${SQ.slice(5)} #et-sub-activites a.et-sub-all{border-top-color:rgba(241,243,246,.16)}`
  // 14 décembre 2026 (audit des menus) : l'Académie EnerTchad et les deux activités portées par la filiale STIM SA
  // n'étaient dans aucun menu. Elles forment une rangée d'appuis sous les segments (clé « extras » de navigation.json).
  // 15 décembre 2026 (dette CSS) : leurs styles sont dans assets/chrome/nav_a.css, plus écrits dans chaque page.
  + '}'
  + '@media(max-width:1240px){'
  + `${SQ}{flex-wrap:wrap}${SQ}>a{flex:1}${S} .et-sub-tog{width:44px;height:44px}`
  + `${S} .et-sub{flex-basis:100%;padding:0 0 14px 14px;border-inline-start:2px solid #D9B567}}`
  + `${S} .et-mega-column ul{grid-template-columns:1fr}`
  + `${S} .et-mega-label{display:block;margin:0 0 2px;padding-bottom:8px;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);font:700 12px/1.4 Inter,InterRepli,system-ui,sans-serif}`
  + `${S} .et-mega-spotlight{display:block;padding:16px;border-radius:12px;background:color-mix(in srgb,currentColor 6%,transparent);text-decoration:none}`
  + `${S} .et-mega-spotlight span{display:block;margin-top:6px;font:400 13px/1.5 Inter,InterRepli,system-ui,sans-serif}`
  + '@media(min-width:1241px){'
  + `${SQ}.et-has-mega{position:static}`
  + `${S} .et-megamenu{inset-inline:0;margin-inline:auto;top:100%;box-sizing:border-box;width:min(840px,calc(100vw - 32px));max-height:calc(100dvh - 128px);overflow:auto}`
  + `${S} .et-megamenu-grid{display:grid;grid-template-columns:1fr 1fr .82fr;gap:24px;align-items:start}}`
  + '@media(max-width:1240px){'
  + `${S} .et-mega-column+.et-mega-column,${S} .et-mega-spotlight{margin-top:12px}`
  + `${S} .et-mega-column li a{min-height:44px}}`
  + '</style>';
const EN_SEGMENTS = {'/amont-en': '/amont/', '/intermediaire-en': '/intermediaire/', '/petrochimie-en': '/petrochimie/', '/aval-en': '/aval/', '/stim/ingenierie-en': '/enerconseils/'};
const subPanel = (panel, route) => {
  // 3 décembre 2026 (audit de navigation) : deux pages rangées sous /aval/ (Rig-Rig est sous /petrochimie/ depuis le 17 déc.) relèvent du segment Raffinage & Pétrochimie
  // depuis le renommage des segments ; leur fil d'Ariane le dit, le menu marquait Distribution & Commercialisation.
  const refining = /^\/aval\/(?:raffinage|produits)(?:-en)?$/.test(trim(route));
  const mark = href => {
    const h = path(href);
    if (refining && /^\/(?:petrochimie\/?|petrochimie-en|aval\/?|aval-en)$/.test(h)) return /^\/(?:petrochimie\/?|petrochimie-en)$/.test(h) ? ' aria-current="page"' : '';
    // Pages anglaises d'un segment (/amont/eor-en) : l'entrée du segment s'appelle /amont-en, sans préfixe commun.
    const english = EN_SEGMENTS[h];
    if (english && /-en$/.test(trim(route)) && route.startsWith(english)) return ' aria-current="page"';
    return trim(h) === trim(route) || (h.endsWith('/') && route.startsWith(h)) ? ' aria-current="page"' : '';
  };
  // 23 novembre 2026 (décision du DG) : une entrée « Services aux tiers » sous les cinq segments (clé « extra »), pleine largeur.
  const extra = panel.extra ? `<a class="et-sub-extra" href="${esc(panel.extra[2])}"${mark(panel.extra[2])}><b>${esc(panel.extra[0])}</b><span>${esc(panel.extra[1])}</span></a>` : '';
  const extras = panel.extras ? `<div class="et-sub-extras">${panel.extras.map(([title, sub, href]) => `<a class="et-sub-extra" href="${attr(href)}"${mark(href)}><b>${esc(title)}</b><span>${esc(sub)}</span></a>`).join('')}</div>` : '';
  const items = links => links.map(([title, sub, href]) => `<li><a class="et-sub-link" href="${attr(href)}"${mark(href)}><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`).join('');
  // La vue d'ensemble est marquée page courante quand elle mène ailleurs que l'entrée du menu (ex. /savoirs sous « Carnets & Documents »).
  const overview = `<a class="et-sub-all" href="${attr(panel.overview[1])}"${path(panel.overview[1]) === panel.for ? '' : mark(panel.overview[1])}>${esc(panel.overview[0])} →</a>`;
  const column = (label, links) => `<div class="et-mega-column"><span class="et-mega-label">${esc(label)}</span><ul>${items(links)}</ul></div>`;
  const spotlight = panel.spotlight && `<a class="et-mega-spotlight" href="${attr(panel.spotlight[2])}"${mark(panel.spotlight[2])}><b>${esc(panel.spotlight[0])} →</b><span>${esc(panel.spotlight[1])}</span></a>`;
  const body = panel.columns
    ? `<div class="et-megamenu-grid">${column(panel.columns[0], panel.links.slice(0, panel.split))}${column(panel.columns[1], panel.links.slice(panel.split))}${spotlight}</div>`
    : `<ul>${items(panel.links)}</ul>${extra}${extras}`;
  return `<button type="button" class="et-sub-tog" aria-expanded="false" aria-controls="${subId(panel)}" aria-label="${attr(panel.label)}" hidden></button>`
    + `<div class="et-sub${panel.columns ? ' et-megamenu' : ''}" id="${subId(panel)}" hidden>${body}${overview}</div>`;
};
const withSub = (item, entry, panel, route) => !panel || path(entry[1]) !== panel.for ? item
  : item.replace('<div class="nav-item pn-item">', `<div class="nav-item pn-item et-has-sub${panel.columns ? ' et-has-mega' : ''}" data-et-sub>`).replace(/<\/div>$/, subPanel(panel, route) + '</div>');
const anchors = html => html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) || [];

// Barre d'outils (ordinateur) : langues et recherche seulement, puis le bouton. Copie du tiroir mobile : langues et bouton.
function trimUtility(nav, cfg, lang, route) {
  const button = cfg.button;
  const brief = cfg.brief ? `<a href="${attr(cfg.brief[1])}" class="et-brief" data-et-short="essentiel"${path(cfg.brief[1]) === route ? ' aria-current="page"' : ''}>${esc(cfg.brief[0])}</a>` : '';
  // 14 décembre 2026 (audit des menus) : « Espace clients » n'existait que dans le tiroir mobile ; il rejoint la barre d'outils.
  const client = cfg.client ? `<a href="${attr(cfg.client[1])}" class="et-client-desktop">${esc(cfg.client[0])}</a>` : '';
  return nav
    .replace('<div class="nx-util">', '<div class="et-utility-bar">')
    .replace(/<div class="nx-util-in">([\s\S]*?)(<\/div><\/div>)/, (all, body, close) => {
      const links = anchors(body);
      const languages = links.filter(a => /class="nx-(?:lang|langx)"/.test(a));
      // 20 décembre 2026 (revue de design, accord du DG) : la bande d'outils de l'ordinateur passe à trois liens — Investisseurs,
      // Presse, Espace clients — avant les langues et le bouton. Fournisseurs reste au pied de page et dans le tiroir mobile,
      // « 90 secondes » sous « Le Groupe » (EnerTchad en bref), la recherche sur la loupe de la barre principale.
      // « Espace clients » rejoint le groupe : trois liens au même style.
      const audience = audienceLinks(lang, route, 'desktop').replace(/<a href="\/achats(?:-en)?"[^>]*>[\s\S]*?<\/a>/, '').replace(/<\/div>$/, client + '</div>');
      return '<div class="et-utility-inner">' + audience + languages.join('')
        + `<a href="${attr(button[1])}" class="nx-invest">${esc(button[0])}</a>` + close;
    })
    .replace(/(<div class="nx-util-m">)([\s\S]*?)(<\/div>)/, (all, open, body, close) => {
      const keep = anchors(body).filter(a => />(?:English|Français|العربية)<\/a>/.test(a));
      const unique = new Map(keep.map(a => [a.match(/href="([^"]+)"/)?.[1], a]));
      return open + brief + [...unique.values()].join('') + `<a href="${esc(button[1])}" class="cta">${esc(button[0])}</a>` + close;
    })
    .replace(/(<span class="brand-tx et-tag"><small>)[^<]*(<\/small>)/, `$1${esc(cfg.slogan)}$2`);
}

const BAR_ICON = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  list: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
};
const barLink = (href, label, icon) => `<a href="${esc(href)}" aria-label="${esc(label)}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${BAR_ICON[icon]}</svg><span class="et-mobile-label-long" aria-hidden="true">${esc(label)}</span></a>`;
const centreBar = (cfg, lang) => barLink(cfg.home, lang === 'en' ? 'Center' : 'Centre', 'home') + barLink(cfg.links[1][1], cfg.links[1][0], 'list') + barLink(cfg.button[1], cfg.button[0], 'back');

export function withMainNav(html) {
  if (html.includes('id="et-main-nav"')) return html;
  const navOpen = html.search(/<nav\b[^>]*\bid="nav"[^>]*\bclass="nav nx pn"|<nav\b[^>]*\bclass="nav nx pn"[^>]*\bid="nav"/);
  if (navOpen < 0) return html;
  const lang = (html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1] || 'fr').slice(0, 2);
  if (!H[lang]) return html;
  const navClose = html.indexOf('</nav>', navOpen);
  const first = html.indexOf('<div class="nav-item pn-item">', navOpen);
  if (first < 0 || first > navClose) return html;
  const end = itemsEnd(html, first, navClose);
  const canonical = html.match(/<link rel="canonical" href="https:\/\/enertchad.com([^"]*)"/)?.[1];
  const route = canonical === undefined ? '' : (canonical || '/');
  const centre = null; // One global navigation, including resource pages.
  const cfg = centre ? centre.cfg : H[lang];
  const projectPage = /^\/petrochimie\/rig-rig(?:-en)?$/.test(route); // 17 déc. 2026 : page déplacée de /aval/ vers /petrochimie/
  const own = cfg.links.some(l => path(l[1]) === route) || path(cfg.button[1]) === route || (cfg.brief && path(cfg.brief[1]) === route) || POLES.test(route); // les pages de pôle marquent déjà « Activités »
  const inPanel = projectPage ? (lang === 'en' ? '/projets-en' : '/projets') : (own ? '' : panelsForRoute(lang, route));
  const section = inPanel || (own ? '' : sectionOf(lang, route));
  const panels = cfg.panels || (cfg.panel ? [cfg.panel] : []);
  const clientShortcut = lang === 'en' ? ['/boutique/en/clients', 'Customer space'] : ['/boutique/clients', 'Espace clients'];
  const mobileClient = `<a class="et-mobile-client" href="${clientShortcut[0]}">${clientShortcut[1]}</a>`;
  const out = html.slice(0, first) + HSTYLE + homeFix(html.slice(0, first)) + (panels.length ? SUBSTYLE : '') + audienceLinks(lang, route, 'mobile') + cfg.links.map((l, index) => withSub(direct(l, route, section), l, panels.find(p => p.for === path(l[1])), route) + (index === 1 && !centre ? mobileClient : '')).join('') + html.slice(end);
  const close = out.indexOf('</nav>', navOpen);
  // 17 novembre 2026 : sur la page Contact, le bouton « Contact » est marque page courante (ordinateur et tiroir mobile).
  const onButton = path(cfg.button[1]) === route;
  const mark = nav => !onButton ? nav : nav.replace(`<a href="${esc(cfg.button[1])}" class="nx-invest">`, `<a href="${esc(cfg.button[1])}" class="nx-invest" aria-current="page">`).replace(`<a href="${esc(cfg.button[1])}" class="cta">`, `<a href="${esc(cfg.button[1])}" class="cta" aria-current="page">`);
  // Dans le Centre, le logo mène à l'accueil du Centre ; le bouton ramène au site principal.
  // 20 novembre 2026 (revue des en-têtes) : le nom accessible et l'infobulle du logo disent où il mène (« Accueil » était faux ici).
  const brand = nav => !centre ? nav.replace(/(<a\b[^>]*class="brand"[^>]*aria-label=")([^"]*)(")/,
    (_, open, label, close) => open + label + ' — ' + attr(cfg.slogan) + close) : nav.replace(/<a href="[^"]*" class="brand" aria-label="[^"]*" title="[^"]*">/, `<a href="${esc(cfg.home)}" class="brand" aria-label="EnerTchad — ${esc(cfg.slogan)}" title="${esc(cfg.slogan)}">`);
  // 20 novembre 2026 (revue des en-têtes) : sur une page du Centre, la barre mobile du bas porte les raccourcis du Centre — son
  // accueil, les Publications, le retour au site principal — au lieu d'Accueil, Activités et Contact du site principal.
  // 24 novembre 2026 (décision du DG, « Le Groupe ») : sur le site principal, le raccourci du milieu de la barre mobile reprend le
  // libellé de la deuxième entrée de l'en-tête (« Le Groupe » / « The Group ») ; les pages sources gardent leur ancien libellé.
  const groupBar = html2 => html2.replace(/(<nav\b[^>]*\bid="nezBar"[^>]*>)([\s\S]*?)(<\/nav>)/, (_, open, body, end) => {
    const [label, href] = cfg.links[1];
    // le raccourci du milieu : deuxième lien de la barre (les pages sources portent encore « Activités » vers /nos-activites)
    let n = 0;
    return open + body.replace(/<a href="[^"]*" aria-label="[^"]*">([\s\S]*?<span class="et-mobile-label-long" aria-hidden="true">)[^<]*(<\/span><\/a>)/g, (all, mid, tail) => ++n === 2 ? `<a href="${esc(href)}" aria-label="${esc(label)}">${mid}${esc(label)}${tail}` : all) + end;
  });
  const withBar = html2 => !centre ? groupBar(html2) : html2.replace(/(<nav\b[^>]*\bid="nezBar"[^>]*>)[\s\S]*?(<\/nav>)/, (_, open, end) => open + centreBar(cfg, lang) + end);
  // 21 novembre 2026 (revue des en-têtes) : le Centre se distingue du site principal — un filet doré en haut de l'en-tête, et son
  // nom sous le logo là où la légende disparaît (768 px et moins). Deux éléments neufs, décoratifs (le logo porte déjà le nom
  // accessible), stylés par des classes neuves dans premium-chrome.css : aucune règle du gabarit n'est disputée.
  const signs = nav => !centre ? nav : nav
    .replace(/(<a href="[^"]*" class="brand"[^>]*>[\s\S]*?)(<\/a>)/, `$1<span class="et-centre-name" aria-hidden="true">${esc(cfg.slogan)}</span>$2`)
    .replace(/^(<nav\b[^>]*>)/, '$1<span class="et-centre-line" aria-hidden="true"></span>');
  return withBar(out.slice(0, navOpen) + signs(brand(mark(trimUtility(out.slice(navOpen, close), cfg, lang, route)))).replace('<nav', `<nav data-et-header="minimal"${centre ? ' data-et-space="centre"' : ''}`) + out.slice(close));
}
