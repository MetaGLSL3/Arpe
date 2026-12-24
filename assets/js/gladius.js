(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Hero video: loaded only when motion is welcome; it can always be paused.
  var video = document.querySelector('.gl-hero-bg'), motion = document.querySelector('.gl-motion');
  var saving = navigator.connection && navigator.connection.saveData;
  if (video && !calm.matches && !saving) {
    video.src = window.innerWidth > 900 ? video.dataset.wide : video.dataset.small;
    var wanted = true;
    video.play().then(function () { motion.hidden = false; }, function () {});
    motion.addEventListener('click', function () {
      wanted = !wanted;
      if (wanted) video.play(); else video.pause();
      motion.textContent = wanted ? 'Pause background' : 'Play background';
    });
    new IntersectionObserver(function (e) { if (e[0].isIntersecting && wanted) video.play(); else video.pause(); }).observe(video);
  }

  // Live shader: the default shader of GLadius, with five of its numbers as uniforms.
  var bench = document.querySelector('.bench'), canvas = document.getElementById('gl-canvas');
  if (!bench) return;
  var inputs = [].slice.call(bench.querySelectorAll('input[type=range]'));
  var note = bench.querySelector('.bench-note'), play = bench.querySelector('[data-do=play]');

  function show(input) {
    var text = Number(input.value).toFixed(+input.dataset.digits);
    bench.querySelector('output[for=' + input.id + ']').textContent = text;
    var number = bench.querySelector('[data-num=' + input.id + ']');
    if (number.textContent !== text) {
      number.textContent = text;
      number.classList.add('hot');
      clearTimeout(number.timer);
      number.timer = setTimeout(function () { number.classList.remove('hot'); }, 350);
    }
    input.style.setProperty('--fill', 100 * (input.value - input.min) / (input.max - input.min) + '%');
  }
  inputs.forEach(function (i) { i.value = i.defaultValue; show(i); });

  var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  var program = gl && build();
  if (!program) {
    note.hidden = false;
    note.textContent = 'This browser cannot run the live version. Here is a still picture.';
  }

  function build() {
    var vertex = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}';
    var fragment = [
      '#version 300 es', 'precision highp float;', 'out vec4 fragColor;', 'uniform vec2 uSize;',
      'uniform float iTime, uDepth, uRadius, uTwist, uCells, uExposure;',
      'void main() {',
      '  vec3 rayDirection = normalize(vec3(2.0 * gl_FragCoord.xy, 1.0) - vec3(uSize, uSize.x));',
      '  vec4 light = vec4(0.0);', '  float rayDistance = 0.0;',
      '  for (int i = 1; i <= 90; i++) {',
      '    vec3 p = rayDistance * rayDirection;',
      '    vec3 t = vec3(atan(p.y, p.x + 0.000001), p.z / uDepth - iTime, length(p.xy) - uRadius);',
      '    float phase = iTime + float(i) * uTwist;',
      '    for (int o = 1; o <= 9; o++) { float f = float(o); t += sin(t.yzx * f + phase) / f; }',
      '    float s = 0.2 * length(vec4(0.2 * cos(uCells * t) - 0.2, t.z));',
      '    rayDistance += s;',
      '    light += (cos(t.x + vec4(0.0, 0.5, 1.0, 0.0)) + 1.0) / s / rayDistance;',
      '  }',
      '  fragColor = vec4(tanh(min(light * light / uExposure, 20.0)).rgb, 1.0);',
      '}'].join('\n');
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(function (s) {
      var shader = gl.createShader(s[0]);
      gl.shaderSource(shader, s[1]); gl.compileShader(shader); gl.attachShader(p, shader);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    return p;
  }

  var time = 2, last = 0, raf = 0, visible = false, playing = !calm.matches, width = 640;
  var steps = [], before = 0, settled = false;

  function draw() {
    if (!program) return;
    var box = canvas.parentNode.getBoundingClientRect(), w = Math.round(width), h = Math.max(1, Math.round(w * box.height / box.width));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(gl.getUniformLocation(program, 'uSize'), w, h);
    gl.uniform1f(gl.getUniformLocation(program, 'iTime'), time);
    inputs.forEach(function (i) { gl.uniform1f(gl.getUniformLocation(program, i.id), +i.value); });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    bench.classList.add('live');
  }

  // Every 24 frames: lower the resolution on a slow graphics card, raise it on a fast one.
  // When a smaller picture is no faster, the screen sets the pace, not the card: go back and stop there.
  function adapt(step) {
    if (steps.push(step) < 24) return;
    var pace = steps.sort(function (a, b) { return a - b; })[12];
    steps = [];
    if (before) {
      if (pace > before * 0.9) { width /= 0.75; settled = true; return; }
      before = 0;
    }
    if (pace > 26 && width > 240) { before = pace; width *= 0.75; }
    else if (pace < 19 && width < 960) width = Math.min(960, width * 1.2);
    else settled = true;
  }

  function frame(now) {
    raf = 0;
    if (!playing || !visible) return;
    var step = last ? now - last : 16;
    last = now;
    time += Math.min(step, 100) / 1000;
    if (!settled && step < 1000) adapt(step);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function wake() { last = 0; if (program && playing && visible && !raf) raf = requestAnimationFrame(frame); }
  function label() { play.textContent = playing ? 'Pause' : 'Play'; }

  inputs.forEach(function (i) { i.addEventListener('input', function () { show(i); if (!raf) draw(); }); });
  bench.querySelector('[data-do=reset]').addEventListener('click', function () {
    inputs.forEach(function (i) { i.value = i.defaultValue; show(i); });
    if (!raf) draw();
  });
  bench.querySelector('[data-do=dice]').addEventListener('click', function () {
    inputs.forEach(function (i) {
      var start = +i.defaultValue, k = Math.pow(2, Math.random() * 2 - 1);
      i.value = start * k; show(i);
    });
    if (!raf) draw();
  });
  play.addEventListener('click', function () { playing = !playing; label(); wake(); });
  play.disabled = !program;
  label();
  canvas.addEventListener('webglcontextlost', function () { program = null; bench.classList.remove('live'); play.disabled = true; });
  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting;
    if (visible) { draw(); wake(); }
  }, { rootMargin: '80px' }).observe(canvas.parentNode);
})();
