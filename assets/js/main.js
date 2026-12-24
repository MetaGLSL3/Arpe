(function(){
  var one=function(s,r){return (r||document).querySelector(s)}, all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Mobile menu
  var burger=one('.burger'),menu=one('.menu');
  if(burger&&menu){
    var setMenu=function(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)};
    burger.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});
    document.addEventListener('click',function(e){if(!e.target.closest('.site-header'))setMenu(false)});
  }

  // Background and product videos: play only while visible, can be paused, stay still with reduced motion or data saver
  all('video[data-auto]').forEach(function(v){
    var saver=navigator.connection&&navigator.connection.saveData,wanted=!still&&!saver,seen=false,loaded=false;
    var b=v.parentNode.querySelector('.pause');
    function load(){
      if(loaded)return;loaded=true;
      var src=v.getAttribute(innerWidth<900&&v.hasAttribute('data-small')?'data-small':'data-auto');
      v.src=src;
    }
    function sync(){
      if(wanted&&seen){load();var p=v.play();if(p)p.catch(function(){wanted=false;label()})}
      else v.pause();
    }
    function label(){if(b)b.textContent=wanted?'Pause video':'Play video'}
    if(b){b.hidden=false;b.addEventListener('click',function(){wanted=!wanted;label();sync()})}
    label();
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;sync()},{threshold:.15}).observe(v);
    else{seen=true;sync()}
  });

  // Catalogue and downloads: filter by kind, search by words
  var items=all('[data-text]');
  if(items.length){
    var kind='all',words='',none=one('.none'),count=one('.count'),buttons=all('[data-filter]'),field=one('[data-find]');
    var plain=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
    var apply=function(){
      var n=0;
      items.forEach(function(c){
        var text=plain(c.getAttribute('data-text')),ok=(kind==='all'||(' '+c.getAttribute('data-cats')+' ').indexOf(' '+kind+' ')>-1)&&words.split(/\s+/).every(function(w){return text.indexOf(w)>-1});
        c.hidden=!ok;if(ok)n++;
      });
      all('[data-group]').forEach(function(g){g.hidden=!g.querySelector('[data-text]:not([hidden])')});
      if(none)none.hidden=n>0;
      if(count)count.textContent=n+(n===1?' program':' programs');
    };
    buttons.forEach(function(b){b.addEventListener('click',function(){
      kind=b.getAttribute('data-filter');
      buttons.forEach(function(x){x.setAttribute('aria-pressed',x===b)});apply();
    })});
    if(field){field.addEventListener('input',function(){words=plain(field.value.trim());apply()});if(field.value){words=plain(field.value.trim());apply()}}
  }

  // Home: the window follows the name you point at
  var stage=one('.idx-stage');
  if(stage&&matchMedia('(min-width:901px)').matches){
    var pic=stage.querySelector('img'),line=one('.idx-line'),links=all('.idx-list a'),turn=0;
    var choose=function(a){
      if(a.classList.contains('on'))return;
      links.forEach(function(x){x.classList.toggle('on',x===a)});
      var id=++turn,next=new Image();
      next.onload=function(){if(id!==turn)return;pic.removeAttribute('srcset');pic.src=next.src;pic.width=next.naturalWidth;pic.height=next.naturalHeight;pic.alt=a.querySelector('b').textContent+' main window';stage.style.setProperty('--t',a.getAttribute('data-tint'));line.textContent=a.getAttribute('data-line')};
      next.src=a.getAttribute('data-img');
    };
    links.forEach(function(a){a.addEventListener('mouseenter',function(){choose(a)});a.addEventListener('focus',function(){choose(a)})});
  }

  // Product tour: the screen that matches the paragraph in the middle of the window
  all('.tour').forEach(function(t){
    var steps=all('.step',t),shots=all('.tour-view .shot',t);
    if(!('IntersectionObserver' in window)){steps.forEach(function(s){s.classList.add('on')});return}
    var set=function(i){steps.forEach(function(s,k){s.classList.toggle('on',k===i)});shots.forEach(function(s,k){s.classList.toggle('on',k===i)})};
    set(0);
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(steps.indexOf(e.target))})},{rootMargin:'-50% 0px -50% 0px'});
    steps.forEach(function(s){io.observe(s)});
  });

  // Tabs
  all('.tabs').forEach(function(t){
    var list=one('.tab-list',t),tabs=all('[role=tab]',list),panels=all('.tab-panel',t);
    var set=function(i,focus){
      tabs.forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});
      panels.forEach(function(p,k){p.hidden=k!==i});
      if(focus){tabs[i].focus({preventScroll:true});var b=tabs[i];if(list.scrollWidth>list.clientWidth)list.scrollTo({left:b.offsetLeft-list.offsetLeft-24,behavior:still?'auto':'smooth'})}
    };
    panels.forEach(function(p,k){p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',tabs[k].id)});
    tabs.forEach(function(b,i){
      b.addEventListener('click',function(){set(i,true)});
      b.addEventListener('keydown',function(e){
        var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
        if(d){e.preventDefault();set((i+d+tabs.length)%tabs.length,true)}
        if(e.key==='Home'){e.preventDefault();set(0,true)}
        if(e.key==='End'){e.preventDefault();set(tabs.length-1,true)}
      });
    });
    set(0);
  });

  // Copy to clipboard
  all('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
    var v=b.getAttribute('data-copy'),old=b.textContent,ask=function(){window.prompt('Copy this address:',v)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent=old},1800)},ask);else ask();
  })});

  // Full size screenshots
  var openers=all('[data-full]'),seen={},shots=openers.filter(function(e){var k=e.getAttribute('data-full');if(seen[k])return false;return seen[k]=true});
  if(shots.length){
    var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Screenshot');
    lb.innerHTML='<div class="lb-bar"><button type="button" aria-label="Previous">‹</button><button type="button" aria-label="Next">›</button><button type="button" aria-label="Close">✕</button></div><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    var img=one('img',lb),cap=one('figcaption',lb),bs=all('button',lb),i=0,from=null;
    var show=function(k){i=(k+shots.length)%shots.length;img.src=shots[i].getAttribute('data-full');img.alt=cap.textContent=shots[i].getAttribute('data-alt')||''};
    var hide=function(){lb.classList.remove('open');document.documentElement.style.overflow='';if(from)from.focus({preventScroll:true})};
    openers.forEach(function(s){s.addEventListener('click',function(){
      from=s;show(shots.findIndex(function(x){return x.getAttribute('data-full')===s.getAttribute('data-full')}));
      lb.classList.add('open');document.documentElement.style.overflow='hidden';bs[2].focus();
    })});
    bs[0].hidden=bs[1].hidden=shots.length<2;
    bs[0].onclick=function(){show(i-1)};bs[1].onclick=function(){show(i+1)};bs[2].onclick=hide;
    lb.addEventListener('click',function(e){if(e.target===lb||e.target===img)hide()});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open'))return;
      if(e.key==='Escape')hide();
      if(shots.length>1&&e.key==='ArrowLeft')show(i-1);
      if(shots.length>1&&e.key==='ArrowRight')show(i+1);
      if(e.key==='Tab'){var f=bs.filter(function(b){return !b.hidden}),k=f.indexOf(document.activeElement);e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    });
  }
})();
