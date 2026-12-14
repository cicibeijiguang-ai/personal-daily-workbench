# 个人工作台 · Personal Workbench

**在线演示 Live demo: https://cicibeijiguang-ai.github.io/personal-daily-workbench/**

![个人工作台截图](https://image.thum.io/get/width/1440/crop/1000/wait/8/noanimate/https://cicibeijiguang-ai.github.io/personal-daily-workbench/)

一个安静的个人工作台：今日运势与农历、历史上的今天、日记与觉察、选题、待办、日历、「当我闲了」，以及简报与活动。浅色宋式美学——灰青底、近白卡片、细线边框、青瓷主色、一点朱砂印。

A quiet personal workbench: daily fortune with the Chinese lunar calendar, on-this-day in history, diary & self-awareness journaling, writing topics, todos, calendar, a "when I'm idle" idea picker, and briefings & events. Light Song-dynasty aesthetic — pale grey-celadon, near-white cards, hairline borders, celadon accents, one vermilion seal.

## 功能 Features

- **今日 Overview** — 公历 + 农历日期；「复习」段落：每天重温一条过去的日记/觉察，从最早一条开始，读完循环；历史上的今天（中文维基百科，离线有内置条目）；今日运势（填一次出生日期，按日主五行与当日干支计算：星级、推荐/避讳颜色、幸运数字/吉方/幸运物、宜忌、每日叮嘱，含「昨日复看」对照）；今日行程与待办概览。
- **日记与觉察** — 六种类型（日记/工作感悟/心情/观后感/自我观察/自我总结）、心情标签多选、按类型筛选、本月统计小结。
- **选题** — 写作选题收集：标题、备注、链接、状态。
- **待办** — 简单的待办清单。
- **日历** — 月视图、点选日期看安排、增删改；过期安排自动清除。
- **当我闲了** — 看/去/做三类闲暇清单，「随便挑一个」随机抽取（换一个不重复），完成/恢复。
- **简报与活动** — 手动添加或 JSON 导入简报条目与活动（见下方说明）。

## 运行 How to run

无需构建。直接用浏览器打开 `index.html`，或起一个静态服务器：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

也可以直接部署到 GitHub Pages（Settings → Pages → 从 main 分支根目录发布）。

No build step. Open `index.html` in a browser, or serve the folder with any static server. GitHub Pages works out of the box.

## 数据与隐私 Data & privacy

所有数据只存在你浏览器的 `localStorage` 里，不上传任何服务器。侧边栏可一键**导出/导入 JSON** 做备份或迁移。换浏览器或清缓存前记得先导出。

All data lives in your browser's `localStorage` and never leaves your machine. Use the sidebar buttons to export/import a JSON backup.

## 与原版的区别 About the original

这个项目源自一个在 [Muse](https://muse.ai) 里与 AI 一起打磨的个人工作台。原版中，简报与本地活动由 AI 每天自动抓取生成、日记有 AI 月度总结；独立开源版保留全部界面与本地功能，这两处改为手动/导入与本地统计。运势为传统文化参考，算法完全在本地计算（农历用浏览器内置的中国历，1900–2100 年准确）。

This project began as a personal workbench built with an AI assistant in Muse. In the original, briefings and local events are generated daily by AI and the journal gets an AI monthly summary; this standalone edition keeps the full UI and local features, with those two parts switched to manual/import and local statistics. The fortune card is a traditional-culture reference computed entirely locally.

## 截图 Screenshots

<!-- TODO: add screenshots -->

## 测试 Tests

```bash
node tests/test.js
```

覆盖农历转换、干支日、运势颜色不重叠（730 天 × 5 种日主五行）与叮嘱不连续重复。

## 协议 License

[MIT](LICENSE)
