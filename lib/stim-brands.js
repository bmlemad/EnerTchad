// 1er décembre 2026 (décision du DG) : TchadiTech devient EnerTech, toujours marque de STIM SA ; le bandeau rappelle l’ancien nom.
// 30 novembre 2026 (décision du DG) : les marques GreenTech et TchadiTech sont transférées à STIM SA,
// Société des Technologies Industrielles et de Maintenance (N’Djamena, stim365.com). Les pages restent
// en ligne ; un bandeau suit le héros (id="top-pole") et le sur-titre « Fonction technique » est remplacé.
const site = '<a href="https://www.stim365.com" rel="noopener" target="_blank">stim365.com</a>';
const fr = (brand, what, former) => `<section id="stim-marque" class="pp-mist pp-compact" aria-labelledby="stim-marque-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><p class="pp-k">${brand} · Une marque de STIM SA</p><h2 id="stim-marque-title">${brand} est désormais une marque de notre partenaire STIM SA.</h2><p>EnerTchad a transféré la marque ${former || brand} à son partenaire STIM SA, Société des Technologies Industrielles et de Maintenance, basée à N’Djamena${former ? `, qui la porte aujourd’hui sous le nom ${brand}` : ''}. ${what} sont désormais portés par STIM SA, au service des cinq segments d’EnerTchad. Site de STIM SA : ${site}.</p></div></div></section>`;
const en = (brand, what, former) => `<section id="stim-marque" class="pp-mist pp-compact" aria-labelledby="stim-marque-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><p class="pp-k">${brand} · A STIM SA brand</p><h2 id="stim-marque-title">${brand} is now a brand of our partner STIM SA.</h2><p>EnerTchad has transferred the ${former || brand} brand to its partner STIM SA, Société des Technologies Industrielles et de Maintenance, based in N’Djamena${former ? `, which today carries it under the name ${brand}` : ''}. ${what} are now carried by STIM SA, serving EnerTchad’s five segments. STIM SA website: ${site}.</p></div></div></section>`;
const GFR = fr('GreenTech', 'La durabilité, la transition énergétique et la performance environnementale présentées ici');
const TFR = fr('EnerTech', 'Les technologies, les données et les outils présentés ici', 'TchadiTech');
const GEN = en('GreenTech', 'The sustainability, energy-transition and environmental-performance capabilities shown here');
const TEN = en('EnerTech', 'The technologies, data and tools shown here', 'TchadiTech');
const blocks = {
  '/greentech': [GFR, 'fr'], '/pole-greentech-en': [GEN, 'en'],
  '/enertech': [TFR, 'fr'], '/enertech/outils': [TFR, 'fr'],
  '/pole-enertech-en': [TEN, 'en'], '/enertech/outils-en': [TEN, 'en'],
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
  const brand = /enertech/.test(route) ? 'EnerTech' : 'GreenTech';
  head = entry[1] === 'fr'
    ? head.replace('Fonction technique · au service des cinq segments', `${brand} · marque de STIM SA`)
    : head.replace('Technical function · serving the five segments', `${brand} · a STIM SA brand`);
  return html.slice(0, hero) + head + '</header>' + entry[0] + html.slice(end + 9);
}
