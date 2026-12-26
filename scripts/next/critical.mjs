// Lot 37 (sous-lot 3 du chantier LCP mobile) : CSS critique en ligne pour le gabarit de pôle.
// Pour les pages listées dans scripts/critical/pole.json, chaque feuille bloquante du <head> est
// remplacée, à sa place (la cascade est inchangée), par :
//   <style data-et-crit>règles de cette feuille utiles au-dessus du pli</style>
//   <link rel="stylesheet" media="not all" data-et-defer href="…">
// puis un script en fin de <body> leur rend leur media (empreinte posée
// par la politique CSP de page, calculée ensuite par hardenHtml), avec un <noscript> de repli.
// Garde-fous : la page doit porter exactement les feuilles attendues, dans l'ordre, et chaque
// feuille publiée doit avoir l'empreinte (?v=) relevée lors de l'extraction ; sinon la page
// reste inchangée (feuilles bloquantes, comme avant). Extraction : scripts/critical/extract.py.
// Mesure au prototype (/amont/, profil mobile Slow 4G, CPU ×4) : FCP 3,2 → 1,0 s, CLS 0,01.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { minifyCss } from './harden.mjs';

// Contact a longtemps gardé ses feuilles bloquantes : le chrome différé déplaçait le titre et le bouton après la première
// peinture. Remis en service le 13 décembre 2026 après réextraction : 16 chargements bridés (téléphone et bureau, FR et EN)
// suivis image par image, le titre, l'introduction et le bouton d'en-tête gardent leur position ; décalage 0,000 sur 12 chargements.
export const CRITICAL_FILES = ['scripts/critical/pole.json', 'scripts/critical/journal-a.json', 'scripts/critical/journal-b.json', 'scripts/critical/aval-reseau.json', 'scripts/critical/boutique.json', 'scripts/critical/aval-hub.json', 'scripts/critical/home-fr.json', 'scripts/critical/home-en.json', 'scripts/critical/amont-hub.json', 'scripts/critical/atlas.json', 'scripts/critical/ar-pole.json', 'scripts/critical/ar-home.json', 'scripts/critical/hub-b.json', 'scripts/critical/hub-enerconseils.json', 'scripts/critical/hub-petrochimie.json', 'scripts/critical/hub-intermediaire.json', 'scripts/critical/hub-tchaditude.json', 'scripts/critical/boutique-clients.json', 'scripts/critical/petrochimie-produits.json', 'scripts/critical/services-ep.json', 'scripts/critical/projets.json', 'scripts/critical/gouvernance.json', 'scripts/critical/cibles-2030.json', 'scripts/critical/carnets.json', 'scripts/critical/nos-activites.json', 'scripts/critical/intermediaire-sites.json', 'scripts/critical/tchaditech-outils.json', 'scripts/critical/glossaire.json', 'scripts/critical/ar-investisseurs.json', 'scripts/critical/editorial-b.json', 'scripts/critical/editorial-b-en.json', 'scripts/critical/ar-editorial.json', 'scripts/critical/contact.json'];
// Lot 38 : les feuilles différées sont téléchargées en priorité la plus basse (media="not all")
// et ne s'appliquent qu'une fois l'image du héros chargée PUIS peinte (deux images d'animation :
// le recalcul de style des feuilles complètes, ~200 ms à CPU ×4, ne retarde plus la peinture du
// LCP), ou au plus tard à « load ». Pas de minuterie : sur réseau lent, une bascule à 2,5 s
// tombait avant l'image et retardait sa peinture (mesuré).
// Lot 39 : image de héros par gabarit (champ « hero » du fichier ; absent = bascule immédiate).
// Lot 69 : « hero »: "load" = bascule à l'événement load seulement (Carnets : l'image du bandeau est un
// fond CSS ; sans attente, les feuilles différées lui prenaient la bande passante, LCP 2,6 → 3,8 s mesuré).
// Lot 254 : une fois les feuilles différées toutes chargées et appliquées, la racine reçoit
// data-et-css (voir FOOT_GUARD). Repli : 5 s après « load », le marqueur est posé quoi qu'il arrive.
// 1er décembre 2026 (revue mobile) : les feuilles différées s'appliquent toutes ensemble, une fois toutes téléchargées
// (elles le sont en arrière-plan dès le début ; « w » = bascule demandée, en attente). Appliquées une à une dans l'ordre
// d'arrivée, des états intermédiaires de la cascade produisaient par moments un décalage compté plein écran (CLS 1,0 sur
// l'accueil : 1 chargement sur 12 dès que l'image du héros arrive vite). À « load », bascule forcée (« f ») quoi qu'il arrive.
// 13 décembre 2026 (QA-07) : quand la page porte une image d'en-tête, le téléchargement des feuilles différées ne démarre
// qu'à l'arrivée de cette image (« delay » : les liens portent data-h au lieu de href). Mesure en ligne, Slow 4G, CPU ×4,
// chargements alternés : l'image de 37 Ko mettait 1,2 s à arriver parce qu'elle partageait le débit avec ces feuilles ;
// plus grand élément, médiane : Tchad 2,28 → 1,94 s, Récit 2,27 → 1,99 s, Projets 2,34 → 1,51 s, Logistique 2,33 → 1,93 s.
// Contrepartie mesurée : les feuilles complètes s'appliquent environ 0,3 s plus tard (2,55 → 2,83 s sur Tchad).
// Sans image d'en-tête, rien ne change (essai sur Stratégie : aucun gain, 0,3 s de retard). Replis : démarrage forcé
// 3 s après l'exécution du chargeur et à « load » ; à « load », la bascule n'est forcée qu'après 4 s si des feuilles manquent.
export const loader = (hero, delay = false) => '(function(){var l=document.querySelectorAll("link[data-et-defer]"),d=0,r=0,w=0,f=0;' + (delay ? 'function st(){for(var i=0;i<l.length;i++){var h=l[i].getAttribute("data-h");if(h){l[i].removeAttribute("data-h");l[i].href=h}}}' : '') + 'function late(){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,0)})})}function done(){if(r)return;r=1;requestAnimationFrame(function(){requestAnimationFrame(function(){document.documentElement.setAttribute("data-et-css","")})})}function chk(){if(!d){if(w)go();return}for(var i=0;i<l.length;i++){if(!l[i].sheet&&!l[i].etErr)return}done()}for(var j=0;j<l.length;j++){l[j].addEventListener("load",chk);l[j].addEventListener("error",function(){this.etErr=1;chk()})}function go(){if(d)return;if(!f)for(var k=0;k<l.length;k++){if(!l[k].sheet&&!l[k].etErr){w=1;return}}d=1;for(var i=0;i<l.length;i++){l[i].media=l[i].getAttribute("data-media")||"all"}chk()}' +
  (delay
    ? 'var m=document.querySelector(' + JSON.stringify(hero) + ');function hl(){st();late()}if(m&&!m.complete){m.addEventListener("load",hl);m.addEventListener("error",hl);setTimeout(st,3000)}else{st();go()}' +
      'addEventListener("load",function(){st();go();setTimeout(function(){f=1;go()},4000);setTimeout(done,9000)})})()'
    : (hero === 'load' ? '' : hero ? 'var m=document.querySelector(' + JSON.stringify(hero) + ');if(m&&!m.complete){m.addEventListener("load",late);m.addEventListener("error",late)}else go();' : 'go();') +
      'addEventListener("load",function(){f=1;go();setTimeout(done,5000)})})()');
