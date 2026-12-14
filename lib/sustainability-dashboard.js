import { readFileSync } from 'node:fs';
import { editSection } from './national-programme.js';

const sustainability = JSON.parse(readFileSync('assets/data/hse-indicators.json', 'utf8'));
const local = JSON.parse(readFileSync('assets/data/local-content.json', 'utf8'));
const dashboard = { fr: '/cibles-2030', en: '/cibles-2030-en', ar: '/ar-cibles-2030' };
const copy = {
  fr: {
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
      ['Torchage de routine', 'Zéro torchage de routine à l’horizon 2030.', '/amont/methane-torchage#cibles'],
      ['Part des renouvelables sur site', 'Au moins 30 % du mix énergétique de site à l’horizon 2030.', '/journal-hybride-gaz-solaire'],
      ['Capital tchadien', '100 % tchadien dans la trajectoire de capital publiée. Capital fondateur déclaré : 100 M FCFA.', '/gouvernance#capital']
    ]
  },
  en: {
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
      ['Routine flaring', 'Zero routine flaring by 2030.', '/amont/methane-torchage-en#cibles'],
      ['Renewable share of site energy', 'At least 30% of the site energy mix by 2030.', '/journal-hybride-gaz-solaire-en'],
      ['Chadian ownership', '100% Chadian ownership in the published capital plan. Reported founding capital: XAF 100 million.', '/gouvernance-en#capital']
    ]
  },
  ar: {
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
      ['الحرق الروتيني للغاز', 'وقف الحرق الروتيني للغاز بحلول ٢٠٣٠.', '/amont/methane-torchage#cibles', 'fr'],
      ['حصة الطاقة المتجددة في المواقع', 'ما لا يقل عن ٣٠٪ من مزيج الطاقة في المواقع بحلول ٢٠٣٠.', '/journal-hybride-gaz-solaire', 'fr'],
      ['ملكية رأس المال التشادية', 'ملكية تشادية بنسبة ١٠٠٪ في خطة رأس المال المنشورة. رأس المال التأسيسي المعلن ١٠٠ مليون فرنك أفريقي.', '/ar-investisseurs#namudhaj']
    ]
  }
};

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function rows(lang) {
  const en = lang === 'en' ? '-en' : '';
  const sustainabilityPage = lang === 'ar' ? '/ar-societe' : '/durabilite' + en;
  const localPage = lang === 'ar' ? '/ar-societe' : '/communautes' + en;
  const fact = (data, key, href, state) => {
    const {title, target} = data[lang].metrics[key];
    return {key, title, target, href: href + '-' + key, state};
  };
  const sourced = (index, key, state) => {
    const [title, target, href, hreflang] = copy[lang].legacy[index];
    return {key, title, target, href, state, hreflang};
  };
  const esg = key => fact(sustainability, key, sustainabilityPage + '#indicateurs-hse-eau', key === 'gouvernance' ? 2 : 1);
  return [
    ['hse', esg('hse'), esg('methane'), sourced(0, 'torchage', 0), sourced(1, 'renouvelables', 0), esg('eau'), esg('biodiversite')],
    ['local', ...['achats-locaux','emplois-tchadiens','formation'].map((key, index) => fact(local, key, localPage + '#contenu-local', index === 2 ? 1 : 0))],
    ['gouvernance', esg('gouvernance'), sourced(2, 'capital', 2)]
  ];
}

