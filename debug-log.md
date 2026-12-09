# 调试复盘（debug-log.md）

记录 2.0 改造中两个**真实发生、真实定位、真实修复**的问题。两个问题都不是"改到好为止"，
而是先用可观测证据把原因钉死，再做最小修复，最后用脚本回归。

排查工具统一是：headless Chrome（`--remote-debugging-port=9333`）+ 手写 CDP WebSocket 客户端
（`tools/*.mjs`，见 docs/05），可以 `Runtime.evaluate` 读页面状态、`Input.dispatch*` 模拟真实输入、
`Page.captureScreenshot` 留证。

---

## 案例 1：开机动画结束后，第一次点击"点不动"

### 现象

把翻页内核从手写 `core.js` 搬到 Vue 组件后，交互回归脚本 `tools/act.mjs` 出现回归：

```json
{ "startIndex": 0, "afterCenterClick": 0, "afterArrowRight": 1 }
```

即：在舞台中央点一下（1600×900 里的 800,450），当前页应该从 0 → 1，实际停在 0；
紧接着按 → 却能正常到 1，说明**翻页逻辑本身没坏，是这一下点击没到达处理器**。

### 复现与定位

写了一个一次性调试脚本 `tools/dbg-click.tmp.mjs`，开机完成（`Deck.isBooted()` 为 true）后立即在页面里读状态：

| 探针 | 结果 |
| --- | --- |
| `Deck.index()` | 0 |
| `document.getElementById('boot')` 是否还在 DOM | **true** |
| `document.elementFromPoint(800,450)` | `DIV.boot-inner` |
| `#boot` 的 class / pointer-events | `boot done` / `auto` |
| 手动 `element.click()` 后再读 index | 仍为 0 |

关键点：`visibility:hidden` 的元素**不会**接收指针事件，但当时它的计算样式是 `pointer-events: auto`、
而且 `elementFromPoint` 仍然命中它——说明此时它既"可见性还没生效"，又还盖在最上层。

### 根因

有两个因素叠加：

1. **卸载被延迟了 900 ms**：`DeckStore.finishBoot()` 里为了让淡出动画播完，用
   `setTimeout(() => { state.bootScreenAlive = false }, 900)` 才把 `<boot-screen>` 从 DOM 移除。
2. **透明度/可见性的过渡时序**：`css/main.css` 里 `.boot` 的过渡是
   `transition: opacity .9s, visibility 0s .9s`，`.boot.done` 只写 `opacity:0; visibility:hidden`。
   `visibility` 的过渡被延迟 0.9 s 才生效，于是 `Deck.isBooted()` 一变成 true（动画刚开始淡出），
   遮罩**仍有 0.9 s 完全吃掉点击**；而 `AppRoot.onClick` 为了"开机中点击可跳过"又显式排除了 `.boot`，
   两边正好把这一下点击吞掉。

验收脚本恰好在 `isBooted()` 为 true 的同一帧点击，所以 100% 复现；真人一般会等到画面亮起再点，很难发现。

### 修复

- CSS 给完成态直接放行指针：`.boot.done { opacity:0; visibility:hidden; pointer-events:none; }`
  （`css/components/boot.css`）。
- 不动 `onClick` 里的 `.boot` 排除规则：开机过程中"点击任意处跳过"仍依赖它。

### 验证

```bash
node tools/act.mjs
# { "startIndex": 0, "afterCenterClick": 1, "afterArrowRight": 2, "afterWheel": 3, ... }
```

同时 12 屏截图、总览开合、data-goto 跳转全部保持通过。

### 复盘

- 教训：**过渡属性的延迟会让"看起来已经不可见"的元素继续拦截事件**；凡是全屏遮罩淡出，都应显式
  `pointer-events: none`，而不是只依赖 `opacity/visibility`。
- 教训：验收脚本"太贴近实现时序"反而能暴露真实边界条件；不能因为"人手点不会这么快"就忽略。

---

