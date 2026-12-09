/* slide-mixin.js —— 12 屏共享的 props 与生命周期钩子
 *
 * 组件化约定：每屏只接收 index（自己在数据里的序号）与 active（是否当前屏）两个 props，
 * 数据向上走 $emit / 共享 store，屏幕自己不去碰 window.Deck。
 * 生命周期日志：mounted 记 open，beforeUnmount 记 destroy——组件真正被销毁时日志里看得到。
 */
(function () {
  "use strict";

  window.SlideMixin = {
    props: {
      index: { type: Number, required: true },
      active: { type: Boolean, default: false }
    },
    computed: {
      /* 这屏的公共数据：标题、总览描述、HUD 系统状态 */
      meta: function () {
        return window.DECK_SLIDES[this.index] || { title: "", desc: "", section: "", sys: "" };
      }
    },
    mounted: function () {
      window.LifecycleLog.write(
        "open",
        this.$options.name,
        "第 " + (this.index + 1) + " 屏「" + this.meta.title + "」首次渲染完成（mounted）"
      );
    },
    beforeUnmount: function () {
      window.LifecycleLog.write(
        "destroy",
        this.$options.name,
        "第 " + (this.index + 1) + " 屏「" + this.meta.title + "」即将卸载，清理本屏动画"
      );
    }
  };
})();
