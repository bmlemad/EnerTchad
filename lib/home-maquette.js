// The three homes use the same content hierarchy and their existing public routes.
const HOME = {
  fr: {
    status: ['/gouvernance', 'S.A. de droit OHADA nouvellement constituée · Apports fondateurs 100 % tchadiens'],
    title: 'Une chaîne énergétique intégrée, conçue au Tchad.',
    lead: 'EnerTchad se concentre sur son cœur de métier : approvisionner le Tchad en carburants au prix officiel, exploiter ses dépôts et ses stations, puis ses puits et la mini-raffinerie de Rig-Rig.',
    engineering: ['/aval/', 'Découvrir la distribution'],
    model: ['/groupe#modele-integre', 'Découvrir le modèle intégré'],
    metricsTitle: 'Repères clés',
    metrics: [
      ['Fait · Ancrage national', '100 M FCFA', 'Apports fondateurs 100 % tchadiens réunis, selon l’état publié de la société nouvellement constituée.', '/gouvernance'],
      ['Programme visé', '4 segments', 'Quatre segments industriels pour le marché national, et Ingénierie & Services à leur service.', '#chaine'],
      ['Cadre de travail', 'Référentiels', 'SYSCOHADA, IFRS, ITIE, ISO 37001, IOGP et OGMP 2.0 guident la préparation du programme.', '#hm-framework']
    ],
    segmentsTitle: 'Quatre segments pour une chaîne intégrée au Tchad',
    segmentDescriptions: [
      'Fournir le brut de Sédigui et de Rig-Rig à la chaîne ; étudier la récupération assistée dans les champs matures de Doba.',
      'Sécuriser les corridors, le stockage, le comptage et la continuité d’approvisionnement.',
      'Étudier des unités modulaires de raffinage et la valorisation locale en produits à plus forte valeur ajoutée.',
      'Organiser l’approvisionnement professionnel, le GPL et le futur réseau de stations EnerTchad.',
      'Notre filiale STIM SA : services pétroliers intégrés, ingénierie, intégrité et maintenance des équipements.' // 21 déc. 2026 : cinquième carte = STIM SA
    ],
    technical: 'Socle technique',
    journalTitle: 'Pratiques sectorielles & Carnets techniques',
    journalIntro: 'Analyses datées sur les décisions d’ingénierie, l’acheminement et la maîtrise des risques.',
    notes: [
      ['Maintenance et intégrité des équipements', 'Inspection, maintenance et décisions sur la durée de vie des actifs.', '/journal-integrite-faire-durer'],
      ['Continuité logistique et corridors', 'Flux du corridor Douala–N’Djamena et enjeux d’acheminement.', '/journal-corridor-douala-ndjamena'],
      ['Méthane et qualité des mesures', 'Mesure et présentation des émissions dans le cadre OGMP 2.0.', '/journal-methane-ogmp']
    ],
    journalLink: ['/carnets', 'Tous les Carnets'],
    frameworkTitle: 'Cadre juridique et référentiels de contrôle',
    framework: [
      ['Société & comptabilité', 'Droit OHADA et référentiels comptables documentés.', '/gouvernance'],
      ['Éthique & prévention', 'Contrôle interne, intégrité et références de prévention.', '/ethique'],
      ['HSE & émissions', 'Sécurité, environnement et références de mesure du méthane.', '/cadre-hse']
    ],
    pathsTitle: 'Choisir votre parcours',
    paths: [
      ['Industrie et chantiers', 'Préparez une demande de devis carburant pour votre site ou chantier.', '/boutique/clients#industriels'],
      ['Investisseur ou bailleur', 'Consultez la gouvernance, les hypothèses et les documents d’investissement.', '/investisseurs'],
      ['Institutions et marchés publics', 'Présentez un besoin de service public ou posez une question sur une consultation.', '/boutique/clients#collectivites'],
      ['Presse et médias', 'Retrouvez les communiqués et les ressources officielles.', '/presse'],
      ['Particuliers et stations-service', 'Découvrez le réseau de stations fixes et mobiles envisagé.', '/aval/reseau'],
      ['Gestionnaires de flotte', 'Présentez vos besoins en carburant ; le suivi des consommations est confié à GALYAM PROCUREMENT.', '/boutique/clients#flottes'],
      ['Opérateurs pétroliers', 'Préparez une demande d’étude technique ou de faisabilité.', '/boutique/clients#operateurs'],
      ['Autre demande', 'Écrivez à l’équipe EnerTchad.', '/contact#ctForm']
    ]
  },
  en: {
    status: ['/gouvernance-en', 'OHADA company (S.A.), registered in N’Djamena · 100% Chadian founders'],
    title: 'An integrated energy value chain designed in Chad.',
    lead: 'EnerTchad focuses on its core business: supplying Chad with fuels at the official price, operating its depots and service stations, then its wells and the Rig-Rig mini-refinery.',
    engineering: ['/aval-en', 'Explore distribution'],
    model: ['/groupe-en#modele-integre', 'Explore the integrated model'],
    metricsTitle: 'Key facts and targets',
    metrics: [
      ['Fact · Chadian ownership', 'XAF 100 million', 'Founders’ contributions raised from Chadian shareholders, as reported for the newly incorporated company.', '/gouvernance-en'],
      ['Programme target', '4 segments', 'Four industrial segments for the domestic market, with Engineering & Services supporting them.', '#chaine'],
      ['Working framework', 'Reference standards', 'SYSCOHADA, IFRS, EITI, ISO 37001, IOGP and OGMP 2.0 inform programme design.', '#hm-framework']
    ],
    segmentsTitle: 'Four segments across Chad’s integrated value chain',
    segmentDescriptions: [
      'Supply crude from Sédigui and Rig-Rig to the chain; assess enhanced oil recovery in Doba’s mature fields.',
      'Secure transport corridors, storage, metering and continuity of supply.',
      'Assess modular refining and local conversion into higher-value products.',
      'Develop commercial fuel supply, LPG and the planned EnerTchad service station network.',
      'Our subsidiary STIM SA: integrated oilfield services, engineering, asset integrity and maintenance.'
    ],
    technical: 'Engineering foundations',
    journalTitle: 'Industry practice & technical journal',
    journalIntro: 'Dated analysis on engineering decisions, logistics and risk management.',
    notes: [
      ['Maintenance and asset integrity', 'Inspection, maintenance and asset life decisions.', '/journal-integrite-faire-durer-en'],
      ['Logistics continuity and corridors', 'Flows and transport challenges along the Douala–N’Djamena corridor.', '/journal-corridor-douala-ndjamena-en'],
      ['Methane and measurement quality', 'Measuring and reporting emissions under the OGMP 2.0 framework.', '/journal-methane-ogmp-en']
    ],
    journalLink: ['/carnets-en', 'All journal articles'],
    frameworkTitle: 'Legal framework and control references',
    framework: [
      ['Company & accounting', 'OHADA law and documented accounting references.', '/gouvernance-en'],
      ['Ethics & prevention', 'Internal controls, integrity and prevention references.', '/ethique-en'],
      ['HSE & emissions', 'Safety, environment and methane measurement references.', '/cadre-hse-en']
    ],
    pathsTitle: 'Choose the right route',
    paths: [
      ['Industry and worksites', 'Prepare a fuel quote request for your site or worksite.', '/boutique/en/clients#industriels'],
      ['Investor or lender', 'Find governance information, assumptions and investment documents.', '/investisseurs-en'],
      ['Institutions and public procurement', 'Discuss a public-service requirement or ask about a procurement procedure.', '/boutique/en/clients#collectivites'],
      ['Press and media', 'Find official releases and media resources.', '/presse-en'],
      ['Motorists and service stations', 'Explore the planned network of fixed and mobile stations.', '/aval/reseau-en'],
      ['Fleet managers', 'Discuss your fuel requirements; consumption reporting is entrusted to GALYAM PROCUREMENT.', '/boutique/en/clients#flottes'],
      ['Oilfield operators', 'Prepare a technical or feasibility study enquiry.', '/boutique/en/clients#operateurs'],
      ['Other enquiries', 'Write to the EnerTchad team.', '/contact-en#ctForm']
    ]
  },
  ar: {
    status: ['/ar-societe#hawkama', 'شركة مساهمة حديثة التأسيس وفق قانون أوهادا · رأس مال تأسيسي تشادي بالكامل'],
    title: 'سلسلة طاقة متكاملة صُمّمت في تشاد.',
    lead: 'تركّز إينيرتشاد على نشاطها الأساسي: تزويد تشاد بالوقود بالسعر الرسمي، وتشغيل مستودعاتها ومحطاتها، ثم آبارها ومصفاة ريغ ريغ الصغيرة.',
    engineering: ['/ar-aval', 'اكتشف التوزيع والتسويق'],
    model: ['/ar-poles', 'تعرّف على النموذج المتكامل'],
    metricsTitle: 'الوقائع والأهداف الرئيسية',
    metrics: [
      ['واقع منشور · رأس مال وطني', '١٠٠ مليون فرنك إفريقي', 'رأس المال التأسيسي الذي جُمع من مساهمين تشاديين وفق الوضع المنشور للشركة حديثة التأسيس.', '/ar-societe#hawiya'],
      ['هدف البرنامج', '٤ قطاعات صناعية', 'أربعة قطاعات صناعية تخدم السوق المحلية، وتدعمها الهندسة والخدمات.', '#chaine'],
      ['إطار العمل', 'المراجع والمعايير', 'تسترشد دراسات البرنامج بمراجع مثل SYSCOHADA وIFRS وEITI وISO 37001 وIOGP وOGMP 2.0.', '#hm-framework']
    ],
    segmentsTitle: 'أربعة قطاعات ضمن سلسلة طاقة متكاملة في تشاد',
    segmentDescriptions: [
      'تزويد السلسلة بخام سيديغي وريغ ريغ؛ ودراسة الاستخلاص المعزز للنفط في حقول دوبا الناضجة.',
      'تأمين ممرات النقل والتخزين والقياس واستمرارية الإمداد.',
      'دراسة وحدات التكرير المعيارية وتحويل الموارد محليًا إلى منتجات ذات قيمة مضافة.',
      'تطوير إمدادات الوقود للمهنيين وغاز البترول المسال وشبكة محطات تشاديوم المخطط لها.',
      'دراسات الجدوى وسلامة الأصول والصحة والسلامة والبيئة وقياس انبعاثات الميثان.'
    ],
    technical: 'الأساس الهندسي',
    segmentTarget: 'هدف صناعي',
    segmentCodes: ['٠١ · الإنتاج', '٠٢ · النقل', '٠٣ · التكرير والتحويل', '٠٤ · التوزيع', 'في خدمة القطاعات الأربعة'],
    journalTitle: 'الممارسات القطاعية والدفاتر التقنية',
    journalIntro: 'تحليلات مؤرخة حول القرارات الهندسية واللوجستيات وإدارة المخاطر.',
    notes: [
      ['الصيانة وسلامة الأصول', 'الفحص والصيانة والقرارات المتعلقة بعمر الأصول.', '/journal-integrite-faire-durer'],
      ['استمرارية النقل والممرات اللوجستية', 'التدفقات وتحديات النقل عبر ممر دوالا–انجمينا.', '/journal-corridor-douala-ndjamena'],
      ['الميثان وجودة القياسات', 'قياس الانبعاثات والإبلاغ عنها وفق إطار OGMP 2.0.', '/journal-methane-ogmp']
    ],
    journalLink: ['/carnets', 'جميع الدفاتر'],
    frameworkTitle: 'الإطار القانوني والمراجع الرقابية',
    framework: [
      ['الشركة والمحاسبة', 'قانون أوهادا والمراجع المحاسبية المنشورة.', '/ar-societe#hawkama'],
      ['الأخلاقيات والوقاية', 'الرقابة الداخلية والنزاهة ومراجع الوقاية.', '/ethique'],
      ['الصحة والسلامة والبيئة والانبعاثات', 'مراجع السلامة والبيئة وقياس انبعاثات الميثان.', '/cadre-hse']
    ],
    pathsTitle: 'اختر المسار المناسب لك',
    paths: [
      ['الصناعة ومواقع العمل', 'حضّر طلب عرض سعر للوقود لموقعك الصناعي أو موقع العمل.', '/ar-aval#industriels'],
      ['مستثمر أو جهة تمويل', 'اطّلع على الحوكمة والفرضيات ووثائق الاستثمار.', '/ar-investisseurs'],
      ['المؤسسات والصفقات العمومية', 'اعرض احتياجات مرفق عام أو استفسر عن إجراءات التعاقد.', '/ar-contact#institutions'],
      ['الصحافة والإعلام', 'تصفّح البيانات الرسمية والمواد الإعلامية.', '/ar-presse'],
      ['الأفراد ومحطات الوقود', 'تعرّف على شبكة المحطات الثابتة والمتنقلة المخطط لها.', '/ar-aval#stations'],
      ['مديرو الأساطيل', 'اعرض احتياجات أسطولك من الوقود؛ وتُسند متابعة الاستهلاك إلى GALYAM PROCUREMENT.', '/ar-aval#flottes'],
      ['مشغّلو النفط', 'حضّر طلب دراسة فنية أو دراسة جدوى.', '/ar-amont#operateurs'],
      ['استفسار آخر', 'راسل فريق إينيرتشاد.', '/ar-contact']
    ]
  }
};
const AR_SEGMENTS = [
  ['/amont/', '/ar-amont'], ['/intermediaire/', '/ar-intermediaire'],
  ['/petrochimie/', '/ar-petrochimie'], ['/aval/', '/ar-aval'],
  ['/enerconseils/', '/enerconseils/']
];
const HOME_ROUTES = { '/':'fr', '/index-en':'en', '/ar':'ar' };
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function link(href, label, lang, className = '') {
  const fallback = lang === 'ar' && !href.startsWith('/ar') && !href.startsWith('#');
  return `<a${className ? ` class="${className}"` : ''} href="${esc(href)}"${fallback ? ' hreflang="fr"' : ''}>${esc(label)}${fallback ? ' <small>(بالفرنسية)</small>' : ''}</a>`;
}

