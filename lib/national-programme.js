// Align the three French public pages with the national programme on the home page.
const CHAIN = `<section id="chaine-integree" class="pp-mist" aria-labelledby="chaine-integree-titre">
<div class="pp-wrap"><div class="pp-head"><h2 id="chaine-integree-titre">Une chaîne énergétique intégrée en cinq pôles</h2>
<p class="pp-lead">EnerTchad prépare au Tchad cinq pôles complémentaires pour répondre aux besoins du marché national.</p></div>
<div class="pp-prose pp-prose-w"><div class="pp-grid">
<article class="pp-cell"><p class="pp-k">01 · Produire</p><h3><a href="/amont/">Exploration &amp; Production</a></h3><p>Évaluer les bassins et les opportunités de l’amont pétrolier, caractériser les ressources et maîtriser les risques. Les études se réfèrent aux principes de classification SPE-PRMS, aux référentiels HSE de l’IOGP et au cadre de suivi du méthane OGMP 2.0. Les projets restent soumis aux études, autorisations et partenariats.</p></article>
<article class="pp-cell"><p class="pp-k">02 · Transporter</p><h3><a href="/intermediaire/">Transport &amp; Logistique</a></h3><p>Structurer les corridors, sécuriser les flux, organiser le comptage et les stocks tampons pour renforcer la continuité logistique au Tchad. Les projets restent soumis aux études et aux autorisations.</p></article>
<article class="pp-cell"><p class="pp-k">03 · Raffiner, transformer</p><h3><a href="/petrochimie/">Raffinage &amp; Pétrochimie</a></h3><p>Valoriser les hydrocarbures au Tchad et évaluer les dérivés industriels sur des bases technico-économiques. La première mini-raffinerie modulaire est envisagée à <a href="/aval/rig-rig">Rig-Rig</a>, avec une capacité indicative pouvant atteindre 2 000 b/j par train, sous réserve des études, des autorisations et des financements.</p></article>
<article class="pp-cell"><p class="pp-k">04 · Distribuer, vendre</p><h3><a href="/aval/">Distribution &amp; Commercialisation</a></h3><p>Structurer par étapes l’approvisionnement des clients professionnels et la distribution de carburants et de produits énergétiques, avec contrôle qualité et traçabilité.</p></article>
<article class="pp-cell"><p class="pp-k">05 · Développer</p><h3><a href="/ingenierie-services">Ingénierie &amp; Services</a></h3><p>Préparer les études de faisabilité, l’intégrité des actifs, l’appui technique et la maîtrise des risques HSE et méthane. Le cadre de travail s’appuie sur le droit OHADA, SYSCOHADA et IFRS, les principes de l’ITIE et les références ISO 37001, IOGP et OGMP 2.0.</p></article>
</div></div></div></section>`;
const TERRITORY_STATUS = "<div class=\"pp-box\"><strong>Statut d’EnerTchad.</strong> EnerTchad est une société privée de droit OHADA en constitution, avec un capital fondateur réuni de 100 M FCFA. Aucun actif industriel d’EnerTchad n’est en exploitation. Les capacités et implantations envisagées sont des cibles à valider. Les infrastructures décrites comme existantes relèvent d’opérateurs tiers et sont documentées par les sources publiques.</div>";
const MAP_CAPTION = "<figcaption>Carte stylisée, positions indicatives. La page décrit Doba, Bongor, Doséo, Salamat, Termit, le Lac Tchad et Sédigui, Djermaya et Rig-Rig.</figcaption>";
const RIG_RIG_SCOPE = "Première implantation envisagée par EnerTchad, avec un objectif indicatif pouvant atteindre 2 000 b/j par train, sous réserve des études, autorisations et financements.";
const LOCAL_TARGETS = "<div class=\"pp-prose pp-prose-w\"><p>EnerTchad vise 80 % de personnel tchadien au fil du développement opérationnel et 80 % d’achats sourcés au Tchad à l’horizon 2030. La formation technique, le transfert de savoir-faire et le référencement des fournisseurs doivent accompagner ces objectifs, qui restent à mesurer.</p>";
const RIG_RIG_IMPACT = "<a href=\"/aval/rig-rig\">Rig-Rig</a> est la première implantation envisagée pour une mini-raffinerie modulaire. La capacité est indicative. Le projet reste soumis aux études, aux autorisations et aux financements.";
const ENERGY_TARGETS = "<p class=\"pp-lead\">Le maillage visé à terme comprend trois hubs-dépôts et douze stations fixes, dans la trajectoire qui suit la première unité modulaire envisagée à Rig-Rig. Chaque étape dépend des études, des autorisations réglementaires et des financements.</p>";
const IMPACT_FRAMEWORK = "<div class=\"pp-grid\"><article class=\"pp-cell\"><h3>Intégrité, transparence et gouvernance</h3><p>EnerTchad conçoit son cadre selon le droit OHADA, les références comptables SYSCOHADA et IFRS, les principes de transparence de l’ITIE et les pratiques d’intégrité inspirées d’ISO 37001.</p></article><article class=\"pp-cell\"><h3>Sécurité des procédés et maîtrise du méthane</h3><p>Les référentiels HSE de l’IOGP et le cadre OGMP 2.0 guident la préparation du suivi des risques et des émissions de méthane. Les faits publiés, les objectifs et les jalons à l’horizon 2030 sont distingués dans le suivi.</p></article></div>";

