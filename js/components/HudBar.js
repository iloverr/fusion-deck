/* HudBar.js —— 顶部状态栏：品牌 / 系统状态 / 四个全局按钮
 * props 向下（sys、soundOn、logOpen 由 AppRoot 传），事件向上（$emit 声音、总览、日志、全屏）。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.HudBar = {
    name: "HudBar",
    props: {
      sys: { type: String, default: "SYSTEM READY" },
      soundOn: { type: Boolean, default: false },
      logOpen: { type: Boolean, default: false }
    },
    emits: ["toggle-sound", "toggle-overview", "toggle-log", "toggle-full"],
    template: `
      <header class="hud hud-top">
        <div class="brand">
          <span class="brand-mark"><i></i></span>
          <span class="brand-text">FUSION<em>/</em>DECK</span>
          <span class="brand-sub">HEFEI · CN · 2026</span>
        </div>
        <div class="hud-right">
          <div class="sys"><span class="dot"></span><span id="sys-text">{{ sys }}</span></div>
          <button class="hbtn" id="btn-sound" :class="{ 'is-on': soundOn }" type="button" title="声音（M）" aria-label="切换声音" :aria-pressed="soundOn" @click.stop="$emit('toggle-sound')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>
          </button>
          <button class="hbtn" id="btn-grid" type="button" title="总览（O）" aria-label="打开总览" @click.stop="$emit('toggle-overview')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>
          </button>
          <button class="hbtn" id="btn-log" :class="{ 'is-on': logOpen }" type="button" title="生命周期日志（L）" aria-label="打开日志面板" :aria-pressed="logOpen" @click.stop="$emit('toggle-log')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="1.6" fill="currentColor" stroke="none"/></svg>
          </button>
          <button class="hbtn" id="btn-full" type="button" title="全屏（F）" aria-label="全屏" @click.stop="$emit('toggle-full')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>
          </button>
        </div>
      </header>
    `,
    created: function () {
      window.LifecycleLog.write("create", "HudBar", "顶部状态栏创建（created）：品牌、系统状态、声音/总览/日志/全屏按钮");
    }
  };
})();
