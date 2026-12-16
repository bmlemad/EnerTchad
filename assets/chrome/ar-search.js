/* Recherche des pages arabes (décision du DG du 5 décembre 2026).
   Bouton « بحث » de l'en-tête (#arh-srch, posé au build par lib/ar-nav.js) : ouvre la boîte #arh-sd,
   charge assets/data/recherche-ar.json au premier usage et cherche dans les titres, mots-clés et descriptions.
   Comparaison sans voyelles brèves ni tatwil, alif/ya/ta marbuta normalisés, chiffres arabes ramenés aux chiffres latins.
   Toujours un lien de repli vers la recherche française (/recherche#q=…). Échap ferme et rend le focus au bouton. */
(function () {
  var btn = document.getElementById('arh-srch'), dlg = document.getElementById('arh-sd');
  if (!btn || !dlg) return;
  var inp = dlg.querySelector('input'), list = dlg.querySelector('ol'), stat = dlg.querySelector('[role=status]'),
      fr = dlg.querySelector('.arh-sd-fr'), shut = dlg.querySelector('.arh-sd-x'), data = null, loading = null;
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[آأإٱ]/g, 'ا')
      .replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[«»"'’،؛.,:;!?()\[\]—–-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch('/assets/data/recherche-ar.json').then(function (r) { return r.json(); }).then(function (d) {
      data = d.map(function (e) { return { e: e, t: norm(e.t), k: norm(e.k), d: norm(e.d), s: norm(e.s) }; }); return data;
    }).catch(function () { data = []; return data; });
    return loading;
  }
  function score(x, words) {
    var n = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], hit = 0;
      if (x.t.indexOf(w) >= 0) hit = 6; else if (x.k.indexOf(w) >= 0) hit = 4; else if (x.d.indexOf(w) >= 0) hit = 2; else if (x.s.indexOf(w) >= 0) hit = 1;
      if (!hit) return 0;
      n += hit;
    }
    return n + (x.e.u.indexOf('#') < 0 ? 1 : 0);
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var q = inp.value, words = norm(q).split(' ').filter(function (w) { return w.length > 1; });
    fr.href = '/recherche' + (q.trim() ? '#q=' + encodeURIComponent(q.trim()) : '');
    if (!words.length) { list.innerHTML = ''; stat.textContent = ''; return; }
    load().then(function (d) {
      if (norm(inp.value) !== norm(q)) return;
      var res = d.map(function (x) { return { x: x, n: score(x, words) }; }).filter(function (r) { return r.n > 0; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 12);
      list.innerHTML = res.map(function (r) {
        var e = r.x.e, where = e.u.indexOf('#') < 0 ? 'صفحة' : e.s;
        return '<li><a href="' + esc(e.u) + '"><b>' + esc(e.t) + '</b><span>' + esc(where) + '</span>' + (e.d ? '<small>' + esc(e.d) + '</small>' : '') + '</a></li>';
      }).join('');
      var n = res.length;
      stat.textContent = !n ? 'لا توجد نتيجة بالعربية. جرّب البحث في الموقع بالفرنسية.'
        : n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n <= 10 ? n + ' نتائج' : n + ' نتيجة';
    });
  }
  var timer;
  inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var a = list.querySelector('a'); if (a) { e.preventDefault(); a.click(); } }
  });
  function open() {
    var tog = document.getElementById('arh-tog');
    if (tog && tog.getAttribute('aria-expanded') === 'true') tog.click();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    btn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('arh-sd-on');
    load(); setTimeout(function () { try { inp.focus(); } catch (_) {} }, 30);
  }
  function close() {
    if (dlg.open && typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }
  dlg.addEventListener('close', function () {
    btn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('arh-sd-on');
    try { btn.focus({ preventScroll: true }); } catch (_) {}
  });
  // Chromium : Échap dans un champ de recherche rempli l'efface sans fermer la boîte ; ici Échap ferme toujours.
  dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  btn.addEventListener('click', open);
  shut.addEventListener('click', close);
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) close();
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && a.getAttribute('href').indexOf('#') > 0 && a.pathname === location.pathname) close();
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (dlg.open) close(); else open(); }
  });
})();

/* 15 decembre 2026 (QA des pages lourdes) : arrivee sur une ancre. Le navigateur vise l'ancre pendant le chargement, puis les
   feuilles differees s'appliquent APRES l'evenement « load » : la page s'allonge au-dessus et le titre vise sort de l'ecran
   (releve en ligne a 1440 px : 139 arrivees sur 1 200 posees entre 450 et 2 326 px du haut, dont tous les communiques).
   Tant que le visiteur n'a touche a rien, la cible est reposee a sa place a chaque changement de hauteur de la page,
   pendant 6 s apres « load », 12 fois au plus. Adresses a filtre (#cle=valeur) laissees de cote. */

/* Meme reglage pour les pages arabes, qui n'ont pas nav_a.js. En plus : le decalage d'ancre est mesure sur la barre du haut
   (64 px sur telephone, 135 a 160 px au-dela de 768 px selon le retour a la ligne) ; il n'y en avait aucun, les titres vises
   arrivaient sous la barre. */
(function(){try{
  var re0=document.documentElement;
  function barre(){
    var n=document.querySelectorAll('header,nav'),b=0,i,c,r;
    for(i=0;i<n.length;i++){c=getComputedStyle(n[i]);if(c.position!=='fixed'&&c.position!=='sticky')continue;r=n[i].getBoundingClientRect();
      if(r.width>=window.innerWidth*0.6&&r.top<=4&&r.bottom>0&&r.height<window.innerHeight*0.25&&r.bottom>b)b=r.bottom;}
    if(b>0)re0.style.scrollPaddingTop=Math.round(b+18)+'px';
  }
  barre();window.addEventListener('load',barre);window.addEventListener('resize',barre);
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
