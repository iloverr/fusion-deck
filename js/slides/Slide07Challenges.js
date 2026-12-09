/* Slide07Challenges.js - SlideChallenges (第 8 屏 / 难题)
   组件化说明：这一屏的 HTML 模板 + 自己的生命周期日志都收在本组件里，
   公共 props / 生命周期钩子来自 js/slide-mixin.js（SlideMixin）。
   页面数据（标题、系统状态、总览描述）统一放在 js/data/slides.data.js。 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideChallenges = {
    name: "SlideChallenges",
    mixins: [window.SlideMixin],
    template: `<section class="slide" data-title="难题" data-section="难题">
    <div class="wrap">
      <div class="s-head center">
        <div class="kicker reveal">07 / 难题 <span class="kicker-line"></span> THREE HARD DOORS</div>
        <h2 class="s-title reveal" style="--d:100">太阳，<em>没那么好养</em></h2>
        <p class="s-lead reveal" style="--d:200">把火球点着是一回事，让它连续、稳定、便宜地烧上几十年，是另外三回事。</p>
      </div>
      <div class="cards">
        <article class="card reveal" style="--d:320">
          <div class="card-no">01</div>
          <div class="card-icon">
            <svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 30c10-18 20-18 30 0s20 18 30 0 20-18 30 0" opacity=".35"/><path d="M4 30c10 18 20 18 30 0s20-18 30 0 20 18 30 0" opacity=".8"/><circle cx="60" cy="30" r="3"/></svg>
          </div>
          <h3>稳定性</h3>
          <p>等离子体像一锅被磁场拎着的沸汤。它会抖动、会撕裂，也会突然把能量甩到墙上。控制它，需要毫秒级的实时反馈。</p>
          <div class="card-stat">ELM · 撕裂模 · 破裂</div>
        </article>
        <article class="card reveal" style="--d:420">
          <div class="card-no">02</div>
          <div class="card-icon">
            <svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.2"><g opacity=".7"><circle cx="24" cy="20" r="3"/><circle cx="44" cy="20" r="3"/><circle cx="64" cy="20" r="3"/><circle cx="84" cy="20" r="3"/><circle cx="34" cy="38" r="3"/><circle cx="54" cy="38" r="3"/><circle cx="74" cy="38" r="3"/><circle cx="94" cy="38" r="3"/></g><path d="M84 20l14-10" stroke-width="2"/><circle cx="100" cy="8" r="2.4" fill="currentColor"/></svg>
          </div>
          <h3>材料</h3>
          <p>14.1 MeV 的中子没有电荷，磁场拦不住。它穿过第一壁，把原子撞离原位。钨、低活化钢，都要在「中子雨」里活几十年。</p>
          <div class="card-stat">14.1 MeV · 10²⁶ n/m²</div>
        </article>
        <article class="card reveal" style="--d:520">
          <div class="card-no">03</div>
          <div class="card-icon">
            <svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="34" cy="30" r="14"/><circle cx="34" cy="30" r="3" fill="currentColor"/><path d="M48 30h20" stroke-dasharray="3 4"/><path d="M68 22l14-6M68 30h16M68 38l14 6" opacity=".6"/><path d="M96 30a10 10 0 11-10-10" opacity=".8"/></svg>
          </div>
          <h3>氚自持</h3>
          <p>氚的半衰期只有 12.3 年，自然界几乎不存在。必须让中子轰击锂-6，一边烧一边造，把自己喂饱。</p>
          <div class="card-stat">⁶Li + n → ³H + ⁴He</div>
        </article>
      </div>
      <p class="cards-note reveal" style="--d:620">这三道门，决定了聚变是「永远还要 30 年」，还是「下一个十年」。</p>
    </div>
  </section>`
  };
})();
