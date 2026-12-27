/* Hadrianus product page: the candle, the live exports, the materials and the nodes */
(function(){
  var one=function(s,r){return (r||document).querySelector(s)},all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,base='../assets/live/hadrianus/';
  function frame(name,title){var f=document.createElement('iframe');f.src=base+name+'.html';f.title=title+', live';return f}
  // The picture stays until the shader is ready.
  function reveal(f,box,scrolls){
    var wait=document.createElement('p');wait.className='hd-wait';wait.setAttribute('role','status');wait.textContent='Preparing the shader. The first time takes a few seconds.';
    f.className='wait';box.appendChild(f);box.appendChild(wait);
    var bound=false,t=setInterval(function(){
      if(!f.isConnected){clearInterval(t);wait.remove();return}
      var d=f.contentDocument,n=d&&d.getElementById('note');if(!n)return;
      if(scrolls&&!bound){bound=true;d.defaultView.addEventListener('wheel',function(e){e.stopImmediatePropagation()},{capture:true,passive:true})}
      if(n.hidden||n.textContent.indexOf('Preparing')<0){clearInterval(t);wait.remove();f.className=''}
    },150);
  }

  // The candle, one node after another
  var stage=one('.hd-stage'),say=one('.hd-words'),items=all('.hd-nodes li'),pics=all('img',stage),turn=one('.hd-turn'),timer=0,live=null;
  function build(k){
    items.forEach(function(li,i){li.classList.toggle('in',i<=k);one('button',li).setAttribute('aria-pressed',i===k)});
    pics.forEach(function(p,i){p.classList.toggle('on',i===k)});
    say.textContent=items[k].getAttribute('data-say');
  }
  function stop(){clearTimeout(timer)}
  function calm(){if(live){live.remove();live=null;turn.textContent='Turn it yourself'}}
  items.forEach(function(li,i){one('button',li).addEventListener('click',function(){stop();calm();build(i)})});
  turn.hidden=!window.WebGL2RenderingContext;
  turn.addEventListener('click',function(){
    stop();if(live){calm();return}
    build(items.length-1);live=frame('candle','Candle');reveal(live,stage,true);turn.textContent='Back to the picture';
    if(innerWidth<861)stage.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});
  });
  if(!still&&scrollY<200){ // once, when the page opens
    Promise.all(pics.map(function(p){return p.decode?p.decode().catch(function(){}):0})).then(function(){
      var k=0;(function next(){build(k);if(++k<items.length)timer=setTimeout(next,k===items.length-1?1150:850)})();
    });
  }

  // Real exports. One at a time, and only when asked: they use the graphics card.
  var screen_=one('.hd-screen'),go=one('.hd-screen .btn'),picks=all('.hd-pick button'),now=picks[0];
  function put(b,run){
    now=b;picks.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var old=one('iframe',screen_);if(old)old.remove();
    var im=one('img',screen_);im.src=b.getAttribute('data-img');im.alt=one('b',b).textContent;go.hidden=run;
    if(run)reveal(frame(b.getAttribute('data-live'),one('b',b).textContent),screen_);
  }
  if(window.WebGL2RenderingContext){
    picks.forEach(function(b){b.addEventListener('click',function(){put(b,!!one('iframe',screen_))})});
    go.addEventListener('click',function(){calm();put(now,true)});
    // Nothing runs out of sight.
    new IntersectionObserver(function(e){if(!e[0].isIntersecting&&one('iframe',screen_))put(now,false)}).observe(screen_);
    new IntersectionObserver(function(e){if(!e[0].isIntersecting)calm()}).observe(stage);
  }else go.hidden=true;

  // Materials: a name for each ball
  var balls=all('.hd-balls li'),name=one('.hd-name'),usual=name.textContent;
  balls.forEach(function(b){
    b.addEventListener('mouseenter',function(){name.textContent=b.title||b.getAttribute('data-n')});
    b.addEventListener('click',function(){balls.forEach(function(x){x.classList.toggle('on',x===b&&!b.classList.contains('on'))});name.textContent=b.getAttribute('data-n')});
  });
  one('.hd-balls').addEventListener('mouseleave',function(){name.textContent=usual});
  all('[data-family]').forEach(function(c,i,cs){c.addEventListener('click',function(){
    var f=c.getAttribute('data-family');cs.forEach(function(x){x.setAttribute('aria-pressed',x===c)});
    balls.forEach(function(b){b.classList.remove('on');b.classList.toggle('off',!!f&&b.getAttribute('data-f')!==f)});
  })});

  // Nodes: loaded when the visitor comes near
  var list=one('.hd-list'),find=one('.hd-find'),more=one('.hd-more'),count=one('.hd-count'),nodes=null,cat='',whole=false;
  var plain=function(s){return s.toLowerCase()};
  function show(){
    if(!nodes)return;
    var words=plain(find.value).split(/[^a-z0-9]+/).filter(Boolean),found=[],first=[];
    nodes.forEach(function(n,i){
      var text=' '+plain(n.join(' ')).replace(/[^a-z0-9]+/g,' '),title=' '+plain(n[0]);
      if((!cat||n[1]===cat)&&words.every(function(w){return text.indexOf(' '+w)>-1}))(words.length&&title.indexOf(' '+words[0])>-1?first:found).push(i);
    });
    found=first.concat(found);
    var most=whole?found.length:12;list.textContent='';
    found.slice(0,most).forEach(function(i){
      var li=document.createElement('li'),p=document.createElement('i'),d=document.createElement('div'),b=document.createElement('b');
      p.style.setProperty('--x',i%15);p.style.setProperty('--y',Math.floor(i/15));b.textContent=nodes[i][0];d.appendChild(b);d.appendChild(document.createTextNode(nodes[i][2]));
      li.appendChild(p);li.appendChild(d);list.appendChild(li);
    });
    count.textContent=found.length?found.length+(found.length===1?' node':' nodes'):'No node with these words. Try “smoke”, “gold” or “wave”.';
    more.hidden=found.length<=most;more.textContent='Show all '+found.length;
  }
  new IntersectionObserver(function(e,io){
    if(!e[0].isIntersecting)return;io.disconnect();
    fetch('../data/hadrianus-nodes.json').then(function(r){return r.json()}).then(function(n){nodes=n;show()}).catch(function(){count.textContent='The list could not be loaded. Reload the page to try again.'});
  },{rootMargin:'900px'}).observe(list);
  find.addEventListener('input',function(){whole=false;show()});
  more.addEventListener('click',function(){whole=true;show()});
  all('[data-cat]').forEach(function(c,i,cs){c.addEventListener('click',function(){cat=c.getAttribute('data-cat');whole=false;cs.forEach(function(x){x.setAttribute('aria-pressed',x===c)});show()})});

  // The part of the page that is on screen
  var links=all('.hd-nav a'),parts=links.map(function(a){return one(a.getAttribute('href'))});
  var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
    links.forEach(function(a,i){if(parts[i]===e.target){a.setAttribute('aria-current','true');var u=a.closest('ul');u.scrollTo({left:a.offsetLeft-u.offsetLeft-40,behavior:still?'auto':'smooth'})}else a.removeAttribute('aria-current')})})},{rootMargin:'-45% 0px -54% 0px'});
  parts.forEach(function(p){if(p)spy.observe(p)});
})();
