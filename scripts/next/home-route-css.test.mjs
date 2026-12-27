import test from 'node:test';
import assert from 'node:assert/strict';
import { mandatoryHomeTokens, pruneHomeCSS } from './home-route-css.mjs';

test('only positive outer class/id requirements can prove absence', () => {
  const cases = [
    ['.live:not(.absent)', ['live']],
    [':is(.absent,.live) .visible', ['visible']],
    ['.absent [data-v=".fake"]', ['absent']],
    ['a[href="#absent"]', []],
    ['.absent:nth-child(1)', ['absent']],
    ['html:not(#p0) .absent', ['absent']],
    ['.live:has(.absent)', ['live']],
    ['.live:where(.absent)', ['live']],
    ['.live/* .absent */', []],
    ['.live\\3a absent', []],
    ['& .absent', []],
    ['.live:not(.absent', []],
  ];
  for (const [selector, expected] of cases) assert.deepEqual(mandatoryHomeTokens(selector), expected, selector);
});

test('selector list pruning leaves live alternatives, negative and nested selectors intact', () => {
  const css = ':is(.absent,.live){color:green}.live:not(.absent){color:red}.absent:is(a,b),.live{color:blue}@keyframes alive{from{opacity:0}to{opacity:1}}.live{& .absent{color:red}}';
  const out = pruneHomeCSS(css, new Set(['absent']));
  assert.deepEqual(out.removed, [{ selector: '.absent:is(a,b)', token: 'absent' }]);
  assert.match(out.css, /:is\(\.absent,\.live\)/);
  assert.match(out.css, /\.live:not\(\.absent\)/);
  assert.match(out.css, /\.live\{color:blue/);
  assert.match(out.css, /@keyframes alive/);
  assert.match(out.css, /& \.absent/);
});
