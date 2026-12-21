import { moderniseClients } from './clients.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { htmlToDOM } from 'html-react-parser';
import { logoSvg } from '../../lib/logo.js'; // lot 29 (B3)

export const corporate = 'https://enertchad.com';
// 21 décembre 2026 : page Opportunités, deuxième entrée de l'Atlas (mission fixée par le DG : faire découvrir les
// opportunités du secteur pétrolier tchadien, contribution d'EnerTchad à son développement responsable) ; page
// Développement responsable (même jour), troisième entrée ; libellés du menu raccourcis pour que les huit
// entrées tiennent sur une ligne (titres complets dans chaque page).
export const atlasSlugs = ['', 'opportunites', 'developpement-responsable', 'carte', 'bassins-champs', 'infrastructures', 'cadre-sectoriel', 'sources'];
export const commercialPages = [
  { source: 'aval/boutique.html', route: '/boutique/', local: '/boutique', language: 'fr', kind: 'catalogue' },
  { source: 'aval/boutique-en.html', route: '/boutique/en/', local: '/en/boutique', language: 'en', kind: 'catalogue' },
  { source: 'clients.html', route: '/boutique/clients', local: '/', language: 'fr', kind: 'clients' },
  { source: 'clients-en.html', route: '/boutique/en/clients', local: '/en/', language: 'en', kind: 'clients' }
];
export const atlasPages = ['fr', 'en'].flatMap(language => atlasSlugs.map(slug => ({
  source: slug ? `atlas/${slug}${language === 'en' ? '-en' : ''}.html` : language === 'en' ? 'atlas-en.html' : 'atlas/index.html',
  route: slug ? `/atlas/${slug}${language === 'en' ? '-en' : ''}` : language === 'en' ? '/atlas-en' : '/atlas/',
  local: slug ? `${language === 'en' ? '/en' : ''}/${slug}` : language === 'en' ? '/en/' : '/',
  language, kind: slug || 'home'
})));

