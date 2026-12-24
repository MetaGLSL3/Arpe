/* Home page: four voices moving from chord to chord. Draws the lines, changes a chord, plays the arpeggio. */
(function(){
  var box=document.querySelector('.arp');if(!box)return;
  var CHORDS=JSON.parse(box.getAttribute('data-chords')),COLORS=JSON.parse(box.getAttribute('data-colors'));
  var ORDER=[0,1,2,3,2,1,3,2],STEP=.19,LOW=54,HIGH=68,NS='http://www.w3.org/2000/svg';
  var view=box.querySelector('.arp-view'),svg=box.querySelector('svg'),keys=[].slice.call(box.querySelectorAll('.arp-chords button')),play=document.querySelector('[data-play]');
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var names=keys.map(function(k){return k.textContent.trim()});
  var shape=names.map(function(n){return CHORDS[n].slice()});     // pitches on screen, eased towards the chosen chords
  var W=0,H=0,paths=[],dots=[],head;

  function y(p){return H*(.9-.8*(p-LOW)/(HIGH-LOW))}
  function glide(t){t=Math.min(1,Math.max(0,(t-.74)/.26));return t*t*(3-2*t)}
  function pitch(v,pos){var c=((Math.floor(pos)%4)+4)%4,g=glide(pos-Math.floor(pos));return shape[c][v]*(1-g)+shape[(c+1)%4][v]*g}
  function el(n,cls,color){var e=document.createElementNS(NS,n);e.setAttribute('class',cls);if(color)e.setAttribute('stroke',color);svg.appendChild(e);return e}

  function build(){
    svg.textContent='';svg.removeAttribute('preserveAspectRatio');paths=[];dots=[];
    for(var c=1;c<4;c++)el('path','bar').setAttribute('data-c',c);
    for(var v=0;v<4;v++)paths.push(el('path','voice',COLORS[v]));
    for(c=0;c<4;c++)ORDER.forEach(function(v,i){var d=el('circle','dot',COLORS[v]);d.style.color=COLORS[v];d.v=v;d.pos=c+(i+.35)/8;dots.push(d)});
    head=el('path','head');
    size();
  }
  function size(){W=view.clientWidth;H=view.clientHeight;svg.setAttribute('viewBox','0 0 '+W+' '+H);
    [].forEach.call(svg.querySelectorAll('.bar'),function(b){var x=b.getAttribute('data-c')*W/4;b.setAttribute('d','M'+x+' 0V'+H)});draw()}
  function draw(){
    paths.forEach(function(p,v){var d='';for(var s=-2;s<=130;s++){var pos=s/32;d+=(d?'L':'M')+(pos*W/4).toFixed(1)+' '+y(pitch(v,pos)).toFixed(1)}p.setAttribute('d',d)});
    var r=W<600?4:6;
    dots.forEach(function(d){d.setAttribute('cx',(d.pos*W/4).toFixed(1));d.setAttribute('cy',y(pitch(d.v,d.pos)).toFixed(1));d.setAttribute('r',d.classList.contains('on')?r*1.9:r)});
  }

  // Click a chord: the voices move to the next one of its list
  var easing=0;
  function ease(){
    var far=false;
    shape.forEach(function(s,c){var to=CHORDS[names[c]];s.forEach(function(p,v){var d=to[v]-p;if(Math.abs(d)>.01){s[v]=still?to[v]:p+d*.16;far=true}else s[v]=to[v]})});
    draw();easing=far?requestAnimationFrame(ease):0;
  }
  keys.forEach(function(k,c){
    var list=k.getAttribute('data-list').split(' ');
    k.addEventListener('click',function(){
      names[c]=list[(list.indexOf(names[c])+1)%list.length];k.textContent=names[c];k.setAttribute('aria-label',names[c]+', chord '+(c+1)+' of 4. Click to change');
      if(!easing)easing=requestAnimationFrame(ease);
      if(!ctx)hear(c);
    });
  });

  // Sound: one filtered saw per note, a soft bass, a short echo
  var ctx=null,out,timer=0,next=0,step=0,start=0,queue=[],raf=0;
  function open(){
    var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    var a=new A();out=a.createGain();out.gain.value=.5;
    var delay=a.createDelay(1),back=a.createGain(),wet=a.createGain(),lim=a.createDynamicsCompressor();
    delay.delayTime.value=STEP*3;back.gain.value=.34;wet.gain.value=.3;
    out.connect(lim);out.connect(delay);delay.connect(back);back.connect(delay);delay.connect(wet);wet.connect(lim);lim.connect(a.destination);
    return a;
  }
  function note(a,midi,t,len,type,level,bright){
    var o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();
    o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);
    f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(bright,t);f.frequency.exponentialRampToValueAtTime(320,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02);
  }
  var once=null;
  function hear(c){           // a single chord, when the arpeggio is not running
    if(!once){once=open();if(!once)return}
    var a=once;a.resume();CHORDS[names[c]].slice(0,4).forEach(function(m,i){note(a,m,a.currentTime+.02+i*.045,.9,'sawtooth',.13,2200)});
  }
  function plan(){
    while(next<ctx.currentTime+.12){
      var c=Math.floor(step/8)%4,i=step%8,ch=CHORDS[names[c]];
      note(ctx,ch[ORDER[i]]+(i>5?12:0),next,.42,'sawtooth',.17,1500+900*Math.sin(step/16*Math.PI));
      if(i===0)note(ctx,ch[4]-12,next,STEP*7,'triangle',.3,700);
      queue.push({t:next,n:step%32});step++;next+=STEP;
    }
  }
  function frame(){
    while(queue.length&&queue[0].t<=ctx.currentTime){
      var n=queue.shift().n;
      dots.forEach(function(d,k){d.classList.toggle('on',k===n)});document.dispatchEvent(new Event('arp-note'));
      keys.forEach(function(k,c){k.classList.toggle('now',c===Math.floor(n/8))});
      draw();
    }
    var pos=((ctx.currentTime-start)/STEP/8+.35/8)%4;if(pos<0)pos=0;
    head.setAttribute('d','M'+(pos*W/4).toFixed(1)+' 0V'+H);
    raf=requestAnimationFrame(frame);
  }
  function stop(){
    clearInterval(timer);cancelAnimationFrame(raf);queue=[];if(ctx)ctx.close();ctx=null;
    box.classList.remove('playing');dots.forEach(function(d){d.classList.remove('on')});keys.forEach(function(k){k.classList.remove('now')});draw();
    play.setAttribute('aria-pressed','false');play.querySelector('span').textContent='Play these chords';
  }
  function go(){
    ctx=open();if(!ctx)return;ctx.resume();
    step=0;start=next=ctx.currentTime+.08;timer=setInterval(plan,30);plan();
    box.classList.add('playing');play.setAttribute('aria-pressed','true');play.querySelector('span').textContent='Stop';
    frame();
  }
  if(play){play.hidden=false;play.addEventListener('click',function(){ctx?stop():go()});
    document.addEventListener('visibilitychange',function(){if(document.hidden&&ctx)stop()})}

  build();
  var wait;addEventListener('resize',function(){clearTimeout(wait);wait=setTimeout(size,60)});
})();
