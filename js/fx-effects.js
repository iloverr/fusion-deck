/* fx-effects.js —— 进入某一屏时的序列动画（数字滚动 / 能量柱 / 温度条）
 *
 * 这些效果要操作真实 DOM，所以 store.goTo() 会等 Vue 渲染完成（Vue.nextTick）后再调用 run(index)，
 * 保证拿到的 .is-active 屏已经在文档里、数据也已经是新值。
 */
(function () {
  "use strict";

  function countUp(node, target, dec, dur) {
    var t0 = performance.now();
    var tickAt = -1;
    function frame(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var v = target * e;
      node.textContent = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
      var A = window.FusionAudio;
      if (A && A.isOn() && p < 1) {
        var step = Math.floor(p * 18);
        if (step !== tickAt) { tickAt = step; A.tick(); }
      }
      if (p < 1) { requestAnimationFrame(frame); }
    }
    requestAnimationFrame(frame);
  }

  function run(i) {
    var deck = document.getElementById("deck");
    if (!deck) { return; }
    var slide = deck.children[i];
    if (!slide) { return; }

    /* 1) 所有 [data-num] 从 0 滚到目标值 */
    var nums = slide.querySelectorAll("[data-num]");
    for (var k = 0; k < nums.length; k++) {
      var node = nums[k];
      var target = parseFloat(node.getAttribute("data-num")) || 0;
      var dec = parseInt(node.getAttribute("data-dec") || "0", 10);
      node.textContent = dec > 0 ? (0).toFixed(dec) : "0";
      countUp(node, target, dec, 1100 + k * 120);
    }

    /* 2) EAST 的 1066 大数字单独一条曲线（更慢、更有仪式感） */
    var east = slide.querySelector("#east-num");
    if (east) { east.textContent = "0"; countUp(east, 1066, 0, 1600); }

    /* 3) 能量柱：先归零，再让 CSS transition 把高度推上去 */
    var fills = slide.querySelectorAll(".bar-track i");
    for (var j = 0; j < fills.length; j++) { fills[j].style.setProperty("--h", "0%"); }
    if (fills.length) {
      setTimeout(function () {
        for (var m = 0; m < fills.length; m++) {
          fills[m].style.setProperty("--h", (fills[m].getAttribute("data-h") || "0") + "%");
        }
      }, 160);
    }

    /* 4) 原理页的温度刻度条 */
    if (i === 2) {
      var tsFill = slide.querySelector(".ts-fill");
      if (tsFill) {
        tsFill.style.width = "0%";
        setTimeout(function () { tsFill.style.width = "50%"; }, 260);
      }
    }
  }

  /* 难题页三张卡片的 3D 倾斜（--rx/--ry/--mx/--my 由 CSS 消费） */
  function tilt() {
    var cards = document.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        if (card.__tilt) { return; }
        card.__tilt = true;
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / Math.max(1, r.width);
          var py = (e.clientY - r.top) / Math.max(1, r.height);
          card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
          card.style.setProperty("--rx", ((0.5 - py) * 6).toFixed(2) + "deg");
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          card.style.setProperty("--ty", "-4px");
        });
        card.addEventListener("pointerleave", function () {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
          card.style.setProperty("--ty", "0px");
        });
      })(cards[i]);
    }
  }

  window.DeckEffects = { run: run, tilt: tilt };
})();
