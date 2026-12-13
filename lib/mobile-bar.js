// 13 décembre 2026 (signalement du DG : « certaines pages n'ont pas de menus du bas ») : sur téléphone, les deux
// outils (Calculateur du baril additionnel, Configurateur de service intégré) n'avaient pas la barre du bas #nezBar
// (Accueil, Activités, Contact) : leurs gabarits n'ont ni la barre ni bundle_core_a1.css qui la met en forme. Au build,
// une page sans barre du bas en reçoit une, avec les liens et icônes du site principal, mise en forme par une feuille
// autonome (assets/chrome/nezbar-autonome.css). L'Atlas et l'Espace clients gardent désormais la leur
// (scripts/next/subsites.mjs) ; les pages arabes ont déjà #arBar (lib/ar-nav.js). Idempotent.
const ICON = {
  home: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>',
  list: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
  mail: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16v16H4zM4 8l8 5 8-5"/></svg>'
};
const BARS = {
  fr: ['Navigation rapide mobile', [['/', 'Accueil', 'home'], ['/nos-activites', 'Activités', 'list'], ['/contact#ctForm', 'Contact', 'mail']]],
  en: ['Quick mobile navigation', [['/index-en', 'Home', 'home'], ['/nos-activites-en', 'Activities', 'list'], ['/contact-en#ctForm', 'Contact', 'mail']]]
};
const LINK = '<link rel="stylesheet" id="nezbar-autonome" href="/assets/chrome/nezbar-autonome.css">';

export function withMobileBar(html) {
  // Les pages arabes ont déjà leur propre barre du bas (#arBar, lib/ar-nav.js) : elles ne changent pas.
  if (html.includes('id="nezBar"') || html.includes('id="arBar"') || !html.includes('</body>')) return html;
  if (/<meta[^>]+http-equiv="refresh"/i.test(html)) return html; // pages de redirection
  const lang = (html.match(/<html\b[^>]*\blang="([a-z]{2})/i)?.[1] || 'fr').toLowerCase();
  // Seules les pages du site au gabarit « industrial » (les deux outils) la reçoivent : ni les maquettes affichées
  // en cadre (maquette-rig-rig), ni les pages d'une autre langue (contact-received-ar).
  if (!BARS[lang] || !/<html\b[^>]*\bdata-et-modern=/.test(html)) return html;
  const [label, links] = BARS[lang];
  const bar = `<nav id="nezBar" class="nez-auto" aria-label="${label}">` + links.map(([href, text, icon]) =>
    `<a href="${href}" aria-label="${text}">${ICON[icon]}<span class="et-mobile-label-long" aria-hidden="true">${text}</span></a>`).join('') + '</nav>';
  // le gabarit du configurateur n'a pas de </head> explicite : la feuille se pose alors avant <body>.
  const head = html.includes('</head>') ? html.replace('</head>', LINK + '</head>') : html.replace(/<body\b/, LINK + '<body');
  return head.replace(/<\/body>(?![\s\S]*<\/body>)/, bar + '</body>');
}
