// An append-only catalogue. IDs are local to each island: append new rows to
// the end of a group so older postcards keep their original identifiers.
(() => {
  'use strict';

  const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  const count = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  const all = (object, ids) => ids.every((key) => object[key] === true);
  const regions = ['harbor', 'grove', 'ruins', 'summit', 'beacon'];

  function collect() {
    const { t, read } = window.site;
    const cards = [];
    function group(place, rows) {
      rows.forEach(([test, motif, zh, en, clue, hint], i) => {
        cards.push({
          id: place + '-' + (i + 1),
          group: place,
          title: t(zh, en),
          desc: t(clue, hint),
          unlocked: !!test,
          motif,
        });
      });
    }
    // Read from the active profile only. Never migrate, initialise or write a slot.
    let old = read('save1', {});
    if (typeof old === 'string') {
      try {
        old = JSON.parse(old);
      } catch {
        old = {};
      }
    }
    const game = record(old);
    const bag = record(game.bag),
      visited = record(game.visited),
      done = record(game.done);
    const greeted = record(game.greeted),
      mail = record(game.letters),
      trials = record(game.challenges);
    const bay = record(game.bay),
      gifts = record(bay.gifts);
    const guild = record(game.courier),
      delivered = record(guild.delivered),
      found = record(guild.found);
    const sent = regions.filter((key) => delivered[key] === true).length;
    const picked = (id) => found[id] === true || delivered[id] === true;
    const lit = done.beacon === true || gifts.lamp === true;
    const bell = lit || done.grove === true || bag.bell === true;
    const lens = lit || done.ruins === true || bag.lens === true;
    const plume = lit || done.summit === true || bag.feather === true;
    const goldenKey = bag.key === true || gifts.puzzle === true || all(trials, [...regions, 'voyage']);
    const voyage = read('voyage.best.v1', 0);
    const best = Number.isFinite(voyage) && voyage > 0 ? voyage : Infinity;
    const stars = done.voyage === true || bag.star === true || best !== Infinity || gifts.voyage === true;
    const pair = game.blocks;
    const onPad =
      Array.isArray(pair) &&
      pair.some((p) => Array.isArray(p) && ((p[0] === 17 && p[1] === 5) || (p[0] === 21 && p[1] === 12)));
    const seals = record(game.seq).beacon;

    // Rows that start with false need an action that legacy saves never recorded.
    // Inn, homecoming, festival and radio controllers supply those events through
    // IslandTrips.award. The trip ledger merges them after collect() returns.
    group('harbor', [
      [
        visited.harbor === true || game.started === true,
        'boat',
        '第一趟渡船',
        'First Ferry',
        '在风铃港踏上冒险的第一块石板。',
        'Begin an adventure on the cobbles of Bellport.',
      ],
      [
        greeted.otter === true,
        'otter',
        '空泊位',
        'Empty Berths',
        '到广场听水獭栗子数一数归船。',
        'Meet Pip the otter in the square and count the boats.',
      ],
      [
        mail.harbor === true,
        'mail',
        '没晾干的信',
        'Still Wet',
        '打开风铃港东南海滩的金边箱子。',
        'Find the letter in the chest on Bellport’s southeast beach.',
      ],
      [
        bag.boots === true,
        'boots',
        '一双快靴',
        'Swift Boots',
        '穿上港口宝箱里那双沾着海盐的靴子。',
        'Find the salt-speckled boots in Bellport’s chest.',
      ],
      [
        bag.flower === true,
        'flower',
        '雏菊书签',
        'Daisy Bookmark',
        '在港口西边的草地拾一朵雏菊。',
        'Pick a daisy on the western side of the harbor.',
      ],
      [
        count(game.rumor) > 0,
        'meal',
        '旅店的耳语',
        'Inn Gossip',
        '到听潮旅店，听掌柜讲一则传闻。',
        'Hear a rumor at the Low Tide Inn.',
      ],
      [
        count(game.rumor) >= 6,
        'book',
        '听潮夜话',
        'Six Inn Tales',
        '在听潮旅店听满六则传闻。',
        'Stay at the inn for six different tales.',
      ],
      [
        trials.harbor === true || goldenKey,
        'mail',
        '收信箱',
        'The Inbox',
        '完成风铃港挑战，把来信整理进手账。',
        'Complete the Bellport inbox trial.',
      ],
      [
        goldenKey,
        'key',
        '金钥匙',
        'Golden Key',
        '解开六座岛上的全部代码挑战。',
        'Solve all six island code trials.',
      ],
      [
        all(mail, regions),
        'spellbook',
        '五封旧信',
        'Five Old Letters',
        '在五只金边宝箱里收齐旧信。',
        'Collect the letters from all five gold-trimmed chests.',
      ],
      [
        false,
        'tea',
        '续一杯茶',
        'One More Cup',
        '在听潮旅店点一杯热茶。',
        'Order a cup of tea at the Low Tide Inn.',
      ],
      [
        false,
        'cat',
        '盐花的呼噜',
        'Flake’s Purr',
        '在听潮旅店摸摸打盹的店猫盐花。',
        'Pet Flake, the sleepy cat at the inn.',
      ],
    ]);
    group('grove', [
      [
        visited.grove === true || bell || mail.grove === true || picked('grove'),
        'pine',
        '林间木桥',
        'Into the Grove',
        '从风铃港前往回声林。',
        'Make your way to Echo Grove.',
      ],
      [
        greeted.owl === true,
        'owl',
        '墨点的曲谱',
        'Inky’s Score',
        '听猫头鹰墨点讲一讲昨夜的风声。',
        'Ask Inky the owl about last night’s wind.',
      ],
      [
        mail.grove === true,
        'mail',
        '乐谱里的信',
        'Between the Staves',
        '翻开回声林西北角宝箱里的乐谱。',
        'Find the letter in the northwest chest in Echo Grove.',
      ],
      [
        bell,
        'bell',
        '风铃',
        'Wind Bell',
        '让三座火盆依次应和，找回风铃。',
        'Echo the braziers in order to reclaim the Wind Bell.',
      ],
      [
        trials.grove === true || goldenKey,
        'crystal',
        '林中迷阵',
        'Forest Maze',
        '完成回声林的内存迷阵挑战。',
        'Solve the memory maze in Echo Grove.',
      ],
    ]);
    group('ruins', [
      [
        visited.ruins === true || lens || mail.ruins === true || picked('ruins'),
        'shell',
        '退潮时分',
        'Low Tide',
        '沿东码头前往潮汐遗迹。',
        'Visit the Tidal Ruins east of Bellport.',
      ],
      [
        greeted.tortoise === true,
        'turtle',
        '海底的往事',
        'Below the Sea',
        '和海龟石伯聊聊他小时候的海底。',
        'Talk to Old Flint about the sea of his childhood.',
      ],
      [
        mail.ruins === true,
        'mail',
        '月牙盐线',
        'Salt Crescent',
        '在遗迹东面找出那封带盐渍的信。',
        'Open the eastern chest in the ruins for a salt-stained letter.',
      ],
      [
        lens,
        'lens',
        '潮镜',
        'Tide Lens',
        '让两块石头各压住一枚菱纹，取回潮镜。',
        'Rest one stone on each seal to raise the Tide Lens.',
      ],
      [
        trials.ruins === true || goldenKey,
        'crate',
        '古老升降梯',
        'Ancient Lift',
        '解开潮汐遗迹的升降梯挑战。',
        'Complete the lift trial in the Tidal Ruins.',
      ],
      [
        lens || onPad,
        'rune',
        '第一枚菱纹',
        'First Seal',
        '把遗迹里的一块石头推上菱形地砖。',
        'Push a stone onto a diamond tile in the ruins.',
      ],
    ]);
    group('summit', [
      [
        visited.summit === true || plume || mail.summit === true || picked('summit'),
        'snow',
        '云层之上',
        'Above the Clouds',
        '登上风铃港北边的星落峰。',
        'Climb Starfall Peak north of Bellport.',
      ],
      [
        greeted.fox === true,
        'fox',
        '赤狐的尾巴',
        'Fox Tail',
        '在山道旁和赤狐柚枝打个招呼。',
        'Say hello to Yuzu the fox on the mountain trail.',
      ],
      [
        mail.summit === true,
        'mail',
        '松脂封缄',
        'Pine Resin',
        '在星落峰东边找到带松脂香的信。',
        'Find the resin-scented letter east of the summit.',
      ],
      [
        plume,
        'feather',
        '星羽',
        'Star Plume',
        '循着太阳的脚步点亮四座火盆。',
        'Light four braziers by following the sun.',
      ],
      [
        trials.summit === true || goldenKey,
        'compass',
        '峰顶观测簿',
        'Wind Log',
        '完成星落峰的观测簿挑战。',
        'Complete the wind log trial on Starfall Peak.',
      ],
    ]);
    group('beacon', [
      [
        visited.beacon === true || lit || mail.beacon === true || picked('beacon'),
        'tower',
        '推开塔门',
        'Tower Door',
        '带齐三件信物，走进灯塔之心。',
        'Take all three relics into the Beacon Core.',
      ],
      [
        greeted.gull === true,
        'gull',
        '守塔的芦白',
        'The Keeper',
        '在灯塔之心听芦白说起那场风暴。',
        'Talk to Reed the keeper in the Beacon Core.',
      ],
      [
        mail.beacon === true,
        'letter',
        '给信使的回信',
        'For the Courier',
        '打开灯塔东侧的宝箱，读芦白的回信。',
        'Read Reed’s reply in the tower’s eastern chest.',
      ],
      [
        trials.beacon === true || goldenKey,
        'flame',
        '灯芯的算式',
        'Lantern Formula',
        '完成灯塔之心的算式挑战。',
        'Complete the lamp formula trial in the tower.',
      ],
      [
        lit || (Array.isArray(seals) && seals[0] === 1 && seals[1] === 3 && seals[2] === 2),
        'rune',
        '三印归位',
        'Three Seals',
        '依次踩亮灯塔中的三块石板。',
        'Light the three floor seals in the correct order.',
      ],
      [
        lit,
        'lamp',
        '十三盏渔火',
        'Thirteen Lanterns',
        '点亮灯芯，让十三艘渔船找到回家的路。',
        'Light the beacon to guide all thirteen boats home.',
      ],
      [
        bell && lens && plume,
        'compass',
        '一条新航道',
        'New Channel',
        '收齐风铃、潮镜和星羽三件信物。',
        'Gather the Wind Bell, Tide Lens and Star Plume.',
      ],
      [
        false,
        'fireworks',
        '灯火之外',
        'Sky Flowers',
        '在渔船归港的尾声，亲手点亮一朵烟花。',
        'Set off a firework during the homecoming scene.',
      ],
    ]);

    const built = record(bay.built),
      farm = record(bay.farm),
      cave = record(bay.cave);
    const fair = record(bay.festival),
      market = record(bay.market),
      home = record(bay.cottage);
    const owned = record(home.owned),
      depth = Math.max(count(cave.deepest), count(record(cave.run).level));
    const order = (i) => count(market.delivered?.[i]);
    const table = [0, 1, 2];
    group('bay', [
      [
        gifts.welcome === true,
        'shell',
        '越过海峡',
        'Across the Strait',
        '来到月栖湾，收下第一袋贝币。',
        'Visit Moonwake Bay and collect your welcome shells.',
      ],
      [
        count(farm.day) > 0,
        'leaf',
        '田埂上的风',
        'Sea Breeze',
        '走进月栖湾的星灯田。',
        'Visit Lamp Farm in Moonwake Bay.',
      ],
      [
        count(farm.bouquets) > 0,
        'flower',
        '花开四角',
        'Crossbloom',
        '灯莓和海麻交错种成方阵，等四角同熟再采。',
        'Harvest a ripe two-by-two checkerboard of berries and flax.',
      ],
      [
        count(farm.day) >= 17,
        'sun',
        '又见春天',
        'Spring Again',
        '在星灯田度过四季，迎来第十七天。',
        'See all four seasons and reach day 17 on the farm.',
      ],
      [
        count(cave.runs) > 0,
        'lamp',
        '井口的光',
        'Pit Lamp',
        '带上矿灯，第一次走进月晶矿洞。',
        'Take a lamp into the Moon Mine.',
      ],
      [
        depth >= 2,
        'rock',
        '第二层的风',
        'Deep Air',
        '沿矿梯走下月晶矿洞第二层。',
        'Take a ladder to the second mine level.',
      ],
      [
        depth >= 3,
        'gem',
        '三层月色',
        'Buried Moon',
        '带着矿灯抵达矿洞第三层。',
        'Follow the lamplight down to the third level.',
      ],
      [
        count(cave.completed) > 0,
        'crate',
        '月心宝箱',
        'Moonheart',
        '把第三层的月心宝箱带回地面。',
        'Bring the Moonheart chest back from level three.',
      ],
      [
        count(market.sold) > 0,
        'pouch',
        '散货小摊',
        'First Sale',
        '在潮汐集市卖出第一份散货。',
        'Sell loose goods at the Tide Market.',
      ],
      [
        table.every((i) => count(market.talks?.[i]) > 0),
        'note',
        '赶集日',
        'Market Voices',
        '在集市和三位摊主都聊过天。',
        'Chat with all three market vendors.',
      ],
      [
        order(0) > 0,
        'apple',
        '果酱里的海盐',
        'Salted Jam',
        '替柚枝备好一单熬果酱的材料。',
        'Fill a jam order for Yuzu.',
      ],
      [
        order(1) > 0,
        'boat',
        '新帆',
        'New Sail',
        '给织帆匠潮生送去一单货物。',
        'Deliver an order to Cove the sailmaker.',
      ],
      [
        order(2) > 0,
        'crystal',
        '石头里的海',
        'Sea in a Stone',
        '为望舒完成一张琢石订单。',
        'Fill an order for Luna the gem cutter.',
      ],
      [
        count(market.swaps) > 0,
        'gem',
        '以物易物',
        'Barter',
        '在潮汐集市跟摊主换一枚月晶。',
        'Barter with a vendor for a moonstone.',
      ],
      [
        table.every((i) => order(i) >= 5),
        'heart',
        '老主顾',
        'Old Friends',
        '把三位摊主的情谊都升到五颗心。',
        'Reach five hearts with every vendor.',
      ],
      [
        built.mill === true,
        'windmill',
        '水爬上坡啦',
        'Water Uphill',
        '修好山坡风车，给坡顶的田地送水。',
        'Repair the Hilltop Windmill to water the upper fields.',
      ],
      [
        built.bridge === true,
        'bridge',
        '近路',
        'Shortcut',
        '在修造铺接好断开的临海栈桥。',
        'Mend the Sea Trestle at the workshop.',
      ],
      [
        built.arch === true,
        'flag',
        '又开市啦',
        'Open Again',
        '把潮汐集市的牌楼重新立起来。',
        'Rebuild the arch at the market entrance.',
      ],
      [
        built.lantern === true,
        'lamp',
        '隔海的请帖',
        'An Invitation',
        '修好团圆天灯，向对岸发出灯号。',
        'Restore the Reunion Lantern to signal across the bay.',
      ],
      [
        fair.won === true,
        'star',
        '万灯归海',
        'Sea of Light',
        '奏完星灯节的三段灯谱，坐下吃顿团圆饭。',
        'Finish all three lantern verses and join the feast.',
      ],
      [
        count(fair.highScore) === 120,
        'chord',
        '一拍不差',
        'Perfect Rhythm',
        '在星灯节一音不差地拿到一百二十分。',
        'Play a perfect 120-point Lantern Fair performance.',
      ],
      ...[
        [
          'tree',
          'tree',
          '窗前的橘子',
          'Tangerines',
          '给海边小屋买一棵橘子树。',
          'Buy a tangerine tree for the cottage.',
        ],
        [
          'chest',
          'crate',
          '船长的行李',
          'Sea Trunk',
          '为小屋添置船长行李箱。',
          'Buy the captain’s chest for the cottage.',
        ],
        [
          'radio',
          'disc',
          '壳里的乐队',
          'Shell Band',
          '买下海边小屋的贝壳唱机。',
          'Buy a shell gramophone for your cottage.',
        ],
        ['scope', 'lens', '远望', 'Stargazer', '为小屋添置一架观星镜。', 'Buy a telescope for the cottage.'],
        [
          'piano',
          'piano',
          '胡桃木琴声',
          'Walnut Waltz',
          '把胡桃木钢琴买回海边小屋。',
          'Buy the walnut piano for your cottage.',
        ],
        [
          'aquarium',
          'coral',
          '一窗珊瑚',
          'Coral Window',
          '为海边小屋买下珊瑚鱼缸。',
          'Buy a reef tank for your cottage.',
        ],
      ].map(([key, ...entry]) => [owned[key] === true, ...entry]),
      [
        all(gifts, ['welcome', 'courier', 'voyage', 'fishing', 'lamp', 'puzzle', 'stamps']),
        'pouch',
        '七份心意',
        'Seven Gifts',
        '带着各处的好消息，在月栖湾收齐七份礼物。',
        'Carry good news to Moonwake Bay and receive all seven gifts.',
      ],
      [
        all(owned, ['tree', 'chest', 'radio', 'scope', 'piano', 'aquarium']),
        'key',
        '安家落户',
        'Home at Last',
        '在小屋里集齐六件用贝币买的家具。',
        'Collect all six cottage furnishings sold for shells.',
      ],
      [
        false,
        'fireworks',
        '长桌上的烟花',
        'After Supper',
        '奏完星灯谱，轻点夜空放一朵烟花。',
        'Tap the sky after the last festival verse for a firework.',
      ],
    ]);
    group('voyage', [
      [
        visited.voyage === true || stars,
        'boat',
        '白帆出港',
        'White Sails',
        '乘小船前往逐星海。',
        'Set sail for the Starwake Sea.',
      ],
      [
        stars,
        'star',
        '一袋星砂',
        'Stardust',
        '在一次航行里收齐落海的五颗星。',
        'Gather all five stars in a single voyage.',
      ],
      [
        best <= 30,
        'clock',
        '顺风',
        'Fair Wind',
        '三十秒内驾船捞齐五颗星。',
        'Collect five stars in 30 seconds or less.',
      ],
      [
        best <= 15,
        'compass',
        '追上海鸥',
        'Race a Gull',
        '十五秒内驾船捞齐五颗星。',
        'Collect five stars in 15 seconds or less.',
      ],
      [
        trials.voyage === true || goldenKey,
        'rune',
        '涨潮之前',
        'Before High Tide',
        '完成逐星海的潮位图挑战。',
        'Complete the tide chart trial at sea.',
      ],
    ]);
    const log = record(read('fish.v1', {}));
    const species = [
      [
        'citrus',
        15,
        31,
        'fish',
        '橘灯鲷',
        'Citrus Snapper',
        '钓起一尾鳞片像橘灯的鲷鱼。',
        'Catch a snapper with lantern-bright scales.',
      ],
      [
        'sail',
        22,
        49,
        'sailfin',
        '纸帆鱼',
        'Paper Sailfin',
        '钓起一尾带着蓝帆的鱼。',
        'Catch a fish with a little blue sail.',
      ],
      [
        'chime',
        7,
        18,
        'puffer',
        '风铃鲀',
        'Chime Puffer',
        '把藏着钟声的风铃鲀钓上岸。',
        'Land a puffer with a bell in its belly.',
      ],
      [
        'mint',
        34,
        80,
        'ray',
        '薄荷鳐',
        'Mint Ray',
        '钓起一片薄荷色的浪花。',
        'Catch the ray beneath the mint-green waves.',
      ],
      [
        'ribbon',
        13,
        29,
        'ribbon',
        '晚霞绸',
        'Sunset Ribbon',
        '钓起一尾尾巴像晚霞的鱼。',
        'Catch a fish wearing a ribbon of sunset.',
      ],
      [
        'star',
        12,
        26,
        'angler',
        '星屑灯鱼',
        'Starfall Angler',
        '钓起头顶有一颗星的鱼。',
        'Land an angler with a star on its head.',
      ],
    ];
    let total = 0,
      longest = 0,
      kinds = 0;
    const full = done.fish === true || gifts.fishing === true;
    const catches = species.map(([key, min, max, ...entry]) => {
      const { best, count: n } = record(log[key]);
      const ok = count(n) > 0 && Number.isInteger(best) && min <= best && best <= max;
      if (ok) {
        total += n;
        longest = Math.max(longest, best);
        kinds++;
      }
      return [ok || full, ...entry];
    });
    group('fish', [
      ...catches,
      [
        full || kinds === 6,
        'spellbook',
        '六页鱼谱',
        'Field Guide',
        '在南码头钓遍六种鱼。',
        'Complete all six entries in the fishing guide.',
      ],
      [
        total >= 10,
        'shell',
        '十次起竿',
        'Ten Catches',
        '在码头累计钓起十尾鱼。',
        'Land ten fish at the pier.',
      ],
      [
        longest >= 60,
        'pearl',
        '大浪花',
        'Big Splash',
        '钓起一尾至少六十厘米长的鱼。',
        'Catch a fish at least 60 cm long.',
      ],
    ]);
    const sky = record(read('sky1', {}));
    const sealed = gifts.stamps === true;
    group('sky', [
      [
        sky.day === true || sealed,
        'sun',
        '漂流瓶',
        'Sea Glass',
        '晴天，在首页的海边寻找漂流瓶。',
        'Find the bottle on the sunny title screen.',
      ],
      [
        sky.sunset === true || sealed,
        'leaf',
        '留夏叶',
        'Summer’s Last Leaf',
        '让首页的夕阳照出树梢上的金叶。',
        'Find the golden leaf on the sunset title screen.',
      ],
      [
        sky.night === true || sealed,
        'constellation',
        '小鱼座',
        'The Little Fish',
        '在首页的星夜里找到小鱼座。',
        'Find the little fish in the night sky on the title screen.',
      ],
      [
        all(sky, ['day', 'sunset', 'night']) || sealed,
        'stamp',
        '一日三景',
        'Three Skies',
        '集齐晴空、落日与星夜的三枚邮票。',
        'Gather all three sky stamps on the title screen.',
      ],
    ]);
    // Only a scene switch wrote an old radio preference. Even "studio" proves
    // the listener previously switched back from the moonlit pier.
    const switched = ['studio', 'ascii'].includes(read('radio.scene', ''));
    group('radio', [
      [
        switched,
        'radio',
        '海风频段',
        'Island Airwaves',
        '从首页打开海岛电台。',
        'Open the FM radio from the title screen.',
      ],
      [
        switched,
        'moon',
        '月下码头',
        'Moonlit Pier',
        '把电台的画面切到 ASCII 夜景。',
        'Switch the radio to the ASCII night scene.',
      ],
      [
        false,
        'whale',
        '给鲸鱼的信号',
        'Whale Song',
        '点亮电台夜景的流星，等鲸鱼回应。',
        'Call the whale with a shooting star on the FM night scene.',
      ],
      [
        false,
        'disc',
        '耳边的浪',
        'Sea on Air',
        '在电台听一首海岛配乐或接通直播。',
        'Listen to local music or the live stream on FM.',
      ],
    ]);
    group('courier', [
      [
        picked('harbor'),
        'note',
        '船笛谱',
        'Foghorn Score',
        '在风铃港旅店西边拾起一页乐谱。',
        'Pick up the score west of the Bellport inn.',
      ],
      [
        picked('grove'),
        'shell',
        '刻纹贝',
        'Carved Shell',
        '在回声林西南的小沙滩找刻纹贝。',
        'Find a carved shell on the southwest beach in Echo Grove.',
      ],
      [
        picked('ruins'),
        'salt',
        '潮声瓶',
        'Bottled Tide',
        '在遗迹南墙外的沙滩捡起瓶子。',
        'Retrieve the bottle south of the ruins.',
      ],
      [
        picked('summit'),
        'pine',
        '小松苗',
        'Pine Seedling',
        '在星落峰西北角找到一株松苗。',
        'Look for a seedling in the northwest of Starfall Peak.',
      ],
      [
        picked('beacon'),
        'crystal',
        '蓝琉璃',
        'Blue Glass',
        '在灯塔西南的石柱旁找一片蓝琉璃。',
        'Find the blue glass in the tower’s southwest corner.',
      ],
      [
        delivered.harbor === true,
        'chord',
        '空下的两拍',
        'Two Silent Beats',
        '把船笛谱交给回声林的墨点。',
        'Take the foghorn score to Inky in Echo Grove.',
      ],
      [
        delivered.grove === true,
        'shell',
        '头一回过海',
        'First Crossing',
        '把刻纹贝带给潮汐遗迹的石伯。',
        'Return the shell to Old Flint in the ruins.',
      ],
      [
        delivered.ruins === true,
        'snow',
        '山巅听潮',
        'High Tide',
        '把潮声瓶送到星落峰的柚枝手里。',
        'Take the bottled tide to Yuzu on the peak.',
      ],
      [
        delivered.summit === true,
        'pine',
        '窗台上的森林',
        'Window Forest',
        '把小松苗交给灯塔里的芦白。',
        'Deliver the seedling to Reed in the tower.',
      ],
      [
        delivered.beacon === true,
        'boat',
        '第十四条船',
        'Boat Fourteen',
        '把蓝琉璃捎回港口，交给栗子。',
        'Bring the blue glass back to Pip in Bellport.',
      ],
      [
        sent >= 1 || gifts.courier === true,
        'chick',
        '跟脚的雏鸟',
        'Little Chick',
        '送达第一件包裹，结识雏鸟伙伴。',
        'Deliver one parcel to befriend the chick.',
      ],
      [
        sent >= 3,
        'crab',
        '寄居蟹的家',
        'A Shell to Go',
        '送达三件包裹，让寄居蟹加入旅途。',
        'Deliver three parcels to meet the hermit crab.',
      ],
      [
        sent === 5,
        'lamp',
        '灯灵引路',
        'Guiding Wisp',
        '送达五件包裹，解锁灯灵伙伴。',
        'Deliver all five parcels to befriend the wisp.',
      ],
    ]);
    return cards;
  }
  window.IslandRelics = { collect };
})();
