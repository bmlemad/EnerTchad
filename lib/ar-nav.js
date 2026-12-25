import { audienceLinks, audienceStyle } from './navigation-publics.js';

// Lot 108 : menu mobile des pages arabes.
// L'en-tête arabe (header.arh, posé par scripts/gen_premium_ar.py) n'avait pas de bouton de menu :
// jusqu'à 900 px, les six liens se rangeaient sur deux lignes et l'en-tête collant mesurait 160 px
// (19 % d'un écran de 844 px, mesure du 9 novembre 2026 sur le site en ligne).
// Au build : un bouton « القائمة » après la marque, la navigation et les outils (langues, thème,
// bouton investisseurs) enveloppés dans un tiroir #arh-drawer, la feuille ar-nav.css et un petit script.
// Sur ordinateur, le tiroir est en display:contents : la mise en page reste celle d'avant.
// Sans JavaScript, le tiroir reste ouvert (la feuille ne le cache que sous html.arh-js).
const LABEL = 'القائمة';
const ICON = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const BUTTON = `<button type="button" class="arh-tog" id="arh-tog" aria-expanded="false" aria-controls="arh-drawer" aria-label="${LABEL}">${ICON}</button>`;
// La classe arh-js est posée dans <head> : le tiroir est replié dès le premier rendu (pas de saut de 96 px).
const LINK = '<link rel="stylesheet" id="ar-nav" href="/assets/chrome/ar-nav.css"><script id="arh-js-flag">document.documentElement.classList.add("arh-js")</script>';
const SCRIPT = '<script id="arh-nav-js">(function(){var d=document.documentElement,b=document.getElementById("arh-tog"),w=document.getElementById("arh-drawer");'
  + 'if(!b||!w){d.classList.remove("arh-js");return}var q=window.matchMedia("(max-width:900px)");'
  // Le tiroir compact est déjà modal pour le clavier et le défilement. Retirer aussi
  // le contenu arrière de l'arbre accessible, sans effacer un inert posé par un autre composant.
  + 'var blocked=[];function background(o){if(o){if(blocked.length)return;document.querySelectorAll("main,footer,.arbar,.et-skip,.skip-link").forEach(function(x){if(!x.hasAttribute("inert")){x.setAttribute("inert","");blocked.push(x)}})}else{blocked.forEach(function(x){x.removeAttribute("inert")});blocked=[]}}'
  + 'function set(o){if(o){w.setAttribute("data-open","")}else{w.removeAttribute("data-open");closePanels()}var locked=!!o&&q.matches;d.classList.toggle("arh-locked",locked);background(locked);b.setAttribute("aria-expanded",o?"true":"false");var p=b.querySelector("path");if(p)p.setAttribute("d",o?"M6 6l12 12M18 6 6 18":"M4 7h16M4 12h16M4 17h16")}'
  + 'var panels=Array.from(w.querySelectorAll(".arh-mega"));function closePanels(keep){panels.forEach(function(panel){if(panel!==keep)panel.open=false})}'
  + 'panels.forEach(function(panel){panel.querySelector("summary").addEventListener("click",function(){closePanels(panel)})});'
  + 'document.addEventListener("click",function(e){if(!e.target.closest(".arh-mega"))closePanels()});'
  + 'b.addEventListener("click",function(){set(b.getAttribute("aria-expanded")!=="true")});'
  // QA iOS du 3 decembre 2026 : tiroir ouvert, la page continuait de defiler derriere (le menu francais la bloque).
  // html.arh-locked fige la page tant que le tiroir est ouvert jusqu'à 900 px ; un lien du tiroir le referme,
  // sinon « الأثر » (/ar#impact, sur la page meme) laissait le tiroir ouvert et la page figee.
  + 'w.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a[href]"))set(false)});'
  + 'document.addEventListener("keydown",function(e){if(e.key!=="Escape"||e.defaultPrevented)return;var panel=panels.find(function(p){return p.open});if(panel){panel.open=false;panel.querySelector("summary").focus();return}if(b.getAttribute("aria-expanded")==="true"){set(false);b.focus()}});'
  // 17 novembre 2026 : tiroir ouvert jusqu'à 900 px, la tabulation boucle entre le bouton et les liens du tiroir (elle partait dans la page).
  + 'document.addEventListener("keydown",function(e){if(e.key!=="Tab"||!q.matches||b.getAttribute("aria-expanded")!=="true")return;'
  + 'var f=[b].concat([].slice.call(w.querySelectorAll("a[href],summary,button:not([disabled])")).filter(function(x){return x.getClientRects().length>0&&getComputedStyle(x).visibility!=="hidden"&&!x.closest("[inert]")}));'
  + 'var i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}});'
  + 'function c(){if(!q.matches)set(false)}if(q.addEventListener){q.addEventListener("change",c)}else if(q.addListener){q.addListener(c)}})();</script>';

