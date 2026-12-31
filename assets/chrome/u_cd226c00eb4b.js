
/* Mode lecture claire des carnets : bouton dans la barre du haut, persistant. */
try{(function(){var KEY='et-jlight';
function apply(on){document.documentElement.classList.toggle('et-jlight',on)}
try{if(document.querySelector('.jback,.jbody')){var _v=localStorage.getItem('et-jlight')||localStorage.getItem('et-plight');if(_v==='1'||(_v===null&&matchMedia('(prefers-color-scheme: light)').matches))apply(true)}}catch(e){}
function init(){var bar=document.querySelector('.jtop');var lp=document.getElementById('lum-panel');if((!bar||!document.querySelector('.jback'))&&!(lp&&document.querySelector('.jbody')))return;if(document.getElementById('jlightBtn'))return;
var b=document.createElement('button');b.id='jlightBtn';b.type='button';b.title='Basculer lecture claire / sombre';b.setAttribute('aria-label','Basculer lecture claire ou sombre');
b.setAttribute('aria-pressed',document.documentElement.classList.contains('et-jlight')?'true':'false');b.textContent='☀';
b.addEventListener('click',function(){var on=!document.documentElement.classList.contains('et-jlight');apply(on);b.setAttribute('aria-pressed',on?'true':'false');try{localStorage.setItem('et-jlight',on?'1':'0');localStorage.setItem('et-plight',on?'1':'0')}catch(e){}});
if(bar&&document.querySelector('.jback')){bar.appendChild(b)}else{b.classList.add('in-panel');b.id='jlightBtn';var en=(document.documentElement.lang||'').indexOf('en')===0;b.textContent=en?'\u2600 Light / dark':'\u2600 Clair / sombre';b.setAttribute('aria-label',en?'Light mode':'Mode clair');if(!document.getElementById('etOneCtl')){var st=document.createElement('style');st.id='etOneCtl';st.textContent='#jlightBtn.in-panel,#etThemeBtn.in-panel{position:static;display:block;width:100%;height:auto;min-height:32px;border-radius:8px;border:1px solid var(--hair,rgba(120,180,250,.18));background:transparent;color:rgba(245,247,250,.82);font-size:.6875rem;letter-spacing:.02em;padding:7px 8px;cursor:pointer;transition:border-color .2s,color .2s}#jlightBtn.in-panel[aria-pressed="true"],#etThemeBtn.in-panel[aria-pressed="true"]{border-color:var(--gold-l,#F0CE82);color:var(--gold-l,#F0CE82)}.lum-theme{margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid rgba(245,247,250,.12)}';(document.head||document.documentElement).appendChild(st);}var row=document.createElement('div');row.className='lum-theme';var h=document.createElement('p');h.className='lum-h';h.textContent=en?'Theme':'Th\u00e8me';row.appendChild(h);row.appendChild(b);lp.insertBefore(row,lp.firstChild);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})()}catch(e){}
;(function(){try{var s=document.createElement('style');s.id='etFootClear';s.textContent='@media(max-width:520px){footer .foot-legal{padding-bottom:76px}}@media print{#plightBtn,#toTop,#nezBar,#oilticker,#readbar,#ckn{display:none!important}}';(document.head||document.documentElement).appendChild(s)}catch(e){}})();

/* Carrousels mobiles (modernisation 31/07/2026) : acces clavier + libelle — sans quoi
   axe leve scrollable-region-focusable (serious) sur les grilles passees en defilement
   horizontal par la couche mobile de bundle_core_a1.css / suffixe de bundle_head_b2.css.
   Heberge ici (155 pages dont index.html) et non dans s_2ffe40dff9.js (index ne le charge pas). */
(function(){
if(!matchMedia('(max-width:760px)').matches)return;
var en=(document.documentElement.lang||'').indexOf('en')===0;
document.querySelectorAll('.plc-grid,.biz-grid,.sb-grid,.pof-grid,.ppt-grid,.ppj-grid,.hpgrid,.hxi-grid,.hnews-grid,.ce-grid,.ttg-g').forEach(function(g){
if(!g.hasAttribute('tabindex'))g.setAttribute('tabindex','0');
if(!g.getAttribute('role'))g.setAttribute('role','region');
if(!g.hasAttribute('aria-label')){var _b=en?'Cards — scroll horizontally':'Cartes — faire defiler horizontalement';window.__etRegL=window.__etRegL||{};var _n=(window.__etRegL[_b]=(window.__etRegL[_b]||0)+1);g.setAttribute('aria-label',_n>1?_b+' ('+_n+')':_b);}
});
})();

/* Zones defilantes atteignables au clavier — balayage unique (08/10/2026).
   COPIE IDENTIQUE dans u_cd226c00eb4b.js et da_glass.js : le premier fichier
   charge l installe (window.__etScan), l autre s abstient. Il remplace deux
   balayages qui se chevauchaient (da_glass : tabindex seul, toutes largeurs ;
   u_cd226c00eb4b : tabindex + role + libelle, mobile seulement) et se
   disputaient les memes tableaux : selon l ordre d arrivee, un tableau recevait
   ou non un nom accessible. Regle unique, toutes largeurs :
   - tout element en overflow auto/scroll qui deborde (> 1 px) recoit tabindex=0
     (WCAG 2.1.1, axe scrollable-region-focusable), jamais sous aria-hidden ;
   - s il ne contient rien de focalisable et n est pas dans la barre, le menu ou
     la palette, il devient une region nommee selon le sens du defilement.
   Lectures de style d abord, geometrie des seuls candidats ensuite, ecritures
   en dernier : aucune mise en page forcee en serie. */
(function(){
if(window.__etScan)return;window.__etScan=1;
var L=document.documentElement.lang||'',ar=L.indexOf('ar')===0,en=L.indexOf('en')===0;
var FOC='a[href],button,input,select,textarea,[tabindex]';
function lab(h){return ar?(h?'محتوى قابل للتمرير — مرّر أفقيًا':'محتوى قابل للتمرير — مرّر عموديًا')
  :en?(h?'Scrollable content — scroll horizontally':'Scrollable content — scroll vertically')
  :(h?'Contenu défilant — faire défiler horizontalement':'Contenu défilant — faire défiler verticalement')}
function pose(){try{
  var n=document.querySelectorAll('body *'),c=[],w=[],i,e,cs,ox,oy,sx,sy;
  for(i=0;i<n.length;i++){e=n[i];
    if(e.hasAttribute('tabindex')||e.closest('[aria-hidden="true"]'))continue;
    cs=getComputedStyle(e);ox=cs.overflowX;oy=cs.overflowY;
    if(ox==='auto'||ox==='scroll'||oy==='auto'||oy==='scroll')c.push(e);
  }
  for(i=0;i<c.length;i++){e=c[i];
    sx=e.scrollWidth>e.clientWidth+1;sy=e.scrollHeight>e.clientHeight+1;
    if(!sx&&!sy)continue;
    if(e.closest('[aria-hidden="true"]'))continue;
    w.push([e,sx,!e.querySelector(FOC)&&!e.closest('#nav,#nezBar,#cmdk,#ckn')]);
  }
  w.forEach(function(x){var e=x[0];e.setAttribute('tabindex','0');if(!x[2])return;
    if(!e.getAttribute('role'))e.setAttribute('role','region');
    if(!e.hasAttribute('aria-label')&&!e.hasAttribute('aria-labelledby')){var b=lab(x[1]);
      window.__etRegL=window.__etRegL||{};var k=(window.__etRegL[b]=(window.__etRegL[b]||0)+1);
      e.setAttribute('aria-label',k>1?b+' ('+k+')':b)}
  });
}catch(_e){}}
function idle(){(window.requestIdleCallback||function(f){setTimeout(f,300)})(pose)}
// On mobile landing and overview routes, the first scan was duplicated around load.
// Yield until the first paint; run immediately if the visitor starts keyboard navigation.
var landing=matchMedia('(max-width:760px)').matches&&/^\/(?:index(?:-en)?|ar|nos-activites(?:-en)?|ar-poles)?(?:\.html)?\/?$/.test(location.pathname);
function start(){
  if(!landing){pose();idle();return}
  var done=false;
  function once(){if(done)return;done=true;removeEventListener('keydown',key,true);pose()}
  function key(e){if(e.key==='Tab')once()}
  addEventListener('keydown',key,true);
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    if(window.requestIdleCallback)window.requestIdleCallback(once,{timeout:500});else setTimeout(once,0);
  })});
}
if(document.readyState==='complete')start();
else addEventListener('load',start,{once:true});
var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(pose,220)},{passive:true});
})();

