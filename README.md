# 龙栖城 · Dragon City

**一座城，一群龙，一百年。**

一个单文件 Three.js 城市生态沙盒：在 1926—2026 年的一百年里，你扮演市长，一边把 GDP 做上去，一边守住龙栖林和水质，留住龙群。经济、生态、平衡三条线互相拉扯，没有标准答案，只有代价。

- 🎮 **在线游玩**：https://rockeyld.github.io/Dragon-City/
- 📦 **单文件**：`index.html`（Three.js 及全部素材已内联，无外部依赖）

## 玩法速览

- 在空地（灰色旧楼、历史街区之外的地块）上建造建筑，**每种建筑全城限建一座**，拆掉后才能另建。
- **经济（GDP）决定城市等级**：二线 ≥ 200 亿、一线 ≥ 500 亿；连续 10 年停在三线且 GDP 不足 150 亿，会被调离岗位。
- **龙栖林、芦苇荡、饮水湖**护住龙群；工坊、砖窑、皮革坊等产业伤龙——离龙栖林越远，伤害越小。
- 每 5 年一次评级，2026 年任期结束结算。
- 支持中文 / 英文、深色 / 浅色主题，以及结束后的「观景模式」。

## 灵感来源 / Credits

- 整个龙栖城的灵感，来自 **Richard** 的互动作品：
  **《海草床退化模拟：一座城市的选择》**（Seagrass Decline Simulation: A City's Choice）
  原作可在此游玩：https://r1827-beep.github.io/seagrass-city/
- 龙形素材：Dragon Studio
- 引擎：[Three.js](https://threejs.org/)

## 开发与构建

源码在 `src/`，其余为构建产物。

```
src/
  app.js          游戏逻辑（可读源码）
  page.html       页面结构与样式
  build.py        把 three.js / 素材 / app.js 内联成单文件 index.html
  rebuild.sh      一键构建并部署到 ../index.html
  three.min.js
  banner.txt      标题 logo SVG
  dragon*.* / cat*.*  龙与毛毛虫模型素材
```

```bash
# 校验语法 + 构建 + 部署到仓库根目录的 index.html
bash src/rebuild.sh
```

> 直接在浏览器打开 `index.html` 即可运行；存档保存在浏览器 localStorage，换地址不会共享。
