// 1er décembre 2026 (lot 3) : les pages d'entrée des quatre segments industriels sont raccourcies sans perdre de lien.
// Après « npm run build » : chaque lien de la page d'origine (avant lib/pole-compact.js) reste présent dans la page exportée,
// les ancres #offre-services et #enjeux existent toujours, l'index des pages du segment est replié, et la transformation est idempotente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withPoleCompact } from '../lib/pole-compact.js';
import { withEngineeringRoute } from '../lib/engineering-route.js';

const PAGES = {
  'amont/index.html': 'out/amont/index.html', 'pole-amont-en.html': 'out/pole-amont-en.html',
  'intermediaire/index.html': 'out/intermediaire/index.html', 'pole-intermediaire-en.html': 'out/pole-intermediaire-en.html',
  'aval/index.html': 'out/aval/index.html', 'pole-aval-en.html': 'out/pole-aval-en.html',
  'petrochimie/index.html': 'out/petrochimie/index.html', 'pole-enerchimie-en.html': 'out/pole-enerchimie-en.html',
};
const links = html => new Set([...html.replace(/<header\b[\s\S]*?<\/header>|<footer\b[\s\S]*?<\/footer>/g, '')
  .matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)].map(m => m[1]));

for (const [source, built] of Object.entries(PAGES)) {
  test(`pole compact — ${source}`, () => {
    const src = readFileSync(source, 'utf8');
    const out = readFileSync(built, 'utf8');
    assert.ok(out.includes('id="pp-compact-css"'), 'transformation appliquée');
    assert.ok(out.includes('id="offre-services"') && out.includes('id="enjeux"'), 'ancres conservées');
    assert.ok(/<section id="pages-segment"[^>]*><details class="pp-dfold"/.test(out), 'index des pages replié');
    assert.ok(!/<div class="pp-cap">/.test(out.match(/<section[^>]*id="conviction"[\s\S]*?<\/section>/)[0]), 'paragraphe répété retiré');
    const kept = links(out);
    // 12 décembre 2026 : l'ancienne adresse du pôle 05 (/enerconseils/) est réécrite en /ingenierie-services à l'export ;
    // depuis que l'en-tête ne porte plus d'entrée « Ingénierie & Services », le lien de la page n'existe plus que sous sa forme réécrite.
    const lost = [...links(withEngineeringRoute(src))].filter(href => !kept.has(href));
    assert.deepEqual(lost, [], `liens perdus : ${lost.join(', ')}`);
    assert.equal(withPoleCompact(out), out, 'idempotent');
  });
}
