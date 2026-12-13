# Quetzal Islands · 风铃港

[进入群岛](https://quetzal-china.github.io/) · [Yuxin Liu 的 GitHub](https://github.com/quetzal-china)

风暴改写了海图。灯塔熄灭的那一夜，十三艘渔船都没能回到风铃港。

扮演信使阿翎，去听森林里的回声、挪动神殿里的石块、寻找山巅的星羽。五封信散落在岛上，读完就会知道是谁熄灭了灯。也可以在码头追星、钓鱼，或到工作间看看我的项目。

## 开始玩

| 操作 | 鼠标或触屏 | 键盘 |
| --- | --- | --- |
| 移动 | 点击目的地或按住方向按钮 | 方向键或 WASD |
| 交谈、调查 | 点击居民、房屋、宝箱或机关 | 站在旁边按 E |
| 推石块 | 先绕到背后，再点石块 | 朝石块移动 |
| 海图和手账 | 地图、背包或首页爱心 | M、B |
| 欣赏海景 | 点击首页图标，再点天气按钮 | H、左右方向键 |
| 返回 | 右上角关闭 | Esc |

每座岛都有一个取材于真实开源项目的编程挑战，完成六个挑战可收集金钥匙。主线有独立的解谜路线。游戏进度、鱼类图鉴与航海纪录存在当前浏览器的本地存储中。清除站点数据会移除存档。

## 运行与维护

直接打开 `index.html` 即可游玩，也可以用任意静态文件服务器提供整个目录。GitHub Pages 从 `main` 分支根目录发布。无需构建、API 密钥或数据库。

| 文件 | 内容 |
| --- | --- |
| `index.html`、`site.css`、`site.js` | 标题界面、场景、设置、语言和弹窗 |
| `portfolio.js`、`portfolio.css` | 个人档案、精选仓库和已合并的贡献，手动维护 |
| `game/maps.js`、`game/story.js` | 地图、居民、信件、提示 |
| `game/play.js`、`game/overworld.js` | 任务状态、存档、移动、碰撞与寻路 |
| `game/atlas.js`、`game/terrain.js`、`game/sprites.js` | 海图、地形与角色绘制 |
| `voyage.js`、`game/fishing.js`、`game/puzzles.js` | 航海、垂钓和编程挑战 |
| `music.js`、`game/ending.js` | Web Audio 原创配乐和归港尾声 |

修改地图后，可用 Node.js 执行 `node tools/verify-maps.cjs`，检查双向出口、可达性和推箱路径。

首页三张海岸底图与项目封面由 AI 辅助生成。地图、角色、物件、界面和动画用 HTML、CSS、SVG 与 Canvas 绘制。中文优先使用设备上的仿宋，英文优先使用 OpenAI Sans。随站分发的 Jersey 10、Manrope 和 Noto Serif SC 子集（IslandSong）的许可见 [assets/fonts](assets/fonts)。
