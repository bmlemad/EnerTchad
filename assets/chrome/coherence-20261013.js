/* Cohérence 2026-10-13 (audit, chantier 6) — bascule clair/sombre dans l'en-tête.
   Même bouton que l'en-tête arabe (#arh-theme, gen_premium_ar.py) : demi-disque,
   aria-pressed="true" quand le mode sombre est actif, préférence dans localStorage.
   - Pages à nav principale (carnets, calculateur) : le bouton est inséré dans
     #nav .nav-cta, avant la loupe, avec son propre style (.et-theme-hdr).
   - Atlas, Espace Clients, pages React : le bouton est déjà dans le balisage de
     l'en-tête (.et-theme-hdr) ; ce script ne fait que le relier.
   Classe pilotée : et-jlight sur /journal-*, et-plight ailleurs, sp-dark (inverse)
   sur les pages React (body.sp) — comme le script de tête de chaque gabarit.
   Les deux clés et-plight / et-jlight sont écrites, comme #jlightBtn et #etThemeBtn. */
(function(){try{
  var d=document.documentElement,b=document.body;if(!b)return;
  var react=b.classList.contains('sp');
  var K=/^\/journal-/.test(location.pathname)?'et-jlight':'et-plight';
  var en=(d.lang||'').indexOf('en')===0;
  var LABEL=en?'Dark mode':'Mode sombre';
  var ICON='<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 0 0 0 16.4z" fill="currentColor"/></svg>';
  function dark(){return react?d.classList.contains('sp-dark'):!d.classList.contains(K)}
  function sync(){
    if(!react){var light=d.classList.contains(K);d.classList.toggle(K==='et-plight'?'et-jlight':'et-plight',light);}
    var on=dark();
    [].forEach.call(document.querySelectorAll('.et-theme-hdr'),function(x){x.setAttribute('aria-pressed',on?'true':'false')});
    // Commandes existantes du panneau Affichage : aria-pressed = mode clair actif.
    [].forEach.call(document.querySelectorAll('#etThemeBtn,#jlightBtn,#plightBtn'),function(x){x.setAttribute('aria-pressed',on?'false':'true')});
  }
  function set(on){
    if(react)d.classList.toggle('sp-dark',on);else{d.classList.toggle('et-plight',!on);d.classList.toggle('et-jlight',!on);}
    try{localStorage.setItem('et-plight',on?'0':'1');localStorage.setItem('et-jlight',on?'0':'1')}catch(e){}
    sync();
  }
  if(!document.querySelector('.et-theme-hdr')){
    var cta=document.querySelector('#nav .nav-cta');
    if(cta){
      var t=document.createElement('button');
      // La classe nav-search masque la recherche sous 360px : la bascule doit
      // rester independante pour conserver le choix du theme sur petit ecran.
      t.type='button';t.className='et-theme-hdr';t.id='etThemeHdr';
      t.setAttribute('aria-label',LABEL);t.title=LABEL;t.innerHTML=ICON;
      cta.insertBefore(t,document.getElementById('navSearch')||cta.firstChild);
    }
  }
  [].forEach.call(document.querySelectorAll('.et-theme-hdr'),function(x){
    if(x.getAttribute('data-et-bound'))return;x.setAttribute('data-et-bound','1');
    x.addEventListener('click',function(){set(!dark())});
  });
  // Chantier 7 — menus mobiles des en-têtes Atlas / Clients (details.et-al-tog) et React
  // (details.sp-mobile-menu) : Échap le referme et rend le focus au bouton « Menu », un lien
  // suivi le referme, comme le menu principal (c_ac04328f0f47.js).
  var tog=document.querySelector('#nav details.et-al-tog,.sp-top details.sp-mobile-menu');
  if(tog&&!tog.getAttribute('data-et-bound')){
    tog.setAttribute('data-et-bound','1');
    // Le summary est dessiné hors du contenu de details : exposer le même
    // rôle et le même état que le bouton du menu principal.
    var menuSummary=tog.querySelector('summary');
    function syncMenu(){if(menuSummary)menuSummary.setAttribute('aria-expanded',tog.open?'true':'false')}
    if(menuSummary){menuSummary.setAttribute('role','button');syncMenu();tog.addEventListener('toggle',syncMenu)}
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&tog.open){tog.open=false;tog.querySelector('summary').focus()}});
    tog.parentNode.addEventListener('click',function(e){if(tog.open&&e.target.closest&&e.target.closest('a'))tog.open=false});
  }
  sync();
  new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['class']});
}catch(e){}})();
/* et-visual:start */
/* Keep mobile display settings available without covering page content. */
(function(){function localize(){
 var panel=document.getElementById('lum-panel');
 if((document.documentElement.lang||'').indexOf('en')===0&&panel){
  var labels={'88':'Dim','100':'Standard','116':'Bright'};
  panel.querySelectorAll('button[data-l]').forEach(function(b){if(labels[b.dataset.l])b.textContent=labels[b.dataset.l];});
  ['etThemeBtn','jlightBtn','plightBtn'].forEach(function(id){var b=document.getElementById(id);if(b)b.title='Switch light / dark mode';});
 }

}
function init(){
 localize();if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',localize,{once:true});
 var ctl=document.getElementById('lum-ctl'),foot=document.querySelector('footer');
 if(!ctl||!foot||!document.querySelector('.et-theme-hdr'))return;
 var origin=ctl.classList.contains('lum-in-menu')?document.body:ctl.parentNode;
 /* Lot 102 (choix du DG, 2 nov. 2026) : plus de pastille flottante a aucune largeur — la commande Mouvement
    (Anime / Calme, Ch450, mecanisme de pause exige par WCAG 2.2.2 pour les animations ambiantes) rejoint le pied de
    page partout, comme sur mobile depuis le 13 octobre. */
 var media={matches:true,addEventListener:function(){}};
 function layout(){var target=media.matches?foot:origin;if(ctl.parentNode!==target){target.appendChild(ctl);var panel=document.getElementById('lum-panel');if(panel)panel.hidden=true;}ctl.classList.remove('lum-in-menu');ctl.classList.toggle('et-display-footer',media.matches);}
 layout();media.addEventListener('change',layout);matchMedia('(max-width:760px)').addEventListener('change',layout);
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
/* et-visual:end */


/* Revue visuelle bureau, 3 décembre 2026 — dernière rangée des grilles de cartes.
   Les grilles .pp-grid et .pp-cards sont en colonnes automatiques : selon le nombre de cartes, la dernière
   rangée restait à une ou deux cartes devant un vide (5 cartes sur 4 colonnes, 6 sur 4, 4 sur 3…).
   Ici, on mesure la grille telle qu'elle est rendue ; si les cartes de la dernière rangée divisent le nombre
   de colonnes, elles s'étalent pour la remplir. Les grilles dont une carte porte déjà un placement d'auteur
   sont laissées telles quelles. À partir de 1000 px de large seulement ; rien ne change en dessous. */
(function(){try{
  if(!window.matchMedia||!window.ResizeObserver)return;
  var mq=matchMedia('(min-width:1000px)'),busy=false,authoredColumns=new WeakMap();
  function top(k){return Math.round(k.getBoundingClientRect().top)}
  function fit(g){
    var all=[].slice.call(g.children),i,k,cs;
    // Repeated resize/intersection passes must restore the authored responsive
    // template, including its priority, before measuring a new last row.
    if(!authoredColumns.has(g))authoredColumns.set(g,{value:g.style.getPropertyValue('grid-template-columns'),priority:g.style.getPropertyPriority('grid-template-columns')});
    if(g.hasAttribute('data-et-cols')){var original=authoredColumns.get(g);if(original.value)g.style.setProperty('grid-template-columns',original.value,original.priority);else g.style.removeProperty('grid-template-columns');g.removeAttribute('data-et-cols')}
    for(i=0;i<all.length;i++){k=all[i];if(k.hasAttribute('data-et-fill')){k.style.gridColumn='';k.removeAttribute('data-et-fill')}}
    if(!mq.matches)return;
    var ks=all.filter(function(k){return k.offsetWidth>0&&getComputedStyle(k).position!=='absolute'});
    if(ks.length<3||getComputedStyle(g).display.indexOf('grid')<0)return;
    for(i=0;i<ks.length;i++){cs=getComputedStyle(ks[i]);if(cs.gridColumnStart!=='auto'||cs.gridColumnEnd!=='auto')return}
    var t0=top(ks[0]),tn=top(ks[ks.length-1]);if(t0===tn)return;
    var cols=ks.filter(function(k){return top(k)===t0}).length;
    var last=ks.filter(function(k){return top(k)===tn});
    if(!cols||last.length>=cols)return;
    /* QA des tuiles, 4 décembre 2026 : une carte seule sur la dernière rangée n'est plus étirée sur toute la
       largeur, ce qui laissait une grande carte à moitié vide. La grille se rééquilibre avec une colonne de moins :
       9 cartes sur 4 colonnes → 3 × 3 ; 5 sur 4 → 3 + 2 ; 4 sur 3 → 2 × 2. Repli sur l'étirement si cela ne suffit pas. */
    if(last.length===1&&cols>=3){
      var n=ks.length,c2=cols-1,r2=n%c2;
      if(r2!==1){
        var g2=function(a,b){return b?g2(b,a%b):a},T=r2?c2*r2/g2(c2,r2):c2;
        g.style.setProperty('grid-template-columns','repeat('+T+',minmax(0,1fr))','important');g.setAttribute('data-et-cols','');
        for(i=0;i<n;i++){ks[i].style.gridColumn='span '+(T/c2);ks[i].setAttribute('data-et-fill','')}
        if(r2)for(i=n-r2;i<n;i++)ks[i].style.gridColumn='span '+(T/r2);
        return;
      }
    }
    if(cols%last.length)return;
    var span=cols/last.length;
    for(i=0;i<last.length;i++){last[i].style.gridColumn='span '+span;last[i].setAttribute('data-et-fill','')}
  }
  /* Carnets : le filet entre deux rangées ne va qu'aux cartes qui ne sont pas sur la première rangée réelle
     (la règle CSS supposait 3 colonnes ; la 4e carte d'une rangée de 4 descendait de 17 px). */
  function rows(g){
    var ks=[].slice.call(g.children).filter(function(k){return k.offsetWidth>0}),i;if(!ks.length)return;
    var t0=top(ks[0]);g.setAttribute('data-et-rows','');
    for(i=0;i<ks.length;i++){if(top(ks[i])===t0)ks[i].setAttribute('data-et-r1','');else ks[i].removeAttribute('data-et-r1')}
  }
  function init(){
    if(!document.getElementById('et-tiles-qa')){var st=document.createElement('style');st.id='et-tiles-qa';
      st.textContent='html body main .jn-cols[data-et-rows]>*:not([data-et-r1]){border-top:1px solid var(--hair,rgba(255,255,255,.10))!important;padding-top:16px!important}'
        +'html:is(.et-plight,.et-jlight) body main .jn-cols[data-et-rows]>*:not([data-et-r1]){border-top-color:rgba(26,35,48,.18)!important}'
        +'html body main .jn-cols[data-et-rows]>[data-et-r1]{border-top:0!important;padding-top:0!important}'
;
      document.head.appendChild(st)}
    var gs=document.querySelectorAll('main .pp-grid,main .pp-cards,main .jn-cols,main .pp-domains');if(!gs.length)return;
    function run(){if(busy)return;busy=true;for(var i=0;i<gs.length;i++){try{fit(gs[i])}catch(e){}try{if(gs[i].classList.contains('jn-cols'))rows(gs[i])}catch(e){}}busy=false}
    var ro=new ResizeObserver(function(es){var w=false;for(var i=0;i<es.length;i++){var g=es[i].target,cw=Math.round(es[i].contentRect.width);if(g.__etw!==cw){g.__etw=cw;w=true}}if(w)run()});
    for(var i=0;i<gs.length;i++)ro.observe(gs[i]);
    /* Les grilles d'une section rendue plus tard (content-visibility) n'ont pas encore de rangées au chargement :
       on les reprend quand elles approchent de l'écran. */
    if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){for(var j=0;j<es.length;j++){if(!es[j].isIntersecting)continue;(function(g){requestAnimationFrame(function(){requestAnimationFrame(function(){try{fit(g)}catch(e){}try{if(g.classList.contains('jn-cols'))rows(g)}catch(e){}})})})(es[j].target)}},{rootMargin:'0px'});for(var j=0;j<gs.length;j++)io.observe(gs[j])}
    /* Carnets : pied en deux colonnes à partir de 900 px — le kit média à droite, les trois autres cartes empilées à gauche. */
    var foot=document.querySelector('main .pp-grid.jn-foot'),tall=foot&&foot.querySelector('.jn-foot-tall'),fm=matchMedia('(min-width:900px)');
    function setFoot(){if(!tall)return;if(fm.matches){foot.style.setProperty('grid-template-columns','repeat(2,minmax(0,1fr))','important');tall.style.setProperty('grid-column','2','important');tall.style.setProperty('grid-row','1 / span 3','important')}else{foot.style.removeProperty('grid-template-columns');tall.style.removeProperty('grid-column');tall.style.removeProperty('grid-row')}}
    if(tall){setFoot();if(fm.addEventListener)fm.addEventListener('change',setFoot)}
    run();
    /* QA du design, 21 décembre 2026 : le premier passage a lieu avant la fin du chargement. Les feuilles différées et les
       polices changent ensuite le nombre de colonnes sans changer la largeur de la grille : l'observateur de taille ne
       relançait rien, et la dernière rangée se rééquilibrait seulement à l'entrée de la grille à l'écran, sous les yeux du
       lecteur (Groupe EN, Contact). Nouveau passage à chaque feuille chargée, à la fin du chargement et polices prêtes. */
    document.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='LINK'&&/stylesheet/i.test(t.rel||''))requestAnimationFrame(run)},true);
    window.addEventListener('load',function(){requestAnimationFrame(run)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){requestAnimationFrame(run)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(e){}})();

/* Audit de navigation, 3 décembre 2026 — barre de progression de lecture sur toutes les pages.
   Elle n'avançait que là où l'ancien script de page était chargé (accueil, pages de segment) : inerte sur Groupe et
   Carnets, absente des 68 articles du journal. Ici : l'élément est créé s'il manque, stylé s'il ne l'est pas, et
   suit le défilement. Là où l'ancien script tourne encore, les deux écrivent la même largeur. */
(function(){try{
  function init(){
    var bar=document.getElementById('readbar');
    if(!bar){bar=document.createElement('div');bar.id='readbar';bar.setAttribute('aria-hidden','true');document.body.insertBefore(bar,document.body.firstChild)}
    if(getComputedStyle(bar).position!=='fixed')bar.style.cssText='position:fixed;top:0;left:0;height:3px;width:0;z-index:1000;pointer-events:none;background:linear-gradient(90deg,var(--blue,#2E7BD6),var(--gold-l,#D9B567) 60%,var(--amber-l,#E0A040))';
    var wait=false;
    function set(){wait=false;var h=document.documentElement.scrollHeight-window.innerHeight;bar.style.width=(h>0?Math.min(100,Math.max(0,window.scrollY/h*100)):0)+'%'}
    function ask(){if(!wait){wait=true;window.requestAnimationFrame(set)}}
    window.addEventListener('scroll',ask,{passive:true});window.addEventListener('resize',ask,{passive:true});set();
  }
  /* 25 déc. 2026 (choix du DG « Corriger les scripts ») : mesure faite après le premier affichage, quand les styles sont déjà calculés ; au chargement, la lecture forçait un recalcul de toute la page. */
  function go(){requestAnimationFrame(function(){setTimeout(init,0)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
}catch(e){}})();
