import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hardenHtml, inventory } from './harden.mjs';

test('named social group is normalized without altering its label, links or inline scripts', () => {
  const group = '<div class="foot-social" aria-label="Réseaux sociaux"><a href="/social">Social</a></div>';
  const existing = '<div class="other foot-social" role="navigation" aria-label="Social"></div>';
  const unrelated = '<div class="other" aria-label="Other"></div>';
  const script = '<script>const example = \'<div class="foot-social" aria-label="example">\';</script>';
  const html = '<html><head>' + script + '<style>body { color: red; }</style></head><body>' + group + existing + unrelated + '</body></html>';
  const result = hardenHtml(html);
  assert(result.includes(group.replace('<div ', '<div role="group" ')));
  assert(result.includes(existing));
  assert(result.includes(unrelated));
  assert(result.includes(script));
  assert.equal(inventory(result).socialGroups.length, 0);
  assert.equal(hardenHtml(result), result);
});

async function* walk(root) {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory() && entry.name !== '_next') yield* walk(path);
    else if (entry.isFile() && path.endsWith('.html')) yield path;
  }
}

test('all exported pages and subsites: no named footer div lacks a semantic role', async () => {
  let groups = 0;
  for await (const path of walk('out')) {
    const html = await readFile(path, 'utf8');
    assert.equal(inventory(html).socialGroups.length, 0, path);
    if (html.includes('class="foot-social"')) groups++;
  }
  assert(groups >= 3, 'Expected corporate footer groups in compiled export');
  console.log(`${groups} exported pages with social footer groups checked`);
});
