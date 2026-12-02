/* ============================================================
   core.js - deck controller for "BUILD A SUN"
   boot sequence, slide navigation, counters, overview, sound, cursor
   ============================================================ */
(function () {
  "use strict";

  var D = document;
  var B = D.body;
  var slides = [].slice.call(D.querySelectorAll(".slide"));
  var total = slides.length;
  var current = -1;
  var booted = false;
  var overviewOpen = false;
  var started = false;
  var suppressClick = false;
  var moved = false;
  var downX = 0, downY = 0;
  var lowPower = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

  var el = {
    boot: D.getElementById("boot"),
    bootLog: D.getElementById("boot-log"),
    bootBar: D.getElementById("boot-bar"),
    hint: D.getElementById("hint"),
    warp: D.getElementById("warp"),
    sectionLabel: D.getElementById("section-label"),
    progressBar: D.getElementById("progress-bar"),
    pagerCur: D.getElementById("pager-cur"),
    pagerTotal: D.getElementById("pager-total"),
    dotnav: D.getElementById("dotnav"),
    overview: D.getElementById("overview"),
    ovGrid: D.getElementById("ov-grid"),
    ovClose: D.getElementById("ov-close"),
    btnGrid: D.getElementById("btn-grid"),
    btnSound: D.getElementById("btn-sound"),
    btnFull: D.getElementById("btn-full"),
    sysText: D.getElementById("sys-text"),
    audioHint: D.getElementById("audio-hint"),
    cursor: D.getElementById("cursor"),
    cursorRing: D.getElementById("cursor-ring")
  };

  var DESC = [
    "把 1 亿度，装进一个甜甜圈。",
    "一小勺燃料，一万吨煤。",
    "太阳靠引力，我们靠磁场。",
    "托卡马克：悬在真空里的火。",
    "不关进笼子，直接把燃料点爆。",
    "EAST：1066 秒，世界纪录。",
    "35 个国家的一场接力。",
    "稳定性、材料、氚自持。",
    "nTτ：三样凑够就能点火。",
    "超导、AI、资本：为什么是现在。",
    "2030 年代，点亮第一盏灯。",
    "太阳会为人类升起第二次。"
  ];

  var SYS = [
    "SYSTEM READY",
    "E = mc2 VERIFIED",
    "T = 1.0e8 K",
    "B = 3.5 T",
    "192 BEAMS · 2.0 MJ",
    "SHOT 141277 · 1066s",
    "35 NATIONS ONLINE",
    "3 HARD DOORS",
    "LAWSON · nTτ",
    "WHY NOW",
    "ROADMAP 2030",
    "SECOND SUNRISE"
  ];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------- sound ---------------- */
  /* 声音引擎在 js/audio.js（window.FusionAudio），这里只做轻量适配 */
  var Sound = window.FusionAudio || {
    toggle: function () { return false; },
    start: function () { return false; },
    stop: function () {},
    whoosh: function () {}, hover: function () {}, click: function () {},
    tick: function () {}, bootTick: function () {}, bootDone: function () {},
    setSlide: function () {}, sunrise: function () {}, ignite: function () {},
    zap: function () {}, isOn: function () { return false; },
    pref: function () { return false; }, level: function () { return 0; },
    state: function () { return { on: false, ctx: "none", slide: 0 }; }
  };

  /* ---------------- counters ---------------- */
  function countUp(node, target, dec, dur) {
    var from = 0;
    var t0 = performance.now();
    var tickAt = -1;
    function frame(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var v = from + (target - from) * e;
      node.textContent = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
      if (Sound.isOn() && p < 1) {
        var step = Math.floor(p * 18);
        if (step !== tickAt) { tickAt = step; Sound.tick(); }
      }
      if (p < 1) { requestAnimationFrame(frame); }
    }
    requestAnimationFrame(frame);
  }

  function runSlideEffects(slide) {
    var i = slides.indexOf(slide);
    var nums = slide.querySelectorAll("[data-num]");
    var k;
    for (k = 0; k < nums.length; k++) {
      var node = nums[k];
      var target = parseFloat(node.getAttribute("data-num")) || 0;
      var dec = parseInt(node.getAttribute("data-dec") || "0", 10);
      node.textContent = dec > 0 ? (0).toFixed(dec) : "0";
      countUp(node, target, dec, 1100 + k * 120);
    }
    var east = slide.querySelector("#east-num");
    if (east) {
      east.textContent = "0";
      countUp(east, 1066, 0, 1600);
    }
    var fills = slide.querySelectorAll(".bar-track i");
    for (k = 0; k < fills.length; k++) { fills[k].style.setProperty("--h", "0%"); }
    if (fills.length) {
      setTimeout(function () {
        for (var j = 0; j < fills.length; j++) {
          fills[j].style.setProperty("--h", (fills[j].getAttribute("data-h") || "0") + "%");
        }
      }, 160);
    }
    if (i === 8) { lawUpdate(false); }
    if (i === 2) {
      var fill = slide.querySelector(".ts-fill");
      if (fill) {
        fill.style.width = "0%";
        setTimeout(function () { fill.style.width = "50%"; }, 260);
      }
    }
  }

  /* ---------------- Lawson criterion playground (slide 8) ---------------- */
  var law = {
    t: D.getElementById("law-t"),
    n: D.getElementById("law-n"),
    d: D.getElementById("law-d"),
    tOut: D.getElementById("law-t-out"),
    nOut: D.getElementById("law-n-out"),
    dOut: D.getElementById("law-d-out"),
    val: D.getElementById("law-val"),
    ring: D.getElementById("law-ring"),
    status: D.getElementById("law-status"),
    bar: D.querySelector(".law-bar"),
    lit: false,
    zapAt: 0
  };

  function lawUpdate(src) {
    if (!law.t || !law.n || !law.d) { return; }
    var T = parseFloat(law.t.value);
    var n = parseFloat(law.n.value);
    var tau = parseFloat(law.d.value);
    var prod = (T * n * tau) / 10;
    var p = clamp(prod / 3 * 100, 0, 100);
    if (law.val) { law.val.textContent = prod.toFixed(2); }
    if (law.tOut) { law.tOut.textContent = T.toFixed(1) + " keV"; }
    if (law.nOut) { law.nOut.textContent = n.toFixed(1) + " ×10²⁰ m⁻³"; }
    if (law.dOut) { law.dOut.textContent = tau.toFixed(1) + " s"; }
    if (law.ring) { law.ring.style.setProperty("--p", p.toFixed(1)); }
    if (law.bar) { law.bar.style.setProperty("--p", p.toFixed(1)); }
    var lit = prod >= 3;
    if (law.status) {
      law.status.textContent = lit ? "IGNITION · 点火" : "BELOW THRESHOLD";
      law.status.classList.toggle("is-lit", lit);
    }
    if (lit && !law.lit) { Sound.ignite(); }
    law.lit = lit;
    var nowMs = Date.now();
    if (nowMs - law.zapAt > 70) {
      law.zapAt = nowMs;
      Sound.zap(220 + p * 6);
    }
    if (src && typeof Sound.hover === "function") { /* slider handled by zap */ }
  }

  function setupLaw() {
    if (!law.t || !law.n || !law.d) { return; }
    var inputs = [law.t, law.n, law.d];
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener("input", function () { lawUpdate(true); });
      inputs[i].addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      inputs[i].addEventListener("wheel", function (e) { e.stopPropagation(); }, { passive: true });
    }
    if (law.ring) {
      law.ring.addEventListener("click", function (e) { e.stopPropagation(); });
    }
    lawUpdate(false);
  }

  /* ---------------- navigation ---------------- */
  function goTo(i) {
    var dir = i > current ? 1 : -1;
    i = clamp(i, 0, total - 1);
    if (i === current) { return; }
    for (var k = 0; k < total; k++) {
      var s = slides[k];
      s.classList.remove("is-active", "is-prev", "is-next");
      if (k < i) { s.classList.add("is-prev"); }
      else if (k > i) { s.classList.add("is-next"); }
    }
    slides[i].classList.add("is-active");
    current = i;

    if (el.warp) {
      el.warp.classList.remove("flash");
      void el.warp.offsetWidth;
      el.warp.classList.add("flash");
    }
    if (el.progressBar) { el.progressBar.style.width = ((i + 1) / total) * 100 + "%"; }
    if (el.pagerCur) { el.pagerCur.textContent = pad(i + 1); }
    if (el.sectionLabel) {
      el.sectionLabel.textContent = pad(i) + " / " + (slides[i].getAttribute("data-section") || "");
    }
    if (el.sysText) { el.sysText.textContent = SYS[i] || "SYSTEM READY"; }
    if (el.dotnav) {
      var btns = el.dotnav.querySelectorAll("button");
      for (var d = 0; d < btns.length; d++) { btns[d].classList.toggle("is-on", d === i); }
    }
    if (el.ovGrid) {
      var cards = el.ovGrid.querySelectorAll(".ov-card");
      for (var c = 0; c < cards.length; c++) { cards[c].classList.toggle("is-on", c === i); }
    }

    var title = slides[i].getAttribute("data-title") || "";
    D.title = "人造太阳 · " + title + " | " + (i + 1) + "/" + total;

    if (window.FX && window.FX.setSlide) { window.FX.setSlide(i); }
    Sound.setSlide(i);
    if (!lowPower) { Sound.whoosh(dir); }
    runSlideEffects(slides[i]);
    if (!started) {
      started = true;
      if (el.hint) { setTimeout(function () { el.hint.classList.add("hide"); }, 4200); }
    }
  }

  function next() { if (current < total - 1) { goTo(current + 1); } }
  function prev() { if (current > 0) { goTo(current - 1); } }

  /* ---------------- boot ---------------- */
  var bootTimers = [];
  var bootDone = false;

  function bootFinish() {
    if (bootDone) { return; }
    bootDone = true;
    for (var i = 0; i < bootTimers.length; i++) { clearTimeout(bootTimers[i]); }
    if (el.bootBar) { el.bootBar.style.width = "100%"; }
    if (el.boot) { el.boot.classList.add("done"); }
    B.classList.remove("is-booting");
    booted = true;
    var target = 0;
    var h = parseInt((location.hash || "").replace("#", ""), 10);
    if (!isNaN(h) && h >= 1 && h <= total) { target = h - 1; }
    goTo(target);
    Sound.bootDone();
  }

  var LINES = [
    "INIT 等离子体诊断阵列",
    "LOAD 磁约束拓扑 / TOKAMAK",
    "CALIB 电子回旋加热 140 GHz",
    "SYNC 真空室 10^-8 Pa",
    "ARM D-T 燃料注入",
    "RUN EAST · SHOT 141277"
  ];

  function bootRun() {
    if (el.bootLog) { el.bootLog.innerHTML = ""; }
    LINES.forEach(function (text, idx) {
      var tm = setTimeout(function () {
        if (!el.bootLog) { return; }
        var p = D.createElement("p");
        p.innerHTML = "› " + text + " <b>OK</b>";
        el.bootLog.appendChild(p);
        if (el.bootBar) { el.bootBar.style.width = Math.round(((idx + 1) / LINES.length) * 100) + "%"; }
        Sound.bootTick(idx);
      }, 260 + idx * 300);
      bootTimers.push(tm);
    });
    bootTimers.push(setTimeout(bootFinish, 260 + LINES.length * 300 + 620));
  }

  /* ---------------- dot navigation + overview ---------------- */
  function buildNav() {
    if (el.dotnav) {
      slides.forEach(function (s, i) {
        var b = D.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "第 " + (i + 1) + " 页：" + (s.getAttribute("data-title") || ""));
        var label = D.createElement("span");
        label.textContent = pad(i + 1) + " " + (s.getAttribute("data-title") || "");
        var tick = D.createElement("i");
        b.appendChild(label);
        b.appendChild(tick);
        b.addEventListener("click", function (e) { e.stopPropagation(); goTo(i); });
        el.dotnav.appendChild(b);
      });
      var first = el.dotnav.querySelector("button");
      if (first) { first.classList.add("is-on"); }
    }
    if (el.ovGrid) {
      slides.forEach(function (s, i) {
        var card = D.createElement("button");
        card.type = "button";
        card.className = "ov-card";
        card.innerHTML =
          '<div class="ov-no">' + pad(i) + ' · ' + (s.getAttribute("data-section") || "") + "</div>" +
          '<div class="ov-title">' + (s.getAttribute("data-title") || "") + "</div>" +
          '<div class="ov-desc">' + (DESC[i] || "") + "</div>";
        card.addEventListener("click", function (e) {
          e.stopPropagation();
          closeOverview();
          goTo(i);
        });
        el.ovGrid.appendChild(card);
      });
    }
    if (el.pagerTotal) { el.pagerTotal.textContent = pad(total); }
  }

  function openOverview() {
    if (!el.overview) { return; }
    overviewOpen = true;
    el.overview.classList.add("open");
    el.overview.setAttribute("aria-hidden", "false");
    if (el.btnGrid) { el.btnGrid.classList.add("is-on"); }
  }
  function closeOverview() {
    if (!el.overview) { return; }
    overviewOpen = false;
    el.overview.classList.remove("open");
    el.overview.setAttribute("aria-hidden", "true");
    if (el.btnGrid) { el.btnGrid.classList.remove("is-on"); }
  }
  function toggleOverview() { if (overviewOpen) { closeOverview(); } else { openOverview(); } }

  /* ---------------- fullscreen ---------------- */
  function toggleFull() {
    if (!D.fullscreenElement) {
      var p = D.documentElement.requestFullscreen && D.documentElement.requestFullscreen();
      if (p && p.then) { p.then(null, function () {}); }
    } else if (D.exitFullscreen) {
      D.exitFullscreen();
    }
  }

  /* ---------------- cursor ---------------- */
  function initCursor() {
    if (!el.cursor || !el.cursorRing) { return; }
    if (!window.matchMedia || !window.matchMedia("(pointer:fine)").matches) { return; }
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    var rx = cx, ry = cy;
    var shown = false;

    window.addEventListener("mousemove", function (e) {
      cx = e.clientX;
      cy = e.clientY;
      if (!shown) {
        shown = true;
        B.classList.add("has-cursor");
      }
      el.cursor.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
    }, { passive: true });

    (function ring() {
      rx += (cx - rx) * 0.18;
      ry += (cy - ry) * 0.18;
      el.cursorRing.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(ring);
    })();

    var HOT = "a,button,.card,.btn,.dotnav button,.hbtn,.ov-card,[data-goto]";
    D.addEventListener("pointerover", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest(HOT)) { el.cursorRing.classList.add("is-hover"); }
    });
    D.addEventListener("pointerout", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest(HOT)) { el.cursorRing.classList.remove("is-hover"); }
    });
  }

  /* ---------------- card tilt ---------------- */
  function initTilt() {
    var cards = D.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / Math.max(1, r.width);
          var py = (e.clientY - r.top) / Math.max(1, r.height);
          card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
          card.style.setProperty("--rx", ((0.5 - py) * 6).toFixed(2) + "deg");
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          card.style.setProperty("--ty", "-4px");
        });
        card.addEventListener("pointerleave", function () {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
          card.style.setProperty("--ty", "0px");
        });
      })(cards[i]);
    }
  }

  /* ---------------- events ---------------- */
  function bindEvents() {
    D.addEventListener("click", function (e) {
      if (!booted) { bootFinish(); return; }
      if (suppressClick) { suppressClick = false; return; }
      if (moved) { moved = false; return; }
      var t = e.target;
      if (!t || !t.closest) { return; }
      if (t.closest("[data-goto]")) {
        var g = parseInt(t.closest("[data-goto]").getAttribute("data-goto"), 10);
        if (!isNaN(g)) { goTo(g); }
        return;
      }
      if (t.closest(".hbtn,.dotnav button,.ov-card,.overview,.btn,.hud,.pager,.section-label,.hint")) { return; }
      if (t.closest("[data-no-advance]")) { return; }
      if (overviewOpen) { return; }
      next();
    });

    D.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) { return; }
      var k = e.key;
      if (!booted) {
        if (k === "Escape" || k === "Enter" || k === " ") { bootFinish(); }
        return;
      }
      if (k === "o" || k === "O") { e.preventDefault(); toggleOverview(); return; }
      if (k === "Escape") { closeOverview(); return; }
      if (k === "m" || k === "M") { e.preventDefault(); toggleSound(); return; }
      if (k === "f" || k === "F") { e.preventDefault(); toggleFull(); return; }
      if (overviewOpen) { return; }
      if (e.target && e.target.closest && e.target.closest("input[type=range]")) {
        if (k === "ArrowRight" || k === "ArrowLeft" || k === "ArrowUp" || k === "ArrowDown" || k === " " || k === "Home" || k === "End") { return; }
      }
      if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") { e.preventDefault(); next(); }
      else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); prev(); }
      else if (k === "Home") { e.preventDefault(); goTo(0); }
      else if (k === "End") { e.preventDefault(); goTo(total - 1); }
      else if (k === " " || k === "Enter") {
        var tg = e.target;
        if (tg && tg.closest && tg.closest("button,a")) { return; }
        e.preventDefault();
        next();
      }
    });

    var wheelAt = 0;
    window.addEventListener("wheel", function (e) {
      if (!booted || overviewOpen) { return; }
      if (e.target && e.target.closest && e.target.closest("[data-no-advance]")) { return; }
      var t = Date.now();
      if (t - wheelAt < 780) { return; }
      if (Math.abs(e.deltaY) < 16) { return; }
      wheelAt = t;
      if (e.deltaY > 0) { next(); } else { prev(); }
    }, { passive: true });

    D.addEventListener("pointerdown", function (e) {
      downX = e.clientX;
      downY = e.clientY;
      moved = false;
    }, true);

    D.addEventListener("pointermove", function (e) {
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 10) { moved = true; }
    }, { passive: true });

    D.addEventListener("pointerup", function (e) {
      var dx = e.clientX - downX;
      var dy = e.clientY - downY;
      if ((e.pointerType === "touch" || e.pointerType === "pen") && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        suppressClick = true;
        if (dx < 0) { next(); } else { prev(); }
      }
    }, true);

    if (el.btnGrid) { el.btnGrid.addEventListener("click", function (e) { e.stopPropagation(); toggleOverview(); }); }
    if (el.ovClose) { el.ovClose.addEventListener("click", function (e) { e.stopPropagation(); closeOverview(); }); }
    if (el.btnSound) { el.btnSound.addEventListener("click", function (e) { e.stopPropagation(); toggleSound(); }); }
    if (el.btnFull) { el.btnFull.addEventListener("click", function (e) { e.stopPropagation(); toggleFull(); }); }
    if (el.overview) {
      el.overview.addEventListener("click", function (e) { e.stopPropagation(); });
    }
    if (el.hint) { el.hint.addEventListener("click", function (e) { e.stopPropagation(); }); }
  }

  function toggleSound() {
    var on = Sound.toggle();
    if (el.btnSound) {
      el.btnSound.classList.toggle("is-on", !!on);
      el.btnSound.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (on && el.audioHint) { el.audioHint.classList.add("is-off"); }
  }

  /* ---------------- sound wiring ---------------- */
  function initSound() {
    if (el.btnSound && Sound.pref()) {
      el.btnSound.classList.add("is-on");
      el.btnSound.setAttribute("aria-pressed", "true");
    }
    if (el.audioHint) {
      if (Sound.pref()) {
        el.audioHint.classList.add("is-off");
      } else {
        setTimeout(function () { el.audioHint.classList.add("is-off"); }, 9000);
      }
    }
    /* 首次交互时，如果用户上次开着声音，就自动恢复（浏览器要求手势） */
    var armed = false;
    function arm() {
      if (armed) { return; }
      armed = true;
      if (Sound.pref() && !Sound.isOn()) {
        var ok = Sound.start();
        if (ok && el.btnSound) {
          el.btnSound.classList.add("is-on");
          el.btnSound.setAttribute("aria-pressed", "true");
        }
      }
    }
    D.addEventListener("pointerdown", arm, { passive: true });
    D.addEventListener("keydown", arm);

    var hoverAt = 0;
    D.addEventListener("pointerover", function (e) {
      if (!Sound.isOn()) { return; }
      var t = e.target;
      if (!t || !t.closest) { return; }
      if (!t.closest(".btn,.hbtn,.dotnav button,.ov-card,.card,[data-goto],.law-orb")) { return; }
      var n = Date.now();
      if (n - hoverAt < 80) { return; }
      hoverAt = n;
      Sound.hover();
    });
    D.addEventListener("click", function (e) {
      if (!Sound.isOn()) { return; }
      var t = e.target;
      if (t && t.closest && t.closest("button,.btn,.hbtn,.ov-card,.dotnav button,[data-goto]")) { Sound.click(); }
    }, true);
  }

  /* ---------------- init ---------------- */
  function init() {
    if (window.FX && window.FX.init) { window.FX.init(); }
    buildNav();
    bindEvents();
    initCursor();
    initTilt();
    initSound();
    setupLaw();
    if (el.progressBar) { el.progressBar.style.width = (1 / total) * 100 + "%"; }
    if (el.pagerCur) { el.pagerCur.textContent = "01"; }
    bootRun();

    window.Deck = {
      goTo: goTo,
      next: next,
      prev: prev,
      index: function () { return current; },
      total: total,
      finishBoot: bootFinish,
      isBooted: function () { return booted; },
      sound: Sound
    };
  }

  init();
})();
