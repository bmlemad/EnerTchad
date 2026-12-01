import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const css = readFileSync(resolve(process.cwd(), 'assets/chrome/visual-coherence.css'), 'utf8');

// Keep content, controls, language destinations and legacy anchors intact.
export function withVisualCoherence(html) {
  if (!html || html.includes('data-et-visual-coherence')) return html;
  const path = html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/i)?.[1];
  const home = path === '/' || path === '/index-en';
  const brand = path === '/tchadium' || path === '/tchadium-en';
  const clients = ['/clients', '/clients-en', '/boutique/clients', '/boutique/en/clients'].includes(path);
  if (!home && !brand && !clients) return html;
  const en = /<html\b[^>]*lang="en"/i.test(html);
  const kind = home ? 'home' : brand ? 'brand' : 'clients';
  html = html.replace(/<body\b/, `<body data-et-visual-coherence="${kind}"`);
  if (home) {
    // An explicit inline box preserves the word space beside the italic phrase.
    html = html.replace(/(<h1\b[^>]*id="ph-h1"[^>]*>[\s\S]*?<\/em>)\s*(du Tchad\.|of Chad\.|in Chad\.)/i,
      '$1 <span class="et-title-tail">$2</span>');
  }
  if (brand && !html.includes('data-tchadium-hero-actions')) {
    const actions = `<div class="pp-actions" data-tchadium-hero-actions><a class="pp-btn pp-btn-light" href="#marque">${en ? 'Explore the project' : 'Explorer le projet'}</a><a class="pp-btn pp-btn-line" href="/contact${en ? '-en' : ''}?profil=partenariat#ctForm">${en ? 'Propose a partnership' : 'Proposer un partenariat'}</a></div>`;
    html = html.replace(/(<p class="pp-sublead">[\s\S]*?<\/p>)(\s*<div class="pp-figs")/, '$1' + actions + '$2');
    if (!html.includes('data-tchadium-hero-actions')) throw new Error('Tchadium hero insertion point changed');
  }
  // First named layer: scoped important rules can beat the historical glass layer
  // without new ID-specificity chains. Other pages do not receive this sheet.
  return html.replace(/<head\b[^>]*>/i, head => head + '<style data-et-visual-coherence-css>' + css + '</style>');
}
