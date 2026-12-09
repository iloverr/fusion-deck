/* Slide05East.js - SlideEast (第 6 屏 / 纪录)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideEast = {
    name: "SlideEast",
    mixins: [window.SlideMixin],
    template: `<section class="slide slide-east" data-title="纪录" data-section="纪录">
    <div class="wrap">
      <div class="kicker reveal">05 / 中国纪录 <span class="kicker-line"></span> EAST · 2025.01.20</div>
      <div class="east-grid">
        <div class="east-main">
          <div class="east-num reveal" style="--d:120"><b id="east-num">0</b><span>秒</span></div>
          <div class="east-sub reveal" style="--d:220">= 17 分 46 秒 · 1 亿 °C · 高约束模 H-mode</div>
          <p class="s-lead reveal" style="--d:300">这不是一瞬的火花。EAST 在 5 年里放电上万次，才第一次把「1 亿度」和「1000 秒」写进同一张实验记录。稳态，才是聚变发电的入场券。</p>
          <div class="east-facts reveal" style="--d:400">
            <div><small>装置</small><b>EAST 全超导托卡马克</b></div>
            <div><small>地点</small><b>合肥 · 科学岛</b></div>
            <div><small>模式</small><b>高约束模 H-mode</b></div>
            <div><small>意义</small><b>验证稳态运行可行性</b></div>
          </div>
        </div>
        <div class="scope reveal" style="--d:260">
          <div class="scope-head"><span>PLASMA DIAGNOSTIC</span><i class="live"></i></div>
          <canvas id="scope-canvas" class="scope-canvas" aria-hidden="true"></canvas>
          <div class="scope-meta"><span>Te / keV</span><span>Ip / MA</span><span>t / s</span></div>
        </div>
      </div>
      <div class="record-strip reveal" style="--d:520">
        <div class="rec"><small>2021.05</small><b>1.2 亿 °C</b><span>持续 101 秒</span></div>
        <div class="rec"><small>2021.12</small><b>1056 秒</b><span>长脉冲运行</span></div>
        <div class="rec"><small>2023.04</small><b>403 秒</b><span>高约束模</span></div>
        <div class="rec rec-hot"><small>2025.01</small><b>1066 秒</b><span>1 亿 °C 高约束模</span></div>
      </div>
    </div>
  </section>`
  };
})();
