// Texte d'exemple des champs en thème clair : rgba(42,54,72,a) sur le fond du champ (≈ #FBFAF8)
// doit atteindre 4,5:1. Avec a = .55, il tombait à 3,1:1 (glossaire, audit du 5 décembre 2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lum = c => { const v = c.map(x => x / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const BG = [251, 250, 248];

for (const f of ['bundle_core_a1.css', 'formulaires-accents.css']) {
  test(`${f} : texte d'exemple clair ≥ 4,5:1`, () => {
    const css = readFileSync(new URL(`../assets/chrome/${f}`, import.meta.url), 'utf8');
    const m = [...css.matchAll(/html\.et-plight main ::placeholder[^{]*\{color:rgba\((\d+),(\d+),(\d+),([0-9.]+)\)/g)];
    assert.ok(m.length, 'règle ::placeholder du thème clair absente');
    for (const [, r, g, b, a] of m) {
      const fg = [r, g, b].map((x, i) => x * a + BG[i] * (1 - a));
      const ratio = (lum(BG) + 0.05) / (lum(fg) + 0.05);
      assert.ok(ratio >= 4.5, `alpha ${a} : ${ratio.toFixed(2)}:1`);
    }
  });
}
