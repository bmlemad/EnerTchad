try{
// NAV
const nav=document.getElementById('nav');
const readbar=document.getElementById('readbar');
const dotnavEl=document.getElementById('dotnav');
addEventListener('scroll',()=>{
  nav.classList.toggle('scrolled',scrollY>20);
  const h=document.documentElement.scrollHeight-innerHeight;
  const pct=h>0?(scrollY/h)*100:0;
  readbar.style.width=pct+'%';
  if(dotnavEl)dotnavEl.style.setProperty('--dp',pct+'%');
  if(dotnavEl)dotnavEl.classList.toggle('at-end',pct>90);
},{passive:true});
// Sommaire latéral à points : section active via IntersectionObserver
(function(){
  const dots=document.querySelectorAll('#dotnav a');
  if(!dots.length)return;
  const map={};dots.forEach(d=>map[d.getAttribute('data-dot')]=d);
  const ids=Object.keys(map);
  const order=[...dots];const setActive=id=>{const ai=order.findIndex(d=>d.getAttribute('data-dot')===id);order.forEach((d,i)=>{d.classList.toggle('active',i===ai);d.classList.toggle('done',ai>=0&&i<ai);});};
  const obs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{if(e.isIntersecting)setActive(e.target.id);});
  },{rootMargin:'-45% 0px -45% 0px',threshold:0});
  ids.forEach(id=>{const el=document.getElementById(id);if(el)obs.observe(el);});
})();
const tog=document.getElementById('navTog'),links=document.getElementById('navLinks'),navEl=document.getElementById('nav');
// hauteur réelle de la nav -> --nav-h (positionnement du méga-menu pleine largeur)
// Preloader : masquer après chargement (avec durée minimale pour voir les slogans)
(function(){
  var pl=document.getElementById('preloader');if(!pl)return;
  var start=Date.now(),minShow=1100;
  function hide(){
    var wait=Math.max(0,minShow-(Date.now()-start));
    setTimeout(function(){pl.classList.add('done');setTimeout(function(){pl.remove();},800);},wait);
  }
  if(document.readyState==='complete')hide();
  else window.addEventListener('load',hide);
  // filet de sécurité : masquer au bout de 6 s quoi qu'il arrive
  setTimeout(function(){if(pl&&!pl.classList.contains('done')){pl.classList.add('done');setTimeout(function(){if(pl)pl.remove();},800);}},6000);
})();
/* Ne pose la variable que si elle change : la feuille annonce deja la hauteur de barre, et une variable posee sur la racine fait recalculer les styles de toute la page. */
function setNavH(height){var re=document.documentElement,v=(typeof height==='number'?Math.round(height):navEl.offsetHeight)+'px',now=re.style.getPropertyValue('--nav-h')||getComputedStyle(re).getPropertyValue('--nav-h').trim();if(now!==v)re.style.setProperty('--nav-h',v);}
/* Expérience QA accueil FR/EN : mesurer la boîte après la mise en page via ResizeObserver,
   au lieu de forcer la lecture offsetHeight pendant l'initialisation et trois fois après load.
   Conserver le comportement historique ailleurs ou lorsque ResizeObserver manque. */
(function(){
  var home=document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname);
  if(home&&navEl&&window.ResizeObserver){
    try{
      var observer=new ResizeObserver(function(entries){
        var box=entries[0].borderBoxSize;
        var size=box&&(box[0]||box),height=size&&size.blockSize;
        if(typeof height!=='number')height=navEl.offsetHeight;
        if(height>0)setNavH(height);
      });
      observer.observe(navEl,{box:'border-box'});
      return;
    }catch(e){}
  }
  setNavH();window.addEventListener('resize',setNavH);window.addEventListener('load',function(){setNavH();setTimeout(setNavH,400);setTimeout(setNavH,3200);});
})();
/* Lot 28 (M1) : verrou de defilement partage (menu mobile, recherche). html porte overflow-x:clip, donc
   body{overflow:hidden} n'est pas propage au viewport : on fige la racine et on fixe body a sa position
   (iOS/Android), puis on restaure exactement la position a la liberation. */
