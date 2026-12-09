/* Slide02Principle.js - SlidePrinciple (第 3 屏 / 原理)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlidePrinciple = {
    name: "SlidePrinciple",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="原理" data-section="原理">
    <div class="wrap split">
      <div class="col-text">
        <div class="kicker reveal">02 / 原理 <span class="kicker-line"></span> WHY 100 MILLION</div>
        <h2 class="s-title reveal" style="--d:100">1 亿度，<em>只是入场券</em></h2>
        <p class="s-lead reveal" style="--d:200">两个原子核都带正电，天生互相排斥。要把它们挤到能「握手」的距离，只能靠极端的高温。太阳核心只有 1500 万度，靠的是 2000 亿亿亿吨的自身引力；地球上没有这层引力，只能把温度再拉高 6 倍。</p>
        <div class="reaction reveal" style="--d:340">
          <div class="r-item"><b>²H</b><span>氘</span></div>
          <div class="r-plus">+</div>
          <div class="r-item"><b>³H</b><span>氚</span></div>
          <div class="r-arrow">⟶</div>
          <div class="r-item r-he"><b>⁴He</b><span>氦 · 3.5 MeV</span></div>
          <div class="r-item r-n"><b>n</b><span>中子 · 14.1 MeV</span></div>
          <div class="r-energy">17.6 MeV</div>
        </div>
        <div class="compare reveal" style="--d:470">
          <div class="cmp"><b>太阳</b><span>引力约束</span><em>1500 万 °C</em></div>
          <div class="cmp"><b>地球</b><span>磁约束</span><em>1 亿 °C</em></div>
        </div>
        <p class="footnote reveal" style="--d:560">我们不复制太阳的质子-质子链，而是走反应截面最大的氘-氚路线：温度更低、更容易点火。</p>
      </div>
      <div class="col-visual sun-stage">
        <div class="sun-rings" aria-hidden="true"><i></i><i></i><i></i></div>
        <canvas id="sun-canvas" class="sun-canvas" aria-hidden="true"></canvas>
        <div class="sun-tag sun-tag-a">SOLAR CORE<small>1500 °C ×10⁴</small></div>
        <div class="sun-tag sun-tag-b">IGNITION<small>10⁸ °C</small></div>
        <div class="temp-scale reveal" style="--d:600">
          <div class="ts-track"><i class="ts-fill"></i><i class="ts-mark ts-sun"></i><i class="ts-mark ts-earth"></i></div>
          <div class="ts-labels"><span>0</span><span>1500 万<small>太阳核心</small></span><span>1 亿<small>D-T 点火</small></span><span>2 亿 °C</span></div>
        </div>
      </div>
    </div>
  </section>`
  };
})();
