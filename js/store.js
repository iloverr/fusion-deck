/* store.js —— 全局状态与翻页调度（组件之间唯一共享的可变状态）
 *
 * 数据流：HudBar / DeckNav / OverviewPanel / LogPanel 通过 $emit 把用户动作交给 AppRoot，
 * AppRoot 调这里的 goTo / toggleXxx，状态变化再自动流回各组件的 props 或 store 响应式字段。
 * 对外仍暴露 window.Deck（tools/shot.mjs、act.mjs 等验收脚本依赖这个接口）。
 */
(function () {
  "use strict";

  var SLIDES = window.DECK_SLIDES;
  var LOG = window.LifecycleLog;
  var FAV_KEY = "fusion-deck.favorites.v1";

  function readFavs() {
    try {
      var raw = localStorage.getItem(FAV_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) { return []; }
      return arr.filter(function (n) { return typeof n === "number" && n >= 0 && n < SLIDES.length; });
    } catch (e) { return []; }
  }

  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites)); } catch (e) {}
  }

  function audio() { return window.FusionAudio || null; }

  var state = Vue.reactive({
    index: -1,            /* -1 = 还没开机，所有屏都处于 is-next */
    total: SLIDES.length,
    booted: false,
    booting: true,
    bootScreenAlive: true, /* 开机动画淡出后卸载，用来演示 beforeUnmount */
    overview: false,
    logPanel: false,
    soundOn: false,
    hintHidden: false,
    audioHintOff: false,
    warpKey: 0,           /* 每翻一页 +1，AppRoot 用它重挂 warp 元素重播闪光 */
    favorites: readFavs()
  });

  var hintTimer = null;
  var hintArmed = false;

  function armHint() {
    if (hintArmed) { return; }
    hintArmed = true;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { state.hintHidden = true; }, 4200);
  }

  /* 翻页：唯一改 state.index 的地方，所有入口（点击/键盘/滚轮/点导航/总览/data-goto）都走它 */
  function goTo(i, why) {
    i = Math.max(0, Math.min(state.total - 1, i | 0));
    if (i === state.index) { return; }
    var prev = state.index;
    state.index = i;
    state.warpKey += 1;
    LOG.write("update", "DeckStore", "翻到第 " + (i + 1) + " 屏「" + SLIDES[i].title + "」" + (why ? " · " + why : ""));
    document.title = SLIDES[i].title + " · 人造太阳";
    if (window.FX) { window.FX.setSlide(i); }
    var A = audio();
    if (A) {
      A.setSlide(i);
      if (prev >= 0) { A.whoosh(i > prev ? 1 : -1); }
    }
    /* 等 Vue 把 .is-active 与 v-model 的新值刷进 DOM，再跑数字/柱子动画 */
    Vue.nextTick(function () {
      if (window.DeckEffects) { window.DeckEffects.run(i); }
      if (prev < 0) { armHint(); }
    });
  }

  function next(why) { goTo(state.index + 1, why || "next()"); }
  function prev(why) { goTo(state.index - 1, why || "prev()"); }

  /* 开机动画结束：撤掉 is-booting、按 hash 决定从哪屏开始、900ms 后卸载 BootScreen */
  function finishBoot() {
    if (state.booted) { return; }
    state.booted = true;
    state.booting = false;
    document.body.classList.remove("is-booting");
    var target = 0;
    var h = parseInt((location.hash || "").replace("#", ""), 10);
    if (!isNaN(h) && h >= 1 && h <= state.total) { target = h - 1; }
    LOG.write("open", "DeckStore", "开机自检完成，进入第 " + (target + 1) + " 屏「" + SLIDES[target].title + "」");
    goTo(target, "boot");
    var A = audio();
    if (A) { A.bootDone(); }
    setTimeout(function () { state.bootScreenAlive = false; }, 900);
  }

  function toggleOverview(force) {
    var nextVal = typeof force === "boolean" ? force : !state.overview;
    if (nextVal === state.overview) { return; }
    state.overview = nextVal;
    if (nextVal) {
      state.logPanel = false;
      LOG.write("open", "OverviewPanel", "打开 12 屏总览（DECK INDEX）");
    } else {
      LOG.write("update", "OverviewPanel", "关闭总览，回到第 " + (state.index + 1) + " 屏");
    }
  }

  function toggleLog(force) {
    var nextVal = typeof force === "boolean" ? force : !state.logPanel;
    if (nextVal === state.logPanel) { return; }
    state.logPanel = nextVal;
    if (nextVal) {
      state.overview = false;
      LOG.write("open", "LogPanel", "打开生命周期日志面板（v-for 渲染 " + LOG.list.length + " 条记录）");
    } else {
      LOG.write("update", "LogPanel", "关闭日志面板");
    }
  }

  function toggleFavorite(i) {
    if (typeof i !== "number") { return; }
    var at = state.favorites.indexOf(i);
    if (at >= 0) {
      state.favorites.splice(at, 1);
      LOG.write("update", "OverviewPanel", "取消收藏第 " + (i + 1) + " 屏「" + SLIDES[i].title + "」");
    } else {
      state.favorites.push(i);
      LOG.write("update", "OverviewPanel", "收藏第 " + (i + 1) + " 屏「" + SLIDES[i].title + "」");
    }
    saveFavs();
  }

  function isFavorite(i) { return state.favorites.indexOf(i) >= 0; }

  window.DeckStore = {
    state: state,
    goTo: goTo,
    next: next,
    prev: prev,
    finishBoot: finishBoot,
    toggleOverview: toggleOverview,
    toggleLog: toggleLog,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite
  };

  /* 兼容层：tools/ 里的验收脚本还在用 window.Deck */
  window.DeckStore.api = {
    goTo: function (i) { goTo(i); },
    next: function () { next(); },
    prev: function () { prev(); },
    index: function () { return state.index; },
    total: state.total,
    finishBoot: finishBoot,
    isBooted: function () { return state.booted; },
    /* 音效引擎在 store.js 之后才加载，用 getter 延迟取值 */
    get sound() { return window.FusionAudio || null; },
    state: state
  };
})();
