import { localContentLink } from './local-content.js';

const procurement = {
  fr: [
    ['Notre centrale d’achat est construite autour de cette contrainte', 'Le dispositif d’achat envisagé répondrait à cette contrainte'],
    ['la centrale agrège les besoins', 'la centrale regrouperait les besoins'],
    ['Familles couvertes', 'Familles envisagées'],
    ['Ouvert aux opérateurs tiers sous convention d’adhésion', 'Accès envisagé pour les opérateurs tiers, sous convention d’adhésion et après validation du dispositif'],
    ['Stock tampon au Tchad</h3>', 'Stock tampon envisagé au Tchad</h3>'],
    ['Un délai d’approvisionnement de huit semaines depuis l’Europe n’est pas compatible avec un arrêt de production. Une partie des références critiques est tenue en stock sur le territoire.', 'Un stock tampon au Tchad est envisagé pour les références critiques. Sa mise en place dépendra de la validation des besoins, des conditions d’approvisionnement, du stockage et du financement. Aucun stock EnerTchad n’est annoncé comme disponible.'],
    ['Cette partie du métier est intégrée, pas sous-traitée en aveugle.', 'Le dispositif envisagé intégrerait le suivi du transit et des formalités. Les modalités logistiques restent à confirmer.'],
    ['La centrale arbitre\u00a0: appel sur contrat-cadre existant, consultation nouvelle, ou prélèvement sur stock tampon.', 'Selon les moyens effectivement disponibles, le processus prévu examinerait un appel sur contrat-cadre, une nouvelle consultation ou, après sa mise en place, un prélèvement sur stock tampon.'],
    ['servis par la même centrale, plus les entités support.', 'prévus dans le périmètre de la centrale, avec les entités support.']
  ],
  en: [
    ['Our central purchasing body is built around that constraint', 'The proposed central purchasing setup would address that constraint'],
    ['the central body aggregates the needs', 'the central body would pool the needs'],
    ['Families covered', 'Proposed categories'],
    ['Open to third-party operators under a membership agreement', 'Proposed access for third-party operators, subject to approval of the setup and a membership agreement'],
    ['Buffer stock in Chad</h3>', 'Proposed buffer stock in Chad</h3>'],
    ['An eight-week lead time from Europe is not compatible with a production shutdown. Part of the critical item range is held in stock inside the country.', 'EnerTchad is considering a buffer stock in Chad for critical items. It would depend on validated demand, sourcing, storage and funding. EnerTchad has announced no stock as available.'],
    ['That part of the job is integrated, not blindly subcontracted.', 'The proposed setup would include oversight of transit and formalities. The logistics arrangements remain to be confirmed.'],
    ['The central body decides: call-off on an existing framework, a new tender, or a draw from buffer stock.', 'Depending on the resources available, the planned process would consider a framework call-off, a new tender or a draw from buffer stock once established.'],
    ['served by the same central body, plus the support entities.', 'within the proposed remit of the central body, along with support entities.']
  ]
};

const rigRig = {
  fr: [
    ['<b>Premier train</b><p>2 000 barils par jour, complété par une unité d’essence à l’étude.', '<b>Premier train · hypothèse</b><p>Jusqu’à 2 000 barils par jour, avec une unité d’essence à l’étude.'],
    ['<h2 id="rr-h3">Un premier train, puis le site à pleine taille.</h2>', '<h2 id="rr-h3">Premier train et extension envisagée</h2><p class="pp-lead">Scénario indicatif à l’étude. Chaque étape reste soumise à la faisabilité, aux autorisations et au financement.</p>'],
    ['<b>Étape 1</b><p>Un train modulaire de 2 000 b/j et son unité d’essence. Centrale au gaz d’environ 1,6 MW, en huit microturbines de 200 kW, avec champ solaire et batteries.', '<b>Étape 1 · scénario indicatif</b><p>Un premier train modulaire jusqu’à 2 000 b/j et une unité d’essence sont à l’étude. Le schéma énergétique envisagé combine une centrale au gaz d’environ 1,6 MW répartie en huit microturbines de 200 kW, un champ solaire et des batteries.'],
    ['<b>Étape 2</b><p>Deux à trois trains, soit 4 000 à 6 000 b/j. Trois turbines d’environ 2 MW avec récupération de chaleur ; le surplus d’électricité irait aux localités voisines, sous réserve de l’autorisation du régulateur.', '<b>Étape 2 · extension à évaluer</b><p>Deux à trois trains pourraient porter la capacité totale à 4 000–6 000 b/j dans le scénario d’extension. Le schéma envisagé comprend trois turbines d’environ 2 MW avec récupération de chaleur. Une fourniture d’électricité aux localités voisines exigerait l’autorisation du régulateur.'],
    ['<b>Conduite et sécurité</b>', '<b>Conduite et sécurité envisagées</b>']
  ],
  en: [
    ['<b>First train</b><p>2,000 barrels per day, completed by a gasoline unit under study.', '<b>First train · indicative</b><p>Up to 2,000 barrels per day, with a gasoline unit under study.'],
    ['<h2 id="rr-h3">A first train, then the full-size site.</h2>', '<h2 id="rr-h3">First train and possible expansion</h2><p class="pp-lead">Indicative scenario under study. Each stage depends on feasibility, approvals and funding.</p>'],
    ['<b>Stage 1</b><p>One modular train of 2,000 b/d and its gasoline unit. A gas-fired power plant of about 1.6 MW, as eight 200 kW microturbines, with a solar field and batteries.', '<b>Stage 1 · indicative scenario</b><p>A first modular train of up to 2,000 b/d and a gasoline unit are under study. The proposed energy setup combines a gas-fired power plant of about 1.6 MW using eight 200 kW microturbines, a solar field and batteries.'],
    ['<b>Stage 2</b><p>Two to three trains, 4,000 to 6,000 b/d. Three turbines of about 2 MW with heat recovery; surplus electricity would go to neighbouring communities, subject to the regulator’s authorisation.', '<b>Stage 2 · expansion to be assessed</b><p>Two to three trains could bring total capacity to 4,000–6,000 b/d in the expansion scenario. The proposed setup includes three turbines of about 2 MW with heat recovery. Supplying neighbouring communities with electricity would require regulatory approval.'],
    ['<b>Control and safety</b>', '<b>Proposed control and safety measures</b>']
  ]
};