function nodes(html) {
  const result = [];
  const walk = n => { result.push(n); (n.children || []).forEach(walk); };
  htmlToDOM(html, {withStartIndices: true, withEndIndices: true}).forEach(walk);
  return result;
}
const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function sharedControlsOnce(html, version) {
  const path = '/assets/chrome/coherence-20261013.js';
  const src = `${path}?v=${version}`;
  const scripts = nodes(html).filter(n => n.name === 'script' && (n.attribs?.src || '').split(/[?#]/)[0] === path);
  if (!scripts.length) return html.replace(/<\/body>(?![\s\S]*<\/body>)/, `<script defer src="${src}"></script></body>`);
  // Keep the original execution order and attributes, refreshing only its URL.
  // Later copies would execute the same classic script again, even when cached.
  for (let i = scripts.length - 1; i >= 0; i--) {
    const n = scripts[i];
    const tag = html.slice(n.startIndex, n.endIndex + 1);
    const replacement = i === 0 ? tag.replace(/\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `src="${src}"`) : '';
    html = html.slice(0, n.startIndex) + replacement + html.slice(n.endIndex + 1);
  }
  return html;
}

// One editorial source per page. Public paths work immediately; domain-specific
// copies are only mounted on their assigned Netlify aliases after DNS activation.
export function renderSubsite(html, page, space, hosted = false) {
  const pages = space === 'boutique' ? commercialPages : atlasPages;
  if (page.kind === 'clients') html = moderniseClients(html, page.language === 'en');
  // Read at render time: preparation may have just updated the shared controls.
  const coherenceHash = createHash('sha256').update(readFileSync(new URL('../../assets/chrome/coherence-20261013.js', import.meta.url))).digest('hex').slice(0, 12);
  const en = page.language === 'en';
  const origin = hosted ? `https://${space === 'boutique' ? 'clients' : space}.enertchad.com` : corporate;
  const pathFor = p => hosted ? p.local : p.route;
  const url = p => origin + pathFor(p);
  const byRoute = new Map(pages.flatMap(p => [[p.route, p], [p.route.replace(/\/$/, ''), p], ['/' + p.source.replace(/\.html$/, ''), p], ['/' + p.source, p]]));
  if (space === 'boutique') {
    byRoute.set('/boutique', commercialPages[0]); byRoute.set('/boutique-en', commercialPages[1]);
  }
  const ownLink = href => {
    if (!href.startsWith('/') && !href.startsWith(corporate + '/')) return href;
    const relative = href.startsWith(corporate) ? href.slice(corporate.length) : href;
    const match = relative.match(/^([^?#]*)([?#].*)?$/);
    const target = byRoute.get(match[1]);
    // lot16 : liens racine-relatifs sur enertchad.com ; absolus seulement pour les copies hébergées sur un autre domaine.
    return target ? pathFor(target) + (match[2] || '') : (hosted ? corporate : '') + relative;
  };
  // Change anchor destinations only; preserve scripts, SVG use references,
  // resource URLs and fragment links used by catalogue and map widgets.
  let output = html.replace(/<a\b[^>]*>/g, tag => tag.replace(/\bhref="([^"]*)"/, (_, href) => `href="${ownLink(href)}"`));
  const navOrigin = hosted ? corporate : '';
  const partner = space === 'boutique' ? 'atlas' : 'boutique';
  const partnerUrl = hosted ? `https://${partner === 'boutique' ? 'clients' : partner}.enertchad.com${en ? '/en/' : '/'}` : navOrigin + (partner === 'atlas' ? en ? '/atlas-en' : '/atlas/' : en ? '/boutique/en/' : '/boutique/');
  const sibling = pages.find(p => p.kind === page.kind && p.language !== page.language);
  const client = commercialPages.find(p => p.kind === 'clients' && p.language === page.language);
  const catalogue = commercialPages.find(p => p.kind === 'catalogue' && p.language === page.language);
  const links = space === 'boutique' ? [
    [pathFor(catalogue), en ? 'Catalogue' : 'Catalogue', page.kind === 'catalogue'],
    [pathFor(client), en ? 'Solutions & services' : 'Solutions & services', page.kind === 'clients'],
    [pathFor(client) + '#operateurs', en ? 'Engineering' : 'Ingénierie', false],
    [pathFor(catalogue) + '#boutique', en ? 'Prepare a quote' : 'Préparer un devis', false]
  ] : atlasPages.filter(p => p.language === page.language).map((p, i) => [pathFor(p), (en ? ['Home', 'Opportunities', 'Responsibility', 'Map', 'Basins', 'Infrastructure', 'Framework', 'Sources'] : ['Accueil', 'Opportunités', 'Responsabilité', 'Carte', 'Bassins', 'Infrastructures', 'Cadre', 'Sources'])[i], page.kind === p.kind]);
  const label = space === 'boutique' ? en ? 'Customer space' : 'Espace clients' : 'Atlas';
  // Header aligned on the corporate navigation (audit, item 7): utility bar with
  // Contact, FR · EN, Arabic and Invest — the same destinations as the source page's
  // own #nav (nx-langx → /ar, nx-invest → /investisseurs#souscrire) — then brand,
  // space links and the theme switch (item 6). Styles: assets/chrome/subsites.css;
  // theme switch behaviour: assets/chrome/coherence-20261013.js.
  // Mobile (≤ 900 px): a single 64 px bar (brand, theme switch, Menu). The Menu toggle is a
  // <details> placed first, as on the React pages (.sp-mobile-menu); opening it reveals the
  // utility links and the space links in place (CSS sibling selector, no script needed).
  const menuToggle = `<details class="et-al-tog"><summary aria-label="Menu"><span class="bz" aria-hidden="true"></span><span class="bz" aria-hidden="true"></span><span class="bz" aria-hidden="true"></span></summary></details>`;
  const partnerLabel = partner === 'atlas' ? 'Atlas' : en ? 'Customer space' : 'Espace clients';
  const themeLabel = en ? 'Dark mode' : 'Mode sombre';
  const themeButton = `<button type="button" class="et-theme-hdr" aria-pressed="false" aria-label="${themeLabel}" title="${themeLabel}"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 0 0 0 16.4z" fill="currentColor"/></svg></button>`;
  // Exactly one a[lang] in #nav (the FR/EN switch, as before); the Arabic link carries
  // lang on its letter only. Class names et-space-top / et-space-links are kept for QA.
  const languageSwitch = `<a class="et-al-lang" href="${pathFor(sibling)}" lang="${en ? 'fr' : 'en'}" aria-label="${en ? 'FR · EN — Version française' : 'FR · EN — English version'}" title="${en ? 'Français' : 'English'}">${en ? '<b>FR</b>&nbsp;·&nbsp;EN' : 'FR&nbsp;·&nbsp;<b>EN</b>'}</a>`;
  const arabic = `<a class="et-al-ar" href="${navOrigin}/ar" aria-label="${en ? 'Arabic version' : 'Version arabe'}"><span lang="ar">ع</span></a>`;
  const contact = `${navOrigin}/contact${en ? '-en' : ''}`;
  // 20 novembre 2026 (revue des en-têtes) : l'Atlas est l'une des sept entrées du Centre de Connaissances ; sa barre y ramène.
  const centreLink = space === 'atlas' ? `<a class="et-al-partner et-al-centre" href="${navOrigin}/savoirs${en ? '-en' : ''}">${en ? 'Knowledge Center' : 'Centre de Connaissances'}</a>` : '';
  // 3 décembre 2026 (audit de navigation) : l'Atlas et l'Espace clients n'offraient aucun accès à la recherche du site.
  const searchLink = `<a class="et-al-contact et-al-search" href="${navOrigin}/recherche${en ? '-en' : ''}">${en ? 'Search' : 'Rechercher'}</a>`;
  const header = `<nav id="nav" class="et-space-header et-al" aria-label="${en ? 'Main navigation' : 'Navigation principale'}">${menuToggle}<div class="et-space-top et-al-util"><div class="et-al-utin"><a class="et-al-back" href="${navOrigin}${en ? '/index-en' : '/'}" aria-label="${en ? 'EnerTchad corporate site' : 'Site corporate EnerTchad'}">←&nbsp;<span class="et-al-long">${en ? 'EnerTchad corporate site' : 'Site corporate EnerTchad'}</span></a><span class="et-al-pill">${centreLink}<a class="et-al-partner" href="${partnerUrl}">${partnerLabel}</a><a class="et-al-contact" href="${contact}">Contact</a>${searchLink}${languageSwitch}${arabic}<a class="et-al-invest" href="${navOrigin}/contact${en ? '-en' : ''}#ctForm">${en ? 'Discuss your needs' : 'Présenter un besoin'}</a></span></div></div><div class="et-al-bar"><a class="et-al-brand" href="${pathFor(pages.find(p => p.language === page.language && (p.kind === 'home' || p.kind === 'clients')))}" aria-label="EnerTchad — ${label}">${logoSvg()}<span class="et-al-tx et-tag"><small>${label}</small></span></a><div class="et-space-links et-al-links">${links.map(([href, text, active]) => `<a href="${href}"${active ? ' aria-current="page"' : ''}>${text}</a>`).join('')}</div>${themeButton}</div></nav>`;
  const all = nodes(output);
  const oldNav = all.find(n => n.attribs?.id === 'nav');
  if (!oldNav) throw Error('Missing main navigation in ' + page.source);
  const replacements = [[oldNav.startIndex, oldNav.endIndex + 1, header]];
  // 13 décembre 2026 (signalement du DG) : la barre du bas mobile (#nezBar) était retirée de l'Atlas et de l'Espace
  // clients, seules pages du site sans elle sur téléphone ; elle est désormais conservée, comme partout ailleurs.
  if (space === 'boutique' && page.kind !== 'clients') {
    const hero = all.find(n => n.attribs?.id === 'top-pole' && /(?:^|\s)pp-hero(?:\s|$)/.test(n.attribs?.class || ''));
    const wrap = hero?.children?.find(n => /(?:^|\s)pp-wrap(?:\s|$)/.test(n.attribs?.class || ''));
    // The premium stylesheet has 24-ID specificity. Inline custom-property
    // fallbacks preserve desktop sizing while removing its fixed-nav gap on mobile.
    for (const [node, style] of [[hero, 'min-height:var(--et-space-hero-min-height,clamp(560px,78svh,780px))!important'], [wrap, 'padding-top:var(--et-space-hero-top,190px)!important']]) {
      if (!node || node.attribs.style) throw Error('Review commercial hero spacing in ' + page.source);
      const end = output.indexOf('>', node.startIndex) + 1;
      replacements.push([node.startIndex, end, output.slice(node.startIndex, end).replace(/>$/, ` style="${style}">`)]);
    }
  }
  if (space === 'atlas') {
    for (const n of all.filter(n => /(?:^|\s)atlas-(?:languages|nav)(?:\s|$)/.test(n.attribs?.class || ''))) replacements.push([n.startIndex, n.endIndex + 1, '']);
  }
  for (const [start, end, text] of replacements.sort((a, b) => b[0] - a[0])) output = output.slice(0, start) + text + output.slice(end);
  output = output.replace('<html', `<html data-et-space="${space}"`)
    .replace('</head>', '<link rel="stylesheet" href="/assets/chrome/subsites.css"><link rel="stylesheet" href="/assets/chrome/coherence-20261013.css"></head>')
    .replace(/src="\/assets\/chrome\/c_ac04328f0f47\.js[^\"]*"/g, 'src="/assets/chrome/subsites-core.js"');
  output = sharedControlsOnce(output, coherenceHash);
  // The source Atlas stylesheet intentionally has very high specificity.
  // Inline spacing overrides its fixed-header offset without another CSS arms race.
  if (space === 'atlas') output = output.replace(/(<main\b[^>]*class="atlas-space")/, '$1 style="padding-top:28px!important"');
  const canonical = url(page);
  const fr = pages.find(p => p.kind === page.kind && p.language === 'fr');
  const english = pages.find(p => p.kind === page.kind && p.language === 'en');
  output = output.replace(/<link\b[^>]*rel="canonical"[^>]*>/g, `<link rel="canonical" href="${canonical}">`)
    .replace(/<link\b[^>]*rel="alternate"[^>]*hreflang[^>]*>/g, '')
    .replace('</head>', `<link rel="alternate" hreflang="fr" href="${url(fr)}"><link rel="alternate" hreflang="en" href="${url(english)}"><link rel="alternate" hreflang="x-default" href="${url(fr)}"></head>`)
    .replace(/(<meta\b[^>]*property="og:url"[^>]*content=")[^"]*/, '$1' + canonical);
  // Lot 143 : ces espaces ont leur propre barre de navigation, sans le menu du site ; leur pied de page donne donc accès au
  // Centre de connaissances. L'Atlas le reçoit de lib/navigation-review.js (canonique /atlas) ; l'Espace Clients, dont la
  // canonique n'est fixée qu'ici, le reçoit maintenant.
  if (!/<footer[\s\S]*href="\/savoirs(?:-en)?"/.test(output)) output = output.replace(/(<footer[\s\S]*?)(<a href="\/plan-du-site(-en)?">)/, (_, before, link, suffix = '') => `${before}<a href="/savoirs${suffix}">${suffix ? 'Knowledge center' : 'Centre de connaissances'}</a>${link}`);
  // Preserve Organization metadata; update only page/breadcrumb references.
  output = output.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g, (tag, json) => {
    const map = value => {
      if (typeof value === 'string') {
        const base = value.split('#')[0];
        const target = byRoute.get(base.replace(corporate, ''));
        return target ? url(target) + value.slice(base.length) : value;
      }
      if (Array.isArray(value)) return value.map(map);
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, map(v)]));
      return value;
    };
    return tag.replace(json, JSON.stringify(map(JSON.parse(json))));
  });
  if (hosted) {
    // Corporate service-worker navigation caches must not take over a subsite.
    output = output.replace(/<script\b[^>]*id="sw-reg"[^>]*>[\s\S]*?<\/script>/g, '');
  }
  return output;
}

const fileFor = route => route.endsWith('/') ? route.slice(1) + 'index.html' : route.slice(1) + '.html';
async function save(path, content) { await mkdir(dirname(path), {recursive: true}); await writeFile(path, content); }

// Since the OVH move (free hosting: enertchad.com and www only), the dedicated
// spaces live under the group domain; the sitemap keeps its enertchad.com URLs.
export function commercialSitemap(sitemap) {
  return sitemap;
}

export async function buildSubsites() {
  // Keep the common reveal/forms/widgets initializers. The corporate menu is
  // absent in a dedicated space, so its listeners must be guarded independently.
  let core = await readFile('assets/chrome/c_ac04328f0f47.js', 'utf8');
  if (!core.includes('function setMenu(open){') || !core.includes('// reveal + count')) throw Error('Shared chrome changed: review subsite menu guard');
  core = core.replace('function setMenu(open){', 'if(tog && links){\nfunction setMenu(open){')
    .replace('// reveal + count', '}\n// reveal + count');
  await save('out/assets/chrome/subsites-core.js', core);
  for (const [space, pages] of [['boutique', commercialPages], ['atlas', atlasPages]]) {
    // Read before writing so public Atlas pages are transformed exactly once.
    const originals = await Promise.all(pages.map(p => readFile('out/' + p.source, 'utf8')));
    for (const [i, page] of pages.entries()) {
      await save('out/' + fileFor(page.route), renderSubsite(originals[i], page, space));
      await save(`out/_subsites/${space}/` + fileFor(page.local), renderSubsite(originals[i], page, space, true));
    }
    const domain = `https://${space === 'boutique' ? 'clients' : space}.enertchad.com`;
    await save(`out/_subsites/${space}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${escape(domain + p.local)}</loc></url>`).join('')}</urlset>`);
    await save(`out/_subsites/${space}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /_subsites/\nSitemap: ${domain}/sitemap.xml\n`);
  }
  const sitemapPath = 'out/sitemap.xml';
  await writeFile(sitemapPath, commercialSitemap(await readFile(sitemapPath, 'utf8')));
  console.log('Generated Boutique + Clients (4 bilingual pages), Atlas navigation (12 pages), and host-specific copies/sitemaps.');
}
