# FUSION/DECK · 人造太阳

一个单页、零依赖的科幻科普演示：**12 屏**「人造太阳 / 可控核聚变」主题，像 PPT 一样点击翻页。

![封面](docs/img/cover.png)

## 打开方式

直接双击 `index.html` —— file:// 即可运行，无需服务器、无需联网、无第三方库、无构建步骤。
推荐 Chrome / Edge 最新版（封面使用 WebGL，其余为 Canvas 2D）。

## 12 屏内容

1. **序章** — 把 1 亿摄氏度装进一个甜甜圈（2026 前沿科普漫游）
2. **燃料** — 一小勺燃料 ≈ 一万吨煤（能量密度对数刻度）
3. **原理** — 1 亿度只是入场券（D-T 反应、太阳 vs 地球的约束方式）
4. **装置** — 托卡马克：用磁场做一个甜甜圈（可拖拽的线框模型）
5. **另一条路** — 惯性约束：192 束激光把燃料丸点爆（NIF 2.05 → 3.15 MJ）
6. **纪录** — EAST 1066 秒（2025.01.20，1 亿 °C 高约束模）
7. **世界** — 35 个国家的一场接力（ITER / BEST / SPARC / Helion / HL-3）
8. **难题** — 稳定性 / 材料 / 氚自持（三道硬门槛）
9. **点火条件** — 劳森判据 nTτ：拖动滑杆，自己点着一台人造太阳
10. **为什么是现在** — 高温超导、AI 控制、资本入场三个变量同时变好
11. **路线** — 2030 年代，点亮第一盏灯
12. **尾声** — 这一次，太阳会为人类升起第二次

## 操作

| 操作 | 说明 |
| --- | --- |
| 点击任意处 / → / Space / 滚轮 / 左右滑动 | 下一页 |
| ← / PageUp | 上一页 |
| O 或右上网格按钮 | 打开 12 页总览（点击卡片跳转） |
| M 或右上喇叭按钮 | 音效开关（默认关；浏览器要求先交互才能出声） |
| F | 全屏 |
| Esc | 关闭总览 |
| 拖拽第 4 页甜甜圈 | 手动旋转装置视角（松手 2.2 s 后恢复自转） |
| 拖拽第 9 页三个滑杆 | 调 T / n / τ，乘积越过 3.0 ×10²¹ 时仪表点亮并响起点火和弦 |

## 技术亮点

- **纯静态、零依赖**：没有构建、没有 CDN、没有框架，全部原生 HTML/CSS/JS；`file://` 直接打开
- **PPT 式 3D 转场**：`.slide` 在 `perspective:1900px` 容器里做位移 + 缩放 + 模糊 + warp 闪光，切换只改 class
- **封面 WebGL 光线步进**：内联 GLSL，全屏 quad 里 ray-march 一个 `sdTorus`，叠加 fresnel、体积辉光、fbm 星云与 tonemap
- **七个 Canvas 视觉模块**：太阳、托卡马克线框、激波内爆、EAST 示波器、地球、投资曲线、夕阳网格，统一由一个 requestAnimationFrame 循环驱动，切页才激活
- **实时合成音效**：WebAudio 现场合成翻页 whoosh、悬停、数字滚动、开机自检、点火和弦、滑杆 zap，另有一层随页切换的和弦环境音，零音频素材
- **可交互科普**：劳森判据滑杆把「点火门槛」变成可以亲手拧的旋钮；惯性约束页是实时模拟的 192 束激光内爆
- **响应式与降级**：1180 / 820 / 560 断点与 `max-height:760` 适配；`prefers-reduced-motion` 下关闭动画；移动端长页面可纵向滚动
- **可验收**：`tools/` 下用 CDP（Chrome DevTools Protocol）脚本做逐页截图、交互回归、音效电平检测

## 团队分工