const maps = {
  fr: [
    ['Une carte, toutes les opérations cibles.', 'Carte des implantations envisagées'],
    ['Carte stylisée — positions indicatives · société nouvellement constituée', 'Carte indicative · projets non opérationnels · repères sectoriels identifiés séparément'],
    ['Bassin de Doba — champs matures &amp; EOR (cible)', 'Bassin de Doba — piste à évaluer pour les champs matures'],
    ['Reprise de champs en fin de premier cycle et récupération assistée à intrants locaux.', 'Hypothèse de récupération assistée, sous réserve de l’accès aux champs, des études et des accords.'],
    ['Sédigui — bassin du lac (cible)', 'Sédigui — repère sectoriel · approvisionnement à confirmer'],
    ['Le brut pour la mini-raffinerie de Rig-Rig, le gaz pour l’énergie et le GPL.', 'Source potentielle de brut et de gaz, ce dernier pour l’énergie et le GPL. Études et accords à confirmer.'],
    ['Première mini-raffinerie — Rig-Rig (cible)', 'Rig-Rig (Kanem) — première implantation envisagée · à l’étude'],
    ['Dans le Kanem, des trains modulaires de 500 à 2 000 b/j par train sont envisagés. L’approvisionnement à partir de Sédigui et de Rig-Rig dépend des études et des accords nécessaires.', 'Premier train jusqu’à 2 000 b/j à titre indicatif. Faisabilité, approvisionnement en brut, autorisations et financement à confirmer.'],
    ['<a href="/petrochimie/raffinage">Le raffinage →</a>', '<a href="/petrochimie/rig-rig#fiche-reference">Fiche de référence Rig-Rig →</a>'],
    ['N’Djamena, Moundou, Sarh, Abéché — stations fixes et mobiles, au prix officiel.', 'Zones envisagées : N’Djamena, Moundou, Sarh et Abéché. Stations fixes et unités mobiles sous réserve d’études, d’autorisations et de financement.']
  ],
  en: [
    ['One map, every target operation.', 'Map of proposed locations'],
    ['Stylised map — indicative positions · newly incorporated company', 'Indicative map · projects not operational · sector landmarks shown separately'],
    ['Doba basin — mature fields &amp; EOR (target)', 'Doba basin — mature-fields option to assess'],
    ['Taking over fields at the end of their first cycle, with locally sourced EOR.', 'Enhanced recovery option, subject to field access, studies and agreements.'],
    ['Sédigui — lake basin (target)', 'Sédigui — sector landmark · supply to be confirmed'],
    ['Crude for the Rig-Rig mini-refinery, gas for power and LPG.', 'Potential source of crude and gas, with gas envisaged for power and LPG. Studies and agreements remain to be confirmed.'],
    ['First mini-refinery — Rig-Rig (target)', 'Rig-Rig (Kanem) — first proposed location · under study'],
    ['In Kanem, modular trains of 500 to 2,000 b/d per train are envisaged. Supply from Sédigui and Rig-Rig depends on studies and the necessary agreements.', 'Indicative first train of up to 2,000 b/d. Feasibility, crude supply, approvals and funding remain to be confirmed.'],
    ['<a href="/petrochimie/raffinage-en">Refining →</a>', '<a href="/petrochimie/rig-rig-en#fiche-reference">Rig-Rig project factsheet →</a>'],
    ['N’Djamena, Moundou, Sarh, Abéché — fixed and mobile stations at the official price.', 'Proposed areas: N’Djamena, Moundou, Sarh and Abéché. Fixed stations and mobile units are subject to studies, approvals and funding.']
  ]
};

