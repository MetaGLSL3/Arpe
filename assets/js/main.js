(function(){
  // Mobile menu
  var b=document.querySelector('.burger'),l=document.querySelector('.nav-links');
  if(b&&l){b.addEventListener('click',function(){var o=l.classList.toggle('open');b.setAttribute('aria-expanded',o)});}

  // Reveal on scroll
  var els=[].slice.call(document.querySelectorAll('.reveal'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  } else els.forEach(function(e){e.classList.add('in')});

  // Catalogue filter
  var fb=[].slice.call(document.querySelectorAll('[data-filter]')),cards=[].slice.call(document.querySelectorAll('[data-cats]'));
  fb.forEach(function(b){b.addEventListener('click',function(){
    var f=b.getAttribute('data-filter');
    fb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    cards.forEach(function(c){var ok=f==='all'||(' '+c.getAttribute('data-cats')+' ').indexOf(' '+f+' ')>-1;if(ok){c.removeAttribute('hidden');c.classList.add('in')}else c.setAttribute('hidden','')});
  })});

  // Copy to clipboard
  [].forEach.call(document.querySelectorAll('[data-copy]'),function(b){b.addEventListener('click',function(){
    var v=b.getAttribute('data-copy'),old=b.textContent;
    function done(){b.textContent='Copied!';setTimeout(function(){b.textContent=old},1800)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done,function(){window.prompt('Copy this address:',v)})}else{window.prompt('Copy this address:',v)}
  })});

  // Lightbox
  var all=[].slice.call(document.querySelectorAll('[data-full]')),seen={},shots=all.filter(function(e){var k=e.getAttribute('data-full');if(seen[k])return false;seen[k]=1;return true});
  if(shots.length){
    var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Screenshot viewer');
    lb.innerHTML='<button class="x" aria-label="Close">✕</button><button class="p" aria-label="Previous">‹</button><button class="n" aria-label="Next">›</button><figure style="margin:0"><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    var img=lb.querySelector('img'),cap=lb.querySelector('figcaption'),i=0;
    function show(k){i=(k+shots.length)%shots.length;var s=shots[i];img.src=s.getAttribute('data-full');img.alt=s.getAttribute('data-alt')||'';cap.textContent=s.getAttribute('data-alt')||'';lb.classList.add('open');lb.querySelector('.x').focus()}
    function hide(){lb.classList.remove('open')}
    all.forEach(function(s){s.addEventListener('click',function(){show(shots.findIndex(function(x){return x.getAttribute('data-full')===s.getAttribute('data-full')}))})});
    lb.querySelector('.x').onclick=hide;lb.querySelector('.p').onclick=function(){show(i-1)};lb.querySelector('.n').onclick=function(){show(i+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)hide()});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  }
})();
