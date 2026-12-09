# 更新日志

## [2.0] — 2026-12-09

组件化改造版（任务书 2）：从「5 个文件的单页脚本」升级为 **Vue 3 组件化 + 生命周期日志**的工程结构，
视觉与交互保持不变，零构建、`file://` 双击仍可直接运行。

### 组件化（任务书要求 ① ②）
- 引入本地 `vendor/vue.global.prod.js`（Vue 3.5.13），`index.html` 只保留挂载点 `#app`、内联 GLSL 与 script/style 清单
- 12 个 `section.slide` 拆成 `js/slides/Slide00Cover.js … Slide11Finale.js`，每屏一个组件、统一使用 `SlideMixin`
- 新增 7 个结构/面板组件：`AppRoot`、`SlideStage`、`HudBar`、`DeckNav`、`OverviewPanel`、`LogPanel`、`CursorFX`
- 新增 `js/data/slides.data.js`（12 屏元信息 + 开机日志文案）、`js/slide-mixin.js`、`js/fx-effects.js`、`js/main.js`（只做创建/注册/挂载）
- 通信规范：props 向下（`index/active/open/logs/favorites`），$emit 向上（`goto/next/toggle-fav/close/clear/export` 等）；`DeckStore` 管中央状态，`goTo` 是唯一翻页入口
- 保留 `window.FX`（Canvas/WebGL）与 `window.FusionAudio`（WebAudio）两个命令式模块，由 `AppRoot.mounted` 接管初始化；`window.Deck` 兼容层保持不变，验收脚本无需改写

### 生命周期日志（任务书要求 ③）
- 新增 `js/logger.js`（`window.LifecycleLog`）：create / open / update / destroy 四类事件，字段含时间戳、类型、组件、说明；最多 400 条，写入即持久化到 `localStorage`（`fusion-deck.lifecycle.v1`）
- 覆盖点：`SlideMixin` 的 mounted/beforeUnmount（12 屏 open/destroy）、`AppRoot` 的 created/mounted/beforeUnmount、`BootScreen`/`CursorFX` 的清理、`DeckStore.goTo`、`OverviewPanel` 的搜索/筛选/收藏、`LogPanel`、`Slide08Lawson` 的滑杆 watch
- 新增日志面板（`L` 键或右上按钮）：按类型过滤、`v-for` 渲染、`v-if` 空状态、清空、导出 Markdown
- 新总览：`v-model` 搜索 + radio「全部 / 已收藏」+ 收藏星标 + `v-if` 空状态

### 样式与结构（任务书要求 ②）
- `css/main.css`（923 行）按职责拆成 `css/base.css`、`css/components/*`（8 个）、`css/slides/*`（12 个）、`css/responsive.css`，顺序与拆分前等价
- 新增 `css/components/panels.css`（总览工具条与日志面板）

### 工具与文档
- 新增 `tools/log-export.mjs`：CDP 驱动一次真实交互后导出 `lifecycle-log.md` 与 `screenshot.png`
- 新增 `ai-log.md`、`debug-log.md`、`git-log.txt`；README 重写（设计理念、组件结构、数据流、生命周期日志设计、技术元素表、分工、提交材料索引）
- `docs/` 五篇代码解读各补一节「2.0 组件化迁移对照」，更新其中过时的行数与文件路径

### 修复
- `.boot.done` 补 `pointer-events:none`：修复开机淡出的 0.9 s 内全屏遮罩吞掉第一次点击的回归（详见 `debug-log.md` 案例 1）
- `window.Deck.sound` 改为惰性 getter：修复 `store.js` 先于 `audio.js` 加载导致音效验收脚本拿到 `null`、12 页电平全 0 的问题（案例 2）

### 验收
- 1600×900 / 390×844 各 12 屏：`errors=[]`、无横向溢出
- act：点击 0→1、→ 2、滚轮 3、总览开合、data-goto→5
- law-check：默认 1.00 / BELOW THRESHOLD；τ=3 → 3.00 / IGNITION，点滑杆不翻页
- audio-check：12 页峰值 0.074–0.138，zap 0.114
- log-export：34 条日志（create 8 / open 19 / update 6 / destroy 1），`storedBytes≈3.4 KB`（含一次完整开机 + 翻页/总览/收藏交互）


## [1.0] — 2026-12-02

内容扩充版：9 屏 → **12 屏**，新增两个可交互科普页和一张技术趋势图，补齐文档与验收工具。

