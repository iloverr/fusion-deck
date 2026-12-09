/* Slide06World.js - SlideWorld (第 7 屏 / 世界)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideWorld = {
    name: "SlideWorld",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="世界" data-section="世界">
    <div class="wrap split">
      <div class="col-text">
        <div class="kicker reveal">06 / 世界 <span class="kicker-line"></span> THE RACE</div>
        <h2 class="s-title reveal" style="--d:100">35 个国家，<em>一场接力</em></h2>
        <p class="s-lead reveal" style="--d:200">聚变没有孤胆英雄。ITER 由 35 国共建，中国的 EAST / BEST、美国的 SPARC、民营公司的紧凑装置，正在不同路线上同时逼近「点火」。</p>
        <div class="prog-list reveal" style="--d:320">
          <div class="prog-row"><b>ITER</b><span>法国 · 卡达拉舍</span><em>2034 氘-氘 / 2039 氘-氚 · 目标 Q=10</em></div>
          <div class="prog-row"><b>BEST</b><span>中国 · 合肥</span><em>2027 建成 · 2030 前后演示发电</em></div>
          <div class="prog-row"><b>SPARC</b><span>美国 · 波士顿</span><em>2027 首次等离子体 · 目标 Q&gt;1</em></div>
          <div class="prog-row"><b>Helion</b><span>美国 · 埃弗里特</span><em>2028 向微软交付 50 MW</em></div>
          <div class="prog-row"><b>HL-3</b><span>中国 · 成都</span><em>2025 双亿度 · 三乘积 10²⁰</em></div>
        </div>
        <p class="footnote reveal" style="--d:460">计划来自各机构公开时间表；聚变工程延期，是这条路上最熟悉的风景。</p>
      </div>
      <div class="globe-stage reveal" style="--d:280">
        <canvas id="globe-canvas" class="globe-canvas" aria-hidden="true"></canvas>
        <div class="globe-legend"><i></i> 合肥 · 全球聚变网络</div>
      </div>
    </div>
  </section>`
  };
})();
