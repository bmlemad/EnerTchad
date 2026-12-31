// Strict static Home route partition. Keep all original stylesheets for other
// routes and never defer styles or change their cascade order. Only remove selectors requiring a
// page-specific class/id from a reviewed namespace, absent from the actual HTML
// elements and inline scripts of both Home documents AND every shipped JS/JSON.
// Functional and attribute arguments, escapes, nested rules, keyframes and
// all ambiguous selectors stay; only positive top-level class/id requirements
// may prove a selector absent. No coverage-only purge.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Parser } from 'htmlparser2';
import postcss from 'postcss';
import { minifyCss } from './harden.mjs';
import { digest } from './fingerprint.mjs';

export const HOME_ROUTE_MANIFEST = '.generated/home-route-css.json';
export const GROUPS = [
  ['bundle_head_b2.css','bundle_core_a1.css','reglage-luminosite.css','nav_a.css'],
  ['premium-chrome.css','clarity-20261005.css'],
  ['home-2026.css'],
  ['immersif-2026.css']
];
export const homeRouteName = group => 'home-route-' + group[0];
const SECONDARY = 'accueil-chrome.css';
const secondaryName = homeRouteName([SECONDARY]);
const BLOCKING_GROUPS = GROUPS.slice(0,2).map(homeRouteName);
export const COMBINED_HOME_CSS = 'home-route-blocking.css';
const COMBINED_SOURCES = GROUPS.slice(0,2).flat().join(',');
const inlineGroup = new Set(['home-route-home-2026.css','home-route-immersif-2026.css']);
const family = /^(?:pgh(?:ero|[-])|pole-|psn-|nx(?:-|m|g|c|i)|pl(?:map|nav|c-|name|bar|slogan)|atlas-|pp-|ppl-|ppj-|ppt-|ppte-|pmore-|pp-search|et-(?:dr-|proj-|project-|product-|proof|evidence-|topic-index|contact-form|chain|route|quick-dual|hero-media|reading|facts|doc-standard|data-room|target-note|centre-|milestones)|hm-(?:fig|exits|route|pillars|five|news|btn|grid|duo|compact|two|now|step|more)|hx(?:-|i-)|im-(?:board|feature|table|statusboard|terminal|caption)|t550-|esg-|fp-|scada-|tier[13]-|ms-|b111-|diapo|cmp-|fl-|tool-|seg-topics(?:-|$)|mod-filters(?:-|$)|mod-status(?:-|$)|chantiers-nav(?:-|$)|inline-voie-link|inline-gold-badge|map-(?:info|stat|stage|grid)|im-(?:scene|glass|status-fait))/;
const explicit = new Set('bcrumb rootland subland cmpt secc slac docl dc-zo pe-lead pe-c pe-st pet pe-n pe-cap hero-halo foot-news foot-pole foot-poles pn-intro equipes-accueil flip2 coeurs eq-list ttf-card biz-card oeco-card sb-card ec-tier ec-tiers svc-head fn-form projet-phare aller-plus-loin home-publications commercial-scope mod-service-fields prod-grid client-grid sites-grid tech-future-grid besoin-client sec-next div-grid thr-wrap gauge-c ref-grid field-row form-grid tier2-grid dist-step modref-grid tech-grid truck-grid jfoot tj-svg et-status et-web svc-top'.split(' '));
const eligible = name => family.test(name) || explicit.has(name);
const tokens = text => text.match(/[\w-]+/g) || [];
function addTokens(set, text) { for (const t of tokens(text)) set.add(t); }
function addDynamicPrefixes(set,text) {
  for(const m of text.matchAll(/["']([A-Za-z_][\w-]*-)["']|`([A-Za-z_][\w-]*-)\$\{/g))set.add(m[1]||m[2]);
}
function homeTokens(text,live,dynamic) {
  let style=false,script=false;
  const parser=new Parser({
    onopentag(tag,a){if(tag==='style')style=true;if(tag==='script')script=true;
      for(const value of Object.values(a))addTokens(live,value||'');},
    ontext(value){if(!style){addTokens(live,value);if(script)addDynamicPrefixes(dynamic,value)}},
    onclosetag(tag){if(tag==='style')style=false;if(tag==='script')script=false;}
  });parser.end(text);
}
function pageNames(text, names) {
  const parser = new Parser({onopentag(_tag,a) {
    for (const token of (a.class || '').split(/\s+/)) if (eligible(token)||/^[A-Za-z_][\w]*-[\w-]+$/.test(token)) names.add(token);
    if (a.id && (eligible(a.id)||/^[A-Za-z_][\w]*-[\w-]+$/.test(a.id))) names.add(a.id);
  }});
  parser.end(text);
}
async function* walk(dir) {
  for (const e of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,e.name);
    if(e.isDirectory()){if(e.name!=='_next')yield* walk(path)}
    else yield path;
  }
}
// Check exact token and any explicitly present dynamic namespace prefix.
const present = (name, live, dynamic) => live.has(name) ||
  [...name.matchAll(/-/g)].some(m => dynamic.has(name.slice(0,m.index+1)));
// Ignore all functional/attribute arguments, including :not() and :is()
// alternatives. Only a class/id on the outer compound/complex selector
// can be mandatory. Reject escapes, comments and nesting; any unbalanced
// or ambiguous syntax yields no proof.
export function mandatoryHomeTokens(selector) {
  if (/[\\&]|\/\*|[^\x00-\x7f]/.test(selector)) return [];
  let depth=0, bracket=0, quote='', outer='';
  for(const c of selector) {
    if(quote) { if(c===quote)quote=''; continue; }
    if(c==='\"'||c==="'") { if(!depth&&!bracket)return []; quote=c; continue; }
    if(c==='[') { if(bracket)return []; bracket++; outer+=' '; continue; }
    if(c===']') { if(!bracket)return []; bracket--; outer+=' '; continue; }
    if(bracket)continue;
    if(c==='(') { depth++; outer+=' '; continue; }
    if(c===')') { if(!depth)return []; depth--; outer+=' '; continue; }
    if(!depth)outer+=c;
  }
  if(depth||bracket||quote)return [];
  return [...outer.matchAll(/[.#]([A-Za-z_][\w-]*)/g)].map(m=>m[1]);
}
export function pruneHomeCSS(text, absent) {
  const root=postcss.parse(text), removed=[];
  root.walkRules(rule => {
    for(let p=rule.parent;p;p=p.parent) if(p.type==='rule'||(p.type==='atrule'&&/keyframes/i.test(p.name)))return;
    const selectors=rule.selectors;
    if(!selectors?.length)return;
    const keep=[];
    for(const selector of selectors) {
      const proof=mandatoryHomeTokens(selector).find(t=>absent.has(t));
      if(proof)removed.push({selector,token:proof});
      else keep.push(selector);
    }
    if(keep.length===selectors.length)return;
    if(keep.length===0)rule.remove();
    else rule.selectors=keep;
  });
  return {css:minifyCss(root.toString()),removed};
}
export async function compileHomeRouteCss(root) {
  const pages=[join(root,'index.html'),join(root,'index-en.html')];
  const home=(await Promise.all(pages.map(p=>readFile(p,'utf8')))).join('\n');
  if(!home.includes('data-et-signature="2027"')) return null;
  const live=new Set(), dynamic=new Set(), seenElsewhere=new Set();
  homeTokens(home,live,dynamic);
  for await(const p of walk(root)) {
    if(/\.(?:js|mjs|json)$/.test(p)){const text=await readFile(p,'utf8');addTokens(live,text);if(!p.endsWith('.json'))addDynamicPrefixes(dynamic,text);}
    else if(p.endsWith('.html')&&!pages.includes(p)) pageNames(await readFile(p,'utf8'),seenElsewhere);
  }
  // The reviewed namespaces and actual named elements on other exported
  // routes qualify; a name must still be absent from Home markup, scripts,
  // and dynamic namespace prefixes. Include dead
  // selectors from those namespaces even if no current page uses them.
  for(const name of GROUPS.flat()){
    const css=await readFile(join(root,'assets/chrome',name),'utf8');
    for(const m of css.matchAll(/[.#]([A-Za-z_][\w-]*)/g))if(eligible(m[1]))seenElsewhere.add(m[1]);
  }
  const absent=new Set([...seenElsewhere].filter(t=>!present(t,live,dynamic)));
  const info={order:GROUPS.map(homeRouteName),groups:[],absent:[...absent].sort()};
  for(const group of GROUPS) {
    const parts=[],sources=[];
    for(const name of group) {
      const original=minifyCss(await readFile(join(root,'assets/chrome',name),'utf8'));
      if(/@(?:import|charset|namespace)\b/i.test(original))throw Error('Unsafe CSS grouping: '+name);
      const {css,removed}=pruneHomeCSS(original,absent);
      parts.push(css);sources.push({name,originalHash:digest(original),originalBytes:Buffer.byteLength(original),prunedBytes:Buffer.byteLength(css),removed});
    }
    const name=homeRouteName(group),css=minifyCss(parts.join('\n'));
    await writeFile(join(root,'assets/chrome',name),css);
    info.groups.push({name,hash:digest(css),bytes:Buffer.byteLength(css),delivery:inlineGroup.has(name)?'inline':'link',sources});
  }
  // Both adjacent active groups have already been partitioned and minified.
  // Publish their exact concatenation in the same directory so relative URLs,
  // rules, layers and order stay intact, with one rather than two requests.
  const combined = (await Promise.all(BLOCKING_GROUPS.map(n=>readFile(join(root,'assets/chrome',n),'utf8')))).join('');
  await writeFile(join(root,'assets/chrome',COMBINED_HOME_CSS),combined);
  info.combined={name:COMBINED_HOME_CSS,hash:digest(combined),bytes:Buffer.byteLength(combined),groups:BLOCKING_GROUPS,delivery:'link'};
  // Secondary CSS already loads asynchronously in the body. Preserve the
  // delivery mechanism and the exact slot; only substitute its proven subset.
  const original=minifyCss(await readFile(join(root,'assets/chrome',SECONDARY),'utf8'));
  const secondary=pruneHomeCSS(original,absent);
  await writeFile(join(root,'assets/chrome',secondaryName),secondary.css);
  info.secondary={name:secondaryName,hash:digest(secondary.css),delivery:'body-preload',sources:[{
    name:SECONDARY,originalHash:digest(original),originalBytes:Buffer.byteLength(original),
    prunedBytes:Buffer.byteLength(secondary.css),removed:secondary.removed}]};
  info.shared={};
  await writeFile(HOME_ROUTE_MANIFEST,JSON.stringify(info,null,2)+'\n');
  console.log('Home route CSS: '+info.groups.reduce((n,g)=>n+g.sources.reduce((m,s)=>m+s.removed.length,0),0)+' absent selectors removed, '+GROUPS.length+' blocking groups.');
  return info;
}
// Move the contents of independently named layers behind the blocking links,
// keeping the first declaration of each layer at its original location. This
// lets the HTML preload scanner discover links earlier without deferring CSS,
// changing layer precedence or moving any unlayered rule.
const earlyLayers = new Map([
  ['data-et-map-style','et-verre.et-map-ui'],
  ['data-et-image-qa-css','et-image-qa'],
  ['data-et-visual-coherence-css','et-visual-coherence'],
  ['data-et-design-system','et-design-system']
]);
export function moveIndependentHomeLayers(html, linkedCss) {
  const end=html.indexOf('</head>');
  const head=html.slice(0,end), links=[...head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)];
  const first=links[0],last=links.at(-1);
  if(!first||!last)return html;
  const styles=[...head.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)], planned=[];
  const references=(text,name)=>{
    let found=false;
    postcss.parse(text).walkAtRules('layer',r=>{
      if(r.params.split(',').map(x=>x.trim()).some(x=>x===name || (name.includes('.')&&x===name.split('.').at(-1))))found=true;
    });
    return found;
  };
  for(const [marker,name] of earlyLayers){
    const matches=styles.filter(m=>new RegExp('\\b'+marker+'(?:[=\\s]|$)').test(m[1]));
    if(matches.length!==1)return html;
    const m=matches[0];
    if(m.index>=first.index||linkedCss.some(css=>references(css,name))||styles.some(x=>x!==m&&references(x[2],name)))return html;
    const root=postcss.parse(m[2]), keep=[], moved=[];
    for(const node of root.nodes){
      if(node.type==='atrule'&&node.name==='layer'&&node.params===name&&node.nodes)moved.push(node.toString());
      else if(node.type==='rule'||node.type==='comment')keep.push(node.toString());
      else return html;
    }
    if(!moved.length)return html;
    const declaration='@layer '+name+';';
    planned.push({m,early:'<style'+m[1]+'>'+declaration+keep.join('')+'</style>',late:'<style data-et-home-layer="'+name+'">'+moved.join('')+'</style>'});
  }
  // Only the original layer declaration and any unlayered rules remain before
  // the links; the exact rules of each layer are still blocking inline CSS.
  const at=last.index+last[0].length;
  let result=html.slice(0,at)+planned.map(x=>x.late).join('')+html.slice(at);
  for(const x of planned.sort((a,b)=>b.m.index-a.m.index))result=result.slice(0,x.m.index)+x.early+result.slice(x.m.index+x.m[0].length);
  return result;
}
// Keep the existing two low-priority, CORS-correct font hints intact, but
// discover all blocking CSS first. The responsive hero hint stays first.
export function prioritizeHomeBlockingLinks(html) {
  const end=html.indexOf('</head>'),head=html.slice(0,end);
  const links=[...head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)],last=links.at(-1);
  const fonts=[...head.matchAll(/<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>/g)];
  if(!last||fonts.length!==2||fonts.some(m=>m.index>=links[0].index||
      !m[0].includes('fetchpriority="low"')||!m[0].includes('crossorigin'))||
      fonts.map(m=>m[0].match(/href="([^"]+)"/)?.[1]).join(',')!=='/assets/fonts/Inter-latin.woff2,/assets/fonts/InstrumentSerif-latin.woff2')return html;
  const at=last.index+last[0].length;
  let next=html.slice(0,at)+fonts.map(m=>m[0]).join('')+html.slice(at);
  for(const m of fonts.reverse())next=next.slice(0,m.index)+next.slice(m.index+m[0].length);
  return next;
}
// Only two exact non-adjacent stylesheet pairs may be joined. The manifest
// and initial navigation class script do not read CSS or body geometry; the
// script still executes in head before any body markup. The language links
// and known load/defer scripts do not read CSS during parsing. Preserve all
// gap bytes, including the class script, and fail closed on any change.
export function safeHomeGroupGap(left, right, gap) {
  if(!gap.trim())return true;
  if(left==='bundle_core_a1.css'&&right==='reglage-luminosite.css')
    return gap.trim()==='<link rel="manifest" href="/site.webmanifest"><script>/*et-nav-once*/try{if(sessionStorage.getItem("et-nav"))document.documentElement.className+=" et-navd";sessionStorage.setItem("et-nav","1");}catch(e){}</script>';
  if(left!=='reglage-luminosite.css'||right!=='nav_a.css')return false;
  const alternate='<link rel="alternate" hreflang="fr" href="https://enertchad.com/"><link rel="alternate" hreflang="en" href="https://enertchad.com/index-en"><link rel="alternate" hreflang="ar" href="https://enertchad.com/ar"><link rel="alternate" hreflang="x-default" href="https://enertchad.com/">';
  const value=gap.trim();
  if(!value.startsWith(alternate))return false;
  const rest=value.slice(alternate.length);
  return /^<script>window\.addEventListener\("load",function\(\)\{var s=document\.createElement\("script"\);s\.src="\/assets\/chrome\/cmdk_extra\.js(?:\?v=[a-f0-9]{12})?";s\.defer=true;document\.head\.appendChild\(s\);\},\{once:true\}\);<\/script>$/.test(rest) ||
    /^<script defer src="\/assets\/chrome\/cmdk_en\.js(?:\?v=[a-f0-9]{12})?"><\/script><script defer src="\/assets\/chrome\/modern-home-2026\.js(?:\?v=[a-f0-9]{12})?"><\/script>$/.test(rest);
}
// Discover both blocking stylesheets together. No preload or extra network
// request; keep both active, in the same cascade order. Move only the final
// link, not the intervening scripts, metadata or subsequent inline layers.
// The exact intervening head scripts either register callbacks for after
// parsing or set a class without CSS reads. Unknown markup fails closed.
export function clusterHomeBlockingLinks(html) {
  const end=html.indexOf('</head>');
  if(end<0)return html;
  const links=[...html.slice(0,end).matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)];
  if(links.length!==2)return html;
  const [first,last]=links;
  if(!/^<link rel="stylesheet" id="lum-css" data-et-home-route-css="bundle_head_b2\.css,bundle_core_a1\.css,reglage-luminosite\.css,nav_a\.css" href="\/assets\/chrome\/home-route-bundle_head_b2\.css\?v=[a-f0-9]{12}">$/.test(first[0])||
     !/^<link rel="stylesheet" id="premium-chrome" data-et-home-route-css="premium-chrome\.css,clarity-20261005\.css" href="\/assets\/chrome\/home-route-premium-chrome\.css\?v=[a-f0-9]{12}">$/.test(last[0]))return html;
  const at=first.index+first[0].length;
  const gap=html.slice(at,last.index);
  const a=gap.indexOf('<link rel="alternate"'),b=gap.indexOf('<script id="va-init">');
  if(a<0||b<=a||!safeHomeGroupGap('bundle_core_a1.css','reglage-luminosite.css',gap.slice(0,a))||
     !safeHomeGroupGap('reglage-luminosite.css','nav_a.css',gap.slice(a,b)))return html;
  const va='<script id="va-init">window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>';
  const fold='<script id="m497-js">(function(){function go(){try{if(matchMedia("(max-width:640px)").matches)document.querySelectorAll("details.mfold").forEach(function(d){d.removeAttribute("open")})}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();</script>';
  const rest=gap.slice(b);
  if(!rest.startsWith(va))return html;
  const afterVA=rest.slice(va.length).trimStart();
  if(!afterVA.startsWith(fold))return html;
  const tail=afterVA.slice(fold.length).trim();
  const langGap=gap.slice(a,b);
  if(langGap.includes('/cmdk_extra.js')){
    if(!/^<noscript><\/noscript>\s*<noscript><\/noscript>\s*<script defer src="\/assets\/chrome\/modern-home-2026\.js(?:\?v=[a-f0-9]{12})?"><\/script>$/.test(tail))return html;
  } else if(tail!=='<noscript></noscript>')return html;
  return html.slice(0,at)+last[0]+gap+html.slice(last.index+last[0].length);
}
// Consolidate only the exact adjacent active pair, after clustering. The
// original two partition files remain available for independent verification.
// No preload, async loading, changed layer order or comparison by coverage.
export function consolidateHomeBlockingLinks(html,groups,combined) {
  if(!combined||combined.name!==COMBINED_HOME_CSS||combined.delivery!=='link'||
     combined.groups?.join(',')!==BLOCKING_GROUPS.join(',')||!(/^[a-f0-9]{12}$/.test(combined.hash)))return html;
  const first=groups?.find(g=>g.name===BLOCKING_GROUPS[0]),last=groups?.find(g=>g.name===BLOCKING_GROUPS[1]);
  if(!first||!last||![first,last].every(g=>g.delivery==='link'&&/^[a-f0-9]{12}$/.test(g.hash)))return html;
  const groupsText=GROUPS.slice(0,2).map(g=>g.join(','));
  const pair='<link rel="stylesheet" id="lum-css" data-et-home-route-css="'+groupsText[0]+'" href="/assets/chrome/'+first.name+'?v='+first.hash+'">'+
    '<link rel="stylesheet" id="premium-chrome" data-et-home-route-css="'+groupsText[1]+'" href="/assets/chrome/'+last.name+'?v='+last.hash+'">';
  const end=html.indexOf('</head>');
  if(end<0||html.slice(0,end).split(pair).length!==2||html.split(pair).length!==2)return html;
  const link='<link rel="stylesheet" id="lum-css" data-et-home-route-css="'+COMBINED_SOURCES+'" href="/assets/chrome/'+combined.name+'?v='+combined.hash+'">';
  return html.replace(pair,link);
}
// Discover the single fingerprinted blocking bundle next to the responsive
// hero hint. The stylesheet remains active at its original cascade position;
// the preload only starts fetching the SAME URL earlier. Do not anticipate
// the former six separate sheets or touch Arabic/non-Signature routes.
export function preloadCombinedHomeCss(html,combined) {
  if(!combined||combined.name!==COMBINED_HOME_CSS||combined.delivery!=='link'||!(/^[a-f0-9]{12}$/.test(combined.hash)))return html;
  const end=html.indexOf('</head>');
  if(end<0||!/<html\b[^>]*\blang="(?:fr|en)"/.test(html.slice(0,end)))return html;
  const head=html.slice(0,end);
  const heroes=[...head.matchAll(/<link\b[^>]*\bid="et-bg-hero-preload"[^>]*>/g)];
  const viewport=head.match(/<meta\b[^>]*\bname="viewport"[^>]*>/);
  const sheets=[...head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)];
  const href='/assets/chrome/'+COMBINED_HOME_CSS+'?v='+combined.hash;
  const active='<link rel="stylesheet" id="lum-css" data-et-home-route-css="'+COMBINED_SOURCES+'" href="'+href+'">';
  if(heroes.length!==1||!viewport||sheets.length!==1||sheets[0][0]!==active||
     !heroes[0][0].includes('fetchpriority="high"')||viewport.index>heroes[0].index||heroes[0].index>=sheets[0].index||
     head.includes('data-et-home-css-preload')||/<link\b[^>]*rel="preload"[^>]*as="style"/.test(head))return html;
  const hint='<link rel="preload" as="style" data-et-home-css-preload="combined" href="'+href+'">';
  const at=heroes[0].index+heroes[0][0].length;
  return html.slice(0,at)+hint+html.slice(at);
}
// Exact head style slots shared across routes. No changes to the first
// layer declarations, relative order, IDs or styles outside this allowlist.
const sharedSlots=new Set([
  // Keep the complete glass chrome contract (including its defensive nav rules).
  ' data-et-home-layer="et-verre.et-map-ui"',
  ' data-et-home-layer="et-image-qa"',' data-et-home-layer="et-visual-coherence"',
  ' data-et-home-layer="et-design-system"',' id="corporate-architecture-css"',
  ' data-et-logo-colors',' data-pole-photography'
]);
export function pruneSharedHomeStyles(html,absent) {
  const end=html.indexOf('</head>'),records=[];
  if(end<0)return {html,records};
  const head=html.slice(0,end).replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(tag,slot,source)=>{
    if(!sharedSlots.has(slot))return tag;
    const original=minifyCss(source),{css,removed}=pruneHomeCSS(original,absent);
    if(!removed.length)return tag;
    records.push({slot,original,originalHash:digest(original),hash:digest(css),removed});
    return '<style'+slot+'>'+css+'</style>';
  });
  return {html:head+html.slice(end),records};
}
export function replaceSecondaryHomeSheet(html,originalHash,hash) {
  const from='/assets/chrome/'+SECONDARY+'?v='+originalHash;
  const to='/assets/chrome/'+secondaryName+'?v='+hash;
  const matches=[...html.matchAll(/<link\b[^>]*>/g)].filter(m=>m[0].includes(from));
  if(matches.length!==1||matches[0].index<html.indexOf('</head>'))return html;
  const tag=matches[0][0];
  if(!['',' id="nez-css"'].some(id=>tag===`<link rel="preload" as="style"${id} href="${from}" onload="this.onload=null;this.rel='stylesheet'">`))return html;
  return html.replace(tag,tag.replace('href="'+from,'data-et-home-route-css="'+SECONDARY+'" href="'+to));
}
export function partitionHomeLinks(html,versions) {
  if(!html.includes('data-et-home-css-inline=')||html.includes('data-et-home-route-css='))return html;
  let manifest;try{manifest=JSON.parse(readFileSync(HOME_ROUTE_MANIFEST,'utf8'));}catch{return html;}
  const end=html.indexOf('</head>'), links=[...html.slice(0,end).matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)];
  const nameOf=u=>u.split('?')[0].split('/').pop();
  if(links.map(m=>nameOf(m[1])).join(',')!==GROUPS.flat().join(',')||manifest.order.join(',')!==GROUPS.map(homeRouteName).join(',')) return html;
  const edits=[];
  for(const group of GROUPS) {
    const matches=links.filter(m=>group.includes(nameOf(m[1]))),name=homeRouteName(group);
    const meta=manifest.groups.find(g=>g.name===name);
    if(matches.length!==group.length||!meta||versions[name]!==meta.hash||meta.sources.some(s=>versions[s.name]!==s.originalHash))return html;
    const gaps=matches.slice(1).map((m,i)=>html.slice(matches[i].index+matches[i][0].length,m.index));
    if(matches.slice(1).some((m,i)=>!safeHomeGroupGap(group[i],group[i+1],gaps[i])))return html;
    const first=matches[0], last=matches.at(-1);
    // Only the exact original lum-css ID may move into the first link of
    // this group. The other removed links must be plain, active stylesheets
    // with no media, handlers, disabled, title, alternate or other metadata.
    const lumIndex=group.indexOf('reglage-luminosite.css');
    if(matches.slice(1).some((m,i)=>{
      const plain='<link rel="stylesheet" href="'+m[1]+'">';
      const lum='<link rel="stylesheet" id="lum-css" href="'+m[1]+'">';
      return m[0]!==((i+1===lumIndex)?lum:plain);
    }))return html;
    if(lumIndex>0&&first[0]!=='<link rel="stylesheet" href="'+first[1]+'">')return html;
    let replacement=first[0].replace(/href="[^"]+"/,(lumIndex>0?'id="lum-css" ':'')+'data-et-home-route-css="'+group.join(',')+'" href="/assets/chrome/'+name+'?v='+versions[name]+'"');
    // Exact inline replacement of the two small final groups. Their content
    // cannot contain URLs (including fragments), import or style escapes.
    // Keep the original ID and position; every other group stays external.
    if(inlineGroup.has(name)) {
      const id=first[0].match(/\bid="([\w-]+)"/)?.[1];
      const css=readFileSync('out/assets/chrome/'+name,'utf8');
      if(group.length!==1||!id||meta.delivery!=='inline'||digest(css)!==meta.hash||/url\s*\(|@(?:import|namespace|charset)\b|<\/?style\b/i.test(css))return html;
      replacement='<style id="'+id+'" data-et-home-route-css="'+group[0]+'" data-et-home-route-inline="'+meta.hash+'">'+css+'</style>';
    }
    edits.push({start:first.index,end:last.index+last[0].length,text:replacement+gaps.join('')});
  }
  for(const e of edits.reverse())html=html.slice(0,e.start)+e.text+html.slice(e.end);
  const linkedCss=GROUPS.filter(g=>!inlineGroup.has(homeRouteName(g))).map(g=>readFileSync('out/assets/chrome/'+homeRouteName(g),'utf8'));
  const clustered=clusterHomeBlockingLinks(prioritizeHomeBlockingLinks(moveIndependentHomeLayers(html,linkedCss)));
  if(versions[COMBINED_HOME_CSS]!==manifest.combined?.hash)return clustered;
  const consolidated=consolidateHomeBlockingLinks(clustered,manifest.groups,manifest.combined);
  if(consolidated===clustered)return clustered;
  const page=consolidated.match(/<html\b[^>]*\blang="(fr|en)"/)?.[1];
  const secondary=manifest.secondary;
  if(!page||!secondary||versions[SECONDARY]!==secondary.sources[0].originalHash||versions[secondaryName]!==secondary.hash)return clustered;
  const body=replaceSecondaryHomeSheet(consolidated,versions[SECONDARY],secondary.hash);
  if(body===consolidated)return consolidated;
  const shared=pruneSharedHomeStyles(body,new Set(manifest.absent));
  manifest.shared[page]=shared.records;
  writeFileSync(HOME_ROUTE_MANIFEST,JSON.stringify(manifest,null,2)+'\n');
  return preloadCombinedHomeCss(shared.html,manifest.combined);
}
export async function verifyHomeRouteCss(root,versions) {
  const info=JSON.parse(await readFile(HOME_ROUTE_MANIFEST,'utf8'));
  const absent=new Set(info.absent), live=new Set(),dynamic=new Set();
  for(const page of ['index.html','index-en.html'])homeTokens(await readFile(join(root,page),'utf8'),live,dynamic);
  // The exported home is the final authority before accepting any removal.
  // Every proof must still be absent in its body and scripts; generated style
  // mapping and CSS URLs do not create class/id tokens.
  for await(const p of walk(root))if(/\.(?:js|mjs|json)$/.test(p)){const text=await readFile(p,'utf8');addTokens(live,text);if(!p.endsWith('.json'))addDynamicPrefixes(dynamic,text);}
  for(const g of [...info.groups,info.secondary]) {
    const parts=[];
    for(const s of g.sources) {
      const original=await readFile(join(root,'assets/chrome',s.name),'utf8');
      if(digest(original)!==s.originalHash)throw Error('Source CSS changed: '+s.name);
      const actual=pruneHomeCSS(original,absent);
      if(JSON.stringify(actual.removed)!==JSON.stringify(s.removed))throw Error('Nondeterministic partition: '+s.name);
      if(actual.removed.some(x=>present(x.token,live,dynamic)))throw Error('Removed selector can match Home: '+s.name+' '+actual.removed.find(x=>present(x.token,live,dynamic)).token);
      parts.push(actual.css);
    }
    const css=minifyCss(parts.join('\n')), file=await readFile(join(root,'assets/chrome',g.name),'utf8');
    if(css!==file||digest(file)!==versions[g.name]||digest(file)!==g.hash)throw Error('Partition integrity '+g.name);
    if(inlineGroup.has(g.name)){
      if(g.delivery!=='inline')throw Error('Inline manifest integrity '+g.name);
      for(const page of ['index.html','index-en.html']){
        const html=await readFile(join(root,page),'utf8');
        const matches=[...html.matchAll(/<style\b[^>]*data-et-home-route-inline="([a-f0-9]{12})"[^>]*>([\s\S]*?)<\/style>/g)].filter(m=>m[1]===g.hash);
        if(matches.length!==1||matches[0][2]!==file||html.includes('/assets/chrome/'+g.name+'?v='))throw Error('Inline partition integrity '+page+' '+g.name);
      }
    }
  }
  const combined=info.combined, expected=(await Promise.all(BLOCKING_GROUPS.map(n=>readFile(join(root,'assets/chrome',n),'utf8')))).join('');
  if(combined?.name!==COMBINED_HOME_CSS||combined.delivery!=='link'||combined.groups?.join(',')!==BLOCKING_GROUPS.join(',')||
     combined.bytes!==Buffer.byteLength(expected)||combined.hash!==digest(expected)||versions[COMBINED_HOME_CSS]!==combined.hash||
     (await readFile(join(root,'assets/chrome',COMBINED_HOME_CSS),'utf8'))!==expected)throw Error('Consolidated Home CSS integrity');
  for(const [lang,page] of [['fr','index.html'],['en','index-en.html']]) {
    const html=await readFile(join(root,page),'utf8');
    const head=html.slice(0,html.indexOf('</head>'));
    const links=[...head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(m=>m[0]);
    const active='<link rel="stylesheet" id="lum-css" data-et-home-route-css="'+COMBINED_SOURCES+'" href="/assets/chrome/'+COMBINED_HOME_CSS+'?v='+combined.hash+'">';
    if(links.length!==1||links[0]!==active||BLOCKING_GROUPS.some(n=>head.includes('/assets/chrome/'+n+'?v=')))throw Error('Consolidated Home CSS delivery '+page);
    const hint='<link rel="preload" as="style" data-et-home-css-preload="combined" href="/assets/chrome/'+COMBINED_HOME_CSS+'?v='+combined.hash+'">';
    const withoutHint=html.replace(hint,'');
    if(head.split(hint).length!==2||preloadCombinedHomeCss(withoutHint,combined)!==html)throw Error('Consolidated Home CSS early discovery '+page);
    const secondary=info.secondary,from='/assets/chrome/'+SECONDARY+'?v='+versions[SECONDARY],to='/assets/chrome/'+secondaryName+'?v='+secondary.hash;
    const expected=`<link rel="preload" as="style"${lang==='en'?' id="nez-css"':''} data-et-home-route-css="${SECONDARY}" href="${to}" onload="this.onload=null;this.rel='stylesheet'">`;
    if(html.includes(from)||html.split(expected).length!==2||html.indexOf(expected)<html.indexOf('</head>'))throw Error('Secondary delivery integrity '+page);
    const records=info.shared[lang];
    if(!records?.length)throw Error('Missing shared CSS proof '+page);
    const styles=[...html.slice(0,html.indexOf('</head>')).matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)];
    for(const r of records) {
      const matches=styles.filter(m=>m[1]===r.slot),actual=pruneHomeCSS(r.original,absent);
      if(!sharedSlots.has(r.slot)||matches.length!==1||digest(r.original)!==r.originalHash||digest(actual.css)!==r.hash||
         matches[0][2]!==actual.css||JSON.stringify(actual.removed)!==JSON.stringify(r.removed)||
         actual.removed.some(x=>present(x.token,live,dynamic)))throw Error('Shared partition integrity '+page+r.slot);
    }
  }
  return info;
}