/* Barre d'adresse de Safari accordee au theme reellement affiche.
   Le site declare un seul theme-color, #060B14 : en mode clair, iOS gardait
   donc une barre bleu nuit au-dessus d'une page ivoire. Une variante statique
   media="(prefers-color-scheme:light)" ne suffirait pas — le mode clair du site
   est un choix memorise, qui peut contredire la preference du systeme. On suit
   donc la classe reellement posee sur <html> (et-plight ou et-jlight).
   QA iOS du 3 decembre 2026 : le script en ligne tcol-js a deja reecrit la
   balise quand ce fichier s'execute. Lire SOMBRE dans la balise recuperait
   donc l'ivoire des qu'une page s'ouvrait en mode clair, et le passage en
   sombre laissait la barre de Safari ivoire au-dessus d'une page bleu nuit.
   Les deux valeurs sont desormais fixes, et identiques a celles de tcol-js,
   pour que les deux observateurs ne se contredisent plus. */
try{(function(){
  var SOMBRE='#111D33', CLAIR='#FBF9F3';
  var m=document.querySelector('meta[name="theme-color"]');
  if(!m)return;
  function sync(){
    var c=document.documentElement.classList;
    var v=(c.contains('et-plight')||c.contains('et-jlight'))?CLAIR:SOMBRE;
    if(m.getAttribute('content')!==v)m.setAttribute('content',v);
  }
  sync();
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})()}catch(e){}

