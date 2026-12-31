import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withMobileFixes, TAGLINE_STYLE, TAGLINE_SMALL_STYLE, BAND_IMAGE_STYLE, BACK_TO_TOP_STYLE, REVEAL_NOSCRIPT, SIGNATURE_STYLE } from '../lib/mobile-fixes.js';

// Audit design du 20 novembre 2026 : slogan du pied de page et image des bandes immersives sur mobile.
test('mobile fixes — footer tagline is no longer capped, header tagline is untouched', () => {
  const html = '<header><span class="brand-tx et-tag"><small>S</small></span></header><footer><a class="brand"><span class="brand-tx et-tag"><small>S</small></span></a></footer>';
  const out = withMobileFixes(html);
  assert.equal(out, `<header><span class="brand-tx et-tag"><small>S</small></span></header><footer><a class="brand"><span class="brand-tx et-tag" style="${TAGLINE_STYLE}"><small style="${TAGLINE_SMALL_STYLE}">S</small></span></a></footer>`);
  assert.equal(withMobileFixes(out), out, 'idempotent');
});

test('mobile fixes — band image fills its band', () => {
  const html = '<section class="vi-band"><img class="vi-band-img" aria-hidden="true" alt="" src="/a.webp"></section>';
  const out = withMobileFixes(html);
  assert.ok(out.includes(`<img class="vi-band-img" style="${BAND_IMAGE_STYLE}" aria-hidden="true"`));
  assert.equal(withMobileFixes(out), out, 'idempotent');
});

for (const file of ['gouvernance.html', 'gouvernance-en.html', 'leadership.html', 'engagements.html', 'aval/reseau.html']) test(`mobile fixes — ${file} keeps its text and gains only style attributes`, () => {
  const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const out = withMobileFixes(html);
  const strip = s => s.split(` style="${TAGLINE_STYLE}"`).join('').split(`<small style="${TAGLINE_SMALL_STYLE}">`).join('<small>').replace(/ style="height:100%!important"/g, '').replace('<button style="display:var(--et-totop,grid)!important"', '<button');
  assert.equal(strip(out), html);
  assert.equal((out.match(/class="vi-band-img" style="/g) || []).length, (html.match(/class="vi-band-img"/g) || []).length);
});

test('mobile fixes — back-to-top button reads its display from --et-totop', () => {
  const html = '<button type="button" id="toTop" aria-label="Retour en haut"><svg></svg></button><button id="other">x</button>';
  const out = withMobileFixes(html);
  assert.equal(out, `<button style="${BACK_TO_TOP_STYLE}" type="button" id="toTop" aria-label="Retour en haut"><svg></svg></button><button id="other">x</button>`);
  assert.equal(withMobileFixes(out), out, 'idempotent');
  const css = readFileSync(new URL('../assets/chrome/audience-consent.js', import.meta.url), 'utf8');
  assert.match(css, /@media\(max-width:768px\)\{:root\{--et-totop:none\}\}/);
});

test('mobile fixes — home pages get the no-JavaScript reveal fallback, once', () => {
  for (const file of ['index.html', 'index-en.html']) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.ok(!/<style\b/i.test(html), `${file} source keeps no <style> (scripts/check_integrity.py)`);
    const out = withMobileFixes(html);
    assert.equal(out.split(REVEAL_NOSCRIPT).length - 1, 1, file);
    assert.ok(out.indexOf(REVEAL_NOSCRIPT) < out.indexOf('</head>'), `${file} in the head`);
    assert.equal(withMobileFixes(out), out, `${file} idempotent`);
  }
  const inner = readFileSync(new URL('../societe.html', import.meta.url), 'utf8');
  assert.ok(!withMobileFixes(inner).includes('et-reveal-noscript'), 'inner pages untouched');
});

test('mobile fixes — non-string input is returned as is', () => {
  assert.equal(withMobileFixes(undefined), undefined);
});

test('mobile fixes — home signature takes the house serif', () => {
  const html = '<main class="et-home"><p class="mod-signature">De la roche-mère à la pompe.</p></main>';
  const out = withMobileFixes(html);
  assert.equal(out, `<main class="et-home"><p class="mod-signature" style="${SIGNATURE_STYLE}">De la roche-mère à la pompe.</p></main>`);
  assert.equal(withMobileFixes(out), out, 'idempotent');
});

// QA mobile du 7 décembre 2026 : trois défauts relevés en ligne à 320 et 390 px.
test('mobile fixes — QA du 7 décembre : bandeau au-dessus de #arBar, slogan qui passe à la ligne, or foncé du logo arabe en clair', () => {
  const consent = readFileSync(new URL('../assets/chrome/audience-consent.js', import.meta.url), 'utf8');
  assert.ok(consent.includes("document.getElementById('nezBar')||document.getElementById('arBar')"), 'le bandeau mesure aussi la barre du bas arabe');
  assert.equal(withMobileFixes('<footer><span class="brand-tx et-tag"><small>S</small></span></footer>'), `<footer><span class="brand-tx et-tag" style="${TAGLINE_STYLE}"><small style="${TAGLINE_SMALL_STYLE}">S</small></span></footer>`, 'le slogan du pied de page peut passer à la ligne');
  const ar = readFileSync(new URL('../assets/chrome/home-inline-ar-premium.css', import.meta.url), 'utf8');
  // 27 déc. 2026 : couleurs passées aux variables de la palette (même valeur de repli).
  assert.ok(ar.includes('.arh-brand .et-logo{color:var(--et-c-encre-nuit,#0A1A2F)!important;--et-logo-or:var(--et-c-bronze,#7A5A12)!important}'), 'or foncé du logo arabe en thème clair');
});
