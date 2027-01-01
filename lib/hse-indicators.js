import { readFileSync } from 'node:fs';
import { editSection } from './national-programme.js';
import { indicatorDetails, indicatorStyle } from './local-content.js';

const content = JSON.parse(readFileSync('assets/data/hse-indicators.json', 'utf8'));
// 1er janvier 2027 : la page Durabilité est fusionnée dans Transition énergétique & durabilité (choix du DG).
const hubs = { fr: '/transition-energetique/', en: '/transition-energetique-en', ar: '/ar-societe' };
const anchor = 'indicateurs-hse-eau';

const entries = {
  '/engagements': ['fr', 'plan-environnemental', 'biodiversite'],
  '/engagements-en': ['en', 'plan-environnemental', 'biodiversite'],
  '/gouvernance': ['fr', 'etat-publie', 'gouvernance'],
  '/gouvernance-en': ['en', 'etat-publie', 'gouvernance'],
  '/cadre-hse': ['fr', 'publication', 'hse'],
  '/cadre-hse-en': ['en', 'publication', 'hse'],
  '/amont/methane-torchage': ['fr', 'publication', 'methane'],
  '/amont/methane-torchage-en': ['en', 'publication', 'methane'],
  '/stim/eau': ['fr', 'detail', 'eau'],
  '/stim/eau-en': ['en', 'detail', 'eau'],
  '/cibles-2030': ['fr', 'donnees-esg'],
  '/cibles-2030-en': ['en', 'donnees-esg'],
  '/': ['fr', 'impact'],
  '/index-en': ['en', 'impact'],
  '/ar': ['ar', 'impact']
};

function addLink(html, lang, section, metric) {
  const href = `${hubs[lang]}#${anchor}${metric ? '-' + metric : ''}`;
  if (html.includes(`data-hse-link="${href}"`)) return html;
  const link = `<a class="pp-link" data-hse-link="${href}" href="${href}">${content[lang].linkLabel}</a>`;
  const wrap = section === 'impact' ? 'et-inner' : 'pp-wrap';
  return editSection(html, section, block => block.replace('</section>', `<div class="${wrap}"><p>${link}</p></div></section>`));
}

export function withHseIndicators(html) {
  const route = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1] || '/';
  const lang = Object.keys(hubs).find(code => hubs[code] === route);
  if (!lang) return entries[route] ? addLink(html, ...entries[route]) : html;
  if (html.includes(`id="${anchor}"`)) return html;
  const section = `<section id="${anchor}" class="pp-mist" aria-labelledby="${anchor}-titre"><div class="pp-wrap"><div class="pp-head"><h2 id="${anchor}-titre">${content[lang].title}</h2></div>${indicatorDetails(content, lang, hubs, anchor)}</div></section>`;
  const before = lang === 'ar' ? 'hawkama' : 'emissions';
  let output = html.replace(`<section id="${before}"`, section + `<section id="${before}"`);
  if (lang !== 'ar') {
    for (const key of ['biodiversite', 'gouvernance']) output = addLink(output, lang, key, key);
  }
  return output.includes('data-local-content-style') ? output : output.replace('</head>', indicatorStyle + '</head>');
}
