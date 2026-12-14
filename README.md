# FUSION/DECK · 人造太阳

一个单页、零构建的科幻科普演示：**12 屏**「人造太阳 / 可控核聚变」主题，像 PPT 一样点击翻页。

2.0 版本按《任务书 2》做了 **Vue 3 组件化拆分** 与 **生命周期日志** 改造：用 Vue 3 全局构建版在 `file://` 下运行，页面骨架与 12 个屏全部由组件渲染，状态集中在 `DeckStore`，每一次 create / open / update / destroy 都写入 localStorage 并可在页面日志面板里查看、导出为 Markdown。

![封面](docs/img/cover.png)

## 打开方式

1. 直接双击 `index.html` —— file:// 即可运行，无需 npm、无构建步骤、无 CDN、无需联网（Vue 3.5.13 已放在 `vendor/`）。
2. 如果希望用 VS Code 的 **Live Server**（任务书推荐）：右键 `index.html` → *Open with Live Server*，访问 `http://127.0.0.1:5500/index.html`。两种方式行为一致，file:// 下同样能加载 Vue 全局构建版、Canvas 与 WebAudio。
3. 推荐 Chrome / Edge 最新版（封面使用 WebGL，其余为 Canvas 2D）。

> 为什么不是 SFC + Vite：任务书要求「直接打开或 Live Server 即可运行」，而 SFC 需要构建。因此组件用 `template: \`...\`` 字符串写成**普通对象组件**，统一挂到 `window.Components`，由 `main.js` 全局注册；Vue 运行时来自本地 `vendor/vue.global.prod.js`。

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
| O 或右上网格按钮 | 打开 12 页总览（搜索标题 / 按收藏筛选 / 点击卡片跳转） |
| L 或右上日志按钮 | 打开生命周期日志面板（按键、按时间、导出 .md） |
| M 或右上喇叭按钮 | 音效开关（默认关；浏览器要求先交互才能出声） |
| F | 全屏 |
| Esc | 关闭总览 / 日志面板 |
| 拖拽第 4 页甜甜圈 | 手动旋转装置视角（松手 2.2 s 后恢复自转） |
| 拖拽第 9 页三个滑杆 | 调 T / n / τ，乘积越过 3.0 ×10²¹ 时仪表点亮并响起点火和弦 |

## 设计理念

- **一个屏就是一个组件**：12 个 `.slide` 从 582 行 HTML 里搬进 12 个 `js/slides/SlideXX.js`，每屏的模板、文案、专属逻辑放在一起；组件只关心「我是第几屏、我是不是当前屏」。
- **状态集中、视图被动**：当前页、总览开合、日志面板开合、收藏列表全部在 `DeckStore`（`Vue.reactive`）里；翻页动作只有一个入口 `goTo(i, why)`，任何翻页（点击、键盘、总览、data-goto）都调用它，日志、音效、title、FX 只在 `goTo` 里各写一次。
- **通信方向单一**：父组件用 **props 向下**传 `index / active / open / logs / favorites`，子组件用 **$emit 向上**发 `goto / next / toggle-fav / close / clear / export`；跨屏共享的数据（12 屏元信息、开机日志文案）抽到 `js/data/slides.data.js`。
- **生命周期可观察**：每个屏组件通过 `SlideMixin` 统一在 `mounted` 写 open、`beforeUnmount` 写 destroy；根组件、开机屏、面板、光标也各自记录，使「页面内部发生了什么」第一次可以被普通用户看到，也方便验收脚本断言。
- **不动原生渲染层**：Canvas / WebGL 视觉层仍是 `js/visuals.js` 的 `window.FX`，声音层仍是 `js/audio.js` 的 `window.FusionAudio`——它们是命令式、有独立 rAF/音频图的模块，套进响应式系统反而会让帧率与生命周期变复杂，因此由根组件 `AppRoot` 在 mounted 里统一 `FX.init()`，切页时由 store 调 `FX.setSlide(i)`。
- **保持零构建**：Vue 用全局构建版 + 传统 `<script>` 顺序加载，组件文件写成普通对象，`index.html` 里能看到完整的 29 个 script 与 22 个 CSS，双击即跑。

## 组件拆分结构

