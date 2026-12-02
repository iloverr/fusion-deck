/* ============================================================
   audio.js - WebAudio sound engine for "BUILD A SUN"
   ------------------------------------------------------------
   全部声音由振荡器 + 噪声实时合成，零音频素材：
   - 常驻环境层：每页一组低频和声，翻页时平滑滑音
   - 运动层：翻页 whoosh（噪声扫频 + 次低频冲击）
   - 反馈层：悬停、点击、计数脉冲、开机自检、点火提示
   - 混响：程序生成的指数衰减脉冲响应
   音量链路：source -> master(0.92) -> compressor(-18dB, 5.5:1) -> destination
   ============================================================ */
(function () {
  "use strict";

  var AC = window.AudioContext || window.webkitAudioContext;
  var PREF = "fusion-deck-sound";
  var VOL = 0.92;

  var ctx = null, master = null, comp = null, reverb = null, revSend = null, ana = null;
  var nbuf = null, nbuf2 = null, drone = null;
  var on = false, slideIdx = 0, prefOn = false;
  try { prefOn = !!(window.localStorage && window.localStorage.getItem(PREF) === "1"); } catch (e) { prefOn = false; }

  /* 12 页各自的和声根音：小调 / 五度 / 八度，翻页时滑过去 */
  var CHORDS = [
    [55.0, 82.5, 164.8], [61.7, 92.5, 185.0], [65.4, 98.0, 196.0],
    [73.4, 110.0, 220.0], [82.4, 123.5, 246.9], [87.3, 130.8, 261.6],
    [92.5, 138.6, 277.2], [98.0, 146.8, 293.7], [103.8, 155.6, 311.1],
    [110.0, 164.8, 329.6], [123.5, 185.0, 370.0], [130.8, 196.0, 392.0]
  ];

  function T() { return ctx ? ctx.currentTime : 0; }

  function savePref() {
    try { if (window.localStorage) { window.localStorage.setItem(PREF, prefOn ? "1" : "0"); } } catch (e) {}
  }

  /* ---------- 基础素材 ---------- */
  function impulse(sec, decay) {
    var len = Math.floor(ctx.sampleRate * sec);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  function noiseBuf(sec) {
    var len = Math.floor(ctx.sampleRate * sec);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) { d[i] = Math.random() * 2 - 1; }
    return buf;
  }

  /* 单音包络：起音 - 保持 - 释放（指数，避免爆音） */
  function voice(freq, dur, vol, type, delay, pan) {
    if (!on || !ctx) { return; }
    try {
      var t = T() + (delay || 0);
      var o = ctx.createOscillator();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      var g = ctx.createGain();
      var attack = Math.min(0.05, dur * 0.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      if (pan !== undefined && ctx.createStereoPanner) {
        var p = ctx.createStereoPanner();
        p.pan.value = pan;
        g.connect(p);
        p.connect(master);
      } else {
        g.connect(master);
      }
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch (e) {}
  }

  function sweep(f0, f1, dur, vol, type, delay) {
    if (!on || !ctx) { return; }
    try {
      var t = T() + (delay || 0);
      var o = ctx.createOscillator();
      o.type = type || "sine";
      o.frequency.setValueAtTime(Math.max(20, f0), t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.05, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch (e) {}
  }

  function chord(freqs, dur, vol, delay) {
    if (!on || !ctx) { return; }
    for (var i = 0; i < freqs.length; i++) {
      voice(freqs[i], dur, vol, "sine", (delay || 0) + i * 0.012, (i / (freqs.length - 1)) * 1.2 - 0.6);
    }
  }

  /* ---------- 音频图 ---------- */
  function ensure() {
    if (ctx || !AC) { return; }
    try { ctx = new AC(); } catch (e) { ctx = null; return; }

    master = ctx.createGain();
    master.gain.value = 0.0001;

    comp = ctx.createDynamicsCompressor();
    try {
      comp.threshold.value = -18;
      comp.knee.value = 24;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.24;
    } catch (e) {}

    master.connect(comp);
    comp.connect(ctx.destination);

    ana = ctx.createAnalyser();
    ana.fftSize = 512;
    comp.connect(ana);

    reverb = ctx.createConvolver();
    reverb.buffer = impulse(2.8, 2.4);
    revSend = ctx.createGain();
    revSend.gain.value = 0.32;
    master.connect(revSend);
    revSend.connect(reverb);
    reverb.connect(comp);

    nbuf = noiseBuf(2.2);
    nbuf2 = noiseBuf(0.8);
    buildDrone();
  }

  /* 常驻低频和声层：3 个振荡器 + 滤波噪声 */
  function buildDrone() {
    if (drone || !ctx) { return; }
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    lp.Q.value = 1.1;

    var g = ctx.createGain();
    g.gain.value = 0.17;
    lp.connect(g);
    g.connect(master);

    var oscs = [], gains = [0.5, 0.3, 0.12], types = ["sine", "triangle", "sine"], det = [0, 7, -6];
    for (var i = 0; i < 3; i++) {
      var o = ctx.createOscillator();
      o.type = types[i];
      o.frequency.value = CHORDS[0][i];
      o.detune.value = det[i];
      var og = ctx.createGain();
      og.gain.value = gains[i];
      o.connect(og);
      og.connect(lp);
      o.start();
      oscs.push(o);
    }

    var ns = ctx.createBufferSource();
    ns.buffer = nbuf;
    ns.loop = true;
    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1400;
    bp.Q.value = 0.7;
    var ng = ctx.createGain();
    ng.gain.value = 0.05;
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(lp);
    ns.start();

    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.055;
    var lg = ctx.createGain();
    lg.gain.value = 130;
    lfo.connect(lg);
    lg.connect(lp.frequency);
    lfo.start();

    var lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.09;
    var lg2 = ctx.createGain();
    lg2.gain.value = 0.045;
    lfo2.connect(lg2);
    lg2.connect(g.gain);
    lfo2.start();

    drone = { lp: lp, g: g, oscs: oscs };
  }

  /* ---------- 声音事件 ---------- */

  /* 翻页：噪声扫频 + 次低频冲击 + 高频闪光；dir=1 前进 / -1 后退 */
  function whoosh(dir) {
    if (!on || !ctx) { return; }
    try {
      var t = T();
      var src = ctx.createBufferSource();
      src.buffer = nbuf2;
      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 0.9;
      var up = dir !== -1;
      bp.frequency.setValueAtTime(up ? 280 : 2400, t);
      bp.frequency.exponentialRampToValueAtTime(up ? 3200 : 240, t + 0.4);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.26, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + 0.7);

      var sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(up ? 98 : 72, t);
      sub.frequency.exponentialRampToValueAtTime(36, t + 0.42);
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.exponentialRampToValueAtTime(0.34, t + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      sub.connect(sg);
      sg.connect(master);
      sub.start(t);
      sub.stop(t + 0.55);

      if (up) { sweep(1500, 2700, 0.22, 0.05, "triangle", 0.04); }
    } catch (e) {}
  }

  function hover() { voice(1860, 0.07, 0.055, "sine", 0); }
  function click() { voice(1180, 0.05, 0.12, "square", 0); voice(760, 0.1, 0.08, "triangle", 0.03); }
  function tick() { voice(2380 + Math.random() * 240, 0.028, 0.07, "triangle", 0); }
  function bootTick(i) {
    voice(980 + i * 90, 0.06, 0.12, "square", 0);
    voice(620, 0.12, 0.09, "sine", 0.02);
  }
  function bootDone() {
    if (!on) { return; }
    chord([220, 277.18, 329.63, 440], 2.0, 0.09, 0);
    sweep(320, 1500, 0.9, 0.07, "sine", 0);
  }

  /* 开机通电：上行和弦 + 泛音扫频 */
  function powerUp() {
    chord([130.8, 196.0, 261.6, 329.6], 2.6, 0.085, 0);
    sweep(180, 1800, 1.1, 0.06, "sine", 0.1);
    voice(1046.5, 1.2, 0.04, "sine", 0.35);
  }

  /* 每页的音符指纹：两个音，构成一条上行旋律线 */
  var CUE = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];
  function cue(i) {
    var a = CUE[i % CUE.length], b = CUE[(i + 2) % CUE.length];
    voice(a, 0.18, 0.07, "triangle", 0);
    voice(b, 0.4, 0.055, "sine", 0.09);
  }

  /* 尾声：日出琶音 + 长和弦 */
  function sunrise() {
    var notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    for (var i = 0; i < notes.length; i++) {
      voice(notes[i], 1.4, 0.055, "sine", i * 0.22);
    }
    chord([523.25, 659.25, 783.99, 1046.5], 4.2, 0.07, 1.2);
  }

  /* 点火：亮和弦 + 上冲噪声 */
  function ignite() {
    if (!on || !ctx) { return; }
    chord([523.25, 659.25, 783.99, 1046.5], 1.6, 0.075, 0);
    sweep(300, 3200, 0.5, 0.09, "sawtooth", 0);
    sweep(90, 40, 0.5, 0.18, "sine", 0.02);
  }

  /* 滑杆：随位置升降的短促电子音 */
  function zap(freq) {
    if (!on || !ctx) { return; }
    sweep(220, Math.max(160, freq), 0.14, 0.12, "sine", 0);
    voice(Math.max(160, freq), 0.16, 0.05, "triangle", 0.02);
  }

  function setSlide(i) {
    slideIdx = i;
    if (!on || !ctx) { return; }
    if (!drone) { buildDrone(); }
    try {
      var c = CHORDS[i] || CHORDS[0], t = T();
      for (var k = 0; k < drone.oscs.length; k++) {
        drone.oscs[k].frequency.setTargetAtTime(c[k], t, 0.85);
      }
      drone.lp.frequency.setTargetAtTime(310 + (i % 4) * 80, t, 1.1);
      drone.g.gain.setTargetAtTime(0.15 + (i % 3) * 0.03, t, 0.8);
    } catch (e) {}
    if (i === 11) { sunrise(); }
    else if (i === 4) { voice(1568, 0.6, 0.05, "sine", 0); voice(2093, 0.8, 0.035, "sine", 0.12); }
    else { cue(i); }
  }

  function start() {
    ensure();
    if (!ctx) { return false; }
    on = true;
    prefOn = true;
    savePref();
    try { if (ctx.state === "suspended") { ctx.resume(); } } catch (e) {}
    try {
      var t = T();
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.linearRampToValueAtTime(VOL, t + 1.0);
    } catch (e) {}
    setSlide(slideIdx);
    powerUp();
    return true;
  }

  function stop() {
    if (!on) { return; }
    on = false;
    try {
      var t = T();
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    } catch (e) {}
  }

  function toggle() {
    if (on) { prefOn = false; savePref(); stop(); return false; }
    return start();
  }

  /* 页面切到后台时压掉声音，回来再恢复 */
  document.addEventListener("visibilitychange", function () {
    if (!ctx || !on) { return; }
    try {
      var t = T();
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(document.hidden ? 0.0001 : VOL, t, 0.2);
    } catch (e) {}
  });

  function level() {
    if (!ana) { return 0; }
    var arr = new Uint8Array(ana.fftSize);
    ana.getByteTimeDomainData(arr);
    var s = 0;
    for (var i = 0; i < arr.length; i++) {
      var v = (arr[i] - 128) / 128;
      s += v * v;
    }
    return Math.sqrt(s / arr.length);
  }

  window.FusionAudio = {
    toggle: toggle,
    start: start,
    stop: stop,
    whoosh: whoosh,
    hover: hover,
    click: click,
    tick: tick,
    bootTick: bootTick,
    bootDone: bootDone,
    setSlide: setSlide,
    sunrise: sunrise,
    ignite: ignite,
    zap: zap,
    isOn: function () { return on; },
    pref: function () { return prefOn; },
    level: level,
    state: function () { return { on: on, ctx: ctx ? ctx.state : "none", slide: slideIdx }; }
  };
})();
