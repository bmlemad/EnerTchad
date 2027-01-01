// 30 novembre 2026 (décision du DG : « utilise uniquement les images réalistes »).
// Au build, sur la page finale : chaque dessin au trait ou schéma à icônes (assets/img/p/, et les quelques fichiers au trait
// posés à la racine d'assets/img) est remplacé par une des treize illustrations de synthèse réalistes des collections du
// 17 et du 25 novembre 2026. Le héros de chaque page reçoit la photo choisie pour sa rubrique ; les bandeaux et les figures
// reçoivent la photo du même sujet, ou une autre si elle doublerait le héros. Mention « illustration de synthèse générée
// par IA » sous chaque héros remplacé. Les planches au trait des carnets sont retirées (choix du DG) ; leur texte ne change pas. Les fonds texturés au trait
// sont neutralisés dans fond647.css.
// La page Crédits ne présente plus les dessins. Sources HTML inchangées. Idempotent : une seconde passe ne trouve plus aucun dessin.

import { existsSync, readdirSync } from 'node:fs';
const C1 = '/assets/img/collection-20261117/';
const C2 = '/assets/img/collection-20261125/';
// Recadrages portrait 720 × 927 présents dans les collections (nom sans suffixe).
const PORTRAIT = new Set([C1, C2].flatMap(dir => {
  const disk = new URL('..' + dir, import.meta.url);
  return existsSync(disk) ? readdirSync(disk).filter(f => /-m720\.avif$/.test(f)
    && existsSync(new URL('..' + dir + f.replace('.avif', '.webp'), import.meta.url))).map(f => dir + f.replace('-m720.avif', '')) : [];
}));
export const PHOTOS = {
  upstream: [C1, 'Forage sur une plaine sahélienne', 'Drilling on a Sahelian plain', '68% 55%'],
  transport: [C1, 'Terminal de stockage et camion-citerne', 'Storage terminal and tanker truck', '62% 55%'],
  refining: [C1, 'Unité modulaire de raffinage', 'Modular refining unit', '60% 45%'],
  petrochemicals: [C1, 'Module de transformation pétrochimique', 'Petrochemical processing module', '58% 50%'],
  engineering: [C1, 'Maquette industrielle et plans d’ingénierie', 'Industrial scale model and engineering drawings', '62% 50%'],
  transition: [C1, 'Production solaire et stockage électrique', 'Solar generation and electrical storage', '66% 55%'],
  clients: [C1, 'Livraison de carburant à un site industriel', 'Fuel delivery to an industrial customer', '45% 55%'],
  'communautes-eau': [C2, 'Installation solaire d’alimentation en eau', 'Solar-powered water supply installation', '58% 50%'],
  'formation-talents': [C2, 'Formation autour d’un banc industriel', 'Training at an industrial bench', '60% 45%'],
  'inspection-hse': [C2, 'Inspection de sécurité sur un site industriel', 'Safety inspection at an industrial site', '66% 0%'],
  'projet-modulaire': [C2, 'Installation industrielle modulaire au Sahel', 'Modular industrial installation in the Sahel', '66% 50%'],
  'station-service': [C2, 'Station-service dans un paysage sahélien', 'Service station in a Sahelian landscape', '52% 55%'],
  'supervision-numerique': [C2, 'Supervision numérique d’installations', 'Digital monitoring of installations', '46% 45%']
};
// Arabic equivalents for the same existing visual subjects (not new claims).
const AR_ALTS = {
  upstream: 'جهاز حفر في سهل بمنطقة الساحل الإفريقي',
  transport: 'محطة تخزين وشاحنة صهريج',
  refining: 'وحدة تكرير معيارية',
  petrochemicals: 'وحدة معالجة بتروكيميائية',
  engineering: 'مجسّم صناعي ومخططات هندسية',
  transition: 'إنتاج الطاقة الشمسية وتخزين الكهرباء',
  clients: 'تسليم الوقود إلى موقع صناعي',
  'communautes-eau': 'منشأة لتوفير المياه تعمل بالطاقة الشمسية',
  'formation-talents': 'تدريب على منصة معدات صناعية',
  'inspection-hse': 'تفتيش السلامة في موقع صناعي',
  'projet-modulaire': 'منشأة صناعية معيارية في منطقة الساحل الإفريقي',
  'station-service': 'محطة وقود في منطقة الساحل الإفريقي',
  'supervision-numerique': 'المراقبة الرقمية للمنشآت'
};
// Dessin au trait → photo du même sujet.
const BY_NAME = {
  'chantier-ferraillage': 'upstream', 'pompe-petrole': 'upstream', 'drone-terrain': 'upstream',
  pipeline: 'transport', 'camion-route': 'transport', 'piste-desert': 'transport', reservoirs: 'transport',
  'raffinerie-jour': 'refining', 'complexe-industriel': 'refining',
  'unite-petrochimie': 'petrochemicals', 'flamme-gaz': 'projet-modulaire',
  'aval-produits': 'station-service', 'aval-distribution': 'station-service', 'aval-commercialisation': 'station-service',
  'aval-reseau': 'station-service', 'station-nuit': 'station-service',
  'code-numerique': 'supervision-numerique', datacenter: 'supervision-numerique',
  'lac-tchad-espace': 'communautes-eau', 'village-sahel': 'communautes-eau', 'acacia-couchant': 'communautes-eau',
  'dunes-sahara': 'transition', 'dunes-couchant': 'transition', 'solaire-champ': 'transition',
  'casques-chantier': 'inspection-hse'
};
// Photo de remplacement quand le bandeau doublerait le héros de la page.
const ALT = {
  upstream: 'inspection-hse', transport: 'clients', refining: 'projet-modulaire', petrochemicals: 'projet-modulaire',
  'station-service': 'refining', 'supervision-numerique': 'engineering', 'communautes-eau': 'transition',
  transition: 'communautes-eau', 'formation-talents': 'inspection-hse', clients: 'transport',
  'inspection-hse': 'upstream', 'projet-modulaire': 'refining', engineering: 'supervision-numerique'
};
// Héros choisi par rubrique (répartition validée par le DG le 30 novembre 2026). Adresse canonique FR et EN.
const HERO = {};
const set = (photo, ...routes) => routes.forEach(r => { HERO[r] = photo; });
set('projet-modulaire', '/projets', '/projets-en', '/cibles-2030', '/cibles-2030-en');
set('communautes-eau', '/recit', '/recit-en', '/communautes', '/communautes-en', '/tchad', '/tchad-en');
set('refining', '/aval/', '/aval-en', '/ar-aval', '/petrochimie/raffinage', '/petrochimie/raffinage-en',
  '/communiques', '/communiques-en', '/groupe', '/groupe-en', '/brochure', '/brochure-en', '/ar-poles',
  '/plan-du-site', '/plan-du-site-en', '/investisseurs', '/investisseurs-en', '/ar-investisseurs');
