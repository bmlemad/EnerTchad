
try{(function(){
  var mq=window.matchMedia('(min-width:1241px)');
  var links=document.getElementById('navLinks');if(!links)return;

  var PROPS=['visibility','opacity','pointer-events','transform'];
  function nu(item){var m=item&&item.querySelector('.nx-mega');
    if(m)PROPS.forEach(function(k){m.style.removeProperty(k)});}
  function closeAll(except){

    links.querySelectorAll('.nav-item').forEach(function(i){
      if(i===except)return;
      if(i.classList.contains('open')){
        i.classList.remove('open');
        var b=i.querySelector('.nav-trigger');if(b)b.setAttribute('aria-expanded','false');
      }
      nu(i);
    });
  }
  links.querySelectorAll('.nav-item>.nav-trigger').forEach(function(btn){
    var item=btn.closest('.nav-item');
    btn.addEventListener('click',function(){
      if(!mq.matches)return; /* mobile : accordéon du chrome commun */
      var was=item.classList.contains('open');
      item.classList.remove('kbesc');
      closeAll(item);
      item.classList.toggle('open',!was);
      btn.setAttribute('aria-expanded',String(!was));

      var m=item.querySelector('.nx-mega');
      if(was){
        nu(item);
        item.classList.add('kbesc');
        var clear=function(e){

          if(e&&e.type==='focusout'&&item.contains(e.relatedTarget))return;
          item.classList.remove('kbesc');
          item.removeEventListener('focusout',clear);
          item.removeEventListener('mouseenter',clear);};
        item.addEventListener('focusout',clear);
        item.addEventListener('mouseenter',clear);  /* re-entree seulement : sortir
           la souris ne doit pas rouvrir le panneau, le declencheur garde le focus */
      }else if(m){
        m.style.setProperty('visibility','visible','important');
        m.style.setProperty('opacity','1','important');
        m.style.setProperty('pointer-events','auto','important');
      }
    });

    item.addEventListener('mouseenter',function(){if(mq.matches&&!item.classList.contains('kbesc'))btn.setAttribute('aria-expanded','true');});
    item.addEventListener('mouseleave',function(){if(mq.matches&&!item.classList.contains('open')&&!item.matches(':focus-within'))btn.setAttribute('aria-expanded','false');});


    item.addEventListener('focusout',function(e){
      if(!mq.matches)return;
      var to=e.relatedTarget;
      if(!to||item.contains(to))return;
      item.classList.remove('open');nu(item);
      if(!item.matches(':hover'))btn.setAttribute('aria-expanded','false');
    });
  });
  document.addEventListener('click',function(e){
    if(mq.matches&&!e.target.closest('.nav-item'))closeAll(null);
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&mq.matches){
      closeAll(null);

      var it=document.activeElement&&document.activeElement.closest('.nav-item');
      if(it){
        var b=it.querySelector('.nav-trigger');
        it.classList.add('kbesc');
        if(b){b.setAttribute('aria-expanded','false');b.focus({preventScroll:true});}
        var clear=function(e){
          if(e&&e.type==='focusout'&&it.contains(e.relatedTarget))return;   /*  */
          it.classList.remove('kbesc');it.removeEventListener('focusout',clear);it.removeEventListener('mouseenter',clear);};
        it.addEventListener('focusout',clear);
        it.addEventListener('mouseenter',clear);
      }
    }
  });
})();}catch(_e){}


try{(function(){
  var lang=(document.documentElement.getAttribute('lang')||'').slice(0,2);
  var target=lang==='fr'?'en':(lang==='en'?'fr':'');
  if(!target)return;
  var alt=document.querySelector('link[rel="alternate"][hreflang="'+target+'"]');if(!alt)return;
  var href=alt.getAttribute('href');if(!href)return;
  href=href.replace(/^https?:\/\/[^\/]+/,'')||'/';
  document.querySelectorAll('a.nx-lang').forEach(function(a){a.href=href;});
})()}catch(e){}


