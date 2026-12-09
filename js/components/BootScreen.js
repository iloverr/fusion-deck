/* BootScreen.js —— 开机自检动画
 * 生命周期演示：created 记一条 create，mounted 开始逐行打字，卸载前（beforeUnmount）写 destroy 并清掉所有定时器。
 * 组件只负责「演」，真正把页面切进第一屏的是它调用 window.DeckStore.finishBoot()。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.BootScreen = {
    name: "BootScreen",
    template: `
      <div class="boot" :class="{ done: !booting }" id="boot">
        <div class="boot-inner">
          <div class="boot-logo"><span></span><i></i><b></b></div>
          <div class="boot-title">FUSION<em>/</em>DECK<span class="boot-ver">v2.0</span></div>
          <div class="boot-log" id="boot-log">
            <p v-for="(line, i) in lines" :key="i">› {{ line }} <b>OK</b></p>
          </div>
          <div class="boot-bar"><i id="boot-bar" :style="{ width: progress + '%' }"></i></div>
          <div class="boot-skip">点击任意处跳过</div>
        </div>
      </div>
    `,
    data: function () {
      return { lines: [], progress: 0 };
    },
    computed: {
      booting: function () { return window.DeckStore.state.booting; }
    },
    created: function () {
      this.timers = [];
      window.LifecycleLog.write("create", "BootScreen", "开机动画组件实例创建（created），定时器数组已初始化");
    },
    mounted: function () {
      var self = this;
      var src = window.BOOT_LINES;
      window.LifecycleLog.write("open", "BootScreen", "开机动画开始播放（mounted），共 " + src.length + " 行自检日志");
      src.forEach(function (text, idx) {
        self.timers.push(setTimeout(function () {
          self.lines.push(text);
          self.progress = Math.round(((idx + 1) / src.length) * 100);
          var A = window.FusionAudio;
          if (A) { A.bootTick(idx); }
        }, 260 + idx * 300));
      });
      /* 打字结束 + 620ms 停顿，交给 store 完成开机 */
      this.timers.push(setTimeout(function () {
        window.DeckStore.finishBoot();
      }, 260 + src.length * 300 + 620));
    },
    beforeUnmount: function () {
      /* 卸载一律清定时器：否则打字动画会在已经消失的组件上继续跑 */
      for (var i = 0; i < this.timers.length; i++) { clearTimeout(this.timers[i]); }
      this.timers.length = 0;
      window.LifecycleLog.write("destroy", "BootScreen", "开机动画淡出完成，组件卸载（beforeUnmount 已清 " + window.BOOT_LINES.length + " 个定时器）");
    }
  };
})();
