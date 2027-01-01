import { readFileSync } from 'node:fs';
import { editSection } from './national-programme.js';

const sustainability = JSON.parse(readFileSync('assets/data/hse-indicators.json', 'utf8'));
const local = JSON.parse(readFileSync('assets/data/local-content.json', 'utf8'));
const filterScript = '<script src="/assets/chrome/sustainability-filters.js" defer></script>';
const dashboard = { fr: '/cibles-2030', en: '/cibles-2030-en', ar: '/ar-cibles-2030' };
const copy = {
  fr: {
    share: { label: "Copier le lien", copied: "Lien copié.", manual: "Copiez le lien ci-dessous pour partager cette vue.", input: "Lien à partager" },
    exportLabel: "Télécharger le CSV",
    pdf: { title: "Cibles 2030 · Indicateurs de durabilité", label: "Exporter en PDF" },
    csvHeaders: ["Indicateur", "Thème", "Statut", "Objectif", "Résultats publiés", "Méthode", "Période", "Sources"],
    title: 'Indicateurs de durabilité',
    intro: 'Chaque fiche distingue l’objectif et l’état publié. Les résultats d’EnerTchad sont appréciés sur son périmètre ; les données sectorielles et les jalons de constitution sont identifiés séparément.',
    filters: { theme: 'Thème', status: 'Statut', allThemes: 'Tous les thèmes', allStatuses: 'Tous les statuts', reset: 'Réinitialiser les filtres', count: 'Indicateurs affichés', empty: 'Aucun indicateur ne correspond à ces filtres.' },
    label: 'Consulter le tableau de bord Cibles 2030',
    target: 'Objectif',
    detail: 'Voir la fiche',
    other: 'Source en français',
    states: ['Cible chiffrée · aucun résultat publié', 'Objectif qualitatif · aucun résultat chiffré publié', 'Éléments de constitution publiés'],
    filterStates: ['Cible chiffrée', 'Objectif qualitatif', 'Éléments de constitution publiés'],
    groups: ['Santé, sécurité et environnement', 'Contribution locale', 'Gouvernance et capital'],
    legacy: [
      { title: 'Torchage de routine', target: 'Zéro torchage de routine à l’horizon 2030.', href: '/amont/methane-torchage#cibles',
        result: "Aucun volume de torchage de routine d’EnerTchad n’est publié.",
        method: "Distinguer les volumes de torchage de routine, non routinier et de sécurité selon les définitions de l’initiative Zero Routine Flaring (ZRF).",
        period: "Cible à l’horizon 2030. Publication annuelle prévue à compter de la première année civile complète après adhésion à l’initiative.",
        sources: [["Objectifs de torchage", "/amont/methane-torchage#cibles"], ["Indicateurs et calendrier", "/amont/methane-torchage#publication"]]
      },
      { title: 'Part des renouvelables sur site', target: 'Au moins 30 % du mix énergétique de site à l’horizon 2030.', href: '/journal-hybride-gaz-solaire',
        result: "Aucune part mesurée de renouvelables sur un site EnerTchad n’est publiée.",
        method: "Le mix énergétique des sites est le périmètre annoncé. Aucune méthode de calcul détaillée n’est publiée dans la source.",
        period: "Cible à l’horizon 2030. Aucune période de mesure publiée.",
        sources: [["Mix énergétique des sites", "/journal-hybride-gaz-solaire"]]
      },
      { title: 'Capital tchadien', target: '100 % tchadien dans la trajectoire de capital publiée. Capital social : 12 M FCFA (RCCM) ; apports fondateurs déclarés : 100 M FCFA.', href: '/gouvernance#capital',
        result: "Capital social : 12 M FCFA (RCCM) ; apports fondateurs déclarés réunis : 100 M FCFA, 100 % tchadiens.",
        method: "État déclaratif tiré des jalons de constitution publiés.",
        period: "Phase de constitution.",
        sources: [["Discipline de capital", "/gouvernance#capital"], ["État publié de la gouvernance", "/gouvernance#etat-publie"]]
      }
    ]
  },
  en: {
    share: { label: "Copy link", copied: "Link copied.", manual: "Copy the link below to share this view.", input: "Link to share" },
    exportLabel: "Download CSV",
    pdf: { title: "2030 Targets · Sustainability indicators", label: "Export to PDF" },
    csvHeaders: ["Indicator", "Theme", "Status", "Target", "Published results", "Method", "Period", "Sources"],
    title: 'Sustainability indicators',
    intro: 'Each factsheet separates targets from published status. EnerTchad’s results relate to its own reporting boundary. Industry figures and incorporation milestones are identified separately.',
    filters: { theme: 'Theme', status: 'Status', allThemes: 'All themes', allStatuses: 'All statuses', reset: 'Reset filters', count: 'Indicators shown', empty: 'No indicators match these filters.' },
    label: 'View the 2030 Targets dashboard',
    target: 'Target',
    detail: 'View the factsheet',
    other: 'Source in French',
    states: ['Numerical target · no published result', 'Qualitative objective · no published numerical result', 'Incorporation-related facts published'],
    filterStates: ['Numerical target', 'Qualitative objective', 'Incorporation facts published'],
    groups: ['Health, safety and environment', 'Local contribution', 'Governance and capital'],
    legacy: [
      { title: 'Routine flaring', target: 'Zero routine flaring by 2030.', href: '/amont/methane-torchage-en#cibles',
        result: "EnerTchad has published no routine flaring volumes.",
        method: "Separate routine, non-routine and safety flaring volumes using the Zero Routine Flaring (ZRF) initiative definitions.",
        period: "2030 target. Annual reporting is planned from the first full calendar year after joining the initiative.",
        sources: [["Flaring objectives", "/amont/methane-torchage-en#cibles"], ["Indicators and reporting schedule", "/amont/methane-torchage-en#publication"]]
      },
      { title: 'Renewable share of site energy', target: 'At least 30% of the site energy mix by 2030.', href: '/journal-hybride-gaz-solaire-en',
        result: "EnerTchad has published no measured renewable share for its sites.",
        method: "The stated boundary is the site energy mix. The source does not publish a detailed calculation method.",
        period: "2030 target. No measurement period published.",
        sources: [["Site energy mix", "/journal-hybride-gaz-solaire-en"]]
      },
      { title: 'Chadian ownership', target: '100% Chadian ownership in the published capital plan. Share capital: XAF 12 million (RCCM); reported founders’ contributions: XAF 100 million.', href: '/gouvernance-en#capital',
        result: "Share capital: XAF 12 million (RCCM); reported founders’ contributions raised: XAF 100 million, 100% Chadian.",
        method: "Company-reported status taken from the published incorporation milestones.",
        period: "Incorporation phase.",
        sources: [["Capital discipline", "/gouvernance-en#capital"], ["Published governance status", "/gouvernance-en#etat-publie"]]
      }
    ]
  },
  ar: {
    share: { label: "نسخ الرابط", copied: "تم نسخ الرابط.", manual: "انسخ الرابط أدناه لمشاركة هذا العرض.", input: "رابط المشاركة" },
    exportLabel: "تنزيل ملف CSV",
    pdf: { title: "أهداف ٢٠٣٠ · مؤشرات الاستدامة", label: "تصدير إلى PDF" },
    csvHeaders: ["المؤشر", "الموضوع", "الحالة", "الهدف", "النتائج المنشورة", "المنهجية", "الفترة", "المصادر"],
    title: 'مؤشرات الاستدامة',
    intro: 'توضح كل بطاقة الهدف وحالة النشر. وتخص نتائج إينيرتشاد نطاق تقاريرها، فيما تُعرض بيانات القطاع ومراحل التأسيس بصورة منفصلة.',
    filters: { theme: 'الموضوع', status: 'الحالة', allThemes: 'جميع المواضيع', allStatuses: 'جميع الحالات', reset: 'إعادة ضبط عوامل التصفية', count: 'المؤشرات المعروضة', empty: 'لا توجد مؤشرات مطابقة لعوامل التصفية.' },
    label: 'عرض لوحة أهداف ٢٠٣٠',
    target: 'الهدف',
    detail: 'عرض البطاقة',
    other: 'المصدر بالفرنسية',
    states: ['هدف رقمي · لا نتيجة منشورة', 'هدف نوعي · لا نتيجة رقمية منشورة', 'معلومات منشورة عن التأسيس'],
    filterStates: ['هدف رقمي', 'هدف نوعي', 'معلومات منشورة عن التأسيس'],
    groups: ['الصحة والسلامة والبيئة', 'المساهمة المحلية', 'الحوكمة ورأس المال'],
    legacy: [
      { title: 'الحرق الروتيني للغاز', target: 'وقف الحرق الروتيني للغاز بحلول ٢٠٣٠.', href: '/amont/methane-torchage#cibles', hreflang: 'fr',
        result: "لم تنشر إينيرتشاد أي أحجام للحرق الروتيني للغاز.",
        method: "فصل أحجام الحرق الروتيني وغير الروتيني والحرق لأغراض السلامة وفق تعريفات مبادرة وقف الحرق الروتيني للغاز (ZRF).",
        period: "الهدف بحلول ٢٠٣٠. يُعتزم النشر سنوياً بدءاً من أول سنة تقويمية كاملة بعد الانضمام إلى المبادرة.",
        sources: [["أهداف حرق الغاز", "/amont/methane-torchage#cibles", "fr"], ["المؤشرات ومواعيد النشر", "/amont/methane-torchage#publication", "fr"]]
      },
      { title: 'حصة الطاقة المتجددة في المواقع', target: 'ما لا يقل عن ٣٠٪ من مزيج الطاقة في المواقع بحلول ٢٠٣٠.', href: '/journal-hybride-gaz-solaire', hreflang: 'fr',
        result: "لم تنشر إينيرتشاد حصة مقاسة للطاقة المتجددة في مواقعها.",
        method: "النطاق المعلن هو مزيج الطاقة في المواقع. لا ينشر المصدر منهجية حساب مفصلة.",
        period: "الهدف بحلول ٢٠٣٠. لم تُنشر فترة قياس.",
        sources: [["مزيج الطاقة في المواقع", "/journal-hybride-gaz-solaire", "fr"]]
      },
      { title: 'ملكية رأس المال التشادية', target: 'ملكية تشادية بنسبة ١٠٠٪ في خطة رأس المال المنشورة. رأس المال التأسيسي المعلن ١٠٠ مليون فرنك أفريقي.', href: '/ar-investisseurs#namudhaj',
        result: "رأس المال التأسيسي المعلن جمعه: ١٠٠ مليون فرنك أفريقي، بملكية تشادية كاملة.",
        method: "حالة معلنة تستند إلى مراحل التأسيس المنشورة.",
        period: "مرحلة التأسيس.",
        sources: [["النموذج ورأس المال", "/ar-investisseurs#namudhaj"], ["حالة الحوكمة المنشورة", "/gouvernance#etat-publie", "fr"]]
      }
    ]
  }
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function rows(lang) {
  const en = lang === 'en' ? '-en' : '';
  const sustainabilityPage = lang === 'ar' ? '/ar-societe' : (en ? '/transition-energetique-en' : '/transition-energetique/'); // 1er janv. 2027 : Durabilité fusionnée
  const localPage = lang === 'ar' ? '/ar-societe' : '/communautes' + en;
  const fact = (data, key, href, state) => {
    return { ...data[lang].metrics[key], key, href: href + '-' + key, state, factsheet: true };
  };
  const sourced = (index, key, state) => {
    return { ...copy[lang].legacy[index], key, state };
  };
  const esg = key => fact(sustainability, key, sustainabilityPage + '#indicateurs-hse-eau', key === 'gouvernance' ? 2 : 1);
  return [
    ['hse', esg('hse'), esg('methane'), sourced(0, 'torchage', 0), sourced(1, 'renouvelables', 0), esg('eau'), esg('biodiversite')],
    ['local', ...['achats-locaux','emplois-tchadiens','formation'].map((key, index) => fact(local, key, localPage + '#contenu-local', index === 2 ? 1 : 0))],
    ['gouvernance', esg('gouvernance'), sourced(2, 'capital', 2)]
  ];
}

const pdfPrefix = lang => `/cibles-2030-pdf/enertchad-cibles-2030-${lang}`;
const optionGroups = (t, groups) => groups.map(([key], index) => [key, t.groups[index]]);
const optionStates = t => t.filterStates.map((name, index) => [String(index), name]);

function exportFields(t, lang, index, {title, state, target, result, method, period, sources}) {
  const sourceLinks = sources.map(([name, url, sourceLang]) => {
    const label = sourceLang === 'fr' && lang !== 'fr' ? `${name} (${t.other})` : name;
    return [label, new URL(url, 'https://enertchad.com').href];
  });
  return [title, t.groups[index], t.states[state], target, result, method, period, sourceLinks];
}

export function* sustainabilityReports() {
  for (const [lang, t] of Object.entries(copy)) {
    const groups = rows(lang);
    const themes = [['', t.filters.allThemes], ...optionGroups(t, groups)];
    const statuses = [['', t.filters.allStatuses], ...optionStates(t)];
    const metrics = groups.flatMap(([group, ...items], index) =>
      items.map(item => ({ group, state: String(item.state), fields: exportFields(t, lang, index, item) })));
    for (const [theme, themeLabel] of themes) {
      for (const [status, statusLabel] of statuses) {
        const selected = metrics.filter(item => (!theme || item.group === theme) && (!status || item.state === status));
        if (!selected.length) continue;
        yield {
          path: `${pdfPrefix(lang)}-${theme || 'all'}-${status || 'all'}.pdf`,
          lang,
          title: t.pdf.title,
          filters: `${themeLabel} · ${statusLabel}`,
          headers: t.csvHeaders,
          countLabel: t.filters.count,
          total: metrics.length,
          rows: selected.map(item => item.fields)
        };
      }
    }
  }
}

function renderFilters(t, lang, groups) {
  const f = t.filters;
  const select = (key, label, all, options) => `
    <label for="esg-filter-${key}">${label}
      <select id="esg-filter-${key}" aria-controls="esg-results">
        <option value="">${all}</option>
        ${options.map(([value, title]) => `<option value="${value}">${title}</option>`).join('')}
      </select>
    </label>`;
  return `<div data-esg-filters hidden>
    <div class="esg-filter-fields">
      ${select('theme', f.theme, f.allThemes, optionGroups(t, groups))}
      ${select('status', f.status, f.allStatuses, optionStates(t))}
      <button type="button" data-esg-reset>${f.reset}</button>
    </div>
    <div class="esg-filter-footer">
      <p class="esg-filter-summary" role="status"><span>${f.count}</span> <bdi dir="ltr" data-esg-count></bdi><span data-esg-empty hidden>. ${f.empty}</span></p>
      <div class="esg-export-actions">
        <button type="button" data-esg-export="${escape(JSON.stringify(t.csvHeaders))}" disabled>${t.exportLabel}</button>
        <a data-esg-pdf="${pdfPrefix(lang)}" role="link" aria-disabled="true" download>${t.pdf.label}</a>
        <button type="button" data-esg-share="${dashboard[lang]}">${t.share.label}</button>
      </div>
      <p data-esg-share-feedback role="status" data-copied="${escape(t.share.copied)}" data-manual="${escape(t.share.manual)}"></p>
      <input type="text" data-esg-share-url name="dashboard-share-url" aria-label="${escape(t.share.input)}" dir="ltr" readonly hidden>
    </div>
  </div>`;
}

function render(lang) {
  const t = copy[lang];
  const metricsByGroup = rows(lang);
  const groups = metricsByGroup.map(([group, ...metrics], index) => {
    const cards = metrics.map(metric => {
      const {key, title, target, href, state, hreflang, factsheet} = metric;
      const fields = exportFields(t, lang, index, metric);
      const link = hreflang ? t.other : t.detail;
      return `<li class="pp-cell" id="esg-${key}" data-esg-metric="${key}" data-esg-export-row="${escape(JSON.stringify(fields))}"><h4>${escape(title)}</h4><p class="esg-status" data-esg-state="${state}">${t.states[state]}</p><p><strong>${t.target}</strong> ${escape(target)}</p><a class="pp-link" href="${escape(href)}" aria-label="${link} · ${escape(title)}"${factsheet ? ' data-esg-factsheet' : ''}${hreflang ? ` hreflang="${hreflang}"` : ''}>${link}</a></li>`;
    }).join('');
    return `<div class="esg-group" data-esg-group="${group}"><h3>${t.groups[index]}</h3><ul class="esg-cards">${cards}</ul></div>`;
  }).join('');
  const languages = { fr: 'Français', en: 'English', ar: 'العربية' };
  const alternateLinks = Object.entries(dashboard).filter(([code]) => code !== lang).map(([code, href]) =>
    `<a lang="${code}" hreflang="${code}" href="${href}#donnees-esg">${languages[code]}</a>`).join(' · ');
  return `<div class="pp-wrap"><div class="pp-head"><h2 id="donnees-esgT">${t.title}</h2><p class="pp-lead">${t.intro}</p></div><div class="pp-prose pp-prose-w">${renderFilters(t, lang, metricsByGroup)}<div id="esg-results">${groups}</div><p class="esg-language">${alternateLinks}</p></div></div>`;
}

const style = '<style data-esg-style>#donnees-esg .esg-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;list-style:none;padding:0;margin:0 0 1.5rem}#donnees-esg .esg-cards li{display:flex;flex-direction:column;align-items:flex-start;min-width:0;overflow-wrap:anywhere}#donnees-esg .esg-cards h4{margin:0 0 .4rem;font-size:1.06rem}#donnees-esg .esg-status{padding:.3em .65em;border:1px solid currentColor;border-radius:.4em;font-size:.85rem;line-height:1.4;margin:0 0 .5em}#donnees-esg .esg-cards a{margin-top:auto;display:inline-flex;align-items:center;min-height:44px}html[lang="ar"] #donnees-esg{scroll-margin-block-start:170px}@media(max-width:767px){#donnees-esg .esg-cards{grid-template-columns:minmax(0,1fr)}html[lang="ar"] #donnees-esg{scroll-margin-block-start:80px}}</style>';

const filterStyle = `<style>
#donnees-esg [hidden]{display:none!important}
#donnees-esg .esg-filter-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) auto;align-items:end;gap:.75rem}
#donnees-esg .esg-filter-fields label{display:grid;grid-template-columns:minmax(0,1fr);gap:.35rem;min-inline-size:0;font-weight:600}
#donnees-esg .esg-filter-fields select,#donnees-esg [data-esg-filters] button,#donnees-esg [data-esg-pdf]{min-block-size:44px;max-inline-size:100%;padding:.5rem .65rem;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.4em}
#donnees-esg .esg-filter-fields option{color:CanvasText;background:Canvas}
#donnees-esg [data-esg-filters] button{cursor:pointer}
#donnees-esg [data-esg-filters] button:disabled,#donnees-esg [data-esg-pdf][aria-disabled="true"]{cursor:default;opacity:.6}
#donnees-esg .esg-filter-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.65rem 1rem;margin-block:.75rem 1.25rem}
#donnees-esg .esg-filter-summary{margin:0;min-inline-size:0}
#donnees-esg .esg-export-actions{display:flex;flex-wrap:wrap;gap:.5rem}
#donnees-esg [data-esg-share-feedback],#donnees-esg [data-esg-share-url]{flex-basis:100%;margin:0}
#donnees-esg [data-esg-share-feedback]:empty{position:absolute}
#donnees-esg [data-esg-share-url]{box-sizing:border-box;min-inline-size:0;min-block-size:44px;padding:.5rem .65rem;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.4em}
#donnees-esg [data-esg-pdf]{display:inline-flex;align-items:center;text-decoration:none;box-sizing:border-box}
@media(max-width:900px){#donnees-esg .esg-filter-fields{grid-template-columns:minmax(0,1fr)}#donnees-esg .esg-filter-fields button{justify-self:start}}
</style>`;

const backlinks = {
  '/transition-energetique/': ['fr','indicateurs-hse-eau'], '/transition-energetique-en': ['en','indicateurs-hse-eau'],
  '/communautes': ['fr','contenu-local'], '/communautes-en': ['en','contenu-local'],
  '/ar-societe': ['ar','contenu-local','indicateurs-hse-eau'],
  '/ar': ['ar','impact']
};

export function withSustainabilityDashboard(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  const lang = Object.keys(dashboard).find(code => dashboard[code] === route);
  if (lang && !html.includes('data-esg-style')) {
    const output = editSection(html, 'donnees-esg', block =>
      block.slice(0, block.indexOf('>') + 1) + render(lang) + '</section>');
    return output.replace('</head>', style + filterStyle + filterScript + '</head>');
  }
  const config = backlinks[route];
  if (!config || html.includes('data-esg-backlink')) return html;
  const [code, ...sections] = config;
  const link = `<div class="${route === '/ar' ? 'et-inner' : 'pp-wrap'}"><p><a class="pp-link" data-esg-backlink href="${dashboard[code]}#donnees-esg">${copy[code].label}</a></p></div>`;
  for (const id of sections) html = editSection(html, id, block => block.replace('</section>', link + '</section>'));
  return route === '/ar' ? html : html.replace('</head>', filterScript + '</head>');
}
