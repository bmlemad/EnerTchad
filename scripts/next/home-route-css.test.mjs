import test from 'node:test';
import assert from 'node:assert/strict';
import { mandatoryHomeTokens, pruneHomeCSS, moveIndependentHomeLayers, prioritizeHomeBlockingLinks, safeHomeGroupGap, clusterHomeBlockingLinks, consolidateHomeBlockingLinks, preloadCombinedHomeCss, pruneSharedHomeStyles, replaceSecondaryHomeSheet } from './home-route-css.mjs';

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

test('only known inert language and deferred-script gap may be crossed, preserving identifiers',()=>{
  const safe=gap=>safeHomeGroupGap('reglage-luminosite.css','nav_a.css',gap);
  const links='<link rel="alternate" hreflang="fr" href="https://enertchad.com/"><link rel="alternate" hreflang="en" href="https://enertchad.com/index-en"><link rel="alternate" hreflang="ar" href="https://enertchad.com/ar"><link rel="alternate" hreflang="x-default" href="https://enertchad.com/">';
  const fr=links+'<script>window.addEventListener("load",function(){var s=document.createElement("script");s.src="/assets/chrome/cmdk_extra.js?v=145a2e53b205";s.defer=true;document.head.appendChild(s);},{once:true});</script>';
  const en=links+'<script defer src="/assets/chrome/cmdk_en.js?v=cd84dd686a09"></script><script defer src="/assets/chrome/modern-home-2026.js?v=444ef1ac94e0"></script>';
  assert(safe(fr));
  assert(safe(en));
  assert(!safe(en.replace('defer ','async ')));
  assert(!safe(fr.replace('s.defer=true','getComputedStyle(document.body)')));
  assert(!safe(fr+'<style>.a{color:red}</style>'));
  assert(!safeHomeGroupGap('bundle_head_b2.css','bundle_core_a1.css',fr));
});

test('only the exact initial navigation class script may be crossed',()=>{
  const gap='<link rel="manifest" href="/site.webmanifest"><script>/*et-nav-once*/try{if(sessionStorage.getItem("et-nav"))document.documentElement.className+=" et-navd";sessionStorage.setItem("et-nav","1");}catch(e){}</script>';
  const safe=value=>safeHomeGroupGap('bundle_core_a1.css','reglage-luminosite.css',value);
  assert(safe(gap));
  assert(safe('\n '+gap+'\n'));
  assert(!safe(gap.replace('sessionStorage.setItem("et-nav","1")','getComputedStyle(document.documentElement)')));
  assert(!safe(gap+'<script src="/unexpected.js"></script>'));
  assert(!safe(gap.replace('et-navd','different')));
  assert(!safeHomeGroupGap('bundle_head_b2.css','bundle_core_a1.css',gap));
});

test('blocking links cluster without deleting markup and fail closed on changed script',()=>{
  const first='<link rel="stylesheet" id="lum-css" data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css" href="/assets/chrome/home-route-bundle_head_b2.css?v=a6dad716c59d">';
  const last='<link rel="stylesheet" id="premium-chrome" data-et-home-route-css="premium-chrome.css,clarity-20261005.css" href="/assets/chrome/home-route-premium-chrome.css?v=e237697cfa10">';
  const nav='<link rel="manifest" href="/site.webmanifest"><script>/*et-nav-once*/try{if(sessionStorage.getItem("et-nav"))document.documentElement.className+=" et-navd";sessionStorage.setItem("et-nav","1");}catch(e){}</script>';
  const links='<link rel="alternate" hreflang="fr" href="https://enertchad.com/"><link rel="alternate" hreflang="en" href="https://enertchad.com/index-en"><link rel="alternate" hreflang="ar" href="https://enertchad.com/ar"><link rel="alternate" hreflang="x-default" href="https://enertchad.com/">';
  const va='<script id="va-init">window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>';
  const fold='<script id="m497-js">(function(){function go(){try{if(matchMedia("(max-width:640px)").matches)document.querySelectorAll("details.mfold").forEach(function(d){d.removeAttribute("open")})}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();</script>';
  const fr='<script>window.addEventListener("load",function(){var s=document.createElement("script");s.src="/assets/chrome/cmdk_extra.js?v=145a2e53b205";s.defer=true;document.head.appendChild(s);},{once:true});</script>';
  const en='<script defer src="/assets/chrome/cmdk_en.js?v=cd84dd686a09"></script><script defer src="/assets/chrome/modern-home-2026.js?v=444ef1ac94e0"></script>';
  const extra='<script defer src="/assets/chrome/modern-home-2026.js?v=444ef1ac94e0"></script>';
  for(const gap of ['\n'+nav+links+fr+'\n'+va+'\n'+fold+'<noscript></noscript>\n\n<noscript></noscript>\n'+extra+'\n','\n'+nav+links+en+'\n'+va+'\n'+fold+'<noscript></noscript>\n']){
    const before='<head>'+first+gap+last+'<style>.x{x:y}</style></head>';
    assert.equal(clusterHomeBlockingLinks(before),'<head>'+first+last+gap+'<style>.x{x:y}</style></head>');
    for(const invalid of [before.replace('window.va=','getComputedStyle(document.body);window.va='),before.replace('id="premium-chrome"','id="changed"'),before.replace(va,va+'<style>.new{x:y}</style>')])
      assert.equal(clusterHomeBlockingLinks(invalid),invalid);
  }
});

