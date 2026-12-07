// Lot A du verre clair (7 décembre 2026) : en thème clair, les blocs restés sombres ou pleins passent au verre des
// surfaces (assets/chrome/verre-2026.css). Ce test vérifie que :
//  - chaque surface du lot est bien couverte par la règle de verre (blanc 50 %) ;
//  - chaque couleur de texte posée par le lot tient 4,5:1 sur les deux pires arrêts du verre clair
//    (blanc 50 % sur la lumière bleue et sur la lumière or du fond).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/chrome/verre-2026.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const SURFACES = ['html.et-plight #et-status', 'html.et-plight #chantiers-nav', 'html.et-plight figure:is(.ppmap,.tp-map,.vcx)',
  'html.et-plight .atlas-note', 'html.et-plight summary.atl-h', 'html.et-plight #order', 'html.et-plight .ec-offer', 'html.et-jlight .jfoot'];

const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const WORST = [mix('#ffffff', '#dce9fa', 0.5), mix('#ffffff', '#f8e7c0', 0.5)];

test('lot A : chaque surface est en verre clair (blanc 50 %)', () => {
  const rule = css.match(/([^{}]+)\{background-color:rgba\(255,255,255,\.5\)!important;[^}]*\}/g)?.find(r => r.includes('#et-status'));
  assert.ok(rule, 'règle de verre du lot A absente');
  for (const s of SURFACES) assert.ok(rule.includes(s), `surface absente de la règle : ${s}`);
});

test('lot A : les couleurs de texte tiennent 4,5:1 sur le verre clair', () => {
  const block = css.slice(css.indexOf('html.et-plight #et-status :is('));
  const colors = [...block.matchAll(/(?:color|fill):(#[0-9a-fA-F]{6})!important/g)].map(m => m[1].toLowerCase());
  assert.ok(colors.length >= 8, `couleurs relevées : ${colors.length}`);
  for (const c of new Set(colors)) for (const w of WORST) {
    const r = ratio(c, w);
    assert.ok(r >= 4.5, `${c} sur ${w} : ${r.toFixed(2)}:1`);
  }
});
