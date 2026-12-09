/* AppRoot.js —— 根组件：把 12 屏、HUD、导航、总览、日志面板、光标拼成整页
 *
 * 职责边界：
 *   - 数据：全部来自 DeckStore（页面序号、面板开关、声音、收藏），按 props 往下发；
 *   - 交互：全局 click / keydown / wheel / touch 在这里统一处理，收到组件 $emit 后再改 store；
 *   - 副作用：FX.init()（WebGL 与 2D 画布）、卡片 3D 倾斜、音效上下层 Hook，都只在根组件里做一次。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});
  var LOG = window.LifecycleLog;

  C.AppRoot = {
    name: "AppRoot",
    template: `
      <div class="app-root">
        <canvas id="starfield" class="starfield" aria-hidden="true"></canvas>
        <div class="fx grain" aria-hidden="true"></div>
        <div class="fx scanlines" aria-hidden="true"></div>
        <div class="fx vignette" aria-hidden="true"></div>
        <div class="fx warp" id="warp" :key="'warp-' + store.warpKey" :class="{ flash: store.warpKey > 0 }" aria-hidden="true"></div>
        <div class="fx edge-ticks" aria-hidden="true"></div>

        <boot-screen v-if="store.bootScreenAlive" />

        <hud-bar :sys="sys" :sound-on="store.soundOn" :log-open="store.logPanel"
                 @toggle-sound="toggleSound" @toggle-overview="toggleOverview"
                 @toggle-log="toggleLog" @toggle-full="toggleFull" />

        <deck-nav :index="store.index" :total="store.total" :hint-hidden="store.hintHidden"
                  :audio-hint-off="store.audioHintOff" @goto="goTo" />

        <slide-stage :index="store.index" />

        <overview-panel :open="store.overview" :index="store.index" :slides="slides"
                        :favorites="store.favorites" @goto="goToFromOverview"
                        @toggle-fav="toggleFav" @close="closeOverview" />

        <log-panel :open="store.logPanel" :logs="logs" @close="closeLog"
                   @clear="clearLog" @export="exportLog" />

        <cursor-fx />
      </div>
    `,
    data: function () {
      return { wheelAt: 0, touchX: 0, touchY: 0, touchOn: false };
    },
    computed: {
      store: function () { return window.DeckStore.state; },
      slides: function () { return window.DECK_SLIDES; },
      logs: function () { return LOG.list; },
      /* HUD 右上角的系统状态跟着当前屏走（数据来自 slides.data.js） */
      sys: function () {
        var s = this.slides[Math.max(this.store.index, 0)];
        return s ? s.sys : "SYSTEM READY";
      }
    },
    methods: {
      goTo: function (i, why) { window.DeckStore.goTo(i, why); },
      next: function () { window.DeckStore.next(); },
      prev: function () { window.DeckStore.prev(); },
      toggleOverview: function () { window.DeckStore.toggleOverview(); },
      toggleLog: function () { window.DeckStore.toggleLog(); },
      closeOverview: function () { window.DeckStore.toggleOverview(false); },
      closeLog: function () { window.DeckStore.toggleLog(false); },
      toggleFav: function (i) { window.DeckStore.toggleFavorite(i); },

      /* 总览里点卡片：先关面板再翻页，避免两层动画打架 */
      goToFromOverview: function (i) {
        window.DeckStore.toggleOverview(false);
        window.DeckStore.goTo(i, "overview");
      },

      toggleSound: function () {
        var A = window.FusionAudio;
        if (!A) { return; }
        A.toggle();
        this.store.soundOn = A.isOn();
        if (this.store.soundOn) { this.store.audioHintOff = true; }
        LOG.write("update", "HudBar", this.store.soundOn ? "开启音效：WebAudio 合成低鸣 + 翻页 whoosh" : "关闭音效");
      },

      toggleFull: function () {
        var doc = document;
        if (!doc.fullscreenElement) {
          var el = doc.documentElement;
          if (el.requestFullscreen) { el.requestFullscreen()["catch"](function () {}); }
        } else if (doc.exitFullscreen) {
          doc.exitFullscreen();
        }
        LOG.write("update", "HudBar", doc.fullscreenElement ? "退出全屏" : "请求进入全屏（F）");
      },

      clearLog: function () {
        LOG.clear();
      },

      /* 导出 lifecycle-log.md：内容来自 localStorage 里同一份列表 */
      exportLog: function () {
        LOG.download("lifecycle-log.md");
        LOG.write("update", "LogPanel", "导出 lifecycle-log.md，共 " + LOG.list.length + " 条记录");
      },

      /* ---------- 全局点击：开机前 = 跳过；面板打开时交给面板；其余区域 = 下一页 ---------- */
      onClick: function (e) {
        if (!this.store.booted) { window.DeckStore.finishBoot(); return; }
        if (this.store.overview || this.store.logPanel) { return; }
        var t = e.target;
        if (!t || !t.closest) { return; }
        var goto_ = t.closest("[data-goto]");
        if (goto_) {
          var g = parseInt(goto_.getAttribute("data-goto"), 10);
          if (!isNaN(g)) { this.goTo(g, "data-goto"); }
          return;
        }
        if (t.closest(".hbtn,.dotnav button,.ov-card,.overview,.log-panel,.btn,.hud,.pager,.section-label,.hint,.audio-hint,.boot")) { return; }
        if (t.closest("[data-no-advance]")) { return; }
        this.goTo(this.store.index + 1, "click");
      },

      /* ---------- 键盘：方向键/空格翻页，O 总览，L 日志，M 声音，F 全屏，Esc 关闭 ---------- */
      onKey: function (e) {
        var t = e.target;
        if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) { return; }
        if (!this.store.booted) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") { window.DeckStore.finishBoot(); }
          return;
        }
        var k = e.key;
        if (k === "ArrowRight" || k === "ArrowDown" || k === " " || k === "PageDown") {
          e.preventDefault(); this.goTo(this.store.index + 1, "keyboard");
        } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") {
          e.preventDefault(); this.goTo(this.store.index - 1, "keyboard");
        } else if (k === "Home") {
          this.goTo(0, "keyboard");
        } else if (k === "End") {
          this.goTo(this.store.total - 1, "keyboard");
        } else if (k === "o" || k === "O") {
          this.toggleOverview();
        } else if (k === "l" || k === "L") {
          this.toggleLog();
        } else if (k === "m" || k === "M") {
          this.toggleSound();
        } else if (k === "f" || k === "F") {
          this.toggleFull();
        } else if (k === "Escape") {
          window.DeckStore.toggleOverview(false);
          window.DeckStore.toggleLog(false);
        }
      },

      /* ---------- 滚轮：780ms 节流，滑块/可视化区不拦截 ---------- */
      onWheel: function (e) {
        if (!this.store.booted || this.store.overview || this.store.logPanel) { return; }
        var t = e.target;
        if (t && t.closest && t.closest("[data-no-advance],input[type=range]")) { return; }
        var now = Date.now();
        if (now - this.wheelAt < 780) { return; }
        this.wheelAt = now;
        if (e.deltaY > 12) { this.goTo(this.store.index + 1, "wheel"); }
        else if (e.deltaY < -12) { this.goTo(this.store.index - 1, "wheel"); }
      },

      /* ---------- 触摸：横向滑过 55px 才算翻页 ---------- */
      onTouchStart: function (e) {
        var p = e.touches[0];
        if (!p) { return; }
        this.touchX = p.clientX;
        this.touchY = p.clientY;
        this.touchOn = true;
      },
      onTouchEnd: function (e) {
        if (!this.touchOn) { return; }
        this.touchOn = false;
        if (!this.store.booted || this.store.overview || this.store.logPanel) { return; }
        var p = e.changedTouches[0];
        if (!p) { return; }
        var dx = p.clientX - this.touchX;
        var dy = p.clientY - this.touchY;
        if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.2) { return; }
        var t = e.target;
        if (t && t.closest && t.closest("[data-no-advance],input[type=range]")) { return; }
        this.goTo(this.store.index + (dx < 0 ? 1 : -1), "touch");
      }
    },
    created: function () {
      LOG.write("create", "AppRoot", "根组件实例创建（created），此时 12 屏组件还没挂载，DOM 尚未生成");
    },
    mounted: function () {
      var self = this;
      var A = window.FusionAudio;

      /* 1) 画布动画只在根组件 mounted 里初始化一次（此时 12 屏的 canvas 已全部渲染） */
      if (window.FX) { window.FX.init(); }
      if (window.DeckEffects) { window.DeckEffects.tilt(); }
      LOG.write("open", "AppRoot", "根组件挂载完成（mounted）：FX.init() 已接管星空 + 9 个可视化画布");

      /* 2) 声音按钮的初始状态与「首次手势解锁」 */
      if (A && A.pref && A.pref()) { this.store.soundOn = A.isOn(); }
      this.armed = false;
      this.onArm = function () {
        var S = window.FusionAudio;
        if (!S || self.armed) { return; }
        self.armed = true;
        if (S.pref() && !S.isOn()) {
          S.start();
          self.store.soundOn = S.isOn();
          if (self.store.soundOn) { self.store.audioHintOff = true; }
        }
      };
      this.audioHintTimer = setTimeout(function () { self.store.audioHintOff = true; }, 9000);
      document.addEventListener("pointerdown", this.onArm, { passive: true });
      document.addEventListener("keydown", this.onArm);

      /* 3) 全局事件：用闭包保存引用，卸载时才能逐个 removeEventListener */
      this.onClickBound = function (e) { self.onClick(e); };
      this.onKeyBound = function (e) { self.onKey(e); };
      this.onWheelBound = function (e) { self.onWheel(e); };
      this.onTouchStartBound = function (e) { self.onTouchStart(e); };
      this.onTouchEndBound = function (e) { self.onTouchEnd(e); };
      this.onHover = function (e) {
        var S = window.FusionAudio;
        if (!S || !S.isOn()) { return; }
        var t = e.target;
        if (!t || !t.closest) { return; }
        if (!t.closest(".btn,.hbtn,.dotnav button,.ov-card,.ov-star,.card,[data-goto],.law-ctl,input[type=range]")) { return; }
        var n = Date.now();
        if (n - (self.hoverAt || 0) < 80) { return; }
        self.hoverAt = n;
        S.hover();
      };
      this.onSoundClick = function (e) {
        var S = window.FusionAudio;
        if (!S || !S.isOn()) { return; }
        var t = e.target;
        if (t && t.closest && t.closest("button,.btn,.hbtn,.ov-card,.dotnav button,.ov-star,[data-goto]")) { S.click(); }
      };
      document.addEventListener("click", this.onClickBound);
      document.addEventListener("click", this.onSoundClick, true);
      document.addEventListener("keydown", this.onKeyBound);
      window.addEventListener("wheel", this.onWheelBound, { passive: true });
      document.addEventListener("touchstart", this.onTouchStartBound, { passive: true });
      document.addEventListener("touchend", this.onTouchEndBound, { passive: true });
      document.addEventListener("pointerover", this.onHover, { passive: true });

      LOG.write("open", "AppRoot", "全局事件已绑定：click / keydown / wheel / touch / pointerover");
    },
    beforeUnmount: function () {
      clearTimeout(this.audioHintTimer);
      document.removeEventListener("pointerdown", this.onArm);
      document.removeEventListener("keydown", this.onArm);
      document.removeEventListener("click", this.onClickBound);
      document.removeEventListener("click", this.onSoundClick, true);
      document.removeEventListener("keydown", this.onKeyBound);
      window.removeEventListener("wheel", this.onWheelBound);
      document.removeEventListener("touchstart", this.onTouchStartBound);
      document.removeEventListener("touchend", this.onTouchEndBound);
      document.removeEventListener("pointerover", this.onHover);
      LOG.write("destroy", "AppRoot", "根组件卸载（beforeUnmount）：6 个全局监听器与音效提示定时器已清理");
    }
  };
})();
