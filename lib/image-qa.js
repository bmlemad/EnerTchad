// Corrections issues de la QA visuelle mobile et ordinateur des 2 et 3 décembre 2026.
// 24 décembre 2026 (revue du design, lot 1) : la mention « Illustration de synthèse » devient une légende discrète,
// 12,5 px, grise, alignée à droite sous l'image (elle s'affichait en lien bleu de 15 px qui coupait la page).
const css = String.raw`
@layer et-image-qa {
  [data-et-image-qa-route] :is([data-et-image-credit] a,a[href^="/credits-photos#"],a[href^="/credits-photos-en#"]) {
    font-size:12.5px!important;line-height:2!important;text-decoration:underline!important;
    text-underline-offset:3px!important;color:#aeb9c9!important;-webkit-text-fill-color:#aeb9c9!important
  }
  [data-et-image-credit] {display:flex;justify-content:end}
  /* 3 décembre 2026 (revue mobile) : hors des bandes sombres de l'accueil, où ce bleu foncé restait sur fond marine.
     4 décembre 2026 (QA des tuiles) : idem dans les bandes photo .vi-band (Leadership, Conformité, Rapports, Sources). */
  html.et-plight [data-et-image-qa-route] :is([data-et-image-credit] a,a[href^="/credits-photos#"],a[href^="/credits-photos-en#"]):not(:is(.hm-dark,.vi-band) *) {
    color:#4f5968!important;-webkit-text-fill-color:#4f5968!important
  }
  [data-et-image-qa-route] header#top-pole a.pp-btn-line {
    color:#d5e7fa!important;-webkit-text-fill-color:#d5e7fa!important
  }
  [data-et-image-qa-route] img.im-bg[src*="/formation-talents-"] {
    object-position:60% 0%!important
  }
  [data-et-image-qa-route] .im-journal:has(>img.im-bg[src*="/formation-talents-"])::before {
    background:none!important
  }
  [data-et-image-qa-route] .im-journal>img.im-bg[src*="/formation-talents-"] {
    position:relative!important;inset:auto!important;display:block!important;width:min(100%,1160px)!important;
    height:auto!important;max-height:none!important;margin-inline:auto!important;object-fit:contain!important;transform:none!important;z-index:0!important
  }
  [data-et-image-qa-route] .im-journal:has(>img.im-bg[src*="/formation-talents-"]) .im-jin {
    padding-block:32px!important
  }
  @media(min-width:761px) {
    [data-et-image-qa-route] header#top-pole img.pp-hero-img:is([src*="/formation-talents-"],[src*="/inspection-hse-"]) {
      top:var(--nav-h,108px)!important;height:calc(100% - var(--nav-h,108px))!important
    }
    [data-et-image-qa-route] header#top-pole img.pp-hero-img[src*="/formation-talents-"] {
      object-position:60% 0%!important
    }
  }
  @media(max-width:760px) {
    :is([data-et-image-qa-route="/stations"],[data-et-image-qa-route="/stations-en"]) header#top-pole::before {
      background:none!important
    }
    :is([data-et-image-qa-route="/stations"],[data-et-image-qa-route="/stations-en"]) header#top-pole::after {
      background:linear-gradient(180deg,rgba(7,17,31,.48),rgba(7,17,31,.68) 52%,rgba(7,17,31,.92))!important
    }
  }
}
`;
export function withImageQa(html) {
  if (!html || html.includes('data-et-image-qa-css')) return html;
  if (!/\/assets\/img\/collection-\d+\//.test(html)) return html;
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/i)?.[1];
  if (!route || !/<head\b/i.test(html) || !/<body\b/i.test(html)) return html;
  html = html.replace(/<body\b/, '<body data-et-image-qa-route="' + route + '"');
  return html.replace(/<head\b[^>]*>/i, head => head + '<style data-et-image-qa-css>' + css + '</style>');
}

