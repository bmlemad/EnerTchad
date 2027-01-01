const notice = {
  fr: 'Rig-Rig (Kanem) est la première implantation envisagée de la mini-raffinerie modulaire, sous réserve des études, des autorisations et du financement.',
  en: 'Rig-Rig (Kanem) is the first proposed site for the modular mini-refinery, subject to studies, approvals and funding.',
  ar: 'ريغ ريغ (كانم) هو أول موقع مقترح للمصفاة المصغّرة المعيارية، رهناً بالدراسات والتراخيص والتمويل.'
};
const archiveLabel = {
  fr: 'Archive · Implantation remplacée',
  en: 'Archive · Site superseded',
  ar: 'أرشيف · استُبدل الموقع'
};

const pageEdits = {
  '/groupe': [
    ['Moussoro est retenu', 'Moussoro, première hypothèse'],
    ['Première implantation de mini-raffinerie (communiqué CP-2026-014).', 'Hypothèse remplacée le 2 décembre 2026 (communiqué CP-2026-014).'],
    ['Rig-Rig remplace Moussoro', 'Rig-Rig, première implantation envisagée'],
    ['premier site : Rig-Rig.', 'premier site envisagé : Rig-Rig.']
  ],
  '/groupe-en': [
    ['Moussoro is selected', 'Moussoro, initial proposal'],
    ['First mini-refinery site (press release CP-2026-014).', 'Proposal superseded on 2 December 2026 (press release CP-2026-014).'],
    ['Rig-Rig replaces Moussoro', 'Rig-Rig, first proposed site'],
    ['first site: Rig-Rig.', 'first proposed site: Rig-Rig.']
  ],
  '/societe': [
    ['Moussoro est retenu', 'Moussoro, première hypothèse'],
    ['Première implantation envisagée pour une mini-raffinerie.', 'Hypothèse remplacée par Rig-Rig le 2 décembre 2026.']
  ],
  '/societe-en': [
    ['Moussoro is selected', 'Moussoro, initial proposal'],
    ['First site considered for a mini-refinery.', 'Proposal superseded by Rig-Rig on 2 December 2026.']
  ],
  '/aval': [['>Site retenu<', '>Premier site envisagé<']],
  '/aval-en': [['>Site selected<', '>First proposed site<']],
  '/nos-activites': [ // 1er janv. 2027 : le récit est fusionné dans Nos activités
    ['Un site retenu', 'Une première implantation envisagée'],
    ['Rig-Rig est retenu comme première implantation ; rien n’est construit.', notice.fr]
  ],
  '/nos-activites-en': [
    ['A site selected', 'A first proposed site'],
    ['Rig-Rig is selected as the first site; nothing has been built.', notice.en]
  ],
  '/ar-aval': [
    ['هذا القطاع الوقود الذي تنتجه المصافي المصغّرة لقطاع التكرير والبتروكيماويات — وأول موقع مستهدف لها ريغ ريغ (كانم)، عند الحقول.', 'هذا القطاع الوقود الذي يُعتزم إنتاجه في المصافي المصغّرة لقطاع التكرير والبتروكيماويات. ' + notice.ar]
  ]
};

function archiveNotice(lang) {
  const suffix = lang === 'en' ? '-en' : '';
  return `<p data-rig-rig-archive><strong>${archiveLabel[lang]}</strong> · ${notice[lang]} <a href="/communique/cp-2026-020${suffix}">CP-2026-020</a></p>`;
}

export function withRigRigCoherence(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1]?.replace(/\/$/, '');
  const lang = html.match(/<html\b[^>]*lang="(en|ar)"/)?.[1] || 'fr';
  for (const [before, after] of pageEdits[route] || []) {
    html = html.replaceAll(before, after);
  }

  if (route === '/communique/cp-2026-014' || route === '/communique/cp-2026-014-en') {
    html = html.replace(/(<title>|<h1[^>]*>|<meta (?:property="og:title"|name="twitter:title") content=")(?=EnerTchad)/g,
      '$1' + archiveLabel[lang] + ' · ');
    html = html.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g,
      '$1' + notice[lang]);
    return html.replace(/<\/h1>/, '</h1>' + archiveNotice(lang));
  }

  if (['/presse', '/presse-en', '/ar-presse', '/communiques', '/communiques-en'].includes(route)) {
    html = html.replace(/(<a href="\/communique\/cp-2026-014(?:-en)?">)(?=EnerTchad)/g,
      (_, anchor) => anchor + (lang === 'ar'
        ? '<bdi lang="ar" dir="rtl">' + archiveLabel.ar + '</bdi> · '
        : archiveLabel[lang] + ' · '));
    if (route.startsWith('/communiques')) {
      html = html.replace(/(<h2><a href="\/communique\/cp-2026-014(?:-en)?">[^<]*<\/a><\/h2>)/,
        '$1' + archiveNotice(lang));
    }
  }
  return html;
}

export function withRigRigArchiveFeed(xml, lang) {
  return xml.replace(/<item><title>CP-2026-014[^<]*<\/title>[^]*?<\/item>/, item =>
    item.replace('<title>', '<title>' + archiveLabel[lang] + ' · ')
      .replace(/<description>[^<]*<\/description>/, '<description>' + notice[lang] + ' (CP-2026-020).</description>'));
}

export function withRigRigArchiveSearch(entries, lang) {
  const archivedRoute = '/communique/cp-2026-014' + (lang === 'en' ? '-en' : '');
  const label = archiveLabel[lang] + ' · ';
  return entries.map(entry => {
    if (entry.u !== archivedRoute || entry.t.startsWith(label)) return entry;
    const result = { ...entry, t: label + entry.t };
    if (Object.hasOwn(entry, 'd')) result.d = notice[lang] + ' (CP-2026-020).';
    if (Object.hasOwn(entry, 'k')) result.k = entry.k + ' Rig-Rig Kanem';
    if (Object.hasOwn(entry, 'b')) result.b = [...new Set([...entry.b.split('|'), 'rig', 'kanem'])].join('|');
    return result;
  });
}