var etScrollLock=window.etScrollLock||(window.etScrollLock=(function(){var owners={},n=0,y=0,keep=null;
  return function(owner,on){var d=document.documentElement,b=document.body;if(!d||!b)return;
    if(on){if(owners[owner])return;owners[owner]=1;if(n++)return;y=window.pageYOffset||d.scrollTop||0;
      keep=[d.style.overflow,d.style.overscrollBehavior,b.style.position,b.style.top,b.style.left,b.style.right,b.style.width,b.style.overscrollBehavior];
      d.style.overflow='hidden';d.style.overscrollBehavior='none';b.style.overscrollBehavior='none';
      b.style.position='fixed';b.style.top=(-y)+'px';b.style.left='0';b.style.right='0';b.style.width='100%';}
    else{if(!owners[owner])return;delete owners[owner];if(--n)return;
      d.style.overflow=keep[0];d.style.overscrollBehavior=keep[1];b.style.position=keep[2];b.style.top=keep[3];b.style.left=keep[4];b.style.right=keep[5];b.style.width=keep[6];b.style.overscrollBehavior=keep[7];
      var sb=d.style.scrollBehavior;d.style.scrollBehavior='auto';window.scrollTo(0,y);d.style.scrollBehavior=sb;}};})());
function setMenu(open){
  links.classList.toggle('open',open);
  tog.setAttribute('aria-expanded',open?'true':'false');
  // verrou de défilement quand le menu mobile est ouvert (racine + body fixe, position restauree)
  etScrollLock('menu',!!open&&window.matchMedia('(max-width:1240px)').matches);
  if(window.matchMedia('(max-width:1240px)').matches)document.body.style.overflowX='hidden';
  // à la fermeture, replier les rubriques ouvertes (même comportement que u2_e8be195d19be.js)
  if(!open){links.querySelectorAll('.nav-item.open').forEach(it=>{it.classList.remove('open');const t=it.querySelector('.nav-trigger');if(t)t.setAttribute('aria-expanded','false');});}
}
tog.setAttribute('aria-expanded','false');
tog.setAttribute('aria-controls','navLinks');
tog.addEventListener('click',()=>setMenu(!links.classList.contains('open')));
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
/* accordéon méga-menu mobile (chrome commun) — nav_a.js ne gère l'ouverture au clic que sur desktop (>=1241px) ; ici le tactile <1241px */
(function(){
  var mqM=window.matchMedia('(max-width:1240px)');
  links.querySelectorAll('.nav-item>.nav-trigger').forEach(function(btn){
    var item=btn.closest('.nav-item');if(!item)return;
    btn.addEventListener('click',function(ev){
      if(!mqM.matches)return; /* desktop : géré par nav_a.js */
      ev.preventDefault();
      var was=item.classList.contains('open');
      links.querySelectorAll('.nav-item.open').forEach(function(i){if(i!==item){i.classList.remove('open');var b=i.querySelector('.nav-trigger');if(b)b.setAttribute('aria-expanded','false');}});
      item.classList.toggle('open',!was);
      btn.setAttribute('aria-expanded',String(!was));
    });
  });
})();
// fermeture à la touche Échap
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){setMenu(false);tog.focus({preventScroll:true});}});
// fermeture au clic hors du menu
document.addEventListener('click',e=>{
  if(links.classList.contains('open')&&!navEl.contains(e.target))setMenu(false);
});
// réinitialise le verrou si on repasse en desktop
addEventListener('resize',()=>{if(!window.matchMedia('(max-width:1240px)').matches){document.body.style.overflow='';etScrollLock('menu',false);}});

// reveal + count
function countUp(el){const to=+el.dataset.to,t0=performance.now(),d=1200;
  (function tick(n){const p=Math.min((n-t0)/d,1),e=1-Math.pow(1-p,3);
    el.textContent=Math.round(to*e).toLocaleString((document.documentElement.lang==='en'?'en-US':'fr-FR'));if(p<1)requestAnimationFrame(tick);})(t0);}
const io=new IntersectionObserver((es)=>{es.forEach(en=>{if(en.isIntersecting){
  en.target.classList.add('in');en.target.querySelectorAll?.('.ct').forEach(countUp);io.unobserve(en.target);}});},{threshold:0.01,rootMargin:'0px 0px 38% 0px'});
