// 18 décembre 2026 (DG, « Oui appliquer » sur l'audit OFS, recommandation R3) :
// données structurées. L'organisation EnerTchad S.A. déclare sa filiale STIM SA
// (subOrganization), et la page des services parapétroliers décrit le service
// avec STIM SA comme prestataire (décision du 17 décembre : OFS portés par STIM SA).
// Le texte reprend des formulations déjà validées ; rien n'est ajouté au texte visible.
const ORG_ANCHOR = '"@id":"https://enertchad.com/#organization","name":"EnerTchad S.A.","legalName":"EnerTchad S.A.",';
const STIM_ID = 'https://enertchad.com/stim#organization';
const SUB = '"subOrganization":' + JSON.stringify({
  '@type': 'Organization',
  '@id': STIM_ID,
  name: 'STIM SA',
  legalName: 'STIM SA (Société des Technologies Industrielles et de Maintenance)',
  url: 'https://enertchad.com/stim',
  address: { '@type': 'PostalAddress', addressLocality: 'N’Djamena', addressCountry: 'TD' }
}) + ',';

const SERVICE = {
  fr: {
    url: 'https://enertchad.com/amont/services-ep',
    name: 'Services parapétroliers (OFS)',
    description: 'Huit services parapétroliers intégrés visés sous un seul contrat, qui seraient portés par STIM SA, filiale à 100 % d’EnerTchad, et proposés aux opérateurs du Tchad.',
    lang: 'fr'
  },
  en: {
    url: 'https://enertchad.com/amont/services-ep-en',
    name: 'Oilfield services (OFS)',
    description: 'Eight integrated oilfield services targeted under a single contract, which would be carried by STIM SA, a wholly owned EnerTchad subsidiary, and offered to operators in Chad.',
    lang: 'en'
  }
};

function serviceTag(s) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': s.url + '#service',
    name: s.name,
    serviceType: 'Oilfield services',
    description: s.description,
    inLanguage: s.lang,
    url: s.url,
    provider: { '@id': STIM_ID },
    brand: { '@id': 'https://enertchad.com/#organization' },
    areaServed: { '@type': 'Country', name: 'Tchad' }
  };
  return '<script type="application/ld+json" data-et-ofs-service>' + JSON.stringify(data) + '</script>';
}

export function withStimSchema(html) {
  if (html.includes(ORG_ANCHOR) && !html.includes('"subOrganization"')) {
    html = html.replace(ORG_ANCHOR, ORG_ANCHOR + SUB);
  }
  if (!html.includes('data-et-ofs-service') && /<\/head>/i.test(html)) {
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const s = canon === SERVICE.fr.url ? SERVICE.fr : canon === SERVICE.en.url ? SERVICE.en : null;
    if (s) html = html.replace('</head>', serviceTag(s) + '</head>');
  }
  return html;
}
