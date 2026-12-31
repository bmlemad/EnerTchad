import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { htmlToDOM } from 'html-react-parser';
import { withNavigationReview } from '../lib/navigation-review.js';
import { withYouTubeBadge } from '../lib/youtube.js';
import { renderSubsite, commercialPages, atlasPages } from './next/subsites.mjs';

function nodes(html) {
  const all = [], walk = n => { all.push(n); (n.children || []).forEach(walk); };
  htmlToDOM(html, {withStartIndices:true, withEndIndices:true}).forEach(walk); return all;
}
const digest = value => createHash('sha256').update(value).digest('hex');
const fragments = (html, tag) => nodes(html).filter(n => n.name === tag).map(n => digest(html.slice(n.startIndex, n.endIndex + 1)));
const read = path => readFileSync(path, 'utf8');
const pages = readdirSync('.', {recursive:true}).filter(p => p.endsWith('.html') && !/^(?:node_modules|out|public|artifacts|\.next|\.generated|scripts|qa|docs-sources)\//.test(p));

test('shared review preserves main content, scripts, contact data and remains idempotent', () => {
  assert(pages.length > 220); // lot 78 : Investor Center fondu dans /investisseurs (229 pages)
  for (const page of pages) {
    const before = read(page), after = withNavigationReview(before);
    assert.equal(withNavigationReview(after), after, page + ' idempotence');
    assert.deepEqual(fragments(after, 'main'), fragments(before, 'main'), page + ' main content');
    assert.deepEqual(fragments(after, 'script'), fragments(before, 'script'), page + ' scripts');
    assert.deepEqual(after.match(/href="(?:tel:|mailto:)[^"]*"/g), before.match(/href="(?:tel:|mailto:)[^"]*"/g), page + ' contact data');
  }
});

test('corporate resources expose documents and preserve investor-specific enquiries', () => {
  for (const en of [false, true]) {
    const source = read(en ? 'index-en.html' : 'index.html'), output = withNavigationReview(source);
    const all = nodes(output), cta = all.find(n => n.name === 'a' && n.attribs?.class === 'nx-invest');
    assert.equal(cta.attribs.href, '/contact' + (en ? '-en' : ''), '17 novembre 2026 : le bouton de l’en-tête mène au contact (il ne double plus l’entrée Investisseurs)');
    // Lot 124 : la carte « investisseurs » du méga-menu a disparu avec le menu ; la demande propre aux investisseurs reste sur la page Investisseurs.
    assert(read(en ? 'investisseurs-en.html' : 'investisseurs.html').includes('/contact' + (en ? '-en' : '') + '?profil=invest#ctForm'));
    // Lot 124 : plus de panneaux de ressources dans l'en-tête ; Publications et les autres rubriques retirées vivent dans la rangée « Ressources » du pied de page.
    const groups = all.filter(n => n.name === 'section' && n.attribs?.class?.split(' ').includes('nx-resource-group'));
    assert.equal(groups.length, 0);
    // 16 novembre 2026 : la rangée « Ressources » a disparu ; ces pages sont indexées par le Centre de connaissances, que le
    // pied de page et l'en-tête portent tous deux. La colonne d'accès garde les entrées propres à un public, la ligne légale ne répète rien.
    assert(!all.some(n => n.name === 'nav' && n.attribs?.class?.split(' ').includes('foot-resources')), 'no Resources row');
    const sx = en ? '-en' : '', hub = read(en ? 'savoirs-en.html' : 'savoirs.html');
    for (const href of ['/gouvernance' + sx, '/publications' + sx, en ? '/atlas-en' : '/atlas/', '/faq' + sx, '/carrieres' + sx, '/communiques' + sx]) assert(hub.includes('href="' + href + '"'), 'hub indexes ' + href);
    const cols = all.filter(n => n.attribs?.class?.split(' ').includes('foot-col'));
    // 17 novembre 2026 : la colonne qui répétait l'en-tête est retirée ; deux colonnes restent (accès, informations).
    assert.equal(cols.length, 2, 'two footer columns');
    // 20 novembre 2026 (décision du DG) : « Carrières » quitte l'en-tête et revient dans la colonne d'accès (quatre liens).
    // 24 novembre 2026 (décision du DG) : sur l'accueil, Projets et Atlas suivent les quatre accès communs (data-et-keep dans la source),
    // car ils n'apparaissaient plus que dans l'ancien méga-menu retiré (#282).
    assert.deepEqual((cols[0].children || []).filter(n => n.name === 'a').map(n => n.attribs.href),
      en ? ['/boutique/en/clients', '/achats-en', '/investisseurs-en', '/presse-en', '/carrieres-en', '/projets-en', '/atlas-en']
         : ['/boutique/clients', '/achats', '/investisseurs', '/presse', '/carrieres', '/projets', '/atlas/']);
    const project = (cols[0].children || []).find(n => n.name === 'a' && n.attribs.href === '/projets' + sx);
    assert.equal(project.children[0].data, en ? 'Projects and locations' : 'Projets et implantations');
    assert((cols[0].children || []).some(n => n.name === 'a' && n.attribs.href === '/carrieres' + sx), 'Carrières au pied de page');
    assert.equal((cols[1].children || []).filter(n => n.name === 'a').at(-1).attribs.href, '/plan-du-site' + sx);
    const hrefs = [];
    for (const zone of cols) (function walk(n) { if (n.name === 'a' && n.attribs?.href?.startsWith('/')) hrefs.push(n.attribs.href); (n.children || []).forEach(walk); })(zone);
    assert.equal(hrefs.length, new Set(hrefs).size, 'no link twice in the footer columns: ' + hrefs.filter((h, i) => hrefs.indexOf(h) !== i));
    assert.doesNotMatch(output, /et-footer-pending/, '17 novembre 2026 : plus de mention « en préparation » dans le pied de page');
    assert(!output.includes('id="fnForm"'));
  }
});

test('Arabic footers expose the ethical reporting destination with a language disclosure', () => {
  for (const page of pages.filter(p => p.startsWith('ar') && /<footer\b/.test(read(p)))) {
    const output = withNavigationReview(read(page));
    assert.match(output, /href="\/ethique#alerte" hreflang="fr">الإبلاغ الأخلاقي \(FR\)/, page);
  }
});

test('Arabic footers have two columns like the French ones (lot 143), without losing a link beyond the repeated header entries', () => {
  const hrefs = html => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m => m[1]);
  const arabic = pages.filter(p => p.startsWith('ar') && /<footer class="pft pft-ar"/.test(read(p)));
  assert(arabic.length >= 10, 'ten Arabic pages carry the premium footer');
  for (const page of arabic) {
    const source = read(page);
    const output = withNavigationReview(source);
    const foot = html => html.match(/<footer[\s\S]*?<\/footer>/)[0];
    const before = foot(source), after = foot(output);
    assert.match(after, /<footer data-et-footer-columns="2" class="pft pft-ar">/, page);
    assert.equal((after.match(/class="foot-col"/g) || []).length, 2, page);
    assert(!after.includes('<h3>بالعربية</h3>'), page);
    const lost = hrefs(before).filter(h => !hrefs(after).includes(h));
    assert.deepEqual([...new Set(lost)].sort(), ['/ar-investisseurs', '/ar-poles', '/ar-societe'].sort(), page + ' : seuls les liens de l’en-tête répétés disparaissent');
    assert.equal(hrefs(after).filter(h => h === '/recherche').length, 1, page + ' : la recherche reste, en colonne d’informations');
    assert(after.indexOf('/recherche') > after.indexOf('<h3>معلومات</h3>'), page);
    assert.equal(withNavigationReview(output), output, page + ' : idempotent');
  }
  const odd = '<html lang="ar"><body><footer class="pft pft-ar"><div class="foot-col"><h3>x</h3><a href="/ar">a</a></div><div class="foot-col"><h3>y</h3></div></footer></body></html>';
  assert(!withNavigationReview(odd).includes('data-et-footer-columns'), 'gabarit inattendu : inchangé');
});

