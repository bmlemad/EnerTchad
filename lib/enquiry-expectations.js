const languageByContact = { '/contact': 'fr', '/contact-en': 'en', '/ar-contact': 'ar' };
const notice = {
  fr: 'Ce formulaire ouvre un premier échange. Pour un approvisionnement, le prix, les volumes et la livraison restent à confirmer dans une offre écrite. Pour un investissement, la démarche se poursuit sur dossier séparé.',
  en: 'This form starts a conversation. For supply, price, volumes and delivery remain subject to confirmation in a written offer. Investment discussions proceed through a separate documented process.',
  ar: 'تتيح هذه الاستمارة بدء التواصل. وتُحدَّد الأسعار والكميات وشروط التسليم في عرض مكتوب عند توفره. وتُتابَع طلبات الاستثمار ضمن إجراءات منفصلة وموثّقة.'
};

const pageEdits = {
  '/clients': [
    ['Aperçu · société en constitution — commandes à l’ouverture commerciale, devis déjà possibles.',
      'Aperçu · société en constitution. Vous pouvez présenter votre besoin dès maintenant. Un chiffrage indicatif peut être communiqué après examen.'],
    ['Choisissez votre secteur pour retrouver les offres envisagées, les documents utiles et la demande adaptée.',
      'Choisissez votre secteur pour trouver les offres envisagées, les pièces utiles et le formulaire adapté. L’équipe examine le produit demandé, la zone de desserte et le calendrier avant de proposer une offre.']
  ],
  '/clients-en': [
    ['Preview · company in formation — orders at commercial opening, quotes already possible.',
      'Preview · company in formation. You can submit your requirements now. An indicative quote may be provided after review.'],
    ['Choose your sector to find the proposed offers, useful documents and the right enquiry.',
      'Choose your sector to find the proposed offers, useful documents and the relevant form. The team reviews the product, service area and timing before proposing an offer.']
  ],
  '/aval/distribution': [
    ['Aucune commande n’est ouverte à ce jour\u00a0; les demandes reçues avant l’ouverture commerciale donnent lieu à un devis indicatif.',
      'L’ouverture commerciale est à venir. Les demandes reçues à ce stade sont examinées au cas par cas. Un chiffrage indicatif peut être communiqué après examen du besoin, de la zone et des capacités.']
  ],
  '/aval/distribution-en': [
    ['No order is open to date; requests received before commercial launch result in an indicative quote.',
      'Commercial launch is still ahead. Requests submitted at this stage are reviewed individually. An indicative quote may be provided after assessing requirements, the service area and capacity.']
  ]
};

export function withEnquiryExpectations(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  for (const [before, after] of pageEdits[route] || []) html = html.replace(before, after);

  const lang = languageByContact[route];
  if (lang && !html.includes('id="ct-intake-status"')) {
    html = html.replace(/<form\b[^>]*id="ctForm"[^>]*>[\s\S]*?<\/form>/, form => {
      const description = '<p id="ct-intake-status">' + notice[lang] + '</p>';
      return form.replace(/^(<form[^>]*?)>/, (_, open) =>
        open.includes('aria-describedby=')
          ? open.replace(/aria-describedby="([^"]*)"/, 'aria-describedby="$1 ct-intake-status"') + '>'
          : open + ' aria-describedby="ct-intake-status">')
        .replace('<div class="et-form-grid">', description + '<div class="et-form-grid">');
    });
  }

  if (route === '/ar-aval' && !html.includes('data-et-ar-supply')) {
    html = html.replace(/<header\b[^>]*id="top-pole"[^>]*>[\s\S]*?<\/header>/, hero =>
      hero.replace('class="pp-btn pp-btn-light" href="/aval/"', 'class="pp-link pp-link-l" href="/aval/"')
        .replace('<div class="pp-actions">', '<div class="pp-actions"><a data-et-ar-supply class="pp-btn pp-btn-light" href="/ar-contact?profil=b2b#ctForm">قدّم طلب إمداد</a>'));
  }
  return html;
}