```
index.html                 应用外壳：挂载点 #app + 内联 GLSL shader + 29 个 script + 22 个样式
vendor/vue.global.prod.js  Vue 3.5.13 全局构建版（本地，无 CDN）
js/main.js                 创建应用、注册全部组件、mount、暴露 window.Deck（36 行，只有引导职责）
js/components/
  AppRoot.js               根组件：页面骨架 + 全局事件绑定 + 声音/全屏/面板开合（262 行）
  BootScreen.js            开机自检动画，打字 6 行日志，完成后 $emit 到 store，卸载时写 destroy（58 行）
  SlideStage.js            舞台：v-for 渲染 12 个屏组件，:class 绑定 is-active/is-prev/is-next（34 行）
  HudBar.js                顶部 HUD：品牌 + 系统状态 + 四个按钮，emit toggle-sound/overview/log/full（44 行）
  DeckNav.js               底部导航：v-for 点阵、进度条、页码、翻页提示（45 行）
  OverviewPanel.js         总览：v-model 搜索 + radio 筛选（全部/已收藏）+ v-for 卡片 + 收藏星标（92 行）
  LogPanel.js              生命周期日志面板：按类型过滤、v-for 渲染、清空/导出 md（72 行）
  CursorFX.js              自绘光标，rAF 插值，卸载时清理监听与帧（88 行）
  panels.css               两个面板的样式（总览工具条 / 日志表格 / 响应式）
js/slides/
  Slide00Cover.js … Slide11Finale.js   12 个屏组件（29–97 行/个，Slide08Lawson 带滑杆状态）
js/data/slides.data.js     12 屏元信息（key/comp/title/section/desc/sys）+ 开机日志文案（45 行）
js/store.js                中央状态 DeckStore：goTo/next/prev/boot/overview/logPanel/favorites（159 行）
js/slide-mixin.js          所有屏组件共用的 props、computed meta、open/destroy 生命周期日志（36 行）
js/fx-effects.js           翻页后的 DOM 特效：数字滚动、能量柱、时间轴生长、卡片手写倾角（95 行）
js/logger.js               生命周期日志：reactive 列表 + localStorage + Markdown 导出（108 行）
js/visuals.js              Canvas/WebGL 视觉层（window.FX，1176 行）
js/audio.js                WebAudio 声音引擎（window.FusionAudio，394 行）
css/
  base.css                 设计令牌、reset、排版、布局原语
  components/              boot / fx / hud / deck / overview / cursor / sound-hint / panels
  slides/                  cover / energy / principle / tokamak / east / globe /
                           challenges / timeline / end / inertial / lawson / why
  responsive.css           1180 / 820 / 560 与矮屏断点
```

### 数据流与通信

```
         (点击/键/滚轮/总览/data-goto)
用户输入 ────────────────► AppRoot / OverviewPanel / DeckNav
                                   │ $emit / 直接调用
                                   ▼
                            DeckStore.goTo(i, why)
             ┌─────────────────────┼──────────────────────┐
             ▼                     ▼                      ▼
      state.index 变化        FX.setSlide(i)         LifecycleLog.write('update',…)
             │                FusionAudio.whoosh()          │
             ▼                     │                        ▼
   SlideStage :class 三态      Canvas 模块激活        localStorage + 日志面板
             │
             ▼
   12 个屏组件：props(index, active) 向下；不向父级反传状态
```

## 生命周期日志设计

- **数据**：`js/logger.js` 暴露 `window.LifecycleLog`，内部是 `Vue.reactive([])`，每条记录 `{ t: 时间戳, type, component, message }`，最多保留 400 条；写入即同步到 `localStorage`（键名 `fusion-deck.lifecycle.v1`），刷新页面自动恢复。
- **三类事件**（任务书要求）：
  - **create** —— `beforeCreate/created` 阶段：组件实例创建、注册表加载、应用创建（如 `AppRoot created`、`main.js 创建应用`）；
  - **open** —— `mounted` 阶段：某屏首次渲染完成、面板打开、开机完成进入某页；
  - **update** —— `updated / watch` 阶段：翻页、总览搜索与筛选变更、收藏、滑杆数值变化、声音开关、日志导出；
  - **destroy** —— `beforeUnmount` 阶段：开机屏卸载、光标组件卸载时清理定时器与 rAF 并记录。
