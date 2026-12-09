/* main.js —— 应用入口（只做三件事：注册组件、创建应用、挂载根组件）
 *
 * 这里是整个页面唯一「启动 Vue」的地方；具体逻辑都在组件与 store 里，main.js 保持薄。
 * 加载顺序由 index.html 底部的 <script> 保证：
 *   vue.global.prod.js → logger → data → store → slide-mixin → fx-effects → audio → visuals
 *   → components（BootScreen/HudBar/DeckNav/SlideStage/OverviewPanel/LogPanel/CursorFX）
 *   → slides/Slide00…Slide11 → components/AppRoot → main.js
 */
(function () {
  "use strict";

  var C = window.Components || {};
  var names = Object.keys(C);

  /* 1) 创建应用，根组件是 AppRoot */
  var app = Vue.createApp(C.AppRoot);

  /* 2) 把 window.Components 里注册过的组件全部注册到应用上（kebab-case 标签都能解析） */
  names.forEach(function (name) {
    if (name !== "AppRoot") { app.component(name, C[name]); }
  });

  /* 3) 组件异常也记进生命周期日志，F12 里能第一时间看到是哪个组件出错 */
  app.config.errorHandler = function (err, vm, info) {
    window.LifecycleLog.write("update", "Vue", "组件异常（" + info + "）：" + (err && err.message ? err.message : String(err)));
    if (window.console) { console.error(err); }
  };

  window.LifecycleLog.write("create", "main.js", "Vue.createApp(AppRoot) 创建应用，全局注册 " + (names.length - 1) + " 个组件");

  /* 4) 挂载根组件；window.Deck 暴露给 tools/ 下的验收脚本（截图、交互、音效、劳森页自检） */
  window.__APP__ = app.mount("#app");
  window.Deck = window.DeckStore.api;

  window.LifecycleLog.write("open", "main.js", "根组件已挂载到 #app，window.Deck 接口就绪（" + names.length + " 个组件）");
})();
