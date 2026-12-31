/* dedoublonnage v2 */
(function(){if(matchMedia("(hover:none)").matches)return;var sel=".pcard,.card-m,.cp-card,.voie-card,.fam-card,.esg-card,.app-card,.site,.divc",raf=0;addEventListener("pointermove",function(e){if(raf)return;raf=requestAnimationFrame(function(){raf=0;var el=e.target.closest&&e.target.closest(sel);if(!el)return;var r=el.getBoundingClientRect();el.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");el.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");});},{passive:true});})();
;
(function(){if(/(^\/$|\/index(-en)?(\.html)?$)/.test(location.pathname))return;var b=document.getElementById("homeFab");if(!b)return;addEventListener("scroll",(function(){var q=0;return function(){if(!q){q=1;requestAnimationFrame(function(){q=0;b.classList.toggle("show",scrollY>360);});}};})(),{passive:true});})();
;
(function(){var t=[].slice.call(document.querySelectorAll('.nav-trigger')).filter(function(x){return x.textContent.trim().indexOf('Activités')===0})[0];if(!t)return;t.style.cursor='pointer';t.addEventListener('click',function(e){if(!matchMedia('(min-width:1241px)').matches)return;var l=document.querySelector('.nav-links a[href*="poles"]');if(!l)return;e.preventDefault();var loc=document.getElementById('poles');if(loc){loc.scrollIntoView({behavior:'smooth'});history.replaceState(null,'','#poles');}else{location.href=l.getAttribute('href');}});})();
;
try{
/* Curseurs : remplissage progressif de la piste + reprise de l'accent par curseur */
(function(){
  function rng(r){
    var ac=r.style.accentColor||''; if(ac) r.style.setProperty('--rng',ac);
    function fill(){var mn=+r.min||0,mx=+r.max||100,v=+r.value;var p=mx>mn?(v-mn)/(mx-mn)*100:0;r.style.setProperty('--p',p.toFixed(2)+'%');}
    r.addEventListener('input',fill); fill();
  }
  document.querySelectorAll('input[type=range]').forEach(rng);
})();

}catch(_e){/* section absente sur cette page */}
;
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
;
/* et-scroll-progress:start */
try{(function(){
  var p=document.getElementById('nezProg');if(!p)return;
  var home=document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname);
  var nav=home&&window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var fresh=!!(nav&&nav.type==='navigate'&&!location.hash),q=false;
  function upd(){
    var d=document.documentElement,s=scrollY||d.scrollTop,m=s>0?d.scrollHeight-innerHeight:0;
    p.style.width=(m>0?Math.min(100,100*s/m):0)+'%';q=false;
  }
  function queue(){if(!q){q=true;requestAnimationFrame(upd);}}
  addEventListener('scroll',queue,{passive:true});
  // The stylesheet already defines width:0. Only measure real scroll positions.
  if(!fresh)upd();
  if(home)addEventListener('pageshow',function(e){if(!fresh||location.hash||(e&&e.persisted))queue();});
})();}catch(_e){}
/* et-scroll-progress:end */
;
try{(function(){var bar=document.getElementById('nezBar');if(!bar)return;var links=[].slice.call(bar.querySelectorAll('a[href^="#"]'));var map={};links.forEach(function(a){var id=a.getAttribute('href').slice(1);var el=document.getElementById(id);if(el)map[id]=a;});var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('nz-on');a.removeAttribute('aria-current');});var a=map[e.target.id];if(a){a.classList.add('nz-on');a.setAttribute('aria-current','true');}}});},{rootMargin:'-30% 0px -55% 0px'});Object.keys(map).forEach(function(id){io.observe(document.getElementById(id));});})();
}catch(_e){/* section absente sur cette page */}
;
try{(function(){var red=matchMedia('(prefers-reduced-motion: reduce)').matches;var prevCxl=null;
/* Ch253 — recalage d'ancre, version qui ne coupe plus le geste.
   L'ancienne boucle forcait scrollIntoView a intervalle fixe : elle teleportait la
   page au milieu du defilement doux (le glissement emet des evenements scroll en
   continu), et pendant sa fenetre d'armement elle avalait les defilements faits a
   l'ascenseur. Regles nouvelles : (1) on ne corrige jamais tant que la page a
   defile dans les 180 dernieres millisecondes — un glissement en cours n'est donc
   jamais coupe, la correction attend l'accalmie ; (2) tout defilement externe
   apres une correction annule ; (3) la fenetre totale est bornee a 2,6 s. */
function settle(id,pre){if(prevCxl)prevCxl();var el=document.getElementById(id);if(!el)return;var H=document.documentElement,pv=H.style.scrollBehavior;var stop=false;var lastTarget=null;var armT=performance.now();var lastScrollT=0;
function cxl(){stop=true;H.style.scrollBehavior=pv;removeEventListener('scroll',onScr);}
prevCxl=cxl;
function onScr(){lastScrollT=performance.now();var y=window.scrollY||0;if(lastTarget!==null&&Math.abs(y-lastTarget)>2){cxl();}}
addEventListener('wheel',cxl,{passive:true,once:true});addEventListener('touchstart',cxl,{passive:true,once:true});addEventListener('keydown',cxl,{once:true});addEventListener('pointerdown',cxl,{passive:true,once:true});addEventListener('scroll',onScr,{passive:true});
var tries=0;var last=null;function step(){if(stop)return;var now=performance.now();if(now-armT>2600){cxl();return;}
if(now-lastScrollT<180){setTimeout(step,120);return;}
var t=el.getBoundingClientRect().top;
if(Math.abs(t)<=28){cxl();return;}
if(last!==null&&Math.abs(t-last)<2){cxl();return;}
last=t;
if(tries>=4){cxl();return;}
tries++;H.style.scrollBehavior='auto';el.scrollIntoView({block:'start'});lastTarget=window.scrollY||0;setTimeout(step,220);}
setTimeout(step,red?60:250);}
addEventListener('hashchange',function(){var id=location.hash.slice(1);if(id)settle(id,0);});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href').slice(1);if(id)settle(id,250);},true);
if(location.hash.length>1){setTimeout(function(){settle(location.hash.slice(1),1500);},300);}})();
}catch(_e){/* section absente sur cette page */}
;
try{(function(){function openIt(id){var el=document.getElementById(id);if(!el)return;var d=el.querySelector('details.atl-d');if(d)d.open=true;}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#atl-"]');if(a)openIt(a.getAttribute('href').slice(1));},true);if(/^#atl-/.test(location.hash))openIt(location.hash.slice(1));addEventListener('hashchange',function(){if(/^#atl-/.test(location.hash))openIt(location.hash.slice(1));});})();
}catch(_e){/* section absente sur cette page */}
;
try{(function(){var ultras=Array.prototype.slice.call(document.querySelectorAll('.nav-item-ultra'));ultras.forEach(function(it){var tr=it.querySelector('.nav-trigger');if(!tr)return;function setX(v){tr.setAttribute('aria-expanded',v?'true':'false');it.classList.toggle('kbopen',v);}it._setX=setX;tr.addEventListener('click',function(e){if(window.matchMedia('(max-width:1240px)').matches)return;e.preventDefault();var open=!it.classList.contains('kbopen');ultras.forEach(function(o){o!==it&&o._setX&&o._setX(false);});setX(open);});it.addEventListener('focusout',function(){setTimeout(function(){if(!it.contains(document.activeElement))setX(false);},10);});});document.addEventListener('keydown',function(e){if(e.key==='Escape')ultras.forEach(function(it){if(it.contains(document.activeElement)){var t=it.querySelector('.nav-trigger');t&&t.focus();}it._setX&&it._setX(false);});});document.addEventListener('click',function(e){ultras.forEach(function(it){if(!it.contains(e.target))it._setX&&it._setX(false);});});})();
}catch(_e){/* section absente sur cette page */}
;
try{(function(){var items=[].slice.call(document.querySelectorAll('.nav-item-mini'));items.forEach(function(it){var tr=it.querySelector('.nav-trigger');if(!tr)return;function setX(v){tr.setAttribute('aria-expanded',v?'true':'false');it.classList.toggle('kbopen',v);}it.addEventListener('mouseenter',function(){setX(true);});it.addEventListener('mouseleave',function(){setX(false);});tr.addEventListener('click',function(e){e.preventDefault();setX(!it.classList.contains('kbopen'));});it.addEventListener('focusout',function(){setTimeout(function(){if(!it.contains(document.activeElement))setX(false);},10);});});document.addEventListener('keydown',function(e){if(e.key==='Escape')items.forEach(function(it){if(it.contains(document.activeElement)){var f=it.querySelector('.nav-trigger');f&&f.focus();}it.classList.remove('kbopen');var t=it.querySelector('.nav-trigger');t&&t.setAttribute('aria-expanded','false');});});document.addEventListener('click',function(e){items.forEach(function(it){if(!it.contains(e.target)){it.classList.remove('kbopen');var t=it.querySelector('.nav-trigger');t&&t.setAttribute('aria-expanded','false');}});});})();
}catch(_e){/* section absente sur cette page */}
;
try{
(function(){
  var fine=window.matchMedia('(pointer:fine)').matches;
  var calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(fine&&!calm){
    /* spotlight doré sur les liens des méga-panneaux */
    document.querySelectorAll('.mu-col>a,.mu-feat').forEach(function(c){
      c.addEventListener('pointermove',function(e){
        var r=c.getBoundingClientRect();
        c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');
        c.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');
      });
    });
    /* CTA magnétique (rayon court, retour doux) */
    var mag=document.querySelector('.nav-cta .btn-p');
    if(mag){
      mag.addEventListener('pointermove',function(e){
        var r=mag.getBoundingClientRect();
        var dx=(e.clientX-(r.left+r.width/2))/r.width, dy=(e.clientY-(r.top+r.height/2))/r.height;
        mag.style.transform='translate('+(dx*6).toFixed(1)+'px,'+(dy*4).toFixed(1)+'px)';
      });
      mag.addEventListener('pointerleave',function(){mag.style.transform='';});
    }
  }
  /* et-secondary-ring:start */
  /* anneau de progression sur toTop */
  (function(){
    var tt=document.getElementById('toTop');
    if(!tt||tt.querySelector('.ring'))return;
    var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('class','ring');s.setAttribute('viewBox','0 0 52 52');
    s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
    s.innerHTML='<circle cx="26" cy="26" r="24"/>';
    tt.appendChild(s);
    var c=s.querySelector('circle'),L=151,tk=false;
    c.style.strokeDashoffset=L.toFixed(1);
    var home=document.body.classList.contains('hm')&&/^(?:\/|\/index(?:-en)?(?:\.html)?)$/.test(location.pathname);
    var nav=home&&window.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
    var fresh=!!(nav&&nav.type==='navigate'&&!location.hash);
    function up(){
      var y=scrollY,max=y>0?document.documentElement.scrollHeight-innerHeight:0;
      var p=max>0?Math.min(1,y/max):0;
      c.style.strokeDashoffset=(L*(1-p)).toFixed(1);
    }
    function queue(){if(!tk){tk=true;requestAnimationFrame(function(){up();tk=false;});}}
    addEventListener('scroll',queue,{passive:true});
    // The hidden ring starts empty. Reconcile actual scrolling and restored
    // positions; no full-page layout read on a new Signature visit.
    if(!fresh)requestAnimationFrame(function(){setTimeout(up,0)});
    if(home)addEventListener('pageshow',function(e){if(!fresh||location.hash||(e&&e.persisted))queue();});
  })();
  /* et-secondary-ring:end */
})();

}catch(_e){/* section absente sur cette page */}
;
try{
(function(){
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var h1s=document.querySelectorAll('.hx-h1');if(!h1s.length)return;
  var wi=0;
  function split(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(ch){
      if(ch.nodeType===3){
        var frag=document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(function(tok){
          if(!tok)return;
          if(/^\s+$/.test(tok)){frag.appendChild(document.createTextNode(tok));return;}
          var s=document.createElement('span');s.className='w';s.style.setProperty('--wi',wi++);s.textContent=tok;
          frag.appendChild(s);
        });
        node.replaceChild(frag,ch);
      } else if(ch.nodeType===1&&ch.tagName!=='BR'&&ch.tagName!=='EM'){split(ch);}
    });
  }
  h1s.forEach(function(h1){wi=0;split(h1);});
})();

}catch(_e){/* section absente sur cette page */}
