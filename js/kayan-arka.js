/* Kenarda eriyen kayan fotoğraf arka planı (giriş/kayıt ekranı).
   "Edge Blur Marquee Hero" (Cycloto) bileşeninin React'siz, saf JS uyarlaması: tek geçişte WebGL.
   KayanArka.start(kapsayıcı, [fotoğraf adresleri]) -> true/false (false: WebGL yok, eski görünüm kalır)
   KayanArka.stop() -> durdurur ve GPU belleğini boşaltır. */
(function () {
  "use strict";
  var VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos,0.0,1.0); }";
  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;",
    "uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;",
    "uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;",
    "uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;",
    "uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;",
    "uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;",
    "uniform sampler2D uTex;",
    "float pick(vec4 v, float r){ return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }",
    "float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }",
    "vec4 card(vec2 q){",
    "  vec2 c = uRes*0.5; float dy = q.y - c.y;",
    "  float rr = floor(dy/uPitch + uRows*0.5);",
    "  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows-1.0)) return vec4(0.0);",
    "  float rc = (rr - (uRows-1.0)*0.5)*uPitch;",
    "  float r = rr - uRows*floor((rr+0.5)/uRows);",
    "  float f = (q.x - c.x)/uStep + pick(uPos, r);",
    "  float s = floor(f + 0.5);",
    "  vec2 l = vec2((f - s)*uStep, dy - rc);",
    "  float a = clamp(0.5 - box(l, uCard*0.5, uRadius), 0.0, 1.0);",
    "  if (a <= 0.0) return vec4(0.0);",
    "  float cnt = max(pick(uCnt, r), 1.0);",
    "  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);",
    "  float col = floor(mod(idx + 0.5, uGrid.x));",
    "  float row = floor((idx + 0.5)/uGrid.x);",
    "  vec2 uv = clamp(l/uCard + 0.5, 0.002, 0.998);",
    "  vec3 rgb = texture2D(uTex, (vec2(col,row) + uv)/uGrid).rgb;",
    "  return vec4(rgb*a, a);",
    "}",
    "vec2 warp(vec2 d, float k, float e){",
    "  float e2 = e*e;",
    "  float ny = min(abs(d.y)/max(1.0, uRes.y*0.5), 1.2);",
    "  float z = 1.0 + uDepth*e2*k;",
    "  float sy = d.y/(z*(1.0 + uStretch*e2*k*(0.55 + 0.45*ny)));",
    "  float sx = d.x*(1.0 - uSmear*e2*k*0.35)/z;",
    "  sx += uWobble*e*uCard.x*0.05*sin(d.y*6.0/uCard.y + uTime*1.3);",
    "  sy += uWobble*e*uCard.y*0.03*sin(d.x*4.0/uCard.x - uTime*1.1);",
    "  return uRes*0.5 + vec2(sx, sy);",
    "}",
    "void main(){",
    "  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);",
    "  vec2 d0 = p - uRes*0.5;",
    "  float xn = d0.x/uEdge;",
    "  vec2 d = vec2(d0.x, d0.y/(1.0 + uCurve*xn*xn));",
    "  float e = smoothstep(uStart, 1.1, abs(d.x)/uEdge);",
    "  vec4 col;",
    "  if (e < 0.003) { col = card(uRes*0.5 + d); }",
    "  else {",
    "    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;",
    "    float dir = d.x < 0.0 ? -1.0 : 1.0;",
    "    for (int i = 0; i < 12; i++) {",
    "      float t = float(i)/11.0;",
    "      float k = 1.0 + (t - 0.5)*uRainbow*0.9;",
    "      vec2 j = vec2((t - 0.5)*uBlur*e*2.0*dir, (fract(t*7.13) - 0.5)*uBlur*e*0.7);",
    "      vec4 sm = card(warp(d + j, k, e));",
    "      vec3 w = vec3(1.0 - smoothstep(0.0,0.55,t), 1.0 - abs(t-0.5)*1.8, smoothstep(0.45,1.0,t));",
    "      w = mix(vec3(1.0), max(w,0.0), clamp(uRainbow,0.0,1.0));",
    "      acc += sm.rgb*w; ws += w; aSum += sm.a;",
    "    }",
    "    col = vec4(acc/max(ws, vec3(0.0001)), aSum/12.0);",
    "  }",
    "  float fx = p.x/uRes.x; float fy = p.y/uRes.y;",
    "  float fd = max(uFade,0.0001); float fe = max(uFadeY,0.0001);",
    "  col *= smoothstep(0.0,fd,fx)*smoothstep(0.0,fd,1.0-fx);",
    "  col *= smoothstep(0.0,fe,fy)*smoothstep(0.0,fe,1.0-fy);",
    "  gl_FragColor = col;",
    "}"
  ].join("\n");
  var NAMES = ["uRes","uCard","uGrid","uPos","uCnt","uOff","uRows","uPitch","uStep","uRadius","uBlur","uStretch","uSmear","uRainbow","uFade","uFadeY","uTime","uWobble","uEdge","uStart","uDepth","uCurve","uRepeat","uTex"];

  var S = null; /* çalışan örnek */

  function mod(n, m) { return ((n % m) + m) % m; }
  function compile(gl, type, src) {
    var sh = gl.createShader(type); if (!sh) return null;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }
  function loadImg(src) {
    return new Promise(function (res) {
      var i = new Image(); i.crossOrigin = "anonymous"; i.decoding = "async";
      i.onload = function () { res(i); }; i.onerror = function () { res(null); };
      i.src = src;
    });
  }

  function stop() {
    if (!S) return;
    var s = S; S = null;
    s.alive = false; cancelAnimationFrame(s.raf);
    if (s.ro) s.ro.disconnect();
    document.removeEventListener("visibilitychange", s.vis);
    try {
      var gl = s.gl;
      if (!gl.isContextLost()) {
        gl.useProgram(null);
        gl.detachShader(s.prog, s.vs); gl.detachShader(s.prog, s.fs);
        gl.deleteProgram(s.prog); gl.deleteShader(s.vs); gl.deleteShader(s.fs);
        gl.deleteBuffer(s.buf); gl.deleteTexture(s.tex);
      }
    } catch (e) {}
    if (s.canvas.parentNode) s.canvas.parentNode.removeChild(s.canvas);
    if (s.root) s.root.classList.remove("kayan-aktif");
  }

  function start(root, urls) {
    stop();
    if (!root || !urls || !urls.length) return false;
    var canvas = document.createElement("canvas");
    canvas.className = "kayan-canvas"; canvas.setAttribute("aria-hidden", "true");
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return false;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    var prog = vs && fs ? gl.createProgram() : null;
    if (!prog) return false;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    var buf = gl.createBuffer(), tex = gl.createTexture();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var u = {}; NAMES.forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    var maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);

    var coarse = matchMedia("(pointer: coarse)").matches;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ROWS = 3;
    /* her satır kendi fotoğraf dizisinden başlar */
    var perRow = Math.max(4, Math.min(8, Math.floor(urls.length / ROWS)));
    var lists = [], all = [], offs = [], cnt = [];
    for (var r = 0; r < ROWS; r++) {
      var l = []; for (var k = 0; k < perRow; k++) l.push(urls[(r * perRow * 2 + k * 3) % urls.length]);
      lists.push(l); offs.push(all.length); cnt.push(l.length); all = all.concat(l);
    }
    var st = {
      canvas: canvas, gl: gl, prog: prog, vs: vs, fs: fs, buf: buf, tex: tex, root: root,
      alive: true, raf: 0, pos: [0.15, 0.55, 0.35, 0], atlas: null, w: 0, h: 0, last: 0, ro: null
    };
    S = st;
    root.insertBefore(canvas, root.firstChild);

    function dims() {
      var small = st.w < 810;
      var cw = small ? 150 : 300, ch = small ? 112 : 225;
      var gap = small ? 17 : 26;
      return { cw: cw, ch: ch, gx: gap, gy: gap, step: cw + gap, pitch: ch + gap, edge: Math.max(st.w / 2, 300) };
    }
    function size() {
      var b = root.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) { st.w = b.width; st.h = b.height; }
    }
    size();
    st.ro = new ResizeObserver(size); st.ro.observe(root);

    /* fotoğraf atlası: tüm fotoğraflar kart oranında tek tuvale sığdırılır */
    var ratio = 4 / 3;
    var n = all.length, cols = Math.ceil(Math.sqrt(n)), rowsA = Math.ceil(n / cols);
    var cw = Math.min(coarse ? 400 : 560, Math.floor(maxTex / cols)), ch = Math.round(cw / ratio);
    if (ch * rowsA > maxTex) { ch = Math.floor(maxTex / rowsA); cw = Math.round(ch * ratio); }
    var ac = document.createElement("canvas"); ac.width = cols * cw; ac.height = rowsA * ch;
    var ctx = ac.getContext("2d");
    Promise.all(all.map(loadImg)).then(function (imgs) {
      if (!st.alive || S !== st) return;
      imgs.forEach(function (img, i) {
        var x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
        if (!img || !img.naturalWidth) { ctx.fillStyle = "#c9b8a0"; ctx.fillRect(x, y, cw, ch); return; }
        var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip();
        ctx.drawImage(img, x + (cw - w) / 2, y + (ch - h) / 2, w, h); ctx.restore();
      });
      gl.bindTexture(gl.TEXTURE_2D, st.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ac); }
      catch (e) { stop(); return; }   /* tuval "kirlendi" (CORS) → eski görünüm */
      st.atlas = { cols: cols, rows: rowsA };
      root.classList.add("kayan-aktif");
    });

    var dpr = coarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    var speed = reduce ? 0 : 36, dirs = [-1, 1, -1];
    function frame(time) {
      if (!st.alive) return;
      st.raf = requestAnimationFrame(frame);
      var dt = st.last ? Math.min(0.05, (time - st.last) / 1000) : 0; st.last = time;
      var D = dims();
      for (var r = 0; r < ROWS; r++) st.pos[r] += dirs[r] * (speed / D.step) * dt;
      if (!st.atlas || !st.w) return;
      var W = Math.max(1, Math.round(st.w * dpr)), H = Math.max(1, Math.round(st.h * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uCard, D.cw * dpr, D.ch * dpr);
      gl.uniform2f(u.uGrid, st.atlas.cols, st.atlas.rows);
      gl.uniform4f(u.uPos, st.pos[0], st.pos[1], st.pos[2], 0);
      gl.uniform4f(u.uCnt, cnt[0], cnt[1], cnt[2], 1);
      gl.uniform4f(u.uOff, offs[0], offs[1], offs[2], 0);
      gl.uniform1f(u.uRows, ROWS); gl.uniform1f(u.uPitch, D.pitch * dpr); gl.uniform1f(u.uStep, D.step * dpr);
      gl.uniform1f(u.uRadius, 18 * dpr);
      /* bulanıklık, akma, gökkuşağı ve dalgalanma kapalı: kenarlarda da fotoğraflar net kalır */
      gl.uniform1f(u.uBlur, 0); gl.uniform1f(u.uStretch, 0); gl.uniform1f(u.uDepth, 0);
      gl.uniform1f(u.uCurve, 0); gl.uniform1f(u.uRepeat, 1);
      gl.uniform1f(u.uSmear, 0); gl.uniform1f(u.uRainbow, 0);
      gl.uniform1f(u.uFade, 0.04); gl.uniform1f(u.uFadeY, 0.0);
      gl.uniform1f(u.uTime, time / 1000); gl.uniform1f(u.uWobble, 0);
      gl.uniform1f(u.uEdge, D.edge * dpr * 1000); gl.uniform1f(u.uStart, 0.52); gl.uniform1i(u.uTex, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    /* sekme arka plandayken durdur */
    st.vis = function () {
      cancelAnimationFrame(st.raf);
      if (!document.hidden && st.alive) { st.last = 0; st.raf = requestAnimationFrame(frame); }
    };
    document.addEventListener("visibilitychange", st.vis);
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); stop(); }, false);
    st.raf = requestAnimationFrame(frame);
    return true;
  }

  window.KayanArka = { start: start, stop: stop };
})();
