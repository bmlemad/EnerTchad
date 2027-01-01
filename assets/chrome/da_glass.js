/* Motif Tchad - couche de fond commune du site (12 decembre 2026, choix du DG : « oui »).
   Remplace le canvas Ch544 (rubans et particules, jugés interchangeables) par un motif propre a EnerTchad :
   contour du Tchad (Natural Earth 1:50m, domaine public, via le paquet world-atlas), isolignes decoratives
   (elles ne representent ni le relief reel ni la geologie), Cameroun en pointille, corridor Douala-N'Djamena
   ; bassins de Doba, Bongor et du Lac Tchad et champs repris de la carte de l Atlas (atlas/carte.html,
   reperes indicatifs ; generateur : boite englobante du Tchad). Traces stylises, non cartographiques. Pas de reseaux futurs.
   SVG (motif-tchad.svg) charge puis insere en ligne pour que le theme (et-plight) s applique ; styles dans verre-2026.css.
   Motif fixe depuis le 14 decembre 2026 : plus aucune animation (l oleoduc Doba-Kribi, reserve a l Atlas, est retire).
   L adresse du SVG porte ?v= : le fichier est servi avec max-age=3600 et stale-while-revalidate=86400 ; changer ce
   parametre a chaque modification du SVG, sinon les navigateurs gardent l ancien trace jusqu a 25 h. */
(function(){
if(document.getElementById('uni544'))return;
var d=document.createElement('div');d.id='uni544';d.className='et-motif';d.setAttribute('aria-hidden','true');
fetch('/assets/chrome/motif-tchad.svg?v=20261214').then(function(r){return r.ok?r.text():''}).then(function(t){if(t.indexOf('<svg')===0)d.innerHTML=t}).catch(function(){});
document.body.prepend(d);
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