try{(function(){
  var norm=function(u){u=(u||'').replace(/^https?:\/\/[^\/]+/,'').split('#')[0].split('?')[0];
    u=u.replace(/index\.html$/,'').replace(/\.html$/,'');
    if(u.length>1)u=u.replace(/\/$/,'');return u||'/';};
  var here=norm(location.pathname);if(here==='/')return;
  var hit=null;
  document.querySelectorAll('.nx-mega a[href]').forEach(function(a){
    if(norm(a.getAttribute('href'))===here){a.setAttribute('aria-current','page');hit=a;}
  });
  if(!hit)return;
  if(!document.querySelector('.nav-trigger.is-active')){
    var mega=hit.closest('.nx-mega');
    if(mega&&mega.id){
      var t=document.querySelector('.nav-trigger[aria-controls="'+mega.id+'"]');
      if(t){t.classList.add('is-active');t.setAttribute('aria-current','page');}
    }
  }
})()}catch(e){}


/* et-home-scroll-top:start */
try{(function(){var nav=document.getElementById('nav')||document.querySelector('.nav.nx');if(!nav)return;
var f=function(){nav.classList.toggle('scrolled',(window.scrollY||window.pageYOffset||0)>20)};
addEventListener('scroll',f,{passive:true});
/* Signature and FR/EN segment overviews: the exported header starts unscrolled. Reading scrollY
   synchronously at startup forced a whole-document layout (59–68 ms in the
   three mobile traces of 3c2f1cb). Still react to actual scroll immediately;
   reconcile restored/fragment positions after the first paint and pageshow. */
var home=(document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname))||
    /^\/nos-activites(?:-en)?(?:\.html)?\/?$/.test(location.pathname);
if(home){
  var navEntry=window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var newTop=!!(navEntry&&navEntry.type==='navigate'&&!location.hash);
  var pending=false;
  var afterPaint=function(){if(pending)return;pending=true;requestAnimationFrame(function(){setTimeout(function(){pending=false;f()},0)})};
  /* Fresh fragment-free visits already have the correct exported state.
     Avoid a layout read even after paint unless restoration is possible. */
  addEventListener('pageshow',function(e){if(!newTop||location.hash||(e&&e.persisted))afterPaint()});
  if(!newTop)afterPaint();
}else f();
})()}catch(e){}
/* et-home-scroll-top:end */

;(function(){/* a11y: keyboard-operable mega-menu (desktop) + truthful aria-expanded */var mq=window.matchMedia("(max-width:1240px)");var items=[].slice.call(document.querySelectorAll(".nav-item.nx-item"));function setAria(it,v){var b=it.querySelector(".nav-trigger");if(b)b.setAttribute("aria-expanded",v?"true":"false");}function reveal(it,on){var m=it.querySelector(".nx-mega");if(!m)return;if(on){m.style.setProperty("visibility","visible","important");m.style.setProperty("opacity","1","important");m.style.setProperty("pointer-events","auto","important");m.style.setProperty("transform","translateY(0) scale(1)","important");}else{m.style.removeProperty("visibility");m.style.removeProperty("opacity");m.style.removeProperty("pointer-events");m.style.removeProperty("transform");}}function ariaFromVis(it){if(mq.matches)return;var m=it.querySelector(".nx-mega");if(!m)return;var cs=getComputedStyle(m);setAria(it,cs.visibility!=="hidden"&&parseFloat(cs.opacity)>0.5&&cs.display!=="none");}function closeOthers(except){items.forEach(function(it){if(it!==except){reveal(it,false);if(!it.matches(":hover"))setAria(it,false);}});}items.forEach(function(item){var btn=item.querySelector(".nav-trigger");if(!btn)return;var mega=item.querySelector(".nx-mega");item.addEventListener("focusin",function(){if(mq.matches)return;closeOthers(item);});item.addEventListener("focusout",function(){if(mq.matches)return;setTimeout(function(){if(!item.contains(document.activeElement)){reveal(item,false);ariaFromVis(item);}},10);});["mouseenter","mouseleave"].forEach(function(ev){item.addEventListener(ev,function(){setTimeout(function(){ariaFromVis(item);},20);setTimeout(function(){ariaFromVis(item);},340);});});if(mega)mega.addEventListener("transitionend",function(){ariaFromVis(item);});});document.addEventListener("keydown",function(e){if(e.key!=="Escape"||mq.matches)return;items.forEach(function(item){if(item.contains(document.activeElement)){reveal(item,false);setAria(item,false);item.classList.add("kbesc");/*  : le focusin declenche par le retour du focus au declencheur venait de retirer .kbesc ; sans elle, :focus-within rouvrait le panneau alors que aria-expanded disait false */var b=item.querySelector(".nav-trigger");if(b)b.focus();}});});})();

