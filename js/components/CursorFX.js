/* CursorFX.js —— 自绘光标：一个实心点 + 一个延迟跟随的圆环
 * 只在精指针设备上启用（触屏不加 has-cursor，也不显示圆环）；
 * mounted 里启动 requestAnimationFrame 循环，beforeUnmount 里取消循环并拆掉监听，避免泄漏。
 */
(function () {
  "use strict";
  var C = (window.Components = window.Components || {});

  C.CursorFX = {
    name: "CursorFX",
    template: `
      <div>
        <div class="cursor" id="cursor" aria-hidden="true"></div>
        <div class="cursor-ring" id="cursor-ring" aria-hidden="true"></div>
      </div>
    `,
    created: function () {
      window.LifecycleLog.write("create", "CursorFX", "自绘光标组件创建（created）");
    },
    mounted: function () {
      var self = this;
      this.dot = document.getElementById("cursor");
      this.ring = document.getElementById("cursor-ring");
      if (!this.dot || !this.ring) { return; }
      var fine = !window.matchMedia || !window.matchMedia("(pointer: coarse)").matches;
      if (!fine) { return; }

      this.tx = window.innerWidth / 2;
      this.ty = window.innerHeight / 2;
      this.rx = this.tx;
      this.ry = this.ty;
      this.shown = false;
      document.body.classList.add("has-cursor");

      this.onMove = function (e) {
        self.tx = e.clientX;
        self.ty = e.clientY;
        self.shown = true;
        self.drawDot();
      };
      this.onOver = function (e) {
        var t = e.target;
        if (!t || !t.closest) { return; }
        var hit = t.closest("a,button,.btn,.hbtn,.ov-card,.card,.dotnav button,.ov-search,.law-ctl,input[type=range],[data-goto],.ov-star");
        self.ring.classList.toggle("is-hover", !!hit);
      };
      this.onLeave = function (e) {
        if (e.relatedTarget === null) {
          self.dot.style.opacity = "0";
          self.ring.style.opacity = "0";
          self.shown = false;
        }
      };

      document.addEventListener("pointermove", this.onMove, { passive: true });
      document.addEventListener("pointerover", this.onOver, { passive: true });
      document.addEventListener("pointerout", this.onLeave, { passive: true });

      this.loop = function () {
        self.raf = requestAnimationFrame(self.loop);
        if (!self.shown) { return; }
        self.rx += (self.tx - self.rx) * 0.16;
        self.ry += (self.ty - self.ry) * 0.16;
        self.ring.style.left = self.rx.toFixed(1) + "px";
        self.ring.style.top = self.ry.toFixed(1) + "px";
        self.ring.style.opacity = "1";
      };
      this.loop();

      window.LifecycleLog.write("open", "CursorFX", "自绘光标启动（mounted）：pointermove + rAF 跟随环");
    },
    methods: {
      drawDot: function () {
        this.dot.style.left = this.tx + "px";
        this.dot.style.top = this.ty + "px";
        this.dot.style.opacity = "1";
      }
    },
    beforeUnmount: function () {
      cancelAnimationFrame(this.raf);
      document.removeEventListener("pointermove", this.onMove);
      document.removeEventListener("pointerover", this.onOver);
      document.removeEventListener("pointerout", this.onLeave);
      document.body.classList.remove("has-cursor");
      window.LifecycleLog.write("destroy", "CursorFX", "光标组件卸载（beforeUnmount）：rAF 与 3 个监听器全部清理");
    }
  };
})();