- **统一入口**：`SlideMixin` 给 12 个屏组件统一写了 open/destroy 日志；根组件与面板各自记录自己的生命周期；`DeckStore` 只记录「状态为什么变了」。
- **可见**：按 `L` 或点右上日志按钮打开面板，可按 create/open/update/destroy 过滤、看到时间戳/组件/说明；面板右上「导出 .md」把当前记录导出成表格（`lifecycle-log.md` 就是这样生成的）。
- **可断言**：`tools/log-export.mjs` 用 CDP 驱动一次真实交互（翻页、开总览、收藏、开日志面板），读取 `LifecycleLog.stats()` 与 localStorage 字节数，同时截图作为提交材料 `screenshot.png`。

## 技术元素清单

| 类别 | 用法 |
| --- | --- |
| 组件化 | 20 个组件（1 根 AppRoot + 7 结构/面板 + 12 屏），其中 19 个用 `app.component()` 全局注册 |
| props 向下 | `SlideStage → :index/:active`、`OverviewPanel → :open/:index/:favorites`、`LogPanel → :logs`、`HudBar → :sys/:soundOn/:logOpen` |
| $emit 向上 | `goto / next / prev / toggle-sound / overview / log / full / close / clear / export / toggle-fav` |
| v-for | 12 屏渲染（SlideStage）、点阵导航（DeckNav）、总览卡片（OverviewPanel）、日志行（LogPanel）、开机日志行（BootScreen） |
| v-if | 开机屏卸载、翻页提示、空状态（总览无结果 / 日志为空）、面板开合、收藏筛选 |
| v-model | 总览搜索框、筛选 radio、劳森页三个 `input[type=range]`（`.number`） |
| computed | 屏元信息 `meta`、劳森 `prod/val/pct/lit/status`、总览 `filtered`、日志 `filtered` |
| watch | 劳森 T/n/τ → 写 update 日志 + zap 音效；越线 → 点火日志 + 和弦；总览筛选/搜索合并写日志 |
| 生命周期 | `created / mounted / updated / beforeUnmount` 四类钩子，全部落到日志 |
| class/style 绑定 | `:class` 三态与高亮、`:style` 劳森环形 `--p` |
| mixin | `SlideMixin` 复用 12 屏的 props/computed/生命周期 |
| 状态管理 | `Vue.reactive` 的 DeckStore（无 Pinia，零依赖） |
| 全局 API | `window.FX`（Canvas/WebGL）、`window.FusionAudio`（WebAudio）、`window.Deck`（验收兼容层） |

## 团队分工

| 成员 | 职责 | 具体内容 |
| --- | --- | --- |
| **王泽中** | 组长 / 架构 | 选题与资料考证、12 屏结构、组件化拆分方案、`DeckStore` 翻页内核、`AppRoot`、生命周期日志接入、最终验收 |
| **李欣睿** | 交互设计 | `AppRoot` 事件系统（点击排除/键盘/滚轮/触摸）、`OverviewPanel` 搜索与收藏、`LogPanel`、`CursorFX`、劳森滑杆交互 |
| **王琦鉴** | 视觉与图形 | 封面 WebGL shader、7 个 Canvas 模块、`SlideStage` 三态转场、`fx-effects` DOM 特效、样式模块化拆分 |
| **孙嘉乐** | 文案与声音 | 科普文案校对与数据来源核对、`audio.js` 声音引擎、声音与 `goTo` 的接入（whoosh/点火/zap） |
| **杨龙宇** | 工程与测试 | `tools/` CDP 工具链（截图/交互/音效/日志导出）、`lifecycle-log.md` 生成、README/CHANGELOG、提交记录整理 |

## 代码解读文档

