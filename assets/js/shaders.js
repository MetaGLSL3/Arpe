/* Live shaders. <div class="sky" data-shader="name" data-t="start"><img poster></div>
   The poster is the shader's own picture at the start time, so the live version takes over without a jump.
   One shader runs at a time (the most visible), 30 pictures a second, at a size the graphics card can follow. */
(function(){
  var skies=[].slice.call(document.querySelectorAll('.sky[data-shader]'));if(!skies.length||!window.WebGL2RenderingContext)return;
  var me=document.currentScript,base=me.src.replace(/js\/shaders\.js.*$/,'shaders/');
  var saver=navigator.connection&&navigator.connection.saveData;
  var playing=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!saver;
  var buttons=[].slice.call(document.querySelectorAll('.pause[data-sky]')),all=[],raf=0,last=0,sources={};
  var VS='#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}';
  function wrap(code){return '#version 300 es\nprecision highp float;precision highp int;\nuniform vec3 iResolution;uniform float iTime,uPulse;out vec4 color;\n'+code+
    '\nvoid main(){vec2 c=.5*iResolution.xy;mainImage(color,(gl_FragCoord.xy-c)/(1.+.05*uPulse)+c);color=vec4(clamp(color.rgb,0.,1.)*(1.+.4*uPulse),1);}'}
  function source(n){return sources[n]||(sources[n]=fetch(base+n+'.frag').then(function(r){if(!r.ok)throw 0;return r.text()}))}

  function Sky(box){
    var s=this;s.box=box;s.seen=0;s.pulse=0;s.programs={};s.budget=+box.getAttribute('data-budget')||13;
    s.name=box.getAttribute('data-shader');s.time=+box.getAttribute('data-t')||0;
  }
  Sky.prototype.start=function(){          // the graphics context is made the first time it is needed
    var s=this;if(s.gl||s.dead)return;
    var c=s.canvas=document.createElement('canvas');c.setAttribute('aria-hidden','true');
    var gl=s.gl=c.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
    if(!gl){s.dead=true;return}
    s.fast=gl.getExtension('KHR_parallel_shader_compile');
    c.addEventListener('webglcontextlost',function(){s.dead=true;s.gl=null;s.box.classList.remove('live')});
    s.box.appendChild(c);s.use(s.name);
  };
  Sky.prototype.use=function(name){
    var s=this,gl=s.gl;s.name=name;s.ready=null;s.box.classList.remove('live');
    if(!gl)return;
    if(s.programs[name]){s.go(s.programs[name]);return}
    source(name).then(function(code){
      var p=gl.createProgram();
      [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,wrap(code)]].forEach(function(x){var h=gl.createShader(x[0]);gl.shaderSource(h,x[1]);gl.compileShader(h);gl.attachShader(p,h)});
      gl.linkProgram(p);
      (function wait(){               // compiling can take a while: the page stays free meanwhile
        if(s.fast&&!gl.isContextLost()&&!gl.getProgramParameter(p,s.fast.COMPLETION_STATUS_KHR))return setTimeout(wait,60);
        if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;
        s.programs[name]={p:p,r:gl.getUniformLocation(p,'iResolution'),t:gl.getUniformLocation(p,'iTime'),u:gl.getUniformLocation(p,'uPulse'),w:0};
        if(s.name===name)s.go(s.programs[name]);
      })();
    }).catch(function(){});
  };
  Sky.prototype.go=function(prog){this.ready=prog;this.count=0;this.gl.useProgram(prog.p);this.slow=0;if(!prog.w)this.fit();wake()};
  Sky.prototype.draw=function(w,timed){
    var s=this,gl=s.gl,c=s.canvas,b=s.box,h=Math.max(1,Math.round(w*b.clientHeight/Math.max(1,b.clientWidth)));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    gl.viewport(0,0,w,h);gl.uniform3f(s.ready.r,w,h,1);gl.uniform1f(s.ready.t,s.time);gl.uniform1f(s.ready.u,s.pulse);
    var t=performance.now();gl.drawArrays(gl.TRIANGLES,0,3);
    if(timed){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return performance.now()-t}
  };
  // Two small pictures give the cost of a pixel, then the width that fits the budget. Never sharper than the screen.
  Sky.prototype.fit=function(){
    var s=this,b=s.box,shape=b.clientHeight/Math.max(1,b.clientWidth),cost=function(w){return Math.min(s.draw(w,true),s.draw(w,true))};
    s.draw(160,true);
    var a=cost(160),c=cost(448),pixel=Math.max(1e-6,(c-a)/((448*448-160*160)*shape));
    s.ready.w=Math.round(Math.min(b.clientWidth*Math.min(devicePixelRatio||1,1.5),1920,Math.max(300,Math.sqrt(s.budget/pixel/shape))));
  };

  function best(){var b=null;all.forEach(function(s){if(s.seen>0&&!s.dead&&(!b||s.seen>b.seen))b=s});return b}
  function frame(now){
    raf=0;var s=best();if(!s||!playing||document.hidden)return;
    raf=requestAnimationFrame(frame);
    s.start();if(!s.ready)return;
    if(last&&now-last<30)return;
    if(last&&s.count>20){           // the card does not follow: make the picture smaller
      s.slow=s.slow*.95+(now-last)*.05;if(s.slow>44&&s.ready.w>300){s.ready.w=Math.round(Math.max(300,s.ready.w*.8));s.count=0;s.slow=0}
    }
    s.time+=Math.min(last?now-last:33,100)/1000;last=now;
    s.pulse*=.86;if(s.pulse<.01)s.pulse=0;
    s.count++;
    s.draw(s.ready.w);s.box.classList.add('live');
  }
  function wake(){if(!raf&&playing){last=0;raf=requestAnimationFrame(frame)}}
  function label(){buttons.forEach(function(b){b.textContent=playing?'Pause animation':'Play animation'})}

  skies.forEach(function(b){var s=new Sky(b);b.sky=s;all.push(s)});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.sky.seen=e.isIntersecting?e.intersectionRect.height:0});wake()},{threshold:[0,.1,.25,.5,.75,1]});
  skies.forEach(function(b){io.observe(b)});
  buttons.forEach(function(b){b.hidden=false;b.addEventListener('click',function(){playing=!playing;label();wake()})});label();
  document.addEventListener('visibilitychange',wake);
  document.addEventListener('arp-note',function(){if(all[0]&&playing)all[0].pulse=1});      // sent by home.js for each note

  // Home gallery: choose a shader, read its code, copy it
  var g=document.querySelector('.gal');if(!g)return;
  var view=g.querySelector('.sky'),img=view.querySelector('img'),picks=[].slice.call(g.querySelectorAll('.gal-pick button')),code=g.querySelector('.gal-code'),pre=code.querySelector('code'),open=g.querySelector('[data-code]'),copy=g.querySelector('[data-copy-code]');
  var now=picks[0];
  function text(){return source(now.getAttribute('data-name'))}
  function fill(){pre.textContent='Loading…';var asked=now;text().then(function(t){if(asked===now)pre.textContent=t;code.scrollTop=0},function(){pre.textContent='The code could not be loaded.'})}
  picks.forEach(function(b){b.addEventListener('click',function(){
    now=b;picks.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    img.src=b.getAttribute('data-poster');view.sky.time=+b.getAttribute('data-t');view.sky.use(b.getAttribute('data-name'));
    g.querySelector('.gal-name').textContent=b.textContent.trim();g.querySelector('.gal-line').innerHTML=b.querySelector('template').innerHTML;
    if(!code.hidden)fill();wake();
  })});
  open.hidden=copy.hidden=false;
  open.addEventListener('click',function(){code.hidden=!code.hidden;open.setAttribute('aria-expanded',!code.hidden);open.textContent=code.hidden?'Read the code':'Hide the code';if(!code.hidden)fill()});
  copy.addEventListener('click',function(){text().then(function(t){return navigator.clipboard.writeText(t)}).then(function(){copy.textContent='Copied'},function(){copy.textContent='Copy failed'});setTimeout(function(){copy.textContent='Copy the code'},1800)});
})();
