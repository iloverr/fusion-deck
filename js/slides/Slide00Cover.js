/* Slide00Cover.js - SlideCover (第 1 屏 / 序章)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideCover = {
    name: "SlideCover",
    mixins: [window.SlideMixin],
    template: `<section class="slide slide-cover" data-title="序章" data-section="序章">
    <canvas id="hero-gl" class="hero-gl" aria-hidden="true"></canvas>
    <div class="cover-glow" aria-hidden="true"></div>
    <div class="cover-wrap">
      <div class="kicker reveal" style="--d:150">2026 · 前沿科普漫游 <span class="kicker-line"></span> FUSION ENERGY</div>
      <h1 class="cover-title">
        <span class="ct-line reveal" style="--d:260"><span class="ct-ghost" aria-hidden="true">人造太阳</span><span class="ct-main">人造太阳</span></span>
        <span class="ct-sub reveal" style="--d:430">BUILD A <i>SUN</i></span>
      </h1>
      <p class="cover-lead reveal" style="--d:560">把 1 亿摄氏度，装进一个甜甜圈。<br/>2025 年 1 月 20 日，合肥。<br/>一团比太阳核心还热 6 倍的等离子体，稳稳燃烧了 <b>1066 秒</b>。</p>
      <div class="cover-actions reveal" style="--d:700">
        <button class="btn btn-primary" type="button" data-goto="1"><span>开始漫游</span><i>→</i></button>
        <button class="btn btn-ghost" type="button" data-goto="5">直接看 1066 秒</button>
      </div>
      <div class="cover-mark reveal" style="--d:860">
        <span>点击任意处继续</span><span class="cover-mark-line"></span><span>12 SLIDES · 约 8 分钟</span>
      </div>
    </div>
    <div class="cover-hud" aria-hidden="true">
      <span class="ch ch-tl"></span><span class="ch ch-tr"></span><span class="ch ch-bl"></span><span class="ch ch-br"></span>
      <div class="cover-coord">31.82°N 117.23°E<br/>EAST · HEFEI</div>
      <div class="cover-energy">E = mc²</div>
    </div>
  </section>`
  };
})();