export const LOADER = loader('.pp-hero-img');
// Lot 41 : avant l'arrivée des feuilles différées, les icônes sociales du pied de page (SVG sans
// taille propre) s'affichaient à 348 px puis retombaient à 16-18 px : décalage compté dans le CLS
// (0,35 mesuré en ligne, 2 chargements sur 10). Règle de spécificité nulle : les règles des
// feuilles complètes l'emportent, le rendu final est inchangé.
// Lot 254 : le bouton « Mouvement » (#lum-ctl, fixe) reçoit sa position de trois feuilles différées
// (bundle_core_a1, nav_a, premium-chrome) qui arrivent dans un ordre variable : sur mobile il
// passait de bottom 96 px / right 16 px à 72 px / 68 px après la première peinture, décalage compté
// dans le CLS (0,085 mesuré en ligne, 5 à 9 chargements sur 40 à 390 px). Il reste invisible
// jusqu'au marqueur data-et-css posé par le chargeur ; une apparition n'est pas un décalage.
export const FOOT_GUARD = ':where(.foot-social svg){width:18px;height:18px}html:not([data-et-css]) #lum-ctl{visibility:hidden}';

let sets = null;
function load() {
  if (sets) return sets;
  sets = [];
  for (const file of CRITICAL_FILES) {
    try { sets.push(JSON.parse(readFileSync(`${process.cwd()}/${file}`, 'utf8'))); } catch { /* absent : rien à injecter */ }
  }
  return sets;
}

