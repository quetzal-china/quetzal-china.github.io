# 公开内容配置

[content.js](content.js) 管理名片、栏目和展示方式。[works.js](works.js) 单独保存作品与来往信件的公开快照。保存后刷新本地 [index.html](index.html) 即可预览，不需要运行服务器。游戏进度使用固定的岛屿编号，不受资料变更影响。

**公开范围**　上线后，访客可以直接读取整个 `content.js`。不打算公开的信息应从文件中移除。隐藏栏目只会改变界面，不能保护文件中的内容。

## 作品与来往信件

现用的 `collection.style` 为 `stamps`，按 `collection.sort = 'stars'` 的规则从多到少展示。星数是上游仓库的快照，不能累加当作个人获得的星数。游戏内的物品、收件人、委托和手账与这些资料无关。

- `works.js` 的 `projects` 数组中，每项用 `repo` 标识 GitHub 仓库。默认使用仓库原名，必要时用 `name` 指定展示名。`own` 标记自研项目，`stars` 为该仓库的星数。卡片上的像素物件由 `artifact` 选择。`location` 与 `story` 是点开才显示的虚构地名和故事。
- `letters` 每条包含相同的 `repo`、PR 编号 `number`、投稿时间 `sent`，以及可选的首次外部回信时间 `reply` 和合并时间 `merged` 或关闭时间 `closed`。使用 UTC 时间，页面按北京时间显示。回信取他人的首条公开评论或评审，过滤作者本人和已识别的机器人。合并事件单独记，原文通过 PR 链接查阅。
- 每个 PR 只录入一次。项目卡根据记录显示已合并、待审或两者。星标与状态随时间变化，更新快照时同时修改 `asOf`。没有后台自动同步或浏览器访问令牌。
- 表格摘要和故事皆可换成自己的内容。切换到通用图鉴时，把 `collection.style` 设为 `cards`，并将 `projects` 换成下面的数组写法。若使用独立的 `contributions` 而非事件流，将 `letters` 设为空数组。
- 运行 `node tools/verify-content.cjs` 检查配置与文件引用。修改分享标题或图片后，加上 `--sync-meta` 可同步更新静态 HTML 中的摘要。

## 栏目

| 字段 | 展示位置与规则 |
| --- | --- |
| `home` | `brand` 是左上角站名，`kicker` 是角色编号，`title` 是大标题。大标题为空时先取已启用档案的展示名，仍为空时用 Bellport。 |
| `home.tags` | 可填短语，或填带 `label` 和 `page` 的对象。目标栏目未开启时，只显示文字。 |
| `identity` | `name` 为档案署名，`alias` 为可选昵称，`affiliation` 为可选的组织或身份说明，`contacts` 支持多条链接。 |
| `home.link` | 指向某条联系信息的 `id`，或单独填写链接对象。留空时第二个按钮打开海图。 |
| `profile` | `compact: true` 隐藏从名片跳到其他栏目的一组按钮。`title` 为简介标题，`paragraphs` 是段落列表，`sections` 为经历或方向。多个小节自动生成切换按钮。 |
| `projects` | 普通卡片默认按填写顺序展示，每项只需要名称。可展示团队成果、闭源作品或研究，不要求有仓库。 |
| `contributions` | 按填写顺序展示。每条需要标题，分类筛选由 `category` 自动生成。可作为开源、竞赛或研究记录。 |
| `more` | 项目和记录底部可各放一个“查看更多”链接。 |
| `labels`、`modules` | 自定义栏目短名、启用项和先后顺序。没有内容的栏目自动隐藏，首页空位显示游戏快捷入口。 |
| `meta` | `title`、`description` 和 `image` 用于浏览器元数据。只读取原始 HTML 的分享服务使用 `index.html` 中的通用游戏摘要。 |

中英文文案可用一个字符串共用，或用 `{ zh, en }` 分开填写。只填一种语言时，另一种沿用原文。链接使用完整的 HTTP、HTTPS 或 mailto 地址。文本按原文显示，不解析 HTML。

## 字段示例

以下均为虚构示例，可单独选取某一项的写法。

```js
window.portfolioContent = {
  home: {
    brand: 'Islands',
    title: 'Bellport',
    kicker: 'Player 01',
    tags: [{ label: { zh: '航海笔记', en: 'Ship logs' }, page: 'projects' }],
    link: 'studio',
  },
  identity: {
    name: { zh: '示例工作室', en: 'Example Studio' },
    affiliation: '风铃港',
    contacts: [{ id: 'studio', label: 'Studio', url: 'https://example.org/', icon: 'heart' }],
  },
  profile: {
    title: '潮汐观察员',
    paragraphs: ['我在港口记录每一次涨潮。'],
    sections: [{ title: '观察笔记', body: '整理海岸线的变化。', stack: '纸笔 · 望远镜' }],
  },
  projects: [
    { id: 'first', name: '纸上航线', summary: '手绘海图集。', detail: '负责观测和绘图。', badge: '团队作品' },
    {
      id: 'second', name: '候鸟日历', summary: '记录迁徙时间。', stack: 'JavaScript',
      url: 'https://example.org/birds', linkLabel: '阅读介绍', demo: 'https://example.org/demo',
      cover: 'summit', island: 'grove',
    },
  ],
  contributions: [
    { title: '港口展览', reference: '第一期', category: '展览', date: '夏季', summary: '展出航线图。' },
  ],
  labels: { contributions: { zh: '足迹', en: 'Log' } },
  modules: ['profile', 'projects', 'contributions'],
};
```

## 海岛与作品

当前 `connectGame: false`，海图与挑战不显示任何真实项目。只有在普通图鉴模式开启 `connectGame` 后才能关联。`cover` 只选封面，`island` 只决定是否在作品与该岛的挑战之间建立入口。两者可以不同，都可留空。多项作品关联同一座岛时，岛上展示排在第一的作品。已有六道游戏挑战的题目和解法不由项目名称决定。

| 编号 | 岛屿 | 封面 | 挑战 |
| --- | --- | --- | --- |
| `harbor` | 风铃港 | 图书馆 | 整理收信流程 |
| `grove` | 回声林 | 水晶洞 | 内存上限 |
| `ruins` | 潮汐遗迹 | 山间缆车 | 电梯调度 |
| `summit` | 星落峰 | 天文台 | 观测数据 |
| `beacon` | 灯塔之心 | 计算器 | 算式组合 |
| `voyage` | 逐星海 | 海浪 | 图表估读 |
