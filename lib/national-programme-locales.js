import { editSection, updateProgrammeFaq } from './national-programme.js';

const EN_POLES = [
  ['01 · Produce', 'Exploration &amp; Production', '/pole-amont-en',
    'Assess producing basins and upstream opportunities, characterise resources and manage risks. Study references include SPE-PRMS classification principles, IOGP HSE guidance and the OGMP 2.0 methane framework. Projects depend on studies, approvals and partnerships.'],
  ['02 · Transport', 'Transport &amp; Logistics', '/pole-intermediaire-en',
    'Develop transport corridors, safeguard flows, and organise metering and buffer stocks to support continuity of supply in Chad. Projects depend on studies and approvals.'],
  ['03 · Refine, transform', 'Refining &amp; Petrochemicals', '/pole-enerchimie-en',
    'Process hydrocarbons in Chad and assess industrial derivatives on technical and economic grounds. <a href="/aval/rig-rig-en">Rig-Rig</a> is the first proposed site for a modular mini-refinery, with an indicative capacity of up to 2,000 barrels per day per train, subject to studies, approvals and financing.'],
  ['04 · Distribute, sell', 'Distribution &amp; Marketing', '/pole-aval-en',
    'Phase the supply of fuels and energy products to businesses and end users, with quality control and traceability.'],
  ['05 · Develop', 'Engineering &amp; Services', '/pole-enerconseils-en',
    'Prepare feasibility studies, asset integrity and technical support. The working framework draws on OHADA law, SYSCOHADA and IFRS, EITI principles, ISO 37001, IOGP and OGMP 2.0 for governance and HSE and methane management.']
];

const EN_STATUS = 'EnerTchad is a privately owned OHADA company in formation in N’Djamena, with XAF 100 million in founding capital raised. EnerTchad has no industrial assets in operation.';
const EN_REFERENCES = 'The governance and operating framework draws on OHADA, SYSCOHADA and IFRS, EITI principles, ISO 37001, IOGP and OGMP 2.0. These references guide preparation and monitoring. Third-party certification requires a separate formal process.';
const EN_RIG_RIG = 'Rig-Rig is the first proposed site for a modular mini-refinery. Indicative capacity is up to 2,000 barrels per day per train, subject to technical and economic studies, approvals and financing.';
const EN_SUBSCRIPTION = 'No public subscription is open. Discussions with partners, operators, suppliers and qualified investors take place within a documented legal framework. Terms for any future offering will be published after the relevant approvals.';
const EN_BRAND = 'EnerTchad is the corporate brand for the site and the integrated programme.';

const EN_FAQ = [
  [1, 'What is EnerTchad’s legal status?', '<p>' + EN_STATUS + ' It is privately funded by Chadian shareholders.</p>', EN_STATUS + ' It is privately funded by Chadian shareholders.'],
  [6, 'Is a public subscription open?', '<p>' + EN_SUBSCRIPTION + '</p>', EN_SUBSCRIPTION],
  [10, 'Which brand represents the Group?',
    '<p>' + EN_BRAND + ' The programme is organised across five business areas.</p><ul>' +
      EN_POLES.map(([code, name, href]) => `<li><a href="${href}">${code} — ${name}</a></li>`).join('') + '</ul>',
    EN_BRAND + ' The five business areas are ' + EN_POLES.map(([code, name]) => `${code} — ${name.replaceAll('&amp;', '&')}`).join(', ') + '.'],
  [14, 'Where is the first modular mini-refinery proposed?',
    '<p>' + EN_RIG_RIG.replace('Rig-Rig', '<a href="/aval/rig-rig-en">Rig-Rig</a>') + '</p>', EN_RIG_RIG],
  [16, 'Which standards and frameworks guide EnerTchad?', '<p>' + EN_REFERENCES + '</p>', EN_REFERENCES]
];

function englishTerritory(html) {
  const chain = `<section id="chaine-integree" class="pp-mist" aria-labelledby="chaine-integree-titre">
<div class="pp-wrap"><div class="pp-head"><h2 id="chaine-integree-titre">An integrated energy value chain in five business areas</h2>
<p class="pp-lead">EnerTchad is preparing five complementary business areas in Chad to serve the domestic market.</p></div>
<div class="pp-prose pp-prose-w"><div class="pp-grid">
${EN_POLES.map(([code, name, href, description]) => `<article class="pp-cell"><p class="pp-k">${code}</p><h3><a href="${href}">${name}</a></h3><p>${description}</p></article>`).join('\n')}
</div></div></div></section>`;
  const intro = html
    .replace(/<div class="pp-box"><strong>Two kinds of information\.<\/strong>[\s\S]*?<\/div>/,
      `<div class="pp-box"><strong>EnerTchad’s status.</strong> ${EN_STATUS} Indicative sites and capacities remain subject to validation. Existing sector infrastructure is operated by third parties and documented in public sources.</div>`)
    .replace('<a href="#carte">Map of the territory</a>', '<a href="#chaine-integree">The five business areas</a><a href="#carte">Map of the territory</a>')
    .replace('<section id="carte" aria-labelledby="pg-h1">', chain + '<section id="carte" aria-labelledby="pg-h1">');
  const map = editSection(intro, 'carte', block => block.replace('Stylised map, indicative positions.',
    'Stylised map, indicative positions. This page covers Doba, Bongor, Doséo, Salamat, Termit, Lake Chad and Sédigui, Djermaya and Rig-Rig.'));
  return editSection(map, 'infrastructures', block => block.replace('Modular trains of up to 2,000 b/d; nothing has been built.', EN_RIG_RIG));
}

