/* slides.data.js —— 12 屏的公共数据（标题 / 系统状态 / 总览描述）
 *
 * 组件只拿 index 当 props，标题、总览卡片文案、HUD 上的系统状态都统一从这里取，
 * 避免同一个标题在 AppRoot、DeckNav、OverviewPanel 里各写一遍（改一处，处处生效）。
 */
(function () {
  "use strict";

  window.DECK_SLIDES = [
    { key: 0, comp: "SlideCover", cls: "slide slide-cover", title: "序章", section: "序章",
      desc: "把 1 亿度，装进一个甜甜圈。", sys: "SYSTEM READY" },
    { key: 1, comp: "SlideFuel", cls: "slide", title: "燃料", section: "燃料",
      desc: "一小勺燃料，一万吨煤。", sys: "E = mc2 VERIFIED" },
    { key: 2, comp: "SlidePrinciple", cls: "slide", title: "原理", section: "原理",
      desc: "太阳靠引力，我们靠磁场。", sys: "T = 1.0e8 K" },
    { key: 3, comp: "SlideTokamak", cls: "slide", title: "装置", section: "装置",
      desc: "托卡马克：悬在真空里的火。", sys: "B = 3.5 T" },
    { key: 4, comp: "SlideInertial", cls: "slide slide-inertial", title: "另一条路", section: "另一条路",
      desc: "不关进笼子，直接把燃料点爆。", sys: "192 BEAMS · 2.0 MJ" },
    { key: 5, comp: "SlideEast", cls: "slide slide-east", title: "纪录", section: "纪录",
      desc: "EAST：1066 秒，世界纪录。", sys: "SHOT 141277 · 1066s" },
    { key: 6, comp: "SlideWorld", cls: "slide", title: "世界", section: "世界",
      desc: "35 个国家的一场接力。", sys: "35 NATIONS ONLINE" },
    { key: 7, comp: "SlideChallenges", cls: "slide", title: "难题", section: "难题",
      desc: "稳定性、材料、氚自持。", sys: "3 HARD DOORS" },
    { key: 8, comp: "SlideLawson", cls: "slide slide-law", title: "点火条件", section: "点火条件",
      desc: "nTτ：三样凑够就能点火。", sys: "LAWSON · nTτ" },
    { key: 9, comp: "SlideWhy", cls: "slide slide-why", title: "为什么是现在", section: "为什么是现在",
      desc: "超导、AI、资本：为什么是现在。", sys: "WHY NOW" },
    { key: 10, comp: "SlideRoadmap", cls: "slide", title: "路线", section: "路线",
      desc: "2030 年代，点亮第一盏灯。", sys: "ROADMAP 2030" },
    { key: 11, comp: "SlideFinale", cls: "slide slide-end", title: "尾声", section: "尾声",
      desc: "太阳会为人类升起第二次。", sys: "SECOND SUNRISE" }
  ];

  /* 开机自检的 6 行日志（BootScreen 按这个顺序逐行打印） */
  window.BOOT_LINES = [
    "INIT 等离子体诊断阵列",
    "LOAD 磁约束拓扑 / TOKAMAK",
    "CALIB 电子回旋加热 140 GHz",
    "SYNC 真空室 10^-8 Pa",
    "ARM D-T 燃料注入",
    "RUN EAST · SHOT 141277"
  ];
})();
