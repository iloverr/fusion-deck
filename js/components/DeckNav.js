/* DeckNav.js —— 瀑布导航：右侧圆点、左上角章节号、底部进度条与页码、操作提示
 * 所有点击都只 $emit('goto', index)，不直接改状态（状态归 AppRoot / DeckStore 管）。
 * 提示文字在这里用 v-if 控制：翻页后 4.2s 自动隐藏。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.DeckNav = {
    name: "DeckNav",
    props: {
      index: { type: Number, default: -1 },
      total: { type: Number, default: 12 },
      hintHidden: { type: Boolean, default: false },
      audioHintOff: { type: Boolean, default: false }
    },
    emits: ["goto"],
    computed: {
      slides: function () { return window.DECK_SLIDES; },
      current: function () { return this.slides[Math.max(this.index, 0)] || this.slides[0]; },
      progress: function () { return ((Math.max(this.index, 0) + 1) / this.total) * 100; }
    },
    methods: {
      pad: function (n) { return n < 10 ? "0" + n : String(n); }
    },
    template: `
      <div>
        <nav class="dotnav" aria-label="幻灯片导航">
          <button v-for="s in slides" :key="s.key" type="button" :class="{ 'is-on': s.key === index }"
                  :aria-label="'第 ' + (s.key + 1) + ' 页：' + s.title" @click.stop="$emit('goto', s.key)">
            <span>{{ pad(s.key + 1) }} {{ s.title }}</span><i></i>
          </button>
        </nav>
        <div class="section-label">{{ pad(Math.max(index, 0) + 1) }} / {{ current.section }}</div>
        <div class="progress"><i :style="{ width: progress + '%' }"></i></div>
        <div class="pager"><b>{{ pad(Math.max(index, 0) + 1) }}</b><span>/</span><em>{{ pad(total) }}</em></div>
        <div class="hint" v-if="!hintHidden"><span class="hint-arrow">→</span> 点击任意处 · 或按 → 继续</div>
        <div class="audio-hint" :class="{ 'is-off': audioHintOff }"><span>♪</span> 按 M 开启音效</div>
      </div>
    `,
    created: function () {
      window.LifecycleLog.write("create", "DeckNav", "导航组件创建（created）：圆点导航、章节号、进度条、页码");
    }
  };
})();
