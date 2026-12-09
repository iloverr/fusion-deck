/* LogPanel.js —— 生命周期日志面板
 * 数据来自 LifecycleLog.list（Vue.reactive 数组），这里 v-for 渲染、按类型过滤、逐条显示
 * 时间戳 / 类型 / 组件 / 说明；清空与导出按钮 $emit 给 AppRoot 处理。
 * 面板本身不写日志，避免「看日志的动作又产生日志」无限循环。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.LogPanel = {
    name: "LogPanel",
    props: {
      open: { type: Boolean, default: false },
      logs: { type: Array, default: function () { return []; } }
    },
    emits: ["close", "clear", "export"],
    data: function () {
      return { type: "all" };
    },
    computed: {
      types: function () {
        return [
          { value: "all", label: "全部" },
          { value: "create", label: "create" },
          { value: "open", label: "open" },
          { value: "update", label: "update" },
          { value: "destroy", label: "destroy" }
        ];
      },
      /* 面板最多显示最近 150 条，最新的排在最上面 */
      filtered: function () {
        var list = this.logs.slice(-150).reverse();
        if (this.type === "all") { return list; }
        return list.filter(function (it) { return it.type === this.type; }, this);
      }
    },
    methods: {
      fmt: function (t) { return window.LifecycleLog.fmt(t); },
      key: function () { return window.LifecycleLog.KEY; }
    },
    template: `
      <div class="log-panel" :class="{ open: open }" id="log-panel" :aria-hidden="open ? 'false' : 'true'" @click.self="$emit('close')">
        <div class="ov-head">
          <span>LIFECYCLE LOG · 本地日志</span>
          <button class="ov-close" type="button" aria-label="关闭" @click.stop="$emit('close')">✕</button>
        </div>
        <div class="lp-tools">
          <label class="ov-filter" v-for="t in types" :key="t.value">
            <input type="radio" :value="t.value" v-model="type" @click.stop />
            <span>{{ t.label }}</span>
          </label>
          <span class="lp-count">{{ filtered.length }} 条</span>
          <button class="lp-btn" type="button" @click.stop="$emit('export')">导出 .md</button>
          <button class="lp-btn" type="button" @click.stop="$emit('clear')">清空</button>
        </div>
        <ol class="lp-list">
          <li v-for="(it, i) in filtered" :key="it.t + '-' + i" class="lp-row">
            <time>{{ fmt(it.t) }}</time>
            <b class="lp-type" :class="'t-' + it.type">{{ it.type }}</b>
            <strong>{{ it.component }}</strong>
            <span>{{ it.message }}</span>
          </li>
        </ol>
        <p v-if="!filtered.length" class="lp-empty">还没有这一类日志 —— 翻几页，或者切换筛选试试。</p>
        <p class="lp-tip">日志同时写入 localStorage（键 {{ key() }}），刷新后仍在；快捷键 L 开关面板。</p>
      </div>
    `,
    created: function () {
      window.LifecycleLog.write("create", "LogPanel", "日志面板创建（created），v-for 渲染 " + this.logs.length + " 条记录");
    }
  };
})();
