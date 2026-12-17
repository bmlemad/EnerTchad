import { engineeringAssignments, engineeringAreas } from './qualified-enquiries.js';

const languageByContact = { '/contact': 'fr', '/contact-en': 'en', '/ar-contact': 'ar' };
const notice = {
  fr: 'Ce formulaire ouvre un premier échange. Pour un approvisionnement, le prix, les volumes et la livraison restent à confirmer dans une offre écrite. Pour un investissement, la démarche se poursuit sur dossier séparé.',
  en: 'This form starts a conversation. For supply, price, volumes and delivery remain subject to confirmation in a written offer. Investment discussions proceed through a separate documented process.',
  ar: 'تتيح هذه الاستمارة بدء التواصل. وتُحدَّد الأسعار والكميات وشروط التسليم في عرض مكتوب عند توفره. وتُتابَع طلبات الاستثمار ضمن إجراءات منفصلة وموثّقة.'
};

const publicProcurement = {
  fr: 'Pour un marché public, indiquez l’organisme, le besoin et, le cas échéant, la référence de la consultation. Déposez les offres et leurs pièces via le canal indiqué dans l’avis.',
  en: 'For a public procurement enquiry, include the organisation, the requirement and any consultation reference. Submit tenders and supporting documents through the channel specified in the notice.',
  ar: 'للاستفسار عن صفقة عمومية، اذكر اسم الجهة وحاجتها ورقم المرجع إن وُجد. تُودَع العروض ووثائقها عبر القناة المحدّدة في الإعلان.'
};

const pageEdits = {
  '/clients': [
    ['Aperçu · société nouvellement constituée — commandes à l’ouverture commerciale, devis déjà possibles.',
      'Aperçu · société nouvellement constituée. Vous pouvez présenter votre besoin dès maintenant. Un chiffrage indicatif peut être communiqué après examen.'],
    ['Choisissez votre secteur pour retrouver les offres envisagées, les documents utiles et la demande adaptée.',
      'Choisissez votre secteur pour trouver les offres envisagées, les pièces utiles et le formulaire adapté. L’équipe examine le produit demandé, la zone de desserte et le calendrier avant de proposer une offre.']
  ],
  '/clients-en': [
    ['Preview · newly incorporated company — orders at commercial opening, quotes already possible.',
      'Preview · newly incorporated company. You can submit your requirements now. An indicative quote may be provided after review.'],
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
  ],
  '/intermediaire/services': [
    ['href="/contact?profil=ep#ctForm">Discuter une évacuation', 'href="/contact?profil=ep&amp;activite=intermediaire&amp;service=transport#ctForm">Discuter d’un besoin de transport'],
    ['href="/contact">Réserver de la capacité', 'href="/contact?profil=ep&amp;activite=intermediaire&amp;service=depot#ctForm">Étudier un besoin de capacité'],
    ['href="/contact">Parler métrologie', 'href="/contact?profil=ep&amp;activite=intermediaire&amp;service=metrologie#ctForm">Discuter d’un besoin de métrologie']
  ],
  '/intermediaire/services-en': [
    ['href="/contact-en?profil=ep#ctForm">Discuss an evacuation', 'href="/contact-en?profil=ep&amp;activite=intermediaire&amp;service=transport#ctForm">Discuss a transport requirement'],
    ['href="/contact-en">Book capacity', 'href="/contact-en?profil=ep&amp;activite=intermediaire&amp;service=depot#ctForm">Discuss a capacity requirement'],
    ['href="/contact-en">Talk metrology', 'href="/contact-en?profil=ep&amp;activite=intermediaire&amp;service=metrologie#ctForm">Discuss a metering requirement']
  ]
};