const FAQ = [
  [
    1,
    "Quel est le statut juridique d’EnerTchad ?",
    "<p>EnerTchad est une société anonyme privée de droit OHADA en cours de constitution à N’Djamena. Son capital fondateur réuni est de 100 M FCFA. Il s’agit d’une société à capitaux privés tchadiens. Aucun actif industriel d’EnerTchad n’est en exploitation à ce stade.</p>",
    "EnerTchad est une société anonyme privée de droit OHADA en cours de constitution à N’Djamena. Son capital fondateur réuni est de 100 M FCFA. Il s’agit d’une société à capitaux privés tchadiens. Aucun actif industriel d’EnerTchad n’est en exploitation à ce stade."
  ],
  [
    6,
    "Une souscription publique est-elle ouverte ?",
    "<p>Aucune souscription publique n’est ouverte. Les échanges avec les partenaires, opérateurs, fournisseurs et investisseurs qualifiés s’inscrivent dans un cadre légal et documenté. Les modalités d’une éventuelle ouverture seront publiées après validation des autorités compétentes.</p>",
    "Aucune souscription publique n’est ouverte. Les échanges avec les partenaires, opérateurs, fournisseurs et investisseurs qualifiés s’inscrivent dans un cadre légal et documenté. Les modalités d’une éventuelle ouverture seront publiées après validation des autorités compétentes."
  ],
  [
    10,
    "Quelle est la marque institutionnelle du groupe ?",
    "<p>EnerTchad est la marque institutionnelle qui porte le site et le programme intégré. Les activités s’organisent autour de cinq pôles.</p><ul><li><a href=\"/amont/\">01 · Produire — Exploration &amp; Production</a></li><li><a href=\"/intermediaire/\">02 · Transporter — Transport &amp; Logistique</a></li><li><a href=\"/petrochimie/\">03 · Raffiner, transformer — Raffinage &amp; Pétrochimie</a></li><li><a href=\"/aval/\">04 · Distribuer, vendre — Distribution &amp; Commercialisation</a></li><li><a href=\"/ingenierie-services\">05 · Développer — Ingénierie &amp; Services</a></li></ul>",
    "EnerTchad est la marque institutionnelle qui porte le site et le programme intégré. Les cinq pôles sont 01 · Produire — Exploration & Production; 02 · Transporter — Transport & Logistique; 03 · Raffiner, transformer — Raffinage & Pétrochimie; 04 · Distribuer, vendre — Distribution & Commercialisation; 05 · Développer — Ingénierie & Services."
  ],
  [
    14,
    "Où se situe la première mini-raffinerie modulaire envisagée ?",
    "<p>La première implantation cible est envisagée à <a href=\"/aval/rig-rig\">Rig-Rig</a>. L’objectif indicatif peut atteindre 2 000 b/j par train. Le projet reste soumis aux études technico-économiques, aux autorisations et à la structuration financière.</p>",
    "La première implantation cible est envisagée à Rig-Rig . L’objectif indicatif peut atteindre 2 000 b/j par train. Le projet reste soumis aux études technico-économiques, aux autorisations et à la structuration financière."
  ],
  [
    16,
    "Sur quels référentiels s’appuie EnerTchad ?",
    "<p>Le cadre de gouvernance et les méthodes de travail d’EnerTchad s’appuient sur OHADA, SYSCOHADA / IFRS, ITIE, ISO 37001, IOGP et OGMP 2.0. Il s’agit de références de préparation et de suivi. Une certification par un organisme tiers exige une démarche formelle distincte.</p>",
    "Le cadre de gouvernance et les méthodes de travail d’EnerTchad s’appuient sur OHADA, SYSCOHADA / IFRS, ITIE, ISO 37001, IOGP et OGMP 2.0. Il s’agit de références de préparation et de suivi. Une certification par un organisme tiers exige une démarche formelle distincte."
  ]
];