/* Hauteur reelle de la barre, tenue a jour.
   c_ac04328f0f47.js pose --nav-h au parse puis seulement au redimensionnement.
   Sur les gabarits ou la barre se replie sur deux lignes, elle grandit apres
   coup — au chargement de la police de marque — sans qu'aucun redimensionnement
   ne survienne : la variable restait a 72px pour une barre de 93px en tablette
   et de 132px en grand ecran. Le panneau de menu mobile et le mega-menu, qui
   se dimensionnent par calc(100dvh - var(--nav-h)), depassaient donc le bas de
   la fenetre de 21 a 60px. On observe la barre plutot que la fenetre. */
/* et-nav-height-observer:start */
try{(function(){
  var n=document.getElementById('nav');
  if(!n)return;
  var re=document.documentElement;
  function applyHeight(h){
    if(!Number.isFinite(h)||h<=0)return;
    var val=h+'px',now=re.style.getPropertyValue('--nav-h')||getComputedStyle(re).getPropertyValue('--nav-h').trim();
    /* Use the CSS default when already correct; do not invalidate the document. */
    if(now!==val)re.style.setProperty('--nav-h',val);
  }
  function pose(){applyHeight(Math.round(n.getBoundingClientRect().height));}
  function legacy(){
    var observed=false;
    if(window.ResizeObserver){try{new ResizeObserver(pose).observe(n);observed=true;}catch(e){}}
    if(!observed){pose();window.addEventListener('resize',pose);}
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pose);
    window.addEventListener('load',pose);
  }
  /* Only exported horizontal FR/EN Signature homes: the observer is the
     single owner of --nav-h. Every real change (fonts, breakpoints, zoom)
     produces a border-box measurement without reading document geometry. */
  var main=document.getElementById('main-content'),signature=main&&main.getAttribute('data-et-signature')==='2027'&&/^(fr|en)$/.test(re.lang);
  if(signature&&window.ResizeObserver){
    var observer,pending=false,height=0,last=-1,active=true;
    function fallback(){
      active=false;n.__etSignatureHeightObserver=false;
      if(observer)observer.disconnect();
      legacy();
      requestAnimationFrame(function(){setTimeout(pose,0)});
    }
    try{
      observer=new ResizeObserver(function(entries){
        if(!active)return;
        for(var i=0;i<entries.length;i++){
          var e=entries[i];if(e.target!==n)continue;
          var size=e.borderBoxSize&&(e.borderBoxSize[0]||e.borderBoxSize);
          if(!size||!Number.isFinite(size.blockSize)){fallback();return;}
          height=Math.round(size.blockSize);
          if(!pending&&height>0&&height!==last){
            pending=true;requestAnimationFrame(function(){
              pending=false;if(!active||height<=0||height===last)return;
              last=height;applyHeight(height);
            });
          }
        }
      });
      observer.observe(n,{box:'border-box'});
      n.__etSignatureHeightObserver=true;
      return;
    }catch(e){if(observer)observer.disconnect();n.__etSignatureHeightObserver=false;}
  }
  /* Existing behaviour for all other pages and unsupported browsers. */
  legacy();
})()}catch(e){}
/* et-nav-height-observer:end */


