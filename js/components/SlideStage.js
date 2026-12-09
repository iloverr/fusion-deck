/* SlideStage.js —— 12 屏的容器（v-for + 动态组件 :is）
 * 每屏是一个独立组件（js/slides/Slide00Cover.js … Slide11Finale.js），
 * 这里只负责：按 DECK_SLIDES 顺序渲染、把 index / active 两个 props 传下去、绑定三态 class。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideStage = {
    name: "SlideStage",
    props: {
      index: { type: Number, default: -1 }
    },
    computed: {
      slides: function () { return window.DECK_SLIDES; }
    },
    methods: {
      /* 三态 class 是 CSS 过渡的全部依据：入场 / 离场 / 待入场 */
      stateOf: function (i) {
        if (this.index < 0) { return { "is-next": true }; }
        if (i === this.index) { return { "is-active": true }; }
        return i < this.index ? { "is-prev": true } : { "is-next": true };
      }
    },
    template: `
      <main id="deck">
        <component v-for="s in slides" :key="s.key" :is="s.comp" :index="s.key" :active="s.key === index" :class="stateOf(s.key)" />
      </main>
    `,
    created: function () {
      window.LifecycleLog.write("create", "SlideStage", "12 屏容器创建（created），将按 DECK_SLIDES 顺序挂载 " + window.DECK_SLIDES.length + " 个屏幕组件");
    }
  };
})();