### 新增页面
- **04 另一条路 · 惯性约束**：把「慢炖（磁约束）」与「快炒（惯性约束）」并置；新增实时 Canvas 内爆模拟（靶室、激光端口、8 束渐变激光 + 流动脉冲、2.05 → 3.15 MJ 数据卡、3.2 s 内爆/激波循环）
- **08 点火条件 · 劳森判据**：把 nTτ 门槛做成可玩仪表 —— 三个滑杆（T 2–30 keV、n 0.2–10 ×10²⁰ m⁻³、τ 0.1–10 s）+ 环形进度 + 阈值条；乘积 ≥ 3.0 ×10²¹ 时点亮 `IGNITION · 点火` 并触发点火和弦
- **09 为什么是现在**：高温超导（B⁴）、AI 控制（DeepMind × EPFL）、资本入场三张卡 + 累计私营投资曲线（2015→2026，进度动画 + 里程碑标注）

### 新增视觉与音效
- `js/visuals.js` 新增 `makeLaser()`、`makeTrend()`，注册表扩到 9 个模块（封面 WebGL + 7 个 Canvas + 星野）
- 声音引擎、`setSlide` 的页面专属处理随 12 屏扩展；劳森滑杆接 `zap`，跨过门槛触发 `ignite`

### 交互与元信息
- 12 屏导航：`DESC`/`SYS` 各 12 条、进度条/分页/点导航/总览/标题同步；封面「12 SLIDES · 约 8 分钟」
- 点击排除新增 `[data-no-advance]` 区域（滑杆、装置画布、图表）；滚轮在交互区内不翻页；滑杆聚焦时方向键不翻页
- 「直接看 1066 秒」`data-goto` 随页码顺延为 5；boot 版本号 v1.0

### 工具与文档
- 新增 `tools/law-check.mjs`：断言默认 1.00 / τ=3 → 3.00 点亮 / 点击滑杆不误翻页
- `tools/act.mjs` 期望页码同步（data-goto → 5）
- 新建 `docs/` 五篇代码解读（架构、交互、视觉、声音、工具链），README 重写为五人分工

### 验收
- 1600×900 与 390×844 全部 12 屏截图：无 JS 报错、无横向溢出；WebGL 正常
- 交互回归：点击 / → / 滚轮 / 总览开关 / data-goto 均通过
- 劳森滑杆：默认 1.00（BELOW THRESHOLD）→ τ=3 得 3.00（IGNITION · 点火，环 100%）

## [0.5] — 2026-12-02

声音重制：把 v0.1 里一段简单的 drone 换成一整套实时合成的**声音引擎**，并把整体音量调大。

### 新增
- `js/audio.js`（`window.FusionAudio`，约 400 行）：WebAudio 实时合成，零音频素材
- 信号链 `source → master(0.92) → DynamicsCompressor(-18dB, 5.5:1) → destination`，并接入程序生成的 2.8 s 指数衰减卷积混响
- **环境层**：12 组和弦随页面切换平滑滑音；每页有专属「音符指纹」旋律
- **运动层**：翻页 whoosh（噪声扫频 + 次低频冲击，前进/后退方向相反）
- **反馈层**：悬停音、点击音、数字滚动 tick、开机自检逐行哔声、开机完成和弦、点火和弦、滑杆 zap
- 右上角音效提示（9 秒后自动隐藏）；`localStorage` 记忆声音开关；切到后台自动静音；首次手势自动恢复上次状态
- `tools/audio-check.mjs`：headless Chrome 接 CDP，采样输出电平逐页验证

### 调整
- 整体音量上调：master 0.5 → 0.92，whoosh 峰值 0.09 → 0.26，新增 0.34 的次低频冲击
- 翻页音效按方向区分：前进上扬、后退下坠

### 验收
- audio-check：AudioContext `running`；9 页输出 peak 0.08–0.13；zap 0.096；关闭后衰减到 0.005；无报错
- 1600×900 逐页截图：无溢出、无 JS 报错；交互回归（点击/→/滚轮/总览/data-goto）全部通过

## [0.1] — 2026-12-02

首个版本：**FUSION/DECK · 人造太阳** — 9 屏科幻科普演示。

### 新增
- 9 屏 PPT 式科普：序章 / 燃料 / 原理 / 装置 / 纪录 / 世界 / 难题 / 路线 / 尾声
- 点击任意处、方向键、滚轮、触摸滑动翻页；3D 透视 + 模糊 + warp 闪光转场
- 封面 WebGL 光线步进甜甜圈（内联 GLSL：体积辉光、fresnel、星云）
- canvas 视觉层：星野/流星视差、太阳、可拖拽托卡马克线框、EAST 示波器、地球、夕阳网格
- 开机 boot 序列、HUD、进度条、点导航、O 键总览、M 键环境音、F 全屏、自绘光标
- 移动端 390×844 适配

### 验收
- 1600×900 与 390×844 逐页截图：无横向溢出、无 JS 报错、WebGL 正常
- 交互回归：点击 / → / 滚轮 / 总览开关 / data-goto 按钮均通过

### 工程
- 零依赖、纯静态，file:// 直接打开
- `tools/shot.mjs` 逐页截图；`tools/act.mjs` 交互回归；`tools/stop.mjs` 关闭调试浏览器