(function(){
  // auto-stagger : les .reveal* frères dans une même grille reçoivent un délai progressif
  var GRID=/grid-template-columns|svc-grid|mu-grid|res|hse-grid/;
  /* Revu 08/10/2026 : l ecriture de data-d entre deux getComputedStyle forcait un
     recalcul de style a chaque element (jusqu a 350 ms, mobile ralenti 4x). Lectures
     d abord (style du parent mis en cache), ecritures ensuite ; resultat identique. */
  var W=[],seen=new Map();
  document.querySelectorAll('.reveal,.reveal-up,.reveal-blur').forEach(function(el){
    if(el.dataset.d!=null)return;
    var p=el.parentElement;if(!p)return;
    var disp=seen.get(p);if(disp===undefined){disp=getComputedStyle(p).display;seen.set(p,disp);}
    if(disp.indexOf('grid')<0 && disp.indexOf('flex')<0)return;
    var sibs=Array.prototype.filter.call(p.children,function(c){return c.classList&&(c.classList.contains('reveal')||c.classList.contains('reveal-up')||c.classList.contains('reveal-blur'));});
    if(sibs.length<2||sibs.length>8)return;
    W.push([el,Math.min(sibs.indexOf(el),5)]);
  });
  W.forEach(function(x){x[0].dataset.d=x[1];});
})();
document.querySelectorAll('.reveal,.reveal-up,.reveal-blur').forEach(el=>{const d=+(el.dataset.d||0);el.style.transitionDelay=(d*85)+'ms';io.observe(el);});
/* filet de sécurité : révèle tout .reveal amené dans le viewport (couvre IO manqué, content-visibility, file://) */
(function(){var sel='.reveal:not(.in),.reveal-up:not(.in),.reveal-blur:not(.in)';var tk;
 function flush(){var vh=innerHeight||800;var any=document.querySelectorAll(sel),ready=[];for(var i=0;i<any.length;i++){if(any[i].getBoundingClientRect().top<vh*0.96)ready.push(any[i]);}ready.forEach(function(el){if(el.classList.contains('in'))return;io.unobserve(el);el.classList.add('in');el.querySelectorAll('.ct').forEach(function(c){try{countUp(c);}catch(e){}});});}
 addEventListener('scroll',function(){if(!tk){tk=requestAnimationFrame(function(){flush();tk=null;});}},{passive:true});
 /* Ch692 -- flush() lit getBoundingClientRect() de chaque .reveal non revele en boucle
    (mise en page forcee), cout mesure jusqu'a ~1,3s de temps de blocage principal sur
    les gabarits a plusieurs dizaines de sections (ex. pages-pole). L'appel synchrone et
    immediat ci-dessous forcait ce cout pendant le rendu critique, alors que le filet de
    securite (couvrir ce que l'IntersectionObserver principal, plus haut, pourrait rater)
    n'a pas besoin de s'executer avant la premiere peinture. Reporte au temps d'inactivite
    du thread principal ; load et initialisation coalesces, lectures groupees avant les
    ecritures ; scroll/resize restent immediats. */
 var pending=false;function schedule(){if(pending)return;pending=true;var run=function(){pending=false;flush();};if('requestIdleCallback' in window){requestIdleCallback(run,{timeout:1200});}else{setTimeout(run,400);}}
 addEventListener('load',schedule,{once:true});addEventListener('resize',flush,{passive:true});schedule();})();

// ── Motion premium (respecte prefers-reduced-motion) ──
const reduceMotion=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!reduceMotion && matchMedia('(hover: hover)').matches){
  // 1) Lueur qui suit la souris sur les cartes (divc + spotlight global)
  // Applique le spotlight aux grandes cartes du site pour un effet premium cohérent
  document.querySelectorAll('.htech-grid>div,.cp-card,.buy-grid>div,.univ-grid>div,.maint-grid>div,.taskforce-grid>div,.fin-grid>div,.appfeat-grid>div,.hstat').forEach(c=>c.classList.add('glow-card'));
  document.querySelectorAll('.divc,.glow-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');
      card.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');
    });
  });
  // 2) Parallaxe léger sur les éléments .hero-parallax
  const px=document.querySelectorAll('.hero-parallax');
  if(px.length){
    let ticking=false;
    addEventListener('scroll',()=>{
      if(ticking)return;ticking=true;
      requestAnimationFrame(()=>{
        const y=scrollY;
        px.forEach(el=>{const s=+(el.dataset.speed||0.15);el.style.transform='translateY('+(y*s)+'px)';});
        ticking=false;
      });
    },{passive:true});
  }
}

