// 12 décembre 2026 (cycle QA mobile, QA-07) : variantes AVIF des images d'en-tête.
// Pour chaque « <nom>-1400.webp » des collections, écrit « <nom>-800.avif » et « <nom>-1400.avif »
// (qualité 55), environ 45 % plus légères que le WebP de même largeur. Ne réécrit pas un fichier existant.
// Usage : node scripts/gen_hero_avif.mjs [--check]
// « --check » ne charge pas sharp : le contrôle de déploiement tourne avant l'installation des dépendances.
import { readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = 'assets/img';
const check = process.argv.includes('--check');
let made = 0, missing = 0, total = 0, sharp = null;
// 15 décembre 2026 : variante de 320 px pour les vignettes de la page des crédits photo (112 px de large),
// qui chargeaient le fichier de 800 px. Dossiers « poles-* » (photos d'en-tête des cinq activités) — une variante AVIF de 1100 px.
// Ils n'avaient que 640 et 1400 px ; un téléphone (360 à 412 px de large, densité 2 à 3) recevait le fichier de 1400 px.
for (const dir of readdirSync(ROOT).filter(d => /^(collection|poles)-\d+$/.test(d))) {
  for (const file of readdirSync(path.join(ROOT, dir)).filter(f => /-1400\.webp$/.test(f))) {
    const base = path.join(ROOT, dir, file.replace(/-1400\.webp$/, ''));
    for (const width of (dir.startsWith('poles-') ? [1100] : [320, 800, 1400])) {
      const out = `${base}-${width}.avif`;
      total++;
      if (existsSync(out) && statSync(out).size > 0) continue;
      if (check) { missing++; console.log('manquant :', out); continue; }
      if (!sharp) sharp = (await import('sharp')).default;
      await sharp(`${base}-1400.webp`).resize(width).avif({ quality: 55, effort: 6 }).toFile(out);
      made++;
    }
  }
}
console.log(check ? `${total} variantes attendues, ${missing} manquante(s)` : `${made} variante(s) écrite(s) sur ${total}`);
if (check && missing) process.exit(1);