test('shared inline slots retain their order and only remove proven absent selectors',()=>{
 const original='<head><style data-et-logo-colors>.live,.absent{color:red}</style><style data-et-verre>.absent{color:blue}</style><style data-et-home-layer="et-map">.absent{color:green}</style></head>';
 const result=pruneSharedHomeStyles(original,new Set(['absent']));
 assert.equal(result.html,'<head><style data-et-logo-colors>.live{color:red}</style><style data-et-verre>.absent{color:blue}</style><style data-et-home-layer="et-map">.absent{color:green}</style></head>');
 assert.equal(result.records.length,1);
 assert.deepEqual(result.records[0].removed,[{selector:'.absent',token:'absent'}]);
});
test('secondary body preload keeps original attributes and slot, fails closed on unexpected tags',()=>{
 const tag=`<link rel="preload" as="style" id="nez-css" href="/assets/chrome/accueil-chrome.css?v=aaaaaaaaaaaa" onload="this.onload=null;this.rel='stylesheet'">`;
 const original='<head></head><body>'+tag+'</body>';
 assert.equal(replaceSecondaryHomeSheet(original,'aaaaaaaaaaaa','bbbbbbbbbbbb'),original.replace('href="/assets/chrome/accueil-chrome.css?v=aaaaaaaaaaaa','data-et-home-route-css="accueil-chrome.css" href="/assets/chrome/home-route-accueil-chrome.css?v=bbbbbbbbbbbb'));
 assert.equal(replaceSecondaryHomeSheet(original.replace('id="nez-css"','id="unknown"'),'aaaaaaaaaaaa','bbbbbbbbbbbb'),original.replace('id="nez-css"','id="unknown"'));
 assert.equal(replaceSecondaryHomeSheet(original+tag,'aaaaaaaaaaaa','bbbbbbbbbbbb'),original+tag);
});


test('consolidation accepts only the adjacent fingerprinted active pair',()=>{
 const first='<link rel="stylesheet" id="lum-css" data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css" href="/assets/chrome/home-route-bundle_head_b2.css?v=aaaaaaaaaaaa">';
 const second='<link rel="stylesheet" id="premium-chrome" data-et-home-route-css="premium-chrome.css,clarity-20261005.css" href="/assets/chrome/home-route-premium-chrome.css?v=bbbbbbbbbbbb">';
 const groups=[{name:'home-route-bundle_head_b2.css',delivery:'link',hash:'aaaaaaaaaaaa'},{name:'home-route-premium-chrome.css',delivery:'link',hash:'bbbbbbbbbbbb'}];
 const combined={name:'home-route-blocking.css',delivery:'link',hash:'cccccccccccc',groups:groups.map(g=>g.name)};
 const html='<head><style>@layer base;</style>'+first+second+'<style>.x{color:red}</style></head>';
 const expected='<head><style>@layer base;</style><link rel="stylesheet" id="lum-css" data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css" href="/assets/chrome/home-route-blocking.css?v=cccccccccccc"><style>.x{color:red}</style></head>';
 assert.equal(consolidateHomeBlockingLinks(html,groups,combined),expected);
 for(const invalid of [html.replace(first,first+'<style>.x{color:blue}</style>'),html.replace('bbbbbbbbbbbb','dddddddddddd'),html.replace('id="premium-chrome"','id="premium-chrome" media="print"'),html.replace(second,second+first+second)])
   assert.equal(consolidateHomeBlockingLinks(invalid,groups,combined),invalid);
 assert.equal(consolidateHomeBlockingLinks(html,groups,{...combined,groups:[...combined.groups].reverse()}),html);
});


test('one exact stylesheet is discovered after the hero without changing cascade or Arabic',()=>{
 const combined={name:'home-route-blocking.css',delivery:'link',hash:'cccccccccccc'};
 const hero='<link id="et-bg-hero-preload" rel="preload" as="image" fetchpriority="high">';
 const active='<link rel="stylesheet" id="lum-css" data-et-home-route-css="bundle_head_b2.css,bundle_core_a1.css,reglage-luminosite.css,nav_a.css,premium-chrome.css,clarity-20261005.css" href="/assets/chrome/home-route-blocking.css?v=cccccccccccc">';
 const hint='<link rel="preload" as="style" data-et-home-css-preload="combined" href="/assets/chrome/home-route-blocking.css?v=cccccccccccc">';
 const html='<html lang="fr"><head><meta name="viewport" content="width=device-width">'+hero+'<style>@layer base;.x{x:y}</style>'+active+'</head><body></body></html>';
 const expected=html.replace(hero,hero+hint);
 assert.equal(preloadCombinedHomeCss(html,combined),expected);
 assert.equal(preloadCombinedHomeCss(expected,combined),expected);
 assert.equal(preloadCombinedHomeCss(html.replace('lang="fr"','lang="en"'),combined),expected.replace('lang="fr"','lang="en"'));
 for(const invalid of [html.replace('lang="fr"','lang="ar"'),html.replace('cccccccccccc','dddddddddddd'),html.replace(active,active+active),html.replace(hero,hero+hero),html.replace(hero,hero+'<link rel="preload" as="style" href="other.css">'),html.replace('name="viewport"','name="other"')])
  assert.equal(preloadCombinedHomeCss(invalid,combined),invalid);
});
