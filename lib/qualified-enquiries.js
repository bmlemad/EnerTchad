import { htmlToDOM } from 'html-react-parser';

export const engineeringAssignments = [
  ['faisabilite', 'Études & faisabilité', 'Studies & feasibility', 'الدراسات والجدوى'],
  ['conception', 'Conception & préparation', 'Design & project preparation', 'التصميم والتحضير'],
  ['assistance', 'Assistance technique', 'Technical assistance', 'المساعدة الفنية'],
  ['suivi', 'Suivi de projets', 'Project monitoring', 'متابعة المشاريع']
];
export const engineeringAreas = [
  ['amont', 'Exploration & production', 'Exploration & production', 'الاستكشاف والإنتاج'],
  ['depot', 'Dépôts & stockage', 'Depots & storage', 'المستودعات والتخزين'],
  ['raffinage', 'Raffinage', 'Refining', 'التكرير'],
  ['petrochimie', 'Pétrochimie', 'Petrochemicals', 'البتروكيماويات'],
  ['distribution', 'Distribution', 'Distribution', 'التوزيع'],
  ['transport', 'Transport & évacuation', 'Transport & evacuation', 'النقل والإخلاء'],
  ['metrologie', 'Métrologie & comptage', 'Metrology & metering', 'القياس والعدّ']
];

function nodes(html) {
  const all = [], walk = n => { all.push(n); (n.children || []).forEach(walk); };
  htmlToDOM(html, {withStartIndices:true, withEndIndices:true}).forEach(walk);
  return all;
}
const escape = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');

// Only a pole's introductory contact action carries this source context. The
// chosen profile follows its wording; a general discussion leaves it unselected.
const poleEnquiries = [
  {paths:['/amont','/pole-amont-en'],activity:'amont',profile:'ep',service:'faisabilite'},
  {paths:['/intermediaire','/pole-intermediaire-en'],activity:'intermediaire'},
  {paths:['/aval','/pole-aval-en'],activity:'aval',profile:'b2b'},
  {paths:['/petrochimie','/pole-enerchimie-en'],activity:'petrochimie'},
  {paths:['/enerconseils','/engineering-services-en'],activity:'ingenierie',profile:'ep'},
  {paths:['/transition-energetique','/energy-transition-en'],activity:'transition'}
];
function withPoleContact(html,suffix) {
  const all=nodes(html),canonical=all.find(n=>n.name==='link'&&n.attribs?.rel==='canonical');
  let path;try{path=new URL(canonical?.attribs.href).pathname.replace(/\.html$/,'').replace(/\/$/,'');}catch{return html;}
  const entry=poleEnquiries.find(p=>p.paths.includes(path));if(!entry)return html;
  const hero=all.find(n=>n.name==='header'&&n.attribs?.id==='top-pole');if(!hero)return html;
  const changes=[];
  for(const node of all.filter(n=>n.name==='a'&&/(?:^|\s)pp-btn(?:\s|$)/.test(n.attribs?.class||''))){
    let inside=false;for(let p=node.parent;p;p=p.parent)if(p===hero)inside=true;if(!inside)continue;
    let url;try{url=new URL(node.attribs.href,'https://enertchad.com');}catch{continue;}
    if(url.origin!=='https://enertchad.com'||url.pathname!==`/contact${suffix}`)continue;
    url.searchParams.set('activite',entry.activity);
    if(entry.profile)url.searchParams.set('profil',entry.profile);
    if(entry.service)url.searchParams.set('service',entry.service);
    url.hash='ctForm';
    const tag=html.slice(node.startIndex,node.endIndex+1).replace(/href="[^"]*"/,`href="${escape(url.pathname+url.search+url.hash)}"`);
    changes.push([node.startIndex,node.endIndex+1,tag]);
  }
  for(const [start,end,tag]of changes.sort((a,b)=>b[0]-a[0]))html=html.slice(0,start)+tag+html.slice(end);
  return html;
}