try{(function(){
  var re=document.documentElement,dernier=-1,tid=0;
  function pile(){
    var vh=window.innerHeight||800,vw=window.innerWidth||360,bas=0;
    /* Sur les accueils FR/EN, #nav enveloppe la totalité des barres du haut ;
       le parcours complet force inutilement le style des sections hors écran. */
    var home=document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname),known=home&&document.getElementById('nav');
    var n=known?[known]:document.querySelectorAll('header,nav,div,section,aside'),i,e,c,h,t,r,cv=null;
    for(i=0;i<n.length;i++){
      e=n[i];

      if(cv&&cv.contains(e)){if(e.tagName!=='NAV'&&e.tagName!=='HEADER')continue;}else cv=null;
      c=getComputedStyle(e);
      if(!cv&&c.contentVisibility==='auto')cv=e;
      if(c.position!=='fixed'&&c.position!=='sticky')continue;
      if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)continue;
      if(c.pointerEvents==='none')continue;
      r=e.getBoundingClientRect();
      if(r.width<vw*0.6)continue;              /* pas une barre pleine largeur */
      /* Lot 120 (12 nov. 2026) : plafond 0,45 -> 0,25 de la hauteur. Un panneau colle de 25 a 45 % de l'ecran (boutique anglaise :
         « Your request », 377 px sur 844) n'est pas une barre d'en-tete : il portait le decalage d'ancre a 475 px. */
      h=r.height;if(h<12||h>vh*0.25)continue;  /* ni filet ni voile plein ecran, ni panneau colle */
      t=c.position==='fixed'?r.top:parseFloat(c.top);
      if(!isFinite(t)||t<-4||t>vh*0.4)continue;/* ne se colle pas en haut */
      if(t+h>bas)bas=t+h;
    }
    return Math.round(bas);
  }
  function pose(){
    var v=pile();if(v<=0||v===dernier)return;dernier=v;
    var val=(v+18)+'px',now=re.style.getPropertyValue('--et-anc')||getComputedStyle(re).getPropertyValue('--et-anc').trim();   /* 18 px d'air sous la barre */
    /* Rien si la valeur de depart (CSS) est deja la bonne : ecrire sur la racine fait recalculer toute la page. */
    if(now!==val)re.style.setProperty('--et-anc',val);
  }
  function differe(){clearTimeout(tid);tid=setTimeout(pose,120);}
  differe();
  addEventListener('load',differe);
  addEventListener('resize',differe,{passive:true});
  addEventListener('orientationchange',differe,{passive:true});
  if(window.ResizeObserver){var ro=new ResizeObserver(differe);
    var b=document.querySelector('#nav,header');if(b)ro.observe(b);}
  // Load and ResizeObserver already schedule the anchor offset refresh.
})();}catch(e){}

try{(function(){var o=[];
 addEventListener('beforeprint',function(){try{o=[];
   Array.prototype.forEach.call(document.querySelectorAll('details:not([open])'),function(d){o.push(d);d.open=true});
 }catch(e){}});
 addEventListener('afterprint',function(){try{o.forEach(function(d){d.open=false});o=[];}catch(e){}});
})();}catch(e){}

try{(function(){
 var b=document.body;if(!b||!window.MutationObserver)return;
 var n=document.getElementById('navLinks'),k=null;
 var mo=new MutationObserver(sync);
 if(n)mo.observe(n,{attributes:true,attributeFilter:['class']});
 function sync(){
  var c=document.getElementById('ckn');
  if(c&&c!==k){k=c;mo.observe(k,{attributes:true,attributeFilter:['class']});}
  var t=[];
  if(n&&n.classList.contains('open'))t.push('navopen');
  if(c&&c.classList.contains('show'))t.push('cknshow');
  var v=t.join(' ');
  if((b.getAttribute('data-etui')||'')!==v){if(v)b.setAttribute('data-etui',v);else b.removeAttribute('data-etui');}
 }
 new MutationObserver(sync).observe(b,{childList:true});
 sync();
})();}catch(e){}



