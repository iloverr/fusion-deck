/* Slide01Fuel.js - SlideFuel (第 2 屏 / 燃料)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideFuel = {
    name: "SlideFuel",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="燃料" data-section="燃料">
    <div class="wrap">
      <div class="s-head">
        <div class="kicker reveal">01 / 燃料 <span class="kicker-line"></span> ENERGY DENSITY</div>
        <h2 class="s-title reveal" style="--d:100">一小勺燃料，<em>一万吨煤</em></h2>
        <p class="s-lead reveal" style="--d:200">聚变把两个轻原子核挤成一个更重的核，损失的那一点点质量，会按 <b>E=mc²</b> 变成能量。太阳烧的，就是这个。同样 1 公斤，聚变燃料的能量是标准煤的一万多倍。</p>
      </div>
      <div class="energy-grid">
        <div class="bars reveal" style="--d:320" id="bars">
          <div class="bar bar-coal">
            <div class="bar-value"><b data-num="8.1" data-dec="1">0</b><span>度电</span></div>
            <div class="bar-track"><i data-h="5"></i></div>
            <div class="bar-name">标准煤<small>1 kg · 29 MJ</small></div>
          </div>
          <div class="bar bar-oil">
            <div class="bar-value"><b data-num="12.8" data-dec="1">0</b><span>度电</span></div>
            <div class="bar-track"><i data-h="7.5"></i></div>
            <div class="bar-name">汽油<small>1 kg · 46 MJ</small></div>
          </div>
          <div class="bar bar-uranium">
            <div class="bar-value"><b data-num="2280" data-dec="0">0</b><span>万度电</span></div>
            <div class="bar-track"><i data-h="82"></i></div>
            <div class="bar-name">铀-235 裂变<small>1 kg · 82 TJ</small></div>
          </div>
          <div class="bar bar-fusion">
            <div class="bar-value"><b data-num="9390" data-dec="0">0</b><span>万度电</span></div>
            <div class="bar-track"><i data-h="100"></i></div>
            <div class="bar-name">氘氚聚变<small>1 kg · 338 TJ</small></div>
          </div>
          <div class="bars-axis">对数刻度 LOG₁₀</div>
        </div>
        <aside class="energy-side">
          <div class="stat-card reveal" style="--d:440">
            <div class="stat-tag">海水里的答案</div>
            <div class="stat-big">1 <small>升</small></div>
            <p>海水中的氘，聚变释放的能量约等于 <b>300 升汽油</b>。地球上的海水，够人类用上数十亿年。</p>
          </div>
          <div class="stat-card reveal" style="--d:520">
            <div class="stat-tag">一次反应</div>
            <div class="stat-big">17.6 <small>MeV</small></div>
            <p>氘 + 氚 → 氦 + 中子。中子带走了 80% 的能量，它没有电荷，磁场也拦不住。</p>
          </div>
          <p class="footnote reveal" style="--d:600">数据按 D-T 反应 17.6 MeV/次、标准煤 29 MJ/kg 估算，取近似值。</p>
        </aside>
      </div>
    </div>
  </section>`
  };
})();
