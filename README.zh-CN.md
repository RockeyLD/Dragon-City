# 龙栖城
[![en](https://img.shields.io/badge/docs-English-blue.svg)](README.md)
[![zh-CN](https://img.shields.io/badge/docs-%E4%B8%AD%E6%96%87-red.svg)](README.zh-CN.md)

一个单文件 Three.js 城市生态沙盒——一座城，一群龙，一百年。在 1926—2026 年扮演市长：把 GDP 做上去，同时守住龙栖林和水质，留住龙群。经济、生态、平衡互相拉扯，没有标准答案，只有代价。

在线游玩：[https://rockeyld.github.io/Dragon-City/](https://rockeyld.github.io/Dragon-City/)

---

## 玩法速览
- 在空地上建造；每种建筑全城限建一座，拆掉后才能另建。
- 城市等级只看 GDP：二线 ≥ 200 亿、一线 ≥ 500 亿；连续 10 年停在三线且 GDP 不足 150 亿会被调离。
- 龙栖林、芦苇荡、饮水湖护住龙群；工坊、砖窑、皮革坊等产业伤龙，离龙栖林越远伤害越小。
- 每 5 年一次评级，2026 年任期结束结算，可下载战绩卡。
- 支持中文 / 英文、浅色 / 深色主题，以及结束后的观景模式（时间继续流动，禁用建造、暂停和存档）。
- 单文件 `index.html`（Three.js 与全部素材已内联，无外部依赖）；存档按地址存在浏览器 localStorage。

## 灵感来源 / Credits
- 灵感来自 **Richard** 的互动作品《海草床退化模拟：一座城市的选择》—— https://r1827-beep.github.io/seagrass-city/
- 龙形素材：Dragon Studio
- 引擎：[Three.js](https://threejs.org/)

## 开发与构建
源码在 `src/`，`index.html` 是构建产物。

```bash
bash src/rebuild.sh   # 语法检查 + 内联构建 + 部署到 ../index.html
```