| 文档 | 作者 | 内容（2.0 已补充组件化对照） |
| --- | --- | --- |
| [docs/01-整体架构与翻页内核.md](docs/01-整体架构与翻页内核.md) | 王泽中 | 启动顺序、Deck API、幻灯片状态机、转场时序 → 现为 `DeckStore` + `SlideStage` + `SlideMixin` |
| [docs/02-交互与事件系统.md](docs/02-交互与事件系统.md) | 李欣睿 | 翻页排除规则、键鼠/触摸、总览、光标 → 现为 `AppRoot` 事件 + `OverviewPanel`/`LogPanel`/`CursorFX` |
| [docs/03-视觉渲染管线.md](docs/03-视觉渲染管线.md) | 王琦鉴 | 单 rAF 循环、WebGL raymarch、Canvas 模块注册表 → 渲染层不变，由 `AppRoot.mounted` 接管 init |
| [docs/04-声音引擎.md](docs/04-声音引擎.md) | 孙嘉乐 | WebAudio 信号链、环境层/运动层/反馈层 → 接入点变为 `DeckStore.goTo` 与 `Slide08Lawson` 的 watch |
| [docs/05-工程工具链与验收.md](docs/05-工程工具链与验收.md) | 杨龙宇 | CDP 截图与回归脚本、验收清单 → 新增 `tools/log-export.mjs` 与组件化验收项 |
| [docs/06-Vue核心代码详解.md](docs/06-Vue核心代码详解.md) | 王泽中 | 2.0 新增：Vue 层全部源码摘录（index.html / main / logger / store / mixin / 7 个结构组件 / 12 屏示例），逐段注释 + 通信与生命周期对照表 + 现场问答 |

## 提交材料索引（任务书 2）

| 要求 | 本项目对应 |
| --- | --- |
| readme.md（用途/设计理念/组件结构/生命周期日志设计/技术元素/分工/运行说明） | 本文件 |
| components 目录 | `js/components/` + `js/slides/`（12 屏组件） |
| styles / css 目录 | `css/base.css`、`css/components/`、`css/slides/`、`css/responsive.css` |
| main.js（中文注释） | `js/main.js` |
| lifecycle-log.md | 根目录 `lifecycle-log.md`（`tools/log-export.mjs` 生成） |
| ai-log.md | `ai-log.md`（AI 辅助留痕） |
| debug-log.md | `debug-log.md`（开机遮罩吞点击 / 音效 API 缺失的排错复盘） |
| screenshot.png（F12 无报错 + 日志面板） | 根目录 `screenshot.png` |
| git 提交记录 | `git-log.txt`（`git log --stat` 输出） |

## 本地验收

```bash
# 启动 headless Chrome（CDP 9333）
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new \
  --remote-debugging-port=9333 --user-data-dir=./.chrome-profile \
  --autoplay-policy=no-user-gesture-required \
  --hide-scrollbars --window-size=1600,900 --enable-unsafe-swiftshader \
  --allow-file-access-from-files about:blank &

node tools/shot.mjs       "D:/code_html/科普网页/index.html" 1600 900 shots
node tools/shot.mjs       "D:/code_html/科普网页/index.html" 390 844 shots/mobile
node tools/act.mjs        # 翻页/键盘/滚轮/总览/data-goto 回归
node tools/law-check.mjs  # 劳森滑杆：1.00 → τ=3 点亮 3.00，点滑杆不翻页
node tools/audio-check.mjs # 12 页音效电平
node tools/log-export.mjs "D:/code_html/科普网页/index.html" lifecycle-log.md screenshot.png
node tools/stop.mjs       # 关闭调试浏览器
```

最近一次验收（2.0）：12 屏桌面/移动端截图均无 JS 报错、无横向溢出；交互回归全部通过（点击 0→1、→ 2、滚轮 3、总览开关、data-goto→5）；劳森滑杆默认 1.00（未点亮），τ=3 时 3.00 且状态切到 `IGNITION · 点火`；12 页音效峰值 0.07–0.14；日志面板记录 34 条（create 8 / open 19 / update 6 / destroy 1），localStorage 约 3.4 KB。

## 目录结构（顶层）

```
index.html            页面外壳 + 内联 shader + script/style 清单
vendor/               Vue 3 全局构建版（本地）
js/                   组件、状态、日志、视觉、声音
css/                  base / components / slides / responsive
docs/                 5 篇代码解读 + 截图
tools/                CDP 验收脚本
lifecycle-log.md      生命周期日志导出（提交材料）
screenshot.png        日志面板 + 页面截图（提交材料）
ai-log.md / debug-log.md / git-log.txt   过程材料
shots/                验收截图（桌面 / 移动 / 总览）
```

## 数据来源与口径

EAST 1066 秒、BEST 时间表、ITER 计划、NIF 点火增益、私营聚变投资等数据来自公开报道与机构时间表
（中国科学院合肥物质科学研究院、ITER Organization、LLNL / OSTI、Fusion Industry Association、
Commonwealth Fusion Systems、中核集团、2026 核聚变能科技与产业大会等）。数值为科普口径的近似值，
投资曲线为「累计投资额」示意。
