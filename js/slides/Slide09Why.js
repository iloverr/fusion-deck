/* Slide09Why.js - SlideWhy (第 10 屏 / 为什么是现在)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideWhy = {
    name: "SlideWhy",
    mixins: [window.SlideMixin],
    template: `<section class="slide slide-why" data-title="为什么是现在" data-section="为什么是现在">
    <div class="wrap split">
      <div class="col-text">
        <div class="kicker reveal">09 / 为什么是现在 <span class="kicker-line"></span> WHY NOW</div>
        <h2 class="s-title reveal" style="--d:100">三个变量，<em>同时变好了</em></h2>
        <p class="s-lead reveal" style="--d:200">聚变研究了七十年，为什么最近十年突然「有钱、有进度、有公司」？物理并没有突然改变，是三件工程之外的事同时拐了弯。</p>
        <div class="why-list reveal" style="--d:320">
          <div class="why-row">
            <b>01</b>
            <div>
              <h3>高温超导</h3>
              <p>REBCO 带材让 20 特斯拉级磁体变成可量产的商品。聚变功率密度随磁场四次方增长——磁场翻倍，同样体积的功率理论上提升 16 倍，装置就能做得更小、更快。</p>
            </div>
          </div>
          <div class="why-row">
            <b>02</b>
            <div>
              <h3>AI 控制</h3>
              <p>强化学习可以在毫秒级预测等离子体的撕裂与破裂并提前躲开（2022，DeepMind × EPFL，Nature）。「控制」从老师傅的手艺，变成了可复制的算法。</p>
            </div>
          </div>
          <div class="why-row">
            <b>03</b>
            <div>
              <h3>资本入场</h3>
              <p>仅过去一年，私营聚变公司又融到 25 亿美元。当投资人开始按「十年内并网」定价，工程节奏就被彻底改写了。</p>
            </div>
          </div>
        </div>
      </div>
      <div class="trend-stage reveal" style="--d:280">
        <div class="trend-head"><span>PRIVATE FUSION INVESTMENT</span><i class="live"></i></div>
        <canvas id="trend-canvas" class="trend-canvas" aria-hidden="true"></canvas>
        <div class="trend-meta"><span>累计投资额 · 十亿美元</span><span>数据：FIA 年度报告整理（示意）</span></div>
      </div>
    </div>
  </section>`
  };
})();