/* ---------------------------------------------------------------------------
   MOBILIER FLOTTANT EN BAS DE PAGE — 01/08/2026
   Mesure d'occlusion reelle (elementsFromPoint, 10 pages, 1280px et 390px,
   defilement jusqu'en bas) : trois defauts.

   1. #scrollcue — le bouton « Suite v » invite a descendre, mais restait
      affiche une fois arrive tout en bas, ou il n'y a plus rien a montrer, et
      recouvrait « Accessibilite » / « Plan du site » dans le pied (societe,
      investisseurs, contact, journal, glossaire). La regle .scrollcue.hide
      existait deja dans la feuille : AUCUN script ne l'ajoutait jamais.
   2. #scrollcue n'avait aucun gestionnaire de clic. Un <button> annonce
      « Voir la suite plus bas » qui ne fait rien au clic est un piege pour le
      clavier autant que pour la souris.
   3. #secrail — le sommaire lateral chevauchait le lien « Engagements » du
      pied sur /boutique. Un sommaire de page n'a rien a faire au-dessus du
      pied ; il s'efface quand celui-ci entre dans le champ.
   4. #plightBtn recouvrait « FAQ ». Le degagement du pied existait deja sous
      520px (etFootClear) ; il manquait au-dessus.
   --------------------------------------------------------------------------- */