const STYLE = `<style id="et-home-maquette">
  #main-content.et-home .et-hero #ph-h1{font-size:clamp(2.25rem,5vw,4.55rem);line-height:1.03;max-width:17ch;overflow-wrap:break-word}
  @media(min-width:1100px){#main-content.et-home .et-hero #ph-h1{max-width:22ch}}
  @layer et-verre {
    #main-content.et-home[dir="rtl"]>.et-hero .et-secondary{border:1px solid rgba(255,255,255,.42)}
    @media(max-width:767px){#main-content.et-home[dir="rtl"]>.et-hero{padding-top:104px!important}}
  }
  #main-content.et-home .hm-home-status{display:inline-flex;align-items:center;gap:.55rem;max-width:100%;min-height:44px;padding:5px 12px;border:1px solid currentColor;border-radius:18px;font-size:.84rem;font-weight:600;line-height:1.35;text-align:start;text-decoration:none}
  #main-content.et-home .hm-home-status::before{content:"";flex:0 0 .45rem;aspect-ratio:1;border-radius:50%;background:currentColor}
  #main-content.et-home .hm-home-status:hover{text-decoration:underline;text-underline-offset:.18em}
  #main-content.et-home .hm-maquette-section{padding-block:clamp(34px,5vw,72px)}
  #main-content.et-home .hm-maquette-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-block:18px}
  #main-content.et-home .hm-maquette-grid.hm-maquette-paths{grid-template-columns:repeat(2,minmax(0,1fr))}
  #main-content.et-home .hm-maquette-card{display:flex;flex-direction:column;gap:8px;padding:clamp(14px,2.4vw,24px);border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:18px;background:#101D30;color:#F1F3F6;text-align:start}
  html.et-plight #main-content.et-home .hm-maquette-card{background:#ffffff!important;color:#18273A!important}
  #main-content.et-home .hm-maquette-card :is(h3,p,a){color:inherit;-webkit-text-fill-color:currentColor!important}
  #main-content.et-home .hm-maquette-card :is(h3,p){margin:0}
  #main-content.et-home .hm-maquette-card h3{font-size:clamp(1rem,1.65vw,1.35rem);line-height:1.3}
  #main-content.et-home .hm-maquette-card a{align-self:start;display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;min-height:44px;font-weight:650;text-underline-offset:.18em}
  #main-content.et-home .hm-maquette-card small{font-size:.82em}
  #main-content.et-home .hm-maquette-card .hm-maquette-tag{font-size:.8rem;font-weight:650}
  #main-content.et-home #chaine .hm-seg-technical{display:block;margin-block:0 8px;color:inherit;font-weight:700;font-size:.78rem}
  #main-content.et-home #chaine .hm-seg-description{line-height:1.45}
  #main-content.et-home #chaine .hm-seg-body>:is(.hm-seg-technical,.hm-seg-description){order:2}
  #main-content.et-home #chaine article[data-et-featured-pole]{border-block-start:3px solid #BA964B}
  #main-content.et-home #chaine article[data-et-featured-pole] a::after{content:none}
  #main-content.et-home #chaine .hm-seg-journal{display:flex;align-items:center;min-height:44px;width:fit-content}
  #main-content.et-home #hm-framework{margin-block-start:26px}
  html #main-content.et-home.hm-review #contact-accueil .hm-maquette-card{color:#F5F7FA;background:#0F1B2C!important}
  #main-content.et-home .hm-home-status{margin-block-end:12px}
  @media(max-width:720px){#main-content.et-home .hm-maquette-grid,#main-content.et-home .hm-maquette-grid.hm-maquette-paths{grid-template-columns:1fr}}
</style>`;

