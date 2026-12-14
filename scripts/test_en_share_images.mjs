import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { withEnShareImages, EN_SHARE_IMAGES } from '../lib/en-share-images.js';

const head = img => `<meta property="og:image" content="https://enertchad.com/${img}.jpg?v=20261123"><meta name="twitter:image" content="https://enertchad.com/${img}.jpg"><script type="application/ld+json">{"image":"https://enertchad.com/${img}.jpg?v=20261123"}</script>`;

test('every English share image exists next to its French original, at 1200 x 630', () => {
  for (const img of EN_SHARE_IMAGES) {
    for (const file of [`${img}.jpg`, `${img}-en.jpg`]) {
      assert(existsSync(file), file);
      const b = readFileSync(file);
      let i = 2, size = null;
      while (i < b.length) { const m = b[i + 1]; const len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc2) { size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; } i += 2 + len; }
      assert.deepEqual(size, [1200, 630], file);
    }
  }
});

test('an English page gets the English image in og, twitter and JSON-LD', () => {
  const out = withEnShareImages(`<html lang="en"><head>${head('og-amont')}</head></html>`);
  assert.equal((out.match(/og-amont-en\.jpg\?v=20261203b/g) || []).length, 3);
  assert(!/og-amont\.jpg/.test(out));
  assert.equal(withEnShareImages(out), out);
});

test('French and Arabic pages keep the French image and get the current version', () => {
  for (const lang of ['fr', 'ar']) {
    const out = withEnShareImages(`<html lang="${lang}"><head>${head('og-transition-energetique')}</head></html>`);
    assert.equal((out.match(/og-transition-energetique\.jpg\?v=20261203b/g) || []).length, 3);
    assert(!/og-transition-energetique-en\.jpg/.test(out));
    assert(!/og-transition-energetique\.jpg(?!\?v=20261203b)/.test(out));
    assert.equal(withEnShareImages(out), out);
  }
});

test('an image without an English version is left alone', () => {
  const src = `<html lang="en"><head><meta property="og:image" content="https://enertchad.com/assets/img/other.jpg"></head></html>`;
  assert.equal(withEnShareImages(src), src);
});
