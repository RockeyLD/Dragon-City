# Dragon City
[![en](https://img.shields.io/badge/docs-English-blue.svg)](README.md)
[![zh-CN](https://img.shields.io/badge/docs-%E4%B8%AD%E6%96%87-red.svg)](README.zh-CN.md)

A single-file Three.js city-ecology sandbox — one city, a herd of dragons, one hundred years. Play mayor from 1926 to 2026: grow GDP while keeping the dragon grove and water clean enough to keep the dragons around. Economy, ecology and balance all pull against each other; no perfect answer, only trade-offs.

Play online: [https://rockeyld.github.io/Dragon-City/](https://rockeyld.github.io/Dragon-City/)

---

## How to Play
- Build on empty plots; each kind of building can be built only once per city (demolish to rebuild).
- City tier depends only on GDP: Tier 2 ≥ 200, Tier 1 ≥ 500 (×100M). Stay in Tier 3 for 10 straight years with GDP under 150 and you're replaced.
- Dragon Grove, Reed Marsh and Drinking Lake protect the dragons; workshops, brick kilns and tanneries harm them — the farther from the Dragon Grove, the less harm.
- Ratings every 5 years; the term ends in 2026 with a final report and a shareable stats card.
- Chinese / English UI, light / dark themes, and a post-game Watch Mode (time keeps running; building, pausing and saving are locked).
- Single file: `index.html` (Three.js and all assets inlined, no external dependencies). Saves live in browser localStorage per address.

## Credits
- Inspired by **Richard**'s interactive work *Seagrass Decline Simulation: A City's Choice* — https://r1827-beep.github.io/seagrass-city/
- Dragon asset: Dragon Studio
- Engine: [Three.js](https://threejs.org/)

## Development
Source is in `src/`; `index.html` is the build output.

```bash
bash src/rebuild.sh   # syntax check + inline build + deploy to ../index.html
```
