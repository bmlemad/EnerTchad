import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { withEngineeringRoute } from '../../lib/engineering-route.js';
import { minifyCss, hardenHtml, CSP_MARK } from './harden.mjs';
import { compileHomeRouteCss } from './home-route-css.mjs';
import { homeScriptsAfterPaint } from './home-scripts.mjs';
import { FINGERPRINTS, rewriteRefs, readChrome, digest } from './fingerprint.mjs';
import { inlineCritical, earlyConsent, deferScripts, navCapabilities, glassChrome, pressRoom, decorativeIcons, latestPublication } from './critical.mjs';
// Dessins au trait retirables de l'export quand plus rien ne les cite (voir la fin de hardenExport et verify.mjs).
export const PRUNABLE = /^assets\/img\/(?:p\/[^/]+|[^/]+)\.(?:webp|avif)$/;
async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== '_next') yield* walk(path); }
    else yield path;
  }
}
export async function hardenExport(root) {
  // Lot 26 (m10) : URL versionnees par empreinte, posees avant la politique CSP de page.
  const versions = JSON.parse(await readFile(FINGERPRINTS, 'utf8'));
  await compileHomeRouteCss(root);
  // Ressources creees apres prepare (subsites-core.js de subsites.mjs) : empreinte ajoutee ici.
  const generated = Object.entries(await readChrome(root)).filter(([name]) => !versions[name]);
  for (const [name, text] of generated) versions[name] = digest(name.endsWith('.css') ? minifyCss(text) : text);
  if (generated.length) await writeFile(FINGERPRINTS, JSON.stringify(versions, null, 1));
  let versioned = 0;
  let css = 0, cssBefore = 0, cssAfter = 0, pages = 0, policies = 0;
  for await (const path of walk(root)) {
    if (path.endsWith('.css')) {
      const text = await readFile(path, 'utf8'), min = minifyCss(text);
      cssBefore += Buffer.byteLength(text); cssAfter += Buffer.byteLength(min);
      if (min !== text) await writeFile(path, min);
      css++;
    } else if (path.endsWith('.html')) {
      // Lot 37 : CSS critique en ligne (gabarit de pôle) avant la politique CSP, qui empreinte le chargeur.
      const text = await readFile(path, 'utf8'), fp = rewriteRefs(deferScripts(earlyConsent(glassChrome(decorativeIcons(pressRoom(latestPublication(navCapabilities(text, relative(root, path)), relative(root, path))))))), versions), out = hardenHtml(withEngineeringRoute(homeScriptsAfterPaint(inlineCritical(fp, relative(root, path), versions), relative(root, path))));
      if (fp !== text) versioned++;
      if (out !== text) await writeFile(path, out);
      pages++; if (out.includes(CSP_MARK)) policies++;
    }
  }
  // 1er décembre 2026 (analyse des images) : les dessins au trait (assets/img/p/ et quelques fichiers à la racine
  // d'assets/img) ne sont plus affichés depuis le 30 novembre — lib/realistic-images.js les remplace au build — mais
  // restaient publiés. Ceux qu'aucune page, feuille de style ou script de l'export ne cite sont retirés de l'export.
  const cited = new Set();
  const stale = [];
  for await (const path of walk(root)) {
    const rel = relative(root, path).split('\\').join('/');
    if (/\.(?:html|css|js|json|xml|txt|webmanifest)$/.test(path)) {
      for (const m of (await readFile(path, 'utf8')).matchAll(/assets\/img\/[A-Za-z0-9_\-.\/]+\.(?:webp|avif|png|jpe?g|svg)/g)) cited.add(m[0]);
    } else if (PRUNABLE.test(rel)) stale.push([rel, path]);
  }
  let pruned = 0;
  for (const [rel, path] of stale) if (!cited.has(rel)) { await rm(path); pruned++; }
  return `Hardened export: ${css} stylesheets minified (${cssBefore} -> ${cssAfter} bytes), ${policies}/${pages} HTML pages with a per-page script policy, ${versioned} with content-hashed /assets/chrome URLs, ${pruned} unused line drawings pruned.`;
}
