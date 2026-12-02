# FUSION/DECK · 人造太阳

一个单页、无依赖的科幻科普演示：9 屏「人造太阳 / 可控核聚变」主题，点击翻页。

## 打开方式

直接双击 `index.html`（file:// 即可运行，无需服务器、无需联网、无第三方库）。

## 操作

| 操作 | 说明 |
| --- | --- |
| 点击任意处 / → / Space / 滚轮 / 左右滑动 | 下一页 |
| ← / PageUp | 上一页 |
| O 或右上网格按钮 | 打开 9 页总览（点击卡片跳转） |
| M 或右上喇叭按钮 | 音效开关（默认关，浏览器要求先交互；开启后翻页/悬停/点击/计数都有声音） |
| F | 全屏 |
| Esc | 关闭总览 |
| 拖拽第 4 页甜甜圈 | 手动旋转装置视角 |

## 内容

1. 序章 — 把 1 亿摄氏度装进甜甜圈
2. 燃料 — 一小勺燃料 ≈ 一万吨煤（能量密度对数刻度）
3. 原理 — 1 亿度只是入场券（D-T 反应、太阳 vs 地球约束）
4. 装置 — 托卡马克：磁场做的甜甜圈（网页可拖拽线框模型）
5. 纪录 — EAST 1066 秒（2025.01.20，1 亿 °C 高约束模）
6. 世界 — 35 国接力（ITER / BEST / SPARC / Helion / HL-3）
7. 难题 — 稳定性 / 材料 / 氚自持
8. 路线 — 2030s 点亮第一盏灯
9. 尾声 — 太阳会为人类升起第二次

数据来自公开报道与机构时间表（中国科学院合肥物质科学研究院、ITER Organization、
Commonwealth Fusion Systems、中核集团、2026 核聚变能科技与产业大会等），为科普口径近似值。

## 文件

- `index.html` — 页面结构 + 内联 WebGL 光线步进 shader（封面甜甜圈）
- `css/main.css` — 全部样式、3D 翻页、HUD、总览、移动端适配
- `js/core.js` — 翻页状态机、开机 boot、键盘/滚轮/触摸、总览、光标、音效
- `js/audio.js` — WebAudio 声音引擎：翻页/悬停/点击/计数/开机/点火音效 + 12 页和弦环境层
- `js/visuals.js` — canvas 视觉层：星野、封面 WebGL、太阳、托卡马克、示波器、地球、夕阳
- `tools/shot.mjs` — headless Chrome 逐页截图（CDP）
- `tools/act.mjs` — 交互回归（点击/键盘/滚轮/总览）
- `tools/audio-check.mjs` — 音效验证（输出电平逐页采样）

## 本地验收

```bash
# 启动 headless Chrome（9333 端口）
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new \
  --remote-debugging-port=9333 --user-data-dir=./.chrome-profile \
  --hide-scrollbars --window-size=1600,900 --enable-unsafe-swiftshader \
  --allow-file-access-from-files about:blank &

node tools/shot.mjs "D:/code_html/科普网页/index.html" 1600 900 shots
node tools/shot.mjs "D:/code_html/科普网页/index.html" 390 844 shots/mobile
node tools/act.mjs
```