function renderFilters(t, groups) {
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
      ${select('theme', f.theme, f.allThemes, groups.map(([key], index) => [key, t.groups[index]]))}
      ${select('status', f.status, f.allStatuses, t.filterStates.map((name, index) => [index, name]))}
      <button type="button" data-esg-reset>${f.reset}</button>
    </div>
    <p class="esg-filter-summary" role="status"><span>${f.count}</span> <bdi dir="ltr" data-esg-count></bdi><span data-esg-empty hidden>. ${f.empty}</span></p>
  </div>`;
}

function render(lang) {
  const t = copy[lang];
  const metricsByGroup = rows(lang);
  const groups = metricsByGroup.map(([group, ...metrics], index) => {
    const cards = metrics.map(({key, title, target, href, state, hreflang}) => {
      const link = hreflang ? t.other : t.detail;
      return `<li class="pp-cell" id="esg-${key}" data-esg-metric="${key}"><h4>${escape(title)}</h4><p class="esg-status" data-esg-state="${state}">${t.states[state]}</p><p><strong>${t.target}</strong> ${escape(target)}</p><a class="pp-link" href="${escape(href)}" aria-label="${link} · ${escape(title)}"${hreflang ? ` hreflang="${hreflang}"` : ''}>${link}</a></li>`;
    }).join('');
    return `<div class="esg-group" data-esg-group="${group}"><h3>${t.groups[index]}</h3><ul class="esg-cards">${cards}</ul></div>`;
  }).join('');
  const languages = { fr: 'Français', en: 'English', ar: 'العربية' };
  const alternateLinks = Object.entries(dashboard).filter(([code]) => code !== lang).map(([code, href]) =>
    `<a lang="${code}" hreflang="${code}" href="${href}#donnees-esg">${languages[code]}</a>`).join(' · ');
  return `<div class="pp-wrap"><div class="pp-head"><h2 id="donnees-esgT">${t.title}</h2><p class="pp-lead">${t.intro}</p></div><div class="pp-prose pp-prose-w">${renderFilters(t, metricsByGroup)}<div id="esg-results">${groups}</div><p class="esg-language">${alternateLinks}</p></div></div>`;
}

const style = '<style data-esg-style>#donnees-esg .esg-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;list-style:none;padding:0;margin:0 0 1.5rem}#donnees-esg .esg-cards li{display:flex;flex-direction:column;align-items:flex-start;min-width:0;overflow-wrap:anywhere}#donnees-esg .esg-cards h4{margin:0 0 .4rem;font-size:1.06rem}#donnees-esg .esg-status{padding:.3em .65em;border:1px solid currentColor;border-radius:.4em;font-size:.85rem;line-height:1.4;margin:0 0 .5em}#donnees-esg .esg-cards a{margin-top:auto;display:inline-flex;align-items:center;min-height:44px}html[lang="ar"] #donnees-esg{scroll-margin-block-start:170px}@media(max-width:767px){#donnees-esg .esg-cards{grid-template-columns:minmax(0,1fr)}html[lang="ar"] #donnees-esg{scroll-margin-block-start:80px}}</style>';

const filterStyle = `<style>
#donnees-esg [hidden]{display:none!important}
#donnees-esg .esg-filter-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) auto;align-items:end;gap:.75rem}
#donnees-esg .esg-filter-fields label{display:grid;grid-template-columns:minmax(0,1fr);gap:.35rem;min-inline-size:0;font-weight:600}
#donnees-esg .esg-filter-fields select,#donnees-esg .esg-filter-fields button{min-block-size:44px;max-inline-size:100%;padding:.5rem .65rem;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.4em}
#donnees-esg .esg-filter-fields option{color:CanvasText;background:Canvas}
#donnees-esg .esg-filter-fields button{cursor:pointer}
#donnees-esg .esg-filter-summary{margin-block:.6rem 1.25rem}
@media(max-width:900px){#donnees-esg .esg-filter-fields{grid-template-columns:minmax(0,1fr)}#donnees-esg .esg-filter-fields button{justify-self:start}}
</style>`;


const backlinks = {
  '/durabilite': ['fr','indicateurs-hse-eau'], '/durabilite-en': ['en','indicateurs-hse-eau'],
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
    return output.replace('</head>', style + filterStyle + '<script src="/assets/chrome/sustainability-filters.js" defer></script></head>');
  }
  const config = backlinks[route];
  if (!config || html.includes('data-esg-backlink')) return html;
  const [code, ...sections] = config;
  const link = `<div class="${route === '/ar' ? 'et-inner' : 'pp-wrap'}"><p><a class="pp-link" data-esg-backlink href="${dashboard[code]}#donnees-esg">${copy[code].label}</a></p></div>`;
  for (const id of sections) html = editSection(html, id, block => block.replace('</section>', link + '</section>'));
  return html;
}
