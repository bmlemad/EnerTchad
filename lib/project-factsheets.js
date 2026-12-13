import { readFileSync } from 'node:fs';
import { htmlToDOM } from 'html-react-parser';

const { reviewed, projects } = JSON.parse(readFileSync('assets/data/project-factsheets.json', 'utf8'));
const { projects: portfolioTitles } = JSON.parse(readFileSync('assets/data/business-journeys.json', 'utf8'));

const wording = {
  fr: {
    labels: ['Lieu', 'Statut daté', 'Dernier jalon documenté', 'Prochaine décision', 'Source'],
    status: 'Objectif · non opérationnel',
    source: 'Carnet technique',
    reviewDate: 'Revue des informations publiques',
    sourceDate: 'Publication de la source',
    index: 'Fiches des six autres projets'
  },
  en: {
    labels: ['Location', 'Dated status', 'Latest documented milestone', 'Next decision', 'Source'],
    status: 'Target · not operational',
    source: 'Technical Journal',
    reviewDate: 'Public information reviewed',
    sourceDate: 'Source published',
    index: 'Factsheets for the other six projects'
  },
  ar: {
    labels: ['الموقع', 'الحالة وتاريخ مراجعتها', 'آخر مرحلة موثّقة', 'القرار التالي', 'المصدر'],
    status: 'مشروع مقترح لم يدخل مرحلة التشغيل',
    source: 'مقال تقني',
    reviewDate: 'مراجعة المعلومات العامة',
    sourceDate: 'تاريخ نشر المصدر',
    index: 'ملخّصات المشاريع الستة الأخرى'
  }
};

