// 12 décembre 2026 (cycle QA mobile, QA-07) : l'image d'en-tête est proposée en AVIF quand la variante existe.
// Mesure du 8 décembre sur enertchad.com, réseau « Slow 4G » : la plus grande image arrivait à 2,7 s (Logistique),
// 2,9 s (Projets) et 3,0 s (Tchad) ; c'est l'image d'en-tête en WebP de 800 px (46 à 71 Ko).
// Les variantes AVIF (scripts/gen_hero_avif.mjs) pèsent environ 45 % de moins. Le WebP reste le repli.
import { existsSync } from 'node:fs';
import path from 'node:path';

// 12 décembre 2026 (mesure en ligne après mise en service) : un téléphone à densité 3 (393 px × 3 = 1 179 px) prenait la
// variante de 1 400 px (96 Ko pour Tchad) au lieu de celle de 800 px (35 Ko). Sous 600 px de large, la largeur annoncée
// passe à 60vw : la variante de 800 px est retenue jusqu'à 444 px de large à densité 3, soit 2 points d'image par point
// d'écran. Le repli WebP garde sa largeur annoncée.
const PHONE = '(max-width:600px) 60vw, ';
const PAIR = /^(\/assets\/img\/collection-\d+\/[a-z0-9-]+)-800\.webp 800w, \1-1400\.webp 1400w$/;

export function withHeroAvif(html, { root = process.cwd(), exists = existsSync } = {}) {
  const has = base => exists(path.join(root, `${base}-800.avif`)) && exists(path.join(root, `${base}-1400.avif`));
  let hero = null;
  html = html.replace(/<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?<\/picture>/g, picture => {
    const img = picture.match(/<img\b[^>]*class="(?:pp-hero-img|et-hero-bg)\b[^>]*>/);
    if (!img) return picture;
    const base = img[0].match(/\ssrcset="([^"]*)"/)?.[1]?.match(PAIR)?.[1];
    if (!base || !has(base) || picture.includes(`${base}-800.avif`)) return picture;
    hero ??= base;
    const declared = img[0].match(/\ssizes="([^"]*)"/)?.[1] || '100vw';
    const sizes = declared === '100vw' ? PHONE + declared : declared;
    return picture.replace(img[0], `<source type="image/avif" srcset="${base}-800.avif 800w, ${base}-1400.avif 1400w" sizes="${sizes}">${img[0]}`);
  });
  if (!hero) return html;
  // Le préchargement suit : un navigateur sans AVIF ignore un préchargement de type inconnu et charge le WebP.
  return html.replace(/<link\b[^>]*id="et-bg-hero-preload"[^>]*>/, link => {
    if (!link.includes(`${hero}-800.webp 800w, ${hero}-1400.webp 1400w`) || /\stype=/.test(link)) return link;
    return link.replace(`href="${hero}-1400.webp"`, `type="image/avif" href="${hero}-1400.avif"`)
      .replace(`${hero}-800.webp 800w, ${hero}-1400.webp 1400w`, `${hero}-800.avif 800w, ${hero}-1400.avif 1400w`)
      .replace('imagesizes="100vw"', `imagesizes="${PHONE}100vw"`);
  });
}
