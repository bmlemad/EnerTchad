// 28 novembre 2026 (inspection visuelle) : les liens d’action .pp-link reçoivent déjà une flèche par le style (::after).
// Une flèche tapée en fin de texte s’affichait en double (« … → → », 38 pages). Elle est retirée de la page publiée ;
// les fichiers sources (dont les communiqués) restent inchangés.
export function withSingleLinkArrow(html) {
  return html.replace(/(<a\b[^>]*\bclass="[^"]*\bpp-link\b[^"]*"[^>]*>)((?:(?!<\/a>)[\s\S])*?)(?:\s|&nbsp;| )*(?:→|&rarr;|&#8594;)(?:\s|&nbsp;)*<\/a>/g, '$1$2</a>');
}
