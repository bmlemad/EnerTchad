// Audit navigation mobile (5 decembre 2026).
// 1. Toute page qui affiche la barre du bas (#nezBar) charge u_cd226c00eb4b.js : c'est lui qui allume
//    l'onglet de la page courante et synchronise la couleur de la barre d'adresse Safari.
//    /nos-activites et /nos-activites-en ne le chargeaient pas.
// 2. Sur une page interieure d'une rubrique (ex. /amont dans Activites), l'onglet de la rubrique s'allume.
// 3. Le bouton theme et les liens du fil d'Ariane ont une zone de toucher d'au moins 44 px,
//    par des pseudo-elements transparents charges hors CSS critique.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const U = 'assets/chrome/u_cd226c00eb4b.js';

test('toute page avec la barre du bas charge le script commun', () => {
  const files = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' })
    .split('\n').filter(f => f && !/^(docs-sources|qa|scripts|reports)\//.test(f));
  const missing = files.filter(f => { const h = read(f); return h.includes('id="nezBar"') && !h.includes('/' + U); });
  assert.deepEqual(missing, []);
});

test('l onglet de la rubrique s allume sur ses pages interieures', () => {
  const u = read(U);
  assert.match(u, /#nav \[aria-current="true"\]/);
  assert.match(u, /setAttribute\('aria-current','true'\)/);
  assert.match(u, /MutationObserver/);
});

test('zones de toucher du bouton theme et du fil d Ariane, sans feuille de style en plus', () => {
  const u = read(U);
  assert.match(u, /\.et-theme-hdr:not\(#_t1\)::after\{[^}]*inset:-2px/);
  assert.match(u, /\.pp-crumb a:not\(#_t1\)::after\{[^}]*inset:-6px -2px/);
  assert.match(u, /adoptedStyleSheets/);
  // 6 dec. 2026 : un <link> de plus portait /amont/ a 13 feuilles (contrat qa/performance-budget-contract : 12 au plus).
  assert.ok(!u.includes("l.href='/assets/chrome/tap-targets.css'"));
  assert.ok(!existsSync(new URL('assets/chrome/tap-targets.css', root)));
});
