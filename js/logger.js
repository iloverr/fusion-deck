/* logger.js —— 生命周期日志收集器（window.LifecycleLog）
 *
 * 设计要点：
 *   1. 一条日志 = 时间戳 + 事件类型 + 触发组件 + 说明，四个字段缺一不可；
 *   2. 列表本身是 Vue.reactive，LogPanel 里的 v-for 会随写入自动重渲染；
 *   3. 每次写入同步到 localStorage（键 fusion-deck.lifecycle.v1），刷新/重开标签页都还在；
 *   4. toMarkdown()/download() 导出 lifecycle-log.md，日志面板右上角按钮或 tools/log-export.mjs 都走它。
 */
(function () {
  "use strict";

  var KEY = "fusion-deck.lifecycle.v1";
  var MAX = 400;

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* 统一时间格式：YYYY-MM-DD HH:mm:ss，写进表格也读得懂 */
  function fmt(ms) {
    var d = new Date(typeof ms === "number" ? ms : Date.now());
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
      pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  /* reactive([]) 让面板直接 v-for 这份数组；写入即视图更新 */
  var list = Vue.reactive([]);

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) {
        arr.forEach(function (it) { if (it && it.type && it.component) { list.push(it); } });
      }
    } catch (e) {
      /* 隐私模式 / 坏数据：忽略，退化成内存日志，不阻断页面 */
    }
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 存储满或被禁用时静默 */ }
  }

  /* 唯一的写入口：所有组件都通过它记录，格式不会走样 */
  function write(type, component, message) {
    var item = { t: Date.now(), type: type, component: component, message: message };
    list.push(item);
    if (list.length > MAX) { list.splice(0, list.length - MAX); }
    persist();
    if (window.DECK_LOG_DEBUG) { console.log("[lifecycle] " + fmt(item.t) + " [" + type + "] " + component + " —— " + message); }
    return item;
  }

  function clear() {
    list.splice(0, list.length);
    persist();
    write("update", "LogPanel", "清空本地日志（面板按钮），重新开始记录");
  }

  function stats() {
    var out = { total: list.length, create: 0, open: 0, update: 0, destroy: 0 };
    list.forEach(function (it) { out[it.type] = (out[it.type] || 0) + 1; });
    return out;
  }

  function toMarkdown() {
    var lines = [
      "# 生命周期日志（localStorage 导出）",
      "",
      "- 导出时间：" + fmt(),
      "- 存储键：`" + KEY + "`",
      "- 记录条数：" + list.length,
      "- 事件类型：create 创建 / open 打开（首次渲染）/ update 数据更新 / destroy 卸载",
      "",
      "| # | 时间 | 类型 | 触发组件 | 说明 |",
      "| --- | --- | --- | --- | --- |"
    ];
    list.forEach(function (it, i) {
      lines.push("| " + (i + 1) + " | " + fmt(it.t) + " | " + it.type + " | " + it.component + " | " + String(it.message).replace(/\|/g, "\\|") + " |");
    });
    return lines.join("\n") + "\n";
  }

  /* 浏览器端直接下载 .md；tools/log-export.mjs 走 CDP 取同一份文本 */
  function download(filename) {
    var blob = new Blob([toMarkdown()], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename || "lifecycle-log.md";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
  }

  load();

  window.LifecycleLog = {
    KEY: KEY,
    MAX: MAX,
    list: list,
    write: write,
    clear: clear,
    stats: stats,
    toMarkdown: toMarkdown,
    download: download,
    fmt: fmt
  };
})();
