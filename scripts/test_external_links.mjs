import test from 'node:test';
import assert from 'node:assert/strict';
import { withExternalLinks } from '../lib/external-links.js';

test('un lien sortant reçoit target et rel complets', () => {
  assert.equal(withExternalLinks('<a href="https://www.worldbank.org/x">BM</a>'), '<a href="https://www.worldbank.org/x" rel="noopener noreferrer" target="_blank">BM</a>');
});
test('rel existant complété, sans doublon ni perte', () => {
  assert.equal(withExternalLinks('<a class="k" rel="noopener me" target="_blank" href="https://x.com/a">X</a>'), '<a class="k" rel="noopener me noreferrer" target="_blank" href="https://x.com/a">X</a>');
});
test('target autre que _blank corrigé', () => {
  assert.match(withExternalLinks('<a href="http://example.org" target="_self">e</a>'), /target="_blank"/);
});
test('liens internes, ancres, mailto et tel inchangés', () => {
  for (const a of ['<a href="/groupe">g</a>', '<a href="#top">t</a>', '<a href="mailto:a@b.td">m</a>', '<a href="tel:+235">t</a>', '<a href="https://enertchad.com/atlas/">a</a>', '<a href="https://www.enertchad.com/">w</a>', '<a name="x">x</a>'])
    assert.equal(withExternalLinks(a), a);
});
test('idempotent', () => {
  const once = withExternalLinks('<p><a href="https://wa.me/1" rel="noopener" target="_blank">w</a></p>');
  assert.equal(withExternalLinks(once), once);
});
