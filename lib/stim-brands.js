// 14 décembre 2026 (décision du DG) : plus de sous-marques sur le site ; le bandeau présente l’activité portée par STIM SA, sans nom de marque.
// 1er décembre 2026 (décision du DG) : TchadiTech devient EnerTech, toujours marque de STIM SA ; le bandeau rappelle l’ancien nom.
// 30 novembre 2026 (décision du DG) : les marques GreenTech et TchadiTech sont transférées à STIM SA,
// Société des Technologies Industrielles et de Maintenance (N’Djamena, stim365.com). Les pages restent
// en ligne ; un bandeau suit le héros (id="top-pole") et le sur-titre « Fonction technique » est remplacé.
// 17 décembre 2026 (décision du DG) : STIM SA devient filiale à 100 % d’EnerTchad ; son site est hébergé sur enertchad.com/stim (stim365.com ne répond plus).
const siteFr = '<a href="/stim/">enertchad.com/stim</a>';
const siteEn = '<a href="/stim-en">enertchad.com/stim-en</a>';
const fr = (label, what) => `<section id="stim-marque" class="pp-mist pp-compact" aria-labelledby="stim-marque-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><p class="pp-k">${label} · Avec notre filiale STIM SA</p><h2 id="stim-marque-title">${label} : une activité portée par notre filiale STIM SA.</h2><p>${what} par STIM SA, Société des Technologies Industrielles et de Maintenance, filiale à 100 % d’EnerTchad basée à N’Djamena, au service des activités du groupe. Présentation de STIM SA : ${siteFr}.</p></div></div></section>`;
const en = (label, what) => `<section id="stim-marque" class="pp-mist pp-compact" aria-labelledby="stim-marque-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><p class="pp-k">${label} · With our subsidiary STIM SA</p><h2 id="stim-marque-title">${label}: an activity carried by our subsidiary STIM SA.</h2><p>${what} are carried by STIM SA, Société des Technologies Industrielles et de Maintenance, a wholly owned EnerTchad subsidiary based in N’Djamena, serving the group’s activities. About STIM SA: ${siteEn}.</p></div></div></section>`;
const GFR = fr('Durabilité', 'La durabilité, la transition énergétique et la performance environnementale présentées ici sont portées');
const TFR = fr('Technologies', 'Les technologies, les données et les outils présentés ici sont portés');
const GEN = en('Sustainability', 'The sustainability, energy-transition and environmental-performance capabilities shown here');
const TEN = en('Technology', 'The technologies, data and tools shown here');
const blocks = {
  // 17 décembre 2026 (décision du DG) : la Durabilité passe à AfrikSafe (contrat signé, ESG complet) ; plus de bandeau STIM sur ces pages.
  '/technologies': [TFR, 'fr'], '/technologies/outils': [TFR, 'fr'],
  '/technologies-en': [TEN, 'en'], '/technologies/outils-en': [TEN, 'en'],
};
export function withStimBrands(html) {
  if (html.includes('id="stim-marque"')) return html;
  const route = html.match(/<link[^>]*rel="canonical"[^>]*href="https:\/\/enertchad.com([^"]*)"/)?.[1]?.replace(/\/$/, '');
  const entry = blocks[route];
  if (!entry) return html;
  const hero = html.search(/<header\b[^>]*\bid="top-pole"/);
  if (hero < 0) return html;
  const end = html.indexOf('</header>', hero);
  if (end < 0) return html;
  let head = html.slice(hero, end);
  const tech = /technologies/.test(route);
  head = entry[1] === 'fr'
    ? head.replace('Fonction technique · au service de toutes les activités', `${tech ? 'Technologies' : 'Durabilité'} · avec notre filiale STIM SA`)
    : head.replace('Technical function · serving all activities', `${tech ? 'Technology' : 'Sustainability'} · with our subsidiary STIM SA`);
  return html.slice(0, hero) + head + '</header>' + entry[0] + html.slice(end + 9);
}
