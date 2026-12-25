import { readFile, copyFile, mkdir, stat, rm, rename, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';
import { buildSubsites } from './subsites.mjs';
import { withRigRigArchiveFeed, withRigRigArchiveSearch } from '../../lib/rig-rig-coherence.js';
const manifest = JSON.parse(await readFile('.generated/site.json', 'utf8'));
async function exists(path) { try { return (await stat(path)).isFile(); } catch { return false; } }
for (const page of manifest.pages) {
  const target = `out/${page.source}`;
  if (page.native && await exists(target)) continue;
  if (await exists(target) && (await readFile(target)).equals(await readFile(page.source))) continue;
  const route = page.route === '/' ? 'index' : page.route.slice(1);
  const candidates = [`out/${route}`, `out/${route}/index.html`];
  const generated = (await Promise.all(candidates.map(exists))).findIndex(Boolean);
  if (generated < 0) throw new Error(`Next.js did not export ${page.route}`);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(candidates[generated], target);
  // Extensionless Route Handler outputs cannot be served as HTML reliably by every CDN.
  if (generated === 0) await rm(candidates[generated]);
}
console.log(`Normalized ${manifest.pages.length} Next.js exports for Netlify pretty URLs.`);
await buildSubsites();
for (const [path, lang] of [['out/feed.xml', 'fr'], ['out/feed-en.xml', 'en']]) {
  const feed = await readFile(path, 'utf8');
  await writeFile(path, withRigRigArchiveFeed(feed, lang));
}
// Lot 20 : CSS minifie et politique CSP par page, sur l'export final (sous-sites compris).
const { hardenExport } = await import('./harden-export.mjs');
console.log(await hardenExport('out'));
for (const page of manifest.pages) {
  if (page.output) await rename('out/' + page.source, 'out/' + page.output);
}
const revision = process.env.COMMIT_REF || execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
await writeFile('out/deploy-version.txt', revision + '\n');
// Le cache du service worker change de nom a chaque version publiee : sans cela,
// images, donnees JSON et pages lues par script restent servies depuis l'ancien cache.
if (await exists('out/sw.js')) {
  const sw = await readFile('out/sw.js', 'utf8');
  const stamped = sw.replace(/const V='([^']+)'/, (_, name) => `const V='${name}-${revision.slice(0, 12)}'`);
  if (stamped === sw) throw new Error('sw.js: cache name not found, cannot stamp the deploy revision');
  const { stampPublicCache } = await import('./public-cache.mjs');
  await writeFile('out/sw.js', stampPublicCache(stamped, await readFile('out/sitemap.xml', 'utf8')));
}
// Lot 26 (m16) : sources remises dans leur etat d'avant le build (scripts/next/sources.mjs).
const { restoreSources } = await import('./sources.mjs');
const restored = await restoreSources();
console.log(`Restored ${restored.restored} source files transformed for the build` + (restored.kept.length ? `; kept ${restored.kept.length} edited during the build: ${restored.kept.join(', ')}` : '') + '.');

// Recherche du menu (Ctrl+K) : l'index plein texte est recalculé sur les pages du jour et écrit dans l'export.
// Tenu à la main, il avait décroché (58 pages françaises sur 148 absentes au 3 décembre 2026). Les sources sont
// déjà restaurées à ce stade. En cas d'échec, l'export garde les index suivis par git.
try {
  console.log(execFileSync('python3', ['scripts/gen_ftx_index.py', '--out', 'out'], {encoding:'utf8'}).trim());
  // Page Recherche : les pages du sitemap absentes de l'index tenu à la main y sont ajoutées dans l'export.
  console.log(execFileSync('python3', ['scripts/complete_search_index.py', '--out', 'out'], {encoding:'utf8'}).trim());
} catch (error) {
  console.warn('Search index not rebuilt, tracked copies kept: ' + String(error.message).split('\n')[0]);
}

for (const lang of ['fr', 'en']) {
  for (const path of [`out/assets/chrome/ftx_${lang}.json`, `out/assets/data/recherche-${lang}.json`]) {
    const index = JSON.parse(await readFile(path, 'utf8'));
    await writeFile(path, JSON.stringify(withRigRigArchiveSearch(index, lang)) + '\n');
  }
}