set('station-service', '/aval/reseau', '/aval/reseau-en', '/aval/produits', '/aval/produits-en', '/aval/distribution', '/aval/distribution-en',
  '/aval/commercialisation', '/aval/commercialisation-en', '/boutique/', '/boutique/en/');
set('formation-talents', '/academie/', '/academie-en', '/carrieres', '/carrieres-en');
set('supervision-numerique', '/innovation', '/innovation-en', '/ar-cookies', '/technologies/', '/technologies-en',
  '/technologies/outils', '/technologies/outils-en');
set('upstream', '/nos-activites', '/nos-activites-en');
set('clients', '/contact', '/contact-en', '/societe', '/societe-en', '/ar-societe', '/ar-leadership', '/ar-contact', '/achats', '/achats-en');
set('inspection-hse', '/gouvernance', '/gouvernance-en');
set('transition', '/engagements', '/engagements-en', '/durabilite', '/durabilite-en');
// 1er décembre 2026 (analyse des images, accord du DG « les deux ») : la photo de raffinerie ouvrait 39 pages. Répartition
// par sujet de pages institutionnelles et de six carnets ; FIRST vaut pour le héros comme pour le premier bandeau.
// Stratégie, Services aux tiers et Conformité portent leur photo dans leur source HTML : elles y sont changées directement.
const FIRST = {};
const first = (photo, ...routes) => routes.forEach(r => { FIRST[r] = photo; FIRST[r + '-en'] = photo; });
first('engineering', '/investisseurs', '/plan-du-site', '/journal-mecanique-fluides', '/journal-etudier-avant-de-construire', '/journal-hse-exigences-bailleurs', '/journal-gouvernance-projet-energetique', '/journal-methane-ogmp');
FIRST['/ar-investisseurs'] = 'engineering';
first('projet-modulaire', '/journal-premiere-du-genre');
first('inspection-hse', '/journal-gouvernance-avant-actifs', '/journal-integrite-faire-durer', '/journal-inspection-basee-risque');
first('transport', '/journal-stockage-strategique', '/journal-corridor-douala-ndjamena');
first('supervision-numerique', '/journal-interview-controle');
function heroFor(route) {
  if (FIRST[route]) return FIRST[route];
  if (HERO[route]) return HERO[route];
  if (/^\/amont\//.test(route) || route === '/amont-en' || route === '/ar-amont') return 'upstream';
  if (/^\/intermediaire\//.test(route) || route === '/intermediaire-en' || route === '/ar-intermediaire') return 'transport';
  if (/^\/petrochimie\//.test(route) || route === '/petrochimie-en') return 'petrochemicals';
  return null;
}
// Pages où la photo du héros reprend déjà l'illustration éditoriale du 25 novembre : cette dernière n'est pas répétée.
export const HERO_REPLACES_EDITORIAL = new Set(['/aval/reseau', '/aval/reseau-en', '/technologies/', '/technologies-en', '/carrieres', '/carrieres-en', '/communautes', '/communautes-en']);

const LINE = /\/assets\/img\/(?:p\/)?([a-z-]+?)(?:-(1400|1900|1200|1000|800|700|m720|fig))?\.(webp|avif)/g;
const isLine = name => Object.hasOwn(BY_NAME, name);
function url(photo, size, ext) {
  const dir = PHOTOS[photo][0];
  if (size === 'm720') return `${dir}${photo}-m720.${ext}`;
  if (size === '800' || size === '700' || size === 'fig') return `${dir}${photo}-800.webp`;
  return `${dir}${photo}-1400.webp`;
}
const MOBILE = '(max-width:440px) and (orientation:portrait)';
const credit = (en, ar) => ar
  ? 'صورة توضيحية مولّدة بالذكاء الاصطناعي · لا تمثّل أي منشأة فعلية لإينيرتشاد.'
  : en
  ? 'AI-generated conceptual illustration · No actual EnerTchad facility depicted.'
  : 'Illustration de synthèse générée par IA · Aucune installation réelle d’EnerTchad représentée.';
const anchor = photo => PHOTOS[photo][0] === C1 ? 'collection-20261117' : 'collection-20261125';
const altText = (photo, en, ar) => ar
  ? `صورة توضيحية مولّدة بالذكاء الاصطناعي · ${AR_ALTS[photo]}`
  : `${en ? 'Conceptual illustration' : 'Illustration de synthèse'} : ${PHOTOS[photo][en ? 2 : 1]}`;
const creditLink = (photo, en, ar) =>
  `<a href="/credits-photos${en ? '-en' : ''}#${anchor(photo)}"${ar ? ' hreflang="fr"' : ''}>${credit(en, ar)}${ar ? ' (بالفرنسية)' : ''}</a>`;
function heroPicture(photo, en, ar) {
  const d = PHOTOS[photo][0];
  return `<picture data-et-realiste="${photo}"><source type="image/avif" media="${MOBILE}" srcset="${d}${photo}-m720.avif" width="720" height="927"><source media="${MOBILE}" srcset="${d}${photo}-m720.webp" width="720" height="927"><img class="pp-hero-img" src="${d}${photo}-1400.webp" srcset="${d}${photo}-800.webp 800w, ${d}${photo}-1400.webp 1400w" sizes="100vw" alt="${altText(photo, en, ar)}" width="1400" height="788" fetchpriority="high" style="object-position:${PHOTOS[photo][3]}"></picture>`;
}
// Une balise <img> ou <source> : adresses, dimensions, texte alternatif, cadrage.
function retag(tag, photo, en, ar) {
  let out = tag.replace(LINE, (m, name, size = '', ext) => isLine(name) ? url(photo, size, ext) : m);
  if (/^<img\b/.test(out)) {
    const m720 = /m720/.test(out) && !/-1400\.webp|-800\.webp/.test(out);
    out = out.replace(/\swidth="\d+"/, m720 ? ' width="720"' : ' width="1400"').replace(/\sheight="\d+"/, m720 ? ' height="927"' : ' height="788"');
    if (!/\salt=""/.test(out)) out = out.replace(/\salt="[^"]*"/, ` alt="${altText(photo, en, ar)}"`);
    if (/\sstyle="/.test(out)) out = out.replace(/\sstyle="([^"]*)"/, (s, v) => ` style="${v.replace(/object-position:[^;]*;?/g, '')};object-position:${PHOTOS[photo][3]}"`);
    else out = out.replace(/^<img\b/, `<img style="object-position:${PHOTOS[photo][3]}"`);
    out = out.replace(/^<img\b/, `<img data-et-realiste="${photo}"`);
  } else {
    out = out.replace(/\swidth="\d+"/, /m720/.test(out) ? ' width="720"' : ' width="1400"').replace(/\sheight="\d+"/, /m720/.test(out) ? ' height="927"' : ' height="788"');
  }
  return out;
}

function credits(html, en) {
  // Les sections « Territoires » et « Métiers et installations » présentaient les dessins au trait, retirés du site.
  html = html.replace(/<section\b[^>]*aria-labelledby="cr-h[12]"[^>]*>[\s\S]*?<\/section>/g, '');
  const pairs = en
    ? [['This site combines line illustrations introduced on 12 November 2026 with a collection of AI-generated conceptual illustrations created on 17 November 2026.',
        'Since 30 November 2026, every image on this site is an AI-generated conceptual illustration, from the collections created on 17 and 25 November 2026. The line illustrations used before have been withdrawn.'],
       ['Line illustrations and conceptual artwork created for EnerTchad', 'Conceptual artwork created for EnerTchad']]
    : [['Ce site associe les illustrations au trait introduites le 12 novembre 2026 à une collection de visuels de synthèse générés par IA le 17 novembre 2026.',
        'Depuis le 30 novembre 2026, toutes les images de ce site sont des visuels de synthèse générés par IA, issus des collections du 17 et du 25 novembre 2026. Les illustrations au trait utilisées auparavant ont été retirées.'],
       ['Illustrations au trait et visuels de synthèse créés pour EnerTchad', 'Visuels de synthèse créés pour EnerTchad']];
  for (const [a, b] of pairs) html = html.replaceAll(a, b);
  return html;
}

function withBaseRealisticImages(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '';
  const en = /<html\b[^>]*\blang="en/.test(html);
  const ar = /<html\b[^>]*\blang="ar/.test(html);
  if (route === '/credits-photos' || route === '/credits-photos-en') return credits(html, en);
  // Planches au trait des carnets (figure.jn-fig) : retirées.
  html = html.replace(/<figure class="jn-fig"[^>]*>[\s\S]*?<\/figure>/g, '');
  // Bandeaux : jamais plus haut qu'un écran (voir premium-chrome.css) et, en portrait, la variante 1400 px.
  html = html.replace(/<img\b[^>]*\bclass="(?:im-bg|et-hero-bg|vi-band-img)\b[^"]*"[^>]*>/g, tag =>
    tag.replace(/\ssizes="[^"]*"/, ' sizes="(orientation:portrait) 300vw, 100vw"'));
  // 1er décembre 2026 (revue mobile) : héros de l'accueil, en portrait, recadrage 720 × 927 (AVIF 36 Ko au lieu de la
  // variante paysage 1 400 px, 103 Ko, agrandie 2,3 fois pour couvrir l'écran ; le recadrage l'est 1,9 fois : plus léger et
  // plus net). <picture class="et-hero-pic"> est neutralisé (display:contents, home-2026.css et CSS critique de l'accueil).
  html = html.replace(/<img\b[^>]*\bclass="et-hero-bg\b[^"]*"[^>]*>/g, (tag, at, all) => {
    if (all.slice(Math.max(0, at - 400), at).includes('<picture class="et-hero-pic"')) return tag;
    const src = tag.match(/\ssrc="(\/assets\/img\/collection-\d+\/[a-z-]+)-(?:800|1400)\.webp"/)?.[1];
    if (!src || !PORTRAIT.has(src)) return tag;
    const m = '(orientation:portrait) and (max-width:900px)';
    return `<picture class="et-hero-pic"><source media="${m}" type="image/avif" srcset="${src}-m720.avif">`
      + `<source media="${m}" type="image/webp" srcset="${src}-m720.webp">${tag}</picture>`;
  });
  // Cartes des segments de l'accueil : en portrait, la variante 1400 px (la 800 px y était agrandie 7 fois).
  html = html.replace(/<img\b[^>]*\bclass="et-seg-img\b[^"]*"[^>]*>/g, tag =>
    /\ssizes="/.test(tag) ? tag.replace(/\ssizes="[^"]*"/, ' sizes="(orientation:portrait) 200vw, 300px"') : tag);
  LINE.lastIndex = 0;
  if (!LINE.test(html)) return html;
  LINE.lastIndex = 0;
  let hero = null;
  const heroRe = /<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?class="pp-hero-img"(?:(?!<\/picture>)[\s\S])*?<\/picture>/;
  const hm = html.match(heroRe);
  if (hm) {
    const name = [...hm[0].matchAll(LINE)].map(m => m[1]).find(isLine);
    if (name) {
      hero = heroFor(route) || BY_NAME[name];
      html = html.replace(heroRe, heroPicture(hero, en, ar));
      html = html.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*\/assets\/img\/p\/[^>]*>/g, '');
      const d = PHOTOS[hero][0];
      const preloads = `<link rel="preload" as="image" type="image/avif" href="${d}${hero}-m720.avif" media="${MOBILE}" fetchpriority="high"><link rel="preload" as="image" href="${d}${hero}-1400.webp" imagesrcset="${d}${hero}-800.webp 800w, ${d}${hero}-1400.webp 1400w" imagesizes="100vw" media="not all and ${MOBILE}" fetchpriority="high">`;
      html = html.replace('</head>', preloads + '</head>');
      const at = html.indexOf('id="top-pole"');
      const end = at >= 0 ? html.indexOf('</header>', at) : -1;
      if (end >= 0 && !html.includes('data-et-image-credit')) {
        const note = `<div class="pp-wrap" data-et-image-credit><p><small>${creditLink(hero, en, ar)}</small></p></div>`;
        html = html.slice(0, end + 9) + note + html.slice(end + 9);
      }
    }
  }
  // Toutes les autres balises <img> et <source> au trait.
  let firstName;
  html = html.replace(/<(?:img|source)\b[^>]*>/g, tag => {
    const names = [...tag.matchAll(LINE)].map(m => m[1]).filter(isLine);
    LINE.lastIndex = 0;
    if (!names.length) return tag;
    let photo = BY_NAME[names[0]];
    // Page sans héros : le premier dessin rencontré (et ses reprises) reçoit la photo choisie pour la page.
    if (!hero && FIRST[route]) { firstName ??= names[0]; if (names[0] === firstName) return retag(tag, FIRST[route], en, ar); }
    if (photo === hero) photo = ALT[photo];
    return retag(tag, photo, en, ar);
  });
  // Restes éventuels (préchargements, données) : même sujet.
  html = html.replace(LINE, (m, name, size = '', ext) => isLine(name) ? url(BY_NAME[name], size, ext) : m);
  // Page sans héros remplacé (carnets, Savoirs) : la mention suit la première section qui porte une photo de fond.
  if (!/data-et-image-credit|credits-photos(?:-en)?#collection-2026/.test(html)) {
    const first = html.match(/<img data-et-realiste="([^"]+)"/);
    if (first) {
      const close = html.indexOf('</section>', first.index);
      if (close >= 0) {
        // Hors gabarit des pôles (carnets), la mention s'aligne sur la colonne de lecture.
        const box = html.includes('class="ppl') ? ' class="pp-wrap"' : ' style="box-sizing:border-box;max-width:680px;margin:14px auto 0;padding:0 20px"';
        const note = `<div${box} data-et-image-credit><p><small>${creditLink(first[1], en, ar)}</small></p></div>`;
        html = html.slice(0, close + 10) + note + html.slice(close + 10);
      }
    }
  }
  return html;
}