const nameOf = href => href.split('?')[0].split('/').pop();

// Accueils Signature FR/EN : l’image LCP est découverte en tête, sans
// concurrence anticipée des CSS lourdes (deux essais Lighthouse rejetés).
// La petite feuille propre à Signature est intégrée EXACTEMENT à la position de
// son lien d'origine : un aller-retour bloquant évité, aucune règle supprimée.
export function optimizeBlockingHomeCss(html, page, versions) {
  if (!['index.html', 'index-en.html'].includes(page) || !html.includes('data-et-signature="2027"')) return html;
  const end = html.indexOf('</head>');
  if (end < 0) return html;
  const head = html.slice(0, end);
  const hero = head.match(/<link\b[^>]*id="et-bg-hero-preload"[^>]*>/);
  const viewport = head.match(/<meta\b[^>]*name="viewport"[^>]*>/);
  const charset = head.match(/<meta\s+charset="utf-8"[^>]*>/i);
  const htmlTag = head.match(/<html\b[^>]*>/i);
  const headTag = head.match(/<head\b[^>]*>/i);
  const styles = [...head.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)];
  if (!hero || !viewport || !charset || !htmlTag || !headTag || viewport.index > hero.index ||
      styles.length !== 9 || hero.index > styles[0].index || head.includes('as="style"') ||
      head.includes('data-et-home-css-inline') ||
      styles.some(([tag]) => /\b(?:disabled|data-et-defer|data-h|crossorigin|integrity)(?:[=\s>])/.test(tag) || (/\bmedia="/.test(tag) && !/\bmedia="all"/.test(tag)))) return html;
  const hrefs = styles.map(([tag]) => tag.match(/\bhref="([^"]+)"/)?.[1]);
  if (hrefs.length !== new Set(hrefs).size || !hrefs.every(href => {
    const m = href?.match(/^\/assets\/chrome\/([A-Za-z0-9_.-]+\.css)\?v=([a-f0-9]{12})$/);
    return m && versions[m[1]] === m[2];
  })) return html;
  const signature = 'home-signature-2027.css';
  if (nameOf(hrefs.at(-1)) !== signature || !styles.at(-1)[0].includes('id="et-home-signature"')) return html;
  const css = minifyCss(readFileSync(`assets/chrome/${signature}`, 'utf8'));
  const hash = createHash('sha256').update(css).digest('hex').slice(0,12);
  // URL relative, @import, @charset ou contenu de balise : aucune intégration.
  if (hash !== versions[signature] || /url\s*\(|@(?:import|charset|namespace)\b|<\/?style\b/i.test(css)) return html;
  const at = htmlTag.index + htmlTag[0].length;
  const beforeHead = head.slice(at, headTag.index);
  if (beforeHead.replace(/<style\b[^>]*data-et-(?:verre|allege)[^>]*>[\s\S]*?<\/style>/g, '').trim()) return html;
  let rest = head.slice(at);
  for (const tag of [headTag[0], charset[0], viewport[0], hero[0]]) rest = rest.replace(tag, '');
  rest = rest.replace(styles.at(-1)[0], '<style id="et-home-signature" data-et-home-css-inline="' + hash + '">' + css + '</style>');
  return head.slice(0, at) + headTag[0] + charset[0] + viewport[0] + hero[0] + rest + html.slice(end);
}

// Signature 2027 : différer uniquement les trois grandes feuilles de socle,
// après l’image de héros. Navigation, mouvement et thème restent sur le chemin
// bloquant ; les règles extraites sont insérées à leur position de cascade exacte,
// les feuilles complètes et le repli noscript restent intacts. Les huit liens
// versionnés sont vérifiés par inlineCritical avant toute transformation.
const HOME_DEFER = ['bundle_head_b2.css', 'bundle_core_a1.css', 'premium-chrome.css'];
export function selectiveHomeCss(html, page, versions, set) {
  const home = optimizeBlockingHomeCss(html, page, versions);
  if (home === html || !home.includes('data-et-home-css-inline=') ||
      JSON.stringify(set.defer) !== JSON.stringify(HOME_DEFER) ||
      !set.defer.every(n => set.sheets[n]?.css && versions[n] === set.sheets[n].v)) return home;
  const end = home.indexOf('</head>');
  const links = [...home.slice(0, end).matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]
    .filter(m => HOME_DEFER.includes(nameOf(m[1])));
  if (links.length !== HOME_DEFER.length ||
      links.map(m => nameOf(m[1])).join(',') !== HOME_DEFER.join(',')) return home;
  let out = home;
  for (let i = links.length - 1; i >= 0; i--) {
    const [tag, href] = links[i], name = nameOf(href);
    const css = set.sheets[name].css;
    const repl = '<style data-et-crit="' + name + '">' + (i === 0 ? FOOT_GUARD : '') + css + '</style>'
      + tag.replace('href=', 'media="not all" data-et-defer data-h=');
    out = out.slice(0, links[i].index) + repl + out.slice(links[i].index + tag.length);
  }
  const at = out.lastIndexOf('</body>');
  const tail = '<noscript>' + links.map(m => m[0]).join('') + '</noscript>'
    + '<script id="et-defer-css">' + loader('.et-hero-bg', true) + '</script>';
  return out.slice(0, at) + tail + out.slice(at);
}

// html : page exportée (URL déjà versionnées) ; page : chemin relatif (ex. « stim/eau.html ») ;
// versions : table des empreintes (.generated/fingerprints.json).
export function inlineCritical(html, page, versions) {
  if (html.includes('data-et-defer')) return html;
  const set = load().find(s => s.pages.includes(page));
  if (!set) return html;
  const end = html.indexOf('</head>');
  const close = html.lastIndexOf('</body>');
  if (end < 0 || close < end) return html;
  // 13 décembre 2026 : la feuille de la barre du bas posée par lib/mobile-bar.js (1,5 Ko) reste bloquante et hors jeu :
  // elle ne change pas la liste des feuilles qu'un jeu critique compare.
  // Signature 2027 : feuille spécifique à la Home, petite et bloquante ; conserve les jeux critiques existants.
  const links = [...html.slice(0, end).matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)].filter(m => !m[0].includes('id="nezbar-autonome"') && !m[0].includes('id="et-home-signature"'));
  const hrefs = links.map(m => (m[0].match(/\bhref="([^"]+)"/) || [])[1] || '');
  if (hrefs.map(nameOf).join(',') !== set.order.join(',')) return html;
  if (!hrefs.every(h => h.startsWith('/assets/chrome/'))) return html;
  for (const name of set.order) if (!set.sheets[name] || versions[name] !== set.sheets[name].v) return html;
  // Revue 360 Phase 1 : la double cascade mobile des accueils FR/EN a donné 80–83/100
  // sur trois traces (TBT 522–668 ms). Variante explicite : les huit feuilles sont
  // demandées/appliquées une seule fois, dans l'ordre, sans chargeur différé.
  // Le test de recette vérifie exactement ces liens et leurs empreintes.
  if (set.delivery === 'blocking') return optimizeBlockingHomeCss(html, page, versions);
  if (set.delivery === 'selective') return selectiveHomeCss(html, page, versions, set);
  const hero = set.hero === undefined ? '.pp-hero-img' : set.hero;
  // Démarrage différé des feuilles : seulement si l'image d'en-tête attendue est bien dans la page.
  const delay = typeof hero === 'string' && /^\.[\w-]+$/.test(hero) && new RegExp(`<img\\b[^>]*\\bclass="(?:[^"]*\\s)?${hero.slice(1)}(?:\\s[^"]*)?"`).test(html);
  let out = html;
  for (let i = links.length - 1; i >= 0; i--) {
    const tag = links[i][0], at = links[i].index;
    const media = (tag.match(/\bmedia="([^"]+)"/) || [])[1];
    const css = set.sheets[nameOf(hrefs[i])].css;
    const first = i === 0;
    const repl = (css || first ? `<style data-et-crit>${first ? FOOT_GUARD : ''}${css}</style>` : '') +
      `<link rel="stylesheet" media="not all" data-et-defer${media ? ` data-media="${media}"` : ''} ${delay ? 'data-h' : 'href'}="${hrefs[i]}">`;
    out = out.slice(0, at) + repl + out.slice(at + tag.length);
  }
  const at = out.lastIndexOf('</body>');
  const tail = `<noscript>${links.map(m => m[0]).join('')}</noscript><script id="et-defer-css">${loader(hero, delay)}</script>`;
  return out.slice(0, at) + tail + out.slice(at);
}

// Lot 66 : bandeau de consentement affiché plus tôt. audience-consent.js était chargé en deux
// sauts (nav_a.js, différé et de basse priorité, l'injecte à son exécution) : pour un nouveau
// visiteur, le bandeau, plus grand que le texte du héros sur mobile, devenait l'élément LCP
// (Tchaditude 6,3 s, Espace clients 4,6 s, mesures en ligne). Le script est désormais aussi
// déclaré en différé dans le <head> des pages qui chargent nav_a.js ; l'injection de nav_a.js
// reste (repli) et ne fait rien grâce au garde « if(window.etAudienceConsent)return ».
// Comportement inchangé : consentement préalable, aucune requête Google avant « Accepter ».
// Lot 89 : « async » au lieu de « defer ». En différé, le script arrivait à 2,5 s mais le bandeau n'était
// peint qu'à 4,3–4,4 s (Slow 4G, CPU ×4) : la file des scripts différés et DOMContentLoaded occupaient
// le fil principal. En asynchrone, le script s'exécute dès son arrivée (bandeau peint à 1,1–3,1 s mesuré).
// Il est autonome (feuille en ligne, garde window.etAudienceConsent partagée avec l'injection de nav_a.js).
export const CONSENT_TAG = '<script async src="/assets/chrome/audience-consent.js"></script>';
export function earlyConsent(html) {
  const end = html.indexOf('</head>');
  if (end < 0 || !html.includes('/assets/chrome/nav_a.js')) return html;
  if (/<script\b[^>]*\/assets\/chrome\/audience-consent\.js/.test(html.slice(0, end))) return html;
  return html.slice(0, end) + CONSENT_TAG + html.slice(end);
}

// Lot 90, étape 1 (choix du DG, 1er novembre 2026) : un seul verre sur le chrome. La feuille
// assets/chrome/verre-2026.css (source unique, commentée) est mise en ligne EN TÊTE du <head> de chaque
// page qui porte une des surfaces concernées : sa couche @layer et-verre est ainsi déclarée la première,
// et ses déclarations !important l'emportent sur les couches et-glass (premium-chrome.css) et verre
// (pole-premium.css) comme sur les règles hors couche — ordre des couches, pas spécificité (CSS Cascading 5,
// § 6.4). En ligne plutôt que liée : 1,2 Ko, aucune requête, appliquée dès la première peinture, avant les
// feuilles différées des jeux critiques. Idempotent. Mesure : 140 styles calculés conformes sur 6 pages,
// 2 thèmes, 2 largeurs (verre_check.py).
const VERRE_CSS = readFileSync(new URL('../../assets/chrome/verre-2026.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
const FOOTER_CONTROL_CONTRAST = '@layer et-verre{'
  + 'html footer.pft.pft-acc .pft-acc-btn{background:#101D30!important;color:#F1F3F6!important;border-radius:4px!important}'
  + 'html.et-plight footer.pft.pft-acc .pft-acc-btn{background:#ffffff!important;color:#18273A!important}'
  + 'html footer.pft.pft-acc .pft-acc-btn span{color:inherit!important;-webkit-text-fill-color:currentColor!important}}';
// 24 décembre 2026 (revue du design, lot 2) : la couche et-liens (couleur des liens, lib/logo-colors.js) est déclarée
// avant et-verre, en tête de cette feuille : première couche de la page, ses !important passent devant ceux du verre.
// La déclaration que lib/logo-colors.js pose avant la première feuille devient alors inutile et est retirée.
export const LIENS_ORDRE = '<style data-et-liens-ordre>@layer et-liens;</style>';
// 25 décembre 2026 : les transitions entre pages (fondu de 0,3 s, bundle_core_a1.css) exigent que les deux pages s'y
// inscrivent dès leur premier affichage. Hors accueil, bundle_core_a1.css est différée : l'inscription manquait et
// Chrome annulait la transition (erreur « ViewTransition opt-in disabled » depuis Chrome 158). Elle est posée ici, dans le
// style du verre (en tête de page), avec la même exception pour les mouvements réduits.
const VIEW_TRANSITION = '@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}';
export const VERRE_TAG = '<style data-et-verre>@layer et-liens;' + VERRE_CSS + FOOTER_CONTROL_CONTRAST + VIEW_TRANSITION + '</style>';
const VERRE_RX = /<nav\b[^>]*\bid="nav"|<header class="arh|<nav\b[^>]*\bet-space-header\b|id="nezBar"|<nav\b[^>]*\bpp-sub\b/;
// Lot 102 (choix du DG, 2 novembre 2026) : la feuille assets/chrome/allege-2026.css (chrome allégé : fusion de la
// barre utilitaire à partir de 1 241 px (1 536 px avant le lot 127), sous-navigation non collante) suit la
// feuille de verre, en ligne elle aussi : sa couche et-allege est déclarée la deuxième.
const ALLEGE_CSS = readFileSync(new URL('../../assets/chrome/allege-2026.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
export const ALLEGE_TAG = '<style data-et-allege>' + ALLEGE_CSS + '</style>';
// 25 décembre 2026 (pages hors gabarit) : les pages sans chrome commun (accusé de réception arabe, maquettes Rig-Rig)
// n'ont pas le style du verre ; elles reçoivent la seule inscription aux transitions, sinon la transition vers elles
// est annulée. Une page sans <head> (fichier de vérification Google) n'est pas touchée.
const VT_TAG = '<style data-et-vt>' + VIEW_TRANSITION + '</style>';
export function glassChrome(html) {
  if (html.includes('data-et-verre') || html.includes('data-et-vt')) return html;
  if (!VERRE_RX.test(html)) {
    const h = /<head\b[^>]*>/i.exec(html);
    return h ? html.slice(0, h.index + h[0].length) + VT_TAG + html.slice(h.index + h[0].length) : html;
  }
  // Une page (Configurateur) n'écrit pas <head> : la feuille suit alors la balise <html> (en-tête implicite).
  html = html.replace(LIENS_ORDRE, '');
  const m = /<head>|<html\b[^>]*>/.exec(html);
  if (!m) return html;
  const at = m.index + m[0].length;
  return html.slice(0, at) + VERRE_TAG + ALLEGE_TAG + html.slice(at);
}


// Lot 99, suite (choix du DG, 2 novembre 2026) : l'espace presse a sa page (/presse, /presse-en, /ar-presse,
// scripts/gen_presse_pages.py). Les pieds de page de 243 sources pointent encore vers l'ancre /communiques#presse ;
// ils sont réécrits à l'export (une règle au lieu de 243 sources, comme le menu par lib/main-nav.js et les
// capacités du menu par navCapabilities). L'ancre reste valable sur la page des communiqués. Idempotent.
// Lot 103 (2 novembre 2026) : l'icône fléchée du bouton « Haut de page » (#toTop) est le seul vecteur exposé sans
// nom ni aria-hidden sur 237 sources (le bouton porte déjà son aria-label ; le premier <svg class="ttr"> est
// masqué). qa/strategic-premium-contract.spec.js le signalait sur /essentiel. Masqué à l'export, une règle
// plutôt que 237 sources. Idempotent.
export const decorativeIcons = html => html.replace(/(<button\b[^>]*\bid="toTop"[^>]*>\s*<svg class="ttr"[^>]*>[\s\S]*?<\/svg>\s*)<svg (?![^>]*aria-hidden)/g, '$1<svg aria-hidden="true" focusable="false" ');

export const pressRoom = html => html.replace(/href="\/communiques#presse"/g, 'href="/presse"').replace(/href="\/communiques-en#presse"/g, 'href="/presse-en"');

// Lot 100 (choix du DG, 2 novembre 2026) : « Dernière publication » sous le héros de l'accueil FR et EN.
// Revue ExxonMobil, écart « accueil sans fil d'actualité en tête » : la pièce datée la plus récente arrivait en
// 8e position, à 4 000 px. Une bande fine, calculée à l'export depuis les sources déjà datées au jour — les
// communiqués (liste de communiques(-en).html) et les carnets (datePublished des journal-*.html) ; les documents
// n'ont qu'un mois de date et ne concourent pas. Aucun chiffre ni texte nouveau : date, type, titre, lien.
// Idempotent ; contrôle : scripts/test_home_latest.py.
import { readdirSync } from 'node:fs';
const SRC_ROOT = new URL('../../', import.meta.url);
const MONTHS = { fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
                 en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const dateText = (iso, lang) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[lang][m - 1]} ${y}`; };
function latestOf(lang) {
  const en = lang === 'en';
  const items = [];
  try {
    const list = readFileSync(new URL(`communiques${en ? '-en' : ''}.html`, SRC_ROOT), 'utf8');
    for (const li of list.match(/<li id="cp-\d+">[\s\S]*?<\/li>/g) || []) {
      const date = (li.match(/<time datetime="([^"]+)"/) || [])[1], ref = (li.match(/<span>(CP-\d{4}-\d{3})<\/span>/) || [])[1];
      const title = ((li.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
      if (date && ref && title) items.push({ date, title, href: `/communique/${ref.toLowerCase()}${en ? '-en' : ''}`, type: en ? 'Press release' : 'Communiqué' });
    }
    for (const f of readdirSync(SRC_ROOT)) {
      if (!/^journal-.*\.html$/.test(f) || f.endsWith('-en.html') !== en) continue;
      const t = readFileSync(new URL(f, SRC_ROOT), 'utf8');
      const date = (t.match(/"datePublished":"(\d{4}-\d{2}-\d{2})"/) || [])[1], title = (t.match(/"headline":"([^"]+)"/) || [])[1];
      if (date && title) items.push({ date, title, href: '/' + f.slice(0, -5), type: en ? 'Notebook' : 'Carnet' });
    }
  } catch { return null; }
  // 1er décembre 2026 : deux pièces le même jour (CP-2026-018 et 019) : la plus récente (adresse la plus haute) passe devant, comme dans le test.
  items.sort((a, b) => b.date.localeCompare(a.date) || b.href.localeCompare(a.href));
  return items[0] || null;
}
const LATEST = { fr: latestOf('fr'), en: latestOf('en') };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LATEST_CSS = '<style data-et-latest>.hm-latest{background:var(--et-paper,#ffffff);color:var(--et-ink-900,#0A1A2F);border-bottom:1px solid rgba(16,26,44,.14);padding:10px 24px;font-size:.92rem;line-height:1.5}html:not(.et-plight) .hm-latest{background:var(--et-night-2,#0F1B2C);color:var(--et-snow,#F1F3F6);border-bottom-color:rgba(255,255,255,.14)}.hm-latest .hm-latest-row{margin:0;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline}.hm-latest strong{font-size:.75rem;letter-spacing:.12em;text-transform:uppercase}.hm-latest .hm-latest-row>*{display:inline-block;max-width:100%}.hm-latest a{color:inherit;text-decoration:underline;text-underline-offset:.2em}.hm-latest .hm-latest-all{margin-left:auto;text-decoration:none}.hm-latest .hm-latest-sep{opacity:.5}.hm-latest .et-inner{max-width:1280px;margin-inline:auto}</style>';
// Six blocs (décision du DG, 12 novembre 2026) : l'accueil ne garde que vision, activités, impact, leadership, investisseurs et
// contact ; la bande « Dernière publication » passe sous le héros du Centre de connaissances (/savoirs, FR et EN), où mènent le
// menu et le pied de page. Même calcul, mêmes sources, même gabarit ; contrôle : scripts/test_home_latest.py.
const LATEST_PAGES = { 'savoirs.html': 'fr', 'savoirs-en.html': 'en' };
export function latestPublication(html, page = '') {
  const lang = LATEST_PAGES[page] || null;
  const it = lang && LATEST[lang];
  if (!it || html.includes('hm-latest')) return html;
  const hero = html.indexOf('<header class="pp-hero');
  const end = hero < 0 ? -1 : html.indexOf('</header>', hero);
  if (end < 0) return html;
  const at = end + '</header>'.length;
  const en = lang === 'en';
  const band = `<aside class="hm-latest" aria-label="${en ? 'Latest publication' : 'Dernière publication'}"><div class="et-inner"><div class="hm-latest-row"><strong>${en ? 'Latest publication' : 'Dernière publication'}</strong>` +
    `<span class="hm-latest-sep" aria-hidden="true">·</span><time datetime="${it.date}">${dateText(it.date, lang)}</time><span class="hm-latest-sep" aria-hidden="true">·</span><span>${it.type}</span>` +
    `<span class="hm-latest-sep" aria-hidden="true">·</span><a href="${it.href}">${esc(it.title)}</a><a class="hm-latest-all" href="${en ? '/publications-en' : '/publications'}">${en ? 'All publications' : 'Toutes les publications'} <span aria-hidden="true">→</span></a></div></div></aside>` + LATEST_CSS;
  return html.slice(0, at) + band + html.slice(at);
}

// Lot 69 (option A retenue par le DG) : trois scripts chargés sans « defer » vers la fin du <body>
// de 197 pages bloquaient la lecture de la page jusqu'à leur arrivée, et donc tous les scripts
// différés (dont le bandeau de consentement). Ils passent en « defer », dans le même ordre, comme
// sur les 81 pages qui les chargent déjà ainsi. Leurs globales sont gardées par « || » (verrou de
// défilement identique à celui de c_ac04328f0f47.js) ; aucun script en ligne ne les lit ensuite.
export const DEFER_SCRIPTS = ['u_cd226c00eb4b.js', 'u2_881fcf8bc439.js', 'u2_e8be195d19be.js'];
const DEFER_RX = new RegExp('<script src="(/assets/chrome/(?:' + DEFER_SCRIPTS.map(n => n.replace(/\./g, '\\.')).join('|') + ')[^"]*)"></script>', 'g');
export const deferScripts = html => html.replace(DEFER_RX, '<script defer src="$1"></script>');

// Lot 73 (choix du DG) : le menu « Activités & Ingénierie » présente les quatre capacités intégrées, pas deux.
// Les entrées Durabilité · GreenTech et Capital humain · Tchaditude sont insérées à l'export autour de
// Technologies · EnerTech, dans les 217 pages FR/EN qui portent ce menu (une seule règle au lieu de
// 217 sources). Page courante marquée aria-current comme les autres entrées. Idempotent.
const NAV_CAPS = {
  fr: { tech: '/technologies/', green: ['/transition-energetique/', 'Durabilité', 'Eau, torchage, HSE-Q', 'transition-energetique/index.html'],
        human: ['/academie/', 'Capital humain', 'Académie EnerTchad : formation, relève', 'academie/index.html'] },
  en: { tech: '/technologies-en', green: ['/transition-energetique-en', 'Sustainability', 'Water, flaring, HSE-Q', 'transition-energetique-en.html'],
        human: ['/academie-en', 'Human capital', 'EnerTchad Academy: training, next generation', 'academie-en.html'] },
};
export function navCapabilities(html, page = '') {
  for (const lang of ['fr', 'en']) {
    const c = NAV_CAPS[lang];
    const rx = new RegExp('(<div class="nx-col pn-links">(?:(?!</div>).)*?)(<a href="' + c.tech.replace(/\//g, '\\/') + '"(?: aria-current="page")?><strong>Technologies</strong><em>[^<]*</em></a>)', 's');
    const m = html.match(rx);
    if (!m || m[1].includes('href="' + c.green[0] + '"')) continue;
    const link = ([href, label, sub, src]) => `<a href="${href}"${page === src ? ' aria-current="page"' : ''}><strong>${label}</strong><em>${sub}</em></a>`;
    html = html.replace(rx, (all, before, tech) => before + link(c.green) + tech + link(c.human));
  }
  return html;
}