/* et-float-clear:start */
;(function(){try{
  var s=document.createElement('style');s.id='etFloatClear';
  s.textContent=
    '#secrail,#aurail{pointer-events:none}'+
    '#secrail a,#aurail a{pointer-events:auto}'+
    '#secrail.pied-off,#aurail.pied-off{opacity:0!important;pointer-events:none!important;'+
      'transform:translateX(14px)!important}'+
    '#secrail,#aurail{transition:opacity .28s ease,transform .28s ease}'+
    '@media(min-width:521px){footer .foot-legal{padding-bottom:64px}}'+
    '@media(prefers-reduced-motion:reduce){#secrail,#aurail{transition:none}}';
  (document.head||document.documentElement).appendChild(s);

  var tick=false;
  function upd(){
    tick=false;
    var cue=document.getElementById('scrollcue');
    var rail=document.getElementById('secrail')||document.getElementById('aurail');
    /* No floating controls on Signature homes: do not force a document
       layout to compute geometry that would never be used. */
    if(!cue&&!rail)return;
    var d=document.documentElement;
    var vh=window.innerHeight||d.clientHeight;
    var f=document.querySelector('footer');
    var pied=f?f.getBoundingClientRect().top:1e9;
    if(cue){
      var y=window.scrollY||d.scrollTop||0,h=d.scrollHeight;
      var reste=h-y-vh;          // ce qu'il reste a derouler
      // on masque des qu'il n'y a plus rien dessous, des que le pied est
      // entame, ou si la page n'est pas defilante du tout.
      var off=(reste<=120)||(pied<vh-40)||((h-vh)<80);
      cue.classList.toggle('hide',off);
      cue.setAttribute('aria-hidden',off?'true':'false');
      cue.tabIndex=off?-1:0;
    }
    if(rail)rail.classList.toggle('pied-off',pied<vh*0.62);
  }
  function onS(){if(!tick){tick=true;requestAnimationFrame(upd);}}

  function arme(){
    var cue=document.getElementById('scrollcue');
    if(cue&&!cue.getAttribute('data-et-cue')){
      cue.setAttribute('data-et-cue','1');
      cue.addEventListener('click',function(){
        var red=false;
        try{red=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
        var pas=Math.round((window.innerHeight||600)*0.85);
        if(window.scrollBy)window.scrollBy({top:pas,left:0,behavior:red?'auto':'smooth'});
        else window.scrollTo(0,(window.scrollY||0)+pas);
      });
    }
    upd();
  }

  addEventListener('scroll',onS,{passive:true});
  addEventListener('resize',onS,{passive:true});
  addEventListener('load',function(){setTimeout(arme,60)});
  /* 25 déc. 2026 (choix du DG « Corriger les scripts ») : mesure faite après le premier affichage, quand les styles sont déjà calculés ; au chargement, la lecture forçait un recalcul de toute la page. */
  function go(){requestAnimationFrame(function(){setTimeout(arme,0)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);
  else go();
}catch(e){}})();
/* et-float-clear:end */

/* Ch169 : compteurs KPI — les chiffres se comptent a l'apparition. */
try{(function etcCount(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var els=[].slice.call(document.querySelectorAll('.tri-kpi b,.pgh-kpi b,.ppj-kpi,.atc-stat b,.ilede-stat b,.cb-num'));
var re=/^(\s*)([0-9]{1,3}(?:[\u00A0\u202F ][0-9]{3})+|[0-9]+(?:[.,][0-9]+)?)/;
els.forEach(function(el){
 if(el.childElementCount>0)return;
 var t=el.textContent,m=re.exec(t);if(!m)return;
 var raw=m[2],suf=t.slice(m[0].length);
 var num=parseFloat(raw.replace(/[\u00A0\u202F ]/g,'').replace(',','.'));
 if(!isFinite(num)||num<=0||num>1e7)return;
 var dec=(raw.match(/[.,]([0-9]+)/)||[0,''])[1].length;
 var sepm=raw.match(/[\u00A0\u202F ]/),sep=sepm?sepm[0]:'';
 var comma=raw.indexOf(',')>=0;
 var io=new IntersectionObserver(function(en){en.forEach(function(e){
  if(!e.isIntersecting)return;io.unobserve(el);
  var t0=performance.now(),D=900;
  function fmt(v){var s=v.toFixed(dec);if(comma)s=s.replace('.',',');
   if(sep){var pi=s.search(/[.,]/);if(pi<0)pi=s.length;var ent=s.slice(0,pi).replace(/\B(?=(\d{3})+(?!\d))/g,sep);s=ent+s.slice(pi);}
   return s;}
  function step(now){var k=Math.min(1,(now-t0)/D);k=1-Math.pow(1-k,3);
   el.textContent=m[1]+fmt(num*k)+suf;
   if(k<1)requestAnimationFrame(step);else el.textContent=t;}
  requestAnimationFrame(step);
 })},{threshold:.6});
 io.observe(el);
});
})()}catch(e){}

/* Lot 34 : le rond flottant ne porte plus que Mouvement (Ch450) ; ouverture et fermeture du panneau
   (clic, Echap, clic ailleurs). Le voile de luminosite (Ch231) est retire. */
try{(function(){
var btn=document.getElementById('lum-btn'),panel=document.getElementById('lum-panel');
if(!btn||!panel)return;
function toggle(open){if(open===undefined)open=panel.hidden;panel.hidden=!open;btn.setAttribute('aria-expanded',open?'true':'false');}
btn.addEventListener('click',function(){toggle();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){toggle(false);try{btn.focus({preventScroll:true})}catch(_){}}});
document.addEventListener('click',function(e){if(!panel.hidden&&!(e.target.closest&&e.target.closest('#lum-ctl')))toggle(false);});
})()}catch(e){}
/* Ch-nav-mobile : zones de toucher (bouton theme, fil d'Ariane) >= 44 px, sans rien deplacer.
   6 dec. 2026 : regles posees en feuille construite (adoptedStyleSheets), plus par un <link> :
   la feuille tap-targets.css portait /amont/ a 13 feuilles, au-dela des 12 du contrat qa/performance-budget-contract. */
try{(function(){var T='.et-theme-hdr:not(#_t1){position:relative}.et-theme-hdr:not(#_t1)::after{content:"";position:absolute;inset:-2px;border-radius:inherit}'
 +'.pp-crumb a:not(#_t1){position:relative}.pp-crumb a:not(#_t1)::after{content:"";position:absolute;inset:-6px -2px}';
 if(document.documentElement.hasAttribute('data-et-tap'))return;document.documentElement.setAttribute('data-et-tap','');
 try{var k=new CSSStyleSheet();k.replaceSync(T);document.adoptedStyleSheets=document.adoptedStyleSheets.concat([k]);return}catch(_){}
 var st=document.createElement('style');st.id='et-tap-css';st.textContent=T;document.head.appendChild(st);})()}catch(e){}
/* Ch231c : barre d'application mobile (#nezBar) - etat actif inter-pages.
   L'IntersectionObserver existant ne marque que les liens d'ancre (#...) : sur toute
   page interieure, aucun des 5 onglets n'indiquait la position courante. Ici on marque
   le lien dont le chemin correspond a la page (aria-current="page" + .nz-on). */
try{(function(){
var bar=document.getElementById('nezBar');if(!bar)return;
if(bar.querySelector('a.nz-on'))return;
function norm(p){p=(p||'').replace(/\/index(-en)?(\.html)?$/,'/').replace(/\.html$/,'');if(p.length>1)p=p.replace(/\/$/,'');return p||'/';}
var here=norm(location.pathname);
var hit=null;
[].slice.call(bar.querySelectorAll('a[href]')).forEach(function(a){
  if(hit)return;var h=a.getAttribute('href');if(!h||h.charAt(0)==='#')return;
  var u;try{u=new URL(h,location.href)}catch(e){return}
  if(u.origin!==location.origin)return;
  if(norm(u.pathname)===here)hit=a;});
if(!hit){
  /* page pointee par un lien d'ancre du meme document (ex. Services sur /stim/services) :
     l'IO ne marquera l'onglet qu'a l'intersection de la section — on pose l'etat initial ici */
  [].slice.call(bar.querySelectorAll('a[href^="#"]')).some(function(a){
    var id=a.getAttribute('href').slice(1);
    if(id&&document.getElementById(id)){hit=a;return true}
    return false});
}
if(hit){hit.classList.add('nz-on');hit.setAttribute('aria-current','page');}
/* Ch-nav-mobile : page interieure d'une rubrique (ex. /amont dans Activites) - aucun onglet
   ne correspond au chemin ; on allume l'onglet dont le libelle est celui de la rubrique que
   le menu marque aria-current="true" (le menu est construit apres coup : on l'attend 8 s). */
else{var grp=function(){if(bar.querySelector('a.nz-on'))return true;var g=document.querySelector('#nav [aria-current="true"]');if(!g)return false;
  var t=(g.getAttribute('aria-label')||g.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  [].slice.call(bar.querySelectorAll('a[aria-label]')).some(function(a){if(a.getAttribute('aria-label').trim().toLowerCase()!==t)return false;a.classList.add('nz-on');a.setAttribute('aria-current','true');return true;});
  return true;};
  if(!grp()&&window.MutationObserver){var nv=document.getElementById('nav')||document.body;var mo=new MutationObserver(function(){if(grp())mo.disconnect();});
    mo.observe(nv,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});setTimeout(function(){mo.disconnect();},8000);}}
})()}catch(e){}

/* Ch236 : avis cookies universel. Le bandeau n'existait en dur que sur 40 pages sur 159 :
   un visiteur arrivant par une recherche ou un lien partage sur une page interieure ne le
   voyait jamais. Ce bloc le construit quand il manque, dans la langue de la page, avec des
   styles en ligne pour ne dependre d'aucune feuille (les 119 pages concernees ne chargent
   pas toutes celle du bandeau d'origine). Il ne fait rien si le bandeau est deja present. */
try{(function(){
if(document.getElementById('ckn'))return;
try{if(localStorage.getItem('ckok')||localStorage.getItem('et-ck'))return}catch(e){}
var L=(document.documentElement.lang||'fr').slice(0,2).toLowerCase();
var T={fr:{t:'Cookies essentiels.',d:'Stockage local de vos préférences d’affichage uniquement — pas de suivi, pas de tiers.',p:'Politique cookies',b:'J’ai compris',u:'/cookies',a:'Avis cookies'},
       en:{t:'Essential cookies.',d:'Local storage of your display preferences only — no tracking, no third parties.',p:'Cookie policy',b:'Got it',u:'/cookies-en',a:'Cookie notice'},
       ar:{t:'ملفات تعريف أساسية.',d:'تخزين محلي لتفضيلات العرض فقط — دون تتبع أو أطراف ثالثة.',p:'سياسة ملفات التعريف',b:'فهمت',u:'/cookies',a:'إشعار ملفات التعريف'}};
var t=T[L]||T.fr;
function boot(){
 if(document.getElementById('ckn'))return;
 var n=document.createElement('div');
 n.id='ckn'; n.className='show'; n.setAttribute('role','dialog'); n.setAttribute('aria-label',t.a);
 var S={position:'fixed',left:'0',right:'0',bottom:'0',top:'auto',width:'100%','max-width':'none','z-index':'2147483400',
   display:'flex','align-items':'center',gap:'16px','flex-wrap':'wrap',padding:'10px 22px',
   background:'#0B1422',color:'rgba(245,247,250,.92)','font-size':'.8rem',
   'border-top':'1px solid rgba(232,195,106,.34)','box-shadow':'0 -8px 30px rgba(0,0,0,.42)',
   'border-radius':'0','font-family':'var(--fs,system-ui,sans-serif)'};
 for(var k in S)n.style.setProperty(k,S[k],'important');n.style.setProperty('line-height','1.45');
 /* Au-dessus de la barre de navigation basse (#nezBar) quand elle est affichee (mobile). */
 function fitBar(){try{var nb=document.getElementById('nezBar');var h=nb&&getComputedStyle(nb).display!=='none'?Math.round(nb.getBoundingClientRect().height):0;n.style.setProperty('bottom',h?h+'px':'0','important')}catch(e){}}
 fitBar();addEventListener('resize',fitBar);
 var b=document.createElement('b'); b.textContent=t.t; b.style.setProperty('color','#F0CE82','important');
 var sp=document.createElement('span'); sp.textContent=' '+t.d;
 var row=document.createElement('div'); row.className='ck-row';
 row.style.cssText='margin-inline-start:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
 var a=document.createElement('a'); a.href=t.u; a.textContent=t.p;
 a.style.cssText='color:#F0CE82;text-decoration:underline;text-underline-offset:.18em;padding:10px 8px;display:inline-block;min-height:44px;display:inline-flex;align-items:center';
 var btn=document.createElement('button'); btn.type='button'; btn.textContent=t.b;
 btn.style.cssText='min-height:44px;padding:9px 18px;border-radius:999px;border:1px solid rgba(232,195,106,.55);background:rgba(232,195,106,.14);color:#F0CE82;font:600 .8rem/1 var(--fs,system-ui,sans-serif);cursor:pointer';
 btn.addEventListener('click',function(){try{localStorage.setItem('ckok',1);localStorage.setItem('et-ck','1')}catch(e){}n.remove();});
 row.appendChild(a); row.appendChild(btn);
 n.appendChild(b); n.appendChild(sp); n.appendChild(row);
 document.body.appendChild(n);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,1200)});
else setTimeout(boot,1200);
})()}catch(e){}

