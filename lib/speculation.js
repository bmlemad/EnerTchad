// 17 décembre 2026 (DG, « Next » sur la proposition 1) : navigation instantanée.
// Le navigateur précharge la page d'un lien interne quand le visiteur s'apprête à le suivre
// (survol de 200 ms sur ordinateur, appui sur mobile). Préchargement du HTML seulement :
// aucun script de la page cible ne s'exécute avant le clic. Fichiers, formulaires, liens
// externes et adresses avec paramètres sont exclus. Navigateurs sans prise en charge : sans effet.
const RULES = {
  prefetch: [{
    where: { and: [
      { href_matches: '/*' },
      { not: { href_matches: ['/*.pdf', '/*.zip', '/*.xlsx', '/*.docx', '/*.xml', '/*.json', '/contact-received*'] } },
      { not: { selector_matches: '[download], [rel~="nofollow"], [target="_blank"], [data-no-prefetch]' } }
    ] },
    eagerness: 'moderate'
  }]
};
const TAG = '<script type="speculationrules" data-et-speculation>' + JSON.stringify(RULES) + '</script>';

export function withSpeculation(html) {
  if (!/<\/head>/i.test(html) || html.includes('data-et-speculation')) return html;
  return html.replace('</head>', TAG + '</head>');
}
