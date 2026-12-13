# Quetzal Islands · 风铃港

[进入群岛](https://quetzal-china.github.io/) · [配置展示内容](CONTENT.md)

风暴改写了海图。灯塔熄灭的那一夜，十三艘渔船都没能回到风铃港。

扮演信使阿翎，去听森林里的回声、挪动神殿里的石块、寻找山巅的星羽。五封信散落在岛上，读完就会知道是谁熄灭了灯。也可以在码头追星、钓鱼，或到听潮旅店喝茶、摸猫、打听传闻。

邮局里有五份寻物委托。带上找到的物品，去另一座岛拜访收件人。投递完成后可以邀请雏鸟、寄居蟹或灯灵同行。回到首页，分别在晴空、落日和星夜寻找闪光的纪念物，集齐三枚邮票后可以保存一张风铃港明信片。

## 开始玩

| 操作 | 鼠标或触屏 | 键盘 |
| --- | --- | --- |
| 移动 | 点击目的地或按住方向按钮 | 方向键或 WASD |
| 交谈、调查 | 点击居民、房屋、宝箱或机关 | 站在旁边按 E |
| 推石块 | 先绕到背后，再点石块 | 朝石块移动 |
| 邮差手册 | 游戏里的邮局或手账入口 | J |
| 海图和手账 | 地图、背包或首页爱心 | M、B |
| 欣赏海景 | 点击首页图标，再点天气按钮 | H、左右方向键 |
| 返回 | 右上角关闭 | Esc |

每座岛都有独立的编程挑战，完成六个挑战可收集金钥匙。主线解谜、邮局和个人网站的作品展示相互独立。游戏进度、鱼类图鉴与航海纪录存在当前浏览器的本地存储中。清除站点数据会移除存档。

## 运行与维护

直接打开 `index.html` 即可游玩，也可以用任意静态文件服务器提供整个目录。GitHub Pages 从 `main` 分支根目录发布。无需构建、API 密钥或数据库。

| 文件 | 内容 |
| --- | --- |
| `index.html`、`site.css`、`site.js` | 标题界面、场景、设置、语言和弹窗 |
| `content.js`、`works.js` | 公开资料、作品故事和 GitHub 活动快照 |
| `content-model.js` | 双语回退、链接校验、空栏目处理和可选的岛屿关联 |
| `portfolio.js`、`collection.js`、`mail.js` | 玩家名片、作品和来往信件 |
| `game/inn.js`、`game/courier.js`、`game/routes.js` | 旅店、投递与伙伴 |
| `game/field-art.js`、`game/pointer.js`、`game/sky.js` | 任务物件、情境指针与天色印记 |
| `game/maps.js`、`game/story.js` | 地图、居民、信件、提示 |
| `game/play.js`、`game/overworld.js` | 任务状态、存档、移动、碰撞与寻路 |
| `game/atlas.js`、`game/terrain.js`、`game/sprites.js` | 海图、地形与角色绘制 |
| `voyage.js`、`game/fishing.js`、`game/puzzles.js` | 航海、垂钓和编程挑战 |
| `music.js`、`game/ending.js` | Web Audio 原创配乐和归港尾声 |

运行 `node tools/verify-content.cjs` 检查内容和资源。修改地图后，可用 Node.js 执行 `node tools/verify-maps.cjs`，检查双向出口、可达性和推箱路径。

首页三张海岸底图以及通用模板的备用封面由 AI 辅助生成。地图、角色、界面、作品图标和动画用 HTML、CSS、SVG 与 Canvas 绘制。中文游戏界面使用缝合像素字体 Fusion Pixel，英文标题和数字使用 Jersey 10。字体及其许可见 [assets/fonts](assets/fonts)。