// Revue éditoriale du 2 décembre 2026 : même sujet dans les deux langues.
// Les remplacements utilisent uniquement les collections existantes et leurs formats responsives.
const SUBJECTS = {};
const subject = (route, from, to) => {
  SUBJECTS[route] = { ...(SUBJECTS[route] || {}), [from]: to };
  SUBJECTS[route + '-en'] = { ...(SUBJECTS[route + '-en'] || {}), [from]: to };
};
subject('/journal-former-avant-extraire', 'communautes-eau', 'formation-talents');
subject('/journal-eau-de-production', 'communautes-eau', 'petrochemicals');
subject('/journal-atlas-secteur', 'transition', 'supervision-numerique');
subject('/journal-transfert-garde', 'transition', 'transport');
subject('/journal-interview-comptage', 'station-service', 'supervision-numerique');
subject('/journal-bitume-routes', 'station-service', 'transport');
subject('/journal-gpl-bois-energie', 'communautes-eau', 'station-service');
subject('/savoirs', 'projet-modulaire', 'engineering');
subject('/achats', 'refining', 'transport');
subject('/groupe', 'refining', 'engineering');
subject('/communiques', 'refining', 'engineering');
subject('/sources', 'petrochemicals', 'engineering');
subject('/rapports', 'transition', 'engineering');
subject('/engagements', 'transition', 'inspection-hse');
subject('/gouvernance', 'inspection-hse', 'engineering');
subject('/intermediaire/services', 'refining', 'inspection-hse');
subject('/intermediaire/sites', 'communautes-eau', 'engineering');
subject('/stim/services', 'refining', 'inspection-hse');
subject('/stim/parc', 'projet-modulaire', 'engineering');
// L'arabe conserve le même choix institutionnel que les pages française et anglaise.
SUBJECTS['/ar-leadership'] = { clients: 'engineering' };
SUBJECTS['/ar-societe'] = { clients: 'engineering' };
subject('/societe', 'clients', 'engineering');

