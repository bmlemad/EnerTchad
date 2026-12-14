// 14 décembre 2026 (choix du DG, revue des doublons) : une page source par sujet.
// - /communiques et /communiques-en restent la source des textes (les pages /communique/… et /presse en sont tirées par les
//   générateurs) mais, à l'export, la liste ne montre plus que la date, la référence, le titre, le premier paragraphe et les
//   liens : le texte intégral vit sur la page de chaque communiqué. Le kit presse n'y est plus répété : il vit sur /presse.
// - /presse et /presse-en gardent le kit et ne listent plus que les trois derniers communiqués, avec un lien vers la liste.
// Rien n'est réécrit dans les sources : les générateurs qui lisent communiques.html sont inchangés.
const ROUTES = {
  '/communiques': { lang: 'fr', kind: 'list' },
  '/communiques-en': { lang: 'en', kind: 'list' },
  '/presse': { lang: 'fr', kind: 'press' },
  '/presse-en': { lang: 'en', kind: 'press' },
};
const TEXT = {
  fr: {
    pressK: 'Espace presse',
    pressH: 'Le kit presse est sur la page Presse.',
    pressP: 'Le paragraphe prêt à citer, le kit à télécharger, le logo, les visuels et le contact presse sont réunis sur une seule page.',
    pressA: 'Aller à l’espace presse',
    press: '/presse',
    registre: 'Registre',
    full: 'Le texte intégral de chaque communiqué, avec ses notes de correction, est sur sa page.',
  },
  en: {
    pressK: 'Press room',
    pressH: 'The press kit is on the Press page.',
    pressP: 'The ready-to-quote paragraph, the downloadable kit, the logo, the visuals and the press contact are gathered on a single page.',
    pressA: 'Go to the press room',
    press: '/presse-en',
    registre: 'Register',
    full: 'The full text of each release, with its correction notes, is on its own page.',
  },
};

function route(html) {
  return html.match(/<link[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"]*)"/)?.[1]?.replace(/\/$/, '') ?? null;
}

function removeSection(html, id) {
  const re = new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?</section>\\s*`);
  return html.replace(re, '');
}

function digest(html, t) {
  const start = html.indexOf('<ol class="pp-releases">');
  if (start < 0) return html;
  const end = html.indexOf('</ol>', start);
  if (end < 0) return html;
  const list = html.slice(start, end).replace(/(<div class="pp-rel-body">)([\s\S]*?)(<div class="pp-rel-links">)/g, (all, open, body, links) => {
    const title = body.match(/^\s*<h2\b[\s\S]*?<\/h2>/)?.[0];
    const lead = body.slice(title ? title.length : 0).match(/<p\b[\s\S]*?<\/p>/)?.[0];
    if (!title || !lead) return all;
    return open + title + lead + links;
  });
  return html.slice(0, start) + list + html.slice(end);
}

export function withSingleSource(html) {
  if (html.includes('data-et-single-source')) return html;
  const r = ROUTES[route(html)];
  if (!r) return html;
  const t = TEXT[r.lang];
  let out = html;
  if (r.kind === 'list') {
    if (!out.includes('<section id="presse"')) return html;
    out = digest(out, t);
    // Le kit n'est plus répété ; l'ancre #presse reste (anciens liens) et mène vers la page Presse.
    for (const id of ['presse-kit', 'presse-logo', 'presse-photos', 'presse-contact']) out = removeSection(out, id);
    out = out.replace(/<section\b[^>]*\bid="presse"[^>]*>[\s\S]*?<\/section>/, () =>
      `<section id="presse" class="pp-compact" aria-labelledby="ss-presse-h" data-et-single-source><div class="pp-wrap"><div class="pp-head">` +
      `<p class="pp-k">${t.pressK}</p><h2 id="ss-presse-h">${t.pressH}</h2></div><div class="pp-prose pp-prose-w"><p>${t.pressP}</p>` +
      `<p><a class="pp-link" href="${t.press}">${t.pressA}</a></p></div></div></section>`);
    out = out.replace(/(<nav class="pp-sub"[^>]*><div class="pp-wrap">)[\s\S]*?(<\/div><\/nav>)/, `$1<a href="#registre">${t.registre}</a><a href="${t.press}">${t.pressK}</a>$2`);
    // Une phrase sous l'en-tête de la liste dit où est le texte intégral.
    out = out.replace('<ol class="pp-releases">', `<p class="pp-note pp-rel-note">${t.full}</p><ol class="pp-releases">`);
    return out;
  }
  // Presse : trois derniers communiqués, puis le lien vers la liste complète (déjà présent).
  const s = out.indexOf('<ol class="pp-releases pp-releases-short">');
  if (s < 0) return html;
  const e = out.indexOf('</ol>', s);
  const items = out.slice(s, e).match(/<li>[\s\S]*?<\/li>/g) || [];
  if (items.length <= 3) return html;
  const head = '<ol class="pp-releases pp-releases-short" data-et-single-source>';
  out = out.slice(0, s) + head + items.slice(0, 3).join('') + out.slice(e);
  const latest = r.lang === 'fr' ? 'Les trois derniers communiqués.' : 'The three latest releases.';
  return out.replace(/(<section\b[^>]*\bid="communiques"[\s\S]*?<h2\b[^>]*>)[^<]*(<\/h2>)/, `$1${latest}$2`);
}