export function withQualifiedEnquiries(html) {
  const language = html.match(/<html\b[^>]*lang="([^"]+)"/)?.[1];
  if (!['fr','en'].includes(language)) return html;
  const en = language === 'en', suffix = en ? '-en' : '';
  // Preserve the intent of the primary engineering and distributor-partner actions.
  if (html.includes('id="ingenierie"')) {
    html = html.replace(`href="/contact${suffix}">${en ? 'Discuss your project' : 'Parler de votre projet'}`,
      `href="/contact${suffix}?profil=ep#ctForm">${en ? 'Discuss your project' : 'Parler de votre projet'}`);
  }
  html=withPoleContact(html,suffix);
  if (html.includes('id="partenaire"')) {
    html = html.replace(`href="/contact${suffix}">${en ? 'Apply as a partner' : 'Candidater comme partenaire'}`,
      `href="/contact${suffix}?profil=partenariat#ctForm">${en ? 'Apply as a partner' : 'Candidater comme partenaire'}`);
  }
  // Existing fleet deep links keep the B2B profile and add only the specific need.
  const replacements = [];
  for (const node of nodes(html).filter(n=>n.name==='a' && /\/contact(?:-en)?\?profil=b2b#ctForm/.test(n.attribs?.href || ''))) {
    let fleet = false;
    for (let parent=node.parent;parent;parent=parent.parent) {
      if (parent.attribs?.id === 'flottes') fleet = true;
      if (parent.name === 'article' && /Gestion des flottes|Fleet management|Carte carburant EnerTchad|EnerTchad fuel card/.test(html.slice(parent.startIndex,parent.endIndex+1))) fleet = true;
    }
    if (fleet) replacements.push([node.startIndex,node.endIndex+1,html.slice(node.startIndex,node.endIndex+1).replace('profil=b2b#ctForm','profil=b2b&amp;besoin=flotte#ctForm')]);
  }
  for (const [start,end,text] of replacements.sort((a,b)=>b[0]-a[0])) html=html.slice(0,start)+text+html.slice(end);
  if (html.includes('id="ingenierie"') && !html.includes('data-engineering-brief')) {
    const section = nodes(html).find(n => n.attribs?.id === 'ingenierie');
    if (section) {
      let content = html.slice(section.startIndex, section.endIndex + 1);
      const briefs = en ? [
        'Objective, site, available data and decision deadline.',
        'Project phase, target capacity, existing plans and site constraints.',
        'Required expertise, scope of assistance, duration and project interfaces.',
        'Project stage, milestones, reporting needs and acceptance criteria.'
      ] : [
        'Objectif, site, données disponibles et échéance de décision.',
        'Phase du projet, capacité visée, plans existants et contraintes du site.',
        'Expertises attendues, périmètre d’assistance, durée et interfaces du projet.',
        'État du projet, jalons, besoins de suivi et critères de réception.'
      ];
      let index = 0;
      content = content.replace(/<article class="pp-cell">[\s\S]*?<\/article>/g, card => {
        const brief = briefs[index++];
        return !brief ? card : card.replace(/(<a\b|<\/article>)/, `<p data-engineering-brief><strong>${en ? 'To scope this assignment:' : 'Pour cadrer la mission :'}</strong> ${brief}</p>$1`);
      }).replace(/profil=partenariat(?=&amp;service=|&service=)/g,'profil=ep')
        .replace(`href="/contact${suffix}#ctForm"`, `href="/contact${suffix}?profil=ep#ctForm"`);
      html = html.slice(0,section.startIndex) + content + html.slice(section.endIndex+1);
    }
  }
  if (!html.includes('id="ctForm"') || html.includes('id="et-enquiry"')) return html;
  html = html.replaceAll(en ? 'Engineering / upstream services — study / pilot' : 'Ingénierie / services amont — étude / pilote',
    en ? 'Engineering / technical services — study / project' : 'Ingénierie / services techniques — étude / projet');
  const input = (id, fr, english, max=160, type='text') => `<label>${en ? english : fr}<input id="${id}" type="${type}" maxlength="${max}"${type === 'number' ? ' min="1" max="999999" step="1"' : ''}></label>`;
  const fieldset = (kind, title, fields) => `<fieldset data-enquiry-kind="${kind}" hidden disabled><legend>${title}</legend><details><summary>${en ? 'Add details (optional)' : 'Préciser ce besoin (facultatif)'}</summary><div class="et-enquiry-fields">${fields}</div></details></fieldset>`;
  const options = items => items.map(([value, fr, english]) =>
    `<option value="${value}">${escape(en ? english : fr)}</option>`).join('');
  const serviceOptions = options(engineeringAssignments)
    + `<optgroup label="${en ? 'Area of the study' : 'Domaine de l’étude'}">${options(engineeringAreas)}</optgroup>`;
  const qualifier = `<div id="et-enquiry" class="et-full"><input id="et-enquiry-summary" type="hidden" name="requirements"><label id="et-enquiry-business" hidden>${en ? 'Your business requirement' : 'Votre besoin professionnel'}<select id="et-enquiry-mode"><option value="supply">${en ? 'Fuel supply' : 'Approvisionnement en carburants'}</option><option value="fleet">${en ? 'Fleet management' : 'Gestion de flottes'}</option></select></label>${fieldset('supply',en?'Fuel supply':'Approvisionnement',input('eq-product','Produit recherché','Required product',80)+input('eq-volume','Volume et unité (ex. : litres/mois)','Volume and unit (e.g. litres/month)',80)+input('eq-frequency','Fréquence ou durée du besoin','Frequency or duration',80)+input('eq-supply-location','Lieu de livraison','Delivery location')+input('eq-supply-date','Échéance souhaitée','Preferred date',40,'date'))}${fieldset('fleet',en?'Fleet management':'Gestion de flottes',input('eq-vehicles','Nombre de véhicules','Number of vehicles',6,'number')+input('eq-fleet-location','Zones de circulation','Operating areas')+input('eq-fleet-volume','Consommation mensuelle estimée (L/mois)','Estimated monthly consumption (L/month)',60)+input('eq-fleet-needs','Besoin de suivi ou de contrôle','Reporting or control requirements',240)+input('eq-fleet-date','Échéance souhaitée','Preferred date',40,'date'))}${fieldset('engineering',en?'Engineering assignment':'Mission d’ingénierie',`<label>${en?'Type of assignment':'Type de mission'}<select id="eq-service"><option value="">${en?'To be scoped':'À définir'}</option>${serviceOptions}</select></label>`+input('eq-installation','Installation ou projet concerné','Facility or project')+input('eq-phase','Phase actuelle du projet','Current project phase',100)+input('eq-engineering-location','Localisation du projet','Project location')+input('eq-deliverable','Livrable attendu ou question à résoudre','Expected output or question to resolve',240)+input('eq-engineering-date','Échéance souhaitée','Preferred date',40,'date'))}<p class="et-enquiry-help" hidden>${en?'These details are optional. You can explain your requirement in your message. Scope, availability and terms are confirmed before any commitment.':'Ces précisions sont facultatives. Vous pouvez expliquer votre besoin dans votre message. Le périmètre, la disponibilité et les conditions sont à confirmer avant tout engagement.'}</p></div>`;
  // Preserve the existing form fields and their order; add optional context after the request type.
  const all = nodes(html), select = all.find(n=>n.attribs?.id==='ctType');
  if (!select?.parent || select.parent.name !== 'label') return html;
  const position = select.parent.endIndex + 1;
  html = html.slice(0,position)+qualifier.replace('<input id="et-enquiry-summary"','<p id="et-enquiry-context" class="et-enquiry-context" hidden></p><input id="et-enquiry-summary"')+html.slice(position);
  const steps=en?[
    ['Review of your request','The team reviews the information received and the context of your requirement.'],
    ['Scoping discussion','A discussion helps clarify the site, scope, constraints, available documents and preferred schedule.'],
    ['Possible next step','A study or proposal may be considered once scope, capacity, availability and terms have been confirmed.']
  ]:[
    ['Lecture de votre demande','L’équipe examine les informations reçues et le contexte de votre besoin.'],
    ['Échange de qualification','Un échange permet de préciser le site, le périmètre, les contraintes, les documents disponibles et le calendrier souhaité.'],
    ['Suite éventuelle','Une étude ou une proposition peut être envisagée après confirmation du périmètre, des capacités, de la disponibilité et des conditions.']
  ];
  const nextSteps=`<aside id="et-enquiry-next-steps" aria-labelledby="et-enquiry-next-title"><h2 id="et-enquiry-next-title">${en?'After your enquiry':'Après votre demande'}</h2><ol>${steps.map(([title,body])=>`<li><strong>${title}</strong><p>${body}</p></li>`).join('')}</ol><p>${en?'Submitting this form does not place an order or confirm an assignment. No response time is committed at this stage.':'L’envoi du formulaire ne vaut ni commande ni confirmation de mission. Aucun délai de réponse n’est annoncé à ce stade.'}</p></aside>`;
  const form=nodes(html).find(n=>n.attribs?.id==='ctForm');
  if(form)html=html.slice(0,form.endIndex+1)+nextSteps+html.slice(form.endIndex+1);
  return html.replace('</head>','<style id="et-enquiry-next-css">#et-enquiry-next-steps{margin-block:28px;padding:24px;border:1px solid var(--field-bd,#9da7b4);border-radius:12px;color:inherit;min-width:0}#et-enquiry-next-steps h2{font-size:1.35rem;line-height:1.4;margin:0 0 20px}#et-enquiry-next-steps ol{padding-inline-start:24px;margin:0;display:grid;gap:18px}#et-enquiry-next-steps li{padding-inline-start:4px;line-height:1.6}#et-enquiry-next-steps p{line-height:1.65;margin:6px 0 0}#et-enquiry-next-steps>p{margin-top:20px;font-size:.9rem}</style><link rel="stylesheet" href="/assets/chrome/qualified-enquiries.css"></head>')
    .replace('</body>','<script defer src="/assets/chrome/qualified-enquiries.js"></script></body>');
}