const locale = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-u-nu-arab' };
const routeFor = { fr: '/projets', en: '/projets-en', ar: '/ar-projets' };
const escape = str => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function date(iso, lang) {
  const label = new Intl.DateTimeFormat(locale[lang], {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(iso));
  return `<time datetime="${iso}">${label}</time>`;
}

function sourceLink(project, lang) {
  const { path, reference } = project.source;
  const targetLang = lang === 'ar' ? 'fr' : lang;
  const href = path + (targetLang === 'en' ? '-en' : '');
  const label = reference || wording[lang].source;
  const languageNote = lang === 'ar' ? ' بالفرنسية' : '';
  return `<a href="${href}" hreflang="${targetLang}"><bdi>${label}</bdi>${languageNote}</a>`;
}

function languageLinks(projectId, lang) {
  const names = { fr: 'Français', en: 'English', ar: 'العربية' };
  return Object.entries(routeFor).filter(([key]) => key !== lang).map(([key, route]) =>
    `<a class="pp-link" lang="${key}" hreflang="${key}" href="${route}#projet-${projectId}">${names[key]}</a>`
  ).join(' · ');
}

function facts(projectKey, lang) {
  const project = projects[projectKey];
  const copy = project[lang];
  const ui = wording[lang];
  const status = `${ui.status}<br>${ui.reviewDate} · ${date(reviewed, lang)}`;
  const milestone = escape(copy.milestone);
  const source = `${sourceLink(project, lang)}<br>${ui.sourceDate} · ${date(project.source.date, lang)}`;
  const fields = [escape(copy.location), status, milestone, escape(copy.decision), source];
  return { status, source, fields, title: escape(copy.title) };
}

function factsheet(projectKey, lang) {
  const { fields } = facts(projectKey, lang);
  const labels = wording[lang].labels;
  const fieldKeys = ['location', 'status', 'milestone', 'decision', 'source'];
  return `<dl class="et-project-facts" data-project-facts="${projectKey}">${fields.map((value, index) =>
    `<div data-fact="${fieldKeys[index]}"><dt><strong>${labels[index]}</strong></dt><dd>${value}</dd></div>`
  ).join('')}</dl><p class="et-project-languages">${languageLinks(projectKey, lang)}</p>`;
}

function arabicFactsheets(html) {
  const ids = Object.keys(projects);
  const index = ids.map(key => `<li><a href="#projet-${key}">${facts(key, 'ar').title}</a></li>`).join('');
  const sections = ids.map(key => `<section id="projet-${key}" aria-labelledby="project-title-${key}"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><h2 id="project-title-${key}">${facts(key, 'ar').title}</h2>${factsheet(key, 'ar')}</div></div></section>`).join('');
  return html.replace('<div data-ar-project-factsheets></div>', () =>
    `<section id="fiches-projets" class="pp-mist" aria-labelledby="all-project-summaries"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><h2 id="all-project-summaries">${wording.ar.index}</h2><p>لكل مشروع موقع وحالة مؤرّخة وآخر مرحلة موثّقة والقرار التالي ومصدر عام.</p><ul>${index}</ul></div></div></section>${sections}`);
}

function portfolioRows(html, lang) {
  const all = [];
  function walk(node) {
    all.push(node);
    for (const child of node.children ?? []) walk(child);
  }
  function text(node) {
    return node?.data ?? (node?.children ?? []).map(text).join('');
  }
  htmlToDOM(html, { withStartIndices: true, withEndIndices: true }).forEach(walk);
  const updates = [];
  for (const node of all) {
    const key = node.attribs?.['data-project-reference'];
    if (node.name === 'article' && projects[key]) {
      const before = html.slice(node.startIndex, node.endIndex + 1);
      const start = before.indexOf('</h3>') + '</h3>'.length;
      const contact = before.indexOf('<a class="et-project-contact"');
      if (start > 4 && contact > start) {
        const block = before.slice(0, start).replace(/<p class="mod-status">[^<]+<\/p>/, '') +
          factsheet(key, lang) + before.slice(contact);
        updates.push([node.startIndex, node.endIndex + 1, block]);
      }
    }
    if (node.name !== 'tr') continue;
    const heading = node.children.find(child => child.name === 'th' && child.attribs.scope === 'row');
    const title = text(heading).trim();
    const id = Object.keys(projects).find(key => portfolioTitles[key][lang] === title);
    if (!id) continue;
    const { status, source } = facts(id, lang);
    const link = lang === 'en' ? 'View full factsheet' : 'Voir la fiche complète';
    const decision = escape(projects[id][lang].decision);
    const row = `<tr><th scope="row">${escape(title)}<br><a href="#projet-${id}">${link}</a></th><td>${status}</td><td>${decision}</td><td>${source}</td></tr>`;
    updates.push([node.startIndex, node.endIndex + 1, row]);
  }
  for (const [start, end, block] of updates.sort((a, b) => b[0] - a[0])) {
    html = html.slice(0, start) + block + html.slice(end);
  }
  const intro = lang === 'en'
    ? 'Each factsheet states when the public information was reviewed. Source dates refer to publications. The next decisions depend on the conditions listed.'
    : 'Chaque fiche indique la date de revue des informations publiques. Les dates des sources correspondent à leur publication. Les prochaines décisions restent soumises aux conditions indiquées.';
  return html.replace(/(<h2 id="et-progress-title">[^<]+<\/h2>)<p>[^<]+<\/p>/, (_, heading) =>
    `${heading}<p>${intro}</p>`);
}

const factsheetStyle = '<style data-project-facts-style>.et-project-facts{display:grid;gap:.85rem;margin-block:.85rem 1.1rem}.et-project-facts dd{margin:0}.et-project-facts [data-fact]{min-width:0;overflow-wrap:anywhere}</style>';

export function withProjectFactsheets(html, route) {
  const lang = Object.keys(routeFor).find(key => routeFor[key] === route);
  if (!lang || html.includes('data-project-facts-style')) return html;
  const rendered = lang === 'ar' ? arabicFactsheets(html) : portfolioRows(html, lang);
  return rendered.replace('</head>', factsheetStyle + '</head>');
}
