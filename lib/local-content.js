import { readFileSync } from 'node:fs';
import { editSection } from './national-programme.js';

const content = JSON.parse(readFileSync('assets/data/local-content.json', 'utf8'));
const hub = { fr: '/communautes', en: '/communautes-en', ar: '/ar-societe' };
const anchor = 'contenu-local';
const locale = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-u-nu-arab' };
const fields = ['target', 'result', 'method', 'period', 'sources'];
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function localContentLink(lang, fragment = anchor) {
  return `<a class="pp-link" href="${hub[lang]}#${fragment}">${escape(content[lang].linkLabel)}</a>`;
}

function date(lang, reviewed) {
  const label = new Intl.DateTimeFormat(locale[lang], {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(reviewed));
  return `<time datetime="${reviewed}">${label}</time>`;
}

function sourceList(sources) {
  return '<ul>' + sources.map(([label, href, language]) => {
    const formatted = escape(label).replace(/(CP-2026-\d+)/, '<bdi>$1</bdi>');
    const languageNote = language === 'fr' ? ' (بالفرنسية)' : '';
    return `<li><a href="${escape(href)}"${language ? ` hreflang="${language}"` : ''}>${formatted}${languageNote}</a></li>`;
  }).join('') + '</ul>';
}

function languageLinks(lang, hub, anchor) {
  const names = { fr: 'Français', en: 'English', ar: 'العربية' };
  return Object.entries(names).filter(([code]) => code !== lang).map(([code, label]) =>
    `<a lang="${code}" hreflang="${code}" href="${hub[code]}#${anchor}">${label}</a>`
  ).join(' · ');
}

export function indicatorDetails(content, lang, hub, anchor) {
  const data = content[lang];
  const metrics = Object.entries(data.metrics);
  const links = metrics.map(([key, metric]) => `<li><a href="#${anchor}-${key}">${escape(metric.title)}</a></li>`).join('');
  const records = metrics.map(([key, metric]) => {
    const id = `${anchor}-${key}`;
    const values = fields.map((field, index) => {
      const body = field === 'sources' ? sourceList(metric.sources) : escape(metric[field]);
      return `<div data-local-field="${field}"><dt><strong>${data.labels[index]}</strong></dt><dd>${body}</dd></div>`;
    }).join('');
    return `<article id="${id}" class="pp-cell" data-local-metric="${key}" aria-labelledby="${id}-titre"><h3 id="${id}-titre">${escape(metric.title)}</h3><dl>${values}</dl></article>`;
  }).join('');
  return `<div class="pp-prose pp-prose-w" data-local-content><p>${escape(data.intro)}</p><p>${data.reviewLabel} ${date(lang, content.reviewed)}.</p><ul class="local-content-index">${links}</ul><div class="local-content-metrics">${records}</div><p class="local-content-languages">${languageLinks(lang, hub, anchor)}</p></div>`;
}

export const indicatorStyle = '<style data-local-content-style>'
  + '[data-local-content] .local-content-index{display:flex;flex-wrap:wrap;gap:6px 20px;padding:0;list-style:none}'
  + '[data-local-content] .local-content-index a{display:inline-flex;align-items:center;min-height:44px}'
  + '.local-content-metrics{display:grid;gap:16px}.local-content-metrics article{min-width:0}'
  + '.local-content-metrics dl{display:grid;gap:14px 28px;margin:0}'
  + '.local-content-metrics dd{margin:0;overflow-wrap:anywhere}.local-content-metrics h3{margin-block:0 14px}'
  + 'html[lang="ar"] :is(#contenu-local,#indicateurs-hse-eau,.local-content-metrics article){scroll-margin-block-start:170px}'
  + '@media(max-width:767px){html[lang="ar"] :is(#contenu-local,#indicateurs-hse-eau,.local-content-metrics article){scroll-margin-block-start:80px}}'
  + '@media(min-width:840px){.local-content-metrics dl{grid-template-columns:repeat(2,minmax(0,1fr))}.local-content-metrics [data-local-field="sources"]{grid-column:1/-1}}'
  + '</style>';

function insertDetails(html, lang) {
  if (lang === 'ar') {
    return html.replace('<section id="hawkama"', () =>
      `<section id="${anchor}" class="pp-mist" aria-labelledby="contenu-local-titre"><div class="pp-wrap"><div class="pp-head"><h2 id="contenu-local-titre">${content.ar.title}</h2></div>${indicatorDetails(content, 'ar', hub, anchor)}</div></section><section id="hawkama"`);
  }
  return editSection(html, anchor, block => {
    const start = block.indexOf('<div class="pp-prose pp-prose-w">');
    if (start < 0) return block;
    return block.slice(0, start) + indicatorDetails(content, lang, hub, anchor) + '</div></section>';
  });
}

const relatedPages = {
  '/achats': ['fr', 'galyam', 'achats-locaux'],
  '/achats-en': ['en', 'galyam', 'achats-locaux'],
  '/carrieres': ['fr', 'approche', 'emplois-tchadiens'],
  '/carrieres-en': ['en', 'approche', 'emplois-tchadiens'],
  '/tchaditude/': ['fr', 'academie', 'formation'],
  '/pole-tchaditude-en': ['en', 'academie', 'formation']
};

const home = {
  '/': ['fr', 'Contenu local', 'Achats locaux', 'Emploi', 'Emplois tchadiens'],
  '/index-en': ['en', 'Local content', 'Local procurement', 'Jobs', 'Chadian employment'],
  '/ar': ['ar', 'المحتوى المحلي', 'المشتريات المحلية', 'فرص العمل', 'الوظائف التي يشغلها تشاديون']
};

function addRelatedLink(html, lang, section, fragment) {
  const link = localContentLink(lang, `${anchor}-${fragment}`);
  return editSection(html, section, block => block.replace('</section>', () =>
    `<div class="pp-wrap"><div class="pp-prose pp-prose-w"><p>${link}</p></div></div></section>`));
}

export function withLocalContent(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1] || '/';
  const lang = Object.keys(hub).find(code => hub[code] === route);
  if (lang && !html.includes('data-local-content-style')) {
    return insertDetails(html, lang).replace('</head>', indicatorStyle + '</head>');
  }
  const landing = home[route];
  if (landing) {
    const [code, oldPurchasing, purchasing, oldJobs, jobs] = landing;
    return editSection(html, 'impact', block => {
      const summary = content[code];
      const localized = code === 'ar'
        ? block.replace('المهن والمهارات والترشّح.', 'مسارات تقنية مقترحة. لم يُنشر عدد المتدرّبين أو ساعات التدريب.').replace('برنامج غير منشور', 'هدف نوعي · لم تُنشر نتيجة رقمية')
        : block;
      return localized.replace(`<h3>${oldPurchasing}</h3>`, `<h3>${purchasing}</h3>`)
        .replace(`<h3>${oldJobs}</h3>`, `<h3>${jobs}</h3>`)
        .replace(/(<h2 id="impact-title">[^<]+<\/h2><p\b[^>]*>[^<]+<\/p>)/, (_, intro) =>
          intro + `<p><a class="pp-link" href="${hub[code]}#${anchor}">${summary.linkLabel}</a></p>`);
    });
  }
  const related = relatedPages[route];
  return related ? addRelatedLink(html, ...related) : html;
}
