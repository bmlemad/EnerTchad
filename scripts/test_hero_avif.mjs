import test from 'node:test';
import assert from 'node:assert/strict';
import { withHeroAvif } from '../lib/hero-avif.js';

const B = '/assets/img/collection-20261117/transport';
const img = `<img class="pp-hero-img" src="${B}-1400.webp" srcset="${B}-800.webp 800w, ${B}-1400.webp 1400w" sizes="100vw" alt="x" width="1400" height="788" fetchpriority="high">`;
const link = `<link id="et-bg-hero-preload" rel="preload" as="image" href="${B}-1400.webp" imagesrcset="${B}-800.webp 800w, ${B}-1400.webp 1400w" imagesizes="100vw" fetchpriority="high">`;
const page = `<html><head>${link}</head><body><header><picture data-et-realiste="transport">${img}</picture></header></body></html>`;
const yes = { root: '/x', exists: () => true }, no = { root: '/x', exists: () => false };

test('source AVIF insérée avant l’image, WebP conservé en repli', () => {
  const out = withHeroAvif(page, yes);
  assert.ok(out.includes(`<picture data-et-realiste="transport"><source type="image/avif" srcset="${B}-800.avif 800w, ${B}-1400.avif 1400w" sizes="(max-width:600px) 60vw, 100vw">${img}</picture>`));
});
test('préchargement basculé en AVIF, avec son type', () => {
  const out = withHeroAvif(page, yes);
  assert.ok(out.includes(`<link id="et-bg-hero-preload" rel="preload" as="image" type="image/avif" href="${B}-1400.avif" imagesrcset="${B}-800.avif 800w, ${B}-1400.avif 1400w" imagesizes="(max-width:600px) 60vw, 100vw" fetchpriority="high">`));
});
test('sans variante AVIF sur le disque : page inchangée', () => {
  assert.equal(withHeroAvif(page, no), page);
});
test('autres images et images sans la paire 800/1400 : inchangées', () => {
  const other = '<picture><img class="carte" srcset="/a-800.webp 800w, /a-1400.webp 1400w"></picture><picture><img class="pp-hero-img" src="/assets/img/p/x-1400.webp"></picture>';
  assert.equal(withHeroAvif(other, yes), other);
});
test('idempotent', () => {
  const once = withHeroAvif(page, yes);
  assert.equal(withHeroAvif(once, yes), once);
});