try{(function(){
  var u=document.querySelector('.nx-util-in');if(!u)return;
  /* Lot 124 : en-tête minimaliste, pas de raccourci « 90 secondes » */
  if(document.querySelector('#nav[data-et-header="minimal"]'))return;
  if(u.querySelector('[data-et-short="essentiel"],a[href="/en-bref"],a[href="/en-bref-en"]'))return;
  var lang=(document.documentElement.getAttribute('lang')||'fr').slice(0,2);
  var a=document.createElement('a');
  a.setAttribute('data-et-short','essentiel');
  if(lang==='en'){a.href='/en-bref-en';a.textContent='In brief';a.setAttribute('aria-label','EnerTchad in brief');}
  else if(lang==='ar'){a.href='/ar';a.textContent='لمحة';a.setAttribute('aria-label','لمحة عن EnerTchad');}
  else{a.href='/en-bref';a.textContent='En bref';a.setAttribute('aria-label','EnerTchad en bref');}

  var links=u.querySelectorAll('a');u.insertBefore(a,links[2]||null);
})()}catch(e){}

/* Lot 102 (choix du DG, 2 nov. 2026) ; seuil ramené à 1 241 px au lot 127 (cinq liens) : à partir de 1 241 px la barre utilitaire est masquée (allege-2026.css) et ses
   liens de langue (FR · EN, ع), le raccourci « 90 secondes » et l'appel à l'action rejoignent la droite de la barre
   principale (.nx-cta, avant le bouton du menu), classe nx-fused. En dessous, ils reprennent leur place d'origine
   (voisin de droite mémorisé, remise dans l'ordre inverse). Un seul exemplaire de chaque lien dans la page. */
try{(function(){
  var mq=window.matchMedia&&matchMedia('(min-width:1241px)');if(!mq)return;
  var moved=[];
  function place(){
    var u=document.querySelector('#nav .nx-util-in'),c=document.querySelector('#nav .nx-cta'),tog=document.getElementById('navTog');
    if(!u||!c)return;
    if(mq.matches){
      if(moved.length)return;
      ['[data-et-short="essentiel"],a[href="/en-bref"],a[href="/en-bref-en"]','.nx-lang','.nx-langx','.nx-invest'].forEach(function(sel){
        var a=u.querySelector(sel);if(!a)return;
        moved.push({a:a,next:a.nextSibling,tab:a.getAttribute('tabindex')});
        a.removeAttribute('tabindex');a.classList.add('nx-fused');c.insertBefore(a,tog&&tog.parentNode===c?tog:null);
      });
    }else{
      while(moved.length){var m=moved.pop();m.a.classList.remove('nx-fused');if(m.tab!==null)m.a.setAttribute('tabindex',m.tab);u.insertBefore(m.a,m.next&&m.next.parentNode===u?m.next:null)}
    }
  }
  place();
  if(mq.addEventListener)mq.addEventListener('change',place);else if(mq.addListener)mq.addListener(place);
})()}catch(e){}


try{(function(){
 function go(){
  var f=document.querySelector('footer.pft');if(!f||f.classList.contains('pft-acc'))return;
  var cols=f.querySelectorAll('.foot-col');if(!cols.length)return;
  var mq=window.matchMedia?matchMedia('(max-width:900px)'):null,items=[];
  [].forEach.call(cols,function(c,i){
   var h=c.querySelector('h3');if(!h)return;
   var p=document.createElement('div');p.className='pft-acc-panel';p.id='pft-acc-'+i;
   [].slice.call(c.children).forEach(function(x){if(x!==h)p.appendChild(x)});
   c.appendChild(p);
   var b=document.createElement('button');b.type='button';b.className='pft-acc-btn';b.setAttribute('aria-controls',p.id);
   b.innerHTML='<span></span><i aria-hidden="true"></i>';b.firstChild.textContent=h.textContent;
   h.textContent='';h.appendChild(b);
   b.addEventListener('click',function(){if(!mq||!mq.matches)return;var o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o?'true':'false');p.hidden=!o});
   items.push([b,p]);
  });
  function sync(){var m=mq&&mq.matches;items.forEach(function(x){x[0].setAttribute('aria-expanded',m?'false':'true');x[1].hidden=!!m;if(m)x[0].removeAttribute('tabindex');else x[0].setAttribute('tabindex','-1')})}
  sync();if(mq){if(mq.addEventListener)mq.addEventListener('change',sync);else if(mq.addListener)mq.addListener(sync)}
  f.classList.add('pft-acc');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})()}catch(e){}


