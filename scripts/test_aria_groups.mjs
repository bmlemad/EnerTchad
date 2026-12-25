import test from 'node:test';
import assert from 'node:assert/strict';
import { withAriaGroups } from '../lib/aria-groups.js';

test('aria groups — a labelled div without role becomes a named group', () => {
  const html = '<div class="et-soc-foot" aria-label="EnerTchad sur les réseaux sociaux" style="display:flex"><a href="#">X</a></div>';
  const out = withAriaGroups(html);
  assert.equal(out, '<div role="group" class="et-soc-foot" aria-label="EnerTchad sur les réseaux sociaux" style="display:flex"><a href="#">X</a></div>');
  assert.equal(withAriaGroups(out), out, 'idempotent');
});

test('aria groups — existing roles, lists and unlabelled divs are left alone', () => {
  const html = '<div role="region" aria-label="Carte"></div><ul aria-label="Légende"><li>a</li></ul><div class="x"></div><nav aria-label="Fil"></nav>';
  assert.equal(withAriaGroups(html), html);
});

test('aria groups — non-string input is returned as is', () => {
  assert.equal(withAriaGroups(null), null);
});
