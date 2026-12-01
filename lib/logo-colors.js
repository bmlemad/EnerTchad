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

const css = scopeLogoColors(readFileSync(resolve(process.cwd(), 'assets/chrome/logo-colors.css'), 'utf8'));

export function withLogoColors(html) {
  if (!html || html.includes('data-et-logo-colors') || !/<\/head>/i.test(html)) return html;
  // En fin de <head> : après les feuilles du gabarit, à spécificité égale la règle du logo est la dernière lue.
  return html.replace(/<\/head>/i, '<style data-et-logo-colors>' + css + '</style></head>');
}