export function editSection(html, id, edit) {
  return html.replace(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?</section>`), edit);
}

function territory(html) {
  const intro = html.replace(/<div class="pp-box"><strong>Deux sortes d’informations\.<\/strong>[\s\S]*?<\/div>/, TERRITORY_STATUS)
    .replace('<a href="#carte">Carte du territoire</a>', '<a href="#chaine-integree">Les cinq pôles</a><a href="#carte">Carte du territoire</a>')
    .replace('<section id="carte" aria-labelledby="pg-h1">', CHAIN + '<section id="carte" aria-labelledby="pg-h1">');
  const map = editSection(intro, 'carte', block => block.replace('<figcaption>Carte stylisée, positions indicatives.</figcaption>', MAP_CAPTION));
  return editSection(map, 'infrastructures', block => block.replace('Trains modulaires jusqu’à 2 000 b/j ; rien n’est construit.', RIG_RIG_SCOPE));
}

function communities(html) {
  const economy = editSection(html, 'contenu-local', block =>
    block.replace(/<div class="pp-prose pp-prose-w"><p>[^<]*(?:<b>[^<]*<\/b>)?[^<]*<\/p>/, LOCAL_TARGETS));
  const industry = editSection(economy, 'industrialisation', block =>
    block.replace('Mini-raffinerie modulaire ; première implantation retenue : Rig-Rig.', RIG_RIG_IMPACT));
  const energy = editSection(industry, 'securite-energetique', block =>
    block.replace(/<p class="pp-lead">[\s\S]*?<\/p>/, ENERGY_TARGETS).replace('12 stations, 23 provinces', '12 stations fixes'));
  return editSection(energy, 'preuves', block => block.replace('<div class="pp-prose pp-prose-w"><p>',
    '<div class="pp-prose pp-prose-w">' + IMPACT_FRAMEWORK + '<p>'));
}

export function updateProgrammeFaq(html, entries) {
  for (const [index, title, answerHtml] of entries) {
    const id = String(index).padStart(2, '0');
    html = html.replace(new RegExp(`(<details id="q${id}"[^>]*>)[\\s\\S]*?</details>`), `$1<summary><span>${id}</span> ${title}</summary><div>${answerHtml}</div></details>`);
  }
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (tag, open, data, close) => {
    if (!data.includes('"FAQPage"')) return tag;
    const parsed = JSON.parse(data);
    const faq = (Array.isArray(parsed) ? parsed : [parsed]).find(node => node['@type'] === 'FAQPage');
    if (!faq) return tag;
    for (const [index, name, , answer] of entries) {
      faq.mainEntity[index - 1].name = name;
      faq.mainEntity[index - 1].acceptedAnswer.text = answer;
    }
    return open + JSON.stringify(parsed) + close;
  });
}

export function withNationalProgramme(html) {
  const canonical = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  if (canonical === '/tchad') return territory(html);
  if (canonical === '/communautes') return communities(html);
  if (canonical === '/faq') return updateProgrammeFaq(html, FAQ);
  return html;
}
