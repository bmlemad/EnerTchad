// 1er décembre 2026 : les pages anglaises partageaient les images de partage françaises (og:image, twitter:image et
// image du JSON-LD). Au build, une page en lang="en" reçoit la version anglaise de la même image (fichier -en.jpg posé
// à la racine), sans toucher au fichier source : les carnets et le journal datés gardent leur texte intact.
const IMAGES = ['og-image', 'og-amont', 'og-intermediaire', 'og-petrochimie', 'og-aval', 'og-enerconseils',
  'og-tchaditech', 'og-greentech', 'og-tchaditude'];
const VERSION = '20261201';
const pattern = new RegExp(`(https://enertchad\\.com/)(${IMAGES.join('|')})\\.jpg(?:\\?v=[\\w.-]+)?`, 'g');

export function withEnShareImages(html) {
  const language = html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1] || '';
  if (!/^en\b/i.test(language)) return html;
  return html.replace(pattern, (_, origin, name) => `${origin}${name}-en.jpg?v=${VERSION}`);
}

export const EN_SHARE_IMAGES = IMAGES;