function cards(items, lang, type = '') {
  return `<div class="hm-maquette-grid ${type}">${items.map(([title, description, href, tag]) =>
    `<article class="hm-maquette-card">${tag ? `<p class="hm-maquette-tag">${esc(tag)}</p>` : ''}<h3>${link(href, title, lang)}</h3><p>${esc(description)}</p></article>`).join('')}</div>`;
}

const AR_INVESTOR_STYLE = `<style data-et-ar-investor-glass>
  @layer et-verre {
    #main-content[dir="rtl"] #investisseurs-accueil .hm-inv {
      padding:clamp(18px,4vw,40px);border:1px solid var(--et-surface-filet);
      border-radius:28px;background:rgba(10,18,32,.86);
      box-shadow:inset 0 1px 0 var(--et-surface-reflet),var(--et-surface-ombre)
    }
    html.et-plight #main-content[dir="rtl"] #investisseurs-accueil .hm-inv {
      background:rgba(255,255,255,.5)!important
    }
    #main-content[dir="rtl"] #investisseurs-accueil .hm-inv .et-inline-links {
      display:flex;flex-wrap:wrap;gap:4px 16px
    }
    #main-content[dir="rtl"] #investisseurs-accueil .hm-inv a {
      display:inline-flex;align-items:center;min-height:44px;text-underline-offset:.22em
    }
    @media(prefers-reduced-transparency:reduce) {
      #main-content[dir="rtl"] #investisseurs-accueil .hm-inv,
      html.et-plight #main-content[dir="rtl"] #investisseurs-accueil .hm-inv {
        background:var(--et-surface-verre)!important
      }
    }
  }
</style>`;

