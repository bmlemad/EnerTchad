#!/usr/bin/env node
// Glossaire pétrolier : les termes écrits dans la page (16 décembre 2026).
// Le glossaire était construit entièrement par son script : sans script (certains moteurs de recherche, lecteurs
// d'écran en mode restreint, outils d'indexation), la page n'avait aucun terme et les ancres #t-… n'existaient pas.
// Ce script lit le tableau T du script de la page (source unique des termes) et écrit dans <dl id="grid"> le même
// balisage que render() produit à l'affichage, plus le jeu de termes en données structurées (DefinedTermSet).
// Le script de la page continue de filtrer et de réécrire la grille : rien ne change à l'écran.
//   node scripts/gen_glossaire_statique.mjs          écrit les deux pages
//   node scripts/gen_glossaire_statique.mjs --check  code 1 si une page n'est pas à jour
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let stale = 0;

for (const file of ['glossaire-petrolier.html', 'glossaire-petrolier-en.html']) {
  const path = join(ROOT, file);
  const html = readFileSync(path, 'utf8');
  const start = html.indexOf('var C={'), end = html.indexOf('var grid=document.getElementById');
  if (start < 0 || end < start) throw new Error(file + ' : tableau des termes introuvable');
  const { C, T, CN } = new Function(html.slice(start, end) + ';return {C:C,T:T,CN:CN};')();
  const seen = {};
  const grid = T.map(([cat, ab, name, def]) => {
    let tid = 't-' + norm(ab).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (seen[tid]) tid += '-' + cat;
    seen[tid] = 1;
    return '<div class="term" id="' + tid + '" style="--ac:' + C[cat] + '"><dt>' + name + '</dt><dd><div class="ab">' + ab + ' · ' + CN[cat] + '</div>' + def + '</dd></div>';
  }).join('');
  const dl = /<dl class="grid" id="grid">[\s\S]*?<\/dl>/;
  if (!dl.test(html)) throw new Error(file + ' : <dl id="grid"> introuvable');
  const ldMatch = html.match(/var ld=(\{[\s\S]*?),\s*"hasDefinedTerm":T\.map/);
  if (!ldMatch) throw new Error(file + ' : en-tête des données structurées introuvable');
  const ld = JSON.parse(ldMatch[1] + '}');
  ld.hasDefinedTerm = T.map(t => ({ '@type': 'DefinedTerm', name: t[2], alternateName: t[1], description: t[3].replace(/<[^>]+>/g, '') }));
  const ldTag = '<script type="application/ld+json" id="gl-ld">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>';
  let out = html.replace(dl, () => '<dl class="grid" id="grid">' + grid + '</dl>');
  out = /<script type="application\/ld\+json" id="gl-ld">[\s\S]*?<\/script>/.test(out)
    ? out.replace(/<script type="application\/ld\+json" id="gl-ld">[\s\S]*?<\/script>/, () => ldTag)
    : out.replace(/<dl class="grid" id="grid">/, () => ldTag + '<dl class="grid" id="grid">');
  if (out !== html) {
    stale++;
    if (check) console.error('KO ' + file + ' : termes de la page différents du tableau du script — lancer node scripts/gen_glossaire_statique.mjs');
    else writeFileSync(path, out);
  }
  console.log(file + ' : ' + T.length + ' termes' + (out !== html ? (check ? ' — PAS À JOUR' : ' — écrit') : ' — à jour'));
}
process.exit(check && stale ? 1 : 0);