;/* Ch257 : le bouton toTop etait mort sur 117 pages — le balisage y est mais seul
   u2_75a2c4383ddf.js (90 pages) l'animait. Bloc repris ici avec garde d'idempotence
   (les 90 pages saines chargent les deux scripts). */
/* et-top-progress:start */
try{(function(){
  var b=document.getElementById('toTop');if(!b||b.dataset.ttInit)return;
  b.dataset.ttInit='1';
  var p=b.querySelector('.ttp'),C=2*Math.PI*24;
  if(p){p.style.strokeDasharray=C;p.style.strokeDashoffset=C;}
  var r=matchMedia('(prefers-reduced-motion:reduce)').matches,t=false;
  var home=document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname);
  var nav=home&&window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var fresh=!!(nav&&nav.type==='navigate'&&!location.hash);
  function u(){
    var s=scrollY||document.documentElement.scrollTop,show=s>600;
    // The ring is hidden until the button is visible; no page-height read at the top.
    if(p){var hh=show?document.documentElement.scrollHeight-innerHeight:0;p.style.strokeDashoffset=C*(1-(hh>0?Math.min(s/hh,1):0));}
    b.classList.toggle('show',show);t=false;
  }
  function queue(){if(!t){t=true;requestAnimationFrame(u);}}
  addEventListener('scroll',queue,{passive:true});
  b.addEventListener('click',function(){scrollTo({top:0,behavior:r?'auto':'smooth'});});
  // A fresh Signature visit starts with the hidden button and empty ring already set.
  // Keep real restoration, anchor navigation and legacy routes on the measured path.
  if(!fresh)u();
  if(home)addEventListener('pageshow',function(e){if(!fresh||location.hash||(e&&e.persisted))queue();});
})();}catch(_e){}
/* et-top-progress:end */

