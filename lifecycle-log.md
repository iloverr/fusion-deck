# 生命周期日志（localStorage 导出）

- 导出时间：2026-12-09 08:50:39
- 存储键：`fusion-deck.lifecycle.v1`
- 记录条数：34
- 事件类型：create 创建 / open 打开（首次渲染）/ update 数据更新 / destroy 卸载

| # | 时间 | 类型 | 触发组件 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-09 08:50:33 | create | main.js | Vue.createApp(AppRoot) 创建应用，全局注册 19 个组件 |
| 2 | 2026-12-09 08:50:33 | create | AppRoot | 根组件实例创建（created），此时 12 屏组件还没挂载，DOM 尚未生成 |
| 3 | 2026-12-09 08:50:33 | create | BootScreen | 开机动画组件实例创建（created），定时器数组已初始化 |
| 4 | 2026-12-09 08:50:33 | create | HudBar | 顶部状态栏创建（created）：品牌、系统状态、声音/总览/日志/全屏按钮 |
| 5 | 2026-12-09 08:50:33 | create | DeckNav | 导航组件创建（created）：圆点导航、章节号、进度条、页码 |
| 6 | 2026-12-09 08:50:33 | create | SlideStage | 12 屏容器创建（created），将按 DECK_SLIDES 顺序挂载 12 个屏幕组件 |
| 7 | 2026-12-09 08:50:33 | create | OverviewPanel | 总览面板创建（created）：v-for 生成 12 张卡片，带搜索与收藏筛选 |
| 8 | 2026-12-09 08:50:33 | create | LogPanel | 日志面板创建（created），v-for 渲染 7 条记录 |
| 9 | 2026-12-09 08:50:33 | open | BootScreen | 开机动画开始播放（mounted），共 6 行自检日志 |
| 10 | 2026-12-09 08:50:33 | open | SlideCover | 第 1 屏「序章」首次渲染完成（mounted） |
| 11 | 2026-12-09 08:50:33 | open | SlideFuel | 第 2 屏「燃料」首次渲染完成（mounted） |
| 12 | 2026-12-09 08:50:33 | open | SlidePrinciple | 第 3 屏「原理」首次渲染完成（mounted） |
| 13 | 2026-12-09 08:50:33 | open | SlideTokamak | 第 4 屏「装置」首次渲染完成（mounted） |
| 14 | 2026-12-09 08:50:33 | open | SlideInertial | 第 5 屏「另一条路」首次渲染完成（mounted） |
| 15 | 2026-12-09 08:50:33 | open | SlideEast | 第 6 屏「纪录」首次渲染完成（mounted） |
| 16 | 2026-12-09 08:50:33 | open | SlideWorld | 第 7 屏「世界」首次渲染完成（mounted） |
| 17 | 2026-12-09 08:50:33 | open | SlideChallenges | 第 8 屏「难题」首次渲染完成（mounted） |
| 18 | 2026-12-09 08:50:33 | open | SlideLawson | 第 9 屏「点火条件」首次渲染完成（mounted） |
| 19 | 2026-12-09 08:50:33 | open | SlideWhy | 第 10 屏「为什么是现在」首次渲染完成（mounted） |
| 20 | 2026-12-09 08:50:33 | open | SlideRoadmap | 第 11 屏「路线」首次渲染完成（mounted） |
| 21 | 2026-12-09 08:50:33 | open | SlideFinale | 第 12 屏「尾声」首次渲染完成（mounted） |
| 22 | 2026-12-09 08:50:34 | open | AppRoot | 根组件挂载完成（mounted）：FX.init() 已接管星空 + 9 个可视化画布 |
| 23 | 2026-12-09 08:50:34 | open | AppRoot | 全局事件已绑定：click / keydown / wheel / touch / pointerover |
| 24 | 2026-12-09 08:50:34 | open | main.js | 根组件已挂载到 #app，window.Deck 接口就绪（20 个组件） |
| 25 | 2026-12-09 08:50:36 | open | DeckStore | 开机自检完成，进入第 1 屏「序章」 |
| 26 | 2026-12-09 08:50:36 | update | DeckStore | 翻到第 1 屏「序章」 · boot |
| 27 | 2026-12-09 08:50:36 | update | DeckStore | 翻到第 3 屏「原理」 |
| 28 | 2026-12-09 08:50:37 | update | DeckStore | 翻到第 6 屏「纪录」 |
| 29 | 2026-12-09 08:50:37 | destroy | BootScreen | 开机动画淡出完成，组件卸载（beforeUnmount 已清 6 个定时器） |
| 30 | 2026-12-09 08:50:37 | open | OverviewPanel | 打开 12 屏总览（DECK INDEX） |
| 31 | 2026-12-09 08:50:37 | update | OverviewPanel | v-for 列表重新渲染（updated），当前命中 12 屏 |
| 32 | 2026-12-09 08:50:38 | update | OverviewPanel | 取消收藏第 1 屏「序章」 |
| 33 | 2026-12-09 08:50:38 | update | OverviewPanel | 关闭总览，回到第 6 屏 |
| 34 | 2026-12-09 08:50:38 | open | LogPanel | 打开生命周期日志面板（v-for 渲染 33 条记录） |
