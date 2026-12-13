// Bilingual adventure text. Each pair is [简体中文, English].
// Letters stand on their own so the three outer islands can be visited in any order.
window.Legend = {
  cast: {
    otter: {
      name: ['水獭栗子', 'Pip the Otter'],
      talk: [
        '信使，昨夜风暴里塔灯灭了。十三条船，一条也没回来。去西边的林子、东边的遗迹和北面的山峰取三件信物吧，先去哪儿都行！',
        'Quetzal, the lamp went dark in the storm. Thirteen boats are still out. Fetch the relics from the western grove, eastern ruins and northern peak. Any order!',
      ],
      after: [
        '三件都齐了！东北角的灯塔就交给你啦。我再把十三根系船桩敲牢些，免得船回来了，码头跑了。',
        'All three! The lighthouse in the northeast is yours, Quetzal. I’ll nail down these thirteen posts. Can’t have the pier float off just as the boats get home.',
      ],
    },
    owl: {
      name: ['猫头鹰墨点', 'Inky the Owl'],
      talk: [
        '嘘，信使。我把昨夜的风声抄了三遍。照着回声依次敲响三座火盆，风铃就会应你。第一声从北边来。',
        'Hush, Quetzal. I wrote down last night’s wind. Echo its tune on the three braziers and the Wind Bell will answer. The first note came from the north.',
      ],
      after: [
        '好听！明天就把这三声写进谱子。你说还有一声低低的长音？咳，那是我的肚子。',
        'Beautiful! I’ll set those three notes to music tomorrow. You heard a low rumble at the end? Ahem. My stomach.',
      ],
    },
    tortoise: {
      name: ['海龟石伯', 'Old Flint the Turtle'],
      talk: [
        '我小时候，这儿还在海底呢。把两块石头各推到一枚菱形印记上，潮镜就会浮出来。慢慢推，石头可拽不回来。',
        'This place was underwater when I was a hatchling. Push a stone onto each diamond mark to raise the Tide Lens. Easy now. You can’t pull a stone.',
      ],
      after: [
        '镜子里那弯新月，看见了吗？把镜子转一转。那是风暴留下的沙洲，船得从它背后绕过去。',
        'See that crescent moon in the lens? Give it a turn. That’s the sandbar the storm left us. Boats will have to sail around the far side.',
      ],
    },
    fox: {
      name: ['赤狐柚枝', 'Yuzu the Fox'],
      talk: [
        '来找星羽的？它爱追太阳。去日出那头，沿着罗盘顺时针转一圈，挨个点亮四座火盆。看好脚下，别踩我尾巴！',
        'After the Star Plume? It chases the sun. Start at sunrise and light the four braziers clockwise around the compass. Mind my tail!',
      ],
      after: [
        '风明明往东吹，羽尖却指着北。拿它领航倒是好用，就是梳尾巴的时候有点费劲。',
        'The wind blows east, but the tip of that plume points north. Lovely for navigation. Awkward for combing a tail.',
      ],
    },
    gull: {
      name: ['守塔鸥芦白', 'Reed the Keeper'],
      talk: [
        '信使，带着三件信物，踏过西边的风、东边的潮，最后是北方的星。等三块石板都亮了，去碰一碰灯芯。',
        'Quetzal, carry the relics over the west wind, the east tide, then the north star. Once all three tiles glow, touch the wick.',
      ],
      after: [
        '一盏，两盏……十三盏！船都回了灯号。信使，我守了三十年的塔，头一回见大海给我写信。',
        'One, two… thirteen! Every boat flashed back. Thirty years I’ve kept this light, Quetzal, and this is the first letter the sea has ever written me.',
      ],
    },
  },
  letters: {
    harbor: {
      name: ['一封没晾干的信', 'Still Wet'],
      body: [
        '芦白，风暴把沙洲挪了窝。我往老航道里扎了个猛子，一头撞进沙里。快把灯转开！——栗子',
        'Reed, the storm moved the sandbar. I dove into the old channel and came up with a nose full of sand. Turn the beam away! — Pip',
      ],
    },
    grove: {
      name: ['夹在乐谱里的信', 'Between the Staves'],
      body: [
        '芦白，昨夜林子里回荡着十三声船笛，一声也没少。风铃认得每艘船的调子，带它上塔，就能听出他们在哪儿。——墨点',
        'Reed, thirteen foghorns echoed through the grove last night. All thirteen! The Wind Bell knows each tune. Up in the tower it can tell you where they are. — Inky',
      ],
    },
    ruins: {
      name: ['绕过月牙的盐线', 'A Line of Salt'],
      body: [
        '芦白，顺着这张纸上的盐渍看。绕过月牙的那道弯，就是我游过的新水道。把它映进潮镜，灯光就能拐个弯。——石伯',
        'Reed, follow the salt stain on this page. That curve around the crescent is the new channel I swam. Trace it on the Tide Lens to bend the beam. — Flint',
      ],
    },
    summit: {
      name: ['沾着松脂的信', 'Sealed with Pine Sap'],
      body: [
        '芦白，今夜云厚，看不到北星。把星羽搁在镜框上，等羽尖停稳了，你就知道石伯的海图该朝哪边摆。——柚枝',
        'Reed, clouds hide the north star tonight. Lay the Star Plume on the rim of the lens. When its tip settles, you’ll know which way to turn Flint’s chart. — Yuzu',
      ],
    },
    beacon: {
      name: ['留给信使的回信', 'For the Courier'],
      body: [
        '信使，是我亲手熄了灯。它还照着旧航道，再亮一刻，就要把船引上沙洲。谢谢你穿过风暴，把一条新路送到我手里。——芦白',
        'Quetzal, I put out the light myself. It still pointed down the old channel. One more flash might have run them aground. You brought me a new way home. — Reed',
      ],
    },
  },
  hints: {
    harbor: [
      [
        '广场上有只水獭，一遍遍数着空荡荡的系船桩。',
        'An otter in the square keeps counting the empty mooring posts.',
      ],
      [
        '找栗子聊聊。西码头、东码头和北边的山路，各通往一件信物。',
        'Talk to Pip. The west pier, the east pier and the northern trail each lead to a relic.',
      ],
      [
        '去回声林取风铃、潮汐遗迹取潮镜、星落峰取星羽。集齐后，从港口东北角进入灯塔。',
        'Get the Wind Bell in Echo Grove, Tide Lens in Tidal Ruins and Star Plume on Starfall Peak. Enter the lighthouse in northeast Bellport.',
      ],
    ],
    grove: [
      [
        '风越过树梢，先在最靠北的那座桥边歇脚。',
        'The wind brushes the treetops and rests by the northernmost bridge first.',
      ],
      [
        '北边先响，西岸回声，最后一声落在林子东南角。',
        'The north calls, the west bank answers, and the final echo lands in the southeast.',
      ],
      [
        '依次敲响火盆 2 → 1 → 3，先北，再西，最后东南。',
        'Strike the braziers in order 2 → 1 → 3. North, west, southeast.',
      ],
    ],
    ruins: [
      [
        '两枚菱纹是一双脚印。要两只脚都踩实了，镜面才会浮上来。',
        'The two diamonds are footprints. Only when both carry weight will the lens rise.',
      ],
      [
        '绕到石头背后再推。左石先往北，右石先往东。卡住时可以重置。',
        'Get behind each stone. Push the left one north first and the right one east first. Reset if you get stuck.',
      ],
      [
        '从初始位置，左石向上推两格，再向右两格。右石向右推两格，再向下两格。',
        'From reset, push the left stone up twice, then right twice. Push the right stone right twice, then down twice.',
      ],
    ],
    summit: [
      [
        '追着太阳跑的羽毛，清晨会从哪儿起飞？',
        'If a feather chases the sun, where does its journey begin at dawn?',
      ],
      [
        '把峰顶当作罗盘。从东方出发，沿时针的方向点火。',
        'Picture the peak as a compass. Begin in the east and light the fires clockwise.',
      ],
      [
        '依次点亮东、南、西、北四座火盆，也就是右、下、左、上。',
        'Light the braziers east, south, west, north. That’s right, down, left, up.',
      ],
    ],
    beacon: [
      [
        '风铃先报信，潮镜再描路，星羽最后定方向。',
        'First the bell calls, then the lens traces the route. The plume sets the bearing last.',
      ],
      [
        '从左翼走到右翼，再去北边。让三件信物各有归处。',
        'Cross from the left wing to the right wing, then head north. A resting place for each relic.',
      ],
      [
        '依次踩亮西、东、北三块石板。回到中央，靠近灯芯并与它互动。',
        'Step on the west, east and north tiles in that order. Return to the center and interact with the lamp.',
      ],
    ],
  },
  rumors: [
    [
      '栗子坚称港里有十四条船。大伙儿数了半天，才发现他把午饭盒也算上了。',
      'Pip insists the harbor has fourteen boats. Took us all morning to realize he was counting his lunchbox.',
    ],
    [
      '港口西南边停着一艘白帆船。去逐星海兜一圈，看看你能多快捞齐五颗星。',
      'A white sail waits at the southwest dock. How fast can you gather all five stars on the Starwake Sea?',
    ],
    [
      '钓鱼时别盯着水面叹气。港里的鱼会读唇语，听得懂“怎么还不上钩”。',
      'Try not to sigh when you fish. The fish here read lips, and they know exactly what “any day now” means.',
    ],
    [
      '五只金边箱子，五封旧信。连灯塔之心都藏了一封。',
      'Five gold-trimmed chests, five old letters. Even the Beacon Core hides one.',
    ],
    [
      '昨天有人问我，岛上的代码难题能不能先跳过？当然。船长到现在还在掰着脚趾算呢。',
      'Can you skip the coding challenges? Of course. Our captain is still counting on his toes.',
    ],
    [
      '点一下远处，信使会自己找路。也可以直接点居民，轻点儿，墨点怕痒。',
      'Tap a distant spot and Quetzal will find a path. You can tap a villager too. Gently, though. Inky’s ticklish.',
    ],
  ],
};