// 3) Scroll-spy : surligne le lien de nav de la section visible
const navLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')];
const secMap=navLinks.map(a=>({a,sec:document.querySelector(a.getAttribute('href'))})).filter(o=>o.sec);
if(secMap.length){
  const spy=new IntersectionObserver((es)=>{es.forEach(en=>{
    if(en.isIntersecting){
      const id='#'+en.target.id;
      navLinks.forEach(a=>{
        const on=a.getAttribute('href')===id;
        a.classList.toggle('active',on);
        if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
      });
    }
  });},{rootMargin:'-45% 0px -50% 0px'});
  secMap.forEach(o=>spy.observe(o.sec));
}

// APP tabs
document.querySelectorAll('.app-tab').forEach(t=>t.addEventListener('click',()=>{
  const id=t.dataset.app;
  document.querySelectorAll('.app-tab').forEach(x=>x.classList.toggle('on',x===t));
  document.querySelectorAll('.app-panel').forEach(p=>p.classList.toggle('on',p.dataset.app===id));
  if(id==='chain')drawChain();
}));

// APP 1 : CHAIN throughput
const CHAIN=[
  {n:'E&P · production',v:144,max:250,c:'#2E86DE',u:'kb/j'},
  {n:'Transport · pipeline',v:144,max:250,c:'#0EA5E9',u:'kb/j'},
  {n:'Raffinage · Djermaya',v:20,max:40,c:'#B45309',u:'kb/j'},
  {n:'Distribution · stations',v:12,max:20,c:'#F59E0B',u:'stations'},
];
function drawChain(){
  const bars=document.getElementById('thrBars');
  if(!document.getElementById('thrBars'))return;
  bars.innerHTML=CHAIN.map(c=>`<div class="thr-row"><div class="thr-top"><span class="tn">${c.n}</span><span class="tv">${c.v.toLocaleString((document.documentElement.lang==='en'?'en-US':'fr-FR'))} ${document.documentElement.lang==='en'?String(c.u).replace(/b\/j\b/,'b/d'):c.u} <span style="color:var(--muted)">/ ${c.max}</span></span></div><div class="bar"><i style="background:${c.c}"></i></div></div>`).join('');
  setTimeout(()=>bars.querySelectorAll('.bar i').forEach((b,i)=>b.style.width=(CHAIN[i].v/CHAIN[i].max*100)+'%'),100);
  // gauge = current avg utilization vs 2030 targets
  const util=Math.round(CHAIN.reduce((s,c)=>s+c.v/c.max,0)/CHAIN.length*100);
  const C=2*Math.PI*48, arc=document.getElementById('gaugeArc');
  setTimeout(()=>arc.setAttribute('stroke-dasharray',`${C*util/100} ${C}`),150);
  const uv=document.getElementById('utilVal'); let v0=0;
  const iv=setInterval(()=>{v0++;uv.textContent=v0+'%';if(v0>=util)clearInterval(iv);},22);
}
const chainIO=new IntersectionObserver((es)=>{es.forEach(e=>{if(e.isIntersecting){drawChain();chainIO.disconnect();}})},{threshold:.25});
chainIO.observe(document.querySelector('.apps'));
addEventListener('load',()=>setTimeout(drawChain,500));

// APP 2 : REFINING calculator
const PROFILES={
  essence:{'Essence':38,'Gasoil/Diesel':30,'Kérosène/Jet':10,'GPL':6,'Fioul lourd':10,'Bitume/autres':6},
  equilibre:{'Essence':28,'Gasoil/Diesel':40,'Kérosène/Jet':12,'GPL':6,'Fioul lourd':8,'Bitume/autres':6},
  diesel:{'Essence':20,'Gasoil/Diesel':50,'Kérosène/Jet':12,'GPL':5,'Fioul lourd':7,'Bitume/autres':6},
};
const PCOL={'Essence':'#2E86DE','Gasoil/Diesel':'#0EA5E9','Kérosène/Jet':'#38BDF8','GPL':'#5AA7F0','Fioul lourd':'#B45309','Bitume/autres':'#7C3A06'};
let refProfile='essence';
const crude=document.getElementById('crude');
function calcRef(){
  document.getElementById('crudeVal').textContent=(+crude.value).toLocaleString((document.documentElement.lang==='en'?'en-US':'fr-FR'));
  const prof=PROFILES[refProfile], total=+crude.value;
  document.getElementById('refOut').innerHTML=Object.entries(prof).map(([k,pct])=>{
    const v=Math.round(total*pct/100);
    return `<div class="ref-prod"><span class="rp-n">${k}</span><span class="rp-bar"><i style="background:${PCOL[k]};width:${pct*2.2}%"></i></span><span class="rp-v">${v.toLocaleString((document.documentElement.lang==='en'?'en-US':'fr-FR'))} ${document.documentElement.lang==='en'?'b/d':'b/j'}</span></div>`;
  }).join('');
}
/* Ch692 -- crude n'existe que sur technologies/outils : sans ce garde, l'appel
   ci-dessous levait une exception sur toutes les autres pages chargeant ce
   fichier partage (~70), interrompant tout le reste du script via le
   try/catch englobant -- dont, sur aval/reseau, le tableau de bord temps
   reel et le panneau de flux de distribution, plus bas dans ce meme fichier,
   qui n'avaient donc jamais pu s'initialiser malgre leur propre garde correct. */
