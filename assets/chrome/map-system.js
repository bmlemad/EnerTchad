(function(){'use strict';
  function init(){
    document.querySelectorAll('[data-et-map]').forEach(function(root){
      var svg=root.querySelector('.et-map-viewport>svg');if(!svg||root.dataset.mapReady)return;
      root.dataset.mapReady='true';
      var viewport=root.querySelector('.et-map-viewport'),output=root.querySelector('output'),pan=root.querySelector('.et-map-pan');
      var original=svg.getAttribute('viewBox')||svg.getAttribute('viewbox'),base=original.trim().split(/[ ,]+/).map(Number);
      if(base.length!==4||base.some(function(n){return !isFinite(n)})||base[2]<=0||base[3]<=0)return;
      // The basin key is available as HTML below the map at every screen size.
      // Keep a country-focused viewport while retaining every original coordinate.
      if(root.dataset.etMap==='basins')base=[0,14,288,440];
      var zoom=1,cx=base[0]+base[2]/2,cy=base[1]+base[3]/2;
      function render(){
        var w=base[2]/zoom,h=base[3]/zoom;
        cx=Math.max(base[0]+w/2,Math.min(base[0]+base[2]-w/2,cx));
        cy=Math.max(base[1]+h/2,Math.min(base[1]+base[3]-h/2,cy));
        svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
        output.textContent=Math.round(zoom*100)+' %';pan.hidden=zoom===1;
        // 7 décembre 2026 : l'état désactivé est aussi annoncé aux lecteurs d'écran (aria-disabled), contrat des boutons.
        [['out',zoom===1],['in',zoom===4]].forEach(function(x){var el=root.querySelector('[data-map-action="'+x[0]+'"]');el.disabled=x[1];if(x[1])el.setAttribute('aria-disabled','true');else el.removeAttribute('aria-disabled')});
      }
      function act(action){
        if(action==='in')zoom=Math.min(4,zoom+.5);
        if(action==='out')zoom=Math.max(1,zoom-.5);
        if(action==='reset'){zoom=1;cx=base[0]+base[2]/2;cy=base[1]+base[3]/2;}
        if(action==='left')cx-=base[2]/zoom*.22;
        if(action==='right')cx+=base[2]/zoom*.22;
        if(action==='up')cy-=base[3]/zoom*.22;
        if(action==='down')cy+=base[3]/zoom*.22;
        render();
      }
      root.querySelectorAll('[data-map-action]').forEach(function(button){button.addEventListener('click',function(){act(button.dataset.mapAction)})});
      viewport.addEventListener('keydown',function(event){
        if(event.target!==viewport)return;
        var action={'+':'in','=':'in','-':'out',Home:'reset',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[event.key];
        if(action){event.preventDefault();act(action)}
      });
      var targets=[].slice.call(svg.querySelectorAll('[role="button"][aria-label],.cdm-blk'));
      // Reuse the labels already present in the vector artwork. The picker makes
      // small annotations reachable without changing geography or adding claims.
      if(root.dataset.etMap==='energy')targets=[].slice.call(svg.querySelectorAll('.tc-lb')).filter(function(el){return !el.closest('.tc-corr')});
      if (root.dataset.etMap === 'operations') targets = [...svg.querySelectorAll('.cops-lb')].slice(0, 7);
      if (root.dataset.etMap === 'tools') targets = [...svg.querySelectorAll('.bzone')];
      if (root.dataset.etMap === 'feedstocks') targets = [...svg.querySelectorAll('[data-map-label]')];
      if(root.dataset.etMap==='pipeline')targets=[].slice.call(svg.querySelectorAll('text[font-weight="800"]')).filter(function(el){return !el.closest('[aria-hidden="true"]')});
      if(targets.length){
        var picker=root.querySelector('.et-map-picker'),select=picker.querySelector('select');picker.hidden=false;
        targets.forEach(function(target,index){var label=target.dataset.mapLabel || (root.dataset.etMap === 'tools' ? svg.querySelectorAll('text')[index]?.textContent : '') || target.getAttribute('aria-label') || target.querySelector('title')?.textContent || target.textContent.trim();if(!label)return;var option=document.createElement('option');option.value=String(index);option.textContent=label;if(root.dataset.etMap==='cadastre'&&target.dataset.i!==undefined)option.dataset.mapId=target.dataset.i;if(root.dataset.etMap==='basins'&&target.dataset.k)option.dataset.mapKey=target.dataset.k;select.appendChild(option);});
        select.addEventListener('change',function(){
          if(select.value==='')return;var target=targets[Number(select.value)];if(!target)return;
          if(root.dataset.etMap==='basins'){
            var map=root.closest('.atc-map'),layer=target.classList.contains('atc-zone')?'z':'f';
            if(map&&map.classList.contains('h'+layer)){var toggle=document.querySelector('.atc-btn[data-layer="'+layer+'"]');if(toggle)toggle.click();}
          }
          if(root.dataset.etMap==='cadastre'){
            var frame=root.closest('.cdm-frame'),all=frame&&frame.querySelector('.cdm-chip[data-f="all"]'),filter=svg.getAttribute('data-f');if(all&&filter&&!target.classList.contains('b-'+filter))all.click();
            svg.querySelectorAll('.cdm-blk.hl').forEach(function(el){el.classList.remove('hl')});target.classList.add('hl');
          }
          svg.querySelectorAll('.is-map-target').forEach(function(el){el.classList.remove('is-map-target')});target.classList.add('is-map-target');
          var r=target.getBoundingClientRect(),matrix=svg.getScreenCTM();
          var detailZoom=/^(energy|pipeline)$/.test(root.dataset.etMap)&&window.matchMedia('(max-width:600px)').matches?3:2;
          if(matrix){var point=new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(matrix.inverse());cx=point.x;cy=point.y;zoom=Math.max(zoom,detailZoom);render();}
          var rect=target.getBoundingClientRect();target.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2}));
        });
        targets.forEach(function(target,index){target.addEventListener('click',function(){select.value=String(index)})});
      }
      // The old basin listener also updates viewBox at the mobile breakpoint.
      // Reapply the user's bounded view afterwards without changing the geometry.
      window.addEventListener('resize',render);render();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