const BACKDROPS = {};
const backdrop = (photo, ...routes) => routes.forEach(route => {
  BACKDROPS[route] = photo;
  if (!route.endsWith('/') && !route.startsWith('/pole-')) BACKDROPS[route + '-en'] = photo;
});
backdrop('supervision-numerique', '/amont/', '/amont-en');
backdrop('clients', '/aval/', '/aval-en');
backdrop('inspection-hse', '/petrochimie/raffinage');
backdrop({ 'im-bg': 'transport', 'vi-band-img': 'clients' }, '/aval/reseau');
backdrop({ 'im-bg': 'clients', 'vi-band-img': 'transport' }, '/aval/distribution');
backdrop('engineering', '/intermediaire/', '/intermediaire-en');
backdrop({ 'im-bg': 'inspection-hse', 'vi-band-img': 'clients' }, '/intermediaire/logistique');
backdrop({ 'im-bg': 'engineering', 'vi-band-img': 'inspection-hse' }, '/intermediaire/services');
backdrop('projet-modulaire', '/petrochimie/', '/petrochimie-en');
backdrop('communautes-eau', '/transition-energetique/', '/transition-energetique-en');
backdrop('engineering', '/technologies/', '/technologies-en', '/technologies/outils');
backdrop({ 'im-bg': 'formation-talents', 'vi-band-img': 'communautes-eau' }, '/engagements');
backdrop('inspection-hse', '/gouvernance');