if(crude){
  crude.addEventListener('input',calcRef);
  document.querySelectorAll('#refProfile button').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('#refProfile button').forEach(x=>{x.classList.toggle('on',x===b);x.style.background=x===b?'var(--blue)':'none';x.style.color=x===b?'#fff':'var(--muted)';x.style.fontWeight=x===b?'600':'400';});
    refProfile=b.dataset.p; calcRef();
  }));
  // init seg styling
  document.querySelector('#refProfile button.on').style.background='var(--blue)';
  document.querySelector('#refProfile button.on').style.color='#fff';
  calcRef();
}

// APP 3 : BASINS
const BASINS={
  doba:{k:'En production',t:'Bassin de Doba',d:"Le bassin historique en production\u00A0: cœur de l’activité E&P, brut tchadien (~21° API) exporté via le corridor d’export national. EOR chimique ASP (Natron Na₂CO₃, biopolymère, tensioactif local).",s:[['144 kb/j','capacité'],['735','puits'],['+8-17\u00A0%','OOIP / EOR']]},
  bongor:{k:'En production',t:'Bassin de Bongor',d:"Second bassin productif, brut plutôt léger (jusqu’à 31° API). Champs Ronier, Mimosa et Baobab\u00A0; pipeline Ronier-Djermaya alimentant la raffinerie nationale.",s:[['~31°','API léger'],['Ronier·Mimosa','champs'],['300 km','pipeline Djermaya']]},
  lactchad:{k:'Exploration',t:'Zone du Lac Tchad · gaz',d:"Zone gazière (champ de Sédigui) dans la région du Lac Tchad, à fort potentiel gas-to-power, hors des cinq bassins pétroliers.",s:[['exploration','phase'],['frontière','type'],['Nord-Ouest','zone']]},
  doseo:{k:'Exploration',t:'Bassin de Doséo',d:"Bassin d’exploration de l’Est tchadien, parmi les cinq bassins sédimentaires inventoriés au cadastre pétrolier national.",s:[['exploration','phase'],['Est','localisation'],['cadastre','57 blocs']]},
  madiago:{k:'Exploration',t:'Bassin de Salamat',d:"Bassin frontière du Sud-Est tchadien, en phase d’évaluation, ouvert au cadastre pétrolier national.",s:[['évaluation','phase'],['frontière','type'],['cadastre','57 blocs']]},
  sedigui:{k:'Champ gazier',t:'Champ gazier de Sédigui',d:"Ressource gazière stratégique de la région du Lac, destinée à alimenter notre activité électricité (gas-to-power).",s:[['gaz','ressource'],['→ power','débouché'],['Lac','région']]},
};
const BASINS_EN={
  doba:{k:'In production',t:'Doba basin',d:"The historic producing basin: the heart of E&P activity, Chadian crude (~21° API) exported through the national export corridor. Chemical ASP EOR (natron Na₂CO₃, biopolymer, local surfactant).",s:[['144 kb/d','capacity'],['735','wells'],['+8-17%','OOIP / EOR']]},
  bongor:{k:'In production',t:'Bongor basin',d:"Second producing basin, rather light crude (up to 31° API). Ronier, Mimosa and Baobab fields; the Ronier–Djermaya pipeline feeds the national refinery.",s:[['~31°','light API'],['Ronier·Mimosa','fields'],['300 km','Djermaya pipeline']]},
  lactchad:{k:'Exploration',t:'Lake Chad area · gas',d:"Gas area (Sédigui field) in the Lake Chad region, with strong gas-to-power potential, outside the five oil basins.",s:[['exploration','phase'],['frontier','type'],['North-west','area']]},
  doseo:{k:'Exploration',t:'Doséo basin',d:"Exploration basin of eastern Chad, among the five sedimentary basins listed in the national petroleum registry.",s:[['exploration','phase'],['East','location'],['registry','57 blocks']]},
  madiago:{k:'Exploration',t:'Salamat basin',d:"Frontier basin of south-eastern Chad, under evaluation, open in the national petroleum registry.",s:[['evaluation','phase'],['frontier','type'],['registry','57 blocks']]},
  sedigui:{k:'Gas field',t:'Sédigui gas field',d:"Strategic gas resource of the Lake region, intended to feed our power business (gas-to-power).",s:[['gas','resource'],['→ power','outlet'],['Lake','region']]},
};
const BASINS_L=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0?BASINS_EN:BASINS;
function showBasin(b){
  const d=BASINS_L[b];const bKEl=document.getElementById('bK');
  /* Ch692 -- meme famille de garde que crude plus haut : bK n'existe que sur
     technologies/outils, ce garde evite de propager le meme type de blocage. */
  if(!d||!bKEl)return;
  bKEl.textContent=d.k;
  document.getElementById('bT').textContent=d.t;
  document.getElementById('bD').textContent=d.d;
  document.getElementById('bS').innerHTML=d.s.map(x=>`<div class="ms"><div class="v">${x[0]}</div><div class="k">${x[1]}</div></div>`).join('');
  document.querySelectorAll('.bzone').forEach(c=>{const on=c.dataset.b===b;c.setAttribute('stroke',on?'#fff':'none');c.setAttribute('stroke-width',on?'2':'0');});
}
document.querySelectorAll('.bzone').forEach(c=>{
  c.setAttribute('tabindex','0');c.setAttribute('role','button');c.setAttribute('aria-label',(BASINS_L[c.dataset.b]||{}).t||c.dataset.b);
  c.addEventListener('click',()=>showBasin(c.dataset.b));
  c.addEventListener('mouseenter',()=>showBasin(c.dataset.b));
  c.addEventListener('focus',()=>showBasin(c.dataset.b));
  c.addEventListener('keydown',(e)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showBasin(c.dataset.b);}});
});
showBasin('doba');