const stationNetworkCopy = {
  '/aval/reseau': {
    contact: '/contact', ask: 'Poser une question sur les stations', partner: 'Devenir partenaire',
    map: 'Voir la carte du réseau cible', previousMap: 'Le réseau de stations EnerTchad, partout au Tchad.',
    mapTitle: 'Le réseau de stations EnerTchad envisagé au Tchad.',
    status: 'Le réseau de stations EnerTchad est en projet. EnerTchad n’exploite actuellement aucune station-service. La carte présente les implantations envisagées.'
  },
  '/aval/reseau-en': {
    contact: '/contact-en', ask: 'Ask about service stations', partner: 'Become a partner',
    map: 'View the planned network map', previousMap: 'The EnerTchad network, everywhere in Chad.',
    mapTitle: 'The planned EnerTchad station network in Chad.',
    status: 'The EnerTchad station network is planned. EnerTchad currently operates no service stations. The map shows proposed locations.'
  }
};

function withStationNetwork(html, copy) {
  const enquiry = `${copy.contact}?profil=particulier#ctForm`;
  return html.replaceAll(copy.previousMap, copy.mapTitle)
    .replace(/(<section id="reseau-carte"[^>]*>[\s\S]*?<h2 id="pp-h1">)[\s\S]*?(<\/h2>[\s\S]*?<\/p>)(<\/div>)/,
      `$1${copy.mapTitle}$2<p><a class="pp-link" href="${enquiry}">${copy.ask}</a></p>$3`)
    .replace(/<a\b[^>]*href="\/ar"[^>]*class="nx-langx"[^>]*>/, tag =>
      tag.replace('href="/ar"', 'href="/ar-aval#stations"'))
    .replace(/<header\b[^>]*id="top-pole"[^>]*>[\s\S]*?<\/header>/, hero => {
      const start = '<div class="pp-actions">';
      const actions = `<p id="station-status" class="pp-sublead">${copy.status}</p>${start}`
        + `<a class="pp-btn pp-btn-light" href="${enquiry}">${copy.ask}</a>`
        + `<a class="pp-link pp-link-l" href="#reseau-carte">${copy.map}</a>`
        + `<a class="pp-link pp-link-l" href="${copy.contact}?profil=partenariat#ctForm">${copy.partner}</a>`;
      return hero.replace(/<div class="pp-actions">[\s\S]*?<\/div>/, actions + '</div>');
    });
}

