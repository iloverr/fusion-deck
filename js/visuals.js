/* ============================================================
   visuals.js - canvas / WebGL engines for "BUILD A SUN"
   starfield (always) + hero raymarch + sun + torus + laser + scope + globe + trend + sunset
   ============================================================ */
(function () {
  "use strict";

  var D = document;
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

  var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
  function now() {
    var p = (window.performance && performance.now) ? performance.now() : Date.now();
    return (p - t0) / 1000;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rgba(r, g, b, a) { return "rgba(" + r + "," + g + "," + b + "," + a + ")"; }

  var MODULES = {};
  var active = -1;
  var hero = null;
  var starfield = null;
  var warned = false;

  function fitCanvas(cv, ctx, maxDpr) {
    var rect = cv.getBoundingClientRect();
    var w = Math.max(2, Math.round(rect.width));
    var h = Math.max(2, Math.round(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 2);
    var pw = Math.round(w * dpr);
    var ph = Math.round(h * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h, dpr: dpr };
  }

  function watch(el, fn) {
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { fn(); });
      ro.observe(el);
      return ro;
    }
    window.addEventListener("resize", fn);
    return null;
  }

  /* ---------------- starfield (always on) ---------------- */
  function makeStarfield() {
    var cv = D.getElementById("starfield");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, stars = [], shots = [], mx = 0.5, my = 0.5;

    function resize() {
      var r = fitCanvas(cv, ctx, 1.6);
      w = r.w; h = r.h;
      stars = [];
      var n = Math.round((w * h) / 11000);
      if (n < 70) { n = 70; }
      if (n > 230) { n = 230; }
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.1,
          a: 0.25 + Math.random() * 0.65,
          ph: Math.random() * 6.283,
          sp: 0.4 + Math.random() * 1.4,
          d: 0.3 + Math.random() * 1.0,
          v: 0.6 + Math.random() * 2.2
        });
      }
    }

    if (window.matchMedia && window.matchMedia("(pointer:fine)").matches) {
      window.addEventListener("mousemove", function (e) {
        mx = e.clientX / Math.max(1, window.innerWidth);
        my = e.clientY / Math.max(1, window.innerHeight);
      }, { passive: true });
    }

    function draw(t) {
      if (!w) { resize(); }
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
        var px = s.x + (mx - 0.5) * 16 * s.d;
        var py = s.y + (my - 0.5) * 10 * s.d;
        py = py + t * s.v * 0.6;
        py = ((py % (h + 60)) + h + 60) % (h + 60) - 30;
        var al = s.a * (0.35 + 0.65 * tw);
        ctx.fillStyle = rgba(190, 232, 255, al);
        ctx.beginPath();
        ctx.arc(px, py, s.r * (0.7 + tw * 0.6), 0, 6.283);
        ctx.fill();
      }
      if (!reduce && Math.random() < 0.006 && shots.length < 3) {
        shots.push({
          x: Math.random() * w * 0.8 + w * 0.1,
          y: Math.random() * h * 0.5,
          vx: (Math.random() < 0.5 ? -1 : 1) * (220 + Math.random() * 180),
          vy: 110 + Math.random() * 130,
          life: 1
        });
      }
      for (var k = shots.length - 1; k >= 0; k--) {
        var sh = shots[k];
        sh.x += sh.vx * 0.016;
        sh.y += sh.vy * 0.016;
        sh.life -= 0.018;
        if (sh.life <= 0) { shots.splice(k, 1); continue; }
        var g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 0.16, sh.y - sh.vy * 0.16);
        g.addColorStop(0, rgba(210, 248, 255, 0.9 * sh.life));
        g.addColorStop(1, rgba(95, 242, 255, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.16, sh.y - sh.vy * 0.16);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- WebGL hero: raymarched torus ---------------- */
  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      if (window.console) { console.warn("shader", gl.getShaderInfoLog(sh)); }
      return null;
    }
    return sh;
  }

  function makeHero() {
    var cv = D.getElementById("hero-gl");
    if (!cv) { return null; }
    var gl = null;
    try {
      gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    } catch (e1) { gl = null; }
    if (!gl) { gl = cv.getContext("experimental-webgl"); }
    if (!gl) { return null; }
    var vsEl = D.getElementById("vs-src");
    var fsEl = D.getElementById("fs-src");
    if (!vsEl || !fsEl) { return null; }
    var vs = compile(gl, gl.VERTEX_SHADER, vsEl.textContent);
    var fs = compile(gl, gl.FRAGMENT_SHADER, fsEl.textContent);
    if (!vs || !fs) { return null; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (window.console) { console.warn("link", gl.getProgramInfoLog(prog)); }
      return null;
    }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uTime = gl.getUniformLocation(prog, "uTime");
    var uRes = gl.getUniformLocation(prog, "uRes");
    var scale = 0.62;

    function resize() {
      var rect = cv.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var pw = Math.max(2, Math.round(rect.width * dpr * scale));
      var ph = Math.max(2, Math.round(rect.height * dpr * scale));
      if (cv.width !== pw || cv.height !== ph) {
        cv.width = pw;
        cv.height = ph;
      }
      gl.viewport(0, 0, cv.width, cv.height);
    }

    function draw(t) {
      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); }, false);
    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize, active: false };
  }

  /* ---------------- slide 2: the sun ---------------- */
  function makeSun() {
    var cv = D.getElementById("sun-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0;

    function resize() { var r = fitCanvas(cv, ctx, 2); w = r.w; h = r.h; }

    function draw(t) {
      if (!w) { resize(); }
      ctx.clearRect(0, 0, w, h);
      var cx = w * 0.5, cy = h * 0.5;
      var R = Math.min(w, h) * 0.265;
      ctx.globalCompositeOperation = "lighter";

      var g1 = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2.15);
      g1.addColorStop(0, "rgba(255,140,40,0.30)");
      g1.addColorStop(0.45, "rgba(255,70,25,0.10)");
      g1.addColorStop(1, "rgba(255,40,20,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      var i, a, len;
      for (i = 0; i < 84; i++) {
        a = (i / 84) * 6.283 + t * 0.05;
        len = R * (1.16 + 0.20 * Math.sin(i * 12.9 + t * 0.9) + 0.10 * Math.sin(i * 5.3 - t * 0.6));
        var x1 = cx + Math.cos(a) * R * 1.02;
        var y1 = cy + Math.sin(a) * R * 1.02;
        var x2 = cx + Math.cos(a) * len;
        var y2 = cy + Math.sin(a) * len;
        var lg = ctx.createLinearGradient(x1, y1, x2, y2);
        lg.addColorStop(0, "rgba(255,190,90,0.22)");
        lg.addColorStop(1, "rgba(255,90,40,0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
      var g2 = ctx.createRadialGradient(cx - R * 0.22, cy - R * 0.26, R * 0.04, cx, cy, R * 1.05);
      g2.addColorStop(0, "#fffdf0");
      g2.addColorStop(0.26, "#ffe08a");
      g2.addColorStop(0.6, "#ff9d2e");
      g2.addColorStop(0.86, "#ff5a12");
      g2.addColorStop(1, "#bf2508");
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, 6.283);
      ctx.fillStyle = g2;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.995, 0, 6.283);
      ctx.clip();
      ctx.globalCompositeOperation = "overlay";
      for (i = 0; i < 30; i++) {
        var ang = i * 2.399 + t * 0.14;
        var dist = R * (0.15 + 0.72 * hash(i * 3.7));
        var px = cx + Math.cos(ang) * dist;
        var py = cy + Math.sin(ang) * dist;
        var rad = R * (0.10 + 0.20 * hash(i * 7.3));
        var gg = ctx.createRadialGradient(px, py, 0, px, py, rad);
        gg.addColorStop(0, "rgba(255,246,190,0.30)");
        gg.addColorStop(0.5, "rgba(255,150,40,0.16)");
        gg.addColorStop(1, "rgba(255,80,20,0)");
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, 6.283);
        ctx.fill();
      }
      ctx.restore();

      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255,214,130,0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.005, 0, 6.283);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- slide 3: draggable torus ---------------- */
  function makeTorus() {
    var cv = D.getElementById("torus-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, S = 140;
    var rotY = 0.6, rotX = -0.36;
    var dragging = false, lastX = 0, lastY = 0, lastDragT = -10;
    var R = 1, r = 0.31;

    function resize() {
      var rr = fitCanvas(cv, ctx, 2);
      w = rr.w; h = rr.h;
      S = Math.min(w, h) * 0.315;
    }

    function project(x, y, z) {
      var cy = Math.cos(rotY), sy = Math.sin(rotY);
      var x1 = x * cy + z * sy;
      var z1 = -x * sy + z * cy;
      var cx2 = Math.cos(rotX), sx2 = Math.sin(rotX);
      var y1 = y * cx2 - z1 * sx2;
      var z2 = y * sx2 + z1 * cx2;
      var f = 3.8 / (3.8 + z2);
      return { x: w * 0.5 + x1 * S * f, y: h * 0.5 + y1 * S * f, z: z2, f: f };
    }

    function draw(t) {
      if (!w) { resize(); }
      ctx.clearRect(0, 0, w, h);
      if (!dragging && t - lastDragT > 2.2) { rotY += 0.0042; }
      ctx.globalCompositeOperation = "lighter";

      var g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, S * 1.25);
      g.addColorStop(0, "rgba(255,79,216,0.22)");
      g.addColorStop(0.45, "rgba(120,60,255,0.08)");
      g.addColorStop(1, "rgba(40,20,120,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      /* torus body: poloidal cross-sections */
      var c, j, phi, theta, pt, rad;
      for (c = 0; c < 30; c++) {
        phi = (c / 30) * 6.283;
        ctx.beginPath();
        for (j = 0; j <= 40; j++) {
          theta = (j / 40) * 6.283;
          rad = R + r * Math.cos(theta);
          pt = project(rad * Math.cos(phi), r * Math.sin(theta), rad * Math.sin(phi));
          if (j === 0) { ctx.moveTo(pt.x, pt.y); } else { ctx.lineTo(pt.x, pt.y); }
        }
        ctx.strokeStyle = "rgba(95,242,255,0.075)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      /* torus body: toroidal hoops (brighter on the outer equator) */
      for (c = 0; c < 9; c++) {
        theta = (c / 9) * 6.283;
        rad = R + r * Math.cos(theta);
        ctx.beginPath();
        for (j = 0; j <= 120; j++) {
          phi = (j / 120) * 6.283;
          pt = project(rad * Math.cos(phi), r * Math.sin(theta), rad * Math.sin(phi));
          if (j === 0) { ctx.moveTo(pt.x, pt.y); } else { ctx.lineTo(pt.x, pt.y); }
        }
        ctx.strokeStyle = "rgba(120,238,255," + (0.07 + 0.20 * Math.max(0, Math.cos(theta))) + ")";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      /* helical magnetic field lines, q = 3 */
      var k, i, steps = 320, u, th, rr, q;
      for (k = 0; k < 3; k++) {
        var phase = (k / 3) * 6.283;
        ctx.beginPath();
        for (i = 0; i <= steps; i++) {
          u = (i / steps) * 6.283 * 1.25;
          th = 3.0 * u + phase;
          rr = R + r * 0.98 * Math.cos(th);
          q = project(rr * Math.cos(u), r * 0.98 * Math.sin(th), rr * Math.sin(u));
          if (i === 0) { ctx.moveTo(q.x, q.y); } else { ctx.lineTo(q.x, q.y); }
        }
        ctx.strokeStyle = "rgba(120,248,255,0.40)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      /* counter-winding strand, magenta */
      for (k = 0; k < 2; k++) {
        var phase2 = (k / 2) * 6.283 + 1.1;
        ctx.beginPath();
        for (i = 0; i <= steps; i++) {
          u = (i / steps) * 6.283 * 1.25;
          th = -3.0 * u + phase2;
          rr = R + r * 0.88 * Math.cos(th);
          q = project(rr * Math.cos(u), r * 0.88 * Math.sin(th), rr * Math.sin(u));
          if (i === 0) { ctx.moveTo(q.x, q.y); } else { ctx.lineTo(q.x, q.y); }
        }
        ctx.strokeStyle = "rgba(255,110,235,0.26)";
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }

      /* plasma particles */
      for (i = 0; i < 52; i++) {
        var pa = i * 2.399 + t * (0.35 + hash(i) * 0.5);
        var pt2 = (i / 52) * 6.283 * 4 + t * 0.22;
        var th3 = 2.0 * pt2 + pa;
        var rr3 = R + r * 0.92 * Math.cos(th3);
        var X3 = rr3 * Math.cos(pt2);
        var Z3 = rr3 * Math.sin(pt2);
        var Y3 = r * 0.92 * Math.sin(th3);
        var q3 = project(X3, Y3, Z3);
        var al = 0.25 + 0.55 * (q3.z < 0 ? 1 : 0.35);
        ctx.fillStyle = "rgba(190,245,255," + al + ")";
        ctx.beginPath();
        ctx.arc(q3.x, q3.y, 1.6 * q3.f, 0, 6.283);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    }

    cv.addEventListener("pointerdown", function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lastDragT = now();
      cv.style.cursor = "grabbing";
      if (cv.setPointerCapture) { try { cv.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    });
    window.addEventListener("pointermove", function (e) {
      if (!dragging) { return; }
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.008;
      rotX = clamp(rotX + dy * 0.006, -1.2, 1.2);
      lastDragT = now();
    });
    window.addEventListener("pointerup", function () {
      if (!dragging) { return; }
      dragging = false;
      lastDragT = now();
      cv.style.cursor = "grab";
    });

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- slide 4: EAST oscilloscope ---------------- */
  function makeScope() {
    var cv = D.getElementById("scope-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0;

    function resize() { var r = fitCanvas(cv, ctx, 2); w = r.w; h = r.h; }

    function trace(t, color, base, amp, freq, phase, jitter) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 2) {
        var y = base + Math.sin(x * freq + t * 3.1 + phase) * amp;
        y += Math.sin(x * freq * 2.7 - t * 5.3 + phase) * amp * 0.33;
        y += (hash(x * 0.37 + phase) - 0.5) * jitter;
        if (x === 0) { ctx.moveTo(x, y); } else { ctx.lineTo(x, y); }
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    function draw(t) {
      if (!w) { resize(); }
      ctx.clearRect(0, 0, w, h);
      var i;
      ctx.strokeStyle = "rgba(95,242,255,0.09)";
      ctx.lineWidth = 1;
      for (i = 0; i <= 16; i++) {
        var gx = (i / 16) * w;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (i = 0; i <= 8; i++) {
        var gy = (i / 8) * h;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.shadowBlur = 12;
      ctx.shadowColor = "rgba(255,79,216,0.9)";
      trace(t, "rgba(255,96,224,0.9)", h * 0.5, h * 0.17, 0.035, 0, 2.2);
      ctx.shadowColor = "rgba(95,242,255,0.9)";
      trace(t, "rgba(95,242,255,0.85)", h * 0.5, h * 0.10, 0.061, 2.1, 1.4);
      ctx.shadowBlur = 0;

      var sx = (t * 110) % w;
      var gx2 = ctx.createLinearGradient(sx - 30, 0, sx + 8, 0);
      gx2.addColorStop(0, "rgba(95,242,255,0)");
      gx2.addColorStop(1, "rgba(95,242,255,0.35)");
      ctx.fillStyle = gx2;
      ctx.fillRect(sx - 30, 0, 38, h);
      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- slide 5: globe ---------------- */
  function makeGlobe() {
    var cv = D.getElementById("globe-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, S = 150, pts = [];
    var CITIES = [
      { n: "合肥 EAST", lat: 31.8, lon: 117.3, home: true },
      { n: "ITER 卡达拉舍", lat: 43.7, lon: 5.8 },
      { n: "SPARC 波士顿", lat: 42.4, lon: -71.1 },
      { n: "Helion 埃弗里特", lat: 48.0, lon: -122.2 },
      { n: "HL-3 成都", lat: 30.6, lon: 104.1 }
    ];

    function resize() {
      var r = fitCanvas(cv, ctx, 2);
      w = r.w; h = r.h;
      S = Math.min(w, h) * 0.35;
      pts = [];
      var N = 760;
      var golden = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - (i / (N - 1)) * 2;
        var rr = Math.sqrt(1 - y * y);
        var th = golden * i;
        pts.push([Math.cos(th) * rr, y, Math.sin(th) * rr]);
      }
    }

    function toVec(lat, lon) {
      var la = (lat * Math.PI) / 180;
      var lo = (lon * Math.PI) / 180;
      return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
    }

    function project(v, t) {
      var ry = t * 0.16 + 2.4;
      var tilt = -0.3;
      var x = v[0], y = v[1], z = v[2];
      var cy = Math.cos(ry), sy = Math.sin(ry);
      var x1 = x * cy + z * sy;
      var z1 = -x * sy + z * cy;
      var cx2 = Math.cos(tilt), sx2 = Math.sin(tilt);
      var y1 = y * cx2 - z1 * sx2;
      var z2 = y * sx2 + z1 * cx2;
      var f = 1 / (1 + z2 * 0.30);
      return { x: w * 0.5 + x1 * S * f, y: h * 0.5 - y1 * S * f, z: z2, f: f };
    }

    function draw(t) {
      if (!w) { resize(); }
      ctx.clearRect(0, 0, w, h);
      var cx = w * 0.5, cy = h * 0.5;

      var g = ctx.createRadialGradient(cx, cy, S * 0.2, cx, cy, S * 1.6);
      g.addColorStop(0, "rgba(30,90,150,0.22)");
      g.addColorStop(0.55, "rgba(20,40,110,0.10)");
      g.addColorStop(1, "rgba(10,10,40,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      var i, j, q;
      /* lat / lon wireframe */
      ctx.strokeStyle = "rgba(95,242,255,0.10)";
      ctx.lineWidth = 1;
      for (i = -3; i <= 3; i++) {
        var lat = (i / 3.4) * 90;
        ctx.beginPath();
        for (j = 0; j <= 90; j++) {
          q = project(toVec(lat, (j / 90) * 360), t);
          if (q.z > 0.35) { continue; }
          if (j === 0) { ctx.moveTo(q.x, q.y); } else { ctx.lineTo(q.x, q.y); }
        }
        ctx.stroke();
      }
      for (i = 0; i < 12; i++) {
        ctx.beginPath();
        for (j = 0; j <= 45; j++) {
          q = project(toVec(-90 + (j / 45) * 180, (i / 12) * 360), t);
          if (q.z > 0.35) { continue; }
          if (j === 0) { ctx.moveTo(q.x, q.y); } else { ctx.lineTo(q.x, q.y); }
        }
        ctx.stroke();
      }

      /* surface dots */
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < pts.length; i++) {
        q = project(pts[i], t);
        if (q.z > 0.55) { continue; }
        var al = 0.14 + 0.5 * (1 - (q.z + 1) / 2);
        ctx.fillStyle = "rgba(120,225,255," + al * 0.8 + ")";
        ctx.fillRect(q.x, q.y, 1.3, 1.3);
      }

      /* arcs from home */
      var home = toVec(CITIES[0].lat, CITIES[0].lon);
      var hp = project(home, t);
      for (i = 0; i < CITIES.length; i++) {
        if (CITIES[i].home) { continue; }
        var other = toVec(CITIES[i].lat, CITIES[i].lon);
        var dot = home[0] * other[0] + home[1] * other[1] + home[2] * other[2];
        var omega = Math.acos(clamp(dot, -1, 1));
        ctx.beginPath();
        var steps = 40;
        for (j = 0; j <= steps; j++) {
          var p = j / steps;
          var s1 = Math.sin((1 - p) * omega) / Math.sin(omega || 1);
          var s2 = Math.sin(p * omega) / Math.sin(omega || 1);
          var vx = home[0] * s1 + other[0] * s2;
          var vy = home[1] * s1 + other[1] * s2;
          var vz = home[2] * s1 + other[2] * s2;
          var lift = 1 + 0.12 * Math.sin(p * Math.PI);
          q = project([vx * lift, vy * lift, vz * lift], t);
          if (j === 0) { ctx.moveTo(q.x, q.y); } else { ctx.lineTo(q.x, q.y); }
        }
        ctx.strokeStyle = "rgba(95,242,255,0.38)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        var pt2 = ((t * 0.22 + i * 0.17) % 1);
        var s3 = Math.sin((1 - pt2) * omega) / Math.sin(omega || 1);
        var s4 = Math.sin(pt2 * omega) / Math.sin(omega || 1);
        var px = home[0] * s3 + other[0] * s4;
        var py = home[1] * s3 + other[1] * s4;
        var pz = home[2] * s3 + other[2] * s4;
        var lift2 = 1 + 0.12 * Math.sin(pt2 * Math.PI);
        var q2 = project([px * lift2, py * lift2, pz * lift2], t);
        ctx.fillStyle = "rgba(255,140,240,0.95)";
        ctx.beginPath();
        ctx.arc(q2.x, q2.y, 2.4, 0, 6.283);
        ctx.fill();
      }

      /* city markers + collision-free labels */
      ctx.globalCompositeOperation = "source-over";
      var placedLabels = [];
      for (i = 0; i < CITIES.length; i++) {
        var v = toVec(CITIES[i].lat, CITIES[i].lon);
        var cp = project(v, t);
        if (cp.z > 0.30) { continue; }
        var pulse = 3 + 2.5 * (0.5 + 0.5 * Math.sin(t * 2.4 + i));
        if (CITIES[i].home) {
          ctx.strokeStyle = "rgba(255,215,120,0.85)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, pulse + 4, 0, 6.283);
          ctx.stroke();
        }
        ctx.fillStyle = CITIES[i].home ? "rgba(255,225,150,1)" : "rgba(95,242,255,0.95)";
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, CITIES[i].home ? 3.4 : 2.4, 0, 6.283);
        ctx.fill();

        ctx.font = "11px 'Microsoft YaHei', 'Segoe UI', sans-serif";
        var tw = ctx.measureText(CITIES[i].n).width;
        var cands = [[10, -7], [10, 16], [-10 - tw, -7], [-10 - tw, 16], [10, 34], [-10 - tw, 34]];
        var chosen = null;
        for (var ci = 0; ci < cands.length; ci++) {
          var bx = cp.x + cands[ci][0];
          var by = cp.y + cands[ci][1];
          var rect = { x: bx - 3, y: by - 10, w: tw + 6, h: 14 };
          if (rect.x < 4 || rect.y < 4 || rect.x + rect.w > w - 4 || rect.y + rect.h > h - 4) { continue; }
          var free = true;
          for (var pi = 0; pi < placedLabels.length; pi++) {
            var o = placedLabels[pi];
            if (rect.x < o.x + o.w && rect.x + rect.w > o.x && rect.y < o.y + o.h && rect.y + rect.h > o.y) { free = false; break; }
          }
          if (free) { chosen = rect; break; }
        }
        if (!chosen) { continue; }
        placedLabels.push(chosen);
        var ax = chosen.x < cp.x ? chosen.x + chosen.w : chosen.x;
        ctx.strokeStyle = "rgba(120,200,235,0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y);
        ctx.lineTo(ax, chosen.y + chosen.h * 0.5);
        ctx.stroke();
        ctx.fillStyle = CITIES[i].home ? "rgba(255,235,180,0.98)" : "rgba(175,232,255,0.9)";
        ctx.fillText(CITIES[i].n, chosen.x + 3, chosen.y + chosen.h - 4);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- slide 8: sunset ---------------- */
  function makeSunset() {
    var cv = D.getElementById("sunset-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0;
    var sunCv = D.createElement("canvas");
    var sunCtx = sunCv.getContext("2d");
    var sdpr = 1;

    function resize() {
      var r = fitCanvas(cv, ctx, 2);
      w = r.w; h = r.h;
      sdpr = Math.min(window.devicePixelRatio || 1, 2);
    }

    function draw(t) {
      if (!w) { resize(); }
      var horizon = h * 0.66;
      var R = Math.min(w * 0.145, h * 0.26);

      var sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#060312");
      sky.addColorStop(0.38, "#160628");
      sky.addColorStop(0.56, "#3d0b3f");
      sky.addColorStop(0.62, "#7a1448");
      sky.addColorStop(0.72, "#1a0526");
      sky.addColorStop(1, "#08020f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      var i;
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 90; i++) {
        var sx = hash(i * 1.7) * w;
        var sy = hash(i * 3.1) * horizon * 0.95;
        var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + hash(i) * 1.6) + i));
        ctx.fillStyle = rgba(220, 240, 255, tw * 0.55);
        ctx.fillRect(sx, sy, 1.4, 1.4);
      }

      var glow = ctx.createRadialGradient(w * 0.5, horizon, R * 0.2, w * 0.5, horizon, R * 3.6);
      glow.addColorStop(0, "rgba(255,110,140,0.55)");
      glow.addColorStop(0.35, "rgba(255,60,120,0.20)");
      glow.addColorStop(1, "rgba(120,20,90,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      var D2 = Math.round(R * 2);
      if (sunCv.width !== Math.round(D2 * sdpr) || sunCv.height !== Math.round(D2 * sdpr)) {
        sunCv.width = Math.round(D2 * sdpr);
        sunCv.height = Math.round(D2 * sdpr);
      }
      sunCtx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      sunCtx.clearRect(0, 0, D2, D2);
      var sg = sunCtx.createRadialGradient(D2 * 0.38, D2 * 0.38, D2 * 0.02, D2 * 0.5, D2 * 0.5, D2 * 0.5);
      sg.addColorStop(0, "#fff6c8");
      sg.addColorStop(0.32, "#ffd45e");
      sg.addColorStop(0.62, "#ff8a2b");
      sg.addColorStop(0.86, "#ff3f6e");
      sg.addColorStop(1, "#c0145e");
      sunCtx.fillStyle = sg;
      sunCtx.beginPath();
      sunCtx.arc(D2 * 0.5, D2 * 0.5, D2 * 0.48, 0, 6.283);
      sunCtx.fill();
      sunCtx.globalCompositeOperation = "destination-out";
      for (i = 0; i < 8; i++) {
        var gy = D2 * (0.50 + i * 0.058);
        var gh = 1.5 + i * 1.35;
        sunCtx.fillRect(0, gy, D2, gh);
      }
      sunCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(sunCv, w * 0.5 - D2 * 0.5, horizon - D2 * 0.72, D2, D2);

      /* perspective grid */
      ctx.globalCompositeOperation = "lighter";
      var vpx = w * 0.5;
      ctx.lineWidth = 1.1;
      var m;
      for (m = -16; m <= 16; m++) {
        ctx.strokeStyle = "rgba(255,79,216,0.20)";
        ctx.beginPath();
        ctx.moveTo(vpx + m * (w / 9), h + 6);
        ctx.lineTo(vpx + m * (w / 220), horizon + 1);
        ctx.stroke();
      }
      var flow = (t * 0.32) % 1;
      for (i = 0; i < 16; i++) {
        var p = (i + flow) / 16;
        var yy = horizon + (h - horizon) * p * p;
        var al2 = 0.05 + 0.28 * p;
        ctx.strokeStyle = "rgba(95,242,255," + al2 + ")";
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }

      var hz = ctx.createLinearGradient(0, horizon - 4, 0, horizon + 4);
      hz.addColorStop(0, "rgba(255,150,200,0)");
      hz.addColorStop(0.5, "rgba(255,190,220,0.85)");
      hz.addColorStop(1, "rgba(255,120,190,0)");
      ctx.fillStyle = hz;
      ctx.fillRect(0, horizon - 4, w, 8);

      var reflect = ctx.createLinearGradient(0, horizon, 0, horizon + h * 0.20);
      reflect.addColorStop(0, "rgba(255,70,140,0.20)");
      reflect.addColorStop(1, "rgba(255,70,140,0)");
      ctx.fillStyle = reflect;
      ctx.fillRect(w * 0.5 - R * 1.3, horizon, R * 2.6, h * 0.20);

      ctx.globalCompositeOperation = "source-over";
      var veil = ctx.createLinearGradient(0, 0, 0, h * 0.54);
      veil.addColorStop(0, "rgba(3,2,10,0.78)");
      veil.addColorStop(0.55, "rgba(3,2,10,0.45)");
      veil.addColorStop(1, "rgba(3,2,10,0)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h * 0.54);
      var bottom = ctx.createLinearGradient(0, h * 0.78, 0, h);
      bottom.addColorStop(0, "rgba(6,2,14,0)");
      bottom.addColorStop(1, "rgba(4,1,10,0.9)");
      ctx.fillStyle = bottom;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize };
  }

  /* ---------------- slide 4: inertial confinement ---------------- */
  function makeLaser() {
    var cv = D.getElementById("laser-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, enter = 0;

    function resize() {
      var r = fitCanvas(cv, ctx, 2);
      w = r.w; h = r.h;
    }

    function draw(t) {
      if (!w) { resize(); }
      if (!enter) { enter = t; }
      var lit = clamp((t - enter) / 1.1, 0, 1);
      var cx = w * 0.5, cy = h * 0.5;
      var R = Math.min(w, h) * 0.43;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      /* target chamber haze */
      var haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
      haze.addColorStop(0, rgba(255, 210, 130, 0.10 * lit));
      haze.addColorStop(0.35, rgba(120, 90, 255, 0.09));
      haze.addColorStop(1, "rgba(20,10,60,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);

      /* chamber shell */
      ctx.strokeStyle = rgba(95, 242, 255, 0.15);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.stroke();
      ctx.setLineDash([2, 10]);
      ctx.strokeStyle = rgba(95, 242, 255, 0.09);
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, 0, 6.283); ctx.stroke();
      ctx.setLineDash([]);

      /* laser ports */
      var N = 24, i, ang, px, py;
      for (i = 0; i < N; i++) {
        ang = (i / N) * 6.283 + t * 0.06;
        px = cx + Math.cos(ang) * R * 0.985;
        py = cy + Math.sin(ang) * R * 0.985;
        ctx.strokeStyle = rgba(95, 242, 255, 0.28 * lit);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(ang) * 7, py - Math.sin(ang) * 7);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      /* main beams: bundles of 3 converging on the target */
      for (i = 0; i < 8; i++) {
        ang = (i / 8) * 6.283 + 0.39;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var baseX = cx + ca * R * 0.95;
        var baseY = cy + sa * R * 0.95;
        for (var b = -1; b <= 1; b++) {
          var offx = -sa * b * 7 + ca * (b === 0 ? 0 : 2);
          var offy = ca * b * 7 + sa * (b === 0 ? 0 : 2);
          var ox = baseX + offx, oy = baseY + offy;
          var grad = ctx.createLinearGradient(ox, oy, cx, cy);
          grad.addColorStop(0, "rgba(120,250,255,0)");
          grad.addColorStop(0.4, rgba(120, 250, 255, (b === 0 ? 0.2 : 0.1) * lit));
          grad.addColorStop(1, rgba(255, 238, 180, (b === 0 ? 0.6 : 0.32) * lit));
          ctx.strokeStyle = grad;
          ctx.lineWidth = b === 0 ? 1.7 : 1;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(cx, cy); ctx.stroke();

          if (b === 0) {
            var ph = (t * 0.55 + i * 0.125) % 1;
            var bx = ox + (cx - ox) * ph;
            var by = oy + (cy - oy) * ph;
            ctx.fillStyle = rgba(205, 250, 255, 0.85 * lit);
            ctx.beginPath(); ctx.arc(bx, by, 2, 0, 6.283); ctx.fill();
          }
        }
      }

      /* shot cycle: implosion ring contracting, shock wave expanding */
      var cycle = (t % 3.2) / 3.2;
      var imp = clamp((cycle - 0.42) / 0.5, 0, 1);
      if (imp > 0) {
        var ir = R * 0.34 * (1 - imp) + 3;
        ctx.strokeStyle = rgba(120, 250, 255, (1 - imp) * 0.75 * lit);
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, ir, 0, 6.283); ctx.stroke();
      }
      var shock = clamp((cycle - 0.9) / 0.1, 0, 1);
      if (cycle > 0.9 && shock < 1) {
        var sr = R * (0.06 + shock * 0.95);
        ctx.strokeStyle = rgba(255, 196, 130, (1 - shock) * 0.5 * lit);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, sr, 0, 6.283); ctx.stroke();
      }

      /* hohlraum glow: a small barrel around the capsule */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.strokeStyle = rgba(255, 190, 120, 0.28 * lit);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.11, R * 0.035, 0, 0, 6.283);
      ctx.stroke();
      ctx.strokeStyle = rgba(120, 250, 255, 0.3 * lit);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.11, R * 0.035, 0, 0, 6.283);
      ctx.stroke();
      ctx.restore();

      /* hot spot */
      var flash = Math.pow(Math.max(0, 1 - Math.abs(cycle - 0.9) * 7), 2);
      var core = R * 0.042;
      var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, core * (5 + flash * 10));
      cg.addColorStop(0, "rgba(255,252,236,0.95)");
      cg.addColorStop(0.22, "rgba(255,216,140,0.55)");
      cg.addColorStop(0.55, "rgba(255,132,80,0.16)");
      cg.addColorStop(1, "rgba(255,80,40,0)");
      var gr = core * (5 + flash * 10);
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cx, cy, gr, 0, 6.283); ctx.fill();

      ctx.fillStyle = "rgba(255,255,246,0.96)";
      ctx.beginPath(); ctx.arc(cx, cy, core * (0.75 + flash * 0.9), 0, 6.283); ctx.fill();

      /* plasma sparks */
      for (i = 0; i < 30; i++) {
        if (hash(i * 13.3) > 0.4) { continue; }
        var a2 = hash(i * 3.1) * 6.283 + t * (0.05 + hash(i) * 0.16);
        var d2 = R * (0.05 + 0.3 * hash(i * 7.7)) * (0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i)));
        ctx.fillStyle = rgba(150, 240, 255, 0.3 * lit);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a2) * d2, cy + Math.sin(a2) * d2, 1.1, 0, 6.283);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize, onEnter: function () { enter = 0; } };
  }

  /* ---------------- slide 9: why now - investment curve ---------------- */
  function makeTrend() {
    var cv = D.getElementById("trend-canvas");
    if (!cv) { return null; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, enter = 0;
    var DATA = [
      [2015, 0.3], [2016, 0.5], [2017, 0.7], [2018, 1.1], [2019, 1.6],
      [2020, 2.1], [2021, 3.1], [2022, 4.8], [2023, 6.2], [2024, 7.2],
      [2025, 9.7], [2026, 10.4]
    ];
    var MARKS = [
      [2021, "CFS 20 T"], [2022, "NIF 点火"], [2025, "BEST 开工"]
    ];

    function resize() {
      var r = fitCanvas(cv, ctx, 2);
      w = r.w; h = r.h;
    }

    function fx(yr, l, r) { return l + ((yr - 2015) / 11) * (r - l); }

    function draw(t) {
      if (!w) { resize(); }
      if (!enter) { enter = t; }
      var p = clamp((t - enter) / 2.2, 0, 1);
      p = 1 - Math.pow(1 - p, 3);
      var l = 36, r = 14, top = 18, bot = 20;
      var x0 = l, x1 = w - r, y0 = h - bot, y1 = top;
      var maxV = 12;
      var fy = function (v) { return y0 - (v / maxV) * (y0 - y1); };

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      /* grid */
      var i;
      ctx.font = "9px ui-monospace, monospace";
      for (i = 0; i <= 3; i++) {
        var v = i * 4;
        var gy = fy(v);
        ctx.strokeStyle = "rgba(120,200,255,0.10)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
        ctx.fillStyle = "rgba(95,122,149,0.9)";
        ctx.fillText(v === 0 ? "0" : v + "B", 4, gy + 3);
      }
      var years = [2015, 2019, 2022, 2026];
      for (i = 0; i < years.length; i++) {
        var gx = fx(years[i], x0, x1);
        ctx.strokeStyle = "rgba(120,200,255,0.06)";
        ctx.beginPath(); ctx.moveTo(gx, y1); ctx.lineTo(gx, y0); ctx.stroke();
        ctx.fillStyle = "rgba(95,122,149,0.75)";
        ctx.fillText(String(years[i]), gx - 12, y0 + 13);
      }

      /* path up to progress */
      var segs = DATA.length - 1;
      var upto = p * segs;
      var pts = [];
      for (i = 0; i <= segs; i++) {
        if (i <= upto) { pts.push([fx(DATA[i][0], x0, x1), fy(DATA[i][1])]); }
      }
      if (upto < segs) {
        var k = Math.floor(upto), f = upto - k;
        var ax = fx(DATA[k][0], x0, x1), ay = fy(DATA[k][1]);
        var bx = fx(DATA[k + 1][0], x0, x1), by = fy(DATA[k + 1][1]);
        pts.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
      }

      ctx.globalCompositeOperation = "lighter";
      if (pts.length > 1) {
        var area = ctx.createLinearGradient(0, y1, 0, y0);
        area.addColorStop(0, "rgba(255,79,216,0.26)");
        area.addColorStop(1, "rgba(255,79,216,0)");
        ctx.beginPath();
        ctx.moveTo(pts[0][0], y0);
        for (i = 0; i < pts.length; i++) { ctx.lineTo(pts[i][0], pts[i][1]); }
        ctx.lineTo(pts[pts.length - 1][0], y0);
        ctx.closePath();
        ctx.fillStyle = area;
        ctx.fill();

        ctx.beginPath();
        for (i = 0; i < pts.length; i++) {
          if (i === 0) { ctx.moveTo(pts[i][0], pts[i][1]); } else { ctx.lineTo(pts[i][0], pts[i][1]); }
        }
        ctx.strokeStyle = "rgba(160,244,255,0.9)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = "rgba(95,242,255,0.18)";
        ctx.lineWidth = 7;
        ctx.stroke();

        var head = pts[pts.length - 1];
        var hg = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], 13);
        hg.addColorStop(0, "rgba(255,255,255,0.95)");
        hg.addColorStop(0.35, "rgba(120,250,255,0.55)");
        hg.addColorStop(1, "rgba(95,242,255,0)");
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(head[0], head[1], 13, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.98)";
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.6, 0, 6.283); ctx.fill();
      }

      /* milestone markers */
      for (i = 0; i < MARKS.length; i++) {
        var myr = MARKS[i][0];
        var mf = (myr - 2015) / 11;
        if (p < mf + 0.04) { continue; }
        var mxp = fx(myr, x0, x1);
        var val = 0, j;
        for (j = 0; j < DATA.length; j++) { if (DATA[j][0] === myr) { val = DATA[j][1]; } }
        var myp = fy(val);
        ctx.strokeStyle = "rgba(255,79,216,0.35)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 5]);
        ctx.beginPath(); ctx.moveTo(mxp, y1); ctx.lineTo(mxp, myp); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(255,190,235,0.95)";
        ctx.beginPath(); ctx.arc(mxp, myp, 2.6, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(255,170,225,0.85)";
        ctx.font = "8px ui-monospace, monospace";
        var rightSide = mxp > x1 - 78;
        ctx.textAlign = rightSide ? "right" : "left";
        ctx.fillText(MARKS[i][1], mxp + (rightSide ? -7 : 7), myp - 9);
        ctx.textAlign = "left";
      }

      ctx.globalCompositeOperation = "source-over";
    }

    watch(cv, resize);
    resize();
    return { draw: draw, resize: resize, onEnter: function () { enter = 0; } };
  }

  /* ---------------- registry / loop ---------------- */
  function register(idx, mod) {
    if (!mod) { return; }
    if (!MODULES[idx]) { MODULES[idx] = []; }
    mod.active = false;
    MODULES[idx].push(mod);
  }

  function setSlide(i) {
    if (active === i) { return; }
    var old = MODULES[active];
    if (old) {
      for (var a = 0; a < old.length; a++) { old[a].active = false; }
    }
    active = i;
    var list = MODULES[i];
    if (list) {
      for (var b = 0; b < list.length; b++) {
        list[b].active = true;
        if (list[b].resize) { list[b].resize(); }
        if (list[b].onEnter) { list[b].onEnter(); }
      }
    }
    if (hero) { hero.active = (i === 0); }
  }

  function loop() {
    requestAnimationFrame(loop);
    var t = now();
    try {
      if (starfield) { starfield.draw(t); }
      if (hero && hero.active) { hero.draw(t); }
      var list = MODULES[active];
      if (list) {
        for (var k = 0; k < list.length; k++) {
          if (list[k].active) { list[k].draw(t); }
        }
      }
    } catch (err) {
      if (!warned) { warned = true; if (window.console) { console.warn("FX error", err); } }
    }
  }

  function init() {
    if (init.done) { return; }
    init.done = true;
    starfield = makeStarfield();
    hero = makeHero();
    register(2, makeSun());
    register(3, makeTorus());
    register(4, makeLaser());
    register(5, makeScope());
    register(6, makeGlobe());
    register(9, makeTrend());
    register(11, makeSunset());
    if (hero) { hero.active = false; }
    loop();
  }

  window.FX = { init: init, setSlide: setSlide, version: 1 };
})();