(function(){if(document.querySelector('script[src*="/assets/chrome/audience-consent.js"]'))return;/* lot 104 : déjà mis en tête de page à l'export (earlyConsent) */var s=document.createElement("script");s.src="/assets/chrome/audience-consent.js?v=20261008";s.defer=true;document.head.appendChild(s)})();


;(function(){try{
 var nav=document.getElementById('nav');if(!nav||!nav.classList.contains('nx'))return;
 var mq=window.matchMedia('(min-width:1241px) and (hover:hover)');
 var items=[].slice.call(nav.querySelectorAll('.nav-links > .nav-item'));if(!items.length)return;
 var cur=null,tOpen=0,tClose=0,OPEN=160,CLOSE=280;
 function mega(it){return it.querySelector('.nx-mega')}
 function show(it){var m=mega(it);if(m){m.style.visibility='visible';m.style.opacity='1';m.style.transform='translateY(0)'}}
 function hide(it){var m=mega(it);if(m){m.style.visibility='hidden';m.style.opacity='0';m.style.pointerEvents='none';m.style.transition='none'}}
 function reset(it){var m=mega(it);if(m){['visibility','opacity','transform','pointer-events','transition'].forEach(function(k){m.style.removeProperty(k)})}}
 function aria(it,v){var b=it.querySelector('.nav-trigger');if(b&&!it.classList.contains('open')&&!it.matches(':focus-within'))b.setAttribute('aria-expanded',v?'true':'false')}
 function activate(it){if(cur&&cur!==it){reset(cur);aria(cur,false)}cur=it;reset(it);aria(it,true)}
 items.forEach(function(it){
  it.addEventListener('mouseenter',function(){if(!mq.matches)return;clearTimeout(tClose);clearTimeout(tOpen);
   if(cur===it){reset(it);return}
   if(!cur||!cur.matches(':hover')&&!cur.querySelector('.nx-mega[style*="visible"]')){activate(it);return}
   hide(it);show(cur);aria(it,false);
   tOpen=setTimeout(function(){if(it.matches(':hover'))activate(it);else reset(it)},OPEN)});
  it.addEventListener('mouseleave',function(){if(!mq.matches)return;
   if(cur===it){show(it);clearTimeout(tClose);tClose=setTimeout(function(){if(!it.matches(':hover')){reset(it);aria(it,false);if(cur===it)cur=null}},CLOSE)}
   else reset(it)});
  it.addEventListener('focusin',function(){reset(it)});
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){clearTimeout(tClose);clearTimeout(tOpen);items.forEach(reset);cur=null}});
}catch(e){}})();


