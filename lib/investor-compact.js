// 1er décembre 2026 (critique de design validée par le DG) : sur mobile, la page Investisseurs raccourcit sans rien retirer.
// Les six entrées de l'Investor Hub (doublées par la barre « Dans cette page ») passent en grille 2 × 3 avec leur titre seul,
// les chiffres « en bref » en grille 2 × 2, et l'agenda défile à l'horizontale.
// Ordinateur inchangé. Les descriptions des entrées restent dans le HTML (lecteurs d'écran, ordinateur).
const ROUTES = new Set(['/investisseurs', '/investisseurs-en']);
const P = 'html' + Array.from({ length: 30 }, (_, i) => `:not(#ic${i})`).join('') + ' body main.ppl';
const STYLE = `<style id="investor-compact-css">@media (max-width:760px){${[
  `${P} #hub .pp-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}`,
  `${P} #hub .pp-grid>.pp-cell{padding:14px!important;min-height:44px}`,
  `${P} #hub .pp-grid>.pp-cell>small{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}`,
  `${P} #ambition-bref .pp-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}`,
  `${P} #agenda .pp-grid{display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px!important;padding-bottom:10px;align-items:stretch}`,
  `${P} #agenda .pp-grid>.pp-cell{flex:0 0 78%;scroll-snap-align:start}`,
].join('')}}</style>`;

export function withInvestorCompact(html) {
  if (html.includes('id="investor-compact-css"')) return html;
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  if (!ROUTES.has(route)) return html;
  return html.replace('</main>', `${STYLE}</main>`);
}