function revise(html, changes) {
  for (const [earlier, updated] of changes) html = html.replaceAll(earlier, updated);
  return html;
}

function withPortfolioStatus(html, en) {
  const suffix = en ? '-en' : '';
  const name = en ? 'Modular mini-refineries' : 'Mini-raffineries modulaires';
  const status = en ? 'Under study · not operational' : 'À l’étude · non opérationnel';
  const decision = en ? 'Confirm feasibility, crude supply, approvals and funding' : 'Confirmer la faisabilité, l’approvisionnement en brut, les autorisations et le financement';
  const site = en ? 'First proposed location: Rig-Rig (Kanem).' : 'Première implantation envisagée : Rig-Rig (Kanem).';
  const source = en ? 'Public announcement dated' : 'Annonce publique du';
  const context = en ? 'The announcement identifies the proposed site. Feasibility and an investment decision remain pending.' : 'Le communiqué présente le site envisagé. La faisabilité et la décision d’investissement restent à confirmer.';
  const evidence = `<p data-project-evidence="announcement"><strong>${source} <time datetime="2026-12-02">${en ? '2 December 2026' : '2 décembre 2026'}</time></strong><br>${site} ${context}<br><a href="/communique/cp-2026-020${suffix}">CP-2026-020</a> · <a href="/petrochimie/rig-rig${suffix}#fiche-reference">${en ? 'Rig-Rig project factsheet' : 'Fiche de référence Rig-Rig'}</a></p>`;
  const historicalStatus = en ? /Target [·—] (?:non-operational|not operational)/ : /Objectif [·—] non opérationnel/;
  return html.replace(/<(article|tr)\b[^>]*>[\s\S]*?<\/\1>/g, block => {
    if (!block.includes(`<h3>${name}</h3>`) && !block.includes(`<th scope="row">${name}`)) return block;
    return block.replace(historicalStatus, status)
      .replace(en ? 'Feasibility, approvals and financing' : 'Faisabilité, autorisations et financement', decision)
      .replace(/<p class="et-project-date">[\s\S]*?<\/p>/, '')
      .replace(/<p class="et-project-proof">[\s\S]*?<\/p>/, '')
      .replace(/<p><span data-project-evidence="unpublished">[\s\S]*?<\/p>|<span data-project-evidence="unpublished">[\s\S]*?(?=<\/td>)/, () => evidence);
  });
}

const arabicProcurement = `<section id="achats" aria-labelledby="ar-purchasing-title"><div class="pp-wrap"><div class="pp-prose pp-prose-w"><h2 id="ar-purchasing-title">المشتريات والتوريد</h2><p>يمكن للمورّدين الاطّلاع على إجراءات التأهيل وتقديم طلب التسجيل. ويُحدَّد نطاق التوريد بحسب الطلب، بعد التحقّق من المورّدين والمخزون والنقل والتراخيص والتمويل.</p><p>تدرس إينيرتشاد إنشاء مخزون احتياطي في تشاد للأصناف الحيوية. ويتوقف تنفيذه على تأكيد الاحتياجات وشروط التوريد والتخزين والتمويل. ولم تعلن الشركة عن توافر مخزون لها.</p><ul><li><a href="/achats#fournisseurs" hreflang="fr">إجراءات تأهيل المورّدين بالفرنسية</a></li><li><a href="/achats-en#fournisseurs" hreflang="en">إجراءات تأهيل المورّدين بالإنجليزية</a></li></ul><p>${localContentLink('ar', 'contenu-local-achats-locaux')}</p></div></div></section>`;

export function withProjectStatus(html, route) {
  const en = route.endsWith('-en');
  const language = en ? 'en' : 'fr';
  if (route === '/achats' || route === '/achats-en') {
    const arabicLink = '<a href="/ar-contact#achats" lang="ar" hreflang="ar">المشتريات والتوريد بالعربية</a>';
    const revised = revise(html, procurement[language]);
    return revised.includes('href="/ar-contact#achats"') ? revised :
      revised.replace(/(<section id="operateurs"[^>]*>[\s\S]*?<\/p>)/,
        (_, intro) => `${intro}<p>${arabicLink}</p>`);
  }
  if (route === '/projets' || route === '/projets-en') return withPortfolioStatus(html, en);
  if (route === '/petrochimie/rig-rig' || route === '/petrochimie/rig-rig-en') return revise(html, rigRig[language]);
  if (route === '/cibles-2030' || route === '/cibles-2030-en') return revise(html, maps[language]);
  if (route === '/ar-contact' && !html.includes('id="achats"')) {
    return html.replace('<section id="lughat"', arabicProcurement + '<section id="lughat"');
  }
  return html;
}
