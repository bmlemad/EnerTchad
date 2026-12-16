import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withVisualPriorities } from '../lib/visual-priorities.js';
import { withPoleFolds } from '../lib/pole-folds.js';
import { withPoleCompact } from '../lib/pole-compact.js';

// Lot 136 : le détail des pages de pôle est regroupé avant le contact et replié ; aucun texte, lien ou identifiant ne disparaît.
// 1er décembre 2026 (lot 3) : l'index des pages du segment se replie aussi, et l'offre technique de l'Exploration & Production.
const pages = { 'amont/index.html': 8, 'pole-amont-en.html': 8, 'intermediaire/index.html': 8, 'pole-intermediaire-en.html': 8, 'aval/index.html': 8, 'pole-aval-en.html': 8, 'petrochimie/index.html': 5, 'pole-enerchimie-en.html': 5,
  // Lot 141 : les quatre points de service.
  'transition-energetique/index.html': 5, 'energy-transition-en.html': 5, 'enerconseils/index.html': 4, 'engineering-services-en.html': 4, 'technologies/index.html': 5, 'technologies-en.html': 5, 'academie/index.html': 4, 'academie-en.html': 4 };
const words = html => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<summary>[\s\S]*?<\/summary>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const sorted = list => [...list].sort();

for (const [file, count] of Object.entries(pages)) test(`pole detail folds — ${file}`, () => {
  // Lot 3 : la page est d'abord raccourcie (lib/pole-compact.js, sans effet sur les points de service), comme au build.
  const before = withPoleCompact(withVisualPriorities(readFileSync(file, 'utf8')));
  const after = withPoleFolds(before);
  assert.equal(withPoleFolds(after), after, 'idempotent');
  const folds = after.match(/<details class="pp-dfold" data-detail-fold>/g) || [];
  assert.equal(folds.length, count);
  assert.ok(!/<details class="pp-dfold" data-detail-fold open/.test(after), 'closed by default');
  // Correctif de recette du 20 novembre 2026 : aucun lien d'action dans un repli ; une rangée d'actions sortie du repli reste dans sa rubrique.
  for (const fold of after.split('<details class="pp-dfold" data-detail-fold>').slice(1)) assert.ok(!/<a\b[^>]*(?:class="[^"]*\bpp-(?:link|btn)\b|data-et-action=)/.test(fold.slice(0, fold.indexOf('</details>'))), 'no action link inside a fold');
  for (const row of after.split('<div class="pp-wrap pp-dfold-a">').slice(1)) assert.ok(/^(?:<div class="pp-actions|<p>\s*<a\b)/.test(row) && row.indexOf('</section>') < row.indexOf('<section'), 'action row stays in its section');
  assert.deepEqual(sorted(after.match(/<section[^>]*\bid="[^"]+"/g).map(s => s.match(/id="([^"]+)"/)[1]).filter(id => id !== 'detail-pole')), sorted(before.match(/<section[^>]*\bid="[^"]+"/g).map(s => s.match(/id="([^"]+)"/)[1])), 'section ids kept');
  assert.deepEqual(sorted(after.match(/href="[^"]*"/g)), sorted(before.match(/href="[^"]*"/g)), 'links kept');
  // Hors libellés de repli, tous les mots d'origine restent présents.
  const kept = words(after), lost = words(before).split(' ').filter(word => word.length > 3 && !kept.includes(word));
  assert.deepEqual(lost, []);
  assert.equal((after.match(/<h2\b/g) || []).length, (before.match(/<h2\b/g) || []).length + 1, 'one group heading added');
  assert.ok(after.indexOf('id="detail-pole"') < after.indexOf('data-detail-fold') && after.lastIndexOf('data-detail-fold') < after.search(/<section id="(?:carnets-|offre-tiers)/), 'folds sit between the visible sections and the contact chapter');
  assert.ok(!after.includes('data-mobile-fold open'), 'lot 132 mobile folds are replaced');
  assert.ok(after.includes('id="pp-dfold-js"') && after.includes('beforeprint') && after.includes('hashchange'));
  // Lot 3 : l'offre technique de l'Exploration & Production se replie ; ses liens d'action restent visibles sous les offres.
  if (file.includes('amont')) assert.ok(/<section id="offre"[^>]*><details/.test(after) && /<section id="solutions"[\s\S]*?<div class="pp-actions"><a class="pp-btn[^>]*href="\/amont\/services-ep/.test(after), 'upstream technical offer folds, its actions stay visible');
});

test('pole detail folds — other pages are untouched', () => {
  for (const file of ['index.html', 'contact.html', 'technologies/outils.html', 'amont/eor.html']) {
    const html = readFileSync(file, 'utf8');
    assert.equal(withPoleFolds(html), html);
  }
});
