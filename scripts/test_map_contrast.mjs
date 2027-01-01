// Contraste des étiquettes de la carte énergétique (map-system.css) :
// les jetons de texte de chaque thème doivent atteindre 4,5:1 sur la terre et le fond de carte,
// et les étiquettes de zone (SAHARA, SAHEL) ne doivent plus être atténuées par une opacité.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/chrome/map-system.css', import.meta.url), 'utf8');

function tokens(block) {
  const out = {};
  // 27 déc. 2026 : les jetons passent par les variables de la palette, var(--et-…,#hex) ; la valeur de repli est la couleur.
  for (const m of block.matchAll(/--map-([a-z]+):(?:var\(--[a-z0-9-]+,)?(#[0-9a-fA-F]{6})/g)) out[m[1]] = m[2];
  return out;
}
function lum(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const dark = tokens(css.match(/\.et-map\{--map-bg[^}]*\}/)[0]);
const light = tokens(css.match(/html:is\(\.et-plight,\.et-jlight\) \.et-map\{[^}]*\}/)[0]);

for (const [name, t] of [['sombre', dark], ['clair', light]]) {
  test(`carte, thème ${name} : texte et texte secondaire ≥ 4,5:1 sur la terre et le fond`, () => {
    for (const ink of ['ink', 'muted']) for (const ground of ['land', 'bg']) {
      const r = ratio(t[ink], t[ground]);
      assert.ok(r >= 4.5, `--map-${ink} ${t[ink]} sur --map-${ground} ${t[ground]} : ${r.toFixed(2)}:1`);
    }
  });
}

test('carte : étiquettes de zone sans opacité réduite', () => {
  const rule = css.match(/\.et-map \.tc-zone\{([^}]*)\}/);
  assert.ok(rule, 'règle .tc-zone absente');
  const op = rule[1].match(/opacity:([0-9.]+)/);
  assert.ok(!op || parseFloat(op[1]) >= 1, `opacity ${op && op[1]} sur .tc-zone`);
});
