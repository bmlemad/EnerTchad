// 15 décembre 2026 (décision du DG) : « regrouper les thèmes et sujets dans les segments dédiés pour éviter la
// dispersion ». Chaque carnet et page thématique est rattaché à un seul segment :
// - la page d'entrée du segment liste tous ses sujets (section #sujets-segment) ;
// - chaque page rattachée rappelle son segment et ses voisins, avec un lien vers la liste complète.
// Les adresses ne changent pas. Le carnet Doba–Kribi n'est rattaché à rien : l'oléoduc ne figure que dans l'Atlas.
// Styles : bloc « .seg-topics » de assets/chrome/bundle_core_a1.css.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SEGMENTS = {
  amont: { fr: ['Exploration & Production', '/amont/'], en: ['Exploration & Production', '/pole-amont-en'] },
  intermediaire: { fr: ['Transport & Logistique', '/intermediaire/'], en: ['Transport & Logistics', '/pole-intermediaire-en'] },
  petrochimie: { fr: ['Raffinage & Pétrochimie', '/petrochimie/'], en: ['Refining & Petrochemicals', '/pole-enerchimie-en'] },
  aval: { fr: ['Distribution & Commercialisation', '/aval/'], en: ['Distribution & Marketing', '/pole-aval-en'] },
  is: { fr: ['Ingénierie & Services', '/ingenierie-services'], en: ['Engineering & Services', '/engineering-services-en'] },
  academie: { fr: ['Académie EnerTchad', '/academie/'], en: ['EnerTchad Academy', '/academie-en'] },
  technologies: { fr: ['Technologies', '/technologies/'], en: ['Technology', '/technologies-en'] },
  durabilite: { fr: ['Durabilité', '/transition-energetique/'], en: ['Sustainability', '/energy-transition-en'] },
};

// Sujet → segment. Carnets : clé sans préfixe « journal- » ; pages thématiques : adresse française.
const TOPICS = {
  amont: ['criblage-eor', 'eor-baril-additionnel', 'enigme-densite-brut', 'forage-directionnel', 'inspection-basee-risque',
    'integrite-faire-durer', 'interview-wellpads', 'mecanique-fluides', 'methane-ogmp', 'production-anticipee'],
  intermediaire: ['brut-par-camion', 'corridor-douala-ndjamena', 'interview-comptage', 'stockage-strategique', 'transfert-garde'],
  petrochimie: ['/petrochimie/rig-rig', 'mini-raffinerie-modulaire', 'bitume-routes', 'chimie-eor-locale', 'gaz-sedigui', 'prix-uree'],
  aval: ['prix-litre', 'mobile-stations', 'marques-clients', 'gpl-bois-energie'],
  is: ['etudier-avant-de-construire', 'atlas-secteur', 'gouvernance-projet-energetique', 'hse-exigences-bailleurs', '/services-tiers', '/achats'],
  academie: ['former-avant-extraire'],
  technologies: ['champ-numerique', 'robotique-terrain', 'interview-controle', '/innovation'],
  durabilite: ['eau-de-production', 'gaz-torche', 'hybride-gaz-solaire', 'rente-partagee'],
};

const norm = route => (route.length > 1 ? route.replace(/\/$/, '') : route);
// Lu au chargement plutôt qu'importé : les tests Node chargent cette chaîne sans le chargeur JSON de Next,
// parfois avant la construction ; sans manifeste, la transformation ne fait rien.
let pages = [];
try { pages = JSON.parse(readFileSync(resolve(process.cwd(), '.generated/site.json'), 'utf8')).pages || []; } catch { pages = []; }
const sources = new Map(pages.map(page => [norm(page.route), page.source]));
const titleOf = route => {
  const source = sources.get(norm(route));
  if (!source) return null;
  let html;
  try { html = readFileSync(resolve(process.cwd(), source), 'utf8'); } catch { return null; }
  const raw = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || html.match(/<title>([^<]*)<\/title>/i)?.[1] || '';
  return raw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\s+[—|]\s+(Carnets|EnerTchad|Journal).*$/, '').replace(/\.$/, '').trim() || null;
};