export function withEnquiryExpectations(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  for (const [before, after] of pageEdits[route] || []) html = html.replace(before, after);

  if (route === '/services-tiers' || route === '/services-tiers-en') {
    html = html.replace(/(href="\/contact(?:-en)?\?profil=)partenariat((?:&amp;|&)service=)/g, '$1ep$2');
  }

  const network = stationNetworkCopy[route];
  if (network && !html.includes('id="station-status"')) html = withStationNetwork(html, network);

  const lang = languageByContact[route];
  if (lang && !html.includes('id="ct-intake-status"')) {
    html = html.replace(/<form\b[^>]*id="ctForm"[^>]*>[\s\S]*?<\/form>/, form => {
      const description = '<p id="ct-intake-status">' + notice[lang] + '</p>'
        + '<p id="ct-public-guidance">' + publicProcurement[lang] + '</p>';
      return form.replace(/^(<form[^>]*?)>/, (_, open) =>
        open.includes('aria-describedby=')
          ? open.replace(/aria-describedby="([^"]*)"/, 'aria-describedby="$1 ct-intake-status"') + '>'
          : open + ' aria-describedby="ct-intake-status">')
        .replace('<div class="et-form-grid">', description + '<div class="et-form-grid">');
    });
  }

  if (route === '/ar-contact' && !html.includes('data-contact-profile="centrale-achat"')) {
    html = html.replace('<option value="Partnership">', '<option value="Central purchasing membership" data-contact-profile="centrale-achat">الانضمام إلى مركز المشتريات</option>'
      + '<option value="Purchasing enquiry" data-contact-profile="achats">استفسار إلى قسم المشتريات</option><option value="Partnership">');
    html = html.replace(/(<p id="ct-intake-status">[^<]*<\/p>)/, '$1<p id="ct-supplier-next">تراجع إينيرتشاد نشاط المورد ونطاق عرضه. وقد تطلب وثائق التسجيل والمراجع الفنية عند متابعة الطلب. ويُدرَس كل تعاون وفق احتياجات المشروع وقدرات الأطراف.</p>');
  }

  if (route === '/ar-contact' && !html.includes('id="candidature"')) {
    html = html.replace('<option value="Other">', '<option value="Application / Talent" data-contact-profile="talents">ترشّح أو استفسار عن التوظيف</option>'
      + '<option value="Press" data-contact-profile="presse">استفسار صحفي</option><option value="Other">');
    html = html.replace('<a class="pp-link" href="/ar-presse">فضاء الصحافة</a>',
      '<a class="pp-link" href="/ar-presse">فضاء الصحافة</a> · <a class="pp-link" href="/ar-contact?profil=presse#ctForm">أرسل استفسارًا صحفيًا</a>');
    html = html.replace('<div class="pp-cell"><div>باحث عن عمل</div><div>لا توظيف قبل استكمال التأسيس؛ الاهتمامات تُسجَّل عبر صفحة الوظائف الفرنسية. <a aria-label="الوظائف (FR) — باحث عن عمل" class="pp-link" href="/carrieres">الوظائف (FR)</a></div></div>',
      '<div class="pp-cell" id="candidature" style="scroll-margin-block-start:6rem"><div>الوظائف والترشّح</div><div>إينيرتشاد شركة حديثة التأسيس. يمكنك إبداء اهتمامك وذكر مجال عملك في نموذج الاتصال. يُتاح إرسال السيرة الذاتية عبر صفحة الوظائف.'
      + '<p><a class="pp-link" href="/ar-contact?profil=talents#ctForm">تواصل بشأن ترشّح</a> · <a class="pp-link" href="/carrieres">الوظائف بالفرنسية</a> · <a class="pp-link" href="/carrieres-en">الوظائف بالإنجليزية</a></p></div></div>');
  }

  if (route === '/ar-contact' && !html.includes('id="institutions"')) {
    html = html.replace('<option value="Partnership">', '<option value="Public contracts / Institutions (B2G)" data-contact-profile="b2g">المؤسسات والصفقات العمومية</option><option value="Partnership">');
    html = html.replace('<div class="pp-cell" id="candidature"', '<div class="pp-cell" id="institutions" style="scroll-margin-block-start:6rem"><div>المؤسسات والصفقات العمومية</div>'
      + '<div>يمكن للهيئات العامة والجماعات المحلية عرض احتياجاتها في الإمداد أو الاستفسار عن إجراءات التعاقد.'
      + '<p><a class="pp-link" href="/ar-contact?profil=b2g#ctForm">تواصل بشأن احتياجات جهة عامة</a> · <a class="pp-link" href="/boutique/clients#b2g" hreflang="fr">التفاصيل بالفرنسية</a> · <a class="pp-link" href="/boutique/en/clients#b2g" hreflang="en">التفاصيل بالإنجليزية</a></p></div></div><div class="pp-cell" id="candidature"');
  }

  if (route === '/ar-contact' && !html.includes('data-contact-profile="particulier"')) {
    html = html.replace('<option value="Supply">', '<option value="Individual customer / stations" data-contact-profile="particulier">الأفراد ومحطات الوقود</option><option value="Supply">');
  }

  if (route === '/ar-contact' && !html.includes('id="ct-fleet-guidance"')) {
    html = html.replace('<option value="Supply">', '<option value="Fleet management / quote request" data-contact-profile="flotte">إدارة الأساطيل وطلب عرض سعر</option><option value="Supply">');
    html = html.replace('</select></label>',
      '</select></label><p id="ct-fleet-guidance" class="et-full" hidden>لطلب عرض سعر استرشادي، اذكر في الرسالة عدد المركبات وأنواعها ومناطق عملها واستهلاكها التقريبي واحتياجاتك المتعلقة بالمتابعة. تُؤكَّد التغطية والتوافر والشروط بعد دراسة الطلب.</p>');
  }

  if (route === '/ar-contact' && !html.includes('id="ct-study-fields"')) {
    const options = items => items.map(([key, , , label]) => `<option data-service="${key}" value="${label}">${label}</option>`).join('');
    const study = '<div id="ct-study-fields" class="et-full" hidden><label>مجال الدراسة'
      + '<select id="ct-study-service" name="requirements" aria-describedby="ct-study-guide" disabled><option value="">اختر مجال الدراسة</option>'
      + `<optgroup label="نوع المهمة">${options(engineeringAssignments)}</optgroup><optgroup label="مجال العمل">${options(engineeringAreas)}</optgroup>`
      + '</select></label><p id="ct-study-guide">اذكر في الرسالة الموقع أو المشروع، ومرحلة العمل، والمطلوب من الدراسة والموعد المتوقع. ويُؤكَّد النطاق والجدول بعد دراسة الطلب.</p></div>';
    html = html.replace('<option value="Supply">', '<option value="Engineering / technical services — study / project" data-contact-profile="ep">طلب دراسة فنية أو مساعدة هندسية</option><option value="Supply">');
    html = html.replace('</select></label>', '</select></label>' + study);
  }

  if (route === '/ar-contact' && !html.includes('id="ct-industry-guidance"')) {
    html = html.replace('</select></label>', '</select></label><p id="ct-industry-guidance" class="et-full" hidden>'
      + 'لطلب عرض سعر استرشادي للوقود، اذكر نوع الوقود والكمية ووحدتها، وموقع التسليم وتواتره والموعد المطلوب. وتُؤكَّد التغطية والتوافر والشروط بعد دراسة الطلب.</p>');
  }

  if (route === '/ar-presse' && !html.includes('id="et-ar-press-contact"')) {
    html = html.replace('<a href="/ar-contact" lang="ar">ع</a>', '<a href="/ar-presse" aria-current="page" lang="ar">ع</a>')
      .replace(/(<section id="ittisal"[^>]*>[\s\S]*?<p class="pp-chips">)/,
        '$1<a id="et-ar-press-contact" class="pp-link" href="/ar-contact?profil=presse#ctForm">أرسل استفسارًا صحفيًا</a> ');
  }

  if (route === '/ar-societe') {
    html = html.replace('href="/ar-contact">للتواصل الصحفي: اذكر «صحافة»',
      'href="/ar-contact?profil=presse#ctForm">أرسل استفسارًا صحفيًا');
  }

  if (route === '/ar-intermediaire' && !html.includes('data-et-ar-partner-actions')) {
    html = html.replace(/(<section id="suite"[^>]*>[\s\S]*?)(<\/section>)/,
      '$1<div class="pp-wrap"><div class="pp-actions" data-et-ar-partner-actions>'
      + '<a class="pp-btn pp-btn-ink" href="/ar-contact?profil=partenariat#ctForm">ناقش شراكة لوجستية</a>'
      + '<a class="pp-link" href="/ar-contact?profil=fournisseur#ctForm">التسجيل كمورد</a></div></div>$2');
  }

  if (route === '/ar-aval' && !html.includes('data-et-ar-supply')) {
    html = html.replace(/<header\b[^>]*id="top-pole"[^>]*>[\s\S]*?<\/header>/, hero =>
      hero.replace('class="pp-btn pp-btn-light" href="/aval/"', 'class="pp-link pp-link-l" href="/aval/"')
        .replace('<div class="pp-actions">', '<div class="pp-actions"><a data-et-ar-supply class="pp-btn pp-btn-light" href="/ar-contact?profil=b2b#ctForm">قدّم طلب إمداد</a><a class="pp-link pp-link-l" href="/ar-contact#institutions">المؤسسات والصفقات العمومية</a>'));
  }
  if (route === '/ar-aval' && !html.includes('id="stations"')) {
    html = html.replace('<section id="chaine"', '<section id="stations" aria-labelledby="station-heading" class="pp-mist" style="scroll-margin-block-start:6rem"><div class="pp-wrap">'
      + '<div class="pp-head"><h2 id="station-heading">محطات الوقود للأفراد</h2></div><div class="pp-prose pp-prose-w">'
      + '<p id="station-status">شبكة تشاديوم في مرحلة التخطيط. لا تشغّل إينيرتشاد حاليًا أي محطة وقود. وتعرض الخرائط مواقع المحطات الثابتة والمتنقلة المقترحة.</p>'
      + '<p><a class="pp-link" href="/ar-contact?profil=particulier#ctForm">استفسر عن محطات الوقود</a></p><div class="pp-actions">'
      + '<a class="pp-link" href="/aval/reseau#reseau-carte" hreflang="fr">خريطة الشبكة بالفرنسية</a>'
      + '<a class="pp-link" href="/aval/reseau-en#reseau-carte" hreflang="en">خريطة الشبكة بالإنجليزية</a></div></div></div></section><section id="chaine"');
    html = html.replace('<a aria-label="التفاصيل بالفرنسية — شبكة المحطات" class="pp-link" href="/aval/reseau">التفاصيل بالفرنسية</a>', '<a class="pp-link" href="#stations">محطات الوقود للأفراد</a>');
  }
  if (route === '/ar-aval' && !html.includes('id="flottes"')) {
    html = html.replace('<section id="stations"', '<section id="flottes" aria-labelledby="fleet-heading" class="pp-mist" style="scroll-margin-block-start:6rem"><div class="pp-wrap">'
      + '<div class="pp-head"><h2 id="fleet-heading">إمداد الوقود وإدارة الأساطيل</h2></div><div class="pp-prose pp-prose-w">'
      + '<p id="fleet-scope">تدرس إينيرتشاد حلول تزويد الأساطيل بالوقود ومتابعة الاستهلاك بحسب المركبة. تُحدَّد مناطق الخدمة والتوافر والشروط بعد دراسة كل طلب.</p>'
      + '<p>اذكر عدد المركبات وأنواعها ومناطق عملها والاستهلاك الشهري التقريبي ونوع المتابعة المطلوبة.</p>'
      + '<p><a class="pp-link" href="/ar-contact?profil=b2b&amp;besoin=flotte&amp;secteur=transport-flottes#ctForm">اطلب عرض سعر استرشادي لأسطولك</a></p></div></div></section><section id="stations"');
  }
  if (route === '/ar-aval' && !html.includes('id="industriels"')) {
    html = html.replace('<section id="flottes"', '<section id="industriels" aria-labelledby="industry-heading" class="pp-mist" style="scroll-margin-block-start:6rem"><div class="pp-wrap">'
      + '<div class="pp-head"><h2 id="industry-heading">إمداد الوقود للصناعة ومواقع العمل</h2></div><div class="pp-prose pp-prose-w">'
      + '<p>يمكنك طلب عرض سعر استرشادي لإمداد موقع صناعي أو موقع بناء بالوقود. اذكر نوع الوقود والكمية ووحدتها وموقع التسليم والموعد المطلوب.</p>'
      + '<p>تدرس إينيرتشاد الطلب لتحديد إمكانية التسليم والتوافر والشروط قبل تقديم عرض.</p>'
      + '<p><a class="pp-link" href="/ar-contact?profil=b2b&amp;secteur=industrie-chantiers#ctForm">اطلب عرض سعر استرشادي للوقود</a></p></div></div></section><section id="flottes"');
  }
  if (route === '/ar-amont' && !html.includes('id="operateurs"')) {
    html = html.replace('<section id="suite"', '<section id="operateurs" aria-labelledby="operator-heading" class="pp-mist" style="scroll-margin-block-start:6rem"><div class="pp-wrap">'
      + '<div class="pp-head"><h2 id="operator-heading">الدراسات الفنية لمشغّلي النفط</h2></div><div class="pp-prose pp-prose-w">'
      + '<p>يمكنك طلب دراسة جدوى أو مساعدة فنية لمشروع نفطي. اذكر موقع المشروع ومرحلته، والبيانات المتاحة، والمطلوب من الدراسة والموعد المتوقع.</p>'
      + '<p>تدرس إينيرتشاد الطلب أولًا لتحديد نطاق المهمة والاختصاصات المطلوبة والجدول المتوقع.</p>'
      + '<p><a class="pp-link" href="/ar-contact?profil=ep&amp;service=faisabilite&amp;secteur=operateurs-petroliers#ctForm">اطلب دراسة فنية</a></p></div></div></section><section id="suite"');
  }
  return html;
}