// Lot 125 (décision du DG, 14 novembre 2026) : même logique que l'en-tête français du lot 124 — cinq liens simples
// (الرئيسية، الرؤية، الأنشطة، المستثمرون، اتصل بنا), sans « بحث (FR) » (déjà dans le pied de page) ; pas d'« الأثر » :
// il n'existe aucune page arabe d'engagements. Les pages de pôle marquent « الأنشطة » comme page courante.
// 17 novembre 2026 (décision du DG, comparaison avec les majors) : le bouton « إبداء الاهتمام » doublait l'entrée « المستثمرون »
// (même page). Comme en français, le bouton devient « اتصل بنا » et « اتصل بنا » quitte le menu : quatre liens, un bouton.
// 20 novembre 2026 (décision du DG, deux espaces) : même en-tête que le site principal en français — الرؤية، الأنشطة، الأثر، القيادة،
// المستثمرون, et le bouton « اتصل بنا ». « الرئيسية » quitte le menu (le logo mène à /ar, comme en français) ; « الأثر » mène à la
// section #impact de l'accueil arabe, faute de page arabe d'engagements ; « القيادة » mène à la nouvelle page /ar-leadership.
// 5 décembre 2026 (décision du DG) : « الأثر » devient « الاستدامة », comme « Durabilité » dans le menu français depuis la fusion
// de /impact dans /communautes (#451). Il mène toujours à la section #impact de l'accueil arabe, seul contenu arabe sur le sujet.
const AR_LINKS = [['/ar-projets', 'المشاريع والمواقع'], ['/ar#impact', 'الالتزامات'], ['/carnets', 'الدفاتر']];
const AR_MENUS = [
  ['group', 'المجموعة', [
    ['المجموعة والقيادة', [
      ['/ar-societe', 'نبذة عن المجموعة'],
      ['/ar-leadership', 'القيادة']
    ]],
    ['الحوكمة والوظائف', [
      ['/gouvernance', 'إطار الحوكمة ومسؤوليات المجموعة'],
      ['/ar-contact#candidature', 'الوظائف والترشّح']
    ]]
  ]],
  ['activities', 'الأنشطة', [
    ['قطاعات الأعمال', [
      ['/ar-amont', 'الاستكشاف والإنتاج'],
      ['/ar-intermediaire', 'النقل والخدمات اللوجستية'],
      ['/petrochimie/', 'التكرير والبتروكيماويات'],
      ['/ar-aval', 'التوزيع والتسويق']
    ]],
    ['الشركة التابعة والموارد', [['/ar-societe#stim', 'الشركة التابعة STIM SA'], ['/stim/ingenierie', 'الهندسة والخدمات'], ['/ar-societe#galyam', 'Galyam Procurement — إدارة الفائض'], ['/atlas/', 'أطلس قطاع النفط'], ['/boutique/clients', 'فضاء العملاء'], ['/ar-poles', 'جميع الأنشطة']]]
  ]]
];
const AR_STYLE = `<style id="arh-header-maquette">
  ${audienceStyle}
  header.arh .et-audience-arabic{order:4;flex:0 0 auto;border-inline-start:1px solid color-mix(in srgb,currentColor 18%,transparent);padding-inline-start:12px;font-size:.88rem}
  .arh-client-shortcut{display:none}
  .arh-mega{margin:0;color:inherit}
  .arh-mega summary{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding-inline:8px;cursor:pointer;list-style:none;white-space:nowrap}
  .arh-mega summary::-webkit-details-marker{display:none}
  .arh-mega summary::after{content:"";width:6px;height:6px;border-right:1px solid;border-bottom:1px solid;transform:rotate(45deg)}
  .arh-mega[open] summary::after{transform:rotate(225deg)}
  .arh-mega summary:focus-visible{outline:2px solid #B08A3A;outline-offset:2px}
  .arh-mega:not([open]) .arh-mega-panel{display:none}
  .arh-mega-panel{color:#F1F3F6;background:#0F1B2C;padding:16px;border-block-start:2px solid #D9B567}
  html.et-plight .arh-mega-panel{background:#ffffff;color:#0A1A2F}
  .arh-mega-panel b{display:block;padding-block-end:6px;border-block-end:1px solid color-mix(in srgb,currentColor 18%,transparent)}
  .arh-mega-panel ul{list-style:none;margin:0;padding:0}
  html header.arh .arh-mega-panel li a{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:4px;min-height:44px;text-align:start;color:inherit;text-decoration:none}
  .arh-mega-panel small,.arh-fr-label{font-size:.82em;opacity:.8}
  .arh-brief{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:none;white-space:nowrap}.arh-brief:hover{text-decoration:underline}
  @media(min-width:901px){
    .arh-mega summary{padding-inline:4px}
    .arh-mega-panel{position:absolute;z-index:60;inset-inline:0;margin-inline:auto;top:100%;box-sizing:border-box;width:min(780px,calc(100vw - 32px));max-height:calc(100dvh - 90px);overflow:auto;border-radius:0 0 18px 18px;box-shadow:0 18px 40px rgba(10,26,47,.26)}
    .arh-mega[open] .arh-mega-panel{display:grid;grid-template-columns:1fr 1fr;gap:20px}
  }
  @media(max-width:900px){
    header.arh .et-audience-arabic{order:-1;flex:0 0 auto;border-block-start:0;border-block-end:1px solid color-mix(in srgb,currentColor 18%,transparent);border-inline-start:0;gap:6px 8px;padding:0 0 8px}
    header.arh .et-audience-arabic a{min-height:44px}
    .arh-client-shortcut{display:block}.arh-client-shortcut a{display:flex;align-items:center;min-height:44px}
    .arh-mega summary{justify-content:space-between}
    .arh-mega-panel>div+div{margin-block-start:12px}
  }
</style>`;
const arLink = (href, label, route) => {
  const translated = href.startsWith('/ar');
  const current = href === route || (href === '/ar-poles' && AR_POLES.test(route)) ? ' aria-current="page"'
    : href === '/ar-projets' && route === '/ar-rig-rig' ? ' aria-current="true"' : '';
  return `<a href="${href}"${current}${translated ? '' : ' hreflang="fr"'}>${label}${translated ? '' : ' <small class="arh-fr-label">(بالفرنسية)</small>'}</a>`;
};
const arMega = ([id, label, columns], route) => `<details class="arh-mega" id="arh-mega-${id}"><summary>${label}</summary><div class="arh-mega-panel">${columns.map(([title, links]) =>
  `<div><b>${title}</b><ul>${links.map(([href, name]) => `<li>${arLink(href, name, route)}</li>`).join('')}</ul></div>`).join('')}</div></details>`;