/* Ch450 : QA visuel face aux majors. Exxon et Chevron exposent une commande de
   pause visible sur tout mouvement automatique (carrousels, videos) ; chez nous
   neuf animations infinies ambiantes (aurora, panoramique du fond, pastilles)
   tournent sans autre issue que le reglage systeme prefers-reduced-motion.
   Le panneau Luminosite gagne une rangee Mouvement : Anime / Calme, memorisee
   (et-motion), appliquee par html.et-calm ; la CSS est injectee ici pour
   couvrir les 218 pages sans toucher aux gabarits. */
try{(function(){
var panel=document.getElementById('lum-panel');if(!panel)return;
if(document.getElementById('et-calm-css'))return;
var lang=(document.documentElement.lang||'fr').slice(0,2);
var TXT=lang==='en'?{h:'Motion',on:'Animated',off:'Calm'}:
        (lang==='ar'?{h:'الحركة',on:'متحركة',off:'هادئة'}:{h:'Mouvement',on:'Animé',off:'Calme'});
var st=document.createElement('style');st.id='et-calm-css';
st.textContent='html.et-calm,html.et-calm,html.et-calm,html.et-calm,html.et-calm *,html.et-calm *::before,html.et-calm *::after{animation-iteration-count:1!important;animation-duration:.01ms!important;transition-duration:.12s!important}html.et-calm{scroll-behavior:auto!important}';
document.head.appendChild(st);
var h=document.createElement('p');h.className='lum-h';h.style.marginTop='12px';h.textContent=TXT.h;
var row=document.createElement('div');row.className='lum-presets lum-mov';
function mk(label,val){var b=document.createElement('button');b.type='button';b.dataset.m=val;b.textContent=label;return b;}
var bOn=mk(TXT.on,'1'),bOff=mk(TXT.off,'0');
row.appendChild(bOn);row.appendChild(bOff);
panel.appendChild(h);panel.appendChild(row);
function apply(calm,save){
  document.documentElement.classList.toggle('et-calm',calm);
  bOn.setAttribute('aria-pressed',calm?'false':'true');
  bOff.setAttribute('aria-pressed',calm?'true':'false');
  if(save!==false){try{localStorage.setItem('et-motion',calm?'0':'1')}catch(e){}}
}
bOn.addEventListener('click',function(){apply(false);});
bOff.addEventListener('click',function(){apply(true);});
var calm=false;
try{
  var sm=localStorage.getItem('et-motion');
  calm=sm==='0'||(sm===null&&matchMedia('(prefers-reduced-motion: reduce)').matches);
}catch(e){}
apply(calm,false);
})()}catch(e){}

