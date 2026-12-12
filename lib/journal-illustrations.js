const library = {
  'supervision-numerique': ['20261125', 'Surveillance d’équipements depuis une salle de contrôle', 'Equipment monitoring from a control room', 0.46],
  transport: ['20261117', 'Camion-citerne près d’un terminal de stockage au Sahel', 'Tanker truck beside a storage terminal in the Sahel', 0.62],
  petrochemicals: ['20261117', 'Unité de transformation pétrochimique dans un paysage sahélien', 'Petrochemical processing unit in a Sahel landscape', 0.58],
  upstream: ['20261117', 'Appareil de forage sur une plaine sahélienne', 'Drilling rig on a Sahel plain', 0.68],
  'eau-production': ['20261204', 'Installation de traitement de l’eau de production', 'Produced-water treatment installation', 0.55],
  refining: ['20261117', 'Unité de raffinage modulaire dans un paysage sahélien', 'Modular refining unit in a Sahel landscape', 0.6],
  engineering: ['20261117', 'Maquette industrielle et plans sur une table de travail', 'Industrial scale model and engineering drawings on a worktable', 0.62],
  'formation-talents': ['20261125', 'Formatrice et stagiaires autour d’un banc industriel', 'Instructor and trainees at an industrial training bench', 0.6],
  'projet-modulaire': ['20261125', 'Installation industrielle modulaire au Sahel', 'Modular industrial installation in the Sahel', 0.66],
  'inspection-hse': ['20261125', 'Techniciens en équipement de protection inspectant des installations industrielles', 'Technicians in protective equipment inspecting an industrial facility', 0.66],
  gpl: ['20261204', 'Point d’échange de bouteilles GPL en espace ventilé', 'LPG cylinder exchange point in a ventilated area', 0.5],
  methane: ['20261204', 'Inspection de vannes avec une caméra de détection de gaz', 'Valve inspection using a gas imaging camera', 0.52],
  transition: ['20261117', 'Panneaux solaires et équipements de stockage électrique', 'Solar panels and electrical storage equipment', 0.66],
  'station-service': ['20261125', 'Station-service dans un paysage sahélien', 'Service station in a Sahel landscape', 0.52],
  tchadium: ['20261204', 'Concept de station du réseau EnerTchad', 'Concept for an EnerTchad network station', 0.5],
  'station-mobile': ['20261204', 'Unité de distribution de carburant sur châssis mobile', 'Fuel dispensing unit on a mobile chassis', 0.52],
  'communautes-eau': ['20261125', 'Installation solaire d’alimentation en eau', 'Solar-powered water supply installation', 0.58]
};

export const journalImageDirectory = 'assets/img/carnets-20261211';
export const journalWidths = [640, 960];
export const journalImageBudget = 70000;
export const journalIllustrations = Object.entries(library).map(([name, [collection, , , focus]]) =>
  ({ name, source: `assets/img/collection-${collection}/${name}-1400.webp`, focus }));

const styles = `<style data-carnet-illustrations>
@layer et-verre {
  .im-journal[data-carnet-frame]::before,.im-journal[data-carnet-frame]::after{display:none}
  .im-journal[data-carnet-frame]{background:#0b1220}
  .im-journal[data-carnet-frame] .journal-visual figcaption a{color:#f1f3f6!important;-webkit-text-fill-color:currentColor!important}
  .im-journal[data-carnet-frame] .im-jin{padding-block:clamp(24px,4vw,48px)!important}
  .im-journal[data-carnet-frame] .journal-visual img{position:static!important;inset:auto!important;width:100%!important;height:auto!important;pointer-events:auto;aspect-ratio:16/10}
}
.journal-visual{box-sizing:border-box;max-width:860px;margin:0 auto;padding:0 clamp(16px,4vw,24px)}
.journal-visual picture,.journal-visual img{display:block;width:100%;height:auto}
.journal-visual img{aspect-ratio:16/10;object-fit:cover;border-radius:12px}
.journal-visual figcaption{margin:8px 0 0;font-size:.75rem;line-height:1.55}
.im-journal[data-carnet-frame] .journal-visual figcaption{color:#f1f3f6}
.journal-visual figcaption a{color:inherit;text-decoration:underline;text-underline-offset:.18em}
</style>`;

const articleScene = /(<section\b[^>]*class="im-scene im-journal"[^>]*>)(<picture\b[^>]*>[\s\S]*?<\/picture>|<img\b[^>]*>)/;
const mobileFigure = /<figure\b[^>]*data-et-mobile-station-concept[^>]*>[\s\S]*?<\/figure>/;
const creditBlock = /<div\b[^>]*data-et-image-credit[^>]*>[\s\S]*?<\/div>/;

function figure(name, en, scene) {
  const [collection, fr, english] = library[name];
  const url = '/' + journalImageDirectory + '/' + name;
  const srcset = format => journalWidths.map(width => `${url}-${width}.${format} ${width}w`).join(', ');
  const sizes = '(min-width: 860px) 812px, 94vw';
  const label = en ? 'Conceptual illustration · No actual EnerTchad facility depicted' : 'Illustration de synthèse · Aucune installation réelle d’EnerTchad représentée';
  return `<figure class="journal-visual" data-journal-visual="${name}"${scene ? '' : ' data-et-mobile-station-concept'}><picture><source type="image/avif" srcset="${srcset('avif')}" sizes="${sizes}"><img${scene ? ' class="im-bg"' : ''} src="${url}-960.webp" srcset="${srcset('webp')}" sizes="${sizes}" alt="${en ? english : fr}" width="960" height="600" loading="lazy" decoding="async"></picture><figcaption><a href="/credits-photos${en ? '-en' : ''}#collection-${collection}">${label}</a></figcaption></figure>`;
}

export function withJournalIllustrations(html) {
  const lang = html.match(/<html\b[^>]*lang="(fr|en)"/)?.[1];
  if (!lang || html.includes('data-carnet-frame') || !html.includes('id="et-immersif-journal"')) return html;
  let hasVisual = false;
  const out = html.replace(articleScene, (scene, opening, picture) => {
    const name = picture.match(/\bsrc="\/assets\/img\/collection-\d+\/([a-z-]+)-1400\.webp"/)?.[1];
    if (!name || !Object.hasOwn(library, name)) return scene;
    hasVisual = true;
    return opening.replace('<section ', '<section data-carnet-frame ') + figure(name, lang === 'en', true);
  });
  if (!hasVisual) return html;
  return out.replace(creditBlock, '').replace(mobileFigure, () => figure('station-mobile', lang === 'en', false))
    .replace('</head>', styles + '</head>');
}