function englishImpact(html) {
  const economy = editSection(html, 'contenu-local', block => block.replace(
    /<div class="pp-prose pp-prose-w"><p>[\s\S]*?<\/p>/,
    '<div class="pp-prose pp-prose-w"><p>EnerTchad targets 80% Chadian personnel as operations develop and 80% procurement from Chad by 2030. Technical training, transfer of expertise and supplier registration are intended to support these targets, which remain to be measured.</p>'));
  const industry = editSection(economy, 'industrialisation', block =>
    block.replace('Modular mini-refinery; first site selected: Rig-Rig.', EN_RIG_RIG.replace('Rig-Rig', '<a href="/aval/rig-rig-en">Rig-Rig</a>')));
  const energy = editSection(industry, 'securite-energetique', block => block
    .replace(/<p class="pp-lead">[\s\S]*?<\/p>/, '<p class="pp-lead">The long-term domestic network targets three depot hubs and twelve fixed stations following the first modular unit proposed at Rig-Rig. Each stage is subject to studies, regulatory approvals and financing.</p>')
    .replace('12 stations, 23 provinces', '12 fixed stations'));
  const framework = '<div class="pp-grid"><article class="pp-cell"><h3>Integrity, transparency and governance</h3><p>OHADA law, SYSCOHADA and IFRS accounting references, EITI transparency principles and practices informed by ISO 37001 guide the design of EnerTchad’s governance framework.</p></article>'
    + '<article class="pp-cell"><h3>Process safety and methane management</h3><p>IOGP HSE guidance and the OGMP 2.0 framework guide preparation for monitoring risk and methane emissions. Published facts, targets and milestones to 2030 are identified separately.</p></article></div>';
  return editSection(energy, 'preuves', block => block.replace('<div class="pp-prose pp-prose-w"><p>',
    '<div class="pp-prose pp-prose-w">' + framework + '<p>'));
}

const AR_POLES = [
  ['الإنتاج', 'الاستكشاف والإنتاج', 'تقييم الأحواض وتوصيف الموارد ودراسة الاستخلاص المعزّز في الحقول الناضجة. تسترشد هذه الدراسات بمبادئ تصنيف <bdi dir="ltr">SPE-PRMS</bdi> ومراجع السلامة والبيئة لدى <bdi dir="ltr">IOGP</bdi> وإطار الميثان <bdi dir="ltr">OGMP 2.0</bdi>.'],
  ['النقل', 'النقل واللوجستيات', 'تهيئة ممرات النقل وتأمين التدفقات والقياس والمخزونات الاحتياطية لدعم استمرارية الإمداد داخل تشاد.'],
  ['التكرير والتحويل', 'التكرير والبتروكيماويات', 'تقييم تكرير النفط وتحويله محليًا على أسس فنية واقتصادية.'],
  ['التوزيع والبيع', 'التوزيع والتسويق', 'تطوير إمدادات الوقود والمنتجات الطاقية للمهنيين والمستهلكين على مراحل، مع ضبط الجودة والتتبّع.'],
  ['التطوير', 'الهندسة والخدمات', 'دراسات الجدوى وسلامة الأصول والمساندة الفنية وإدارة مخاطر الصحة والسلامة والبيئة والميثان.']
];

const AR_RIG = '<a href="/aval/rig-rig" hreflang="fr">ريغ ريغ <bdi dir="ltr">(Rig-Rig)</bdi> (بالفرنسية)</a> هو أول موقع مقترح لمصفاة نفط معيارية صغيرة، بطاقة إرشادية تصل إلى ٢٬٠٠٠ برميل يوميًا لكل وحدة، رهناً بالدراسات والتراخيص والتمويل.';
const AR_STANDARDS = 'يسترشد إطار العمل بقانون <bdi dir="ltr">OHADA</bdi> ومراجع المحاسبة <bdi dir="ltr">SYSCOHADA</bdi> و<bdi dir="ltr">IFRS</bdi> ومبادئ مبادرة الشفافية <bdi dir="ltr">EITI (ITIE)</bdi> وممارسات النزاهة <bdi dir="ltr">ISO 37001</bdi>، ومراجع الصحة والسلامة والبيئة <bdi dir="ltr">IOGP</bdi> وإطار متابعة الميثان <bdi dir="ltr">OGMP 2.0</bdi>. تُستخدم هذه المراجع في الإعداد والمتابعة. وتتطلّب الشهادة من جهة مستقلة إجراءً رسميًا منفصلًا.';
const AR_STATUS = 'إينيرتشاد شركة مساهمة خاصة قيد التأسيس وفق قانون أوهادا في انجمينا. جُمِع رأس مال تأسيسي تشادي قدره ١٠٠ مليون فرنك وسط أفريقي. ولا تملك الشركة أصولًا صناعية قيد التشغيل.';
const AR_LINKS = /<a(?![^>]*\bhreflang=)([^>]*\bhref="\/(?:amont\/|intermediaire\/|petrochimie\/|aval\/|enerconseils\/|ingenierie-services)"[^>]*)>/g;

