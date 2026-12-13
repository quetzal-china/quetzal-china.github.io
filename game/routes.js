// Each delivery can be made independently. Coordinates are zero-based pickup tiles.
window.CourierRoutes = [
  {
    id: 'harbor',
    kind: 'parcel',
    x: 3,
    y: 4,
    recipient: 'owl',
    title: ['空下的两拍', 'Two Beats of Silence'],
    item: ['船笛谱', 'Foghorn Score'],
    clue: [
      '风铃港旅店往西，树下的花丛旁露出一角牛皮纸。',
      'West of the inn in Bellport, brown paper peeks out beside the flowers under a tree.',
    ],
    found: [
      '十三支船笛的合奏谱，末尾空了两拍。送去回声林给墨点听听。',
      'A score for thirteen foghorns, with two beats left blank at the end. Take it to Inky in Echo Grove.',
    ],
    thanks: [
      '这两拍空得好！最小那条船的笛声细，得等大船的回音散了，才听得见。信使，咱们再听一遍。',
      'Oh, that pause! The smallest boat has such a soft whistle. You only hear it once the big horns fade. Listen again, Quetzal.',
    ],
  },
  {
    id: 'grove',
    kind: 'shell',
    x: 4,
    y: 16,
    recipient: 'tortoise',
    title: ['头一回过海', 'First Crossing'],
    item: ['刻纹贝', 'Carved Shell'],
    clue: [
      '顺着回声林西岸一直往南走，树后藏着一弯小沙滩。',
      'Follow the west bank of Echo Grove south to a tiny beach tucked behind the trees.',
    ],
    found: [
      '贝壳上刻着一只歪歪扭扭的小龟。带去潮汐遗迹，问问石伯。',
      'Someone scratched a little crooked turtle into this shell. Ask Old Flint in the Tidal Ruins.',
    ],
    thanks: [
      '哎呀，刻的是我。那年娘拿这片贝壳比着我的背，沿着边儿刻了一圈。我头一回过海，就这么丁点儿大。',
      'Why, that’s me. Mother held this shell against my back and traced the edges. I was just that small the first time I crossed the sea.',
    ],
  },
  {
    id: 'ruins',
    kind: 'bottle',
    x: 17,
    y: 16,
    recipient: 'fox',
    title: ['山巅听潮', 'High Tide on the Peak'],
    item: ['潮声瓶', 'Bottled Tide'],
    clue: [
      '从潮汐遗迹南墙的缺口出去，石路尽头的沙滩上有东西闪光。',
      'Slip through the south wall of the Tidal Ruins. Something glints on the beach at the end of the stone path.',
    ],
    found: [
      '拧开瓶塞，海浪拍了拍耳朵。瓶签上写着「星落峰，柚枝收」。',
      'Uncork it and a wave laps at your ear. The label reads “For Yuzu, Starfall Peak.”',
    ],
    thanks: [
      '嘘……浪头退下去，松涛正好接上。下回我也要装一瓶山风，寄给海。',
      'Shh… the pines pick up right where the waves leave off. Next time I’ll bottle some mountain wind and mail it to the sea.',
    ],
  },
  {
    id: 'summit',
    kind: 'sprout',
    x: 5,
    y: 3,
    recipient: 'gull',
    title: ['窗台上的森林', 'A Windowsill Forest'],
    item: ['小松苗', 'Pine Seedling'],
    clue: [
      '星落峰西北角，两块并排的灰石背后，有一抹嫩绿。',
      'Look behind the twin gray rocks in the northwest corner of Starfall Peak for a hint of green.',
    ],
    found: [
      '松苗上系着张纸条。「给灯塔之心的芦白。每天一小口淡水，别浇海水。」',
      'A note tied to the pine reads “For Reed in the Beacon Core. One sip of fresh water a day. No seawater!”',
    ],
    thanks: [
      '三十年来，交班时我只说一句「看好灯」。明早总算能添一句了。「劳驾，也替我照看一下这片森林。」',
      'For thirty years I’ve ended my watch with “Mind the light.” Tomorrow I get to add, “And please look after my forest.”',
    ],
  },
  {
    id: 'beacon',
    kind: 'shard',
    x: 7,
    y: 12,
    recipient: 'otter',
    title: ['第十四条船', 'The Fourteenth Boat'],
    item: ['蓝琉璃', 'Blue Glass'],
    clue: [
      '灯塔之心西南角，石柱和塔墙之间，藏着一小片蓝。',
      'In the southwest corner of the Beacon Core, look for a fleck of blue between the pillar and the wall.',
    ],
    found: [
      '这片琉璃像一面小帆，哪条船用得上呢？拿去风铃港问问栗子。',
      'This bit of glass looks like a tiny sail. What boat could use it? Ask Pip in Bellport.',
    ],
    thanks: [
      '别笑，我的午饭盒真能下水！插上这面帆，风铃港就有十四条船了。第十四条，就叫它「午餐号」吧。',
      'Don’t laugh, my lunchbox really floats! With this sail, Bellport has fourteen boats. Let’s call the fourteenth one the Lunchbox.',
    ],
  },
];
