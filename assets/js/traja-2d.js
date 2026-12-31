/* Traja 2D product page: the whale step by step, the films, the three styles, and a small drawing toy */
(function(){
  var one=function(s,r){return (r||document).querySelector(s)},all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,saver=!!(navigator.connection&&navigator.connection.saveData);

  // One drawing, five steps. The last one is a short film that stops on its last picture.
  var stage=one('.hd-stage'),pics=all('img',stage),film=one('video',stage),say=one('.hd-words'),items=all('.hd-nodes li'),timer=0;
  function build(k){
    items.forEach(function(li,i){li.classList.toggle('in',i<=k);one('button',li).setAttribute('aria-pressed',i===k)});
    pics.forEach(function(p,i){p.classList.toggle('on',i===Math.min(k,3))});
    say.textContent=items[k].getAttribute('data-say');
    if(k===4){
      if(!film.src)film.src=film.getAttribute(innerWidth<900?'data-small':'data-src');
      film.currentTime=0;var p=film.play();if(p)p.then(function(){if(one('[aria-pressed=true]',items[4]))film.classList.add('on')},function(){});
    }else{film.pause();film.classList.remove('on')}
  }
  items.forEach(function(li,i){one('button',li).addEventListener('click',function(){clearTimeout(timer);build(i)})});
  if(!still&&!saver&&scrollY<200)Promise.all(pics.map(function(p){return p.decode?p.decode().catch(function(){}):0})).then(function(){
    var k=0;(function next(){build(k);if(++k<items.length)timer=setTimeout(next,1300)})();
  });
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(!e[0].isIntersecting)film.pause();else if(film.classList.contains('on')&&!film.ended)film.play().catch(function(){})}).observe(stage);

  // The ten films: a silent moment that turns, or the whole film with its sound
  var screen_=one('.tr-screen'),v=one('video',screen_),pause=one('.pause',screen_),watch=one('.tr-watch'),picks=all('.tr-films button'),now=picks[0],whole=false,seen=false,wanted=!still&&!saver;
  var dir='../assets/video/traja-2d/',posters='../assets/img/plugins/traja-2d/films/';
  function sync(){
    pause.textContent=wanted?'Pause video':'Play video';pause.hidden=whole;
    if(whole)return;
    if(wanted&&seen){if(v.getAttribute('src')!==dir+now.value+'-loop.mp4')v.src=dir+now.value+'-loop.mp4';v.play().catch(function(e){if(e.name==='NotAllowedError'){wanted=false;sync()}})}else v.pause();
  }
  function show(b){
    now=b;whole=false;picks.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    v.pause();v.removeAttribute('src');v.load();v.poster=posters+b.value+'.webp';v.controls=false;v.muted=true;v.loop=true;v.setAttribute('aria-label',one('span',b).textContent);
    one('.tr-title').textContent=one('span',b).textContent;one('.tr-idea').textContent=b.getAttribute('data-idea');one('span',watch).textContent='Watch it with sound, '+b.getAttribute('data-time')+' seconds';watch.hidden=false;sync();
  }
  picks.forEach(function(b){b.addEventListener('click',function(){show(b);if(innerWidth<861)screen_.scrollIntoView({behavior:still?'auto':'smooth',block:'center'})})});
  pause.addEventListener('click',function(){wanted=!wanted;sync()});
  watch.addEventListener('click',function(){whole=true;watch.hidden=true;v.controls=true;v.loop=false;v.muted=false;v.src=dir+now.value+'.mp4';v.focus({preventScroll:true});v.play().catch(function(){});sync()});
  v.addEventListener('ended',function(){if(whole)watch.hidden=false});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;if(!seen)v.pause();else if(!whole)sync()},{threshold:.2}).observe(screen_);else seen=true;
  pause.hidden=false;sync();

  // Two pictures of the same scene, and a line between them
  var box=one('.tr-styles'),range=one('input',box),pair=all('[data-pair]'),im=all('img',box),tags=all('b',box),names={flat:'Flat',paper:'Cut paper',volume:'Volume'};
  range.addEventListener('input',function(){box.style.setProperty('--x',range.value+'%')});
  pair.forEach(function(b){b.addEventListener('click',function(){
    pair.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    b.getAttribute('data-pair').split(' ').forEach(function(n,i){
      var p='../assets/img/plugins/traja-2d/style-'+n;im[i].srcset=p+'-800.webp 800w, '+p+'-1600.webp 1600w';im[i].src=p+'-1600.webp';im[i].alt='The jungle band in the style '+names[n];tags[i].textContent=names[n]});
    range.setAttribute('aria-label','Line between '+tags[0].textContent+' and '+tags[1].textContent);
  })});

  // The toy: a closed line becomes a soft shape with a shadow, two eyes and a weight.
  // The height comes from a flat sheet blown like a balloon: every point tends to the mean of its neighbours, plus a little.
  var toy=one('.tr-toy'),cv=one('canvas',toy),c=cv.getContext('2d'),W=0,H=0,D=1,shapes=[],line=null,held=null,color=[242,104,79],run=false,last=0,near=false;
  function size(){var r=cv.getBoundingClientRect();if(!r.width)return;var w=W;W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;if(w)shapes.forEach(function(s){s.x*=W/w;s.y=Math.min(s.y,floor())});draw()}
  function floor(){return H*.86}
  function blow(points,rgb){
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;points.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    var w=x1-x0,h=y1-y0;if(w<24||h<24)return null;
    var k=Math.min(1,150/Math.max(w,h)),pad=3,n=Math.ceil(w*k)+pad*2,m=Math.ceil(h*k)+pad*2,i,j,q;
    var a=document.createElement('canvas');a.width=n;a.height=m;var g=a.getContext('2d',{willReadFrequently:true});
    var trace=function(t,s,o){t.beginPath();points.forEach(function(p,l){var X=(p[0]-x0)*s+o,Y=(p[1]-y0)*s+o;l?t.lineTo(X,Y):t.moveTo(X,Y)});t.closePath()};
    trace(g,k,pad);g.fill();
    var mask=g.getImageData(0,0,n,m).data,u=new Float32Array(n*m),inside=[],sx=0,sy=0;
    for(j=1;j<m-1;j++)for(i=1;i<n-1;i++)if(mask[(j*n+i)*4+3]>127){inside.push(j*n+i);sx+=i;sy+=j}
    if(inside.length<120)return null;
    for(q=0;q<170;q++)for(var odd=0;odd<2;odd++)for(i=odd;i<inside.length;i+=2){j=inside[i];u[j]+=1.86*((u[j-1]+u[j+1]+u[j-n]+u[j+n]+1)/4-u[j])}
    var top=0;for(i=0;i<u.length;i++){u[i]=Math.sqrt(Math.max(0,u[i]));if(u[i]>top)top=u[i]}
    // Light from the top left, a warm edge, a small shine
    var out=g.createImageData(n,m),z=out.data;
    for(j=1;j<m-1;j++)for(i=1;i<n-1;i++){
      q=j*n+i;var dx=(u[q-1]-u[q+1])*.9,dy=(u[q-n]-u[q+n])*.9,l=1/Math.sqrt(dx*dx+dy*dy+1),nx=dx*l,ny=dy*l,nz=l;
      var d=Math.max(0,nx*-.48+ny*-.62+nz*.62),shine=Math.pow(Math.max(0,nx*-.3+ny*-.42+nz*.86),26)*.62,rim=Math.pow(1-nz,2.4)*.32,lit=.5+.62*d;
      for(var e=0;e<3;e++)z[q*4+e]=Math.min(255,rgb[e]*lit+[34,26,58][e]*(1-d)*.42+255*shine+[255,206,160][e]*rim*Math.max(0,-ny+.35));
      z[q*4+3]=255;
    }
    // The border is painted again under the edge, so that the soft cut has no dark line
    for(q=0;q<3;q++){var old=new Uint8ClampedArray(z);for(j=1;j<m-1;j++)for(i=1;i<n-1;i++){var o=(j*n+i)*4;if(!old[o+3]||(q===0&&mask[o+3]<200)){var near4=[o-4,o+4,o-n*4,o+n*4],f=near4.filter(function(t){return old[t+3]&&(q>0||mask[t+3]>=200)})[0];if(f!==undefined){z[o]=old[f];z[o+1]=old[f+1];z[o+2]=old[f+2];z[o+3]=255}}}}
    g.putImageData(out,0,0);
    var s=2,b=document.createElement('canvas');b.width=Math.ceil(w*s);b.height=Math.ceil(h*s);var t=b.getContext('2d');
    t.save();trace(t,s,0);t.clip();t.imageSmoothingQuality='high';t.drawImage(a,-pad*s/k,-pad*s/k,n*s/k,m*s/k);t.restore();
    // The eyes go where the shape is thick, in its upper half
    var best=-1,ex=0,ey=0,cx=sx/inside.length,cy=sy/inside.length;
    inside.forEach(function(p){var X=p%n,Y=p/n|0,v=u[p]/top-Math.max(0,Y-cy)/m*1.6-Math.abs(X-cx)/n*.7+(cy-Y)/m*.35;if(v>best){best=v;ex=X;ey=Y}});
    q=(Math.round(ey)*n+Math.round(ex));var thick=u[q]/k;
    return {pic:b,w:w,h:h,x:x0+w/2,y:y1,vy:0,vx:0,sq:0,vs:0,born:0,ex:(ex-pad)/k-w/2,ey:(ey-pad)/k-h,er:Math.max(5,Math.min(thick*.34,Math.min(w,h)*.13)),blink:1+Math.random()*3,flat:'rgb('+rgb+')',line:points.map(function(p){return [p[0]-x0-w/2,p[1]-y1]})};
  }
  function step(s,dt){
    s.born=still?1:Math.min(1,s.born+dt*2.6);s.blink-=dt;if(s.blink<-.13)s.blink=2+Math.random()*4;
    if(s===held)return true;
    var f=floor();
    if(still){s.y=f;s.sq=0;return false}
    if(s.born<1)return true;
    s.vy+=2300*dt;s.y+=s.vy*dt;s.x+=s.vx*dt;s.vx*=Math.pow(.25,dt);
    var half=s.w/2;if(s.x<half){s.x=half;s.vx=Math.abs(s.vx)*.6}if(s.x>W-half){s.x=W-half;s.vx=-Math.abs(s.vx)*.6}
    if(s.y>=f){s.y=f;if(s.vy>90){s.vs-=Math.min(s.vy,1500)*.0085;s.vy*=-.52;if(s.vy>-90)s.vy=0}else s.vy=0}
    s.vs+=(-s.sq*210-s.vs*8)*dt;s.sq=Math.max(-.42,Math.min(.4,s.sq+s.vs*dt));
    return true;
  }
  function paint(s){
    var f=floor(),up=Math.max(0,f-s.y),near1=1/(1+up/160),grow=s.born<1?.94+.06*s.born+Math.sin(s.born*Math.PI)*.07:1,breath=still||s.y<f?0:Math.sin(last/620+s.w)*.008;
    var sy=(1+s.sq+breath)*grow,sx=grow/(1+s.sq+breath);
    c.save();c.globalAlpha=.32*near1*s.born;c.fillStyle='#24402A';c.beginPath();c.ellipse(s.x+8,f+3,s.w*.5*(.7+.3*near1)*sx,Math.max(5,s.w*.075),0,0,7);c.filter='blur(3px)';c.fill();c.restore();
    c.save();c.translate(s.x,s.y);c.scale(sx,sy);
    if(s.born<1){c.fillStyle=s.flat;c.beginPath();s.line.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath();c.fill()}
    c.globalAlpha=s.born;c.drawImage(s.pic,-s.w/2,-s.h,s.w,s.h);
    var r=s.er,shut=!still&&s.blink<0;
    [-1,1].forEach(function(k){
      c.save();c.translate(s.ex+k*r*1.18,s.ey);
      if(shut){c.strokeStyle='#1B1C39';c.lineWidth=Math.max(2,r*.2);c.lineCap='round';c.beginPath();c.arc(0,-r*.15,r*.7,.35,2.8);c.stroke()}
      else{c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,r,r*1.14,0,0,7);c.fill();var a=Math.max(-1,Math.min(1,s.vx/300)),b=Math.max(-1,Math.min(1,s.vy/700));c.fillStyle='#1B1C39';c.beginPath();c.ellipse(a*r*.35-k*r*.12,b*r*.4+r*.08,r*.52,r*.6,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(a*r*.35-k*r*.12-r*.17,b*r*.4-r*.17,r*.17,0,7);c.fill()}
      c.restore();
    });
    c.restore();
  }
  function draw(){
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);shapes.forEach(paint);
    if(line&&line.length>1){c.lineWidth=5;c.lineJoin=c.lineCap='round';c.strokeStyle='#1B1C39';c.fillStyle='rgba('+color+',.35)';c.beginPath();line.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.fill();c.stroke()}
  }
  function tick(t){var dt=Math.min(.033,(t-last)/1000||0),go=false;last=t;shapes.forEach(function(s){for(var i=0;i<2;i++)go=step(s,dt/2)||go});draw();run=near&&(go||!!line)&&!document.hidden;if(run)requestAnimationFrame(tick)}
  function wake(){if(!run){run=true;last=performance.now();requestAnimationFrame(tick)}}
  function smooth(p){for(var k=0;k<3;k++)p=p.map(function(a,i){var b=p[(i+p.length-1)%p.length],d=p[(i+1)%p.length];return [(a[0]*2+b[0]+d[0])/4,(a[1]*2+b[1]+d[1])/4]});return p}
  function even(p){var o=[p[0]],l=p[0];p.concat([p[0]]).forEach(function(a){var d=Math.hypot(a[0]-l[0],a[1]-l[1]);while(d>=4){l=[l[0]+(a[0]-l[0])*4/d,l[1]+(a[1]-l[1])*4/d];o.push(l);d=Math.hypot(a[0]-l[0],a[1]-l[1])}});return o}
  function add(points,rgb){var s=points.length>5&&blow(smooth(even(points)),rgb||color);if(!s)return false;shapes.push(s);if(shapes.length>7)shapes.shift();toy.classList.add('busy');wake();return true}
  function at(e){var r=cv.getBoundingClientRect();return [Math.max(0,Math.min(W,e.clientX-r.left)),Math.max(0,Math.min(H,e.clientY-r.top))]}
  function hit(p){for(var i=shapes.length-1;i>=0;i--){var s=shapes[i],x=p[0]-s.x,y=p[1]-s.y;c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();s.line.forEach(function(q,k){k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();var yes=c.isPointInPath(x,y);c.restore();if(yes)return s}return null}
  var grab=null;
  cv.addEventListener('pointerdown',function(e){
    if(e.button)return;var p=at(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}
    held=hit(p);if(held){grab={x:p[0]-held.x,y:p[1]-held.y,p:p,t:e.timeStamp,far:0};held.vx=held.vy=0}else line=[p];wake();e.preventDefault();
  });
  cv.addEventListener('pointermove',function(e){
    var p=at(e);
    if(held){var dt=Math.max(8,e.timeStamp-grab.t)/1000;grab.far+=Math.hypot(p[0]-grab.p[0],p[1]-grab.p[1]);held.vx=held.vx*.5+(p[0]-grab.p[0])/dt*.5;held.vy=held.vy*.5+(p[1]-grab.p[1])/dt*.5;held.x=p[0]-grab.x;held.y=Math.min(floor(),p[1]-grab.y);grab.p=p;grab.t=e.timeStamp;if(still)wake()}
    else if(line){var l=line[line.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>2)line.push(p)}
    else cv.style.cursor=hit(p)?'grab':'crosshair';
  });
  function up(e){
    if(held){if(grab.far<6){held.vy=-820;held.vx=(Math.random()-.5)*260}else{held.vx=Math.max(-900,Math.min(900,held.vx));held.vy=Math.max(-1300,Math.min(1300,held.vy))}held=null}
    if(line){var p=line;line=null;if(e.type==='pointerup')add(p)}
    wake();
  }
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  all('.tr-colors button').forEach(function(b){b.addEventListener('click',function(){all('.tr-colors button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});color=b.value.split(',').map(Number)})});
  // For those who do not use a mouse, and for a quick look
  var ready=[
    function(a){var r=1+.24*Math.cos(a*5);return [Math.sin(a)*r,-Math.cos(a)*r]},
    function(a){var s=Math.sin(a);return [1.15*s*s*s,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/14.5]},
    function(a){return [1.3*Math.sin(a)*(1+.1*Math.abs(Math.sin(a*4))),-.8*Math.cos(a)*(1+.16*Math.abs(Math.sin(a*3)))]},
    function(a){var r=.75+.25*Math.cos(a*3);return [Math.sin(a)*r*1.1,-Math.cos(a)*r*1.2]}],turn=0;
  one('.tr-ready').addEventListener('click',function(){var f=ready[turn++%4],r=Math.min(W,H)*.17,x=W*(.2+.6*((turn*.382)%1)),y=H*.32,p=[];for(var i=0;i<90;i++){var q=f(i/90*Math.PI*2);p.push([x+q[0]*r,y+q[1]*r])}add(p,all('.tr-colors button')[(turn-1)%5].value.split(',').map(Number))});
  one('.tr-clear').addEventListener('click',function(){shapes=[];toy.classList.remove('busy');wake()});
  addEventListener('resize',size);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){near=e[e.length-1].isIntersecting;if(near){if(!W)size();wake()}}).observe(cv);else{near=true;size()}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)wake()});
})();