function collectionTag(tag, key, en, ar) {
  if (!PHOTOS[key]) throw new Error('Unknown image subject: ' + key);
  let changed = false;
  let out = tag.replace(/\/assets\/img\/collection-\d+\/[a-z-]+(-(?:1400|800|m720|mobile720)\.(?:webp|avif))/g,
    (_, suffix) => { changed = true; return PHOTOS[key][0] + key + suffix; });
  if (!changed) return tag;
  out = out.replace(/data-et-(realiste|collection)="[^"]*"/g, (_, kind) => 'data-et-' + kind + '="' + key + '"');
  if (/^<img\b/.test(out) && !/\salt=""/.test(out)) {
    // Langue portée par l'appelant ; la description suit toujours le visuel effectivement choisi.
    out = out.replace(/\salt="[^"]*"/, ' alt="' + altText(key, en, ar) + '"');
  }
  out = out.replace(/object-position:[^;"']*/g, 'object-position:' + PHOTOS[key][3]);
  return out;
}

// On narrow screens the copy and the photograph occupy separate areas. The
// photo keeps its landscape aspect ratio instead of covering the growing text.
function withBoundedHeroPhotos(html) {
  let preload = '';
  html = html.replace(/<header\b([^>]*)>([\s\S]*?)<\/header>/g, (header, attrs, body) => {
    if (!/class="[^"]*\b(?:pp-hero|et-hero)\b/.test(attrs)) return header;
    const image = body.match(/<img\b[^>]*class="(?:pp-hero-img|et-hero-bg)\b[^>]*>/);
    const match = image?.[0].match(/src="(\/assets\/img\/collection-\d+\/([a-z-]+))-(?:1400|800)\.webp"/);
    if (!match || !PHOTOS[match[2]]) return header;
    const [root, key] = [match[1], match[2]];
    // 12 décembre 2026 : une image d'en-tête différée dans la source (loading="lazy" : accueil, où elle passe sous le premier
    // écran sous 901 px) n'est préchargée en priorité que là où elle ouvre la page.
    const wide = /\bloading="lazy"/.test(image[0]) ? ' media="(min-width:901px)"' : '';
    preload = `<link id="et-bg-hero-preload" rel="preload" as="image" href="${root}-1400.webp" imagesrcset="${root}-800.webp 800w, ${root}-1400.webp 1400w" imagesizes="100vw"${wide} fetchpriority="high">`;
    body = body.replace(/<picture\b([^>]*)>([\s\S]*?)<\/picture>/g, (picture, attributes, contents) => {
      if (!/class="(?:pp-hero-img|et-hero-bg)\b/.test(contents)) return picture;
      contents = contents.replace(/<source\b[^>]*>/g, '').replace(/<img\b[^>]*>/, tag => {
        tag = tag.replace(/\ssizes="[^"]*"/, ' sizes="100vw"');
        if (!/object-position:/.test(tag)) {
          const position = `object-position:${PHOTOS[key][3]}`;
          tag = /\sstyle="/.test(tag) ? tag.replace(/\sstyle="([^"]*)"/, (_, style) => ` style="${style};${position}"`) : tag.replace('<img ', `<img style="${position}" `);
        }
        return tag;
      });
      return `<picture${attributes}>${contents}</picture>`;
    });
    if (!attrs.includes('data-et-bg-layout')) attrs += ' data-et-bg-layout="separate-mobile"';
    return `<header${attrs}>${body}</header>`;
  });
  if (preload) {
    const root = preload.match(/href="([^"]+)-1400.webp"/)[1];
    html = html.replace(/<link\b[^>]*rel="preload"[^>]*>/g, tag => tag.includes('as="image"') && tag.includes(root + '-') ? '' : tag);
    html = html.replace('</head>', preload + '</head>');
  }
  return html;
}

// Keep secondary scene geometry unchanged while choosing the existing portrait
// artwork for narrow portrait screens. Heroes have their own bounded landscape
// area; the home page keeps its separately reviewed scene treatment.
function withPortraitScenePhotos(html) {
  let changed = false;
  html = html.replace(/<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>/g, tag => {
    if (!tag.startsWith('<img') || !/class="(?:im-bg|vi-band-img)\b/.test(tag)) return tag;
    const root = tag.match(/\ssrc="(\/assets\/img\/collection-\d+\/[a-z-]+)-(?:800|1400)\.webp"/)?.[1];
    if (!root || !PORTRAIT.has(root)) return tag;
    changed = true;
    const media = '(max-width:900px) and (orientation:portrait)';
    return `<picture data-et-bg-portrait style="display:contents"><source media="${media}" type="image/avif" srcset="${root}-m720.avif" width="720" height="927"><source media="${media}" type="image/webp" srcset="${root}-m720.webp" width="720" height="927">${tag}</picture>`;
  });
  // A transparent picture wrapper must not invalidate authored scene selectors.
  if (changed) html = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, css => css.replace(/([#.][\w-]+(?:[.#][\w-]+)*)\s*>\s*\.(im-bg|vi-band-img)\b/g, (_, parent, kind) => `:is(${parent},${parent}>:where(picture[data-et-bg-portrait]))>.${kind}`));
  return html;
}

export function withRealisticImages(html) {
  html = withBaseRealisticImages(html);
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '';
  const remaps = SUBJECTS[route] || {};
  html = html.replace(/data-et-realiste="([^"]+)"/g, (tag, key) => remaps[key] ? 'data-et-realiste="' + remaps[key] + '"' : tag);
  const en = /<html\b[^>]*\blang="en/.test(html);
  const ar = /<html\b[^>]*\blang="ar/.test(html);
  html = html.replace(/<(?:img|source|link)\b[^>]*>/g, tag => {
    const key = tag.match(/\/assets\/img\/collection-\d+\/([a-z-]+)-(?:1400|800|m720|mobile720)\.(?:webp|avif)/)?.[1];
    return key && remaps[key] ? collectionTag(tag, remaps[key], en, ar) : tag;
  });
  // Les bandeaux décoratifs peuvent reprendre la photo de la figure : choix d'un autre sujet pertinent.
  const bg = BACKDROPS[route];
  if (bg) html = html.replace(/<img\b[^>]*class="(im-bg|vi-band-img)\b[^"]*"[^>]*>/g,
    (tag, kind) => collectionTag(tag, typeof bg === 'string' ? bg : bg[kind], en, ar));
  // La règle générale du héros utilise une position prioritaire : conserver ici les visages des inspecteurs.
  html = html.replace(/<img\b[^>]*src="[^"]*\/inspection-hse-(?:1400|800)\.webp"[^>]*>/g, tag => {
    const position = 'object-position:66% 0% !important';
    if (/\sstyle="/.test(tag)) return tag.replace(/\sstyle="([^"]*)"/,
      (_, style) => ' style="' + style.replace(/object-position:[^;]*;?/g, '').replace(/;+/g, ';').replace(/^;|;$/g, '') + ';' + position + '"');
    return tag.replace(/^<img\b/, '<img style="' + position + '"');
  });
  // Le lien de crédit du premier visuel doit pointer vers sa collection après remplacement.
  const firstImg = html.match(/<img\b[^>]*src="(\/assets\/img\/collection-\d+\/[a-z-]+)-(?:1400|800)\.webp"[^>]*>/);
  if (firstImg) {
    const match = firstImg[1].match(/collection-(\d+)\/([a-z-]+)$/);
    if (match) html = html.replace(/(<div\b[^>]*data-et-image-credit[^>]*>[\s\S]*?<\/div>)/,
      note => note.replace(/#collection-\d+/g, '#collection-' + match[1]));
  }
  return withPortraitScenePhotos(withBoundedHeroPhotos(html));
}
