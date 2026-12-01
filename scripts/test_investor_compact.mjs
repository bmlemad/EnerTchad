// 1er décembre 2026 : la page Investisseurs (FR, EN) reçoit sa feuille mobile compacte, et elle seule ; idempotent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withInvestorCompact } from '../lib/investor-compact.js';

test('investor compact — Investisseurs FR et EN', () => {
  for (const f of ['out/investisseurs.html', 'out/investisseurs-en.html']) {
    const html = readFileSync(f, 'utf8');
    assert.equal((html.match(/id="investor-compact-css"/g) || []).length, 1, f);
    assert.ok(/@media \(max-width:760px\)/.test(html.match(/<style id="investor-compact-css">[\s\S]*?<\/style>/)[0]), 'mobile seulement');
    assert.equal(withInvestorCompact(html), html, 'idempotent');
  }
});

test('investor compact — autres pages intactes', () => {
  for (const f of ['out/index.html', 'out/amont/index.html', 'out/contact.html']) {
    assert.ok(!readFileSync(f, 'utf8').includes('investor-compact-css'), f);
  }
});