function arabicFigures(html) {
  return html.replace('<b><bdi dir="ltr">5 + 1</bdi></b><span>قطاعات · أكاديمية</span>', '<b>٥</b><span>قطاعات متكاملة</span>')
    .replace('رأس مال تشادي (مستهدف)', 'رأس المال التأسيسي تشادي');
}

function arabicBusinessAreas(html) {
  let index = 0;
  const localized = editSection(arabicFigures(html), 'chaine', block => block
    .replace('<p>كل حلقة', '<p>' + AR_STATUS + '</p><p>كل حلقة')
    .replace(/<div class="pp-cell"><div>[^<]*(?:<span>[^<]*<\/span>)?<\/div><div>[\s\S]*?<\/div>/g, () => {
      const [verb, name, description] = AR_POLES[index];
      const ordinal = String(++index).padStart(2, '0');
      const site = index === 3 ? ' ' + AR_RIG : '';
      return `<div class="pp-cell"><div><span class="pp-k"><bdi dir="ltr">${ordinal}</bdi> · ${verb}</span> ${name}</div><div>${description}${site}</div>`;
    })
    .replace(AR_LINKS, '<a$1 hreflang="fr">'));
  return editSection(localized, 'cibles-poles', block => block
    .replace(/الحلقة 0([1-5]) · [^<]+/g, (_, digit) => `<bdi dir="ltr">0${digit}</bdi> · ${AR_POLES[Number(digit) - 1][0]}`)
    .replace('<bdi dir="ltr">500–2 000</bdi> ب/ي</b> لكل وحدة تكرير مصغّرة', '٢٬٠٠٠ برميل يوميًا</b> لكل وحدة كهدف إرشادي · أول موقع مقترح في ريغ ريغ')
    .replace(AR_LINKS, '<a$1 hreflang="fr">'));
}

function arabicCompany(html) {
  const road = editSection(arabicFigures(html), 'ruya', block => block
    .replace('إحلال إنتاج محلي محلّ واردات الوقود التي تستنزف احتياطي العملة الصعبة.', AR_RIG)
    .replace('برنامج تشادي فالور TchadiValeur', 'المحتوى المحلي وتنمية المهارات')
    .replace('هدف 80٪ محتوى محلي تشادي: توظيف وطني، موردون محليون، ونقل كفاءات على طول السلسلة.',
      'الهدف الإرشادي هو ٨٠٪ من العاملين التشاديين مع تطوّر العمليات، و٨٠٪ من المشتريات من داخل تشاد بحلول ٢٠٣٠. وتدعم هذه الأهداف برامج التدريب الفني وتأهيل الموردين.'))
    .replace('<div>البرميل الإضافي</div>', '<div>استمرارية الإمداد</div><div>يستهدف البرنامج ثلاثة مراكز تخزين و١٢ محطة ثابتة على المدى الطويل، وفق الدراسات والتراخيص والتمويل.</div></div><div class="pp-cell"><div>البرميل الإضافي</div>');
  return editSection(road, 'hawkama', block => block.replace('</p><p>', '</p><p>' + AR_STANDARDS + '</p><p>'));
}

function arabicInvestors(html) {
  return editSection(arabicFigures(html), 'namudhaj', block => block
    .replace('هدفنا رأس مال مفتوح لكل التشاديين، ولا قناة دفع مفتوحة في هذه المرحلة.',
      'لا يوجد اكتتاب عام مفتوح حاليًا. وتجري المحادثات مع الشركاء والمستثمرين المؤهّلين ضمن إطار قانوني موثّق.')
    .replace('دراسات ورخص أولًا، ثم الاستخلاص المعزّز والتكرير المصغّر، ثم الشبكة والتوزيع — بالترتيب الذي يبني التدفق النقدي.',
      'تبدأ الخطة بالدراسات والتراخيص، ثم الاستخلاص المعزّز والتكرير، ثم شبكة التوزيع. ' + AR_RIG)
    .replace('قانون OHADA، محاسبة وفق SYSCOHADA المعدَّل ومعايير IFRS مستهدفة، تدقيق خارجي مستهدف، وشفافية على نهج ITIE — قبل أول برميل.', AR_STANDARDS));
}

export function withNationalProgrammeLocales(html) {
  const path = html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1];
  if (path === '/tchad-en') return englishTerritory(html);
  if (path === '/communautes-en') return englishImpact(html);
  if (path === '/faq-en') return updateProgrammeFaq(html, EN_FAQ);
  if (path === '/ar-poles') return arabicBusinessAreas(html);
  if (path === '/ar-societe') return arabicCompany(html);
  if (path === '/ar-investisseurs') return arabicInvestors(html);
  return html;
}
