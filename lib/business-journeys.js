import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {htmlToDOM} from 'html-react-parser';
const journeys=JSON.parse(readFileSync(resolve(process.cwd(),'assets/data/business-journeys.json'),'utf8'));
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const text=n=>n?.data||(n?.children||[]).map(text).join('');
function nodes(html){const all=[],walk=n=>{all.push(n);(n.children||[]).forEach(walk);};htmlToDOM(html,{withStartIndices:true,withEndIndices:true}).forEach(walk);return all;}
function reviewedDate(value){
  const match=value.match(/\b(\d{1,2})\s+([\p{L}]+)\s+(\d{4})\b/u);if(!match)return null;
  const month=match[2].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const months=[['janvier','january'],['fevrier','february'],['mars','march'],['avril','april'],['mai','may'],['juin','june'],['juillet','july'],['aout','august'],['septembre','september'],['octobre','october'],['novembre','november'],['decembre','december']];
  const index=months.findIndex(m=>m.includes(month));
  return index<0?null:{iso:`${match[3]}-${String(index+1).padStart(2,'0')}-${match[1].padStart(2,'0')}`,label:match[0]};
}
export function withBusinessJourneys(html){
  const language=html.match(/<html\b[^>]*lang="([^"]+)"/)?.[1];if(!['fr','en'].includes(language))return html;
  const en=language==='en',suffix=en?'-en':'',changes=[];let styled=false;
  const media=/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad.com\/(?:presse|communiques)(?:-en)?(?:\.html)?\/?"/.test(html);
  if(media){
    const all=nodes(html),inMain=n=>{for(let p=n.parent;p;p=p.parent)if(p.name==='main')return true;return false;};
    for(const node of all){
      const href=node.attribs?.href;let target;
      if(node.name==='a'&&inMain(node)&&[ `/contact${suffix}`,`/contact${suffix}#ctForm` ].includes(href))target=`/contact${suffix}?profil=presse#ctForm`;
      if(en&&href==='/feed.xml'&&((node.name==='a'&&inMain(node))||(node.name==='link'&&node.attribs.rel==='alternate'&&node.attribs.type==='application/rss+xml')))target='/feed-en.xml';
      if(target)changes.push([node.startIndex,node.endIndex+1,html.slice(node.startIndex,node.endIndex+1).replace(/href="[^"]*"/,`href="${target}"`)]);
    }
  }
  if(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad.com\/groupe(?:-en)?(?:\.html)?\/?"/.test(html)&&!html.includes('id="et-industrial-partner-contact"')){
    const section=nodes(html).find(n=>n.name==='section'&&n.attribs?.id==='partenaires');
    if(section){
      let content=html.slice(section.startIndex,section.endIndex+1),end=content.lastIndexOf('</div>');
      if(end>=0){
        content=content.slice(0,end)+`<div class="pp-actions"><a id="et-industrial-partner-contact" class="pp-link" href="/contact${suffix}?profil=partenariat#ctForm">${en?'Propose an industrial or technical partnership':'Proposer un partenariat industriel ou technique'}</a></div>`+content.slice(end);
        changes.push([section.startIndex,section.endIndex+1,content]);
      }
    }
  }
  const partner=html.match(/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/enertchad.com\/(carrieres|investisseurs)(?:-en)?(?:\.html)?\/?"/);
  if(partner){
    const careers=partner[1]==='carrieres',all=nodes(html);
    const inMain=n=>{for(let p=n.parent;p;p=p.parent)if(p.name==='main')return true;return false;};
    const id=careers?'et-careers-web-contact':'et-investor-web-contact';
    for(const link of all.filter(n=>n.name==='a'&&inMain(n))){
      const href=link.attribs?.href||'',label=text(link).trim();
      if(careers&&href===`/contact${suffix}`){
        changes.push([link.startIndex,link.endIndex+1,html.slice(link.startIndex,link.endIndex+1).replace(/href="[^"]*"/,`href="/contact${suffix}#ctForm"`)]);
      }
      if(!href.startsWith('mailto:')||!(careers?/candidature spontanée|unsolicited application/i:/demander le mémorandum|request the memorandum/i).test(label))continue;
      let tag=html.slice(link.startIndex,link.endIndex+1);
      if(careers&&en){
        const email=new URL(href.replace(/&amp;/g,'&'));
        email.searchParams.set('subject','Unsolicited application — EnerTchad');
        email.searchParams.set('body','Full name: \r\nJob family: \r\nPhone: \r\n\r\n(Attach your CV and cover letter)');
        tag=tag.replace(/href="[^"]*"/,`href="${escape(email.href)}"`);
      }
      if(!html.includes(`id="${id}"`))tag+=`<a id="${id}" class="pp-link" href="/contact${suffix}?profil=${careers?'talents':'invest'}#ctForm">${careers?(en?'Discuss an application online':'Échanger sur une candidature en ligne'):(en?'Contact investor relations online':'Contacter les relations investisseurs en ligne')}</a>`;
      if(careers&&!html.includes('id="et-careers-ar-contact"'))tag+=`<a id="et-careers-ar-contact" class="pp-link" href="/ar-contact#candidature" lang="ar">الوظائف والترشّح بالعربية</a>`;

      changes.push([link.startIndex,link.endIndex+1,tag]);
    }
  }
  // The home cards use the same sector references as the customer space.
  if(html.includes('id="home-business-title"')){
    const all=nodes(html),section=all.find(n=>n.attribs?.id==='besoin-client');
    if(section){
      const within=n=>{for(let p=n.parent;p;p=p.parent)if(p===section)return true;return false;};
      for(const card of all.filter(n=>n.name==='article'&&within(n))){
        const offer=nodes(html.slice(card.startIndex,card.endIndex+1)).find(n=>n.name==='a'&&/\/clients#/.test(n.attribs?.href||''));
        const id=offer?.attribs.href.split('#')[1],key={industriels:'industrie-chantiers',flottes:'transport-flottes',operateurs:'operateurs-petroliers'}[id];
        if(!key)continue;
        const content=html.slice(card.startIndex,card.endIndex+1).replace(/href="(\/contact(?:-en)?\?[^\"]+)"/g,(_,href)=>{
          const url=new URL(href.replace(/&amp;/g,'&'),'https://enertchad.com');url.searchParams.set('secteur',key);
          if(id==='flottes')url.searchParams.set('besoin','flotte');
          if(id==='operateurs'&&url.searchParams.get('profil')==='ep'&&!url.searchParams.has('service'))url.searchParams.set('service','faisabilite');
          return `href="${escape(url.pathname+url.search+url.hash)}"`;
        });
        changes.push([card.startIndex,card.endIndex+1,content]);
      }
    }
  }
  if(html.includes('id="avancement"')){
    const all=nodes(html),section=all.find(n=>n.attribs?.id==='avancement');
    if(section){
      const inSection=n=>{for(let p=n.parent;p;p=p.parent)if(p===section)return true;return false;};
      const date=reviewedDate(text(all.find(n=>n.name==='p'&&inSection(n))));
      for(const card of all.filter(n=>n.name==='article'&&/\bmod-card\b/.test(n.attribs?.class||'')&&inSection(n))){
        if(card.attribs['data-project-reference'])continue;
        const title=text(card.children.find(n=>n.name==='h3')).trim();
        const key=Object.keys(journeys.projects).find(k=>journeys.projects[k][language]===title);if(!key)continue;
        let content=html.slice(card.startIndex,card.endIndex+1);
        const state=date?`<p class="et-project-date">${en?'Published status — reviewed':'État publié — revue du'} <time datetime="${date.iso}">${escape(date.label)}</time></p>`:'';
        const proof=content.includes('data-project-evidence="unpublished"')?`<p class="et-project-proof">${en?'Milestone evidence: not published.':'Justificatif propre au jalon : non publié.'}</p>`:'';
        content=content.replace('<article ',`<article data-project-reference="${key}"${card.attribs.id?'':` id="projet-${key}"`} `)
          .replace('</h3>',`</h3>${state}${proof}`)
          .replace('</article>',`<a class="et-project-contact" href="/contact${suffix}?profil=partenariat&amp;projet=${key}#ctForm">${en?'Ask about this project':'Poser une question sur ce projet'}</a></article>`);
        changes.push([card.startIndex,card.endIndex+1,content]);styled=true;
      }
    }
  }
  if(html.includes('id="industriels"')&&html.includes('id="flottes"')&&html.includes('id="operateurs"')){
    const all=nodes(html);
    const motorists=all.find(n=>n.attribs?.id==='particuliers');
    const inMotorists=node=>{for(let p=node?.parent;p;p=p.parent)if(p===motorists)return true;return false;};
    const stationMap=all.find(n=>n.name==='a'&&n.attribs?.href===`/aval/reseau${suffix}#reseau-carte`&&inMotorists(n));
    const stationContact=all.find(n=>n.name==='a'&&n.attribs?.href===`/contact${suffix}?profil=particulier#ctForm`);
    if(stationMap&&stationContact&&!inMotorists(stationContact)){
      const action=html.slice(stationContact.startIndex,stationContact.endIndex+1);
      changes.push([stationContact.startIndex,stationContact.endIndex+1,'']);
      changes.push([stationMap.endIndex+1,stationMap.endIndex+1,action]);
    }
    // Keep the public-sector exits as direct and contextual as the B2B exits.
    for(const id of ['collectivites','b2g','ensemble']){
      const block=all.find(n=>n.attribs?.id===id);if(!block)continue;
      const within=n=>{for(let p=n.parent;p;p=p.parent)if(p===block)return true;return false;};
      for(const link of all.filter(n=>n.name==='a'&&within(n))){
        if(link.attribs?.href!==`/contact${suffix}`)continue;
        const href=`/contact${suffix}${id==='ensemble'?'':'?profil=b2g'}#ctForm`;
        let action=html.slice(link.startIndex,link.endIndex+1).replace(/href="[^"]*"/,`href="${href}"`);
        if(id==='collectivites'){
          action=action.replace(/>[^<]+<\/a>$/,`>${en?'Discuss an institutional requirement':'Échanger sur un besoin institutionnel'}</a>`);
          action+=` <a class="pp-link" href="#b2g">${en?'Public procurement':'Marchés publics'}</a>`;
        }
        if(id==='b2g'){
          action=action.replace(/>[^<]+<\/a>$/,`>${en?'Ask about public procurement':'Poser une question sur un marché public'}</a>`);
        }
        changes.push([link.startIndex,link.endIndex+1,action]);
      }
      if(id==='b2g'){
        const dialogue=all.find(n=>n.name==='p'&&within(n)&&/^(Échangeons sur les besoins d’approvisionnement public|Let’s discuss public supply needs)/.test(text(n)));
        if(dialogue){
          const copy=en?'Use the contact form for an initial question. Submit tender documents through the channel specified in the consultation notice.':'Utilisez le formulaire pour un premier échange. Déposez les pièces de l’offre via le canal indiqué dans l’avis de consultation.';
          changes.push([dialogue.startIndex,dialogue.endIndex+1,`<p>${escape(copy)}</p>`]);
        }
      }
      if(id==='ensemble'){
        const lead=all.find(n=>n.name==='p'&&/\bpp-lead\b/.test(n.attribs?.class||'')&&within(n));
        if(lead){
          const copy=en?'Industry, oilfield operators, hauliers, local authorities or individuals: describe your requirements for an initial discussion. EnerTchad is a newly incorporated company. Scope, service area, availability and terms must be confirmed before any commitment.':'Industriels, opérateurs pétroliers, transporteurs, collectivités ou particuliers : présentez votre besoin pour un premier échange. EnerTchad est une société nouvellement constituée. Périmètre, zone desservie, disponibilité et conditions sont à confirmer avant tout engagement.';
          changes.push([lead.startIndex,lead.endIndex+1,`<p class="pp-lead">${escape(copy)}</p>`]);
        }
      }
    }
    for(const [id,key] of [['industriels','industrie-chantiers'],['flottes','transport-flottes'],['operateurs','operateurs-petroliers']]){
      const block=all.find(n=>n.attribs?.id===id);if(!block||block.attribs['data-sector-journey'])continue;
      let content=html.slice(block.startIndex,block.endIndex+1);
      const docs=id==='industriels'?[
        [en?'/Brochure_EnerTchad_EN.pdf':'/Brochure_EnerTchad.pdf',en?'Corporate brochure — English PDF':'Brochure institutionnelle — PDF'],
        [en?'/aval/distribution-en':'/aval/distribution',en?'Proposed supply and distribution model':'Modèle d’approvisionnement et de distribution envisagé'],
        [en?'/engineering-services-en#ingenierie':'/enerconseils/#ingenierie',en?'Engineering for your site':'Ingénierie pour votre site']
      ]:id==='flottes'?[
        [en?'/aval/distribution-en':'/aval/distribution',en?'Proposed supply and acceptance model':'Modèle d’approvisionnement et d’acceptation envisagé'],
        [en?'/aval/reseau-en':'/aval/reseau',en?'Target network and conditions':'Réseau cible et conditions'],
        [en?'/Brochure_EnerTchad_EN.pdf':'/Brochure_EnerTchad.pdf',en?'Corporate brochure — English PDF':'Brochure institutionnelle — PDF']
      ]:[
        [en?'/Fiche_Technique_Amont_EnerTchad_EN.pdf':'/Fiche_Technique_Amont_EnerTchad.pdf',en?'Exploration & Production technical factsheet — English PDF':'Fiche technique Exploration & Production — PDF'],
        [en?'/amont/services-ep-en':'/amont/services-ep',en?'Oilfield studies and services':'Études et services pétroliers'],
        [en?'/engineering-services-en#ingenierie':'/enerconseils/#ingenierie',en?'Engineering assignments and expected outputs':'Missions d’ingénierie et livrables envisagés']
      ];
      const briefData=id==='industriels'?(en?[
        'Recurring fuel requirements for an industrial site or worksite.',
        'Product, monthly volume and unit, delivery location, receiving facilities and purchasing schedule.',
        'Product specifications, sourcing, service area, delivery arrangements and commercial terms.'
      ]:[
        'Approvisionnement récurrent d’un site industriel ou d’un chantier.',
        'Produit, volume mensuel et unité, lieu de livraison, installations de réception et calendrier d’achat.',
        'Spécifications du produit, sourcing, zone desservie, modalités de livraison et conditions commerciales.'
      ]):id==='flottes'?(en?[
        'Fuel expenditure and consumption monitoring for a vehicle fleet.',
        'Number and type of vehicles, operating areas, consumption and control requirements.',
        'Acceptance network, vehicle access rules, reporting arrangements and commercial terms.'
      ]:[
        'Suivi des dépenses et des consommations de carburant d’une flotte.',
        'Nombre et type de véhicules, zones de circulation, consommations et besoins de contrôle.',
        'Réseau d’acceptation, droits par véhicule, modalités de suivi et conditions commerciales.'
      ]):(en?[
        'A study, design, technical assistance or project monitoring assignment.',
        'Project phase, site, available data, constraints, expected output and decision deadline.',
        'Assignment scope, deliverables, expertise to mobilise, responsibilities and acceptance criteria.'
      ]:[
        'Une mission d’étude, de conception, d’assistance technique ou de suivi de projet.',
        'Phase du projet, site, données disponibles, contraintes, livrable attendu et échéance de décision.',
        'Périmètre de mission, livrables, expertises à mobiliser, responsabilités et critères de réception.'
      ]);
      const labels=en?['Your requirement','Prepare for the discussion','To confirm together']:['Votre besoin','À préparer pour l’échange','À confirmer ensemble'];
      const brief=`<aside class="et-sector-brief"><h4>${en?'Prepare your enquiry':'Préparer votre demande'}</h4><dl>${briefData.map((value,i)=>`<div><dt>${labels[i]}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl></aside>`;
      const resources=brief+`<aside class="et-sector-resources" aria-label="${en?'Useful resources':'Ressources utiles'}"><h4>${en?'Documents and scope':'Documents et périmètre'}</h4><ul>${docs.map(([href,label])=>`<li><a href="${href}">${escape(label)}</a></li>`).join('')}</ul></aside>`;
      content=content.replace('>',` data-sector-journey="${key}"><p class="et-sector-tag">${en?'Your pathway:':'Votre parcours :'} ${escape(journeys.sectors[key][language])}</p>`)
        .replace(/<a\b[^>]*href="\/contact(?:-en)?\?[^\"]*"[^>]*>/g,tag=>tag.replace(/href="([^"]+)"/,(_,href)=>{
          const url=new URL(href.replace(/&amp;/g,'&'),'https://enertchad.com');url.searchParams.set('secteur',key);
          if(id==='flottes')url.searchParams.set('besoin','flotte');
          if(id==='operateurs'&&url.searchParams.get('profil')==='ep'&&!url.searchParams.has('service'))url.searchParams.set('service','faisabilite');
          return `href="${escape(url.pathname+url.search+url.hash)}"`;
        }));
      if(id==='industriels'){
        const label=en?'Request an indicative fuel quote':'Demander un devis indicatif de carburant';
        content=content.replace(/>(?:Discuss a supply requirement|Présenter un besoin d’approvisionnement)<\/a>/,`>${label}</a>`);
      }
      if(id==='flottes'){
        const label=en?'Request an indicative fleet quote':'Demander un devis indicatif pour ma flotte';
        content=content.replace(/>(?:Describe your fleet|Décrire votre flotte)<\/a>/,`>${label}</a>`);
      }
      if(id==='operateurs'){
        const label=en?'Request a technical study':'Demander une étude technique';
        content=content.replace(/>(?:Discuss a technical project|Présenter un projet technique)<\/a>/,`>${label}</a>`);
      }
      const end=content.lastIndexOf('</div>');content=content.slice(0,end)+resources+content.slice(end);
      changes.push([block.startIndex,block.endIndex+1,content]);styled=true;
    }
  }
  for(const [start,end,content]of changes.sort((a,b)=>b[0]-a[0]))html=html.slice(0,start)+content+html.slice(end);
  if(html.includes('class="et-sector-brief"')&&!html.includes('id="et-sector-brief-css"'))html=html.replace('</head>',`<style id="et-sector-brief-css">[data-sector-journey] .et-sector-brief{border-inline-start:3px solid currentColor;padding-inline-start:16px;margin-top:24px}[data-sector-journey] .et-sector-brief h4{font-size:1rem;line-height:1.5;margin:0 0 12px}[data-sector-journey] .et-sector-brief dl{margin:0;display:grid;gap:16px}[data-sector-journey] .et-sector-brief dt{font-weight:600;line-height:1.5}[data-sector-journey] .et-sector-brief dd{margin:4px 0 0;line-height:1.65}</style></head>`);
  if(styled&&!html.includes('id="business-journeys-css"'))html=html.replace('</head>','<link id="business-journeys-css" rel="stylesheet" href="/assets/chrome/business-journeys.css"></head>');
  if(html.includes('id="ctForm"')&&!html.includes('id="et-enquiry-context-data"'))html=html.replace('</body>',`<script type="application/json" id="et-enquiry-context-data">${JSON.stringify(journeys).replace(/</g,'\\u003c')}</script></body>`);
  return html;
}
