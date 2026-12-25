import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalAliases, withCanonicalLinks, publicAliases } from './canonical-links.mjs';
test('only canonical permanent redirects; preserve query, fragment, external and hosted hrefs',()=>{
  const a=canonicalAliases('/old /new 308!\n/other /new#anchor 308!\n/x /new 302!\n/new /new 308!\n/* /new 308!', '<loc>https://enertchad.com/new</loc>');
  const html='<a href="/old?x=1#f">old</a><a data-href="/old" href="/old">a</a><a href="https://elsewhere.example/old">external</a><link rel="canonical" href="/old"><a href="/x">temp</a>';
  assert.equal(withCanonicalLinks(html,a),html.replace('/old?x=1#f','/new?x=1#f').replace('data-href="/old" href="/old"','data-href="/old" href="/new"'));
  assert.equal(withCanonicalLinks(html,a,'_subsites/atlas/index.html'),html);
});
test('architecture audit alias routes are recognised without changing redirect definitions',()=>{
  const a=publicAliases();
  for (const alias of ['/clients','/amont/services-ep','/engineering-services-en','/energy-transition-en','/aval/rig-rig','/enertech/','/greentech/'])
    assert(a.has(alias), alias);
});