| 成员 | 角色 | 负责内容 |
| --- | --- | --- |
| **王泽中** | 组长 / 架构与内容 | 选题与资料考证、12 屏结构与文案、翻页内核（`js/core.js`）、音频引擎集成、最终验收 |
| **李欣睿** | 交互设计 | 事件系统（点击/键盘/滚轮/触摸）、总览网格、全屏、自定义光标、劳森滑杆交互 |
| **王琦鉴** | 视觉与图形 | 封面 WebGL shader、七个 Canvas 模块与动效、3D 转场、响应式视觉规范 |
| **孙嘉乐** | 文案与声音 | 科普文案校对与数据来源核对、`js/audio.js` 声音引擎、音效验收 |
| **杨龙宇** | 工程与测试 | CDP 工具链（截图/交互回归/音效检测）、README 与 CHANGELOG 维护、发布打包 |

## 代码解读文档

| 文档 | 作者 | 内容 |
| --- | --- | --- |
| [docs/01-整体架构与翻页内核.md](docs/01-整体架构与翻页内核.md) | 王泽中 | 启动顺序、Deck API、幻灯片状态机、转场与动画时序 |
| [docs/02-交互与事件系统.md](docs/02-交互与事件系统.md) | 李欣睿 | 翻页排除规则、键鼠/触摸、总览、光标、劳森滑杆 |
| [docs/03-视觉渲染管线.md](docs/03-视觉渲染管线.md) | 王琦鉴 | 单 rAF 循环、WebGL raymarch、Canvas 模块注册表、DPR 适配 |
| [docs/04-声音引擎.md](docs/04-声音引擎.md) | 孙嘉乐 | WebAudio 信号链、环境层/运动层/反馈层、自动播放策略 |
| [docs/05-工程工具链与验收.md](docs/05-工程工具链与验收.md) | 杨龙宇 | CDP 截图与回归脚本、验收清单、headless 启动参数 |

## 文件清单

```
index.html            页面结构 + 12 个 section.slide + 内联 WebGL shader
css/main.css          全部样式：3D 翻页、HUD、总览、12 页布局、响应式
js/core.js            翻页状态机、boot、事件、总览、光标、劳森滑杆、Sound 适配
js/visuals.js         Canvas/WebGL 视觉层（window.FX）
js/audio.js           WebAudio 声音引擎（window.FusionAudio）
docs/                 5 篇代码解读（1–5，按模块）
tools/shot.mjs        headless Chrome 逐页截图（CDP）
tools/act.mjs         交互回归（点击 / 键盘 / 滚轮 / 总览 / data-goto）
tools/law-check.mjs   劳森滑杆断言（默认值、点火阈值、滑杆点击不翻页）
tools/audio-check.mjs 音效电平采样
tools/stop.mjs        关闭调试浏览器
shots/                验收截图（桌面 1600×900、移动 390×844、总览、点火态）
```

## 本地验收

```bash
# 启动 headless Chrome（CDP 9333）
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new \
  --remote-debugging-port=9333 --user-data-dir=./.chrome-profile \
  --autoplay-policy=no-user-gesture-required \
  --hide-scrollbars --window-size=1600,900 --enable-unsafe-swiftshader \
  --allow-file-access-from-files about:blank &

node tools/shot.mjs "D:/code_html/科普网页/index.html" 1600 900 shots
node tools/shot.mjs "D:/code_html/科普网页/index.html" 390 844 shots/mobile
node tools/act.mjs        # 翻页/键盘/滚轮/总览/data-goto 回归
node tools/law-check.mjs  # 劳森滑杆：1.00 → τ=3 点亮 3.00，点滑杆不翻页
node tools/audio-check.mjs
node tools/stop.mjs       # 关闭调试浏览器
```

最近一次验收（v1.0）：12 屏桌面/移动端截图均无 JS 报错、无横向溢出；交互回归全部通过；
劳森滑杆默认 1.00（未点亮），τ=3 时 3.00 且状态切到 `IGNITION · 点火`，点击滑杆不会误翻页。

## 数据来源与口径

EAST 1066 秒、BEST 时间表、ITER 计划、NIF 点火增益、私营聚变投资等数据来自公开报道与机构时间表
（中国科学院合肥物质科学研究院、ITER Organization、LLNL / OSTI、Fusion Industry Association、
Commonwealth Fusion Systems、中核集团、2026 核聚变能科技与产业大会等）。数值为科普口径的近似值，
投资曲线为「累计投资额」示意。
