import { readFileSync } from 'node:fs';
import { htmlToDOM } from 'html-react-parser';

const ROUTES = new Set(['/', '/index-en', '/tchad', '/tchad-en', '/atlas/carte', '/atlas/carte-en', '/atlas/infrastructures', '/atlas/infrastructures-en', '/aval/reseau', '/aval/reseau-en', '/cibles-2030', '/cibles-2030-en', '/technologies/outils', '/technologies/outils-en', '/petrochimie/chimie-eor', '/petrochimie/chimie-eor-en']);
const LABELS = {
  basins: ['Bassins et champs', 'Basins and fields'],
  cadastre: ['Blocs et concessions · 2025', 'Blocks and concessions · 2025'],
  pipeline: ['Corridor Doba–Kribi', 'Doba–Kribi corridor'],
  network: ['Réseau cible de stations EnerTchad', 'Planned EnerTchad station network'],
  energy: ['Repères énergétiques du Tchad', 'Chad energy landmarks'],
  operations: ['Opérations cibles', 'Planned operations'],
  tools: ['Bassins sédimentaires', 'Sedimentary basins'],
  feedstocks: ['Zones de matières premières', 'Feedstock sourcing areas']
};
function kind(node) {
  const a=node.attribs||{},classes=(a.class||'').split(/\s+/);
  if(node.name==='img'&&/\/assets\/img\/tchad\/carte-energetique(?:-en)?\.svg/.test(a.src||''))return 'energy';
  if(node.name!=='svg')return null;
  if(a.id==='cadmap')return 'cadastre';
  if (node.parent?.attribs?.class === 'cops-map') return 'operations';
  if (node.parent?.attribs?.class === 'map-stage') return 'tools';
  if (node.children?.some(child => child.attribs?.class === 'zmark')) return 'feedstocks';
  return classes.includes('atc-svg')?'basins':classes.includes('avnet-svg')?'network':classes.includes('ppmap-svg')?'pipeline':null;
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function refineryMapNote(key, en) {
  if (!['energy', 'operations', 'cadastre'].includes(key)) return '';
  const block = key === 'cadastre'
    ? (en ? 'Moussoro identifies a petroleum block in the cadastre. ' : 'Moussoro désigne un bloc pétrolier dans le cadastre. ')
    : '';
  const name = en ? 'Rig-Rig (Kanem), first proposed site for the modular mini-refinery' : 'Rig-Rig (Kanem), première implantation envisagée de la mini-raffinerie modulaire';
  const conditions = en ? 'Subject to studies, approvals and funding.' : 'Sous réserve des études, des autorisations et du financement.';
  const context = key === 'cadastre' || key === 'energy'
    ? (en ? 'This map shows sector landmarks. ' : 'Cette carte présente les repères du secteur. ')
    : '';
  const status = en ? 'Project under study.' : 'Projet à l’étude.';
  return `<p class="et-map-hint" data-map-refinery>${context}${block}<a href="/petrochimie/rig-rig${en ? '-en' : ''}">${name}</a>. ${status} ${conditions}</p>`;
}
function frame(key, graphic, en, legend) {
  const title=LABELS[key][en?1:0],id='et-map-'+key;
  const buttons=[['in','+',en?'Zoom in':'Zoom avant'],['out','−',en?'Zoom out':'Zoom arrière'],['reset',en?'Overview':'Vue d’ensemble',en?'Overview — reset the map view':'Vue d’ensemble — recentrer la carte']];
  const pan=[['up','↑',en?'Move north':'Déplacer vers le nord'],['left','←',en?'Move west':'Déplacer vers l’ouest'],['right','→',en?'Move east':'Déplacer vers l’est'],['down','↓',en?'Move south':'Déplacer vers le sud']];
  const note=key==='network'?(en?'Planned locations · no station open to date.':'Implantations cibles · aucune station ouverte à ce jour.'):(en?'Indicative locations · consult the sources and limitations.':'Positions indicatives · consulter les sources et les limites.');
  return `<section class="et-map et-map--${key}" data-et-map="${key}" aria-labelledby="${id}-title"><div class="et-map-heading"><div><p class="et-map-kicker">${en?'Cartography':'Cartographie'}</p><h3 id="${id}-title" class="et-map-title">${title}</h3></div><span class="et-map-tag">${en?'Indicative map':'Carte indicative'}</span></div><div class="et-map-controls" role="group" aria-label="${en?'Map tools':'Outils de la carte'} · ${title}">${buttons.map(([action,text,label])=>`<button type="button" data-map-action="${action}" aria-label="${label}">${text}</button>`).join('')}<output class="et-map-zoom" aria-live="polite">100 %</output><div class="et-map-pan" role="group" aria-label="${en?'Move the map':'Déplacer la carte'}" hidden>${pan.map(([action,text,label])=>`<button type="button" data-map-action="${action}" aria-label="${label}">${text}</button>`).join('')}</div></div><div class="et-map-picker" hidden><label for="${id}-locate">${en?'Locate a landmark':'Localiser un repère'}</label><select id="${id}-locate"><option value="">${en?'Choose a name':'Choisir un nom'}</option></select></div><div class="et-map-viewport" role="region" tabindex="0" aria-label="${title}" aria-describedby="${id}-hint">${graphic}</div>${legend}${refineryMapNote(key, en)}<p class="et-map-hint" id="${id}-hint">${en?'Zoom in to read the details. Use the direction buttons or arrow keys to move the view; Home restores the overview.':'Zoomez pour lire les détails. Déplacez la vue avec les boutons de direction ou les flèches du clavier ; la touche Début rétablit la vue d’ensemble.'}</p><div class="et-map-foot"><span>${note}</span><a href="/atlas/sources${en?'-en':''}">${en?'Sources and methodology':'Sources et méthode'}</a></div></section>`;
}
export function withMapSystem(html) {
  if(html.includes('data-et-map-system='))return html;
  const route=html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad\.com([^"?#]*)/)?.[1];
  if(!ROUTES.has(route))return html;
  const en=/<html\b[^>]*lang="en/.test(html),changes=[],all=[];
  const collect=node=>{all.push(node);(node.children||[]).forEach(collect)};
  htmlToDOM(html,{withStartIndices:true,withEndIndices:true}).forEach(collect);
  const legendClasses={energy:'tc-legend',basins:'atc-legend',cadastre:'cdm-legend',pipeline:'ppmap-key',network:'avnet-leg'};
  for(const node of all){
    const key=kind(node);if(!key)continue;
    let graphic=html.slice(node.startIndex,node.endIndex+1);
    if(key==='energy'){
      graphic=readFileSync('assets/img/tchad/carte-energetique'+(en?'-en':'')+'.svg','utf8');
      graphic=graphic.replace('<svg ',`<svg class="et-energy-svg" role="img" aria-label="${esc(node.attribs.alt||LABELS.energy[en?1:0])}" `);
    }
    if (key === 'energy' || key === 'operations') {
      const label = en ? 'Rig-Rig · First proposed mini-refinery site' : 'Rig-Rig · Premier site envisagé pour la mini-raffinerie';
      graphic = graphic.replace(/(<text class="(?:tc|cops)-lb"[^>]*)(>Rig-Rig<\/text>)/,
        `$1 data-map-label="${label}"$2`);
    }
    const legendNode = key === 'tools'
      ? node.parent.children.find(child => child.attribs?.class === 'legend')
      : all.find(n => (n.attribs?.class || '').split(/\s+/).includes(legendClasses[key]));
    let legend='';
    if(legendNode){
      legend=html.slice(legendNode.startIndex,legendNode.endIndex+1).replace('class="','class="et-map-legend ');
      const parent=legendNode.parent;
      const removal=parent?.name==='figcaption'&&parent.children.every(n=>n===legendNode||n.type==='text'&&!n.data.trim())?parent:legendNode;
      changes.push([removal.startIndex,removal.endIndex+1,'']);
    } else if (key === 'operations' || key === 'feedstocks') {
      const names = key === 'operations'
        ? (en ? ['N’Djamena / Doba basin', 'Rig-Rig / distribution targets', 'Sédigui', 'Third-party pipeline'] : ['N’Djamena / Bassin de Doba', 'Rig-Rig / distribution cible', 'Sédigui', 'Oléoduc des tiers'])
        : (en ? ['Lake & Kanem', 'Central Sahel', 'Oil basins', 'Sudanian South'] : ['Lac & Kanem', 'Sahel central', 'Bassins pétroliers', 'Sud soudanien']);
      const colors = key === 'operations' ? ['gold','blue','green','route'] : ['blue','gold','earth','green'];
      legend = '<ul class="et-map-legend et-map-zone-key">' + names.map((name, i) =>
        `<li><i data-swatch="${colors[i]}" aria-hidden="true"></i>${esc(name)}</li>`).join('') + '</ul>';
      if (key === 'feedstocks') {
        let i = 0;
        graphic = graphic.replace(/<g class="zmark">/g, () => `<g class="zmark" data-map-label="${esc(names[i])}" data-swatch="${colors[i++]}">`)
          .replace(/<animate\b[^>]*><\/animate>/g, '');
      }
    }else if(key==='energy'){
      const labels=en?['Basins','Corridors','Industrial hubs','Planned projects']:['Bassins','Corridors','Sites industriels','Projets visés'];
      legend='<ul class="et-map-legend tc-legend">'+labels.map((label,i)=>`<li class="tc-k${i}">${label}</li>`).join('')+'</ul>';
    }
    changes.push([node.startIndex,node.endIndex+1,frame(key,graphic,en,legend)]);
  }
  if(!changes.length)return html;
  for(const [start,end,value]of changes.sort((a,b)=>b[0]-a[0]))html=html.slice(0,start)+value+html.slice(end);
  html=html.replace('<body','<body data-et-map-system="20261205"');
  // A sublayer of the existing first glass layer protects the map UI from
  // legacy transparent-surface resets without escalating ID selectors.
  html=html.replace(/<head\b[^>]*>/i,head=>head+'<style data-et-map-style>'+readFileSync('assets/chrome/map-system.css','utf8')+'</style>');
  return html.replace('</body>','<script defer src="/assets/chrome/map-system.js"></script></body>');
}
