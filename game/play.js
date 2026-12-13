// Island adventure. Game progress is independent of the site's optional content.
(() => {
  'use strict';
  const { t, open, read, write, config, top, chime, toast, motion } = site;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const island = {
    harbor: [
      '风铃港',
      'Bellport',
      '风暴过后，十三艘船还在等候归航的信号。',
      'After the storm, thirteen boats await a signal to come home.',
    ],
    grove: [
      '回声林',
      'Echo Grove',
      '穿过木桥，听一听昨夜的风在林间留下的回声。',
      'Cross the bridges and listen for echoes of last night’s wind.',
    ],
    ruins: [
      '潮汐遗迹',
      'Tidal Ruins',
      '退潮的神殿里，石块的重量能让水面变成一面镜子。',
      'The stones in this tidal temple can turn water into a mirror.',
    ],
    summit: [
      '星落峰',
      'Starfall Peak',
      '山顶的四座火盆已经熄灭。太阳还记得它们的顺序。',
      'Four fires have gone out. The sun remembers their order.',
    ],
    beacon: [
      '灯塔之心',
      'Beacon Core',
      '守塔鸥在这里等你。三件信物，才能指明新的航路。',
      'Reed is waiting. Three relics will chart the new channel.',
    ],
    voyage: [
      '逐星海',
      'Starwake Sea',
      '驾船寻找落入浪花里的五颗星，或坐在码头上钓一会儿鱼。',
      'Sail out to collect five stars or cast a line from the pier.',
    ],
  };
  const name = (id) => window.Content?.name?.(id, config.lang) || t(...island[id]);

  // Personal pages and related work are optional. Neither is needed to play.
  function pageAction(page, fallback) {
    const content = window.Content;
    if (!content?.connectGame || !content.visible(page) || !site.portfolio) return fallback;
    const label = content.label(page, config.lang);
    return label ? [label, () => site.portfolio(page)] : fallback;
  }
  function projectReference(id) {
    const content = window.Content;
    if (!content?.visible?.('projects')) return null;
    const project = content.projectFor(id);
    if (!project) return null;
    const title = content.text(project.name, config.lang);
    if (!title) return null;
    const url = content.url(project.url);
    const reference = document.createElement(url ? 'a' : 'span');
    reference.className = 'island-project';
    reference.textContent = title;
    if (url) {
      const label = content.text(project.linkLabel, config.lang);
      reference.href = url;
      reference.target = '_blank';
      reference.rel = 'noopener noreferrer';
      reference.append(label ? ' · ' + label + ' ↗' : ' ↗');
    }
    return reference;
  }
  const chapters = ['grove', 'ruins', 'summit'];
  const orders = { grove: [2, 1, 3], summit: [2, 3, 4, 1], beacon: [1, 3, 2] };
  const items = {
    bell: ['风铃', 'Wind Bell', '从风里听见十三声船笛。', 'Thirteen foghorns carried on the wind.'],
    lens: ['潮镜', 'Tide Lens', '让光绕过新生的沙洲。', 'Bends the beam around the shoal.'],
    feather: ['星羽', 'Star Plume', '羽尖永远指向北方。', 'Always points north.'],
    boots: ['快靴', 'Swift Boots', '穿过小路时，脚步更轻快。', 'Move more quickly on land.'],
    star: ['星砂', 'Stardust', '在逐星海捞起的五颗星。', 'Five stars caught at sea.'],
    key: ['金钥匙', 'Gold Key', '六座岛的代码挑战全部完成。', 'All six code trials completed.'],
    flower: ['雏菊', 'Daisy', '来自码头西边的草地。', 'Picked on the western shore.'],
  };
  const relic = { grove: 'bell', ruins: 'lens', summit: 'feather' };
  function fresh() {
    const [x, y] = Isles.harbor.spawn;
    return {
      version: IslandSave.version,
      area: 'harbor',
      x,
      y,
      dir: 'down',
      blocks: null,
      started: false,
      visited: {},
      done: {},
      challenges: {},
      bag: {},
      letters: {},
      seq: { grove: [], summit: [], beacon: [] },
      greeted: {},
      hints: {},
      rumor: 0,
      courier: { found: {}, delivered: {}, companion: '' },
    };
  }
  let state = IslandSave.restore(read('save1', {}), fresh());
  // Saves predating the guild keep their main quest, inventory and current position.
  const routes = window.CourierRoutes || [];
  const received = () => routes.filter((route) => state.courier.delivered[route.id]).length;
  const parcelFor = (kind) =>
    routes.find(
      (route) => route.recipient === kind && state.courier.found[route.id] && !state.courier.delivered[route.id],
    );
  const findable = (id) => routes.filter((route) => route.id === id && !state.courier.found[route.id]);
  const unlocks = { 1: 'chick', 3: 'crab', 5: 'wisp' };
  const pets = { chick: ['雏鸟', 'Chick'], crab: ['寄居蟹', 'Crab'], wisp: ['灯灵', 'Wisp'] };
  function discover(route) {
    if (state.courier.found[route.id]) return;
    state.courier.found[route.id] = true;
    save();
    sync();
    chime('step');
    const npc = Legend.cast[route.recipient];
    toast(t('拾到', 'Found') + ' ' + t(...route.item) + ' · ' + t('送给', 'For') + ' ' + t(...npc.name));
  }
  function deliver(route, kind) {
    state.courier.delivered[route.id] = true;
    const gift = unlocks[received()];
    if (gift && !state.courier.companion) state.courier.companion = gift;
    save();
    sync();
    chime('win');
    engine.paint();
    const after = gift
      ? ' ' +
        t(
          '新伙伴「' + pets[gift][0] + '」在邮局等你。',
          'New companion at the post office: ' + pets[gift][1] + '.',
        )
      : '';
    note(t(...Legend.cast[kind].name) + ' · ' + t(...route.title), t(...route.thanks) + after, kind, [
      [t('邮差手册', 'Dispatches'), courier],
      [t('再聊聊', 'Talk again'), () => interact({ kind })],
      [t('收好', 'Done'), null, 'gold'],
    ]);
  }
  function courier() {
    if (!IslandFeatures.ensure('courier', courier)) return;
    const d = open(t('风铃港邮局', 'Bellport Post Office'), 'book', 'post-office');
    renderCourier(d.body, {
      lang: config.lang,
      state: state.courier,
      canEnterBeacon: ready(),
      motion,
      travel(id) {
        if (!Object.hasOwn(Isles, id) || (id === 'beacon' && !ready())) return;
        while (top() && top() !== board) top().close();
        play(id);
      },
      equip(kind) {
        if (kind && !Object.entries(unlocks).some(([n, pet]) => n <= received() && pet === kind)) return;
        state.courier.companion = kind;
        save();
        chime('step');
      },
    });
  }
  const count = () => chapters.filter((k) => state.done[k]).length;
  const ready = () => count() === 3;
  const done = (id) => (id === 'harbor' ? ready() : !!state.done[id]);
  const button = (label, fn, kind = '', glyph = '') => {
    const b = document.createElement('button');
    b.className = 'mini ' + kind;
    if (glyph) b.innerHTML = icon(glyph);
    b.append(label);
    b.onclick = fn;
    return b;
  };
  const art = (kind, active = true) => {
    const c = document.createElement('canvas');
    c.className = 'token';
    c.width = 32;
    c.height = 32;
    Sprites.draw(c.getContext('2d'), kind, 16, 18, { active, t: 0, dir: 'down', shadow: false });
    return c;
  };
  let board,
    engine,
    saved = true,
    lastMessage = 0;
  function sync() {
    $('#launch').textContent = state.started ? t('继续冒险', 'Continue') : t('开始冒险', 'Adventure');
    $('.lamp span').textContent = state.done.beacon ? '★' : '!';
    $('.life').classList.toggle('cleared', !!state.done.beacon);
    if (board) updateHUD();
  }
  function save() {
    const ok = write('save1', state);
    if (saved && !ok)
      toast(t('无法写入存档，本次进度仅保留到页面关闭。', 'Storage unavailable. This session will not persist.'));
    saved = ok;
  }
  function note(title, body, kind, actions = []) {
    const d = open(title, 'book', 'small conversation');
    const text = document.createElement('p');
    text.textContent = body;
    const row = document.createElement('div');
    row.className = 'speaker';
    if (kind) row.append(art(kind));
    row.append(text);
    const foot = document.createElement('div');
    foot.className = 'hint-nav';
    d.body.append(row, foot);
    for (const [label, fn, style] of actions)
      foot.append(
        button(
          label,
          () => {
            d.close();
            fn?.();
          },
          style,
        ),
      );
    if (!actions.some((a) => a[2] === 'gold')) foot.append(button(t('知道了', 'Got it'), d.close, 'gold'));
    foot.lastElementChild.focus({ preventScroll: true });
    return d;
  }
  function showHint() {
    const id = state.area,
      i = Math.min(state.hints[id] || 0, 2);
    const text = Legend.hints[id];
    note(
      t('航路提示', 'Route hint') + '  ' + (i + 1) + ' / 3',
      t(...text[i]),
      'tablet',
      i < 2
        ? [
            [
              t('再说一点', 'Another hint'),
              () => {
                state.hints[id] = i + 1;
                save();
                showHint();
              },
            ],
          ]
        : [],
    );
  }
  function trial(id) {
    if (!IslandFeatures.ensure('trial', () => trial(id))) return;
    const d = open(name(id) + ' · ' + t('代码挑战', 'Code trial'), 'branch', 'challenge');
    const instance = new CodeTrial(d.body, {
      id,
      lang: config.lang,
      related: projectReference(id),
      motion,
      close: d.close,
      complete: () => {
        state.challenges[id] = true;
        if (Object.keys(state.challenges).length === 6 && !state.bag.key) {
          state.bag.key = true;
          toast(t('六岛全通！获得金钥匙', 'All six cleared! Gold Key obtained.'));
        }
        chime('win');
        save();
      },
    });
    d.destroy = () => instance.destroy();
  }
  function atlas(selected = state.area) {
    if (!IslandFeatures.ensure('atlas', () => atlas(selected))) return;
    const d = open(t('群岛海图', 'Island chart'), 'map', 'chart');
    d.body.innerHTML = '<div class="ocean"></div><div class="itinerary"></div>';
    const map = new IslandAtlas($('.ocean', d.body), {
      select: (id) => {
        selected = id;
        chime();
        show();
      },
      motion,
    });
    function show() {
      map.update({
        current: state.area,
        selected,
        lang: config.lang,
        visited: state.visited,
        done: { ...state.done, harbor: ready() },
        challenges: state.challenges,
        courier: Object.fromEntries(
          routes.map(({ id }) => [
            id,
            state.courier.delivered[id]
              ? 'done'
              : state.courier.found[id]
                ? 'carried'
                : id === 'beacon' && !ready()
                  ? 'hidden'
                  : 'waiting',
          ]),
        ),
        companion: state.courier.companion,
      });
      const id = selected,
        data = island[id],
        locked = id === 'beacon' && !ready();
      const f = $('.itinerary', d.body);
      const focusIndex = [...f.querySelectorAll('a, button')].indexOf(document.activeElement);
      f.replaceChildren();
      const copy = document.createElement('div');
      const heading = document.createElement('h3');
      heading.textContent = name(id);
      const related = projectReference(id);
      if (related) heading.append(related);
      const text = document.createElement('p');
      text.textContent = t(data[2], data[3]);
      copy.append(heading, text);
      f.append(copy);
      const tools = document.createElement('div');
      tools.className = 'chart-tools';
      tools.append(button(t('代码挑战', 'Code trial') + (state.challenges[id] ? ' ✓' : ''), () => trial(id)));
      if (id === 'voyage') tools.append(button(t('钓鱼', 'Fish'), fish));
      if (id === 'harbor' || id === 'voyage') tools.append(bayLink());
      const go = button(
        locked
          ? t('信物 ', 'Relics ') + count() + '/3'
          : id === 'voyage'
            ? t('出航', 'Sail')
            : t('前往', 'Travel'),
        () => {
          if (id === 'voyage') {
            sail();
            return;
          }
          if (locked) {
            toast(t('先找齐风铃、潮镜和星羽', 'Find all three relics first'));
            return;
          }
          d.close();
          play(id);
        },
        'gold',
        locked ? 'chest' : 'play',
      );
      tools.append(go);
      f.append(tools);
      f.querySelectorAll('a, button')[focusIndex]?.focus({ preventScroll: true });
    }
    show();
    d.pause = (paused) => map.pause?.(paused);
    d.destroy = () => map.destroy();
    d.resume = show;
  }
  function fish() {
    if (!IslandFeatures.ensure('fish', fish)) return;
    const d = open(t('潮汐垂钓', 'Tide Fishing'), 'sun', 'fishery');
    const fishing = new Fishing(d.body, {
      lang: config.lang,
      motion,
      chime,
      close: d.close,
      complete: (n) => {
        if (n === 6 && !state.done.fish) {
          state.done.fish = true;
          save();
          toast(t('集齐六种鱼！', 'All six fish discovered!'));
        }
      },
    });
    d.destroy = () => fishing.destroy();
    $('.tide-cast', d.body)?.focus({ preventScroll: true });
  }
  function dpad(parent, steer) {
    const pad = document.createElement('div');
    pad.className = 'dpad';
    const dirs = { up: ['上', 'Up'], left: ['左', 'Left'], right: ['右', 'Right'], down: ['下', 'Down'] };
    for (const [direction, label] of Object.entries(dirs)) {
      const key = button('', null, direction, 'play');
      key.setAttribute('aria-label', t(...label));
      key.onpointerdown = (e) => {
        e.preventDefault();
        key.setPointerCapture(e.pointerId);
        steer(direction);
      };
      key.onlostpointercapture = () => steer(null);
      key.onclick = (e) => {
        if (!e.detail) {
          steer(direction);
          setTimeout(() => steer(null), 120);
        }
      };
      pad.append(key);
    }
    parent.append(pad);
  }
  function sail() {
    if (!IslandFeatures.ensure('sail', sail)) return;
    const d = open(name('voyage'), 'spark', 'sailing');
    const hint = t(
      '点击海面或用方向键掌舵，收集五颗星。',
      'Tap the sea or steer with the arrow keys to catch five stars.',
    );
    d.body.innerHTML =
      '<div class="sea-hud"><strong>★ 0 / 5</strong><span></span><b>0.0 s</b></div><canvas class="playfield" tabindex="0"></canvas><div class="sea-tools"><p></p></div>';
    const field = $('canvas', d.body),
      timer = $('.sea-hud b', d.body),
      tools = $('.sea-tools', d.body);
    field.setAttribute('aria-label', hint);
    $('p', tools).textContent = hint;
    const stars = $('strong', d.body),
      best = $('span', d.body);
    let won = false,
      paused = false;
    const sea = new Voyage(field, {
      onCollect: (n) => {
        stars.textContent = '★ ' + n + ' / 5';
        chime(440 + n * 87);
      },
      onWin: (seconds, record) => {
        won = true;
        state.done.voyage = state.bag.star = true;
        save();
        chime('win');
        $('p', tools).textContent = t('星砂入袋！用时 ', 'Stardust collected in ') + seconds.toFixed(2) + ' s';
        best.textContent = t('最佳 ', 'Best ') + record.toFixed(2) + ' s';
        timer.textContent = seconds.toFixed(2) + ' s';
        pause.disabled = true;
      },
    });
    const vector = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const pause = button(t('暂停', 'Pause'), () => {
      paused = !paused;
      sea.pause(paused);
      pause.textContent = paused ? t('继续', 'Resume') : t('暂停', 'Pause');
    });
    function start() {
      won = paused = false;
      pause.disabled = false;
      pause.textContent = t('暂停', 'Pause');
      $('p', tools).textContent = hint;
      stars.textContent = '★ 0 / 5';
      sea.start();
      field.focus({ preventScroll: true });
      best.textContent = sea.best ? t('最佳 ', 'Best ') + sea.best.toFixed(2) + ' s' : '';
    }
    dpad(tools, (dir) => sea.steer(...(vector[dir] || [0, 0])));
    tools.append(pause, button(t('重来', 'Restart'), start, 'gold'));
    state.visited.voyage = true;
    save();
    start();
    const clock = setInterval(() => {
      if (!won) timer.textContent = sea.seconds.toFixed(1) + ' s';
    }, 100);
    d.destroy = () => {
      clearInterval(clock);
      sea.destroy();
    };
    d.pause = (p) => sea.pause(p || paused);
  }
  function bay() {
    if (!IslandFeatures.ensure('bay', bay)) return;
    window.Moonwake.open(state, save);
  }
  function bayLink() {
    const b = button(t('月栖湾', 'Moonwake'), bay, 'bay-open', 'moon');
    b.dataset.cursor = 'travel';
    b.dataset.feature = 'bay';
    b.title = t('搭船去月栖湾', 'Ferry to Moonwake Bay') + ' (V)';
    return b;
  }
  function dock() {
    note(
      t('南码头', 'South pier'),
      t(
        '开往月栖湾的渡船就要出发了。带上小筐，镇上正招人帮忙筹备星灯节。',
        'The Moonwake ferry is leaving. Take a basket. The town needs help bringing back the Lantern Fair.',
      ),
      'boat',
      [
        [t('垂钓', 'Fish'), fish],
        [t('出航', 'Sail'), sail],
        [t('月栖湾', 'Moonwake'), bay, 'gold'],
      ],
    );
  }
  function letter(id) {
    const data = Legend.letters[id];
    note(t(...data.name), t(...data.body), 'chest');
  }
  function journal() {
    const d = open(t('阿翎的手账', 'Quill’s journal'), 'book', 'journal');
    const log = d.body;
    function section(title) {
      const h = document.createElement('h3');
      h.textContent = title;
      log.append(h);
      const row = document.createElement('div');
      row.className = 'log-row';
      log.append(row);
      return row;
    }
    function render() {
      const anchor = document.activeElement;
      const row = anchor.closest('.log-row');
      const group = [...log.querySelectorAll('.log-row')].indexOf(row);
      const index = row ? [...row.children].indexOf(anchor) : -1;
      const offset = log.scrollTop;
      log.replaceChildren();
      const inventory = section(t('背包', 'Satchel') + ' · ' + count() + '/3 ' + t('信物', 'relics'));
      for (const [kind, info] of Object.entries(items)) {
        if (!state.bag[kind] && !Object.values(relic).includes(kind)) continue;
        const b = button(
          t(info[0], info[1]),
          () => {
            if (state.bag[kind]) note(t(info[0], info[1]), t(info[2], info[3]), kind === 'flower' ? 'hero' : kind);
            else atlas(Object.keys(relic).find((id) => relic[id] === kind));
          },
          state.bag[kind] ? 'collected' : 'unknown',
        );
        if (kind === 'flower') b.prepend('✿ ');
        else b.prepend(art(kind));
        inventory.append(b);
      }
      const requests = section(t('海岛探索', 'Exploration'));
      requests.append(
        bayLink(),
        button(t('邮局', 'Mail') + ' ' + received() + '/' + routes.length, courier, 'post-btn', 'book'),
        button(t('听潮旅店', 'Inn'), inn, '', 'house'),
        button(
          t('天色印记', 'Sky stamps') + ' ' + (window.SkyKeepsakes?.count() ?? 0) + '/3',
          () => SkyKeepsakes.album(),
          '',
          'spark',
        ),
      );
      const mails = section(t('遗落的信', 'Lost letters') + ' · ' + Object.keys(state.letters).length + '/5');
      for (const id of Object.keys(Isles))
        mails.append(
          button(
            name(id) + (state.letters[id] ? ' ✓' : ''),
            () => (state.letters[id] ? letter(id) : atlas(id)),
            state.letters[id] ? 'gold' : '',
            'chest',
          ),
        );
      const side = section(t('海港见闻', 'Harbor tales'));
      side.append(
        button(name('voyage') + (state.done.voyage ? ' ✓' : ''), sail),
        button(t('鱼类图鉴', 'Fish album') + ' ' + Object.keys(read('fish.v1', {})).length + '/6', fish),
      );
      if (state.done.beacon) side.append(button(t('重温归航', 'Homecoming'), ending, 'gold', 'spark'));
      const trials = section(t('代码挑战', 'Code trials') + ' · ' + Object.keys(state.challenges).length + '/6');
      for (const id of Object.keys(island))
        trials.append(
          button(
            name(id) + (state.challenges[id] ? ' ✓' : ''),
            () => trial(id),
            state.challenges[id] ? 'gold' : '',
          ),
        );
      log.scrollTop = offset;
      log.querySelectorAll('.log-row')[group]?.children[index]?.focus({ preventScroll: true });
    }
    render();
    d.resume = render;
  }
  function manage() {
    note(
      t('存档管理', 'Local progress'),
      saved
        ? t(
            '重新开始会清除本浏览器中的主线、月栖湾、信件、代码挑战、伙伴、投递和天色印记，保留鱼类图鉴与航海纪录。',
            'Restart clears this browser’s story, Moonwake Bay, letters, trials, companions, deliveries and sky stamps. Fish and sailing records stay.',
          )
        : t('当前浏览器没有允许本地存储。', 'Browser storage is unavailable.'),
      'map',
      [
        [
          t('重新开始', 'Restart'),
          () => {
            note(
              t('确认清空冒险进度？', 'Reset adventure?'),
              t('这一步无法撤销。', 'This cannot be undone.'),
              'hero',
              [
                [
                  t('确认清空', 'Reset'),
                  () => {
                    while (top()) top().close();
                    state = fresh();
                    window.SkyKeepsakes?.reset();
                    save();
                    sync();
                    toast(t('已开启新旅程', 'New adventure ready'));
                  },
                ],
                [t('返回', 'Cancel'), null, 'gold'],
              ],
            );
          },
        ],
      ],
    );
  }
  function ending() {
    if (!IslandFeatures.ensure('ending', ending)) return;
    const d = open(t('尾声 · 十三盏渔火', 'Homeward · Thirteen Lanterns'), 'spark', 'epilogue');
    d.body.innerHTML = '<canvas></canvas><p></p><div class="hint-nav"></div>';
    const scene = new Homecoming($('canvas', d.body), { motion });
    $('p', d.body).textContent = t(
      '光沿着新水道拐了个弯。第一声船笛从雾里传来，接着是第二声、第三声……栗子数到十三，把最后一根缆绳系好。阿翎的邮袋空了，里面却多了一枚沾着盐的邮票。',
      'The light bends around the sandbar. One horn sounds, then a second, a third… Pip counts thirteen and ties the last line. Quill’s mailbag is empty, except for a single salt-stained stamp.',
    );
    $('.hint-nav', d.body).append(
      button(t('留在岛上', 'Keep exploring'), d.close),
      button(
        t('回到首页', 'Title screen'),
        () => {
          while (top()) top().close();
          site.sky('night');
        },
        'gold',
        'house',
      ),
    );
    d.destroy = () => scene.destroy();
  }

  // The three field puzzles are independent. The lamp chamber requires all three.
  function progress(id) {
    if (id === 'harbor')
      return state.done.beacon
        ? t('渔船都回来了。去港口逛逛吧。', 'The fleet is home. Explore at leisure.')
        : ready()
          ? t('信物齐了！前往东北角的灯塔。', 'Enter the tower in the northeast.')
          : !state.greeted.otter
            ? t('阿翎，点一下身旁的水獭栗子。', 'Talk to Pip the otter beside you.')
            : t('从西、东、北三条路找回信物。', 'Seek relics to the west, east and north.');
    if (done(id))
      return id === 'beacon'
        ? t('新航路已点亮。', 'The new channel is lit.')
        : t('已取回信物，可返回风铃港。', 'Relic found. Return to Bellport.');
    if (id === 'ruins') return t('把两块石头推到菱形印记上。', 'Push the stones onto both seals.');
    if (id === 'beacon' && state.seq.beacon.length === 3)
      return t('与中央的灯芯互动。', 'Touch the lamp in the center.');
    const objective = {
      grove: t('依回声敲响火盆', 'Repeat the forest echo'),
      summit: t('循日光点火', 'Follow the sun'),
      beacon: t('依次踩亮石板', 'Light the floor seals'),
    };
    return objective[id] + '  ' + state.seq[id].length + '/' + orders[id].length;
  }
  function updateHUD() {
    board.title.textContent = name(state.area);
    $('.objective', board.body).textContent = progress(state.area);
    $('.pack', board.body).lastChild.textContent = t('背包 ', 'Bag ') + count() + '/3';
    const post = $('.post-btn', board.body);
    post.classList.toggle(
      'gold',
      routes.some((r) => parcelFor(r.recipient)),
    );
    post.title = t('邮差手册', 'Dispatches') + ' · ' + received() + '/' + routes.length + ' (J)';
    $('.undo', board.body).hidden = state.area !== 'ruins' || done('ruins');
  }
  function solve(id) {
    if (done(id)) return;
    state.done[id] = true;
    chime('win');
    if (id === 'beacon') {
      save();
      sync();
      engine.paint();
      ending();
      return;
    }
    const key = relic[id];
    state.bag[key] = true;
    save();
    sync();
    engine.paint();
    const caption =
      t(items[key][2], items[key][3]) +
      ' ' +
      (ready()
        ? t('三件信物凑齐了，回风铃港点亮灯塔！', 'All three! It’s time to return to the lighthouse.')
        : t('下一站想去哪儿？', 'Where to next?'));
    note(t('获得', 'Found') + ' · ' + t(...items[key]), caption, key, [
      [t('打开海图', 'View map'), () => atlas()],
    ]);
  }
  function activate(obj) {
    const id = state.area;
    if (done(id)) {
      toast(t('这座岛的机关已经解开。', 'This puzzle is complete.'));
      return;
    }
    const n = Number(obj.id.slice(-1)),
      seq = state.seq[id],
      order = orders[id];
    if (seq.length === order.length) return;
    if (order[seq.length] === n) {
      seq.push(n);
      chime(330 * 2 ** (n / 5));
      if (seq.length === order.length) {
        if (id !== 'beacon') {
          solve(id);
          return;
        }
        toast(t('三件信物归位！去点亮中央灯芯。', 'All seals lit. Touch the central lamp.'));
      }
    } else {
      state.seq[id] = order[0] === n ? [n] : [];
      chime('fail');
      toast(t('顺序不对，看看提示吧。', 'Wrong order. Check the hints.'));
    }
    save();
    sync();
  }
  function enter(id, from) {
    if (id === 'beacon' && !ready()) {
      if (from) {
        [state.x, state.y] = Isles.harbor.objects.find((o) => o.to === 'beacon').entry;
        engine.refresh();
      }
      note(
        t('灯塔尚未开启', 'The tower is sealed'),
        t(
          '还缺少信物。去西边的回声林、东边的潮汐遗迹和北面的星落峰找一找。',
          'Find the missing relics in Echo Grove, Tidal Ruins and Starfall Peak.',
        ),
        'key',
        [[t('打开海图', 'Map'), () => atlas()]],
      );
      return;
    }
    const exit = Isles[id].objects.find((o) => o.to === from);
    state.area = id;
    [state.x, state.y] = exit?.entry || Isles[id].spawn;
    state.dir = 'down';
    state.visited[id] = true;
    engine.refresh();
    sync();
    save();
    chime('step');
    if (motion()) engine.canvas.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 240 });
  }
  function step(obj) {
    if (obj?.kind === 'exit') {
      enter(obj.to, state.area);
      return;
    }
    if (
      !state.bag.flower &&
      state.area === 'harbor' &&
      state.x < 12 &&
      Isles.harbor.rows[state.y][state.x] === '*'
    )
      blooms();
    if (state.area === 'ruins' && !done('ruins')) {
      if (Isles.ruins.objects.filter((o) => o.kind === 'pad').every((o) => onPad(o))) solve('ruins');
    }
    if (state.area === 'beacon' && obj?.kind === 'pad') activate(obj);
  }
  function inn() {
    if (!IslandFeatures.ensure('inn', inn)) return;
    const d = open(t('听潮旅店', 'The Low Tide Inn'), 'house', 'low-tide');
    const room = new BellInn(d.body, {
      lang: config.lang,
      motion,
      fish,
      courier,
      chime,
      rumor() {
        const data = Legend.rumors[state.rumor++ % Legend.rumors.length];
        save();
        return t(...data);
      },
    });
    d.pause = (paused) => room.pause?.(paused);
    d.destroy = () => room.destroy();
  }
  function interact(obj) {
    const { id, kind } = obj,
      area = state.area;
    if (Legend.cast[kind]) {
      const mail = parcelFor(kind);
      if (mail) {
        deliver(mail, kind);
        return;
      }
      state.greeted[kind] = true;
      save();
      sync();
      const npc = Legend.cast[kind];
      const dialog = done(area) ? npc.after : npc.talk;
      note(
        t(...npc.name),
        t(...dialog),
        kind,
        done(area) ? [[t('打开海图', 'Map'), () => atlas()]] : [[t('查看线索', 'Hint'), showHint]],
      );
      return;
    }
    if (kind === 'chest') {
      if (!state.letters[area]) {
        state.letters[area] = true;
        if (area === 'harbor') state.bag.boots = true;
        chime('win');
        save();
        engine.paint();
        if (area === 'harbor') {
          note(
            t('找到快靴和一封信', 'Swift Boots and a letter'),
            t(
              '快靴已穿上。跑得再快，也别忘了把信送到呀。',
              'Boots equipped. No matter how fast you run, don’t forget the mail.',
            ),
            'boots',
            [[t('拆开信封', 'Read letter'), () => letter(area), 'gold']],
          );
          return;
        }
      }
      letter(area);
      return;
    }
    if (kind === 'brazier') activate(obj);
    if (kind === 'boat') dock();
    if (kind === 'tablet') showHint();
    if (id === 'home')
      note(
        t('阿翎的工作间', 'Quill’s workshop'),
        t(
          '海风吹开了窗。阿翎的航海手账压着海图的一角，书页间还夹着一片羽毛。',
          'The sea breeze has pushed the window open. Quill’s journal weighs down a corner of the chart, a feather tucked between its pages.',
        ),
        'hero',
        [pageAction('projects', [t('海图', 'Map'), () => atlas()]), [t('手账', 'Journal'), journal, 'gold']],
      );
    if (id === 'inn') inn();
    if (kind === 'beacon') {
      if (done('beacon')) ending();
      else if (state.seq.beacon.length === 3) solve('beacon');
      else showHint();
    }
  }
  const onPad = (o) => state.blocks?.some(([x, y]) => x === o.x && y === o.y);
  function active(o) {
    if (o.kind === 'exit') return done(o.to);
    if (o.kind === 'chest') return !!state.letters[state.area];
    if (o.kind === 'brazier' || o.kind === 'pad')
      return state.area === 'ruins' ? onPad(o) : state.seq[state.area]?.includes(+o.id.slice(-1));
    if (o.kind === 'house' || o.kind === 'lighthouse' || o.kind === 'beacon') return !!state.done.beacon;
    return state.greeted[o.kind];
  }
  function labels(o) {
    if (o.kind === 'exit') return o.to === 'beacon' ? t('灯塔', 'Tower') : name(o.to);
    if (Legend.cast[o.kind]) return parcelFor(o.kind) ? t('投递', 'Mail') : state.greeted[o.kind] ? '…' : '!';
    if (o.kind === 'brazier')
      return state.area === 'grove' ? o.id.slice(-1) : t('北东南西', 'NESW')[+o.id.slice(-1) - 1];
    if (o.kind === 'pad' && state.area === 'beacon') return t('西北东', 'WNE')[+o.id.slice(-1) - 1];
    if (o.kind === 'boat') return t('出海', 'Sail');
    if (o.kind === 'house') return o.id === 'home' ? t('工作间', 'Studio') : t('旅店', 'Inn');
    if (o.kind === 'tablet') return '?';
    if (o.kind === 'beacon') return '!';
    return '';
  }
  function blocked() {
    if (performance.now() - lastMessage < 2600) return;
    lastMessage = performance.now();
    toast(
      state.area === 'ruins'
        ? t('绕到石头背后，沿直线推。', 'Get behind a stone to push it.')
        : t('这里过不去，换条路试试。', 'No path here. Try another route.'),
    );
  }
  function play(id) {
    if (board) {
      while (top() !== board) top().close();
      if (id && id !== state.area) enter(id);
      return;
    }
    const d = (board = open(name(state.area), 'bird', 'expedition'));

    state.started = true;
    state.visited[state.area] = true;
    const tips = t(
      '点击地面自动寻路，点居民或机关互动。也可用 WASD / 方向键移动，按 E 互动。',
      'Tap to walk or interact. Use WASD or arrows to move and E to interact.',
    );
    d.body.innerHTML =
      '<div class="objective-row"><button class="objective"></button></div><canvas class="playfield" tabindex="0"></canvas><div class="controls"><p></p></div>';
    const canvas = $('canvas', d.body),
      tools = $('.controls', d.body),
      head = $('.objective-row', d.body);
    canvas.setAttribute('aria-label', tips);
    $('p', tools).textContent = tips;
    $('.objective', d.body).onclick = showHint;
    head.append(
      button(t('重置石块', 'Reset'), () => engine.resetBlocks(), 'undo'),
      button(t('提示', 'Hint'), showHint, 'hint'),
      button(t('地图', 'Map'), () => atlas(), 'atlas-btn', 'map'),
      button(' ', journal, 'pack', 'chest'),
    );
    const extras = document.createElement('div');
    extras.className = 'game-nav';
    extras.append(
      button(t('挑战', 'Trial'), () => trial(state.area), '', 'branch'),
      button(t('码头', 'Pier'), dock, '', 'sun'),
      button(t('邮局', 'Post'), courier, 'post-btn', 'book'),
    );
    tools.append(extras);
    dpad(tools, (dir) => engine?.steer(dir));
    tools.append(button(t('互动', 'Act'), () => engine.act(), 'gold use', 'play'));
    engine = new Overworld(canvas, state, {
      interact,
      step,
      change: save,
      active,
      labels,
      blocked,
      motion,
      bay,
      repairs: () => Object.values(state.bay?.built || {}).filter(Boolean).length,
      secrets: findable,
      discover,
      companion: () => state.courier.companion,
    });
    engine.start();
    d.pause = (flag) => engine?.pause(flag);
    d.destroy = () => {
      engine.destroy();
      engine = null;
      board = null;
      save();
      sync();
    };
    d.resume = () => {
      sync();
      canvas.focus({ preventScroll: true });
    };
    if (id && id !== state.area) enter(id);
    sync();
    save();
    canvas.focus({ preventScroll: true });
  }
  function bird() {
    note(
      t('信使阿翎', 'Quill the courier'),
      t(
        '我住在风铃港。水獭栗子说，昨夜灯塔熄了，十三艘船迷了路。你能陪我去一趟吗？',
        'I live in Bellport. Pip says the lighthouse went dark and thirteen boats are lost. Will you come along?',
      ),
      'hero',
      [pageAction('profile', [t('海图', 'Map'), () => atlas()]), [t('出发', 'Let’s go'), () => play(), 'gold']],
    );
  }
  function blooms() {
    if (state.bag.flower) {
      toast(t('留几朵给明天的蜜蜂。', 'Leave a few for the bees.'));
      return;
    }
    state.bag.flower = true;
    save();
    chime('step');
    toast(t('捡到一朵雏菊，已夹进手账。', 'A daisy for your journal!'));
  }
  // Reuse the terrain cache for the initial map. A visitor who only reads the
  // site never pays this generation cost.
  const warmTerrain = () => Terrain.build(Isles[state.area]);
  const startButton = $('.cta[data-action="play"]');
  startButton.addEventListener('pointerenter', warmTerrain, { once: true });
  startButton.addEventListener('focus', warmTerrain, { once: true });
  window.SkyKeepsakes?.mount();
  window.adventure = {
    bay,
    courier,
    inn,
    play,
    atlas,
    journal,
    sail,
    fish,
    trial,
    bird,
    blooms,
    manage,
    grove: () => atlas('grove'),
    sync,
  };
  sync();
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const k = e.key.toLowerCase();
    if (!top() || top() === board) {
      if (k === 'r') {
        e.preventDefault();
        site.radio();
      }
      if (k === 'v') {
        e.preventDefault();
        bay();
      }
      if (k === 'j') {
        e.preventDefault();
        courier();
      }
      if (k === 'm') {
        e.preventDefault();
        atlas();
      }
      if (k === 'b') {
        e.preventDefault();
        journal();
      }
    }
  });
})();