(function(){
  var mq=window.matchMedia('(max-width:1240px)');
  document.addEventListener('keydown',function(e){
    if(e.key!=='Tab'||!mq.matches)return;
    var t=document.getElementById('navTog'),n=document.getElementById('nav');
    if(!t||!n||t.getAttribute('aria-expanded')!=='true')return;
    var f=[].slice.call(n.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){
      var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';});
    if(!f.length)return;
    var i=f.indexOf(document.activeElement);
    if(e.shiftKey){if(i<=0){e.preventDefault();f[f.length-1].focus();}}
    else if(i===-1||i===f.length-1){e.preventDefault();f[0].focus();}
  });
})();

(function(){var b=document.getElementById('nezBar'),m=document.getElementById('nxm-b'),t=b&&b.querySelector('a[href^="/nos-activites"]');if(!t||!m)return;var d=document.createElement('div'),s=document.createElement('div'),h=document.createElement('div'),q=document.createElement('button'),g=document.createElement('nav');g.setAttribute('aria-label',document.documentElement.lang=='en'?'Activities':'Nos activités'),k={},n=m.querySelector('.nxh');d.id='nezDim';s.id='nezSheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','nezSheetT');h.className='nzs-h';h.innerHTML='<b id="nezSheetT"></b>';h.firstChild.textContent=n?n.textContent:t.textContent.trim();q.type='button';q.className='nzs-x';q.setAttribute('aria-label',document.documentElement.lang=='en'?'Close':'Fermer');q.textContent='✕';h.appendChild(q);s.appendChild(h);s.appendChild(g);[].forEach.call(m.querySelectorAll('a[href]:not(.pn-feat)'),function(a){var r=a.getAttribute('href'),x=a.querySelector('strong,b'),y=a.querySelector('em'),l=document.createElement('a');if(k[r])return;k[r]=1;l.href=r;l.textContent=(x||a).textContent.replace(/\s*→\s*$/,'').trim();a.classList.contains('pn-all')&&(l.className='nzs-all');if(y){x=document.createElement('small');x.textContent=y.textContent;l.appendChild(x)}g.appendChild(l)});d.hidden=s.hidden=true;document.body.appendChild(d);document.body.appendChild(s);t.setAttribute('aria-controls','nezSheet');function c(o){d.hidden=s.hidden=!o;t.setAttribute('aria-expanded',!!o);b.classList.toggle('nz-open',!!o);document.documentElement.classList.toggle('nz-lock',!!o)}function p(){var y=b.getBoundingClientRect().top;s.style.top=y/2+'px';s.style.maxHeight=y-32+'px'}c(0);t.addEventListener('click',function(e){if(getComputedStyle(b).display=='none')return;e.preventDefault();if(!s.hidden)return c(0);p();c(1);(e.detail?s:g.firstChild).focus()});s.tabIndex=-1;q.addEventListener('click',function(){c(0);t.focus()});d.addEventListener('click',function(){c(0)});addEventListener('keydown',function(e){e.key=='Escape'&&!s.hidden&&(c(0),t.focus())});var w=innerWidth;addEventListener('resize',function(){s.hidden||p();innerWidth!=w&&(w=innerWidth,c(0))})})();


try{(function(){
  var mq=window.matchMedia('(min-width:1241px)');
  [].forEach.call(document.querySelectorAll('#navLinks .nav-item>.nav-trigger'),function(btn){
    btn.removeAttribute('aria-haspopup');
    btn.addEventListener('keydown',function(e){
      if(e.key!=='ArrowDown'||!mq.matches)return;
      var item=btn.closest('.nav-item'),m=item&&item.querySelector('.nx-mega');if(!m)return;
      e.preventDefault();
      if(!item.classList.contains('open'))btn.click();
      var a=m.querySelector('a[href]');if(a)a.focus();
    });
  });
})();}catch(e){}

try{document.addEventListener('focusin',function(e){
  var t=e.target,p=t&&t.parentElement;
  while(p&&p!==document.body){
    var o=getComputedStyle(p).overflowX;
    if((o==='auto'||o==='scroll')&&p.scrollWidth>p.clientWidth){
      var r=t.getBoundingClientRect(),c=p.getBoundingClientRect();
      if(r.right>c.right)p.scrollLeft+=r.right-c.right+16;
      else if(r.left<c.left)p.scrollLeft-=c.left-r.left+16;
      return;
    }
    p=p.parentElement;
  }
},true);}catch(e){}



