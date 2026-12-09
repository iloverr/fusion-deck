/* Slide03Tokamak.js - SlideTokamak (第 4 屏 / 装置)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideTokamak = {
    name: "SlideTokamak",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="装置" data-section="装置">
    <div class="wrap split split-wide">
      <div class="col-text">
        <div class="kicker reveal">03 / 装置 <span class="kicker-line"></span> TOKAMAK</div>
        <h2 class="s-title reveal" style="--d:100">用磁场，<em>做一个甜甜圈</em></h2>
        <p class="s-lead reveal" style="--d:200">1 亿度的等离子体不能碰任何东西。托卡马克用两组磁场——环向场与极向场——拧成一根螺旋的磁力线，把带电的火球悬在真空中央。它离墙只有几十厘米，却永远不会「碰壁」。</p>
        <div class="chips reveal" style="--d:320">
          <span class="chip">环向场线圈</span>
          <span class="chip">极向场</span>
          <span class="chip">真空室</span>
          <span class="chip">偏滤器</span>
        </div>
        <p class="side-note reveal" style="--d:430">Tokamak 来自俄语，意思是「环形磁笼」。这里的磁场约 3.5 特斯拉，是地球磁场的 7 万倍。</p>
      </div>
      <div class="torus-stage reveal" style="--d:300" data-no-advance>
        <canvas id="torus-canvas" class="torus-canvas" aria-hidden="true"></canvas>
        <span class="tag tag-a">螺旋磁力线</span>
        <span class="tag tag-b">真空室</span>
        <span class="tag tag-c">环向场线圈</span>
        <span class="drag-hint">拖动旋转 ↻</span>
      </div>
    </div>
  </section>`
  };
})();