const AR_FORMER = ['/ar', '/ar-societe', '/ar-poles', '/ar-investisseurs', '/ar-contact'];
const AR_BUTTON = ['/ar-contact', 'قدّم طلبك'];
const AR_POLES = /^\/ar-(amont|aval|intermediaire)\/?$/;
function minimalArNav(html) {
  if (html.includes('data-et-header="minimal"')) return html;
  const m = html.match(/<nav class="arh-nav"([^>]*)>([\s\S]*?)<\/nav>/);
  if (!m) return html;
  const found = [...m[2].matchAll(/<a\b([^>]*)href="([^"]+)"([^>]*)>/g)].map(x => x[2]);
  if (!AR_FORMER.every(href => found.includes(href))) return html; // gabarit inattendu : on ne touche à rien
  const canonical = html.match(/<link rel="canonical" href="https:\/\/enertchad.com([^"]*)"/)?.[1] || '';
  const route = canonical.replace(/\/+$/, '') || '/ar';
  const links = arMega(AR_MENUS[0], route)
    + arMega(AR_MENUS[1], route)
    + `<span class="arh-client-shortcut">${arLink('/boutique/clients', 'فضاء العملاء', route)}</span>`
    + AR_LINKS.map(([href, label]) => arLink(href, label, route)).join('');
  const contactCurrent = route === AR_BUTTON[0] ? ' aria-current="page"' : '';
  return html.replace(m[0], `<nav class="arh-nav" data-et-header="minimal"${m[1]}>${links}</nav>`)
    .replace('<div class="arh-tools">', '<div class="arh-tools"><a class="arh-brief" href="/ar-societe">لمحة سريعة</a>')
    .replace(/<a class="arh-cta" href="[^"]*">[^<]*<\/a>/, `<a class="arh-cta" href="${AR_BUTTON[0]}"${contactCurrent}>${AR_BUTTON[1]}</a>`);
}