// route de page → { seg, lang } ; segment → liste ordonnée [{ fr, en }]
const BY_ROUTE = new Map();
const LISTS = {};
for (const [seg, keys] of Object.entries(TOPICS)) {
  LISTS[seg] = [];
  for (const key of keys) {
    const fr = key.startsWith('/') ? key : `/journal-${key}`;
    const en = `${fr}-en`;
    const item = { fr, en };
    LISTS[seg].push(item);
    BY_ROUTE.set(fr, { seg, lang: 'fr', self: item });
    if (sources.has(en)) BY_ROUTE.set(en, { seg, lang: 'en', self: item });
  }
}
const HUBS = new Map();
for (const [seg, def] of Object.entries(SEGMENTS)) {
  HUBS.set(norm(def.fr[1]), { seg, lang: 'fr' });
  HUBS.set(norm(def.en[1]), { seg, lang: 'en' });
}
HUBS.set('/enerconseils', { seg: 'is', lang: 'fr' }); // canonique avant la réécriture en /ingenierie-services (engineering-route.js)

const esc = s => s.replace(/&(?!(?:[a-z]+|#\d+);)/g, '&amp;').replace(/</g, '&lt;');
const TXT = {
  fr: { hubK: 'Segment', hubH: 'Tous les sujets du segment', pageK: 'Dans le même segment', all: 'Tous les sujets du segment', label: 'Sujets du segment' },
  en: { hubK: 'Segment', hubH: 'Every topic in this segment', pageK: 'In the same segment', all: 'Every topic in this segment', label: 'Segment topics' },
};

const links = (items, lang, current) => items
  .map(item => {
    const href = lang === 'en' && sources.has(item.en) ? item.en : item.fr;
    const title = titleOf(href);
    if (!title) return '';
    const cur = norm(href) === current ? ' aria-current="page"' : '';
    return `<li><a href="${href}"${cur}>${esc(title)}</a></li>`;
  })
  .join('');

export function withSegmentTopics(html) {
  if (html.includes('data-seg-topics')) return html;
  const route = norm(html.match(/<link[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '');
  if (!route) return html;
  const hub = HUBS.get(route);
  const page = BY_ROUTE.get(route);
  if (!hub && !page) return html;
  let block;
  if (hub) {
    const t = TXT[hub.lang];
    const [name] = SEGMENTS[hub.seg][hub.lang];
    const list = links(LISTS[hub.seg], hub.lang, route);
    if (!list) return html;
    block = `<section class="seg-topics" id="sujets-segment" data-seg-topics aria-labelledby="sujets-segment-h"><div class="seg-topics-in"><p class="seg-topics-k">◆ ${t.hubK} · ${esc(name)}</p><h2 id="sujets-segment-h">${t.hubH}</h2><ul>${list}</ul></div></section>`;
  } else {
    const t = TXT[page.lang];
    const [name, hubHref] = SEGMENTS[page.seg][page.lang];
    const siblings = LISTS[page.seg].filter(item => item !== page.self);
    const list = links(siblings, page.lang, route);
    block = `<nav class="seg-topics" data-seg-topics aria-label="${t.label}"><div class="seg-topics-in"><p class="seg-topics-k">◆ ${t.pageK} · <a href="${hubHref}">${esc(name)}</a></p>${list ? `<ul>${list}</ul>` : ''}<p class="seg-topics-all"><a href="${hubHref}#sujets-segment">${t.all} →</a></p></div></nav>`;
  }
  const at = html.search(/<\/main>/i) >= 0 ? html.search(/<\/main>/i) : html.search(/<footer\b/i);
  if (at < 0) return html;
  return html.slice(0, at) + block + html.slice(at);
}
