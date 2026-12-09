/* Slide10Roadmap.js - SlideRoadmap (第 11 屏 / 路线)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideRoadmap = {
    name: "SlideRoadmap",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="路线" data-section="路线">
    <div class="wrap">
      <div class="s-head center">
        <div class="kicker reveal">10 / 路线 <span class="kicker-line"></span> ROADMAP</div>
        <h2 class="s-title reveal" style="--d:100">2030s：<em>点亮第一盏灯</em></h2>
        <p class="s-lead reveal" style="--d:200">从「能烧」到「能发电」，中间隔着材料、氚循环和一座真正的电厂。</p>
      </div>
      <div class="timeline">
        <i class="tl-beam" aria-hidden="true"></i>
        <div class="tl reveal" style="--d:260"><b class="tl-year">2025</b><span class="tl-title">EAST · 1066 秒</span><span class="tl-desc">1 亿 °C 高约束模稳态运行</span></div>
        <div class="tl reveal" style="--d:340"><b class="tl-year">2027</b><span class="tl-title">BEST 建成</span><span class="tl-desc">SPARC 首次等离子体；氘氚燃烧实验启动</span></div>
        <div class="tl reveal" style="--d:420"><b class="tl-year">2030</b><span class="tl-title">第一盏灯</span><span class="tl-desc">聚变发电演示；Helion 向微软交付 50 MW</span></div>
        <div class="tl reveal" style="--d:500"><b class="tl-year">2034</b><span class="tl-title">ITER 氘-氘</span><span class="tl-desc">研究运行开始，目标 500 MW / Q=10</span></div>
        <div class="tl reveal" style="--d:580"><b class="tl-year">2039</b><span class="tl-title">ITER 氘-氚</span><span class="tl-desc">全功率燃烧等离子体运行</span></div>
        <div class="tl reveal" style="--d:660"><b class="tl-year">2050s</b><span class="tl-title">商业电站</span><span class="tl-desc">聚变进入电网（愿景）</span></div>
      </div>
      <blockquote class="quote reveal" style="--d:740">
        <p>「有望在 2030 年前后，看到核聚变点亮的第一盏灯。」</p>
        <cite>—— 2026 核聚变能科技与产业大会</cite>
      </blockquote>
    </div>
  </section>`
  };
})();
