/* Slide11Finale.js - SlideFinale (第 12 屏 / 尾声)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideFinale = {
    name: "SlideFinale",
    mixins: [window.SlideMixin],
    template: `<section class="slide slide-end" data-title="尾声" data-section="尾声">
    <canvas id="sunset-canvas" class="sunset-canvas" aria-hidden="true"></canvas>
    <div class="wrap end-wrap">
      <div class="kicker reveal">11 / 尾声 <span class="kicker-line"></span> THE SECOND SUNRISE</div>
      <h2 class="end-title reveal" style="--d:120">这一次，太阳会为人类<br/><em>升起第二次</em></h2>
      <p class="end-lead reveal" style="--d:280">海水里的氘，锂里造出的氚，一个用磁场编成的甜甜圈。<br/>我们正在把一颗恒星，变成基础设施。</p>
      <div class="end-actions reveal" style="--d:420">
        <button class="btn btn-primary" type="button" data-goto="0"><span>重新漫游</span><i>↺</i></button>
        <button class="btn btn-ghost" type="button" data-goto="5">再看一次 1066 秒</button>
      </div>
      <div class="credits reveal" style="--d:560">
        资料：中国科学院合肥物质科学研究院 · ITER Organization · Commonwealth Fusion Systems · 中核集团 · 2026 核聚变能科技与产业大会<br/>
        本页为科普演示，数值取公开资料近似值。
      </div>
    </div>
  </section>`
  };
})();
