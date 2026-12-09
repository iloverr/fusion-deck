/* Slide04Inertial.js - SlideInertial (第 5 屏 / 另一条路)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideInertial = {
    name: "SlideInertial",
    mixins: [window.SlideMixin],
    template: `<section class="slide slide-inertial" data-title="另一条路" data-section="另一条路">
    <div class="wrap split split-wide">
      <div class="col-text">
        <div class="kicker reveal">04 / 另一条路 <span class="kicker-line"></span> INERTIAL CONFINEMENT</div>
        <h2 class="s-title reveal" style="--d:100">不关进笼子，<em>直接把燃料点爆</em></h2>
        <p class="s-lead reveal" style="--d:200">托卡马克是「慢炖」：把稀薄的等离子体长时间悬在磁场里。惯性约束是「快炒」：用世界最强的激光，从四面八方同时轰击一颗毫米级的燃料丸。表面瞬间汽化、向外喷溅，反作用力把剩下的燃料向内挤成一颗微型恒星。</p>
        <div class="chips reveal" style="--d:320">
          <span class="chip">192 束激光</span>
          <span class="chip">黑腔 hohlraum</span>
          <span class="chip">毫米级靶丸</span>
          <span class="chip">内爆 implosion</span>
        </div>
        <div class="inertial-stats reveal" style="--d:440">
          <div class="istat">
            <small>2022.12.05 · 人类第一次「点火」</small>
            <b>2.05 → 3.15 MJ</b>
            <span>激光输入 → 聚变输出，目标增益 Q ≈ 1.5</span>
          </div>
          <div class="istat istat-hot">
            <small>2025.10 · 最近一次复现</small>
            <b>&gt; 2 ×</b>
            <span>连续突破两倍增益，点火已被复现 10 次</span>
          </div>
        </div>
        <p class="side-note reveal" style="--d:560">两条路不分输赢：一条奔着电站，一条先把「点火物理」验证到极致。NIF 的激光器本是为核武器研究建的，它的能量账本从来不是按发电算的。</p>
      </div>
      <div class="laser-stage reveal" style="--d:300" data-no-advance>
        <canvas id="laser-canvas" class="laser-canvas" aria-hidden="true"></canvas>
        <span class="tag tag-a">192 束激光</span>
        <span class="tag tag-b">靶丸</span>
        <span class="tag tag-c">向内爆缩</span>
        <span class="drag-hint">实时内爆模拟</span>
      </div>
    </div>
  </section>`
  };
})();
