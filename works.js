// 公开的 GitHub 快照。stars 是仓库星数，sent / reply / merged 分别为投稿、首次外部回复和合并的 UTC 时间。
// 只保留事件时间及 PR 编号。地点和故事属于虚构的风铃港。
window.islandWorks = {
  asOf: '2026-12-13',
  projects: [
    {
      repo: 'github/spec-kit',
      artifact: 'chart',
      stars: 155360,
      location: {
        zh: '造船图室',
        en: 'The Chart Room',
      },
      story: {
        zh: '船还没下水，图纸上已经留好了十三盏灯的位置。信使又添了一个小方框。那是船尾的信箱。',
        en: 'Long before the launch, the plans showed thirteen lamps. Quetzal drew one more square, just big enough for a mailbox on the stern.',
      },
    },
    {
      repo: 'QwenLM/qwen-code',
      artifact: 'lantern',
      stars: 31338,
      location: {
        zh: '夜班工坊',
        en: 'The Night Workshop',
      },
      story: {
        zh: '夜里经过工坊，窗边总有两盏灯。一盏照着写字的人，另一盏跟着笔尖，走到天亮。',
        en: 'Two lamps burn in the workshop window. One shines on the writer. The other follows the tip of the pen until dawn.',
      },
    },
    {
      repo: 'libuv/libuv',
      artifact: 'bell',
      stars: 27375,
      location: {
        zh: '百铃驿站',
        en: 'The Bell Exchange',
      },
      story: {
        zh: '屋檐下挂着一百只铜铃。信使刚想一扇窗一扇窗地问，三楼就传来叮的一声。',
        en: 'A hundred bells hang under the eaves. Just as Quetzal prepares to knock on every window, one rings on the third floor.',
      },
    },
    {
      repo: 'Minireel/HGhub',
      artifact: 'film',
      stars: 14004,
      location: {
        zh: '潮声放映室',
        en: 'The Tidal Cinema',
      },
      story: {
        zh: '放映员认得信使。灯一暗，银幕上的浪花正好接上了上回散场时的那一朵。',
        en: 'The projectionist remembers Quetzal. As the lamps go down, the very wave that hung in the air last time breaks on the sand.',
      },
    },
    {
      repo: 'shirou/gopsutil',
      artifact: 'gear',
      stars: 11950,
      location: {
        zh: '轮机舱',
        en: 'The Engine Room',
      },
      story: {
        zh: '值夜班的水獭把耳朵贴在甲板上。它听得出哪台轮机在打盹，哪台又偷偷多吃了一桶煤。',
        en: 'Pip presses an ear to the deck. He can tell which engine is dozing and which one has helped itself to another bucket of coal.',
      },
    },
    {
      repo: 'sparfenyuk/mcp-proxy',
      artifact: 'sail',
      stars: 2860,
      location: {
        zh: '雾中摆渡',
        en: 'The Fog Ferry',
      },
      story: {
        zh: '两岸的船工各说各的方言。摆渡人把一声早安运过河，回来时，船上多了两只热腾腾的包子。',
        en: 'The two banks speak different dialects. The ferryman carries a good morning across the river and brings back two steaming buns.',
      },
    },
    {
      repo: 'f/mcptools',
      artifact: 'key',
      stars: 1637,
      location: {
        zh: '万能钥匙铺',
        en: 'The Key Shop',
      },
      story: {
        zh: '师傅摇了摇钥匙串。风铃港有多少扇门，信使没数清，倒是听出了一首曲子。',
        en: 'The locksmith shakes a ring of keys. Quetzal loses count of the doors in Bellport, but makes out a tune.',
      },
    },
    {
      repo: 'ionelmc/pytest-benchmark',
      artifact: 'hourglass',
      stars: 1459,
      location: {
        zh: '潮汐计时台',
        en: 'The Tide Clock',
      },
      story: {
        zh: '小蟹跑完一圈，裁判又翻过沙漏。第十圈结束时，大家终于发现，跑得最快的那只一直是横着走的。',
        en: 'The judge turns the hourglass after every lap. Ten laps in, the crowd notices the fastest runner has been going sideways.',
      },
    },
    {
      repo: 'Thriftpy/thriftpy2',
      artifact: 'tea',
      stars: 594,
      location: {
        zh: '隔海茶馆',
        en: 'The Far Shore Tea House',
      },
      story: {
        zh: '信使在西岸点了一壶茶。等它飞到东岸，茶已经沏好了，连它不爱吃姜的事，伙计都知道。',
        en: 'Quetzal orders tea on the west bank. On the east bank a cup is waiting, and the server already knows to leave out the ginger.',
      },
    },
    {
      repo: 'DonIsaac/zlint',
      artifact: 'quill',
      stars: 325,
      location: {
        zh: '校样小屋',
        en: 'The Proofreader’s Hut',
      },
      story: {
        zh: '地图印好前，赤狐用尾巴扫过一遍。纸上少了一粒灰，海上也少了一座根本不存在的小岛。',
        en: 'Before the chart goes to press, a fox dusts it with her tail. A speck disappears from the page, along with an island that never existed.',
      },
    },
    {
      repo: 'glut23/webvtt-py',
      artifact: 'gull',
      stars: 238,
      location: {
        zh: '海鸥字幕社',
        en: 'The Gull Subtitlers',
      },
      story: {
        zh: '海鸥们抢着替默片配字幕。船长刚张开嘴，银幕下方就冒出一行字：「谁拿走了我的薯条？」',
        en: 'The gulls are captioning a silent film. The captain opens his beak. A line appears on screen. “Who stole my chips?”',
      },
    },
    {
      repo: 'ESSS/pytest-regressions',
      artifact: 'camera',
      stars: 223,
      location: {
        zh: '昨日照相馆',
        en: 'Yesterday’s Studio',
      },
      story: {
        zh: '每天退潮，店主会在同一块石头上拍照。两张底片叠在一起，有一只海星悄悄搬了家。',
        en: 'At low tide the photographer takes the same picture from the same rock. Hold two negatives together and you can see a starfish has moved house.',
      },
    },
    {
      repo: 'Unidata/cftime',
      artifact: 'calendar',
      stars: 100,
      location: {
        zh: '岛历局',
        en: 'The Calendar Office',
      },
      story: {
        zh: '这里有一本日历，每个月都过三十天。信使翻到二月三十日，里面还夹着一张生日请帖。',
        en: 'In one calendar every month lasts thirty days. Quetzal opens it to February 30 and finds a birthday invitation.',
      },
    },
    {
      repo: 'jinzhongjia/zig-analyzer',
      artifact: 'book',
      stars: 37,
      location: {
        zh: '半句书店',
        en: 'The Half-Sentence Bookshop',
      },
      story: {
        zh: '信使才说了半句书名，梯子已经沿着书架滑了出去。等它把话说完，书刚好落在翅膀上。',
        en: 'Halfway through the title, the ladder starts sliding along the shelves. The book lands in Quetzal’s wings just as the last word leaves his beak.',
      },
    },
    {
      repo: 'pvliesdonk/paperless-mcp',
      artifact: 'bottle',
      stars: 1,
      location: {
        zh: '瓶中档案馆',
        en: 'The Bottle Archive',
      },
      story: {
        zh: '一整面墙的玻璃瓶，里面装的都是信。信使只记得信纸有股橘子味，管理员还是找到了。',
        en: 'The wall is lined with bottles of letters. All Quetzal remembers is the scent of orange peel. The archivist finds it anyway.',
      },
    },
    {
      repo: 'pvliesdonk/fastmcp-pvl-core',
      artifact: 'stamp',
      stars: 1,
      location: {
        zh: '码头公所',
        en: 'The Harbor Office',
      },
      story: {
        zh: '盖章、领钥匙、在访客簿上留一根羽毛。第二天信使才知道，隔壁三座港口也认这枚小小的印章。',
        en: 'A stamp, a key and a feather in the guest book. The next day Quetzal learns that three neighboring ports recognize the same little seal.',
      },
    },
    {
      repo: 'quetzal-china/cgscope-mcp',
      artifact: 'gauge',
      own: true,
      name: 'CGS',
      stars: 0,
      location: {
        zh: '回声林的水尺',
        en: 'The Grove Gauge',
      },
      story: {
        zh: '信使在溪边钉了第一根水尺。沿着刻痕往上游走，它找到了那道只开了一半的闸门。今天，新水尺也钉好了。',
        en: 'Quetzal planted a gauge by the stream. Following the watermarks upstream led to a half-open sluice. Today a second gauge stands beside it.',
      },
    },
  ],
  letters: [
    {
      repo: 'QwenLM/qwen-code',
      number: 19864,
      sent: '2026-12-10T13:53:13Z',
      reply: '2026-12-10T14:46:33Z',
      merged: '2026-12-10T15:10:38Z',
    },
    {
      repo: 'Minireel/HGhub',
      number: 141,
      sent: '2026-12-10T13:36:41Z',
      reply: '2026-12-11T00:14:25Z',
      merged: '2026-12-11T00:30:29Z',
    },
    {
      repo: 'Minireel/HGhub',
      number: 139,
      sent: '2026-12-10T13:29:41Z',
      reply: '2026-12-11T00:06:42Z',
      merged: '2026-12-11T00:30:25Z',
    },
    {
      repo: 'libuv/libuv',
      number: 5507,
      sent: '2026-12-10T13:02:48Z',
      merged: '2026-12-10T18:11:08Z',
    },
    {
      repo: 'QwenLM/qwen-code',
      number: 19861,
      sent: '2026-12-10T12:56:27Z',
      reply: '2026-12-11T14:36:54Z',
    },
    {
      repo: 'shirou/gopsutil',
      number: 2256,
      sent: '2026-12-10T12:05:08Z',
    },
    {
      repo: 'ESSS/pytest-regressions',
      number: 276,
      sent: '2026-12-10T11:51:03Z',
      merged: '2026-12-11T15:22:48Z',
    },
    {
      repo: 'DonIsaac/zlint',
      number: 474,
      sent: '2026-12-10T11:35:54Z',
    },
    {
      repo: 'glut23/webvtt-py',
      number: 266,
      sent: '2026-12-10T11:32:02Z',
      reply: '2026-12-11T22:22:42Z',
      merged: '2026-12-12T13:56:58Z',
    },
    {
      repo: 'Unidata/cftime',
      number: 449,
      sent: '2026-12-10T11:30:20Z',
      merged: '2026-12-10T18:47:18Z',
    },
    {
      repo: 'libuv/libuv',
      number: 5506,
      sent: '2026-12-10T11:29:51Z',
      merged: '2026-12-10T18:13:27Z',
    },
    {
      repo: 'f/mcptools',
      number: 103,
      sent: '2026-12-10T11:29:09Z',
    },
    {
      repo: 'ionelmc/pytest-benchmark',
      number: 335,
      sent: '2026-12-10T11:26:20Z',
    },
    {
      repo: 'sparfenyuk/mcp-proxy',
      number: 358,
      sent: '2026-12-10T11:25:48Z',
    },
    {
      repo: 'pvliesdonk/paperless-mcp',
      number: 259,
      sent: '2026-12-10T08:06:01Z',
    },
    {
      repo: 'QwenLM/qwen-code',
      number: 19818,
      sent: '2026-12-10T08:03:04Z',
      reply: '2026-12-12T10:47:43Z',
    },
    {
      repo: 'pvliesdonk/fastmcp-pvl-core',
      number: 720,
      sent: '2026-12-10T07:50:52Z',
    },
    {
      repo: 'Thriftpy/thriftpy2',
      number: 426,
      sent: '2026-12-10T07:40:11Z',
    },
    {
      repo: 'Minireel/HGhub',
      number: 137,
      sent: '2026-12-10T07:39:35Z',
      reply: '2026-12-10T12:13:44Z',
      merged: '2026-12-10T12:21:52Z',
    },
    {
      repo: 'jinzhongjia/zig-analyzer',
      number: 586,
      sent: '2026-12-10T07:27:02Z',
      reply: '2026-12-11T02:25:32Z',
      merged: '2026-12-11T02:25:36Z',
    },
    {
      repo: 'Minireel/HGhub',
      number: 133,
      sent: '2026-12-10T04:41:46Z',
      reply: '2026-12-10T12:13:37Z',
      merged: '2026-12-10T12:21:47Z',
    },
    {
      repo: 'Thriftpy/thriftpy2',
      number: 424,
      sent: '2026-12-10T03:55:01Z',
    },
    {
      repo: 'github/spec-kit',
      number: 5804,
      sent: '2026-12-10T03:29:34Z',
    },
    {
      repo: 'github/spec-kit',
      number: 5801,
      sent: '2026-12-10T01:39:20Z',
      reply: '2026-12-11T20:19:19Z',
      merged: '2026-12-11T20:19:15Z',
    },
    {
      repo: 'github/spec-kit',
      number: 5799,
      sent: '2026-12-10T01:38:55Z',
    },
    {
      repo: 'github/spec-kit',
      number: 5798,
      sent: '2026-12-10T01:38:02Z',
    },
    {
      repo: 'jinzhongjia/zig-analyzer',
      number: 584,
      sent: '2026-12-09T16:04:05Z',
      reply: '2026-12-10T01:55:48Z',
      merged: '2026-12-10T02:11:43Z',
    },
    {
      repo: 'Thriftpy/thriftpy2',
      number: 422,
      sent: '2026-12-09T15:57:34Z',
    },
    {
      repo: 'Minireel/HGhub',
      number: 128,
      sent: '2026-12-09T15:53:18Z',
      reply: '2026-12-09T16:17:45Z',
      merged: '2026-12-10T01:43:33Z',
    },
  ],
};
