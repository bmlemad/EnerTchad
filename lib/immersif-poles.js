// Lot 113 (10 novembre 2026, choix du DG) : direction immersive, phase B — pages d'entrée des huit pôles, FR et EN.
// Sur ces 16 pages seulement (adresse canonique), au build :
//   - la section #conviction devient une scène : photo de fond propre au pôle (déjà publiée sur le site, chargée au
//     défilement, marquée décorative), manifeste posé dans une carte en verre, texte clair ;
//   - dans #statut-reel, les libellés « Fait », « En cours », « Priorité », « Visé » deviennent des pastilles d'état.
// Les styles sont écrits en ligne (bloc #et-immersif-poles), repris d'assets/chrome/immersif-2026.css entre les repères
// poles:start / poles:end : une feuille liée de plus changerait l'empreinte de ces pages et désactiverait leur CSS critique
// (même choix que lib/main-nav.js). Textes inchangés. Idempotent.
import { readFileSync } from 'node:fs';

const SHEET = readFileSync(`${process.cwd()}/assets/chrome/immersif-2026.css`, 'utf8');
const CUT = SHEET.match(/\/\* poles:start[^*]*\*\/([\s\S]*?)\/\* poles:end \*\//);
const CSS = CUT ? CUT[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '').trim() : '';
// Règles propres aux pôles : le thème clair du gabarit force une encre sombre sur les titres et paragraphes ; dans la carte
// en verre, le texte reste clair. Même couche et-verre que le verre lui-même (première couche déclarée de la page).
const POLES = '.im-scene .im-glass.pp-sig{padding:clamp(20px,3vw,36px)}'
  + '@layer et-verre{main.ppl .im-scene :is(.im-glass,.et-ed .pp-sig) :is(h2,h3,p,b,span){color:#F1F3F6!important;-webkit-text-fill-color:currentColor!important}'
  + 'main.ppl .im-scene :is(.im-glass .pp-k,.et-ed .pp-k .pp-kt){color:#E0BD70!important}'
  // Le gabarit impose « height:auto!important » à toutes les images : sans cette ligne, la photo ne couvre que le haut de la scène sur mobile.
  + 'main.ppl :is(.im-scene,.im-scene>:where(picture[data-et-bg-portrait]))>.im-bg{height:100%!important}'
  // 1er décembre 2026 (audit Tchaditude) : le surtitre de la scène est un span dans le h2 ; sans lui, les règles du h2
  // (36,8 px en capitales) l'emportaient sur le style de surtitre du site, même avec !important, depuis cette couche.
  + 'main.ppl #conviction #pp-conv>.pp-kt{display:block;font:600 12px/1.4 var(--pp-sans,"Inter",InterRepli,system-ui,sans-serif)!important;letter-spacing:.2em!important;text-transform:uppercase!important;margin:0 0 18px!important;color:#E0BD70!important;-webkit-text-fill-color:currentColor!important}'
  + 'html.et-plight main.ppl #conviction:not(.im-scene) #pp-conv>.pp-kt{color:var(--pp-gold-ink,#7A5A12)!important}}';
const STYLE = `<style id="et-immersif-poles">${CSS}${POLES}</style>`;
// 23 novembre 2026 (refonte des segments, décision du DG : langage du nouvel accueil) : bande éditoriale encre pour la scène
// des cinq segments — illustration à droite sous un voile, surtitre en chasse fixe, manifeste en serif, plus de carte en verre.
// Écrite seulement sur ces 8 pages, sans !important (budget css-debt) : couleurs par les variables lues par la couche et-glass,
// surtitre et intertitre dans un span en bloc, que les règles imposées au h2 et au h3 n'atteignent pas.
const ED = '#conviction.et-ed{position:relative;isolation:isolate;--et-glass-solid:#0A1220;--et-glass-ink:#F1F3F6}:is(#conviction.et-ed,#conviction.et-ed>:where(picture[data-et-bg-portrait]))>.im-bg{object-position:80% 50%;opacity:1}#conviction.et-ed::before{content:none}#conviction.et-ed::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(90deg,rgba(7,17,31,.9) 0%,rgba(7,17,31,.8) 50%,rgba(7,17,31,.74) 100%)}#conviction.et-ed>.pp-wrap{position:relative;z-index:1}#conviction.et-ed .pp-sig{max-width:46rem}#conviction.et-ed .pp-kt{display:block;margin:0 0 18px}#conviction.et-ed .pp-big{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:clamp(2.2rem,4.4vw,3.6rem);line-height:1.06;margin:0 0 22px}#conviction.et-ed .pp-cap{margin-top:28px;padding-top:22px;border-top:1px solid rgba(241,243,246,.24)}#conviction.et-ed .pp-ht{display:block;font:400 1.6rem/1.2 "Instrument Serif",Georgia,serif;margin:0 0 10px}#conviction.et-ed figure{display:none}';

// Adresse canonique → photo de fond (assets/img/p/<nom>-800.webp et -1400.webp), différente de celle du héros de la page.
const PHOTO = {
  '/amont/': 'pompe-petrole', '/pole-amont-en': 'pompe-petrole',
  '/intermediaire/': 'camion-route', '/pole-intermediaire-en': 'camion-route',
  '/aval/': 'aval-reseau', '/pole-aval-en': 'aval-reseau',
  '/petrochimie/': 'complexe-industriel', '/pole-enerchimie-en': 'complexe-industriel',
  '/transition-energetique/': 'dunes-sahara', '/energy-transition-en': 'dunes-sahara',
  '/technologies/': 'lac-tchad-espace', '/technologies-en': 'lac-tchad-espace',
  '/academie/': 'chantier-ferraillage', '/academie-en': 'chantier-ferraillage',
  '/enerconseils/': 'flamme-gaz', '/engineering-services-en': 'flamme-gaz'
};
const SEGMENTS = new Set(['/amont/', '/pole-amont-en', '/intermediaire/', '/pole-intermediaire-en', '/petrochimie/', '/pole-enerchimie-en', '/aval/', '/pole-aval-en']);
const STATUS = {
  Fait: 'fait', Done: 'fait', 'En cours': 'cours', 'In progress': 'cours',
  'Priorité': 'confirmer', Priority: 'confirmer', 'Visé': 'vise', Targeted: 'vise'
};

export function withImmersifPoles(html) {
  if (!CSS || html.includes('id="et-immersif-poles"') || !html.includes('class="ppl"')) return html;
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  const photo = PHOTO[route];
  if (!photo) return html;
  const open = '<section id="conviction" aria-labelledby="pp-conv">';
  const at = html.indexOf(open);
  if (at < 0) return html;
  const close = html.indexOf('</section>', at);
  const section = html.slice(at + open.length, close);
  const sig = '<div class="pp-sig">';
  if (!section.includes(sig)) return html; // certaines pages posent une ancre entre la section et son conteneur : on cherche le bloc, pas la suite exacte
  const bg = `<img class="im-bg" aria-hidden="true" alt="" src="/assets/img/p/${photo}-1400.webp" srcset="/assets/img/p/${photo}-800.webp 800w, /assets/img/p/${photo}-1400.webp 1400w" sizes="100vw" width="1400" height="934" loading="lazy" decoding="async">`;
  // 23 novembre 2026 (refonte des segments, décision du DG : dessins au trait) : sur les cinq segments, la scène quitte la
  // carte en verre pour une bande éditoriale encre, comme la bande Impact de l'accueil (pole-premium.css, .et-ed).
  const ed = SEGMENTS.has(route) ? ' et-ed' : '';
  let out = html.slice(0, at) + `<section id="conviction" class="im-scene${ed}" aria-labelledby="pp-conv">` + bg
    + (ed ? section.replace(/(<h2 id="pp-conv" class="pp-k">)([\s\S]*?)(<\/h2>)/, '$1<span class="pp-kt">$2</span>$3')
      .replace(/(<div class="pp-cap"><h3>)([\s\S]*?)(<\/h3>)/, '$1<span class="pp-ht">$2</span>$3')
      // 2 décembre 2026 (QA images, demande du DG) : depuis les images réalistes (30 novembre), le dessin posé à côté de la carte
      // devenait une seconde photo sur la photo de fond ; la scène garde une seule image, la figure est retirée (texte inchangé).
      : section.replace(/<figure>\s*(?:<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>)\s*<\/figure>/g, '').replace(sig, '<div class="pp-sig im-glass">').replace(/(<h2 id="pp-conv" class="pp-k">)([\s\S]*?)(<\/h2>)/, '$1<span class="pp-kt">$2</span>$3'))
    + html.slice(close);
  const start = out.indexOf('id="statut-reel"');
  if (start >= 0) {
    const end = out.indexOf('</section>', start);
    const block = out.slice(start, end).replace(/<li><b>([^<]+)<\/b> — /g, (m, label) =>
      STATUS[label] ? `<li><span class="im-status im-status-${STATUS[label]}">${label}</span> ` : m);
    out = out.slice(0, start) + block + out.slice(end);
  }
  return out.replace('</head>', (ed ? STYLE.replace('</style>', ED + '</style>') : STYLE) + '</head>');
}
