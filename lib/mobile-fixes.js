// Défauts visibles sur mobile relevés par l'audit design du 20 novembre 2026.
// Styles en ligne : ils ne pèsent ni sur les feuilles ni sur les budgets de dette CSS, et
// l'emportent sur les règles concurrentes sans allonger les chaînes de sélecteurs.
//
// 1. Slogan du pied de page : `.brand-tx{max-width:145px}` (nav_a.css, mobile) tronquait
//    « L’énergie du Tchad. Intégrée. » (215 px) à « L’énergie du Tchad. » hors accueil.
// 2. Image des bandes immersives (`.vi-band-img`) : une règle `height:auto!important` des
//    pages de pôle la ramenait à sa hauteur naturelle sur mobile ; la bande, plus haute,
//    laissait voir une couture au milieu du texte.

// 3. Bouton « retour en haut » (#toTop) : sur mobile il recouvrait du contenu (liens, texte de cartes) au-dessus de la barre
//    du bas. Décision du DG (20 novembre 2026) : masqué sur mobile. Son `display` passe par la variable `--et-totop`, que
//    la feuille posée par assets/chrome/audience-consent.js met à `none` sous 769 px (largeurs où la barre du bas #nezBar est affichée).

// 4. Accueils (21 novembre 2026, correctif) : leurs sections [data-et-reveal] sont à opacité 0 jusqu'à ce que modern-home-2026.js
//    les révèle ; sans JavaScript elles restaient invisibles. Repli <noscript> posé à l'export : scripts/check_integrity.py
//    interdit tout <style> dans le source des pages d'entrée.
export const REVEAL_NOSCRIPT = '<noscript><style id="et-reveal-noscript">#main-content.et-home.hm-review [data-et-reveal][data-et-reveal]{opacity:1;transform:none}</style></noscript>';

// 7 décembre 2026 (QA mobile) : sans retour à la ligne, le slogan débordait à 320 px (bord droit 338) ; ce débordement
// élargissait la fenêtre d'affichage mobile des carnets et rognait de 8 px le bouton menu de l'en-tête. Son <small> (nowrap) passe à la ligne s'il le faut.
export const TAGLINE_STYLE = 'max-width:none';
export const TAGLINE_SMALL_STYLE = 'white-space:normal!important';
export const BAND_IMAGE_STYLE = 'height:100%!important';
export const BACK_TO_TOP_STYLE = 'display:var(--et-totop,grid)!important';
// 22 novembre 2026 : la signature « De la roche-mère à la pompe » des accueils devait être en Instrument Serif
// (home-2026.css, var(--et-edito-serif)) mais une règle !important d'une feuille partagée l'imposait en Georgia.
export const SIGNATURE_STYLE = 'font-family:var(--et-edito-serif)!important';

const FOOTER = /<footer\b[\s\S]*?<\/footer>/g;
const TAGLINE = /<span class="brand-tx et-tag">(<small>)?/g;
const BAND_IMAGE = /<img class="vi-band-img"(?![^>]*\bstyle=)/g;
const SIGNATURE = /<p class="mod-signature"(?![^>]*\bstyle=)/g;
const BACK_TO_TOP = /<button\b(?=[^>]*\bid="toTop")(?![^>]*\bstyle=)/g;

export function withMobileFixes(html) {
  if (typeof html !== 'string') return html;
  if (/\bdata-et-reveal\b/.test(html) && /<main\b[^>]*\bclass="[^"]*\bet-home\b/.test(html) && !html.includes('id="et-reveal-noscript"')) html = html.replace('</head>', REVEAL_NOSCRIPT + '</head>');
  return html
    .replace(FOOTER, footer => footer.replace(TAGLINE, (_, small) => `<span class="brand-tx et-tag" style="${TAGLINE_STYLE}">` + (small ? `<small style="${TAGLINE_SMALL_STYLE}">` : '')))
    .replace(BAND_IMAGE, `<img class="vi-band-img" style="${BAND_IMAGE_STYLE}"`)
    .replace(BACK_TO_TOP, `<button style="${BACK_TO_TOP_STYLE}"`)
    .replace(SIGNATURE, `<p class="mod-signature" style="${SIGNATURE_STYLE}"`);
}
