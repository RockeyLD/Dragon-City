#!/bin/bash
# 龙栖城构建部署：app.js / page.html 为唯一源
# 2026-12-16 起：上午的贴图对齐 / 选格穿透 / 海水变脏改动已合并进 app.js，不再重放 apply_patch.py 等旧补丁
# 部署目标：桌面主目录 ../index.html（src 在 龙栖城/src 下时即 龙栖城/index.html）
set -e
cd "$(dirname "$0")"
node --check app.js
python3 build.py
cp build.html ../index.html
if [ -d "/Users/s031010/Desktop/龙栖城" ]; then
  cp build.html "/Users/s031010/Desktop/龙栖城/index.html"
fi
echo "rebuilt & deployed -> ../index.html (+ ~/Desktop/龙栖城/index.html)"
