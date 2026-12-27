# 洛雪在线音源订阅清单

把几个洛雪（LX Music）音源收在一个在线清单页里，每条是在线导入直链，一键复制。

## 文件

- `index.html` — 清单页（自包含，数据内嵌；二宝洛雪的导入地址按当前页面地址自动拼 `erbao-lx.js`）
- `sources.json` — 同一份清单的 JSON 版（机器可读）
- `erbao-lx.js` — 二宝洛雪音源脚本（自写，Audius 全曲优先 + iTunes 试听兜底）
- `README.md` — 本说明

## 清单内容

| 音源 | 在线导入直链 | 仓库 |
|---|---|---|
| 六源合一 | https://hebijunge.github.io/musicfree-plugins/plugins/lx.plugin.js | https://github.com/hebijunge/musicfree-plugins |
| 拾光音源 | https://raw.githubusercontent.com/Miao-moe/Lumen-Music-Source/main/lumen.js | https://github.com/Miao-moe/Lumen-Music-Source |
| Dialen音源 | https://raw.githubusercontent.com/dialen2/lx-music-source/main/lx-source.js | https://github.com/dialen2/lx-music-source |
| 1010音源（手机版） | https://raw.githubusercontent.com/Lingeng27/lx-music-1010-source/main/1010-mobile.js | https://github.com/Lingeng27/lx-music-1010-source |
| 二宝洛雪音源 | 本站 `erbao-lx.js`（Pages 地址后拼文件名） | — |

## 用法

洛雪音乐 → 设置 → 自定义音源 → 在线导入，粘贴任意一条直链。每个音源单独导入、单独启用。

## 上传 GitHub Pages（交主智能体）

把本目录 4 个文件传到仓库（新建仓或现有仓子目录均可），开 Pages 后：

- 清单页 = Pages 地址本身
- 二宝洛雪在线导入 = Pages 地址 + `erbao-lx.js`
- JSON 清单 = Pages 地址 + `sources.json`

注意：本页只是清单，不加载、不执行任何第三方脚本；第三方音源由各自作者维护，可能随时失效。raw.githubusercontent.com 在用户网络可能打不开，拾光/Dialen/1010 三条如导入失败，去仓库下载脚本本地导入。
