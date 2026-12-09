/* OverviewPanel.js —— 12 屏总览（升级版：搜索 + 收藏筛选 + 空状态）
 * 组件通信：props 收 open/index/slides/favorites；
 * $emit('goto', key) 交给 AppRoot 翻页，$emit('toggle-fav', key) 改收藏，$emit('close') 关面板。
 * 搜索/筛选的变化用 v-model + watch 记录到生命周期日志（update 类）。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.OverviewPanel = {
    name: "OverviewPanel",
    props: {
      open: { type: Boolean, default: false },
      index: { type: Number, default: -1 },
      slides: { type: Array, default: function () { return []; } },
      favorites: { type: Array, default: function () { return []; } }
    },
    emits: ["goto", "toggle-fav", "close"],
    data: function () {
      return { query: "", filter: "all" };
    },
    computed: {
      filters: function () {
        return [
          { value: "all", label: "全部" },
          { value: "fav", label: "已收藏" }
        ];
      },
      filtered: function () {
        var q = this.query.trim().toLowerCase();
        var fav = this.favorites;
        var mode = this.filter;
        return this.slides.filter(function (s) {
          if (mode === "fav" && fav.indexOf(s.key) < 0) { return false; }
          if (!q) { return true; }
          return (s.title + " " + s.section + " " + s.desc).toLowerCase().indexOf(q) >= 0;
        });
      }
    },
    watch: {
      query: function () { this.logFilter("搜索关键词：" + (this.query || "（空）")); },
      filter: function (v) { this.logFilter("切换筛选：" + (v === "fav" ? "已收藏" : "全部")); }
    },
    methods: {
      pad: function (n) { return n < 10 ? "0" + n : String(n); },
      isFav: function (i) { return this.favorites.indexOf(i) >= 0; },
      /* 输入框每敲一个字都写日志会刷屏，这里 400ms 合并一次 */
      logFilter: function (msg) {
        var now = Date.now();
        if (this.lastLog && now - this.lastLog < 400) { return; }
        this.lastLog = now;
        window.LifecycleLog.write("update", "OverviewPanel", "总览筛选条件变化 —— " + msg);
      }
    },
    created: function () {
      window.LifecycleLog.write("create", "OverviewPanel", "总览面板创建（created）：v-for 生成 " + this.slides.length + " 张卡片，带搜索与收藏筛选");
    },
    updated: function () {
      if (!this.open) { return; }
      var now = Date.now();
      if (this.lastUpd && now - this.lastUpd < 600) { return; }
      this.lastUpd = now;
      window.LifecycleLog.write("update", "OverviewPanel", "v-for 列表重新渲染（updated），当前命中 " + this.filtered.length + " 屏");
    },
    template: `
      <div class="overview" :class="{ open: open }" id="overview" :aria-hidden="open ? 'false' : 'true'" @click.self="$emit('close')">
        <div class="ov-head">
          <span>DECK INDEX</span>
          <button class="ov-close" type="button" aria-label="关闭" @click.stop="$emit('close')">✕</button>
        </div>
        <div class="ov-tools">
          <input class="ov-search" type="search" v-model="query" placeholder="搜索 12 屏标题 / 关键词…" aria-label="搜索幻灯片" @click.stop @keydown.stop />
          <label class="ov-filter" v-for="f in filters" :key="f.value">
            <input type="radio" :value="f.value" v-model="filter" @click.stop />
            <span>{{ f.label }}</span>
          </label>
          <span class="ov-count">{{ filtered.length }} / {{ slides.length }}</span>
        </div>
        <div class="ov-grid" id="ov-grid">
          <button v-for="s in filtered" :key="s.key" type="button" class="ov-card"
                  :class="{ 'is-on': s.key === index, 'is-fav': isFav(s.key) }" @click.stop="$emit('goto', s.key)">
            <span class="ov-star" :class="{ on: isFav(s.key) }" @click.stop="$emit('toggle-fav', s.key)" :aria-label="'收藏第 ' + (s.key + 1) + ' 屏'">★</span>
            <span class="ov-no">{{ pad(s.key) }} · {{ s.section }}</span>
            <span class="ov-title">{{ s.title }}</span>
            <span class="ov-desc">{{ s.desc }}</span>
          </button>
          <p v-if="!filtered.length" class="ov-empty">没有匹配的页面 —— 换个关键词，或切回「全部」。</p>
        </div>
      </div>
    `
  };
})();
