// A common passport for the original island save and independent excursions.
// IDs remain stable even when a trip is moved in the travel guide.
(() => {
  'use strict';
  const { t, config, motion, read, write } = site;
  const places = {
    harbor: ['风铃港', 'Bellport'],
    grove: ['回声林', 'Echo Grove'],
    ruins: ['潮汐遗迹', 'Tide Ruins'],
    summit: ['星落峰', 'Starfall Peak'],
    beacon: ['灯塔之心', 'Beacon Core'],
    bay: ['月栖湾', 'Moonwake Bay'],
    courier: ['风铃港邮局', 'Post Office'],
    voyage: ['逐星海', 'Starwake Sea'],
    fish: ['潮汐垂钓', 'Tide Fishing'],
    sky: ['天色印记', 'Sky Stamps'],
    radio: ['Claude FM', 'Claude FM'],
    coast: ['群岛秘境', 'Hidden Shores'],
    room: ['海边小屋', 'Seaside Cottage'],
    stars: ['星落天文馆', 'Planetarium'],
    orbit: ['深空观测站', 'Deep Space'],
    cloud: ['浮空群岛', 'Sky Islands'],
    snow: ['极北雪境', 'Polar Springs'],
    train: ['海岸环线', 'Coast Express'],
    reef: ['珊瑚水族馆', 'Reef Aquarium'],
    forge: ['微缩机械工坊', 'Clockwork Lab'],
    music: ['唱片收藏室', 'Record Room'],
    arcade: ['像素街机厅', 'Pixel Arcade'],
    neon: ['霓虹雨巷', 'Neon City'],
    ascii: ['鲸歌夜海', 'Whalesong Sound'],
    valley: ['夜谷', 'Night Vale'],
    eclipse: ['日蚀台', 'Eclipse Dais'],
    diorama: ['风铃港沙盘', 'Port Diorama'],
    magic: ['星芒魔典', 'Star Grimoire'],
  };
  const chapters = [
    [['风铃群岛', 'The Islands'], 'harbor grove ruins summit beacon coast courier sky diorama'],
    [['海湾日常', 'Bay Life'], 'bay room voyage fish reef'],
    [['风与星辰', 'Sky & Stars'], 'cloud snow train stars orbit'],
    [['灯下时光', 'After Hours'], 'radio music neon arcade forge'],
    [['夜海三部曲', 'Nightfall'], 'ascii valley eclipse magic'],
  ];
  const extras = {
    coast: [
      [
        '桥下回声',
        'Echo Under the Bridge',
        '用风铃找到北桥的林鸟',
        'Call the bird at the north bridge with the bell.',
      ],
      [
        '沙上的月牙',
        'Crescent in the Sand',
        '用潮镜寻出月牙沙洲',
        'Reveal the crescent sandbar with the lens.',
      ],
      ['云隙北星', 'North Through Clouds', '用星羽在山巅找到北星', 'Find the north star with the plume.'],
    ],
    room: [
      ['掌心小屋', 'A House in Hand', '近观海边小屋', 'Take a closer look at the cottage.'],
      ['晚霞入窗', 'Sunset through Glass', '近观落日下的小屋', 'View the cottage in sunset light.'],
      [
        '转角见海',
        'Around the Corner',
        '转动小屋看看海，或近看挂画',
        'Turn the cottage or inspect the sail painting.',
      ],
    ],
    stars: [
      ['蓝星来信', 'Blue Marble', '在天文馆聚焦地球', 'Focus on Earth at the planetarium.'],
      ['岩星手札', 'Rocky Worlds', '观察四颗岩石行星', 'Visit all four rocky planets.'],
      ['八星图册', 'Planet Atlas', '观察太阳系八颗行星', 'Observe all eight planets.'],
    ],
    orbit: [
      ['归航信标', 'Homing Beacon', '对准并调谐第一处信号', 'Tune in to the first signal.'],
      ['脉冲回声', 'Pulsar Echo', '锁定第二处信号', 'Lock onto the second signal.'],
      ['星海和弦', 'Cosmic Chord', '解读第三处信号', 'Decode the third signal.'],
    ],
    cloud: [
      ['风邮戳', 'Wind Postmark', '乘飞艇穿过第一道金色风环', 'Fly through a golden wind ring.'],
      ['云海罗盘', 'Cloud Compass', '点亮三座浮岛的信标', 'Light all three island beacons.'],
      ['晴空信笺', 'Sky Letter', '点亮信标后回港投递', 'Carry the letter back to the skyport.'],
    ],
    snow: [
      ['雪松别针', 'Pine Pin', '一趟滑雪穿过三面旗门', 'Ski through three gates in one run.'],
      ['温泉石', 'Spring Stone', '到山脚的温泉歇一歇', 'Relax at the foot of the slope.'],
      ['极光底片', 'Aurora Film', '在观测台对齐三颗星拍下极光', 'Align three stars and capture the aurora.'],
    ],
    train: [
      ['海风车票', 'Sea Breeze Ticket', '首次为环线车票打孔', 'Punch your first ticket.'],
      ['月台夜灯', 'Platform Lantern', '夜间打开车厢阅读灯', 'Turn on the reading light at night.'],
      ['环线通票', 'Loop Pass', '集齐五站的车票孔印', 'Punch your ticket at all five stations.'],
    ],
    reef: [
      ['开饭铃', 'Dinner Bell', '给鱼群投喂一次', 'Feed the school once.'],
      ['掌心潮汐', 'Palm Tide', '触碰三条不同的鱼', 'Touch three different fish.'],
      ['六色珊瑚海', 'Six-Color Reef', '让钓到的六种鱼在馆中相聚', 'Display six caught species together.'],
    ],
    forge: [
      ['齿间合拍', 'Teeth in Time', '依次装好三只传动轮', 'Fit the three gears in sequence.'],
      ['层层机关', 'Layers Revealed', '装配完成，拉开分层视图', 'Pull apart the assembled mechanism.'],
      ['一圈潮声', 'A Turn of the Tide', '让输出轮走完一圈', 'Turn the output wheel one full cycle.'],
    ],
    music: [
      ['第一声海风', 'First Spin', '在唱片室播放一首曲子', 'Play a record in the listening room.'],
      ['口袋卡带', 'Pocket Mixtape', '收藏任意一首曲子', 'Save a favorite track.'],
      ['三色回声', 'Three Tides', '在唱片室点播三首原创曲', 'Play the three island originals.'],
    ],
    neon: [
      ['雨巷底片', 'Rainy Negative', '拍下雨巷街景', 'Snap a street photograph.'],
      ['末班车票', 'Last Tram Ticket', '修复站牌，接通三段线路', 'Reconnect the three route segments.'],
      ['夜市便当', 'Midnight Bento', '按客人点单组合便当', 'Fill the night market order.'],
    ],
    arcade: [
      ['湾岸车神', 'Coast Driver', '赛车超过十二辆车', 'Pass twelve cars.'],
      ['星光弹珠', 'Star Marble', '弹球击中十二块砖', 'Break twelve bricks.'],
      ['青柠蛇', 'Lime Snake', '吃掉五颗果子', 'Eat five fruits.'],
      ['仓库钥匙', 'Warehouse Key', '解开一幅推箱地图', 'Solve a warehouse puzzle.'],
      ['霓虹节拍', 'Neon Beat', '节奏机命中十次', 'Hit ten beats.'],
      ['月尘胶囊', 'Moon Dust', '收集八颗太空晶体', 'Collect eight crystals.'],
      ['终端磁盘', 'Terminal Disk', '在复古电脑解开口令', 'Solve the terminal code.'],
    ],
    ascii: [
      ['月盐', 'Moon Salt', '驾船拾齐三枚星屑', 'Collect three star fragments.'],
      ['雾铃', 'Fog Bell', '按顺序触响三盏浮标', 'Ring three buoys in order.'],
      ['鲸歌', 'Whale Song', '循着回声鸣笛唤鲸', 'Follow the echo and call the whale.'],
      ['黑潮鳞', 'Undertow Scale', '循鲸而行，击退渊潮巨触', 'Follow the whale and beat the Undertow.'],
      ['雾门钥匙', 'Mistgate Key', '穿过三处雾标，战胜沉钟水母', 'Pass the fog markers and defeat the Bell.'],
    ],
    valley: [
      ['雾中灯', 'Mist Lantern', '沿星屑点亮夜谷古灯', 'Light the old lamp in the mist.'],
      ['灰烬印', 'Ember Seal', '战胜守渊魔弥烬', 'Defeat the Emberwarden.'],
      ['听潮咒', 'Tidesong', '在回音祭坛解开声纹', 'Solve the altar sound pattern.'],
      ['回声之羽', 'Echo Feather', '让缄海交还被吞没的回声', 'Win back the echo from the Hushed Deep.'],
    ],
    eclipse: [
      ['回声星图', 'Echo Atlas', '用回声之羽唤醒三座星阵', 'Awaken the three constellations.'],
      ['长夜破晓', 'First Light', '击退蚀日鲸的暗影', 'Overcome the eclipse shadow.'],
      [
        '万星归港',
        'A Sky Brought Home',
        '选择归航星座，为港口亮灯',
        'Choose a constellation and light the port.',
      ],
    ],
    diorama: [
      ['港湾全景', 'Port Panorama', '展开立体风铃港沙盘', 'Unfold the port diorama.'],
      ['蓝调灯火', 'Blue Hour', '把沙盘的灯光调至星夜', 'Bring nightfall to the diorama.'],
      ['探访地标', 'Harbor Tour', '在沙盘点选三处不同地标', 'Inspect three different landmarks.'],
    ],
    magic: [
      ['初燃星火', 'First Spark', '赢得第一场魔法战斗', 'Win your first magical duel.'],
      ['五芒魔典', 'Prism Grimoire', '战胜三种不同的魔物', 'Overcome three different creatures.'],
      ['日蚀余辉', 'Eclipse Afterglow', '击败终章的日蚀魔物', 'Defeat the creature of the eclipse.'],
    ],
  };
  const factories = new Map();
  const awarded = new Set();
  const cache = new Map();
  const slot = 'souvenirs.v1';
  const valid = (id) =>
    typeof id === 'string' && /^[a-z]+-[1-9][0-9]?$/.test(id) && Object.hasOwn(places, id.split('-')[0]);
  function refresh() {
    const previous = read(slot, []);
    if (Array.isArray(previous)) for (const id of previous) if (valid(id)) awarded.add(id);
  }
  refresh();
  const has = (id) => awarded.has(id);
  function items() {
    refresh();
    const all = IslandRelics.collect();
    all.unshift({
      id: 'harbor-13',
      group: 'harbor',
      title: t('初见风铃港', 'Welcome to Bellport'),
      desc: t('风把第一张明信片，送到了你手上。', 'A first postcard, carried to you by the breeze.'),
      unlocked: true,
      motif: 'stamp',
    });
    for (const [group, lines] of Object.entries(extras)) {
      lines.forEach(([zh, en, info, hint], i) =>
        all.push({
          group,
          id: group + '-' + (i + 1),
          title: t(zh, en),
          desc: t(info, hint),
        }),
      );
    }
    return all.map((item, i) => {
      const area = places[item.group] || places.harbor;
      const chapter = chapters.find(([, names]) => names.split(' ').includes(item.group));
      return {
        ...item,
        number: i + 1,
        lang: config.lang,
        category: t(...chapter[0]),
        region: t(...area),
        regionEn: area[1],
        unlocked: !!item.unlocked || has(item.id),
      };
    });
  }
  let warned = false;
  function persist(key, value) {
    cache.set(key, value);
    const ok = write(key, value);
    if (!ok && !warned) {
      warned = true;
      site.toast(
        t('存储空间不足，本次探索暂存在页面中。', 'Storage unavailable. Progress will last for this visit.'),
      );
    }
    return ok;
  }
  function award(id) {
    if (!valid(id) || has(id)) return false;
    refresh();
    if (has(id)) return false;
    awarded.add(id);
    const ok = persist(slot, [...awarded]);
    const card = items().find((item) => item.id === id);
    if (card && ok) {
      const button = site.top()?.el.querySelector('.trip-collection');
      if (button) button.classList.add('new-card');
      const note = document.createElement('button');
      note.className = 'souvenir-alert';
      note.type = 'button';
      const c = document.createElement('canvas');
      c.setAttribute('aria-hidden', 'true');
      IslandCardArt.icon(c, card);
      const label = document.createElement('span');
      label.textContent = t('新卡 · ', 'Card · ') + card.title;
      note.append(c, label);
      const host = site.top()?.el || document.body;
      host.querySelector('.souvenir-alert')?.remove();
      note.addEventListener('click', () => {
        note.remove();
        IslandAlbum.open(id);
      });
      host.append(note);
      setTimeout(() => note.remove(), 2600);
    }
    return true;
  }
  function register(id, fn) {
    if (!Object.hasOwn(places, id) || factories.has(id)) throw new Error('Unknown or duplicate trip ' + id);
    factories.set(id, fn);
  }
  function button(text, fn, cls = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.className = cls;
    b.onclick = fn;
    return b;
  }
  function albumLink(d) {
    const b = button(
      '',
      () => {
        b.classList.remove('new-card');
        IslandAlbum.open();
      },
      'trip-collection',
    );
    b.innerHTML = icon('book');
    b.title = t('纪念卡册', 'Card album');
    b.setAttribute('aria-label', b.title);
    d.el.querySelector('.win-close').before(b);
  }
  const locks = { valley: 'ascii-5', eclipse: 'valley-4' };
  function go(id) {
    refresh();
    if (locks[id] && !has(locks[id])) {
      site.toast(
        id === 'valley'
          ? t('先从鲸歌夜海取得雾门钥匙。', 'Find the Mistgate Key in Whalesong Sound.')
          : t('先从夜谷取回回声之羽。', 'Recover the Echo Feather in Night Vale.'),
      );
      return;
    }
    if (id === 'harbor') {
      while (site.top()) site.top().close();
      return;
    }
    if (id === 'play') return adventure.play();
    if (['inn', 'sail', 'fish', 'atlas', 'courier'].includes(id)) return adventure[id]();
    if (id === 'voyage') return adventure.sail();
    if (id === 'radio') return site.radio();
    if (id === 'room' || id === 'bay') return adventure.bay(id === 'room' ? 'cottage' : 'home');
    if (id === 'album') return IslandAlbum.open();
    const build = factories.get(id);
    if (!build) return;
    const d = site.open(t(...places[id]), id === 'music' ? 'music' : 'spark', 'trip trip-' + id);
    albumLink(d);
    const key = 'excursion.' + id + '.v1';
    const jump = (next) => {
      if (site.top() !== d) return;
      if (next === 'fish' || next === 'album') return go(next);
      if (!locks[next] || has(locks[next])) d.close();
      go(next);
    };
    build({
      d,
      t,
      motion,
      award,
      has,
      go: jump,
      read: (fallback) => (cache.has(key) ? cache.get(key) : read(key, fallback)),
      write: (data) => persist(key, data),
    });
  }
  const pages = [
    [
      ['远行', 'Travel'],
      ['cloud', 'train', 'snow', 'reef', 'stars', 'orbit', 'forge', 'room'],
    ],
    [
      ['不夜街', 'City lights'],
      ['neon', 'arcade', 'music', 'radio'],
    ],
    [
      ['夜海传说', 'Nightfall'],
      ['ascii', 'valley', 'eclipse', 'magic'],
    ],
    [
      ['港湾', 'Port'],
      ['diorama', 'bay', 'fish', 'voyage'],
    ],
  ];
  const descriptions = {
    diorama: ['三维沙盘 · 漫游', 'Explore in 3D'],
    bay: ['耕种 · 赴灯会', 'Restore the town'],
    fish: ['垂钓 · 收集鱼谱', 'Cast a line'],
    voyage: ['扬帆 · 追星', 'Sail for the stars'],
    cloud: ['穿风环 · 点亮信标', 'Fly the airship'],
    train: ['五站风景 · 车票打孔', 'Punch a ticket'],
    snow: ['滑雪 · 追极光', 'Ski the aurora'],
    reef: ['观鱼 · 喂食', 'Feed the shoal'],
    stars: ['环游八颗行星', 'Visit eight planets'],
    orbit: ['调谐星际信号', 'Decode signals'],
    forge: ['装配 · 拆解齿轮', 'Build a gear train'],
    room: ['布置 · 立体观察', 'Decorate in 3D'],
    neon: ['夜市 · 雨中摄影', 'Explore the night market'],
    arcade: ['七台复古游戏机', 'Seven retro games'],
    music: ['放唱片 · 私人导入', 'Spin your records'],
    radio: ['录音室 · 字符码头', 'Studio & ASCII pier'],
    magic: ['魔物图鉴 · 试咏', 'Bestiary & spells'],
    ascii: ['第一章 · 黑潮与鲸歌', 'I · Into the mist'],
    valley: ['第二章 · 古神的低语', 'II · A silent god'],
    eclipse: ['终章 · 万星归港', 'III · Home by starlight'],
  };
  function open(start = 0) {
    const d = site.open(t('群岛旅行手册', 'Island travel guide'), 'map', 'trip-guide');
    const tabs = document.createElement('div'),
      grid = document.createElement('div');
    const summary = document.createElement('div'),
      nav = document.createElement('div');
    tabs.className = 'guide-tabs';
    grid.className = 'guide-grid';
    nav.className = 'guide-nav';
    summary.className = 'guide-synopsis';
    let selected = start;
    const stamps = new Map();
    function sync() {
      const cards = items();
      profiles.textContent = IslandProfiles.name();
      for (const [id, { stamp, tile }] of stamps) {
        const local = cards.filter((c) => c.group === id);
        const score = local.filter((c) => c.unlocked).length;
        const locked = !!locks[id] && !has(locks[id]);
        stamp.textContent = locked ? t('未解锁', 'Locked') : score + ' / ' + local.length;
        tile.classList.toggle('guide-locked', locked);
        tile.classList.toggle('guide-complete', !locked && score === local.length);
      }
      book.textContent =
        t('纪念卡册 ', 'Cards ') + cards.filter((c) => c.unlocked).length + '/' + cards.length;
    }
    function page(i) {
      selected = i;
      Array.from(tabs.children).forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      stamps.clear();
      grid.replaceChildren();
      grid.dataset.chapter = i;
      summary.hidden = i !== 2;
      summary.textContent = t(
        '远海来了一封空白的信。循着鲸歌，找回黑潮吞下的回声。',
        'A blank letter washes ashore. Follow the whales to recover the stolen echo.',
      );
      for (const id of pages[i][1]) {
        const tile = button('', () => go(id), 'guide-tile');
        tile.dataset.trip = id;
        const art = document.createElement('canvas');
        art.setAttribute('aria-hidden', 'true');
        IslandCardArt.landscape(art, id);
        const heading = document.createElement('strong'),
          desc = document.createElement('span');
        const stamp = document.createElement('small');
        heading.textContent = t(...places[id]);
        desc.textContent = t(...descriptions[id]);
        tile.append(art, stamp, heading, desc);
        grid.append(tile);
        stamps.set(id, { stamp, tile });
      }
      sync();
      grid.scrollTop = 0;
    }
    pages.forEach(([name], i) => {
      const b = button(t(...name), () => page(i));
      b.dataset.chapter = i;
      tabs.append(b);
    });
    const book = button('', () => IslandAlbum.open(), 'mini gold');
    const profiles = button('', () => IslandProfiles.open(), 'mini');
    profiles.title = t('切换玩家', 'Switch player');
    nav.append(profiles, book);
    d.body.append(tabs, summary, grid, nav);
    page(selected);
    d.resume = sync;
  }
  window.IslandTrips = { register, open, go, items, award, has, albumLink };
  // Only open curated destinations. Deep links never start media or mark an episode complete.
  function arrive() {
    if (site.top()) return;
    const id = location.hash.slice(1);
    if (id === 'pv') IslandCinema.open();
    else if (id === 'iris' || id === 'whale') IslandCinema.vision(id === 'iris' ? 'oracle' : 'eclipse');
    else if (id === 'trips') open();
    else if (id === 'nightfall') open(2);
    else if (id === 'profiles') IslandProfiles.open();
    else if (id === 'album' || factories.has(id)) {
      if (locks[id] && !has(locks[id])) open(2);
      else go(id);
    }
  }
  window.addEventListener('hashchange', arrive);
  window.addEventListener('DOMContentLoaded', arrive, { once: true });
  document.addEventListener('keydown', (e) => {
    if (
      site.top() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      e.isComposing ||
      e.defaultPrevented ||
      document.querySelector('.island-page.postcard')
    )
      return;
    const action = { t: open, i: () => IslandAlbum.open(), l: () => go('music') }[e.key.toLowerCase()];
    if (action) {
      e.preventDefault();
      action();
    }
  });
})();
