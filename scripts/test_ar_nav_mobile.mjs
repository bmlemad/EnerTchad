// Pages arabes, 5 décembre 2026 (décision du DG, audit de la navigation mobile) :
// recherche (bouton « بحث », boîte #arh-sd, index recherche-ar.json), barre du bas à trois onglets,
// et « الالتزامات » à la place de « الأثر » dans le menu. Posés au build par lib/ar-nav.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { withArNav } from '../lib/ar-nav.js';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const built = name => withArNav(read(name + '.html'));

test('recherche : bouton, boîte et script sur chaque page arabe', () => {
  for (const name of ['ar', 'ar-poles', 'ar-amont', 'ar-petrochimie', 'ar-contact', 'ar-leadership']) {
    const h = built(name);
    assert.equal((h.match(/id="arh-srch"/g) || []).length, 1, name);
    assert.match(h, /<dialog class="arh-sd" id="arh-sd"/, name);
    assert.match(h, /src="\/assets\/chrome\/ar-search\.js"/, name);
    assert.ok(h.indexOf('id="arh-srch"') < h.indexOf('id="arh-tog"'), name + ' : la loupe précède le bouton de menu');
  }
});

test('barre du bas : trois onglets, celui de la page allumé', () => {
  const cur = h => [...h.matchAll(/<a href="([^"]+)" aria-current="page"><svg/g)].map(m => m[1]);
  assert.deepEqual(cur(built('ar')), ['/ar']);
  assert.deepEqual(cur(built('ar-poles')), ['/ar-poles']);
  assert.deepEqual(cur(built('ar-amont')), ['/ar-poles']);
  assert.deepEqual(cur(built('ar-petrochimie')), ['/ar-poles']);
  assert.deepEqual(cur(built('ar-contact')), ['/ar-contact']);
  assert.deepEqual(cur(built('ar-leadership')), []);
  const bar = built('ar').match(/<nav class="arbar" id="arBar"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.equal((bar.match(/<a /g) || []).length, 3);
  assert.match(built('ar'), /<div class="arbar-sp" aria-hidden="true"><\/div><nav class="arbar"/);
});

test('menu : « الالتزامات » mène à #impact, « الأثر » a disparu de l en-tête', () => {
  const h = built('ar-poles');
  const nav = h.match(/<nav class="arh-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav, /<a href="\/ar#impact">الالتزامات<\/a>/);
  assert.doesNotMatch(nav, /الأثر/);
});

test('index de recherche arabe à jour', () => {
  execFileSync('python3', ['scripts/gen_ar_search_index.py', '--check'], { cwd: root });
  const idx = JSON.parse(read('assets/data/recherche-ar.json'));
  const pages = new Set(idx.filter(e => !e.u.includes('#')).map(e => e.u));
  assert.equal(pages.size, 15);
  assert(pages.has('/ar-petrochimie'));
  assert(pages.has('/ar-cibles-2030'));
});
