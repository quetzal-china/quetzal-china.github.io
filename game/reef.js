// Moonlit shallows beneath Bellport. The catch log owns discoveries. The reef
// only remembers which of those fish the player chose to display.
(() => {
  'use strict';
  const kinds = [
    ['citrus', '橘灯鲷', 'Citrus snapper', 15, 31, '#b53942', '#ff672f', '#ffc24c', '#fff7cb'],
    ['sail', '纸帆鱼', 'Paper sailfin', 22, 49, '#2747a6', '#2183ee', '#6bdfff', '#f4fff8'],
    ['chime', '风铃鲀', 'Chime puffer', 7, 18, '#cd6334', '#ffa527', '#ffe560', '#fff9d4'],
    ['mint', '薄荷鳐', 'Mint ray', 34, 80, '#046070', '#02c1a4', '#70ffd3', '#deffed'],
    ['ribbon', '晚霞绸', 'Sunset ribbon', 13, 29, '#ae306a', '#f45490', '#ffa492', '#fff1be'],
    ['star', '星屑灯鱼', 'Starfall angler', 12, 26, '#4a288f', '#8155c9', '#b79bff', '#ffef89'],
    ['guest', '月光小鲹', 'Moon minnow', 0, 0, '#154899', '#219edd', '#88eeff', '#fff3a6'],
  ];
  const { sin, cos, min, max, floor, round, abs, hypot } = Math;
  const bound = (v, a, b) => max(a, min(v, b));
  const H = 166,
    INK = '#102342';
  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }
  function dot(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function oval(g, c, x, y, r, h = r) {
    for (let i = -h; i <= h; i++) {
      const a = floor((r + 0.45) * Math.sqrt(1 - (i / (h + 0.2)) ** 2));
      dot(g, c, x - a, y + i, 2 * a + 1);
    }
  }
  function glint(g, x, y, c, b = 2) {
    dot(g, c, x - b, y, b * 2 + 1);
    dot(g, c, x, y - b, 1, b * 2 + 1);
    dot(g, '#fffdea', x, y);
  }
  function glow(g, color, x, y, r) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color + '9c');
    grad.addColorStop(1, color + '00');
    dot(g, grad, x - r, y - r, 2 * r, 2 * r);
  }

  // Body profiles, flashing scales and caudal fins are drawn once per beat.
  function fishFrame(i, beat, hidden = false) {
    const g = sheet(40, 26),
      [, , , , , dark, mid, light, white] = kinds[i];
    const eye = [10, 10, 11, 10, 9, 10, 11][i];
    const mask = [];
    for (let x = 2; x < 38; x++)
      for (let y = 2; y < 24; y++) {
        const z = y - 13;
        const body = (a, b, c, d) => ((x - a) / c) ** 2 + ((z - b) / d) ** 2 <= 1;
        const swing = z - (x - 24) * beat * 0.21;
        const tail = x > 22 && abs(swing) < (x - 21) * 0.65 && x < 31 + abs(swing) * 0.6;
        let col;
        if (i === 0) {
          if (tail || (x > 10 && x < 24 && abs(z) <= 9 && (x + y) % 4)) col = swing > 0 ? dark : mid;
          if (body(16, 0, 12, 7))
            col = z > 3 ? white : (x + floor(y / 3)) % 7 < 2 ? dark : z < -2 ? light : mid;
        } else if (i === 1) {
          if (tail || (x >= 10 && x < 27 && y > max(2, 11 - (x - 10) * 1.4 + beat) && z < 1))
            col = x % 4 ? mid : dark;
          if (body(16, 1, 12, 4.7) || (z === 1 && x <= 9)) col = z > 2 ? white : z === 0 ? light : mid;
          if (x >= 14 && x <= 21 && y > 17 && y < 21 && x + y > 34) col = dark;
        } else if (i === 2) {
          if (tail && x < 32) col = mid;
          if (body(17, 0, 10 + beat * 0.5, 9)) col = z > 1 ? white : (x + 2 * y) % 6 === 0 ? mid : light;
          if (x % 5 === 1 && abs(z) === 9 && abs(17 - x) < 6) col = mid;
        } else if (i === 3) {
          if (x > 17 && abs(swing - 2 * sin(x * 0.45 + beat)) < 1.05) col = light;
          if (x >= 5 && x < 28 && abs(z) <= 10 - abs(x - 16) * 0.93 + beat) col = x < 14 ? light : mid;
          if (body(12, 0, 8, 3.4)) col = mid;
          if (col && x < 20 && (x + 3 * y) % 7 === 0) col = white;
        } else if (i === 4) {
          if (x > 12 && abs(swing - 3 * sin(x * 0.37 + beat * 0.6)) < 1.4 + (x - 12) * 0.12)
            col = z < 0 ? mid : light;
          if (x > 13 && abs(z - 4 - 3 * sin(x * 0.4 + beat)) < 1.1) col = mid;
          if (x > 11 && x < 28 && abs(z + 7 + 3 * sin(x * 0.34 + beat * 0.6)) < 1.5) col = dark;
          if (body(13, 0, 9, 5.1)) col = z > 2 ? white : z < -2 ? light : mid;
        } else if (i === 5) {
          if (tail) col = mid;
          if (body(17, 1, 11, 7.7)) col = z > 4 ? light : z > 0 ? mid : dark;
          if (col && x > 13 && (x + y * 2) % 9 === 0) col = white;
          if ((x === 15 && y <= 6) || (y === 3 && x >= 7 && x < 16)) col = light;
          if (body(6, -9, 2.5, 2.5)) col = white;
        } else {
          if (tail) col = white;
          if (body(16, 0, 11, 5.65))
            col = z > 2 ? '#eefaff' : z > 0 ? dark : z === 0 ? white : z < -3 ? mid : light;
        }
        if (col) mask.push([x, y, col]);
      }
    for (const [x, y] of mask) {
      dot(g, hidden ? '#78949a' : INK, x - 1, y, 3);
      dot(g, hidden ? '#78949a' : INK, x, y - 1, 1, 3);
    }
    if (!hidden) {
      for (const [x, y, col] of mask) dot(g, col, x, y);
      const h = i === 1 || i === 5 ? 13 : 11;
      dot(g, '#fffcea', eye - 1, h - 1, 4, 4);
      dot(g, INK, eye - 1, h, 3, 3);
      dot(g, '#fff', eye, h);
      if (i !== 3 && i !== 6) {
        dot(g, dark, eye + 6, h + 3, 5, 2);
        dot(g, light, eye + 6, h + 3, 4);
      }
      if (i === 5) glint(g, 6, 4, white, 2);
    }
    return g.canvas;
  }

  // Static planes contain all rock faces, ridges, fans of coral and sand.
  // Moving kelp, light caustics, bubbles and the school pass between them.
  function scenery(W, night) {
    let seed = 4319;
    const rand = (n) => floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const g = sheet(W, H),
      front = sheet(W, H),
      shaft = sheet(W + 24, H);
    const water = g.createLinearGradient(0, 0, 0, H);
    const colors = night
      ? ['#277695', '#314991', '#272d73', '#131d51', '#232247']
      : ['#80ffe9', '#16bad6', '#057cb8', '#134b90', '#133665'];
    colors.forEach((color, i) => water.addColorStop([0, 0.19, 0.48, 0.76, 1][i], color));
    dot(g, water, 0, 0, W, H);
    for (let i = 0; i < W; i++) {
      const x = rand(W),
        z = rand(24);
      dot(g, rand(2) ? '#d7ffff39' : '#208cc93e', x, z, rand(13) + 1, rand(2) + 1);
    }
    for (let i = 0; i < 8; i++) {
      const x = rand(W + 64),
        b = rand(24) + 3;
      for (let z = 0; z < 124; z++) {
        const a = round(x - z * 0.47);
        dot(shaft, 'rgba(201,255,254,' + (night ? 0.075 : 0.15) * (1 - z / 124) + ')', a, z, b + z * 0.12);
      }
    }
    // Receding headlands with giant kelp silhouettes.
    for (let row = 0; row < 3; row++)
      for (let x = 0; x < W; x++) {
        const z = round(91 + row * 20 + sin(x * 0.032 + row * 2) * 14 + sin(x * 0.09 - row) * 5 + rand(3));
        const color = ['#13397a38', '#10356752', '#0d2c5760'][row];
        dot(g, color, x, z, 1, H - z);
        if (!rand(12))
          for (let a = 0, h = rand(17) + 5; a < h; a++) dot(g, color, x + sin(a * 0.25) * 2, z - a, 2);
      }
    // Small submerged arch, sunlit on the western edge.
    const gate = round(W * 0.76);
    for (const dir of [-1, 1]) {
      const x = gate + dir * 22;
      for (let i = 0; i < 6; i++) {
        const yy = 88 + i * 8;
        dot(g, '#173468', x - 7, yy, 15, 9);
        dot(g, '#22649a', x - 6, yy, 11, 7);
        dot(g, '#4196af', x - 6, yy, 2, 7);
        for (let j = 0; j < 4; j++) dot(g, '#163e805e', x - 6 + rand(10), yy + rand(7), 2, 2);
      }
      dot(g, '#174572', x - 10, 85, 21, 6);
      dot(g, '#439dbc', x - 10, 85, 21, 2);
    }
    for (let x = -29; x <= 29; x++) {
      const z = round(86 - Math.sqrt(29 ** 2 - x ** 2) * 0.8);
      const a = round(87 - Math.sqrt(max(0, 17 ** 2 - x ** 2)) * 0.82);
      dot(g, '#1b4278', x + gate, z, 1, a - z);
      dot(g, x % 9 === 0 ? '#1d4b83' : '#27679a', x + gate, z, 1, a - z - 3);
      dot(g, '#4ab0bb', x + gate, z, 1, 2);
      if (!rand(3)) dot(g, '#16a594', x + gate, z - 2, 2, 3 + rand(7));
    }
    dot(g, '#173566', gate - 4, 60, 9, 11);
    dot(g, '#7adbce', gate - 3, 61, 7, 9);
    oval(g, '#25799b', gate, 65, 3);
    glint(g, gate, 65, '#abfff9', 2);
    if (night) dot(g, '#25154d5a', 0, 60, W, 106);

    for (let x = 0; x < W; x++) {
      const z = round(136 + sin(x * 0.044) * 3 - 4 * cos(x * 0.014) + rand(2));
      dot(g, night ? '#3b4787' : '#519fc5', x, z - 10, 1, 19);
      dot(g, night ? '#8c7ea5' : '#ffe09c', x, z, 1, H - z);
      dot(g, night ? '#aa93bc' : '#fff4c4', x, z, 1, 3);
      for (let i = 0; i < 3; i++)
        dot(g, rand(2) ? '#412e6244' : '#fff8e55e', x, z + 4 + rand(24), rand(4) + 1);
    }
    function rock(x, z, r, h) {
      const cap = night ? '#6176c0' : '#479fc0';
      for (let a = -r; a < r; a++) {
        const top = round(h * Math.sqrt(1 - (a * a) / (r * r)) * 0.82) + rand(3);
        dot(front, '#112b51', x + a, z - top, 1, top + 1);
        dot(front, '#22497b', x + a, z - top, 1, top * 0.67);
        dot(front, cap, x + a, z - top, 1, 2 + rand(2));
        if (!rand(4)) dot(front, '#1a6d92', x + a, z - top + 2, 3, 1 + rand(5));
      }
    }
    function coral(x, z, size, colors) {
      function branch(x, z, len, bias, depth) {
        const b = depth;
        for (let i = 0; i < len; i++) {
          x += bias + sin(i * 0.45) * 0.36;
          z -= 1;
          dot(front, colors[0], x - b, z, 2 * b + 1, 3);
          dot(front, colors[1], x - b, z, b + 1, 2);
          if (i === len - 2) dot(front, colors[2], x - b, z, b + 2, 1);
        }
        if (depth) for (const d of [-1, 1]) branch(x, z, 3 + rand(5), bias * 0.38 + d * 0.78, depth - 1);
        else oval(front, colors[2], x, z, 1);
      }
      for (const d of [-1, 0, 1]) branch(x, z, size + rand(5), d * 0.9, 2);
    }
    const pink = ['#ce3262', '#ff697a', '#ffbd90'];
    const violet = ['#5d39a4', '#bb6ae5', '#ffd3ff'];
    const blades = [];
    for (const dir of [1, -1]) {
      const side = (offset) => (dir === 1 ? offset : W - 1 - offset);
      for (let i = 0; i < 5; i++) rock(side(i * 12), 154 - i * 4, rand(10) + 18, rand(16) + 16);
      for (let j = 0; j < 14; j++) {
        const x = side(rand(43) + 1),
          height = rand(47) + 23;
        blades.push({ x, y: 138 + rand(9), height, phase: rand(33), shade: j % 3 });
      }
      coral(side(dir > 0 ? 48 : 37), 142, dir > 0 ? 15 : 6, pink);
      coral(side(dir > 0 ? 66 : 71), 156, dir > 0 ? 4 : 11, violet);
      for (let i = 0; i < 6; i++) {
        const x = side(16 + i * 4),
          yy = 127 + rand(19);
        dot(front, '#8556b9', x, yy, 6, 24);
        dot(front, '#dc80d8', x + 1, yy, 2, 21);
        oval(front, '#ffd5c5', x + 3, yy, 3, 2);
        oval(front, '#893e95', x + 3, yy, 2, 1);
      }
      for (let i = 0; i < 7; i++) rock(side(i * 13), 174, rand(9) + 15, 17 + rand(15));
      for (let j = 0; j < 32; j++) {
        const x = side(rand(77)),
          z = 154 + rand(19);
        oval(front, '#064d69', x, z, 4, 2);
        oval(front, '#04b999', x, z - 2, 4, 2);
        dot(front, '#8cf68e', x - 2, z - 4, 4);
      }
    }
    for (let i = 0; i < 65; i++) {
      const x = rand(W),
        z = 145 + rand(23);
      oval(front, '#69557c', x, z, rand(3) + 1, 1);
      dot(front, '#faca96', x - 1, z - 1, 2);
    }
    for (const x of [round(W * 0.29), round(W * 0.68)]) {
      const z = 151 + rand(9);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 6; j++)
          oval(
            front,
            j > 1 ? '#ff6453' : '#ffac56',
            x + sin(i * 1.257) * j,
            z + cos(i * 1.257) * j,
            j < 2 ? 2 : 1,
          );
      dot(front, '#fffdbd', x - 1, z - 1, 2, 2);
    }
    // Buried scallop and pearl at the edge of the sandbank.
    const pearl = round(W * 0.45);
    oval(front, '#644276', pearl, 155, 15, 3);
    for (let a = -2; a <= 2; a++) {
      const x = pearl + a * 4,
        y = 144 + abs(a) * 2;
      oval(front, '#6c417e', x, y, 4, 6);
      oval(front, '#dc7db8', x, y, 3, 5);
      dot(front, '#ffd7c8', x - 1, y - 4, 2);
    }
    glow(front, '#6efffb', pearl, 148, 12);
    oval(front, '#557dce', pearl, 148, 5);
    oval(front, '#c7ffff', pearl, 147, 4);
    dot(front, '#ffffff', pearl - 2, 145, 2, 2);
    oval(front, '#a44981', pearl, 154, 12, 3);
    oval(front, '#fe93af', pearl, 153, 12, 2);
    dot(front, '#ffdfbd', pearl - 10, 152, 20);
    for (let a = -1; a <= 1; a++) dot(front, '#c16485', pearl + a * 4, 154, 2, 2);
    return { water: g.canvas, front: front.canvas, light: shaft.canvas, blades };
  }
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function btn(cls, text, action) {
    const node = el('button', cls, text);
    node.type = 'button';
    node.onclick = action;
    return node;
  }
  let sprites;
  const scales = [1.02, 1.12, 0.95, 1.24, 1.04, 1, 0.66];
  const alive = (id, kind) => (id === 6 ? 'guest-' + kind : kinds[id][0] + '-' + kind);
  const fishName = (t, i) => t(kinds[i][1], kinds[i][2]);
  const records = () => {
    const local = window.Fishing?.guide?.(),
      book = site.read('fish.v1', {});
    return kinds.slice(0, 6).map(([key, , , lo, hi]) => {
      const f = (Array.isArray(local) && local.find((s) => s.id === key)?.record) || book?.[key];
      return Number.isSafeInteger(f?.count) &&
        f.count > 0 &&
        Number.isInteger(f.best) &&
        f.best >= lo &&
        f.best <= hi
        ? f
        : null;
    });
  };

  window.IslandTrips.register('reef', ({ d, t, motion, award, has, read, write, go }) => {
    sprites ??= kinds.map((_, i) => [-1, 0, 1].map((beat) => fishFrame(i, beat)));
    const raw = read({}) || {};
    let night = raw.night === true,
      paused = false,
      covered = false,
      dead = false,
      raf = 0,
      last = 0,
      clock = 0;
    let swimmers = [],
      crumbs = [],
      effects = [],
      selected = -1,
      target = null,
      caught = [],
      W = 384,
      decor;
    let timeout;
    const touched = new Set(),
      counts = {};
    for (let i = 0; i <= 6; i++)
      for (let j = 0; j < (i === 6 ? 7 : 3); j++) {
        const key = alive(i, j);
        if (Array.isArray(raw.touched) && raw.touched.slice(0, 25).includes(key)) touched.add(key);
      }
    function save() {
      write({ night, counts, touched: [...touched] });
    }
    function earn(n) {
      const key = 'reef-' + n;
      if (!has(key)) award(key);
    }
    const panel = el('div', 'rf-panel');
    const stage = el('div', 'rf-stage');
    const tank = el('canvas', 'rf-tank');
    tank.height = H;
    tank.tabIndex = 0;
    tank.dataset.cursor = 'hand';
    tank.setAttribute('role', 'group');
    tank.setAttribute(
      'aria-label',
      t(
        '水族馆，方向键选择鱼，回车轻触，空格喂食。',
        'Aquarium. Arrow keys select fish, Enter touches a fish and Space feeds the school.',
      ),
    );
    tank.title = tank.getAttribute('aria-label');
    const g = tank.getContext('2d');
    const meter = el('div', 'rf-meter');
    const awake = el('div', 'rf-lights');
    const light = btn('rf-light', '', () => {
      night = !night;
      save();
      decor = scenery(W, night);
      refresh();
      paint();
    });
    const freeze = btn('rf-pause', '', () => {
      paused = !paused;
      refresh();
      schedule();
    });
    awake.append(light, freeze);
    stage.append(tank, awake, meter);

    const controls = el('div', 'rf-controls');
    const hint = t('轻触小鱼，或点水面撒食。', 'Touch a fish or tap the water to feed it.');
    const message = el('span', 'rf-tip', hint);
    message.role = 'status';
    const feedBtn = btn('mini gold rf-feed', t('喂食', 'Feed'), () => feed(W * 0.5, 58));
    const fishBtn = btn('mini rf-fish', t('去钓鱼', 'Fish'), () => go('fish'));
    controls.append(message, feedBtn, fishBtn);
    const ledger = el('div', 'rf-book');
    const top = el('div', 'rf-heading');
    const ratio = el('span', 'rf-count');
    top.append(el('h3', '', t('海湾鱼谱', 'Bay collection')), ratio);
    const slots = el('div', 'rf-slots');
    slots.role = 'group';
    slots.setAttribute('aria-label', t('鱼类图鉴', 'Field guide'));
    const buttons = kinds.slice(0, 6).map(([key], i) => {
      const b = btn('rf-slot', '', () => {
        selected = i;
        target = swimmers.find((f) => f.i === i);
        refresh();
        paint();
      });
      b.dataset.species = key;
      const canvas = el('canvas', '');
      canvas.width = 40;
      canvas.height = 26;
      b.append(canvas, el('span', 'rf-pop'));
      slots.append(b);
      return b;
    });
    const entry = el('div', 'rf-entry'),
      details = el('div', 'rf-info'),
      title = el('strong', ''),
      desc = el('span', '');
    details.append(title, desc);
    const stock = el('div', 'rf-stock');
    const sub = btn('mini rf-minus', '−', () => change(-1));
    const add = btn('mini gold rf-plus', '＋', () => change(1));
    sub.setAttribute('aria-label', t('收回一条', 'Remove one from display'));
    add.setAttribute('aria-label', t('放养一条', 'Display one more'));
    const num = el('span', 'rf-num');
    stock.append(sub, num, add);
    entry.append(details, stock);
    ledger.append(top, slots, entry);
    panel.append(stage, controls, ledger);
    d.body.replaceChildren(panel);

    function sync() {
      const data = records();
      if (selected < 0 || (!caught[selected] && data.some(Boolean)))
        selected = max(0, data.findIndex(Boolean));
      caught = data;
      for (const [i, f] of caught.entries()) {
        const id = kinds[i][0];
        if (!f) {
          delete counts[id];
          continue;
        }
        const n = counts[id] ?? raw.counts?.[id];
        counts[id] = Number.isInteger(n) && n >= 0 ? min(n, 3, f.count) : 1;
      }
      repopulate();
      refresh();
      paint();
    }
    function refresh() {
      let showing = 0;
      buttons.forEach((button, i) => {
        const found = !!caught[i],
          count = counts[kinds[i][0]] || 0;
        if (count) showing++;
        const label = found
          ? fishName(t, i) + t('，放养 ', ' on display ') + count
          : t('未发现鱼种 ', 'Undiscovered fish ') + (i + 1);
        button.title = label;
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', i === selected);
        const canvas = button.firstChild;
        if (button.dataset.known !== String(found)) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, 40, 26);
          ctx.drawImage(found ? sprites[i][1] : fishFrame(i, 0, true), 0, 0);
          button.dataset.known = String(found);
        }
        button.lastChild.textContent = count ? '×' + count : found ? '' : '?';
      });
      const n = counts[kinds[selected][0]] || 0,
        f = caught[selected];
      const number = caught.filter(Boolean).length;
      ratio.textContent = t('图鉴 ', 'Caught ') + number + '/6 · ' + t('放养 ', 'On view ') + showing + '/6';
      title.textContent = f ? fishName(t, selected) : t('尚未发现', 'Undiscovered');
      desc.textContent = f
        ? t(
            '钓获 ' + f.count + ' 条 · 最长 ' + f.best + ' cm',
            'Caught ' + f.count + ' · Best ' + f.best + ' cm',
          )
        : t('在码头钓到新鱼，它就会来这里安家。', 'Each new catch at the pier joins the reef.');
      stock.hidden = !f;
      if (f) {
        const limit = min(3, f.count);
        num.textContent = t('放养 ', 'On view ') + n + '/' + limit;
        sub.disabled = !n;
        add.disabled = n === limit;
      }
      meter.textContent = t('亲近 ', 'Befriended ') + min(3, touched.size) + '/3';
      for (const [b, symbol, label] of [
        [light, night ? 'sun' : 'moon', night ? t('切换日景', 'Daylight') : t('切换夜景', 'Moonlight')],
        [
          freeze,
          paused ? 'play' : 'pause',
          paused ? t('继续游动', 'Resume swimming') : t('暂停游动', 'Pause swimming'),
        ],
      ]) {
        b.title = label;
        b.setAttribute('aria-label', label);
        b.innerHTML = window.icon(symbol);
      }
      freeze.hidden = !motion();
    }
    function tell(text) {
      clearTimeout(timeout);
      message.textContent = text;
      timeout = setTimeout(() => {
        if (dead) return;
        message.textContent = hint;
        if (!motion() || paused) {
          crumbs = [];
          effects = [];
          if (active()) paint();
        }
      }, 2800);
    }
    function change(delta) {
      const key = kinds[selected][0],
        f = caught[selected];
      if (!f) return;
      counts[key] = bound(counts[key] + delta, 0, min(3, f.count));
      save();
      repopulate();
      refresh();
      target = swimmers.find((s) => s.i === selected);
      if (target && delta > 0) touchEffect(target);
      tell(
        delta > 0
          ? t('新伙伴入水啦。', 'A new friend dives in.')
          : t('已收回，鱼谱中的记录仍会保留。', 'Back in the guide. Your catch record is safe.'),
      );
      paint();
      schedule();
    }
    function repopulate() {
      const next = [];
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < (i === 6 ? 7 : counts[kinds[i][0]]); j++) {
          const key = alive(i, j);
          const prev = swimmers.find((f) => f.key === key);
          const n = i === 6 ? j : i + j * 6;
          const [sx, sy] =
            i === 6
              ? [
                  [0.09, 74],
                  [0.34, 34],
                  [0.35, 68],
                  [0.53, 64],
                  [0.5, 119],
                  [0.91, 75],
                  [0.33, 112],
                ][j]
              : [
                  [0.18, 52],
                  [0.43, 93],
                  [0.62, 39],
                  [0.76, 102],
                  [0.21, 97],
                  [0.83, 52],
                ][i];
          const x = bound(sx + (j && i !== 6 ? (j === 1 ? 0.11 : -0.11) : 0), 0.08, 0.92);
          const y = sy + (j && i !== 6 ? (sy < 74 ? 15 : -15) : 0);
          next.push(
            prev || {
              i,
              key,
              x: W * x,
              y,
              phase: n * 2.17 + i,
              dir: n % 2 ? 1 : -1,
              vx: n % 2 ? 12 : -12,
              vy: 0,
            },
          );
        }
      swimmers = next;
      if (caught.every((f, i) => f && counts[kinds[i][0]])) earn(3);
    }
    function touchEffect(f) {
      effects.push({ x: f.x, y: f.y - 17, life: 1.1 });
      if (effects.length > 12) effects.shift();
    }
    function touch(f) {
      target = f;
      if (f.i !== 6) selected = f.i;
      touched.add(f.key);
      save();
      touchEffect(f);
      if (touched.size >= 3) earn(2);
      tell(fishName(t, f.i) + t('轻轻碰了碰你的手心。', ' brushes your palm.'));
      refresh();
      paint();
      schedule();
    }
    function feed(x, y) {
      earn(1);
      crumbs = Array.from({ length: 12 }, (_, i) => ({
        x: bound(x + sin(i * 2.4) * 19, 16, W - 16),
        y: bound(y - 10 + i * 1.3, 18, 108),
        life: 6,
      }));
      tell(t('开饭啦！小鱼们闻到了虾米香。', 'Dinner time! The school smells shrimp.'));
      paint();
      schedule();
    }
    // Each fish steers towards a moving school center or a chosen morsel.
    // Nearby neighbors spread out and line up without sharing identical paths.
    function update(dt) {
      for (const a of crumbs) {
        a.y += 4 * dt;
        a.life -= dt;
      }
      for (const [i, f] of swimmers.entries()) {
        const u = clock * 0.58 + f.phase;
        const homeX = W * (0.5 + 0.24 * sin(clock * 0.26 + f.phase * 0.45)) + cos(u * 0.62) * W * 0.2;
        const homeY = 79 + 34 * cos(u * 0.67) + sin(u * 0.75) * 19;
        const morsel = crumbs.length ? crumbs[i % crumbs.length] : null;
        const dx = (morsel?.x ?? homeX) - f.x,
          dy = (morsel?.y ?? homeY) - f.y;
        const len = max(1, hypot(dx, dy));
        if (morsel && len < 9) morsel.life = 0;
        let vx = (dx * (morsel ? 58 : 17)) / max(22, len),
          vy = (dy * (morsel ? 55 : 14)) / max(22, len) + sin(u) * 3;
        for (const b of swimmers) {
          if (b === f) continue;
          const ax = f.x - b.x,
            ay = f.y - b.y,
            dist = ax * ax + ay * ay;
          const spacing = f.i === 6 && b.i === 6 ? 640 : 1350;
          if (dist < spacing) {
            const weight = (1 - dist / spacing) * (morsel ? 0.78 : 2.25);
            vx += ax * weight;
            vy += ay * weight;
          } else if (dist < 3300) {
            vx += (b.vx - f.vx) * 0.045;
            vy += (b.vy - f.vy) * 0.04;
          }
        }
        const a = 1 - Math.exp(-dt * 2.8);
        f.vx += (vx - f.vx) * a;
        f.vy += (vy - f.vy) * a;
        f.x = bound(f.x + f.vx * dt, 13, W - 13);
        f.y = bound(f.y + f.vy * dt, 23, 126);
        if (abs(f.vx) > 2.5) f.dir = Math.sign(f.vx);
      }
      crumbs = crumbs.filter((a) => a.life > 0);
      for (const a of effects) {
        a.y -= 16 * dt;
        a.life -= dt;
      }
      effects = effects.filter((a) => a.life > 0);
    }
    function paint() {
      if (!decor || dead) return;
      g.drawImage(decor.water, 0, 0);
      const at = clock;
      g.drawImage(decor.light, round(-12 + sin(at * 0.53) * 9), 0);
      for (let x = 0; x < W; x += 2) {
        const rise = sin(x * 0.075 + at) * 2 + sin(x * 0.2 - at) * 1.4;
        dot(g, '#d9ffffa0', x, 4 + rise, 2, 1);
        dot(g, '#caffff45', x, 10 - rise * 0.7, 2, 1);
        for (let k = 0; k < 3; k++) {
          const wave = sin(0.11 * x + at * 0.77 + k) * 2 + cos(0.028 * x - at * 0.86 + k) * 3;
          if (Math.sin(x * 0.22 + k * 0.6 - at) > 0.18) dot(g, '#fffdca75', x, 139 + k * 8 + wave, 2, 1);
        }
      }
      for (let j = 0; j < 34; j++) {
        const x = ((((j * 37 - at * 5) % (W + 40)) + W + 40) % (W + 40)) - 20;
        const y = 38 + sin(j * 7 + at) * 6 + (j % 7) * 2;
        dot(g, '#12659a80', x, y, 5, 2);
        dot(g, '#12659a80', x + 5, y - 1, 1, 4);
      }
      const pearlX = round(W * 0.45);
      for (const f of decor.blades) {
        const a = at * 0.84 + f.phase;
        const palette = [
          ['#165670', '#008c8f', '#59de9a'],
          ['#155a73', '#0cb591', '#96ed84'],
          ['#155574', '#138896', '#6ecabb'],
        ][f.shade];
        for (let j = 0; j < f.height; j += 2) {
          const x = round(f.x + sin(j * 0.087 + a) * 5 * (j / f.height) + sin(a * 0.9) * 2);
          const b = round(1 + sin(j * 0.15 + f.phase) ** 2 * 2.1);
          dot(g, palette[0], x - 1, f.y - j, b + 3, 2);
          dot(g, palette[1], x, f.y - j, b + 1, 2);
          dot(g, palette[2], x, f.y - j, 1, 2);
          if (j % 12 === 0 && j > 0) {
            const dir = j % 24 === 0 ? -1 : 1;
            for (let z = 0; z < 7; z++) {
              const width = round(2.2 * sin(z * 0.44)) + 1;
              dot(g, palette[1], x + dir * (z + 1) * 0.75, f.y - j - z, width);
              dot(g, palette[2], x + dir * (z + 1) * 0.75, f.y - j - z);
            }
          }
        }
      }
      for (let i = 0; i < 43; i++) {
        const x = ((i * 81 + 16) % W) + sin(at + i * 0.8) * 3;
        const y = 145 - ((i * 47 + at * (3 + (i % 7))) % 144);
        if (i % 4 === 0) {
          dot(g, '#cfffff8f', x - 1, y, 3, 3);
          dot(g, '#268dbb', x, y + 1);
          dot(g, '#e5ffff', x - 1, y);
        } else if (i % 5 === 0) glint(g, x, y, '#9afcffac', 1);
        else dot(g, '#e1ffefba', x, y);
      }
      for (const f of swimmers) {
        const scale = scales[f.i] * (f.i === 6 ? 1 + 0.11 * sin(f.phase) : 1);
        const frame = sprites[f.i][[0, 1, 2, 1][floor((at * (5 + min(6, abs(f.vx) * 0.13)) + f.phase) % 4)]];
        if (f.i === 5) glow(g, '#fff357', f.x + f.dir * 12, f.y - 9, 16);
        g.save();
        g.translate(round(f.x), round(f.y));
        g.scale(-f.dir, 1);
        const length = round(40 * scale),
          height = round(26 * scale);
        g.drawImage(frame, -round(length / 2), -round(height / 2), length, height);
        g.restore();
        if (f === target) {
          const x = f.x,
            y = f.y - 15;
          dot(g, INK, x - 4, y - 4, 9, 3);
          dot(g, INK, x - 2, y - 1, 5, 2);
          dot(g, INK, x, y + 1, 1, 1);
          dot(g, '#ffda4b', x - 3, y - 3, 7);
          dot(g, '#ffda4b', x - 2, y - 2, 5);
          dot(g, '#ffda4b', x - 1, y - 1, 3);
        }
      }
      g.drawImage(decor.front, 0, 0);
      if (sin(at * 1.4) > 0.68) glint(g, pearlX - 3, 143, '#fffbc6');
      for (const a of crumbs) {
        dot(g, INK, a.x - 1, a.y - 1, 4, 4);
        dot(g, '#ffb74b', a.x, a.y, 2, 2);
        dot(g, '#fffa9f', a.x, a.y);
      }
      for (const a of effects) {
        for (const [n, mask] of [
          '0110110',
          '1111111',
          '1111111',
          '0111110',
          '0011100',
          '0001000',
        ].entries()) {
          for (let i = 0; i < 7; i++) if (mask[i] === '1') dot(g, '#ff527d', a.x - 3 + i, a.y + n - 8);
        }
        dot(g, '#fff2be', a.x - 2, a.y - 7);
      }
    }
    function resize() {
      const old = W;
      W = bound(round(stage.clientWidth / 2), 218, 440);
      if (tank.width === W && decor) return;
      tank.width = W;
      for (const f of [...swimmers, ...effects, ...crumbs]) f.x *= W / old;
      g.imageSmoothingEnabled = false;
      decor = scenery(W, night);
      paint();
    }
    function pick(e) {
      const box = tank.getBoundingClientRect();
      const x = ((e.clientX - box.left) * W) / box.width,
        y = ((e.clientY - box.top) * H) / box.height;
      let nearest,
        score = Infinity;
      for (const f of swimmers) {
        const dist = hypot(x - f.x, (y - f.y) * 1.3);
        if (dist < score && dist < max(14, 18 * scales[f.i])) {
          nearest = f;
          score = dist;
        }
      }
      if (nearest) touch(nearest);
      else feed(x, y);
    }
    tank.onclick = pick;
    tank.onkeydown = (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      if (e.key.startsWith('Arrow')) {
        const dir = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1;
        const index = swimmers.indexOf(target);
        target = swimmers[index < 0 ? 0 : (index + dir + swimmers.length) % swimmers.length];
        tell(fishName(t, target.i) + ' · ' + t('回车轻触', 'Enter to touch'));
        paint();
      } else if (e.key === 'Enter') touch(target || swimmers[0]);
      else if (e.key === ' ') feedBtn.click();
      else return;
      e.preventDefault();
    };
    const active = () => !dead && !covered && !document.hidden;
    function frame(now) {
      raf = 0;
      if (!active() || paused || !motion()) return;
      if (!last || now - last >= 32) {
        const dt = min(0.08, (now - (last || now)) / 1000);
        last = now;
        clock += dt;
        update(dt);
        paint();
      }
      raf = requestAnimationFrame(frame);
    }
    function schedule() {
      cancelAnimationFrame(raf);
      last = 0;
      if (active() && !paused && motion()) raf = requestAnimationFrame(frame);
    }
    const observer = new ResizeObserver(resize);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const recheck = () => {
      if (active()) {
        refresh();
        paint();
      }
      schedule();
    };
    const reload = () => {
      if (active()) sync();
    };
    const controller = new AbortController();
    const listen = (node, type, callback) =>
      node.addEventListener(type, callback, { signal: controller.signal });
    listen(reduce, 'change', recheck);
    listen(document, 'visibilitychange', recheck);
    listen(window, 'storage', (e) => {
      if (e.key?.endsWith('.fish.v1') || e.key === null) reload();
    });
    d.pause = (flag) => {
      covered = flag;
      schedule();
    };
    d.resume = () => {
      covered = false;
      sync();
      schedule();
    };
    d.destroy = () => {
      dead = true;
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(timeout);
    };
    resize();
    sync();
    observer.observe(stage);
    schedule();
  });
})();
