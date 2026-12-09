/* Slide08Lawson.js —— 点火条件（第 9 屏）：劳森判据互动仪表
 *
 * 这是 12 屏里唯一有「本地状态」的屏幕组件：三个滑杆用 v-model 双向绑定，
 * nTτ 乘积用 computed 推导，越过 3.0 时 status 切 .is-lit 并触发点火和弦。
 * 滑杆变化会写 update 日志（250ms 合并），正是任务书里「数据更新」这一类生命周期事件。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.SlideLawson = {
    name: "SlideLawson",
    mixins: [window.SlideMixin],
    data: function () {
      return { T: 10, N: 1, Tau: 1 };
    },
    computed: {
      /* 数量级近似：T(keV) × n(10²⁰ m⁻³) × τ(s) / 10 = nTτ(10²¹ keV·s/m³) */
      prod: function () { return (this.T * this.N * this.Tau) / 10; },
      val: function () { return this.prod.toFixed(2); },
      pct: function () { return Math.min(100, (this.prod / 3) * 100).toFixed(1); },
      lit: function () { return this.prod >= 3; },
      status: function () { return this.lit ? "IGNITION · 点火" : "BELOW THRESHOLD"; },
      tOut: function () { return this.T.toFixed(1) + " keV"; },
      nOut: function () { return this.N.toFixed(1) + " ×10²⁰ m⁻³"; },
      dOut: function () { return this.Tau.toFixed(1) + " s"; }
    },
    watch: {
      /* 数据更新：滑杆一动写一条 update（合并 250ms），面板里能看到实时仪表读数 */
      prod: function (v) {
        var now = Date.now();
        if (!this.logAt || now - this.logAt > 250) {
          this.logAt = now;
          window.LifecycleLog.write("update", "SlideLawson",
            "滑杆更新：T=" + this.T + " keV / n=" + this.N + " / τ=" + this.Tau + " s → nTτ=" + v.toFixed(2));
        }
        var A = window.FusionAudio;
        if (A && A.isOn() && now - (this.zapAt || 0) > 70) {
          this.zapAt = now;
          A.zap(220 + Math.min(100, (v / 3) * 100) * 6);
        }
      },
      /* 越过门槛：切 .is-lit、响点火和弦、记一条 open 级别的里程碑日志 */
      lit: function (v) {
        if (!v) { return; }
        window.LifecycleLog.write("update", "SlideLawson",
          "nTτ = " + this.val + " ≥ 3.0 —— 越过劳森判据，仪表点亮");
        var A = window.FusionAudio;
        if (A) { A.ignite(); }
      }
    },
    template: `
      <section class="slide slide-law" data-title="点火条件" data-section="点火条件">
        <div class="wrap">
          <div class="s-head center">
            <div class="kicker reveal">08 / 点火条件 <span class="kicker-line"></span> LAWSON CRITERION</div>
            <h2 class="s-title reveal" style="--d:100">三样凑够，<em>就能点火</em></h2>
            <p class="s-lead reveal" style="--d:200">温度 T、密度 n、约束时间 τ，三者相乘要越过一道门槛——劳森判据。太阳靠 2000 亿亿亿吨的引力把三样都拉到极致；托卡马克只能靠磁场和耐心。拖动下面的滑杆，自己把一台「人造太阳」点着。</p>
          </div>
          <div class="law-grid">
            <div class="law-panel reveal" style="--d:320" data-no-advance>
              <div class="law-ring" id="law-ring" :style="{ '--p': pct }">
                <div class="law-ring-in">
                  <small>n · T · τ</small>
                  <b id="law-val">{{ val }}</b>
                  <span>×10²¹ keV·s/m³</span>
                </div>
              </div>
              <div class="law-status" id="law-status" :class="{ 'is-lit': lit }">{{ status }}</div>
              <div class="law-bar" :style="{ '--p': pct }"><i id="law-bar-fill"></i><em></em></div>
              <div class="law-threshold">门槛 3.0 ×10²¹</div>
            </div>
            <div class="law-controls reveal" style="--d:440" data-no-advance>
              <label class="law-ctl">
                <span class="law-head"><b>温度 T</b><em id="law-t-out">{{ tOut }}</em></span>
                <input id="law-t" type="range" min="2" max="30" step="0.5" v-model.number="T" aria-label="温度"/>
                <span class="law-scale"><i>2</i><i>30 keV</i></span>
              </label>
              <label class="law-ctl">
                <span class="law-head"><b>密度 n</b><em id="law-n-out">{{ nOut }}</em></span>
                <input id="law-n" type="range" min="0.2" max="10" step="0.1" v-model.number="N" aria-label="密度"/>
                <span class="law-scale"><i>0.2</i><i>10 ×10²⁰ m⁻³</i></span>
              </label>
              <label class="law-ctl">
                <span class="law-head"><b>约束时间 τ</b><em id="law-d-out">{{ dOut }}</em></span>
                <input id="law-d" type="range" min="0.1" max="10" step="0.1" v-model.number="Tau" aria-label="约束时间"/>
                <span class="law-scale"><i>0.1</i><i>10 s</i></span>
              </label>
              <p class="law-formula">n · T · τ ≥ <b>3 × 10²¹</b> keV·s/m³ <span>（D-T 点火门槛，数量级近似）</span></p>
              <p class="law-hint">把 τ 拉到 3 秒，或把密度提到 3 倍，仪表就会亮。</p>
            </div>
          </div>
        </div>
      </section>
    `
  };
})();
