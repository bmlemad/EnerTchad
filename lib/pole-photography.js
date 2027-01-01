const directory = '/assets/img/poles-20261211/';
const poles = [
  { key: 'produire', position: '66% 48%', routes: ['/amont/', '/amont-en', '/ar-amont'],
    alt: ['Équipe en équipement de protection près d’un appareil de forage au Sahel', 'Crew in protective equipment beside a drilling rig in the Sahel', 'فريق يرتدي معدات الوقاية قرب جهاز حفر في منطقة الساحل الإفريقي'] },
  { key: 'transporter', position: '64% 48%', routes: ['/aval/depots', '/aval/depots-en', '/ar-intermediaire'],
    alt: ['Techniciens vérifiant une station de comptage d’oléoduc', 'Technicians checking a pipeline metering station', 'فنيان يتفقدان محطة قياس على خط أنابيب نفطي'] },
  { key: 'raffiner', position: '60% 48%', routes: ['/petrochimie/', '/petrochimie-en', '/petrochimie/raffinage', '/petrochimie/raffinage-en'],
    alt: ['Unité modulaire de raffinage dans un paysage sahélien', 'Modular refining unit in a Sahel landscape', 'وحدة تكرير معيارية في منطقة الساحل الإفريقي'] },
  { key: 'distribuer', position: '62% 50%', routes: ['/aval/', '/aval-en', '/ar-aval', '/aval/distribution', '/aval/distribution-en'],
    alt: ['Camion-citerne dans un poste de chargement de carburant', 'Fuel tanker at a loading bay', 'صهريج وقود عند منصة التحميل'] },
  { key: 'developper', position: '58% 48%', routes: ['/stim/ingenierie', '/enerconseils/', '/stim/ingenierie-en'],
    alt: ['Ingénieurs et techniciens examinant des plans dans un bureau de terrain', 'Engineers and technicians reviewing drawings in a field office', 'مهندسون وفنيون يراجعون المخططات في مكتب ميداني'] }
];
const notices = [
  'Illustration de synthèse générée par IA · Aucune installation réelle d’EnerTchad représentée',
  'Conceptual illustration · No actual EnerTchad facility depicted',
  'صورة توضيحية مولّدة رقمياً · لا تمثّل أي منشأة فعلية لإينيرتشاد'
];
const creditRoutes = ['/credits-photos', '/credits-photos-en', '/credits-photos'];
const creditAnchor = 'poles-20261211';
const imageKind = ['Illustration de synthèse', 'Conceptual illustration', 'صورة توضيحية مولّدة رقمياً'];
const homeRoutes = new Set(['/', '/index-en', '/ar']);
const veil = 'linear-gradient(180deg,rgba(11,18,32,.75) 0%,rgba(11,18,32,.88) 100%)';
const styles = `<style data-pole-photography>
@layer et-verre {
  body main.ppl header#top-pole[data-pole-photo]::before {background:${veil}!important}
  body.hm #chaine#chaine .hm-seg[data-pole-card] {min-height:0!important;justify-content:flex-start}
  body.hm #chaine#chaine .hm-seg[data-pole-card]::after {display:none}
  body.hm #chaine#chaine .hm-seg[data-pole-card] .hm-seg-body {flex:1}
  body.hm #chaine#chaine .hm-seg[data-pole-card] .et-seg-img {position:absolute;inset:0;width:100%;height:100%;object-position:var(--pole-photo-focus)}
}
picture[data-pole-card-image] {position:relative;display:block;aspect-ratio:16/10;width:100%;overflow:hidden;flex:none}
picture[data-pole-card-image] img {object-fit:cover}
#chaine [data-pole-card] .pole-card-static {display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:10px}
[dir="rtl"] #chaine picture[data-pole-card-image] {margin-block-end:12px}
[data-pole-disclosure] {font-size:.75rem;line-height:1.5;margin-block:12px 18px}
[data-pole-disclosure] a {text-decoration:underline;text-underline-offset:.18em}
</style>`;

