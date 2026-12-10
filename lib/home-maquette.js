// The three homes use the same content hierarchy and their existing public routes.
const HOME = {
  fr: {
    status: 'S.A. de droit OHADA en constitution',
    title: 'L’ingénierie au service d’une chaîne énergétique intégrée au Tchad.',
    lead: 'EnerTchad prépare un programme pétrolier intégré, de la production à la distribution. L’ingénierie structure les études et les décisions, avec des faits vérifiables et des objectifs identifiés.',
    engineering: ['/enerconseils/#ingenierie', 'Découvrir Ingénierie & Services'],
    investors: ['/investisseurs', 'Gouvernance & Data Book'],
    metricsTitle: 'Repères clés',
    metrics: [
      ['Fait · Constitution', '100 M FCFA', 'Capital fondateur réuni, selon l’état publié.', '/gouvernance'],
      ['Cadre de travail', 'OHADA · HSE', 'Cadre juridique et références sectorielles utilisées pour préparer le programme.', '/cadre-hse'],
      ['Programme visé', '5 segments', 'Quatre segments industriels et un pôle Ingénierie & Services.', '#chaine']
    ],
    segmentsTitle: 'Cinq segments pour une chaîne intégrée',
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
      ['Opérateur ou industriel', 'Présentez un besoin d’approvisionnement, de logistique ou d’assistance technique.', '/boutique/clients#besoin-client'],
      ['Investisseur ou bailleur', 'Consultez la gouvernance, les hypothèses et les documents d’investissement.', '/investisseurs'],
      ['Institution ou presse', 'Retrouvez les communiqués et les ressources officielles.', '/presse'],
      ['Autre demande', 'Écrivez à l’équipe EnerTchad.', '/contact#ctForm']
    ]
  },
  en: {
    status: 'OHADA public limited company in formation',
    title: 'Engineering for an integrated energy value chain in Chad.',
    lead: 'EnerTchad is preparing an integrated petroleum programme, from production to distribution. Engineering underpins the studies and decisions, with published facts and clearly identified targets.',
    engineering: ['/pole-enerconseils-en#ingenierie', 'Explore Engineering & Services'],
    investors: ['/investisseurs-en', 'Governance & Data Book'],
    metricsTitle: 'Key facts and targets',
    metrics: [
      ['Fact · Formation', 'XAF 100 million', 'Founding capital raised, as reported in the published status.', '/gouvernance-en'],
      ['Working framework', 'OHADA · HSE', 'Legal and sector references used in programme preparation.', '/cadre-hse-en'],
      ['Programme target', '5 segments', 'Four industrial segments and an Engineering & Services practice.', '#chaine']
    ],
    segmentsTitle: 'Five segments across an integrated value chain',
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
      ['Operator or industrial company', 'Discuss a supply, logistics or technical assistance requirement.', '/boutique/en/clients#besoin-client'],
      ['Investor or lender', 'Find governance information, assumptions and investment documents.', '/investisseurs-en'],
      ['Institution or media', 'Find official releases and media resources.', '/presse-en'],
      ['Other enquiries', 'Write to the EnerTchad team.', '/contact-en#ctForm']
    ]
  },
  ar: {
    status: 'شركة مساهمة قيد التأسيس وفق قانون أوهادا',
    title: 'الهندسة في خدمة سلسلة طاقة متكاملة في تشاد.',
    lead: 'تُعِدّ إينيرتشاد برنامجًا نفطيًا متكاملًا من الإنتاج إلى التوزيع. وتستند الدراسات والقرارات إلى العمل الهندسي مع توضيح الوقائع المنشورة والأهداف.',
    engineering: ['/enerconseils/#ingenierie', 'اكتشف الهندسة والخدمات'],
    investors: ['/ar-investisseurs', 'الحوكمة ووثائق المستثمرين'],
    metricsTitle: 'الوقائع والأهداف الرئيسية',
    metrics: [
      ['واقع منشور · التأسيس', '١٠٠ مليون فرنك إفريقي', 'رأس المال التأسيسي الذي جُمع، وفق الوضع المنشور.', '/gouvernance'],
      ['إطار العمل', 'أوهادا · الصحة والسلامة والبيئة', 'مراجع قانونية وقطاعية تُستخدم في إعداد البرنامج.', '/cadre-hse'],
      ['هدف البرنامج', '٥ قطاعات', 'أربعة قطاعات صناعية وقطاع للهندسة والخدمات.', '#chaine']
    ],
    segmentsTitle: 'خمسة قطاعات ضمن سلسلة طاقة متكاملة',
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
      ['مشغّل أو شركة صناعية', 'اعرض احتياجاتك في الإمداد أو اللوجستيات أو المساعدة الفنية.', '/boutique/clients#besoin-client'],
      ['مستثمر أو جهة تمويل', 'اطّلع على الحوكمة والفرضيات ووثائق الاستثمار.', '/ar-investisseurs'],
      ['مؤسسة أو وسيلة إعلام', 'تصفّح البيانات الرسمية والمواد الإعلامية.', '/ar-presse'],
      ['استفسار آخر', 'راسل فريق إينيرتشاد.', '/ar-contact']
    ]
  }
};
const AR_SEGMENTS = [
  ['/amont/', '/ar-amont'], ['/intermediaire/', '/ar-intermediaire'],
  ['/petrochimie/', '/petrochimie/'], ['/aval/', '/ar-aval'],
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
  #main-content.et-home .hm-home-status{display:inline-flex;align-items:center;min-height:36px;padding:4px 12px;border:1px solid currentColor;border-radius:999px;font-size:.84rem;font-weight:600;text-decoration:none}
  #main-content.et-home .hm-home-status:hover{text-decoration:underline;text-underline-offset:.18em}
  #main-content.et-home .hm-maquette-section{padding-block:clamp(34px,5vw,72px)}
  #main-content.et-home .hm-maquette-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-block:18px}
  #main-content.et-home .hm-maquette-grid.hm-maquette-paths{grid-template-columns:repeat(2,minmax(0,1fr))}
  #main-content.et-home .hm-maquette-card{display:flex;flex-direction:column;gap:8px;padding:clamp(14px,2.4vw,24px);border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:14px;background:#101D30!important;color:#F1F3F6!important;text-align:start}
  html.et-plight #main-content.et-home .hm-maquette-card{background:#FAF8F3!important;color:#18273A!important}
  #main-content.et-home .hm-maquette-card :is(h3,p,a){color:inherit!important;-webkit-text-fill-color:currentColor!important}
  #main-content.et-home .hm-maquette-card :is(h3,p){margin:0}
  #main-content.et-home .hm-maquette-card h3{font-size:clamp(1rem,1.65vw,1.35rem);line-height:1.3}
  #main-content.et-home .hm-maquette-card a{align-self:start;display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;min-height:44px;font-weight:650;text-underline-offset:.18em}
  #main-content.et-home .hm-maquette-card small{font-size:.82em}
  #main-content.et-home .hm-maquette-card .hm-maquette-tag{font-size:.8rem;font-weight:650}
  #main-content.et-home .hm-maquette-spotlight{margin-block:16px 0;padding:14px;border-inline-start:2px solid #B08A3A}
  #main-content.et-home #hm-framework{margin-block-start:26px}
  html #main-content.et-home.hm-review #contact-accueil .hm-maquette-card{color:#F5F7FA!important;background:#0F1B2C!important}
  #main-content.et-home .hm-home-status{margin-block-end:12px}
  @media(max-width:720px){#main-content.et-home .hm-maquette-grid,#main-content.et-home .hm-maquette-grid.hm-maquette-paths{grid-template-columns:1fr}}
</style>`;

function cards(items, lang, type = '') {
  return `<div class="hm-maquette-grid ${type}">${items.map(([title, description, href, tag]) =>
    `<article class="hm-maquette-card">${tag ? `<p class="hm-maquette-tag">${esc(tag)}</p>` : ''}<h3>${link(href, title, lang)}</h3><p>${esc(description)}</p></article>`).join('')}</div>`;
}

function section(html, id, edit) {
  return html.replace(new RegExp(`<section id="${id}"[^>]*>[\\s\\S]*?<\\/section>`), edit);
}

export function withHomeMaquette(html) {
  const route = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '/';
  const lang = HOME_ROUTES[route];
  if (!lang || !/<main[^>]*class="et-home(?: |")/.test(html) || html.includes('id="et-home-maquette"')) return html;
  const h = HOME[lang];
  const actions = `<div class="et-actions">${link(...h.engineering, lang, 'et-primary')}${link(...h.investors, lang, 'et-secondary')}</div>`;
  const metrics = `<section id="hm-reperes" class="hm-maquette-section" aria-labelledby="hm-reperes-title"><div class="et-inner"><h2 id="hm-reperes-title">${h.metricsTitle}</h2>${cards(h.metrics.map(([tag, title, text, href]) => [title, text, href, tag]), lang)}</div></section>`;
  const journal = `<section id="hm-carnets" class="hm-maquette-section" aria-labelledby="hm-carnets-title"><div class="et-inner"><h2 id="hm-carnets-title">${h.journalTitle}</h2><p>${h.journalIntro}</p>${cards(h.notes, lang)}<div class="et-actions">${link(...h.journalLink, lang, 'et-secondary')}</div></div></section>`;
  const framework = `<div id="hm-framework"><h3>${h.frameworkTitle}</h3>${cards(h.framework, lang)}</div>`;

  let out = html.replace(/<header class="et-hero"[^>]*>[\s\S]*?<\/header>/, hero =>
    hero.replace(/<div class="et-metrics">[\s\S]*(?=<\/div><\/header>)/, '')
      .replace(/<h1 id="ph-h1">[\s\S]*?<\/h1>/, `${link('#gouvernance-accueil', h.status, lang, 'hm-home-status')}<h1 id="ph-h1">${h.title}</h1>`)
      .replace(/<p class="et-lead">[\s\S]*?<\/p>/, `<p class="et-lead">${h.lead}</p>`)
      .replace(/<div class="et-actions">[\s\S]*?<\/div>/, actions) + metrics);
  out = section(out, 'chaine', block => {
    let segments = block.replace(/(<h2 id="ph-chaine">)[\s\S]*?<\/h2>/, `$1${h.segmentsTitle}</h2>`);
    if (lang === 'ar') {
      segments = segments.replace(/<article><h3>([^<]+)<\/h3>([\s\S]*?)<a href="([^"]+)">[\s\S]*?<\/a><\/article>/g,
        (card, title, body, href) => {
          const target = AR_SEGMENTS.find(([source]) => source === href)?.[1];
          if (!target) return card;
          return `<article><h3>${title}</h3>${body}${link(target, 'اكتشف القطاع', lang)}</article>`;
        });
    }
    return segments.replace(/<\/div><\/section>$/, `<p class="hm-maquette-spotlight">${link(...h.engineering, lang)}</p></div></section>`) + journal;
  });
  out = section(out, 'gouvernance-accueil', block => block.replace(/<\/div><\/section>$/, framework + '</div></section>'));
  out = section(out, 'contact-accueil', block => block
    .replace(/(<h2 id="contact-accueil-title">)[\s\S]*?<\/h2>/, `$1${h.pathsTitle}</h2>`)
    .replace(/<nav class="hm-exits"[^>]*>[\s\S]*?<\/nav>|<div class="et-paths">[\s\S]*?<\/div>/,
      `<nav class="hm-maquette-routing" aria-labelledby="contact-accueil-title">${cards(h.paths, lang, 'hm-maquette-paths')}</nav>`));
  return out.replace('</head>', STYLE + '</head>');
}
