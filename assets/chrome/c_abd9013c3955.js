
/* Palette de recherche Ctrl+K / Cmd+K — autonome, resultats groupes par categorie */
(function(){
  const EN=(function(){if(!/^en/i.test(document.documentElement.lang||''))return false;var x=window.CMDK_EXTRA;return Array.isArray(x)&&x.length>20&&x.some(function(e){return /-en($|[#/])/.test(e&&e.url||'');});})();const idx=(EN?[]:[{c:'Exploration & Production',id:'ep-orientation',t:'Par où commencer\u00A0? — les entrées du catalogue E&P',k:'orientation entrée commencer opérateur e&p ofs catalogue amont porte parcours routeur location louer matériel équipement outils de forage rental',url:'/amont/services-ep#orientation-ep'},{c:'Exploration & Production',id:'ep-packs-phase',t:'Cinq packs par phase de champ (opérateurs E&P)',k:'pack packs phase champ explorer développer produire mature p&a clore périmètre pré-assemblé configurateur opérateur tubage casing cuvelage boue de forage completion complétion drilling well construction casing cementing rig',url:'/amont/services-ep#packs-phase'},{c:'Exploration & Production',id:'ep-geosciences-labo',t:'Géosciences & laboratoire — carottage, PVT, modélisation, FDP',k:'géosciences laboratoire carottage pétrophysique pvt fluides modélisation réservoir p10 p50 p90 fdp plan développement réserves 1p 2p 3p labo',url:'/amont/services-ep#geosciences-labo'},{c:'Exploration & Production',id:'ep-activation-puits',t:'Activation des puits — pompage ESP / PCP, gas-lift',k:'esp pcp pompe pompes immergee centrifuge cavite progressante balancier gas-lift gaz lift ascension artificielle artificial lift activation puits pompage rendement optimisation remplacement champs matures pump replacement efficiency electrical submersible',url:'/amont/services-ep#services-ep-lignes'},{c:'Exploration & Production',id:'ep-energie-site-hybride',t:'Énergie de chantier hybride gaz-solaire — sites & base-vie',k:'hybride gaz solaire energie de site chantier electricite consommation kwh photovoltaique groupe electrogene decarbonation base-vie vsat wellpad champ autonome',url:'/amont/services-ep#svc-appuis'},{c:'Exploration & Production',id:'ep-lignes-services',t:'Lignes de services puits — wireline, coiled tubing, stimulation',k:'wireline diagraphies logging perforation slickline coiled tubing ct cimentation stimulation acidification fracturation essais de puits well testing workover p&a plug abandon lignes de services puits well services well intervention slickline',url:'/amont/services-ep#services-ep-lignes'},{c:'Exploration & Production',id:'ep-interventions-avancees',t:'Interventions avancées — sand control, well testing, NDT',k:'sand control gravel pack well testing essais ndt ultrasons magnétoscopie radiographie slickline diagnostics fond de puits interventions avancées snubbing well control controle de puits packer packers crepine crepines sable venues de sable gravel-pack consolidation chimique gres non consolides pose installation fourniture screens fishing',url:'/amont/services-ep#interventions-avancees'},{c:'Exploration & Production',id:'ep-operations-production',t:'Opérations de production — intégrité, chimie, eau, arrêts',k:'operations de production integrite des puits well integrity corrosion annulaires chimie de production flow assurance paraffines scale depots emulsions eau de production reinjection traitement des eaux arrets programmes arret maintenance turnaround shutdown permis de travail hse operationnel comptage production operations produced water planned shutdown planned shutdowns O&M operations and maintenance',url:'/amont/services-ep#operations-production'},{c:'Exploration & Production',id:'ep-champ-numerique',t:'Le champ numérique — surveillance 24/7, SCADA, jumeau, reporting',k:'champ numérique digital surveillance 24/7 scada télémétrie jumeau numérique allocation production reporting opérateur conduite déportée jumeaux numériques digital twin digitalisation digitaliser numérisation iot capteurs monitoring maintenance prédictive prédictif automatisation edge ot/it champ connecté allocation de production digital field predictive maintenance iot sensors condition monitoring remote operations',url:'/amont/services-ep#champ-numerique'},{c:'Carnets',id:'j-integrite',t:'Faire durer — l’intégrité, le métier invisible (carnet)',k:'integrite carnet faire durer barrieres annulaires dossier d integrite pigging raclage detection de fuite protection cathodique maintenance predictive arrets champs matures rachat',url:'/journal-integrite-faire-durer'},{c:'Carnets',id:'j-prod-anticipee',t:'La production anticipée\u00A0: convertir le temps en capital',k:'production anticipée epf early production baril capital temps séparateur frac tank article journal',url:'/journal-production-anticipee'},{c:'Exploration & Production',id:'ofs-flotte',t:'Flotte de captage · conteneurs mobiles (services OFS)',k:'flotte captage conteneurs mobiles frac tank citerne aspiratrice ampliroll iso séparateur trois phases roues',url:'/amont/services-ep#ofs-flotte'},{c:'Investisseurs',id:'inv-modele-marges',t:'Business model · un baril, cinq marges',k:'business model modèle économique marges boucle capital baril cinq marges unités métier investisseurs',url:'/investisseurs#modele'},{c:'Transport & Logistique',id:'int-integrite-pipeline',t:'Intégrité & maintenance des lignes — raclage, fuites, cathodique',k:'pipeline integrity integrite pipeline integrite des ouvrages racleurs instrumentes raclage pigging smart pigging ili inspection en ligne detection de fuite detection de fuites fuite fuites onde de depression fibre optique acoustique protection cathodique corrosion pipeline maintenance predictive emprise surveillance corridor exploitation pipeline leak detection cathodic protection inline inspection ili corrosion monitoring pipeline maintenance',url:'/intermediaire/services#inter-services'},{c:'Transport & Logistique',id:'int-mesurage-depot',t:'Mesurage & exploitation dépôt — comptage, dépotage, stocks',k:'mesurage comptage transactionnel metrologie jaugeage depotage chargement camion inventaire gestion de stock stocks vrac livraison vrac hse depot exploitation de depot transparence des volumes auditable mise a disposition dernier km metering custody transfer tank gauging depot operations terminal operations stock management inventory management bulk loading fiscal metering',url:'/intermediaire/services#inter-services'},{c:'Groupe',id:'ref-fournisseurs',t:'Devenir fournisseur — achats & sous-traitance locale',k:'fournisseur fournisseurs devenir fournisseur prestataire prestataires sous-traitance sous-traitant sous-traitants appel d offres appels d offres consultation consultations referencement cahier des charges soumission achat local achats locaux pme vendre a enertchad marche public marches publics exigences fournisseurs proposer ses services become a supplier supplier suppliers subcontracting subcontractor vendor vendor registration procurement tender rfq local content purchasing sell to enertchad',url:'/achats#fournisseurs'},{c:'Références',id:'ref-glossaire',t:'Glossaire pétrolier — les termes expliqués',k:'glossaire lexique définitions termes pétrole dictionnaire amont aval eor bsw epf api brut',url:'/glossaire-petrolier'},{c:'Références',id:'ref-plan-site',t:'Plan du site — toutes les pages',k:'plan du site sitemap navigation index toutes les pages',url:'/plan-du-site'},{c:'Distribution & Commercialisation',id:'ref-boutique',t:'Boutique — préparer une demande de devis',k:'boutique stations carburant lubrifiants gpl le relais acheter produits shop commande commander livraison acheter prix officiel order buy purchase delivery',url:'/boutique'},{c:'Talents & formation',id:'ref-carrieres',t:'Carrières & emploi — rejoindre EnerTchad',k:'carrières carrieres emploi recrutement talents rejoindre postes équipe stage stages alternance candidature cv offres careers jobs job vacancies internship recruitment apply hiring postuler offres d emploi candidater',url:'/carrieres'},{c:'Clients & solutions',id:'solutions',t:'Nos solutions par besoin — produire, acheminer, transformer, distribuer, décider, financer',k:'solution solutions besoin besoins par besoin produire acheminer transformer distribuer decider financer catalogue offre offres services chaine integree amont aval intermediaire raffinage stations produits atlas conseil audits hub transversal',url:'/solutions'},{c:'Clients & solutions',id:'ref-clients',t:'Clients & solutions — B2B, industriels, grands comptes',k:'client clients b2b contrat contrats carburant en gros gasoil en gros livraison sur site prix gasoil approvisionnement flotte flottes industriels devis solutions contrat carburant',url:'/boutique/clients'},{c:'Durabilité',id:'ref-communautes',t:'Communautés & territoires — contenu local',k:'communaute communautes riverains territoires plainte plaintes doleances dialogue emplois locaux grievance mecanisme de recours concertation',url:'/communautes'},{c:'Groupe',id:'ref-projets',t:'Nos projets — feuille de route',k:'projet projets feuille de route roadmap jalons calendrier chantiers etapes phases avancement',url:'/projets'},{c:'Journal',id:'ref-communiques',t:'Communiqués de presse',k:'communique communiques presse media annonce annonces officiel relations presse press release press releases news kit presse logo porte-parole interview contact presse medias médias journaliste',url:'/communiques'},{c:'Groupe',id:'ref-ethique',t:'Éthique & conformité — code de conduite',k:'ethique conformite code de conduite anticorruption anti-corruption fournisseur fournisseurs exigences canal d alerte droits humains compliance ethics code of conduct supplier requirements whistleblowing integrity exigences fournisseurs code de conduite fournisseur',url:'/ethique'},{c:'Exploration & Production',id:'pole-amont',t:'Segment Exploration & Production',k:'amont eor exploration production récupération champs matures blocs upstream exploration production',url:'/amont/'},{c:'Transport & Logistique',id:'pole-intermediaire',t:'Segment Transport & Logistique',k:'intermédiaire transport stockage corridor pipeline dépôts camion camions citerne camion-citerne transport routier doba kribi corridor midstream logistics storage trucking crude export trading',url:'/intermediaire/'},{c:'Distribution & Commercialisation',id:'pole-aval',t:'Distribution & Commercialisation',k:'aval raffinage distribution stations mini-raffineries réseau produits downstream refining distribution refinery',url:'/aval/'},{c:'Durabilité',id:'pole-greentech',t:'Durabilité · énergie des opérations',k:'greentech solaire gaz décarbonation renouvelables esg hybridation sustainability renewable hybrid solar',url:'/transition-energetique/'},{c:'Technologie',id:'pole-enertech',t:'Technologies · IA·OT·IT',k:'enertech scada ia robotique cyber numérique l1-l4',url:'/technologies/'},{c:'Talents & formation',id:'pole-tchaditude',t:'Académie EnerTchad · capital humain & talents',k:'tchaditude académie talents formation capital humain alternance training academy talent development',url:'/academie/'},{c:'Conseil',id:'pole-enerconseils',t:'Ingénierie & Services',k:'enerconseils ingénierie ingenierie engineering conseil études conception faisabilité assistance technique suivi projets données atlas structuration secteur',url:'/ingenierie-services'},{c:'Raffinage & Pétrochimie',id:'pole-petrochimie',t:'Pétrochimie',k:'petrochimie chimie pétrolière intrants locaux eor gaz engrais urée natron gomme arabique dérivés',url:'/petrochimie/'},{c:'Exploration & Production',id:'services-ep',t:'Nos services · parapétrolier, réseau, data',k:'location louer louage matériel équipement mise à disposition parc rental lease hire outils de forage services parapétrolier forage EOR distribution réseau conseil data offre oilfield upstream contractor customs clearance champ pétrolier force d’intervention sismique eau de production traitement des eaux manifold installations surface douane transit water treatment facilities',url:'/amont/services-ep#services-ep'},{c:'Technologie',id:'innovations',t:'Nos innovations',k:'innovations approche mobile station actif-léger signatures',url:'/technologies/innovations#innovations'},{c:'Groupe',id:'poles',t:'Groupe énergétique intégré — quatre segments',k:'pôles activité amont intermédiaire aval services énergies technologies structure chaîne intégrée midstream métiers',url:'/#chaine'},{c:'Investisseurs',id:'investir',t:'Modèle de revenus · cascade',k:'moteur trésorerie cascade financement revenus',url:'/investisseurs#modele'},{c:'Groupe',id:'vision',t:'Vision & Mission',k:'raison d’être vision mission objectif ambition voie',url:'/societe#vision'},{c:'Technologie',id:'technologie',t:'Technologies',k:'né numérique IA intelligence artificielle digital SCADA data',url:'/technologies/socle#technologie'},{c:'Exploration & Production',id:'eor',t:'Récupération assistée (EOR)',k:'EOR récupération assistée baril réservoir OOIP natron polymere polymère injection d eau co2 surfactant asp champs matures enhanced oil recovery polymer flooding water injection tertiary',url:'/amont/eor#eor'},{c:'Transport & Logistique',id:'sites',t:'Infrastructures nationales',k:'pipeline raffinerie terminal oléoduc sites CPF storage depot terminal tank farm',url:'/intermediaire/sites#sites'},{c:'Technologie',id:'robotique',t:'Robotique · drones, racleurs, crawlers',k:'robotique drones racleurs pigs crawlers inspection ILI HSE',url:'/technologies/socle#robotique'},{c:'Raffinage & Pétrochimie',id:'mini-raffinerie',t:'Mini-raffinerie modulaire 2.0',k:'mini raffinerie modulaire amovible redéployable module skid refinery modular refining',url:'/aval/produits#mini-raffinerie'},{c:'Exploration & Production',id:'valorisation',t:'Valorisation des matières premières',k:'autonomie chimique bentonite proppant saumure gomme arabique',url:'/amont/eor#valorisation'},{c:'Technologie',id:'rd',t:'R&D & Conception',k:'bureau d’études innovation recherche conception',url:'/technologies/rd#rd'},{c:'Raffinage & Pétrochimie',id:'produits',t:'Produits & tarifs',k:'carburant gasoil essence GPL bitume prix ARSAT lubrifiants diesel gasoil gazole essence sp95 super kerosene kérosène jet a-1 butane propane fioul fuel fuels gasoline jet a-1 lpg lubricant lubricants prices price jet fuel fuel prices prix gasoil prix du gasoil tarif gasoil',url:'/aval/produits#produits'},{c:'Distribution & Commercialisation',id:'reseau',t:'Réseau de distribution',k:'stations hubs mobile station trésorerie distribution station-service stations-service pompe carburant filling station fuel station service station retail network franchise ouvrir une station devenir partenaire gerant gérant exploitant fada ennedi faya faya-largeau abeche abéché mao bongor moundou sarh doba ndjamena n djamena villes carte du reseau bardai bardaï tibesti',url:'/aval/reseau#reseau'},{c:'Distribution & Commercialisation',id:'modele-distribution',t:'Modèle de distribution',k:'flux import dépôt carte hubs comparatif metrologie auditable controle qualite qualite du carburant calibration ilots jaugeage hse station',url:'/aval/reseau#modele-distribution'},{c:'Conseil',id:'atlas',t:'Secteur pétrolier du Tchad · outil d’information',k:'atlas secteur pétrolier tchad bassins cadastre blocs géologie Doba Bongor réserves grades brut oléoduc',url:'/atlas/'},{c:'Conseil',id:'audits',t:'Audits & évaluation indépendante',k:'audit audits reserves production certification integrite hse due diligence technique opex conformite ohada arsat evaluation independante enerconseils dossier investisseur data room',url:'/enerconseils/audits'},{c:'Technologie',id:'secteur',t:'Nos innovations au service du secteur',k:'secteur état SHT opérateurs baril additionnel pipeline tarif multiplicateur',url:'/technologies/innovations#secteur'},{c:'Durabilité',id:'transition',t:'Durabilité',k:'greentech transition solaire hybride micro-réseaux ESG décarbonation IRVE décarbonation gaz batterie énergies',url:'/transition-energetique/transition#transition'},{c:'Durabilité',id:'impact',t:'ESG · RSE · HSE',k:'ESG RSE HSE conformité environnement sécurité ITIE contenu local gouvernance audit auditable anticorruption anti-corruption transparence sustainability local content governance corporate responsibility',url:'/transition-energetique/impact#impact'},{c:'Durabilité',id:'impact-rural',t:'Impact rural · Agriculture & élevage',k:'rural agriculture élevage agropastoral irrigation GPL engrais',url:'/transition-energetique/impact#impact-rural'},{c:'Talents & formation',id:'talents-tchad',t:'Les bâtisseurs',k:'talents compétences nationales équipe emploi tchadien',url:'/academie/academie#talents-tchad'},{c:'Talents & formation',id:'partenaires',t:'Partenaires & écosystème',k:'partenaires écosystème alliances',url:'/academie/partenariats#partenaires'},{c:'Outils',id:'apps',t:'Outils interactifs',k:'simulateur calculateur STOIIP flotte dashboard modélisation',url:'/technologies/outils#apps'},{c:'Outils',id:'apps',t:'Configurateur Service Intégré',k:'configurateur service intégré IPM contrat domaines périmètre rendez-vous',url:'/configurateur-service-integre'},{c:'Outils',id:'apps',t:'Calculateur du Baril Additionnel',k:'calculateur baril additionnel EOR OOIP part État tarif pipeline',url:'/calculateur-baril-additionnel'},{c:'Investisseurs',id:'investir',t:'Investisseurs & financement',k:'investisseurs thèse mémorandum financement capital opportunité souscrire souscription actionnaire actionnariat dividende parts investment invest shares shareholder subscribe equity funding prospectus pacte d actionnaires levee de fonds levée documentation investisseur data room rendement',url:'/investisseurs'},{c:'Journal',id:'actualites',t:'Actualités & jalons',k:'actualités jalons presse newsroom',url:'/carnets#actualites'},{c:'Références',id:'faq',t:'Questions fréquentes',k:'FAQ questions réponses',url:'/faq'},{c:'Contact',id:'infos',t:'Newsletter',k:'newsletter actualités inscription rester informé',url:'/contact'},{c:'Contact',id:'contact',t:'Contact — travaillons ensemble',k:'contact contrat B2B devis approvisionnement quote quotation rfq get in touch become a client tender procurement supplier partnership',url:'/contact'},{c:'Conseil',id:'atl-investir',t:'Pourquoi investir au Tchad',k:'investir rente blocs libres opportunité oléoduc réserves fenêtre',url:'/atlas/cadre-sectoriel#atl-entrer'},{c:'Conseil',id:'atl-entrer',t:'Comment entrer au Tchad — pack investisseur',k:'entrer bloc appel offres CPP concession data room dossier investisseur',url:'/atlas/cadre-sectoriel#atl-entrer'},{c:'Conseil',id:'atl-assay',t:'Fiche technique du brut (Doba Blend)',k:'assay brut doba API soufre doux TAN acide naphténique métallurgie crude assay doba blend quality specification',url:'/atlas/infrastructures#atl-assay'},{c:'Conseil',id:'atl-reseaux',t:'Réseaux d’appui aux opérations',k:'réseaux oléoduc électricité eau trucking scada infrastructure statut',url:'/atlas/infrastructures#atl-reseaux'},{c:'Conseil',id:'atl-gaz',t:'Gaz & sécurité — H₂S et gaz associé',k:'h2s sulfure hydrogène gaz associé souring seuils niosh osha détection',url:'/atlas/infrastructures#atl-gaz'},{c:'Conseil',id:'atl-climat',t:'Climat & fenêtres opérationnelles',k:'climat saison pluies harmattan chaleur forage logistique fenêtre',url:'/atlas/infrastructures#atl-climat'},{c:'Durabilité',id:'biodiversite',t:'Protection faune & flore sur sites',k:'biodiversité faune flore oryx zakouma habitat éviter réduire restaurer',url:'/transition-energetique/hseq#biodiversite'},{c:'Durabilité',id:'qualite-air',t:'Qualité de l’air sur nos sites',k:'qualité air torchage flaring méthane LDAR poussières émissions SO2 NOx',url:'/transition-energetique/hseq#qualite-air'},{c:'Durabilité',id:'process-safety',t:'Sécurité des procédés',k:'process safety sécurité procédés bowtie barrières HAZOP LOPA MOC ESD SIS tier',url:'/transition-energetique/hseq#process-safety'},{c:'Durabilité',id:'energie-juste-prix',t:'De l’énergie chère au juste prix',k:'précarité énergétique coût industriel prix produits juste prix pouvoir achat',url:'/transition-energetique/impact#energie-juste-prix'}]).concat(window.CMDK_EXTRA||[]);
  // Keep the Tchadium brand distinct from the quotation catalogue.
  idx.unshift({c:EN?"Distribution & Marketing":"Distribution & Commercialisation",id:"tchadium-brand",t:EN?"EnerTchad Stations — future service-station network":"Stations EnerTchad — futur réseau de stations-service",k:EN?"tchadium brand subsidiary service station network pilot fleet partner":"tchadium marque filiale réseau stations-service stations pilotes flotte partenaire",url:EN?"/aval/reseau-en":"/aval/reseau"});
  // One result per destination, with the same segment names as the menu.
  const indexed=new Set();
  for(let i=0;i<idx.length;){
    const it=idx[i];
    if(it.url){
      it.url=it.url.replace(/^\/solutions-en(?=$|#)/,'/nos-activites-en#besoins').replace(/^\/solutions(?=$|#)/,'/nos-activites#besoins').replace(/^\/(amont|aval|intermediaire|petrochimie|enerconseils)\/index(?=$|#)/,'/$1/');
      const route=it.url.replace(/\/$/,'');
      const labels={'/aval':'Distribution & Commercialisation','/pole-aval-en':'Distribution & Marketing','/intermediaire':'Transport & Logistique','/pole-intermediaire-en':'Transport & Logistics','/petrochimie':'Raffinage & Pétrochimie','/pole-enerchimie-en':'Refining & Petrochemicals','/ingenierie-services':'Ingénierie & Services','/engineering-services-en':'Engineering & Services'};
      if(labels[route])it.t=labels[route];
      if(indexed.has(route)){idx.splice(i,1);continue;}indexed.add(route);
    }i++;
  }
  const CPOS={'Groupe':0,'Group':0,'Clients & solutions':1,'Exploration & Production':2,'Exploration & Production':2,'Transport & Logistique':3,'Transport & Logistics':3,'Distribution':4,'Distribution':4,'Pétrochimie':5,'Petrochemicals':5,'Durabilité':6,'Sustainability':6,'Technologie':7,'Technology':7,'Talents & formation':8,'Talent & training':8,'Conseil':9,'Advisory':9,'Investisseurs':10,'Investors':10,'Journal':11,'Carnets':12,'Stories':12,'Outils':13,'Tools':13,'Références':14,'Reference':14,'Contact':15,'Légal':16,'Legal':16};idx.sort(function(a,b){var x=CPOS[a.c],y=CPOS[b.c];if(x===undefined)x=999;if(y===undefined)y=999;return x-y;});
  const modal=document.getElementById('cmdk'),input=document.getElementById('cmdk-input'),res=document.getElementById('cmdk-results');
  if(!modal)return;
  /* et-search-accessibility:start */
  let searchOpener=null,searchInert=[],searchOverflow='',searchRootOverflow='',searchCount=-1,searchTimer;
  input.setAttribute('role','combobox');
  input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-haspopup','listbox');
  input.setAttribute('aria-controls',res.id);
  input.setAttribute('aria-expanded','false');
  const searchStatus=document.createElement('div');
  searchStatus.className='et-nav-live';
  searchStatus.setAttribute('role','status');
  searchStatus.setAttribute('aria-live','polite');
  searchStatus.setAttribute('aria-atomic','true');
  modal.querySelector('.cmdk-panel').appendChild(searchStatus);
  const searchClose=document.createElement('button');
  searchClose.type='button';searchClose.className='et-search-close';
  searchClose.textContent='×';
  searchClose.setAttribute('aria-label',EN?'Close search':'Fermer la recherche');
  searchClose.title=EN?'Close search (Esc)':'Fermer la recherche (Échap)';
  const searchHint=input.parentElement.querySelector('kbd');
  if(searchHint)searchHint.replaceWith(searchClose);else input.parentElement.appendChild(searchClose);
  searchClose.addEventListener('click',()=>close());
  function searchAnnounce(count){
    if(count===searchCount)return;
    searchCount=count;clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{searchStatus.textContent=EN?count+' results':count+' résultats';},180);
  }
  function searchSelection(){
    res.setAttribute('role',current.length?'listbox':'region');
    input.setAttribute('aria-expanded',modal.style.display==='flex'&&current.length?'true':'false');
    const option=res.querySelector('.cmdk-item.on');
    if(current.length&&option&&modal.style.display==='flex')input.setAttribute('aria-activedescendant',option.id);
    else input.removeAttribute('aria-activedescendant');
    searchAnnounce(current.length);
  }
  function searchLock(){
    searchOpener=document.activeElement;searchOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    // Lot 28 (M1) : html porte overflow-x:clip, le verrou doit aussi porter sur la racine.
    if(document.documentElement){searchRootOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';}
    let branch=modal;
    while(branch&&branch!==document.body){
      const parent=branch.parentElement;if(!parent)break;
      Array.from(parent.children).forEach(sibling=>{
        if(sibling!==branch&&!/^(SCRIPT|STYLE|LINK)$/.test(sibling.tagName)){
          searchInert.push([sibling,sibling.inert]);sibling.inert=true;
        }
      });branch=parent;
    }
    input.setAttribute('aria-expanded','true');
  }
  function searchUnlock(){
    searchInert.forEach(([element,wasInert])=>{element.inert=wasInert;});searchInert=[];
    document.body.style.overflow=searchOverflow;
    if(document.documentElement)document.documentElement.style.overflow=searchRootOverflow;
    input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
    clearTimeout(searchTimer);searchStatus.textContent='';searchCount=-1;
    const candidates=[searchOpener,document.getElementById('navSearch'),document.getElementById('navTog')];
    const target=candidates.find(e=>e&&e.isConnected&&e.matches('a[href],button,input,select,textarea,[tabindex]')&&!e.disabled&&e.getClientRects().length&&!e.closest('[inert]'));
    if(target)target.focus({preventScroll:true});
  }
  function searchTrap(event){
    const items=Array.from(modal.querySelectorAll('a[href],button,input,[tabindex]')).filter(e=>
      !e.disabled&&e.tabIndex>=0&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    const first=items[0]||input,last=items[items.length-1]||input;
    if(!modal.contains(document.activeElement)){event.preventDefault();first.focus();}
    else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
  document.addEventListener('focusin',event=>{
    if(modal.style.display==='flex'&&!modal.contains(event.target))input.focus();
  });
  /* et-search-accessibility:end */
  const SVG=p=>'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
  const ICON={'Services & projets':SVG('<path d="M3 7h18M3 12h18M3 17h12"/>'),'Pôles & modèle':SVG('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>'),'Exploration & Production & technique':SVG('<path d="M5 21h14M8 21 12 3l4 18M9 13h6"/>'),'Distribution & distribution':SVG('<path d="M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.4"/>'),'Secteur (Atlas)':SVG('<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15"/>'),'Transition & engagement':SVG('<path d="M12 21C7 17 4 13.5 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 4-3 7.5-8 11.5z"/>'),'Outils interactifs':SVG('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),'Investir':SVG('<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>'),'Contact':SVG('<path d="M4 4h16v16H4zM4 8l8 5 8-5"/>'),'Exploration & Production':SVG('<path d="M5 21h14M8 21 12 3l4 18M9 13h6"/>'),'Transport & Logistics':SVG('<path d="M3 8h11a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h15"/>'),'Distribution':SVG('<path d="M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.4"/>'),'Petrochemicals':SVG('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>'),'Sustainability':SVG('<path d="M12 21C7 17 4 13.5 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 4-3 7.5-8 11.5z"/>'),'Technology':SVG('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),'Talent & training':SVG('<circle cx="12" cy="8" r="3.4"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/>'),'Advisory':SVG('<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15"/>'),'Investors':SVG('<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>'),'Journal':SVG('<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>'),'Stories':SVG('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 8h6M9 12h6"/>'),'Tools':SVG('<path d="M14.7 6.3a4 4 0 0 1 5 5L11 20H4v-7z"/>'),'Reference':SVG('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M9 7h6"/>'),'Group':SVG('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5a3 3 0 0 1 0 6"/>'),'Clients & solutions':SVG('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),'Legal':SVG('<path d="M12 3v18M5 8l7-3 7 3M5 8l-2 6h4zM19 8l-2 6h4z"/>'),'Groupe':SVG('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5a3 3 0 0 1 0 6"/>'),'Exploration & Production':SVG('<path d="M5 21h14M8 21 12 3l4 18M9 13h6"/>'),'Transport & Logistique':SVG('<path d="M3 8h11a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h15"/>'),'Distribution':SVG('<path d="M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.4"/>'),'Pétrochimie':SVG('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>'),'Durabilité':SVG('<path d="M12 21C7 17 4 13.5 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 4-3 7.5-8 11.5z"/>'),'Technologie':SVG('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),'Talents & formation':SVG('<circle cx="12" cy="8" r="3.4"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/>'),'Conseil':SVG('<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15"/>'),'Investisseurs':SVG('<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>'),'Carnets':SVG('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 8h6M9 12h6"/>'),'Outils':SVG('<path d="M14.7 6.3a4 4 0 0 1 5 5L11 20H4v-7z"/>'),'Références':SVG('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M9 7h6"/>'),'Légal':SVG('<path d="M12 3v18M5 8l7-3 7 3M5 8l-2 6h4zM19 8l-2 6h4z"/>'),_:SVG('<circle cx="12" cy="12" r="4"/>')};
  function priorityRoutes(){
    const paths=EN?['/boutique/en/clients','/engineering-services-en','/projets-en','/investisseurs-en','/publications-en','/contact-en']:['/boutique/clients','/ingenierie-services','/projets','/investisseurs','/publications','/contact'];
    const titles=EN?['Customer space','Engineering & Services','Projects & milestones','Investors','Public documents','Contact']:['Espace clients','Ingénierie & Services','Projets & jalons','Investisseurs','Documents publics','Contact'];
    return paths.map((url,i)=>({c:EN?'Quick access':'Accès prioritaires',t:titles[i],k:EN?'Explore this page':'Découvrir cette page',url}));
  }
  let active=0,current=priorityRoutes();
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  let ftxData=null,ftxErr=false,ftxSeq=0;
  function ftxLoad(){if(ftxData)return Promise.resolve(ftxData);if(ftxErr)return Promise.resolve(null);return fetch('/assets/chrome/'+(EN?'ftx_en.json':'ftx_fr.json')).then(r=>r.ok?r.json():Promise.reject()).then(d=>{ftxData=d;return d;}).catch(()=>{ftxErr=true;return null;});}
  function ftxMerge(tk,seq){ftxLoad().then(d=>{if(!d||seq!==ftxSeq)return;const have={};current.forEach(it=>{if(it.url)have[it.url.split('#')[0]]=1;});const sc=[];d.forEach(pg=>{if(have[pg.u])return;const hb=pg.b,ht=norm(pg.t);let n=0,hit=0;tk.forEach(w=>{if(ht.indexOf(w)>=0){n+=3;hit++;}else if(hb.indexOf(w)>=0){n+=1;hit++;}});if(hit===tk.length&&n>0)sc.push([n,pg]);});if(!sc.length)return;sc.sort((x,y)=>y[0]-x[0]);const grp=EN?'Page text':'Texte des pages';sc.slice(0,8).forEach(x=>{current.push({c:grp,t:x[1].t,k:tk.join(' '),url:x[1].u});});if(seq===ftxSeq)render();});}
  
  function render(){
    if(!current.length){searchSelection();res.innerHTML=EN?'<div style="padding:20px;color:#9FB0C9;font-size:.88rem;text-align:center;line-height:1.65">No exact match.<br><span style="opacity:.85">Try a simple word &#8212; <b style="color:#EAF0F8!important">drilling</b>, <b style="color:#EAF0F8!important">EOR</b>, <b style="color:#EAF0F8!important">refining</b>, <b style="color:#EAF0F8!important">station</b>.</span><div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a href="/amont/services-ep-en" style="color:#0B1422;background:#E8C36A;text-decoration:none;border-radius:999px;padding:7px 15px;font-weight:600">Oilfield services &#8594;</a><a href="/boutique/en/clients" style="color:#EAF0F8;text-decoration:none;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 15px">Become a client &#8594;</a></div></div>':'<div style="padding:20px;color:#9FB0C9;font-size:.88rem;text-align:center;line-height:1.65">Aucun résultat exact.<br><span style="opacity:.85">Essayez un mot simple — <b style="color:#EAF0F8!important">forage</b>, <b style="color:#EAF0F8!important">EOR</b>, <b style="color:#EAF0F8!important">raffinage</b>, <b style="color:#EAF0F8!important">station</b>.</span><div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a href="/amont/services-ep" style="color:#0B1422;background:#E8C36A;text-decoration:none;border-radius:999px;padding:7px 15px;font-weight:600">Services parapétroliers →</a><a href="/boutique/clients" style="color:#EAF0F8;text-decoration:none;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 15px">Devenir client →</a></div></div>';return;}
    let html='',lastC=null;
    current.forEach((it,i)=>{
      if(it.c!==lastC){html+='<div class="cmdk-group">'+it.c+'</div>';lastC=it.c;}
      html+=`<a href="${it.url||('#'+it.id)}" role="option" id="cmdk-option-${i}" tabindex="-1" data-i="${i}" class="cmdk-item${i===active?' on':''}" aria-selected="${i===active}"><span class="ci-ic">${ICON[it.c]||ICON._}</span><span class="ci-tx"><span class="ci-t">${it.t}</span><span class="ci-k">${it.k.split(' ').slice(0,6).join(' · ')}</span></span><span class="ci-go" aria-hidden="true">&#8629;</span></a>`;
    });
    res.innerHTML=html;searchSelection();
    const el=res.querySelector('.cmdk-item.on');if(el)el.scrollIntoView({block:'nearest'});
  }
  function open(){if(modal.style.display==='flex'){input.focus();return;}searchLock();modal.style.display='flex';input.value='';current=priorityRoutes();active=0;render();setTimeout(()=>{if(modal.style.display==='flex')input.focus();},30);}
  function close(){modal.style.display='none';ftxSeq++;searchUnlock();}
  function go(){const it=current[active];if(it){close();const el=document.getElementById(it.id);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});history.replaceState(null,'','#'+it.id);return;}if(it.url){location.href=it.url;}}}
  input.addEventListener('input',()=>{const raw=norm(input.value).trim();if(!raw){ftxSeq++;current=priorityRoutes();active=0;render();return;}const ST={de:1,du:1,des:1,la:1,le:1,les:1,en:1,et:1,a:1,au:1,aux:1,un:1,une:1,pour:1,sur:1,ou:1,dans:1,avec:1,par:1,the:1,of:1,and:1,or:1,to:1,in:1,on:1,for:1,with:1};const tk=raw.split(/\s+/).filter(w=>w.length>1&&!ST[w]);if(!tk.length){current=priorityRoutes();active=0;render();return;}const sc=[];idx.forEach(it=>{const ht=norm(it.t),hk=norm(it.k);let n=0,hit=0;tk.forEach(w=>{const p=ht.indexOf(w);if(p>=0){n+=3;hit++;if(p===0||!/[a-z0-9]/.test(ht[p-1]))n+=1;}else if(hk.indexOf(w)>=0){n+=1;hit++;}});if(hit===tk.length&&tk.length>1)n+=2;if(n>0)sc.push([n,it]);});sc.sort((a,b)=>b[0]-a[0]);current=sc.map(x=>x[1]);if(raw==='atlas'){const url=EN?'/atlas-en':'/atlas/';current=current.filter(it=>it.url!==url);current.unshift({c:EN?'Quick access':'Accès prioritaires',t:EN?'Chad’s oil sector atlas':'Atlas du secteur pétrolier tchadien',k:EN?'Explore the atlas':'Découvrir l’atlas',url});}active=0;render();ftxSeq++;if(raw.length>=3)ftxMerge(tk,ftxSeq);});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();modal.style.display==='flex'?close():open();return;}
    if(modal.style.display!=='flex')return;
    if(e.key==='Tab'){searchTrap(e);return;}
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.target!==input)return;
    if(e.key==='ArrowDown'){e.preventDefault();active=Math.min(active+1,current.length-1);render();}
    else if(e.key==='ArrowUp'){e.preventDefault();active=Math.max(active-1,0);render();}
    else if(e.key==='Enter'){e.preventDefault();go();}
  });
  res.addEventListener('click',e=>{const a=e.target.closest('.cmdk-item');if(a){e.preventDefault();active=+a.dataset.i;go();}});
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  window.openCmdk=open;
})();

/* Ch695 -- parite EN du dashboard reseau + flux de distribution (aval/reseau-en) */
/* Dashboard temps reel (EN) : KPI animes + statut stations (donnees illustratives) */
(function(){
  const stations=[
    ['N’Djamena Farcha','Diesel · Petrol · LPG','ok'],
    ['N’Djamena Diguel','Diesel · Petrol · EV charging','ok'],
    ['N’Djamena Dembé','Diesel · Petrol','busy'],
    ['N’Djamena Chagoua','Diesel · Petrol · LPG','ok'],
    ['Moundou','Diesel · Petrol · LPG','ok'],
    ['Moundou Ind. Zone','Diesel · Petrol','ok'],
    ['Sarh','Diesel · Petrol','ok'],
    ['Abéché','Diesel · Petrol · LPG','low'],
    ['Mongo','Diesel · Petrol','ok'],
    ['La Loumia','Diesel · Petrol','ok'],
    ['Dourbali','Diesel · Petrol','busy'],
    ['Massaguet','Diesel · Petrol','maint']
  ];
  const lbl={ok:['Operational','var(--green-l)'],busy:['High traffic','var(--gold-l)'],low:['Low stock','var(--amber-l)'],maint:['Maintenance','var(--muted)']};
  const wrap=document.getElementById('dash-stations');
  if(wrap){
    wrap.innerHTML=stations.map(([n,p,s])=>{
      const t=document.documentElement.lang==='en'?'Target site':'Implantation visée',c='var(--muted)';
      return `<div style="padding:14px 14px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid var(--hair)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
          <strong style="font-size:.84rem;color:#fff">${n}</strong>
          <span style="width:7px;height:7px;border-radius:50%;background:${c};flex-shrink:0"></span>
        </div>
        <div style="font-size:.72rem;color:${c}">${t}</div>
        <div style="font-size:.66rem;color:var(--muted);margin-top:2px">${p}</div>
      </div>`;
    }).join('');
  }
  const tx=document.getElementById('kpi-tx'),vol=document.getElementById('kpi-vol'),wait=document.getElementById('kpi-wait'),pulse=document.getElementById('dash-pulse');
  let active=false;
  function jitter(){
    return;
    if(tx)tx.textContent=330+Math.floor(Math.random()*40);
    if(vol)vol.textContent=(126+Math.random()*6).toFixed(1);
    if(wait)wait.textContent=(2.1+Math.random()*0.6).toFixed(1);
    if(pulse)pulse.textContent='Updated just now';
  }
  const dash=document.getElementById('dashboard');
  if(dash&&'IntersectionObserver'in window){
    let timer=null;
    new IntersectionObserver(es=>es.forEach(e=>{
      active=e.isIntersecting;
      if(active&&!timer){timer=setInterval(jitter,8000);jitter();}
      else if(!active&&timer){clearInterval(timer);timer=null;}
    }),{threshold:.2}).observe(dash);
  }
})();

/* Flux de distribution interactif (EN) : clic etage -> panneau detail */
(function(){
  const data=[
    {c:'var(--gold)',cl:'var(--gold-l)',t:'Supply & depot',
     d:"At launch, supply relies on regional imports of finished products; our modular mini-refineries will take over in time. Fuel is stored in one-hectare hub-depots (N’Djamena, Moundou, Abéché): buy at the right time, smooth out shortages and hold a stable price.",
     tags:['Regional imports at launch','Mini-refineries in time','Hub-depots','30-day autonomy']},
    {c:'var(--blue)',cl:'var(--blue-l)',t:'Hub stations & satellites',
     d:"Each hub-depot supplies a network of satellite stations in its area in bulk. Retail sales (petrol, diesel, LPG, kerosene), services and lubricants, at the same ARSAT-approved price nationwide. A DODO model for capital-light growth.",
     tags:['ARSAT-approved price','DODO model','LPG & services','Single brand']},
    {c:'var(--amber)',cl:'var(--amber-l)',t:'Mobile station',
     d:"Where a fixed station doesn’t exist, or runs dry, the containerised mobile station takes over; mobilisation time to be confirmed. Autonomous site power, IoT remote monitoring, ATEX-certified — it extends the network to mines, worksites, humanitarian camps and rural communities.",
     tags:['Mobilisation time to be confirmed','Autonomous site power','ATEX Zone 1','Anti-shortage']},
    {c:'var(--green)',cl:'var(--green-l)',t:'End customer & B2B',
     d:"The last link: households and professional customers (fleets, mines, construction, NGOs, agribusiness). The relationship is digitalised — the NRJ+ loyalty card, the Mon Espace app, fleet cards, bulk delivery and eBoutique — to build loyalty and simplify purchasing.",
     tags:['NRJ+ card','Mon Espace app','B2B fleet cards','eBoutique']}
  ];
  const btns=[...document.querySelectorAll('.dist-btn')];
  const panel=document.getElementById('dist-detail');
  if(!btns.length||!panel)return;
  const ttl=document.getElementById('dd-title'),txt=document.getElementById('dd-text'),tagWrap=document.getElementById('dd-tags');
  function select(i){
    const d=data[i];
    panel.style.borderLeftColor=d.c;
    ttl.textContent=d.t; txt.textContent=d.d;
    tagWrap.innerHTML=d.tags.map(t=>`<span style="font-family:var(--fm);font-size:.75rem;color:${d.cl};border:1px solid ${d.cl};opacity:.9;padding:4px 10px;border-radius:999px">${t}</span>`).join('');
    btns.forEach((b,j)=>{b.style.transform=j===i?'translateY(-4px)':'none';b.style.boxShadow=j===i?'0 8px 24px rgba(0,0,0,.3)':'none';});
  }
  btns.forEach((b,i)=>{b.addEventListener('click',()=>select(i));});
  select(0);
})();