// 5 décembre 2026 (décision du DG, audit de la navigation mobile) : comme le site français, les pages arabes ont
// une recherche (bouton « بحث » dans l'en-tête, boîte #arh-sd, script ar-search.js, index assets/data/recherche-ar.json)
// et, jusqu'à 900 px, une barre du bas à trois onglets (الرئيسية، الأنشطة، اتصل بنا). L'onglet de la page courante est
// marqué au build ; les pages de pôle allument « الأنشطة », comme l'entrée du menu.
const SEARCH_ICON = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const SEARCH_BUTTON = `<button type="button" class="arh-srch" id="arh-srch" aria-haspopup="dialog" aria-expanded="false" aria-controls="arh-sd" aria-label="بحث في الصفحات العربية">${SEARCH_ICON}</button>`;
const SEARCH_DIALOG = '<dialog class="arh-sd" id="arh-sd" aria-labelledby="arh-sd-h" dir="rtl" lang="ar"><div class="arh-sd-in">'
  + '<div class="arh-sd-top"><h2 id="arh-sd-h">بحث في الصفحات العربية</h2><button type="button" class="arh-sd-x" aria-label="إغلاق">'
  + '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
  + '<label class="arh-sd-l" for="arh-sd-q">كلمة أو عبارة</label><input id="arh-sd-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="مثلًا: التكرير، المستثمرون، رأس المال">'
  + '<p class="arh-sd-st" role="status" aria-live="polite"></p><ol class="arh-sd-r"></ol>'
  + '<a class="arh-sd-fr" href="/recherche">ابحث في الموقع كله بالفرنسية ←</a></div></dialog>';
const TABS = [['/ar', 'الرئيسية', '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'],
  ['/ar-poles', 'الأنشطة', '<path d="M3 7h18M3 12h18M3 17h18"/>'],
  ['/ar-contact', 'اتصل بنا', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>']];
function bottomBar(route) {
  const tabs = TABS.map(([href, label, path]) => {
    const on = route === href || (href === '/ar-poles' && AR_POLES.test(route));
    return `<a href="${href}"${on ? ' aria-current="page"' : ''}><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg><span>${label}</span></a>`;
  }).join('');
  // Une cale en fin de page laisse le pied de page au-dessus de la barre (le padding de <body> est imposé par les feuilles premium).
  return `<div class="arbar-sp" aria-hidden="true"></div><nav class="arbar" id="arBar" aria-label="تنقل سريع">${tabs}</nav>`;
}

export function withArNav(html) {
  if (html.includes('id="arh-tog"')) return html;
  if (!/<html\b[^>]*\blang=["']ar/i.test(html)) return html;
  html = minimalArNav(html);
  const start = html.indexOf('<header class="arh"><div class="arh-in">');
  if (start < 0) return html;
  const end = html.indexOf('</header>', start);
  const head = html.slice(start, end);
  const brandEnd = head.indexOf('</a>', head.indexOf('<a class="arh-brand"'));
  const nav = head.indexOf('<nav class="arh-nav"');
  const tools = head.indexOf('<div class="arh-tools">');
  if (brandEnd < 0 || nav < 0 || tools < 0 || !(brandEnd < nav && nav < tools)) return html;
  // .arh-in se ferme juste avant </header> : le tiroir va de la navigation à la fin des outils.
  const innerEnd = head.lastIndexOf('</div>');
  if (innerEnd <= tools) return html;
  const b = brandEnd + 4;
  const route = (html.match(/<link rel="canonical" href="https:\/\/enertchad\.com([^"]*)"/)?.[1] || '').replace(/\/+$/, '') || '/ar';
  const header = head.slice(0, b) + SEARCH_BUTTON + BUTTON + head.slice(b, nav)
    + '<div class="arh-drawer" id="arh-drawer">' + audienceLinks('ar', route, 'arabic') + head.slice(nav, innerEnd) + '</div>' + head.slice(innerEnd);
  let out = html.slice(0, start) + header + html.slice(end);
  out = out.replace('</head>', LINK + AR_STYLE + '</head>');
  const tail = SEARCH_DIALOG + bottomBar(route) + SCRIPT + '<script defer id="ar-search-js" src="/assets/chrome/ar-search.js"></script>';
  return out.replace(/<\/body>(?![\s\S]*<\/body>)/i, tail + '</body>');
}

