// 25 décembre 2026 (audit d'accessibilité, choix du DG) : un aria-label posé sur un <div> sans rôle n'est pas lu par les
// lecteurs d'écran (élément générique, nom interdit par ARIA 1.2 ; axe-core : aria-prohibited-attr). Le cas touchait
// 104 blocs sur une centaine de pages : pied « réseaux sociaux » (.et-soc-foot, y compris les pages figées du journal),
// clés de lecture (.et-evidence-strip), grilles d'accès rapide (.pp-grid), légendes. Chacun reçoit role="group" à l'export,
// ce qui fait annoncer son nom sans changer son rendu. Les listes (<ul>, <ol>) gardent leur rôle implicite, qui admet un nom.
// Idempotent.
const DIV_LABELLED = /<div\b(?![^>]*\brole=)([^>]*\baria-label="[^"]*"[^>]*)>/gi;

export function withAriaGroups(html) {
  if (typeof html !== 'string' || !html.includes('aria-label=')) return html;
  return html.replace(DIV_LABELLED, (all, attrs) => `<div role="group"${attrs}>`);
}
