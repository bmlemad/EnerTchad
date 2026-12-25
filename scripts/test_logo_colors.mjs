import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withLogoColors, scopeLogoColors } from '../lib/logo-colors.js';

// Couleurs du logo (décision du DG du 1er décembre 2026) : une seule feuille, en fin de <head>, sélecteurs
// préfixés de la chaîne :not(#lcN) ; idempotent.
const page = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="/a.css"></head><body><main><p>Texte <a href="/x">lien</a></p></main></body></html>';

test('logo colours: sheet written once, last in <head>', () => {
  const out = withLogoColors(page);
  assert.equal((out.match(/data-et-logo-colors/g) || []).length, 1);
  assert.match(out, /<style data-et-logo-colors>[^<]+<\/style><\/head>/);
  assert.equal(withLogoColors(out), out);
});

test('logo colours: every selector carries the :not chain, :is() lists stay whole', () => {
  const css = scopeLogoColors('main :is(p, td) > a, main a.pp-link{color:red}.im-status{color:blue}');
  const sels = css.split(/[{}]/).filter((_, i) => i % 2 === 0 && _);
  assert.equal(sels[0].split('html:not(#lc0)').length - 1, 2);
  assert.match(css, /body main :is\(p, td\) > a,/);
  assert.match(css, /:not\(#lc29\) body \.im-status\{/);
});

test('logo colours: ink links (24 December 2026), gold / blue / green statuses, link colour follows the background', () => {
  const css = readFileSync('assets/chrome/logo-colors.css', 'utf8');
  for (const s of ['a.pp-link', '.im-status.im-status-fait', '.im-status.im-status-cours', '.im-status.im-status-vise', '/* et-liens */'])
    assert.ok(css.includes(s), s);
  const part = css.slice(css.indexOf('/* et-liens */'));
  const start = part.indexOf(':is(main, [role="main"]) :is(');
  const links = part.slice(start, part.indexOf('}', start));
  assert.match(links, /color: inherit !important/, 'les liens prennent l’encre du texte qui les entoure');
  assert.doesNotMatch(links, /#[0-9a-f]{3,6}/i, 'les liens suivent le fond (couleur relative), pas une couleur fixe');
  assert.doesNotMatch(links, / 252 \//, 'plus de teinte bleue sur les liens (choix du DG du 24 décembre 2026)');
  const out = withLogoColors(page);
  assert.match(out, /<style data-et-logo-colors>[^<]*@layer et-liens\{:is\(main,/, 'liens dans la couche et-liens');
  assert.ok(out.indexOf('data-et-liens-ordre') < out.indexOf('<link rel="stylesheet"'), 'couche déclarée avant la première feuille');
});
