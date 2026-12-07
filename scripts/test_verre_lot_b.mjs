// Lot B du verre clair (7 décembre 2026) : en thème clair, la deuxième recette de verre (dégradés de 22 à 88 % et flou
// sur le contenu) s'aligne sur celle des surfaces (assets/chrome/verre-2026.css). Ce test vérifie que la règle couvre
// chaque famille relevée et qu'elle retire le flou, et que la rampe de sections et le bouton de défilement n'y sont pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/chrome/verre-2026.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const FAMILIES = ['#cta-band', '.pgr a', '.jfoot .more a', '.jkey', '.lie558-c', '.lie560-c', '.ppl-tile', '.app-card', '.tool-card', '.tool-feature-card', '.card-m', '.pp-navcards', '.res .kpi'];

test('lot B : chaque famille passe au verre des surfaces, sans flou', () => {
  const rule = css.split('\n').find(l => l.startsWith('html.et-plight :is(#cta-band,'));
  assert.ok(rule, 'règle du lot B absente');
  const list = rule.slice(rule.indexOf(':is(') + 4, rule.indexOf('):not('));
  for (const f of FAMILIES) assert.ok(list.split(',').includes(f), `famille absente : ${f}`);
  for (const d of ['background-color:var(--vc-verre)!important', 'background-image:none!important', 'backdrop-filter:none!important']) assert.ok(rule.includes(d), `déclaration absente : ${d}`);
});

test('lot B : la rampe de sections et le bouton de défilement gardent leur flou', () => {
  const rule = css.split('\n').find(l => l.startsWith('html.et-plight :is(#cta-band,'));
  for (const s of ['#secrail', '.scrollcue']) assert.ok(!rule.includes(s), `${s} ne doit pas perdre son flou`);
});