try{(function(){
 var u=document.querySelector('.nx-util-in');if(!u||u.getAttribute('role')==='toolbar')return;
 var lang=(document.documentElement.getAttribute('lang')||'fr').slice(0,2);
 u.setAttribute('role','toolbar');
 u.setAttribute('aria-label',lang==='en'?'Quick links':(lang==='ar'?'روابط سريعة':'Accès rapides'));
 function items(){return [].filter.call(u.querySelectorAll('a[href]'),function(a){return a.getClientRects().length>0})}
 var cur=null;
 function set(t){var l=items();if(!l.length)return;if(l.indexOf(t)<0)t=(cur&&l.indexOf(cur)>-1)?cur:l[0];cur=t;
  [].forEach.call(u.querySelectorAll('a[href]'),function(a){a.tabIndex=(a===t)?0:-1})}
 set(null);
 u.addEventListener('focusin',function(e){var a=e.target.closest?e.target.closest('a[href]'):null;if(a&&u.contains(a))set(a)});
 u.addEventListener('keydown',function(e){
  var l=items(),i=l.indexOf(document.activeElement);if(i<0)return;
  var rtl=getComputedStyle(u).direction==='rtl',k=e.key,j=-1;
  if(k==='ArrowRight')j=rtl?i-1:i+1;else if(k==='ArrowLeft')j=rtl?i+1:i-1;else if(k==='Home')j=0;else if(k==='End')j=l.length-1;else return;
  e.preventDefault();j=(j+l.length)%l.length;set(l[j]);l[j].focus();
 });
 var t=null;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){set(cur)},150)});
})()}catch(e){}
/* et-mobile-focus:start */
(function(factory){var api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else api.bind(document);})(function(){
 function cycle(event,sheet,active){
  if(sheet.hidden||event.key!=='Tab')return;
  var items=Array.prototype.filter.call(sheet.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'),function(el){return el.getClientRects().length;});
  if(!items.length){event.preventDefault();sheet.focus();return;}
  var first=items[0],last=items[items.length-1];
  if(event.shiftKey&&(active===first||active===sheet)){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(active===last||active===sheet)){event.preventDefault();first.focus();}
 }
 function bind(doc){
  var sheet=doc.getElementById('nezSheet'),dim=doc.getElementById('nezDim');
  if(!sheet)return;
  sheet.addEventListener('keydown',function(e){cycle(e,sheet,doc.activeElement);});
  if(dim)dim.addEventListener('click',function(){var trigger=doc.querySelector('[aria-controls="nezSheet"]');if(trigger)trigger.focus();});
 }
 return {cycle:cycle,bind:bind};
});
/* et-mobile-focus:end */

/* 21 novembre 2026 (décision du DG) : panneau « Activités » de l'en-tête (lib/main-nav.js). Le bouton voisin du lien est révélé ici :
   sans JavaScript, « Activités » reste un simple lien. À partir de 1 241 px : ouverture au survol et au clic, fermeture par Échap, clic
   ailleurs ou sortie du focus. Dans le tiroir mobile : accordéon au clic. */
;(function(){try{
  var items=document.querySelectorAll('#nav [data-et-sub]');if(!items.length)return;
  var wide=window.matchMedia('(min-width:1241px)');
  /* Survol : seuls les pointeurs souris ouvrent le panneau (pointerType), le toucher passe par le bouton. La requête (hover:hover)
     n'est pas fiable (fausse en QA de CI, et sur des portables tactiles) : elle n'est pas utilisée. */
  [].forEach.call(items,function(item){
    var btn=item.querySelector('.et-sub-tog'),panel=item.querySelector('.et-sub'),timer=0,byHover=false;
    if(!btn||!panel)return;
    btn.hidden=false;
    function set(open){if(open&&wide.matches){[].forEach.call(items,function(other){if(other===item)return;var b=other.querySelector('.et-sub-tog'),p=other.querySelector('.et-sub');if(b)b.setAttribute('aria-expanded','false');if(p)p.hidden=true;});}btn.setAttribute('aria-expanded',open?'true':'false');panel.hidden=!open;if(!open)byHover=false;}
    btn.addEventListener('click',function(){
      if(!panel.hidden&&byHover){byHover=false;return;}
      set(panel.hidden);
    });
    item.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!panel.hidden){set(false);btn.focus();e.stopPropagation();}
    });
    item.addEventListener('focusout',function(e){if(wide.matches&&!item.contains(e.relatedTarget))set(false);});
    document.addEventListener('click',function(e){if(wide.matches&&!panel.hidden&&!item.contains(e.target))set(false);});
    item.addEventListener('pointerenter',function(e){
      if(!wide.matches||e.pointerType!=='mouse')return;clearTimeout(timer);
      if(panel.hidden){set(true);byHover=true;}
    });
    item.addEventListener('pointerleave',function(e){
      if(!wide.matches||e.pointerType!=='mouse')return;clearTimeout(timer);
      timer=setTimeout(function(){if(!item.contains(document.activeElement)||byHover)set(false);},180);
    });
    if(wide.addEventListener)wide.addEventListener('change',function(){set(false);});
  });
}catch(e){}})();
/* Barre mobile du bas (#nezBar) : masquée quand on descend, rendue quand on remonte, près du haut ou du pied de page, ou au focus
   clavier ; masquée tant que le menu est ouvert (QA mobile du 27 novembre 2026, décision du DG). */
