import { readFileSync } from 'node:fs';

export const navigation = JSON.parse(readFileSync('assets/data/navigation.json', 'utf8'));
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function audienceLinks(lang, route, placement) {
  const { label, links } = navigation.audiences[lang];
  const active = links.find(([, href]) => href === route)?.[1];
  const entries = links.map(([name, href]) => {
    const current = href === active ? ' aria-current="page"' : '';
    return `<a href="${escape(href)}"${current}>${escape(name)}</a>`;
  });
  return `<div class="et-audience-links et-audience-${placement}" role="group" aria-label="${escape(label)}">${entries.join('')}</div>`;
}

// 25 décembre 2026 (revue du design, lot 4) : les liens par public de la bande du haut deviennent du texte simple
// (ils étaient encadrés comme des boutons, à côté du vrai bouton « Présenter un besoin »).
export const audienceStyle = '.et-audience-links{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;color:inherit}'
  + '.et-audience-links a{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:0 4px;color:inherit;text-decoration:none;font-size:inherit;font-weight:500}'
  + '.et-audience-links a:is(:hover,:focus-visible,[aria-current]){text-decoration:underline;text-underline-offset:3px}'
  + '.et-audience-links a:focus-visible{outline:2px solid currentColor;outline-offset:2px}';