## 案例 2：组件化后音效全部静音（峰值 0）

### 现象

同一轮回归里，`tools/audio-check.mjs` 的 12 页音效峰值全部为 `0`（改造前是 0.07–0.15），但页面无报错。

### 定位

先看脚本取数据的入口（`tools/audio-check.mjs:79-81`）：

```js
const toggle = await evaluate("window.Deck && window.Deck.sound ? window.Deck.sound.toggle() : 'no-sound-api'");
report.audio.state = (await evaluate("window.Deck.sound.state()")).value;
```

输出里 `audio.enabled` 为字符串 `"no-sound-api"`，而 `afterOff` 报
`TypeError: Cannot read properties of null (reading 'state')`。
也就是说：`window.Deck` 存在（兼容层写对了），但没有 `sound` 属性 → 脚本从未真正开启声音 →
`AudioContext` 一直没被 `resume()` → 电平采样自然是 0。

### 根因

改造时 `window.Deck` 兼容层只保留了 `goTo/index/total/isBooted/state`，把旧的
`Deck.sound`（指向 `window.FusionAudio`）漏掉了。

第一次修复写了 `sound: window.FusionAudio || null`，结果仍然是 `null`。原因是 **脚本加载顺序**：
`index.html` 里 `js/store.js` 在 `js/audio.js` 之前加载，构造兼容层时 `window.FusionAudio` 还没定义，
于是把 `null` 固化进了对象。这属于典型的「初始化期取值」陷阱。

### 修复

把静态字段改成**惰性 getter**，取值推迟到真正访问时：

```js
/* 音效引擎在 store.js 之后才加载，用 getter 延迟取值 */
get sound() { return window.FusionAudio || null; },
```

（同时 `AppRoot`、`Slide08Lawson` 里直接使用 `window.FusionAudio`，不经过兼容层，因此业务音效一直正常，
只有验收脚本走 `Deck.sound` 才暴露问题。）

### 验证

```bash
node tools/audio-check.mjs
# enabled: true, idle peak 0.108
# 12 页峰值: 0.133 / 0.138 / 0.104 / 0.126 / 0.115 / 0.111 / 0.103 / 0.084 / 0.089 / 0.083 / 0.074 / 0.117
# zap peak 0.114，关闭后 level 回落到 ~0.006，errors 为空
```

### 复盘

- 教训：兼容层/适配层要**逐字段对照被替换模块的公开接口**（`Deck.sound` 是旧 API 的一部分），
  迁移时列一张"旧 API → 新实现"清单最稳妥。
- 教训：跨文件模块用 `window.*` 全局通信时，**定义顺序**就是隐含依赖；需要延迟取值时用 getter/函数，
  不要在脚本一加载时就缓存。

---

## 附：这次改造用到的验证命令（可复现）

```bash
# 1. 启动调试浏览器
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new \
  --remote-debugging-port=9333 --user-data-dir=./.chrome-profile \
  --autoplay-policy=no-user-gesture-required --hide-scrollbars \
  --window-size=1600,900 --enable-unsafe-swiftshader \
  --allow-file-access-from-files about:blank &

# 2. 截图（12 屏 × 2 种尺寸，顺带报告 errors / overflow / gpu）
node tools/shot.mjs "D:/code_html/科普网页/index.html" 1600 900 shots
node tools/shot.mjs "D:/code_html/科普网页/index.html" 390 844 shots/mobile

# 3. 交互回归（点击 / → / 滚轮 / 总览 / data-goto）
node tools/act.mjs

# 4. 劳森滑杆断言（1.00 → τ=3 → 3.00 点亮，点滑杆不翻页）
node tools/law-check.mjs

# 5. 音效电平
node tools/audio-check.mjs

# 6. 生命周期日志导出（同时生成 screenshot.png）
node tools/log-export.mjs "D:/code_html/科普网页/index.html" lifecycle-log.md screenshot.png

node tools/stop.mjs
```