// APP 4 : B2B FORM
/* Ch692 -- meme famille de garde : cSubmit n'existe que sur technologies/outils. */
const cSubmitBtn=document.getElementById('cSubmit');
if(cSubmitBtn)cSubmitBtn.addEventListener('click',()=>{
  const type=document.getElementById('cType').value;
  const name=document.getElementById('cName').value.trim();
  const sector=document.getElementById('cSector').value;
  const product=document.getElementById('cProduct').value;
  const vol=document.getElementById('cVol').value;
  const phone=document.getElementById('cPhone').value.trim();
  const mail=document.getElementById('cMail').value.trim();
  const precis=(document.getElementById('cMsg')||{}).value||'';
  const msg=document.getElementById('formMsg');
  if(!name||(!phone&&!mail)){
    msg.className='form-msg show';msg.style.background='rgba(217,168,79,.12)';msg.style.borderColor='rgba(217,168,79,.3)';msg.style.color='#E8C36A';
    msg.textContent='Merci d’indiquer la raison sociale et au moins un moyen de contact (téléphone ou email).';return;
  }
  // Routage : demandes techniques E&P -> amont@, achats/produits -> distribution@
  const toEP=/parapétrolier|EOR|Force d’intervention|exploitation/i.test(type);
  const dest=toEP?'amont@enertchad.com':'distribution@enertchad.com';
  // Composition d'un email structuré pré-rempli
  const subject=`Demande ${name} — ${type}`;
  const body=
`Demande — EnerTchad
─────────────────────────────────────────
Type de demande\u00A0: ${type}
Raison sociale\u00A0: ${name}
Secteur\u00A0: ${sector}
Produit / objet\u00A0: ${product}
Volume mensuel\u00A0: ${vol}
Téléphone\u00A0: ${phone||'—'}
Email\u00A0: ${mail||'—'}

Précisions\u00A0:
${precis||'—'}
─────────────────────────────────────────
Envoyé depuis enertchad.com / EnerTchad`;
  const href=`mailto:${dest}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href=href;
  msg.className='form-msg show';msg.style.background='';msg.style.borderColor='';msg.style.color='';
  /* Ch691 -- name vient du champ libre "Raison sociale" : ne jamais l'inserer tel quel
     dans innerHTML (auto-XSS via <img onerror> etc.). On l'echappe via textContent
     avant de composer le message ; dest reste un litteral fixe du script, jamais
     saisi par l'utilisateur, donc sans risque a garder en HTML brut. */
  const nameHtml=(function(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML;})(name);
  msg.innerHTML=`Merci ${nameHtml} — votre logiciel de messagerie s’ouvre avec la demande pré-remplie. Validez l’envoi à <strong>${dest}</strong>. Réponse sous trois jours ouvrés. Si rien ne s’ouvre, écrivez directement à ${dest}.`;
  msg.scrollIntoView({behavior:'smooth',block:'center'});
});

/* Formulaire de contact */
(function(){
  var f=document.getElementById('ctForm');if(!f)return;
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var name=(document.getElementById('ctName').value||'').trim();
    var org=(document.getElementById('ctOrg').value||'').trim();
    var mail=(document.getElementById('ctMail').value||'').trim();
    var type=document.getElementById('ctType').value;
    var bodyt=(document.getElementById('ctMsg').value||'').trim();
    var msg=document.getElementById('ctFormMsg');
    var okMail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
    if(!name||!okMail||!bodyt){
      msg.className='form-msg show';msg.style.background='rgba(217,168,79,.12)';msg.style.borderColor='rgba(217,168,79,.3)';msg.style.color='#E8C36A';
      msg.textContent='Merci de renseigner votre nom, un email valide et un message.';return;
    }
    var subject='['+type+'] '+name+(org?' / '+org:'');
    var body='Type\u00A0: '+type+'\nNom\u00A0: '+name+'\nOrganisation\u00A0: '+(org||'-')+'\nEmail\u00A0: '+mail+'\n\n'+bodyt+'\n\nEnvoye depuis enertchad.com';
    msg.removeAttribute('style');msg.className='form-msg show';
    msg.textContent='Merci '+name+', votre messagerie va s’ouvrir vers contact@enertchad.com pour finaliser l’envoi.';
    window.location.href='mailto:contact@enertchad.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
})();
/* Inscription « Restez informé » */
(function(){
  var btn=document.getElementById('nlSubmit');if(!btn)return;
  btn.addEventListener('click',function(){
    var inp=document.getElementById('nlMail'),msg=document.getElementById('nlMsg');
    var mail=(inp.value||'').trim();
    var ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
    if(!ok){
      msg.className='form-msg show';msg.style.background='rgba(217,168,79,.12)';msg.style.borderColor='rgba(217,168,79,.3)';msg.style.color='#E8C36A';
      msg.textContent='Merci d’indiquer une adresse email valide.';return;
    }
    var subject='Inscription actualités — EnerTchad';
    var body='Merci de m’inscrire à vos actualités et jalons.\n\nEmail\u00A0: '+mail+'\n\nEnvoyé depuis enertchad.com / EnerTchad';
    window.location.href='mailto:contact@enertchad.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    msg.className='form-msg show';msg.style.background='';msg.style.borderColor='';msg.style.color='';
    msg.innerHTML='Merci — votre logiciel de messagerie s’ouvre pour confirmer votre inscription à <strong>contact@enertchad.com</strong>. Si rien ne s’ouvre, écrivez-nous directement.';
    inp.value='';
  });
})();

/* Dashboard temps réel : KPI animés + statut stations (données illustratives) */
(function(){
  const stations=[
    ['N’Djamena Farcha','Diesel · Super · GPL','ok'],
    ['N’Djamena Diguel','Diesel · Super · IRVE','ok'],
    ['N’Djamena Dembé','Diesel · Super','busy'],
    ['N’Djamena Chagoua','Diesel · Super · GPL','ok'],
    ['Moundou','Diesel · Super · GPL','ok'],
    ['Moundou Zone Ind.','Diesel · Super','ok'],
    ['Sarh','Diesel · Super','ok'],
    ['Abéché','Diesel · Super · GPL','low'],
    ['Mongo','Diesel · Super','ok'],
    ['La Loumia','Diesel · Super','ok'],
    ['Dourbali','Diesel · Super','busy'],
    ['Massaguet','Diesel · Super','maint']
  ];
  const lbl={ok:['Opérationnel','var(--green-l)'],busy:['Forte affluence','var(--gold-l)'],low:['Stock faible','var(--amber-l)'],maint:['Maintenance','var(--muted)']};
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
  // animation légère des KPI
  const tx=document.getElementById('kpi-tx'),vol=document.getElementById('kpi-vol'),wait=document.getElementById('kpi-wait'),pulse=document.getElementById('dash-pulse');
  let active=false;
  function jitter(){
    return;
    if(tx)tx.textContent=330+Math.floor(Math.random()*40);
    if(vol)vol.textContent=(126+Math.random()*6).toFixed(1);
    if(wait)wait.textContent=(2.1+Math.random()*0.6).toFixed(1);
    if(pulse)pulse.textContent='Mis à jour à l’instant';
  }
  // ne tourner que quand le dashboard est visible (économie ressources mobile)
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

/* Simulateur Carte Flotte */
(function(){
  const veh=document.getElementById('ff-veh'),km=document.getElementById('ff-km'),cons=document.getElementById('ff-cons'),fuel=document.getElementById('ff-fuel'),tier=document.getElementById('ff-tier');
  if(!veh)return;
  const fmt=n=>Math.round(n).toLocaleString((document.documentElement.lang==='en'?'en-US':'fr-FR')).replace(/\u202f/g,' ');
  function calc(){
    const nv=+veh.value, nkm=+km.value, nc=+cons.value, price=+fuel.value, rate=+tier.value;
    document.getElementById('ff-veh-val').textContent=nv;
    document.getElementById('ff-km-val').textContent=fmt(nkm);
    document.getElementById('ff-cons-val').textContent=nc;
    const volume=nv*nkm*nc/100;            // litres/mois
    const cost=volume*price;                // FCFA/mois
    const saveYear=(rate>=1?volume*rate:cost*rate)*12; // économies NRJ+ annuelles (rate : crédit en FCFA/L, points)
    document.getElementById('ff-vol').textContent=fmt(volume);
    document.getElementById('ff-cost').textContent=fmt(cost);
    document.getElementById('ff-save').textContent=fmt(saveYear);
  }
  [veh,km,cons,fuel,tier].forEach(el=>el.addEventListener('input',calc));
  calc();
})();

/* Flux de distribution interactif : clic étage -> panneau détail */
(function(){
  const data=[
    {c:'var(--gold)',cl:'var(--gold-l)',t:'Approvisionnement & dépôt',
     d:"Au lancement, l’approvisionnement repose sur l’import régional de produits finis\u00A0; nos mini-raffineries modulaires prendront le relais à terme. Le carburant est stocké dans des hubs-dépôts d’un hectare (N’Djamena, Moundou, Abéché)\u00A0: acheter au bon moment, lisser les ruptures, tenir un prix stable.",
     tags:['Import régional au lancement','Mini-raffineries à terme','Hubs-dépôts','Autonomie 30 j']},
    {c:'var(--blue)',cl:'var(--blue-l)',t:'Stations-hubs & satellites',
     d:"Chaque hub-dépôt approvisionne en gros un réseau de stations satellites de sa zone. Vente au détail (essence, gasoil, GPL, lampant), services et lubrifiants, au prix homologué ARSAT, selon le barème officiel. Modèle DODO pour une croissance capital-légère.",
     tags:['Prix ARSAT','Modèle DODO','GPL & services','Marque unique']},
    {c:'var(--amber)',cl:'var(--amber-l)',t:'Station mobile',
     d:"Là où une station fixe n’existe pas ou tombe en rupture, la station mobile conteneurisée prend le relais ; délai de mobilisation à confirmer. Énergie de site autonome, télésurveillance IoT, certifiée ATEX — elle prolonge le réseau vers mines, chantiers, camps humanitaires et communautés rurales.",
     tags:['Délai de mobilisation à confirmer','Énergie de site autonome','ATEX Zone 1','Anti-pénurie']},
    {c:'var(--green)',cl:'var(--green-l)',t:'Client final & B2B',
     d:"Le dernier maillon\u00A0: particuliers et clients professionnels (flottes, mines, BTP, ONG, agro-industrie). La relation est digitalisée — carte de fidélité NRJ+, application Mon Espace, cartes flotte, livraison en vrac et eBoutique — pour fidéliser et simplifier l’achat.",
     tags:['Carte NRJ+','App Mon Espace','Cartes flotte B2B','eBoutique']}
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

}catch(_e){/* section absente sur cette page */}