function section(html, id, edit) {
  return html.replace(new RegExp(`<section id="${id}"[^>]*>[\\s\\S]*?<\\/section>`), edit);
}

export function withHomeMaquette(html) {
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '/';
  const lang = HOME_ROUTES[route];
  if (!lang || !/<main[^>]*class="et-home(?: |")/.test(html) || html.includes('id="et-home-maquette"')) return html;
  const h = HOME[lang];
  const actions = `<div class="et-actions">${link(...h.engineering, lang, 'et-primary')}${link(...h.model, lang, 'et-secondary')}</div>`;
  const framework = `<div id="hm-framework"><h3>${h.frameworkTitle}</h3>${cards(h.framework, lang)}</div>`;

  let out = html.replace(/<header class="et-hero"[^>]*>[\s\S]*?<\/header>/, hero =>
    // 23 décembre 2026 (QA de la home, choix du DG) : le sur-titre quitte le héros, la pastille de statut et la signature suffisent.
    hero.replace(/<div class="et-metrics">[\s\S]*(?=<\/div><\/header>)/, '')
      .replace(/<p class="et-kicker">[\s\S]*?<\/p>/, '')
      .replace(/<h1 id="ph-h1">[\s\S]*?<\/h1>/, `${link(...h.status, lang, 'hm-home-status')}<h1 id="ph-h1">${esc(h.title)}</h1>`)
      .replace(/<p class="et-lead">[\s\S]*?<\/p>/, `<p class="et-lead">${esc(h.lead)}</p>`)
      .replace(/<div class="et-actions">[\s\S]*?<\/div>/, actions));
  out = section(out, 'chaine', block => {
    let index = 0;
    const segments = block
      .replace(/(<h2 id="ph-chaine">)[\s\S]*?<\/h2>/, `$1${esc(h.segmentsTitle)}</h2>`)
      .replace(/<article\b[^>]*>[\s\S]*?<\/article>/g, card => {
        const slot = index++;
        const featured = slot === h.segmentDescriptions.length - 1;
        const desc = `<p class="hm-seg-description">${esc(h.segmentDescriptions[slot])}</p>`;
        const label = featured ? h.technical : h.segmentTarget;
        const tag = label ? `<span class="hm-seg-technical">${esc(label)}</span>` : '';
        if (lang === 'ar') {
          card = card.replace(/<h3>([^<]+)<\/h3>[\s\S]*?<a href="([^"]+)">[\s\S]*?<\/a>/,
            (_, title, href) => {
              const target = AR_SEGMENTS.find(([source]) => source === href)?.[1] || href;
              return `<p class="hm-seg-k">${esc(h.segmentCodes[slot])}</p><h3>${title}</h3>${tag}${desc}${link(target, `اكتشف قطاع ${title}`, lang)}`;
            });
        } else {
          card = card.replace('</h3>', '</h3>' + tag + desc);
        }
        if (!featured) return card;
        const reading = link(...h.journalLink, lang, 'hm-seg-journal');
        return card.replace(/<article\b/, '<article data-et-featured-pole')
          .replace(lang === 'ar' ? '</article>' : '</div></article>', reading + (lang === 'ar' ? '</article>' : '</div></article>'));
      });
    if (index !== h.segmentDescriptions.length) throw new Error(`Expected five home segments for ${lang}`);
    // 20 décembre 2026 (revue de design, validé par le DG) : l'accueil se raccourcit — « Repères clés » (chiffres déjà dans la
    // bande de Vision) et « Carnets techniques » quittent la page ; les carnets restent liés depuis la carte Ingénierie & Services.
    return segments;
  });
  out = section(out, 'gouvernance-accueil', block => block.replace(/<\/div><\/section>$/, framework + '</div></section>'));
  if (lang === 'ar') {
    out = section(out, 'investisseurs-accueil', block => block
      .replace('<div class="et-inner">', '<div class="et-inner"><div class="hm-inv">')
      .replace(/<a href="(\/publications(?:#pub-inv)?)">/g, '<a href="$1" hreflang="fr">')
      .replace(/<\/div><\/section>$/, '</div></div></section>'));
  }
  out = section(out, 'contact-accueil', block => block
    .replace(/(<h2 id="contact-accueil-title">)[\s\S]*?<\/h2>/, `$1${h.pathsTitle}</h2>`)
    .replace(/<nav class="hm-exits"[^>]*>[\s\S]*?<\/nav>|<div class="et-paths">[\s\S]*?<\/div>/,
      `<nav class="hm-maquette-routing" aria-labelledby="contact-accueil-title">${cards(h.paths, lang, 'hm-maquette-paths')}</nav>`));
  return out.replace('</head>', STYLE + (lang === 'ar' ? AR_INVESTOR_STYLE : '') + '</head>');
}
