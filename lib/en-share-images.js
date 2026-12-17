// 1er décembre 2026 : les pages anglaises partageaient les images de partage françaises (og:image, twitter:image et
// image du JSON-LD). Au build, une page en lang="en" reçoit la version anglaise de la même image (fichier -en.jpg posé
// à la racine), sans toucher au fichier source : les carnets et le journal datés gardent leur texte intact.
const IMAGES = ['og-image', 'og-amont', 'og-intermediaire', 'og-petrochimie', 'og-aval', 'og-ingenierie-services',
  'og-technologies', 'og-transition-energetique', 'og-academie'];
const VERSION = '20261217';
const pattern = new RegExp(`(https://enertchad\\.com/)(${IMAGES.join('|')})\\.jpg(?:\\?v=[\\w.-]+)?`, 'g');

// 3 décembre 2026 : les pages françaises et arabes citaient ces images sans numéro de version (carnets, communiqués)
// ou avec un numéro ancien ; X gardait donc l'image du 24 novembre en mémoire, anciens noms de segments compris.
// Au build, toute page reçoit le numéro de version courant, dans sa langue ; le fichier source n'est pas touché.
// 17 décembre 2026 : les 18 images refaites (société nouvellement constituée, filiale STIM SA, adresses actuelles des
// pages, sans sous-marque) ; numéro de version relevé pour que les réseaux rechargent l'image.
export function withEnShareImages(html) {
  const language = html.match(/<html\b[^>]*\blang=["']([^"']+)/i)?.[1] || '';
  const suffix = /^en\b/i.test(language) ? '-en' : '';
  return html.replace(pattern, (_, origin, name) => `${origin}${name}${suffix}.jpg?v=${VERSION}`);
}

export const EN_SHARE_IMAGES = IMAGES;