function picture(pole, language, card, isArabicHome = false) {
  const alt = imageKind[language] + ' · ' + pole.alt[language];
  const focus = `--pole-photo-focus:${pole.position};object-position:${pole.position}`;
  const small = directory + pole.key + '-640';
  if (card) {
    const cssClass = isArabicHome ? 'pole-card-static' : 'et-seg-img';
    return `<picture data-pole-card-image="${pole.key}"><source type="image/avif" srcset="${small}.avif"><img class="${cssClass}" src="${small}.webp" width="640" height="400" style="${focus}" alt="${alt}" loading="lazy" decoding="async"></picture>`;
  }
  const large = directory + pole.key + '-1400';
  const sizes = '100vw';
  return `<picture data-pole-hero-image="${pole.key}"><source type="image/avif" srcset="${small}.avif 640w, ${directory + pole.key}-1100.avif 1100w, ${large}.avif 1400w" sizes="${sizes}"><img class="pp-hero-img" src="${large}.webp" srcset="${small}.webp 640w, ${large}.webp 1400w" sizes="${sizes}" width="1400" height="788" style="${focus}" alt="${alt}" fetchpriority="high" decoding="async"></picture>`;
}

function credit(language) {
  const fallback = language === 2 ? ' hreflang="fr"' : '';
  return `<p data-pole-disclosure><a href="${creditRoutes[language]}#${creditAnchor}"${fallback}>${notices[language]}</a></p>`;
}

export function withPolePhotography(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1] || '/';
  const lang = html.match(/<html\b[^>]*lang="(en|ar)"/)?.[1] || 'fr';
  const language = ['fr', 'en', 'ar'].indexOf(lang);
  if (route === '/credits-photos' || route === '/credits-photos-en') {
    const title = lang === 'en' ? 'The three segments and Engineering &amp; Services' : 'Les trois segments et Ingénierie &amp; Services';
    const detail = lang === 'en'
      ? 'The exploration, transport, distribution and engineering scenes are AI-generated. The refining scene uses the modular unit illustration from the existing collection.'
      : 'Les scènes d’exploration, de transport, de distribution et d’ingénierie ont été générées par IA. Le segment Raffinage conserve l’illustration modulaire de la collection précédente.';
    const section = `<section id="${creditAnchor}" class="pp-wrap" aria-labelledby="poles-credits-title"><h2 id="poles-credits-title">${title}</h2><p>${detail}</p><p>${notices[language]}.</p></section>`;
    return html.replace('</main>', section + '</main>');
  }
  const pole = poles.find(entry => entry.routes.includes(route));
  if (html.includes('data-pole-photography') || (!homeRoutes.has(route) && !pole)) return html;
  if (pole) {
    const header = /<header\b[^>]*id="top-pole"[^>]*>[\s\S]*?<\/header>/;
    const image = /<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?class="pp-hero-img"(?:(?!<\/picture>)[\s\S])*?<\/picture>/;
    if (!image.test(html.match(header)?.[0] || '')) return html;
    html = html.replace(header, block =>
      block.replace('<header ', `<header data-pole-photo="${pole.key}" `).replace(image, picture(pole, language, false)));
    html = html.replace(/<link\b[^>]*id="et-bg-hero-preload"[^>]*>/g, '');
    const hero = directory + pole.key;
    const preload = `<link rel="preload" as="image" type="image/avif" href="${hero}-1400.avif" imagesrcset="${hero}-640.avif 640w, ${hero}-1100.avif 1100w, ${hero}-1400.avif 1400w" imagesizes="100vw" fetchpriority="high">`;
    html = html.replace('</head>', preload + '</head>');
    const existingCredit = /(<div\b[^>]*data-et-image-credit[^>]*>)[\s\S]*?<\/div>/;
    html = existingCredit.test(html)
      ? html.replace(existingCredit, '$1' + credit(language) + '</div>')
      : html.replace(header, '$&<div class="pp-wrap">' + credit(language) + '</div>');
  } else {
    const arabic = language === 2;
    html = html.replace(/<section id="chaine"[^>]*>[\s\S]*?<\/section>/, section => {
      const articles = /<article\b[^>]*>[\s\S]*?<\/article>/g;
      // 1er janvier 2027 : trois segments sur l'accueil FR et EN (la carte Transport & Logistique disparaît) ; l'arabe garde ses cinq cartes.
      const count = [...section.matchAll(articles)].length;
      const list = count === poles.length ? poles : poles.filter(pole => pole.key !== 'transporter');
      if (count !== list.length) return section;
      let i = 0;
      return section.replace(articles, card => {
        const current = list[i++];
        const photo = picture(current, language, true, arabic);
        card = card.replace('<article', `<article data-pole-card="${current.key}"`);
        return arabic ? card.replace('>', '>' + photo) : card.replace(/<img\b[^>]*class="et-seg-img"[^>]*>/, photo);
      }).replace(/<p\b[^>]*data-et-image-credit[^>]*>[\s\S]*?<\/p>/, '')
        .replace('</section>', '<div class="et-inner">' + credit(language) + '</div></section>');
    });
  }
  return html.replace('</head>', styles + '</head>');
}