/* Ch513 : la ligne de signalement ethique en acces direct au pied de page (benchmark majors — Aramco et consorts l affichent en liens rapides). Injectee ici pour couvrir les 190 pages sans toucher au HTML. */
;(function(){function go(){try{
var row=document.querySelector('.foot-legal-links');if(!row)return;
if((row.closest('footer')||row).querySelector('a[href^="/ethique"]'))return;
var en=(document.documentElement.lang||'').indexOf('en')===0;
var a=document.createElement('a');
a.href=en?'/ethique-en#alerte':'/ethique#alerte';
a.textContent=en?'Ethics alert line':'Signalement \u00e9thique';
row.appendChild(a);
}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();


/* Ch531 : /contact figurait deux fois au pied de page (colonne Societe + rangee legale). La rangee legale perd le doublon. */
try{(function(){function fix(){var col=document.querySelector('.foot-col a[href="/contact"],.foot-col a[href="/contact-en"]');if(!col)return;document.querySelectorAll('.foot-legal-links a[href="/contact"],.foot-legal-links a[href="/contact-en"]').forEach(function(a){a.remove()});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix()})()}catch(e){}

/* Mobile (09/10/2026) : la commande d’affichage (luminosité et thème) rejoint le menu ; plus de pastille flottante sur le contenu. Ordinateur inchangé. */
;(function(){try{
var mq=window.matchMedia&&matchMedia('(max-width:760px)');if(!mq)return;
if(!document.getElementById('etLumMenuCss')){var st=document.createElement('style');st.id='etLumMenuCss';var P='html'+Array.apply(null,{length:40}).map(function(_,i){return':not(#lm'+i+')'}).join('');
st.textContent=P+' body #navLinks .lum-ctl.lum-in-menu{display:block!important;position:static!important;right:auto!important;bottom:auto!important;margin:14px 0 6px!important;padding:12px 0 0!important;border-top:1px solid var(--hair,rgba(127,150,180,.25))!important;width:100%!important;z-index:auto!important}'
+P+' body #navLinks .lum-in-menu .lum-btn{display:none!important}'
+P+' body #navLinks .lum-in-menu .lum-panel{display:block!important;position:static!important;width:auto!important;margin:0!important;box-shadow:none!important}';
(document.head||document.documentElement).appendChild(st)}
function place(){var c=document.getElementById('lum-ctl'),nl=document.getElementById('navLinks');if(!c||!nl)return;var p=document.getElementById('lum-panel');
if(mq.matches){if(c.parentNode!==nl){nl.appendChild(c);c.classList.add('lum-in-menu');if(p)p.hidden=false}}
else if(c.classList.contains('lum-in-menu')){c.classList.remove('lum-in-menu');document.body.appendChild(c);if(p)p.hidden=true}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',place);else place();
if(mq.addEventListener)mq.addEventListener('change',place);else if(mq.addListener)mq.addListener(place);
}catch(e){}})();
