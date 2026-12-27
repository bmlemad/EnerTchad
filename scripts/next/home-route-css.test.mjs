import test from 'node:test';
import assert from 'node:assert/strict';
import { mandatoryHomeTokens, pruneHomeCSS, moveIndependentHomeLayers, prioritizeHomeBlockingLinks } from './home-route-css.mjs';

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

test('independent layers retain the first declarations and all unlayered rules',()=>{
  const original='<head><style data-et-map-style>@layer et-verre.et-map-ui{.map{x:y}}.outside{x:y}@layer et-verre.et-map-ui{.map2{x:y}}</style><style data-et-image-qa-css>@layer et-image-qa{.img{x:y}}</style><style data-et-visual-coherence-css>@layer et-visual-coherence{.v{x:y}}</style><style data-et-design-system="1">@layer et-design-system{.d{x:y}}</style><link rel="stylesheet" href="x.css"><style id="following">.following{x:y}</style></head>';
  const result=moveIndependentHomeLayers(original,['@layer et-verre{.other{x:y}}']);
  assert.notEqual(result,original);
  assert.match(result,/<style data-et-map-style>@layer et-verre\.et-map-ui;\.outside\{x:y\}<\/style>/);
  assert.match(result,/<link rel="stylesheet" href="x.css"><style data-et-home-layer="et-verre.et-map-ui">@layer et-verre\.et-map-ui\{\.map\{x:y\}\}@layer et-verre\.et-map-ui\{\.map2\{x:y\}\}/);
  assert(result.indexOf('data-et-home-layer="et-design-system"') < result.indexOf('id="following"'));
  assert.equal(moveIndependentHomeLayers(original,['@layer et-design-system{.other{x:y}}']),original);
  assert.equal(moveIndependentHomeLayers(original,['@layer et-verre{@layer et-map-ui{.other{x:y}}}']),original);
});

test('font preloads keep identical href, type, cross-origin and priority behind blocking CSS',()=>{
 const a='<link rel="preload" href="/assets/fonts/Inter-latin.woff2" as="font" type="font/woff2" crossorigin fetchpriority="low">';
 const b=a.replace('Inter-latin','InstrumentSerif-latin');
 const hero='<link rel="preload" id="et-bg-hero-preload" as="image" fetchpriority="high">';
 const css='<link rel="stylesheet" href="main.css">';
 const original='<head>'+hero+a+b+css+'<style>.x{x:y}</style></head>';
 assert.equal(prioritizeHomeBlockingLinks(original),'<head>'+hero+css+a+b+'<style>.x{x:y}</style></head>');
 assert.equal(prioritizeHomeBlockingLinks(original.replace('fetchpriority="low"','fetchpriority="high"')),original.replace('fetchpriority="low"','fetchpriority="high"'));
});