/* et-home-scroll-bottom:start */
;(function(){try{
  var bar=document.getElementById('nezBar');if(!bar)return;
  var home=(document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname))||
    /^\/nos-activites(?:-en)?(?:\.html)?\/?$/.test(location.pathname);
  var navEntry=home&&window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  /* No geometry read at startup of Signature or the FR/EN segment overviews. A new visit
     starts at 0; restoration/fragment navigation is initialized on the
     first observed position, without treating restoration as a user scroll. */
  var newTop=!!(navEntry&&navEntry.type==='navigate'&&!location.hash);
  var tog=document.getElementById('navTog'),last=home?(newTop?0:null):(window.scrollY||0),hid=false,tick=false;
  var footer=document.querySelector('footer');
  var open=function(){return !!tog&&tog.getAttribute('aria-expanded')==='true';};
  var nearFooter=function(){return footer?footer.getBoundingClientRect().top<=window.innerHeight+120:
    document.documentElement.scrollHeight-(window.scrollY||0)-window.innerHeight<=120;};
  var set=function(h){if(h===hid)return;hid=h;bar.classList.toggle('nez-cache',h);};
  var refresh=function(){var y=window.scrollY||0;
    if(open())set(true);else if(last===null||y<120||y<last-6||nearFooter())set(false);else if(y>last+6)set(true);
    last=y;};
  window.addEventListener('scroll',function(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){tick=false;refresh();});
  },{passive:true});
  var menuOpen=open();
  if(tog&&window.MutationObserver)new MutationObserver(function(){
    var current=open();
    /* Multiple startup scripts may write aria-expanded=false again. On
       Signature it is not a menu transition and needs no geometry read. */
    if(home&&!current&&!menuOpen)return;
    menuOpen=current;last=window.scrollY||0;set(current);
  }).observe(tog,{attributes:true,attributeFilter:['aria-expanded']});
  bar.addEventListener('focusin',function(){set(false);});
  window.addEventListener('resize',refresh);
  /* Fresh home visits need no initial geometry; restored/fragment visits
     reconcile after paint. Scroll, focus, resize and menu handlers remain active. */
  var pending=false;
  var afterPaint=function(){if(pending)return;pending=true;requestAnimationFrame(function(){setTimeout(function(){pending=false;refresh()},0)})};
  window.addEventListener('pageshow',home?function(e){
    if(!newTop||location.hash||(e&&e.persisted)){
      if((e&&e.persisted)||(newTop&&location.hash))last=null;
      afterPaint();
    }
  }:refresh);
  if(!home||!newTop)afterPaint();
}catch(e){}})();
/* et-home-scroll-bottom:end */

/* 15 decembre 2026 (QA des pages lourdes) : arrivee sur une ancre. Le navigateur vise l'ancre pendant le chargement, puis les
   feuilles differees s'appliquent APRES l'evenement « load » : la page s'allonge au-dessus et le titre vise sort de l'ecran
   (releve en ligne a 1440 px : 139 arrivees sur 1 200 posees entre 450 et 2 326 px du haut, dont tous les communiques).
   Tant que le visiteur n'a touche a rien, la cible est reposee a sa place a chaque changement de hauteur de la page,
   pendant 6 s apres « load », 12 fois au plus. Adresses a filtre (#cle=valeur) laissees de cote. */
(function(){try{
  var h=location.hash;if(!h||h.length<2||h.indexOf('=')>-1)return;
  var id;try{id=decodeURIComponent(h.slice(1));}catch(e){return;}
  var re=document.documentElement,fini=false,n=0,raf=0,ro=null;
  function fin(){fini=true;if(ro)ro.disconnect();}
  ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){window.addEventListener(ev,fin,{passive:true,once:true});});
  function aligne(){
    raf=0;if(fini)return;
    var t=document.getElementById(id);if(!t)return;
    var veut=(parseFloat(getComputedStyle(re).scrollPaddingTop)||0)+(parseFloat(getComputedStyle(t).scrollMarginTop)||0);
    if(Math.abs(t.getBoundingClientRect().top-veut)<=24)return;
    if(++n>12){fin();return;}
    re.style.scrollBehavior='auto';t.scrollIntoView({block:'start'});re.style.scrollBehavior='';
  }
  function plan(){if(!raf&&!fini)raf=requestAnimationFrame(aligne);}
  if(window.ResizeObserver&&document.body){ro=new ResizeObserver(plan);ro.observe(document.body);}
  window.addEventListener('load',function(){plan();setTimeout(fin,6000);});
}catch(e){}})();