// Lot 144 (17 novembre 2026, remarque de relecture) : le JSON-LD Organization reprend le slogan de l'en-tête (lib/structured-slogan.js).
test('structured data slogan matches the header slogan', () => {
  const nav = JSON.parse(read('assets/data/navigation.json')).header;
  let checked = 0;
  for (const page of pages) {
    const source = read(page);
    if (!source.includes('"slogan":"')) continue;
    const output = withYouTubeBadge(source);
    assert(!output.includes('"slogan":"Accès aux Énergies"') && !output.includes('"slogan":"Access to Energy"'), page + ' : ancien slogan dans le JSON-LD');
    const slogans = [...output.matchAll(/"slogan":("(?:[^"\\]|\\.)*")/g)].map(m => JSON.parse(m[1]));
    assert(slogans.length && slogans.every(s => s === nav.fr.slogan || s === nav.en.slogan), page);
    if (/<html\b[^>]*\blang="en/.test(source)) assert(slogans.every(s => s === nav.en.slogan), page + ' : slogan anglais');
    for (const block of output.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []) JSON.parse(block.replace(/^<script[^>]*>|<\/script>$/g, ''));
    const sourceTitle = source.match(/<title>[\s\S]*?<\/title>/)?.[0] || '';
    const archivePrefix = {
      'communique/cp-2026-014.html': 'Archive · Implantation remplacée · ',
      'communique/cp-2026-014-en.html': 'Archive · Site superseded · '
    }[page] || '';
    assert.equal(output.match(/<title>[\s\S]*?<\/title>/)?.[0] || '',
      sourceTitle.replace('<title>', '<title>' + archivePrefix), page + ' : titre attendu');
    checked++;
  }
  assert(checked >= 200, `pages vérifiées : ${checked}`);
});

test('dedicated headers use generic requirements while retaining language pairs and footer access', () => {
  for (const [space, set] of [['boutique', commercialPages], ['atlas', atlasPages]]) {
    for (const page of set) {
      const output = renderSubsite(withYouTubeBadge(read(page.source)), page, space);
      assert(output.includes('/contact' + (page.language === 'en' ? '-en' : '') + '#ctForm'), page.source);
      assert.equal((output.match(/<footer\b/g) || []).length, 1);
      assert(output.includes('et-al-lang'), page.source);
      const nav = nodes(output).find(n => n.attribs?.id === 'nav');
      const links = nodes(output.slice(nav.startIndex,nav.endIndex+1)).filter(n => n.name === 'a');
      assert(!links.some(n => n.attribs?.href?.startsWith('https://enertchad.com')), 'public space navigation must stay on the current host');
    }
  }
});

// Remarque de relecture (17 novembre 2026) : le pied de page reprend le slogan de l'en-tête, pas « Accès aux Énergies ».
test('footer brand carries the header slogan', () => {
  for (const [page, slogan, former] of [['societe.html', 'L’énergie du Tchad. Intégrée.', 'Accès aux Énergies'], ['societe-en.html', 'Chad’s energy. Integrated.', 'Access to Energy']]) {
    const after = withNavigationReview(read(page));
    const footer = after.slice(after.indexOf('<footer'));
    assert.ok(footer.includes(`<small>${slogan}</small>`), page);
    assert.ok(!footer.includes(`<small>${former}</small>`), page);
  }
});

// Lot 143 : l'Espace Clients et l'Atlas, qui n'ont pas le menu du site, reçoivent le Centre de connaissances dans leur pied de page.
test('sub-site footers link to the knowledge centre', () => {
  const page = (canonical, lang) => readFileSync(lang === 'en' ? 'index-en.html' : 'index.html', 'utf8').replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="https://enertchad.com${canonical}"`);
  const footerOf = html => { const out = withNavigationReview(html); return out.slice(out.indexOf('<footer'), out.indexOf('</footer>')); };
  for (const [canonical, lang, href] of [['/boutique/clients', 'fr', '/savoirs'], ['/atlas/', 'fr', '/savoirs'], ['/atlas-en', 'en', '/savoirs-en'], ['/boutique/en/clients', 'en', '/savoirs-en']]) assert.ok(footerOf(page(canonical, lang)).includes(`href="${href}"`), canonical);
  // 20 novembre 2026 (décision du DG) : le lien vers le Centre quitte l'en-tête du site principal ; tous les pieds de page le portent, une seule fois.
  for (const [canonical, lang, href] of [['/', 'fr', '/savoirs'], ['/index-en', 'en', '/savoirs-en'], ['/amont/', 'fr', '/savoirs']]) assert.equal(footerOf(page(canonical, lang)).split(`href="${href}"`).length - 1, 1, canonical + ' : un lien vers le Centre');
});



// Exercise the actual shipped startup blocks, not a reimplementation. No
// home startup scrollY reads before first paint; scroll, restoration and
// mobile-bar behaviour continue to function. Non-home keeps the old path.
function scrollHarness({path='/',isHome=true,position=0,navType='navigate',hash=''}={}){
 const source=read('assets/chrome/nav_a.js'),handlers=new Map(),frames=[],timers=[];
 const header=new Set(),bar=new Set();let y=position,reads=0,expanded=false,menuObserver;
 const node=classes=>({classList:{toggle(k,on){on?classes.add(k):classes.delete(k)}},addEventListener(){}});
 const nav=node(header),nez=node(bar),toggle={getAttribute(){return String(expanded)}};
 const MutationObserver=class{constructor(fn){menuObserver=fn}observe(){}};
 const document={body:{classList:{contains(k){return k==='hm'&&isHome}}},getElementById(id){return {nav,nezBar:nez,navTog:toggle}[id]},
  querySelector(sel){return sel==='footer'?{getBoundingClientRect(){return {top:10000-y}}}:null}};
 const listen=(type,fn)=>{const items=handlers.get(type)||[];items.push(fn);handlers.set(type,items)};
 const performance={getEntriesByType(){return navType?[{type:navType}]:[]}};
 const window={performance,MutationObserver,addEventListener:listen,innerHeight:844,get scrollY(){reads++;return y},get pageYOffset(){reads++;return y}};
 const ctx={window,document,location:{pathname:path,hash},performance,MutationObserver,addEventListener:listen,
  requestAnimationFrame(fn){frames.push(fn)},setTimeout(fn){timers.push(fn)}};
 for(const name of ['top','bottom']){
  const start='/* et-home-scroll-'+name+':start */',end='/* et-home-scroll-'+name+':end */';
  assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
  runInNewContext(source.split(start)[1].split(end)[0],ctx);
 }
 const emit=(type,event={})=>(handlers.get(type)||[]).forEach(fn=>fn(event));
 const paint=()=>{while(frames.length)frames.shift()();while(timers.length)timers.shift()()};
 return {header,bar,emit,paint,setY:v=>{y=v},reads:()=>reads,menu:v=>{expanded=v;menuObserver()}};
}
test('Signature and segment overviews avoid synchronous startup scroll geometry and preserve scroll affordances',()=>{
 for(const path of ['/','/index-en','/index.html','/index-en.html','/nos-activites','/nos-activites-en','/nos-activites.html','/nos-activites-en.html']){
  const h=scrollHarness({path,isHome:!path.startsWith('/nos-activites')});
  assert.equal(h.reads(),0,path);
  h.emit('pageshow');assert.equal(h.reads(),0,path+' pageshow before paint');
  h.paint();assert.equal(h.reads(),0,path+' fresh visit after paint');assert(!h.header.has('scrolled'));assert(!h.bar.has('nez-cache'));
  h.setY(600);h.emit('scroll');assert(h.header.has('scrolled'));h.paint();assert(h.bar.has('nez-cache'));
  h.setY(400);h.emit('scroll');h.paint();assert(!h.bar.has('nez-cache'));
  h.setY(0);h.emit('scroll');h.paint();assert(!h.header.has('scrolled'));assert(!h.bar.has('nez-cache'));
 }
});
test('restored and fragment positions reconcile without hiding the bar on first observation',()=>{
 for(const option of [{navType:'back_forward'},{navType:'reload'},{hash:'#vision'},{navType:null}]){
  const h=scrollHarness({position:600,...option});
  assert.equal(h.reads(),0);h.emit('pageshow');h.paint();
  assert(h.header.has('scrolled'));assert(!h.bar.has('nez-cache'));
 }
 const restored=scrollHarness();
 restored.emit('pageshow');restored.paint();assert.equal(restored.reads(),0);
 restored.setY(600);restored.emit('pageshow',{persisted:true});restored.paint();
 assert(restored.reads()>0);assert(restored.header.has('scrolled'));assert(!restored.bar.has('nez-cache'));
 const outside=scrollHarness({path:'/contact',isHome:false,position:600});
 assert(outside.reads()>0);assert(outside.header.has('scrolled'));
});

function consentGeometryHarness({signature=true,overview=false,lang='fr',barPresent=true,supported=true,width=390}={}){
 const source=readFileSync('assets/chrome/audience-consent.js','utf8');
 const start='/* et-consent-geometry:start */',end='/* et-consent-geometry:end */';
 assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
 let callback,reads=0,writes=0,disconnected=false;const frames=[],timers=[],handlers=new Map(),values=new Map(),watched=[];
 const box={hidden:false,getBoundingClientRect(){reads++;return {height:56.4}}};
 const bar={getBoundingClientRect(){reads++;return {height:67.6}}};
 const document={getElementById(id){if(id==='main-content')return {getAttribute:k=>k==='data-et-signature'&&signature?'2027':null};return id==='nezBar'&&barPresent?bar:id==='interfaces-segments'&&overview?{}:null},
  documentElement:{lang,style:{getPropertyValue:k=>values.get(k)||'',setProperty(k,v){values.set(k,v);writes++}}}};
 const window={innerWidth:width,addEventListener(k,fn){handlers.set(k,fn)},removeEventListener(k,fn){if(handlers.get(k)===fn)handlers.delete(k)}};
 const ctx={document,window,box,ResizeObserver:supported?class{constructor(fn){callback=fn}observe(target,opts){watched.push([target,opts.box])}disconnect(){disconnected=true}}:undefined,
  requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>timers.push(fn)};
 runInNewContext(source.split(start)[1].split(end)[0],ctx);
 const active=ctx.observeFit(),flush=()=>{while(frames.length)frames.shift()();while(timers.length)timers.shift()()};
 const entry=(target,blockSize)=>({target,borderBoxSize:[{blockSize}]});
 return {active,box,bar,values,watched,flush,reads:()=>reads,writes:()=>writes,disconnected:()=>disconnected,
  feed:(bh,nh)=>callback([entry(box,bh),entry(bar,nh)]),unsupported:()=>callback([{target:box}]),
  resize:w=>{window.innerWidth=w;handlers.get('resize')?.()},fit:()=>ctx.fit()};
}
test('Signature consent geometry uses observed border-box sizes, not startup layout reads',()=>{
 const h=consentGeometryHarness();assert(h.active);assert.deepEqual(h.watched.map(x=>x[1]),['border-box','border-box']);
 h.feed(56.4,67.6);h.feed(56.4,67.6);assert.equal(h.reads(),0);assert.equal(h.writes(),0);
 h.flush();assert.equal(h.values.get('--et-nez-h'),'68px');assert.equal(h.values.get('--et-consent-h'),'132px');assert.equal(h.reads(),0);assert.equal(h.writes(),2);
 h.feed(56.4,67.6);h.flush();assert.equal(h.writes(),2);
 h.resize(900);h.flush();assert.equal(h.values.get('--et-nez-h'),'0px');assert.equal(h.values.get('--et-consent-h'),'64px');
 h.resize(390);h.feed(80,67.6);h.flush();assert.equal(h.values.get('--et-consent-h'),'156px');assert.equal(h.reads(),0);
 h.box.hidden=true;h.feed(0,68);h.flush();assert.equal(h.values.get('--et-consent-h'),'156px');
 h.box.hidden=false;h.fit();assert.equal(h.reads(),2);assert.equal(h.values.get('--et-consent-h'),'132px');
});
test('FR and EN overview consent geometry uses the same observer without changing Arabic or other routes',()=>{
 for(const lang of ['fr','en']){
  const h=consentGeometryHarness({signature:false,overview:true,lang});assert(h.active);
  h.feed(56.4,67.6);h.flush();assert.equal(h.reads(),0);assert.equal(h.values.get('--et-consent-h'),'132px');
 }
 const ar=consentGeometryHarness({signature:false,overview:true,lang:'ar'});assert(!ar.active);
});
test('Signature consent geometry fails closed to the original fit when border-box observations are unavailable',()=>{
 for(const options of [{signature:false},{barPresent:false},{supported:false}]){const h=consentGeometryHarness(options);assert.equal(h.active,false);assert.equal(h.reads(),0);}
 const h=consentGeometryHarness();h.unsupported();assert(h.disconnected());assert.equal(h.reads(),0);
 h.flush();assert.equal(h.reads(),2);assert.equal(h.values.get('--et-consent-h'),'132px');
 h.resize(900);assert.equal(h.reads(),3);assert.equal(h.values.get('--et-consent-h'),'64px');
});

// Exercise the actual shipped navigation height writers together. The
// modern Signature observer owns --nav-h only after successful installation.
function navHeightHarness({signature=true,lang='fr',supported=true,rejectBorderBox=false,cssHeight='64px'}={}){
 const legacy=read('assets/chrome/c_ac04328f0f47.js').split('/* et-nav-height-legacy:start */')[1].split('/* et-nav-height-legacy:end */')[0];
 const modern=read('assets/chrome/u_cd226c00eb4b.js').split('/* et-nav-height-observer:start */')[1].split('/* et-nav-height-observer:end */')[0];
 let reads=0,styleReads=0,writes=0,actual=64,inline='',fontReady,disconnected=0;
 const frames=[],timers=[],callbacks=[],observed=[],listeners=new Map();
 const navEl={get offsetHeight(){reads++;return actual},getBoundingClientRect(){reads++;return {height:actual}}};
 const root={lang,style:{getPropertyValue(){return inline},setProperty(name,val){assert.equal(name,'--nav-h');inline=val;writes++}}};
 const Observer=supported?class{
  constructor(callback){this.callback=callback;callbacks.push(callback)}
  observe(target,opts){if(rejectBorderBox&&opts?.box==='border-box')throw Error('unsupported');observed.push({target,box:opts?.box})}
  disconnect(){disconnected++}
 }:undefined;
 const document={documentElement:root,getElementById(id){return id==='nav'?navEl:id==='main-content'?{getAttribute:key=>key==='data-et-signature'&&signature?'2027':null}:null},fonts:{ready:{then(fn){fontReady=fn}}}};
 const window={ResizeObserver:Observer,addEventListener(name,fn){const l=listeners.get(name)||[];l.push(fn);listeners.set(name,l)}};
 const context={window,document,navEl,ResizeObserver:Observer,getComputedStyle(){styleReads++;return {getPropertyValue(){return cssHeight}}},requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>timers.push(fn)};
 runInNewContext(legacy+'\n'+modern,context);
 return {navEl,observed,callbacks,feed:(height,object=false)=>callbacks[0]([{target:navEl,borderBoxSize:object?{blockSize:height}:[{blockSize:height}]}]),
  invalid:()=>callbacks[0]([{target:navEl}]),setHeight:v=>{actual=v},measure:()=>context.setNavH(),emit:name=>(listeners.get(name)||[]).forEach(fn=>fn()),font:()=>fontReady?.(),
  flush:()=>{while(frames.length)frames.shift()();while(timers.length)timers.shift()()},reads:()=>reads,styleReads:()=>styleReads,writes:()=>writes,value:()=>inline,disconnected:()=>disconnected};
}
test('FR/EN Signature uses one observed nav border-box size, without repeated geometry reads',()=>{
 for(const lang of ['fr','en']){
  const h=navHeightHarness({lang});assert(h.navEl.__etSignatureHeightObserver);assert.equal(h.observed.length,1);assert.equal(h.observed[0].box,'border-box');
  h.measure();h.emit('load');h.font();assert.equal(h.reads(),0);
  h.feed(64);h.flush();assert.equal(h.reads(),0);assert.equal(h.writes(),0);assert.equal(h.styleReads(),1);
  h.feed(70);h.feed(71.6,true);h.flush();assert.equal(h.value(),'72px');assert.equal(h.writes(),1);
  h.feed(71.6);h.flush();assert.equal(h.writes(),1);assert.equal(h.reads(),0);
  h.feed(146);h.flush();assert.equal(h.value(),'146px');assert.equal(h.writes(),2);
  h.feed(0);h.flush();assert.equal(h.value(),'146px');
 }
});
test('navigation height keeps legacy measurement outside Signature and if ResizeObserver is unavailable or incompatible',()=>{
 for(const opts of [{signature:false},{lang:'ar'},{supported:false},{rejectBorderBox:true}]){
  const h=navHeightHarness(opts);assert(!h.navEl.__etSignatureHeightObserver);
  h.setHeight(93);h.emit('load');assert.equal(h.value(),'93px');assert(h.reads()>0);
 }
 const h=navHeightHarness();h.feed(72);h.setHeight(93);h.invalid();assert(!h.navEl.__etSignatureHeightObserver);assert.equal(h.disconnected(),1);
 h.flush();assert.equal(h.value(),'93px');assert(h.reads()>0);
 h.setHeight(100);h.measure();assert.equal(h.value(),'100px');
});

test('duplicate closed mobile menu attributes on Signature do not read scroll geometry',()=>{
 const h=scrollHarness();
 h.menu(false);h.menu(false);h.paint();assert.equal(h.reads(),0);
 h.setY(600);h.menu(true);assert(h.bar.has('nez-cache'));assert(h.reads()>0);
 h.menu(false);assert(!h.bar.has('nez-cache'));
 const reads=h.reads();h.menu(false);assert.equal(h.reads(),reads);
});
function floatClearHarness({cuePresent=false,railPresent=false}={}){
 const source=read('assets/chrome/u_cd226c00eb4b.js'),start='/* et-float-clear:start */',end='/* et-float-clear:end */';
 assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
 let reads=0,y=0,foot=2000,height=2400,scrolled,styleAdded=0;
 const handlers=new Map(),frames=[],timers=[],cueClasses=new Set(),railClasses=new Set(),attrs=new Map(),cueEvents=new Map();
 const node=classes=>({classList:{toggle(k,on){on?classes.add(k):classes.delete(k)}}});
 const cue={...node(cueClasses),getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),addEventListener:(k,fn)=>cueEvents.set(k,fn)};
 const rail=node(railClasses),root={get scrollHeight(){reads++;return height},get scrollTop(){reads++;return y}};
 const document={head:{appendChild(){styleAdded++}},documentElement:root,readyState:'complete',createElement(){return {}},getElementById(id){return id==='scrollcue'&&cuePresent?cue:id==='secrail'&&railPresent?rail:null},querySelector(sel){return sel==='footer'?{getBoundingClientRect(){reads++;return {top:foot}}}:null}};
 const window={innerHeight:800,get scrollY(){reads++;return y},scrollBy(v){scrolled=v}};
 runInNewContext(source.split(start)[1].split(end)[0],{document,window,matchMedia:()=>({matches:false}),addEventListener:(k,fn)=>handlers.set(k,fn),requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>timers.push(fn)});
 const flush=()=>{while(frames.length||timers.length){while(frames.length)frames.shift()();while(timers.length)timers.shift()()}};
 return {cue,cueClasses,railClasses,attrs,flush,reads:()=>reads,styleAdded:()=>styleAdded,scrolled:()=>scrolled,click:()=>cueEvents.get('click')(),emit:k=>handlers.get(k)(),set:(pos,f)=>{y=pos;foot=f}};
}
test('floating chrome skips absent controls and retains footer clearance CSS and real controls',()=>{
 const empty=floatClearHarness();empty.flush();empty.emit('load');empty.emit('scroll');empty.flush();assert.equal(empty.reads(),0);assert.equal(empty.styleAdded(),1);
 const h=floatClearHarness({cuePresent:true,railPresent:true});h.flush();assert(!h.cueClasses.has('hide'));assert.equal(h.cue.tabIndex,0);h.click();assert.equal(h.scrolled().top,680);
 h.set(1600,300);h.emit('scroll');h.flush();assert(h.cueClasses.has('hide'));assert(h.railClasses.has('pied-off'));assert.equal(h.cue.tabIndex,-1);assert.equal(h.attrs.get('aria-hidden'),'true');
 h.set(0,2000);h.emit('resize');h.flush();assert(!h.cueClasses.has('hide'));assert(!h.railClasses.has('pied-off'));
 const rail=floatClearHarness({railPresent:true});rail.flush();assert.equal(rail.reads(),1);rail.set(0,300);rail.emit('scroll');rail.flush();assert(rail.railClasses.has('pied-off'));
});


function progressHarness({path='/',isHome=true,navType='navigate',hash='',position=0,topPresent=true,progPresent=true,reduced=false,order=['u_cd226c00eb4b.js','u2_75a2c4383ddf.js']}={}){
 const handlers=new Map(),frames=[],classes=new Set(),ring={style:{}},progress={style:{}};
 let y=position,scrollReads=0,heightReads=0,clicked,listenerCount=0;
 const root={get scrollTop(){scrollReads++;return y},get scrollHeight(){heightReads++;return 2800}};
 const btn={dataset:{},querySelector:()=>ring,classList:{toggle(k,on){on?classes.add(k):classes.delete(k)}},addEventListener(k,fn){listenerCount++;this[k]=fn}};
 const document={documentElement:root,body:{classList:{contains:k=>k==='hm'&&isHome}},getElementById:id=>id==='toTop'&&topPresent?btn:id==='nezProg'&&progPresent?progress:null};
 const performance={getEntriesByType:()=>navType?[{type:navType}]:[]};
 const ctx={document,window:{performance},performance,location:{pathname:path,hash},innerHeight:800,get scrollY(){scrollReads++;return y},matchMedia:()=>({matches:reduced}),scrollTo:opts=>{clicked=opts},addEventListener(k,fn){const list=handlers.get(k)||[];list.push(fn);handlers.set(k,list)},requestAnimationFrame:fn=>frames.push(fn)};
 const run=(source,name)=>{const start='/* et-'+name+':start */',end='/* et-'+name+':end */';assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);runInNewContext(source.split(start)[1].split(end)[0],ctx);};
 for(const file of order){const source=read('assets/chrome/'+file);run(source,'top-progress');if(file.startsWith('u2_'))run(source,'scroll-progress');}
 const emit=(k,event={})=>(handlers.get(k)||[]).forEach(fn=>fn(event));
 return {ring,progress,classes,emit,paint(){while(frames.length)frames.shift()()},setY:v=>{y=v},reads:()=>[scrollReads,heightReads],click:()=>btn.click(),clicked:()=>clicked,listenerCount:()=>listenerCount};
}
test('Signature scroll ring and progress skip initial geometry; both bundles remain idempotent',()=>{
 for(const path of ['/','/index-en','/index.html','/index-en.html']){
  for(const order of [['u_cd226c00eb4b.js','u2_75a2c4383ddf.js'],['u2_75a2c4383ddf.js','u_cd226c00eb4b.js']]){
   const h=progressHarness({path,order});h.emit('pageshow');h.paint();
   assert.deepEqual(h.reads(),[0,0]);assert.equal(h.listenerCount(),1);assert(!h.classes.has('show'));
   assert.equal(h.ring.style.strokeDashoffset,2*Math.PI*24);
   h.setY(1000);h.emit('scroll');h.paint();assert(h.classes.has('show'));assert.equal(h.progress.style.width,'50%');assert.equal(h.ring.style.strokeDashoffset,Math.PI*24);
   h.click();assert.equal(h.clicked().top,0);assert.equal(h.clicked().behavior,'smooth');
   const heights=h.reads()[1];h.setY(0);h.emit('scroll');h.paint();assert(!h.classes.has('show'));assert.equal(h.progress.style.width,'0%');assert.equal(h.reads()[1],heights);
  }
 }
});
test('scroll progress preserves restored and anchor visits, legacy routes and reduced motion',()=>{
 for(const option of [{navType:'back_forward'},{navType:'reload'},{hash:'#vision'},{navType:null},{path:'/contact',isHome:false}]){
  const h=progressHarness({position:1000,reduced:true,...option});assert(h.classes.has('show'));assert.equal(h.progress.style.width,'50%');h.click();assert.equal(h.clicked().behavior,'auto');
 }
 const h=progressHarness();h.setY(1000);h.emit('pageshow',{persisted:true});h.paint();assert(h.classes.has('show'));assert.equal(h.progress.style.width,'50%');
 const absent=progressHarness({topPresent:false,progPresent:false,position:1000});absent.emit('scroll');absent.emit('pageshow',{persisted:true});absent.paint();assert.deepEqual(absent.reads(),[0,0]);assert.equal(absent.listenerCount(),0);
});

function secondaryRingHarness({path='/',home=true,kind='navigate',hash='',position=0,present=true,existing=false}={}){
 const source=read('assets/chrome/u2_75a2c4383ddf.js');
 const start='/* et-secondary-ring:start */',end='/* et-secondary-ring:end */';
 assert.equal(source.split(start).length,2);assert.equal(source.split(end).length,2);
 let y=position,reads=0,appended=0;const circle={style:{}},attrs={},frames=[],timers=[],handlers=new Map();
 const svg={setAttribute(k,v){attrs[k]=v},querySelector:()=>circle};
 const top={querySelector:()=>existing?svg:null,appendChild(){appended++;}};
 const document={body:{classList:{contains:k=>k==='hm'&&home}},documentElement:{get scrollHeight(){reads++;return 2800}},
   getElementById:id=>id==='toTop'&&present?top:null,createElementNS:()=>svg};
 const performance={getEntriesByType:()=>kind?[{type:kind}]:[]};
 const ctx={document,location:{pathname:path,hash},window:{performance},performance,innerHeight:800,get scrollY(){return y},
   addEventListener(k,fn){handlers.set(k,fn)},requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>timers.push(fn)};
 runInNewContext(source.split(start)[1].split(end)[0],ctx);
 return {circle,attrs,reads:()=>reads,appended:()=>appended,setY:v=>{y=v},emit:(k,e={})=>handlers.get(k)?.(e),
   flush(){while(frames.length||timers.length){while(frames.length)frames.shift()();while(timers.length)timers.shift()()}}};
}
test('secondary top ring skips initial full-page layout, retains scroll and BFCache progress',()=>{
 for(const path of ['/','/index-en','/index.html','/index-en.html']){
   const h=secondaryRingHarness({path});assert.equal(h.appended(),1);assert.equal(h.attrs['aria-hidden'],'true');assert.equal(h.attrs.focusable,'false');
   h.emit('pageshow');h.flush();assert.equal(h.reads(),0);assert.equal(h.circle.style.strokeDashoffset,'151.0');
   h.setY(1000);h.emit('scroll');h.emit('scroll');h.flush();assert.equal(h.reads(),1);assert.equal(h.circle.style.strokeDashoffset,'75.5');
   h.setY(0);h.emit('scroll');h.flush();assert.equal(h.reads(),1);assert.equal(h.circle.style.strokeDashoffset,'151.0');
   h.setY(1500);h.emit('pageshow',{persisted:true});h.flush();assert.equal(h.circle.style.strokeDashoffset,'37.8');
 }
});
test('secondary top ring preserves legacy, fragment and restoration paths and avoids duplicate controls',()=>{
 for(const option of [{kind:'back_forward'},{kind:'reload'},{hash:'#vision'},{kind:null},{path:'/contact',home:false}]){
   const h=secondaryRingHarness({position:1000,...option});h.flush();assert.equal(h.circle.style.strokeDashoffset,'75.5',JSON.stringify(option));assert.equal(h.reads(),1);
 }
 const legacyTop=secondaryRingHarness({path:'/contact',home:false});legacyTop.flush();assert.equal(legacyTop.reads(),0);
 for(const option of [{present:false},{existing:true}]){const h=secondaryRingHarness(option);h.emit('scroll');h.flush();assert.equal(h.reads(),0);assert.equal(h.appended(),0);}
});
