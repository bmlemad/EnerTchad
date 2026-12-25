import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Couleurs du logo dans l'interface (décision du DG du 1er décembre 2026) : voir assets/chrome/logo-colors.css.
// Chaque sélecteur reçoit le préfixe « html:not(#lc0)…:not(#lc29) body » (convention du site : passer devant les
// règles historiques par une chaîne de :not(#…) plutôt que par une couche, dont l'ordre dépend de l'export).
const CHAIN = 'html' + Array.from({ length: 30 }, (_, i) => `:not(#lc${i})`).join('') + ' body ';

// Découpe une liste de sélecteurs sur les virgules de premier niveau (pas celles de :is(…)).
function splitSelectors(list) {
  const out = []; let depth = 0, cur = '';
  for (const ch of list) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function scopeLogoColors(source) {
  const flat = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').trim();
  return flat.replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel, body) =>
    splitSelectors(sel).map(s => CHAIN + s).join(',') + '{' + body.trim() + '}');
}

// 24 décembre 2026 (revue du design, lot 2) : la partie qui suit le repère « et-liens » (couleur des liens) va dans
// la couche et-liens, déclarée avant la première feuille de la page : première couche de la page, ses !important passent devant tous les
// autres, en couche ou non. Les statuts gardent la chaîne :not(#lcN).
const [statuts, liens = ''] = readFileSync(resolve(process.cwd(), 'assets/chrome/logo-colors.css'), 'utf8').split('/* et-liens */');
const flat = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').trim();
const css = scopeLogoColors(statuts) + (liens.trim() ? '@layer et-liens{' + flat(liens) + '}' : '');

export function withLogoColors(html) {
  if (!html || html.includes('data-et-logo-colors') || !/<\/head>/i.test(html)) return html;
  // En fin de <head> : après les feuilles du gabarit, à spécificité égale la règle du logo est la dernière lue.
  // Avant la première feuille de la page (élément <style> ou <link rel=stylesheet>), pour que la couche soit la première.
  const first = html.search(/<style\b|<link\b[^>]*\bstylesheet\b/i);
  if (first >= 0) html = html.slice(0, first) + '<style data-et-liens-ordre>@layer et-liens;</style>' + html.slice(first);
  return html.replace(/<\/head>/i, '<style data-et-logo-colors>' + css + '</style></head>');
}
