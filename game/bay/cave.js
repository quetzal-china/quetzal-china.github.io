// The Moonwake shafts. Integer tile IDs keep the trail and every pickup in one save.
(() => {
  'use strict';
  const W = 13,
    H = 9,
    T = 24,
    N = W * H;
  const { min, max, round, abs, floor, sin } = Math;
  const X = (i) => i % W,
    Y = (i) => floor(i / W),
    at = (x, y) => y * W + x;
  const dx = [-1, 0, 0, 1],
    dy = [0, -1, 1, 0],
    dirs = ['left', 'up', 'down', 'right'];
  const controls = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowDown: 2, KeyS: 2, ArrowRight: 3, KeyD: 3 };
  const neighbors = (p) => dx.map((d, i) => at(X(p) + d, Y(p) + dy[i]));
  const posX = (i) => X(i) * T + 12,
    posY = (i) => Y(i) * T + 12;
  function randomizer(seed) {
    let value = seed >>> 0;
    return (n) => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return floor((value * n) / 4294967296);
    };
  }

  // The guaranteed trail costs at most ten steps from landing to ladder.
  // Grow side passages around it, rejecting obstructions that strand any floor tile.
  function search(board, origin) {
    const previous = new Int16Array(N).fill(-1);
    const queue = [origin];
    previous[origin] = origin;
    for (let i = 0; i < queue.length; i++) {
      for (const p of neighbors(queue[i])) {
        if (board[p] !== '.' || previous[p] !== -1) continue;
        previous[p] = queue[i];
        queue.push(p);
      }
    }
    return { previous, queue };
  }
  function path(run, target) {
    // Among equally short routes, prefer a visible oil flask. Hidden pickups
    // never affect the preview and cannot inadvertently reveal the fog.
    const { previous, queue } = search(run.board, run.pos);
    const route = [];
    if (previous[target] < 0) return route;
    const distance = new Uint8Array(N),
      score = new Int16Array(N);
    const weight = { oil: 8, gem: 3, ore: 2, cache: 1, ladder: -30 };
    for (const p of queue.slice(1)) {
      const d = (distance[p] = distance[previous[p]] + 1);
      for (const a of neighbors(p)) {
        if (run.board[a] === '.' && distance[a] === d - 1 && score[a] > score[previous[p]]) previous[p] = a;
      }
      score[p] = score[previous[p]] + (run.seen[p] ? weight[run.pickups[p]] || 0 : 0);
    }
    for (let p = target; p !== run.pos; p = previous[p]) route.push(p);
    return route.reverse();
  }
  function reveal(run) {
    for (let i = 0; i < N; i++) {
      const x = X(i) - X(run.pos),
        y = Y(i) - Y(run.pos);
      if (run.chart || x * x + y * y <= 12) run.seen[i] = 1;
    }
  }
  function descend(run, chart = false) {
    const level = ++run.level,
      rng = randomizer(run.seed + Math.imul(level, 0xc2b2ae35));
    const flip = level === 2;
    const tile = (x, y) => at(flip ? W - 1 - x : x, y);
    const board = Array.from({ length: N }, (_, i) => (X(i) * Y(i) && X(i) < W - 1 && Y(i) < H - 1 ? '.' : '#'));
    let y = 3 + rng(3);
    const trail = [tile(2, y)];
    for (let x = 3; x <= 10; x++) {
      trail.push(tile(x, y));
      if (x === 4 || x === 8) {
        y += rng(2) ? 1 : -1;
        trail.push(tile(x, y));
      }
    }
    const start = trail[0],
      exit = trail.at(-1);
    let cells = (W - 2) * (H - 2);
    const offTrail = search(board, start).queue.filter((i) => !trail.includes(i));
    for (let i = offTrail.length - 1; i > 0; i--) {
      const j = rng(i + 1);
      [offTrail[i], offTrail[j]] = [offTrail[j], offTrail[i]];
    }
    for (const p of offTrail) {
      if (cells <= 51) break;
      board[p] = rng(3) ? '#' : '~';
      if (search(board, start).queue.length === cells - 1) cells--;
      else board[p] = '.';
    }
    const pickups = {
      [trail[1 + rng(2)]]: 'ore',
      [trail[5]]: 'gem',
      [trail[7]]: 'oil',
      [exit]: level === 3 ? 'relic' : 'ladder',
    };
    const sides = offTrail.filter((i) => board[i] === '.');
    for (const kind of ['ore', 'cache', 'oil']) {
      const index = sides.findIndex((p) => abs(Y(p) - Y(start)) >= 2);
      pickups[sides.splice(max(0, index), 1)[0]] = kind;
    }
    Object.assign(run, {
      board: board.join(''),
      pos: start,
      start,
      exit,
      pickups,
      seen: Array(N).fill(0),
      chart,
      richCache: chart,
      dir: flip ? 'left' : 'right',
      offer: false,
    });
    reveal(run);
  }
  function fresh(bridge) {
    const fuel = bridge ? 28 : 20;
    const run = {
      seed: floor(Math.random() * 4294967296),
      level: 0,
      fuel,
      maxFuel: fuel,
      bag: { ore: 0, gem: 0, coin: 0 },
    };
    descend(run);
    return run;
  }

  // Small, hard-edged pixels throughout, including faceted rock and broken seams.
  function box(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), w, h);
  }
  function glow(g, x, y, r, rgb) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(' + rgb + ',.54)');
    grad.addColorStop(0.52, 'rgba(' + rgb + ',.19)');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    box(g, grad, x - r, y - r, 2 * r, 2 * r);
  }
  function spark(g, x, y, c = '#fffdd0', r = 2) {
    box(g, c, x - r, y, r * 2 + 1);
    box(g, c, x, y - r, 1, r * 2 + 1);
  }
  function facet(g, x, y, r, h, c) {
    for (let i = 0; i < h; i++) {
      const half = max(1, min(r, round(((i + 1) * r) / (h * 0.35)), round(((h - i) * r) / (h * 0.3))));
      const edge = round(half * 0.4);
      box(g, c[0], x - half, y + i, half * 2 + 1);
      if (half > 1 && i < h - 1) {
        box(g, c[1], x - half + 1, y + i, half * 2 - 1);
        box(g, c[2], x - half + 1, y + i, half + edge - 1);
        if (i < h * 0.55) box(g, c[3], x - half + 1, y + i, max(1, half - edge - 1));
      }
    }
    box(g, c[3], x - 1, y + 1, 2);
  }
  const palettes = [
    ['#171535', '#2d2b55', '#464377', '#73679b', '#3b3860', '#57547e', '#6e699c', '#9182b1'],
    ['#0b2137', '#144260', '#265879', '#4881a0', '#285065', '#386680', '#49839a', '#649caf'],
    ['#231434', '#43234f', '#69396d', '#96568d', '#4e365b', '#72517a', '#95638f', '#b68ab0'],
  ];
  const blue = ['#22215e', '#4d36cc', '#12c8f6', '#e0ffff'];
  const bronze = ['#40203d', '#b74635', '#ee803e', '#ffe387'];

  function terrain(run) {
    const canvas = document.createElement('canvas');
    canvas.width = W * T;
    canvas.height = H * T;
    const g = canvas.getContext('2d'),
      c = palettes[run.level - 1];
    const rng = randomizer(run.seed + run.level * 2347);
    const pools = [],
      lights = [];
    for (let i = 0; i < N; i++) {
      const x = X(i) * T,
        y = Y(i) * T;
      const tile = run.board[i];
      g.save();
      g.translate(x, y);
      if (tile === '.') {
        box(g, c[4], 0, 0, T, T);
        box(g, c[5], 1, 1, 22, 22);
        box(g, c[6], 1, 1, 21, 2);
        box(g, c[6], 1, 2, 2, 19);
        box(g, c[4], 20, 20, 3, 3);
        box(g, c[5], 3, 2 + rng(8), 18, 8);
        for (let k = 0; k < 12; k++) box(g, k % 3 ? c[6] : c[4], 2 + rng(19), 3 + rng(18), 1 + rng(3));
        if (rng(3) === 0) {
          const n = 4 + rng(12);
          for (let k = 0; k < 5; k++) box(g, c[4], n + floor(k / 2), k * 2, 2, 2);
        }
        if (run.board[i - W] === '#') {
          box(g, '#05052055', 0, 0, T, 4);
          box(g, '#05052033', 0, 4, T, 2);
        }
        if (run.board[i - 1] === '#') box(g, '#0505203a', 0, 0, 3, T);
        if (i === run.start) {
          for (let k = 0; k < 4; k++) {
            box(g, '#52344a', 2, 2 + k * 5, 20, 5);
            box(g, '#b27a54', 2, 2 + k * 5, 20, 3);
            box(g, '#ebbc80', 3, 2 + k * 5, 18);
          }
          for (const n of [4, 17]) box(g, '#515377', n, 1, 2, 21);
        }
      } else if (tile === '~') {
        box(g, '#101a48', 0, 0, T, T);
        box(g, '#11629a', 1, 4, 22, 19);
        box(g, '#0c3d74', 1, 5, 22, 9);
        box(g, '#0a2759', 2, 4, 21, 5);
        for (let k = 0; k < 12; k++) box(g, k % 2 ? '#1b8ec1' : '#209db5', 1 + rng(16), 8 + rng(15), 2 + rng(5));
        box(g, '#48dcd2', 1, 22, 21);
        for (const k of [0, 1, 2]) box(g, '#489ca9', 1 + 8 * k, 20 - rng(4), 2, 2);
        pools.push(i);
      } else {
        box(g, c[0], 0, 0, T, T);
        const dy = rng(4);
        box(g, c[1], 1, 3 + dy, 22, 19 - dy);
        for (let k = 0; k < 5; k++) {
          const u = 1 + k * 4,
            v = 1 + rng(6);
          box(g, c[2], u, v, 5, 10 + rng(5));
          box(g, c[3], u, v, 4, 1 + rng(3));
          box(g, c[1], u + rng(4), 14, 2, rng(6));
          if (rng(4) === 0) box(g, c[0], u + 1, 13, 1, 8);
        }
        for (let k = 0; k < 8; k++) box(g, c[rng(3) + 1], rng(20), 3 + rng(15), 3, 2);
        for (let k = 0; k < 4; k++) {
          const x = 1 + rng(19),
            y = 1 + rng(12);
          box(g, c[3], x, y, 3);
          box(g, c[2], x + 1, y + 1, 2, 2);
        }
        if (rng(4) === 0) {
          const hue = run.level === 3 ? '#fdacde' : '#68e4de';
          const stem = run.level === 3 ? '#984d96' : '#167885';
          for (let k = 0; k < 4; k++) {
            const h = 3 + rng(7);
            box(g, stem, 2 + k * 4, 4, 2, h);
            box(g, hue, 2 + k * 4, 4 + h, 2);
            box(g, stem, 3 + k * 4, 7, 3, 2);
          }
          lights.push(i);
        }
        if (rng(5) === 0) {
          for (let j = 0; j < 3; j++) {
            const n = 4 + j * 6,
              h = 2 + rng(5);
            box(g, '#8c9eb8', n, 19 - h, 2, h);
            box(g, '#9b5081', n - 2, 17 - h, 6, 3);
            box(g, '#ef9db9', n - 1, 16 - h, 4, 2);
            box(g, '#ffedc6', n, 16 - h);
          }
        }
      }
      g.restore();
    }
    return { canvas, pools, lights };
  }

  function marker(g, kind, x, y, t) {
    g.save();
    g.translate(x, y);
    box(g, '#0b092780', -8, 5, 17, 3);
    if (kind === 'ore' || kind === 'gem') {
      const gem = kind === 'gem',
        colors = gem ? blue : bronze;
      glow(g, 0, 0, 17, gem ? '30,224,255' : '255,144,41');
      facet(g, -5, gem ? -5 : -8, 4, gem ? 11 : 9, colors);
      facet(g, 5, -6, 4, gem ? 13 : 10, colors);
      facet(g, 0, gem ? -11 : -3, 5, gem ? 18 : 10, colors);
      if (!gem) {
        facet(g, -6, 1, 3, 6, colors);
        box(g, '#ffb936', -6, 4, 3, 2);
        box(g, '#ffeaa2', 5, 1, 2);
      }
      const twinkle = sin(t * 4 + x);
      spark(g, twinkle > 0 ? -4 : 4, -7, '#fffeda', twinkle > 0.7 ? 2 : 1);
    } else if (kind === 'oil') {
      glow(g, 0, 1, 15, '255,202,42');
      box(g, '#322036', -3, -8, 6, 8);
      box(g, '#fcac54', -2, -7, 4, 3);
      box(g, '#322036', -6, -4, 12, 11);
      box(g, '#ffab27', -5, -3, 10, 9);
      box(g, '#ffff8a', -4, -2, 8, 6);
      box(g, '#23824c', -1, -2, 2, 6);
      box(g, '#23824c', -3, 0, 6, 2);
      box(g, '#fff2ab', -1, 6, 4);
    } else if (kind === 'ladder') {
      box(g, '#110e28', -9, -6, 18, 15);
      for (const n of [-7, 5]) box(g, '#eb9740', n, -6, 2, 15);
      for (let n = -3; n <= 8; n += 4) box(g, '#ffe3a5', -6, n, 12, 2);
      const a = round(sin(t * 3));
      for (let k = 0; k < 5; k++) box(g, '#fff059', -4 + k, -9 + a + k, 9 - 2 * k);
      box(g, '#fff059', -1, -12 + a, 3, 4);
    } else {
      const final = kind === 'relic';
      glow(g, 0, 0, 16, final ? '143,247,255' : '255,202,42');
      box(g, '#351c2e', -9, -5, 18, 13);
      box(g, final ? '#6650c0' : '#ab482d', -8, -4, 16, 11);
      box(g, '#ffd252', -8, -5, 16, 2);
      box(g, '#ffdc54', -8, 0, 16);
      for (const k of [-7, 5]) box(g, '#ffc24b', k, -5, 2, 12);
      box(g, '#fffa93', -2, -1, 4, 4);
      if (final) facet(g, 0, -11, 4, 8, blue);
      else spark(g, 5, -6, '#fffdda');
    }
    g.restore();
  }
  function paint(g, map, run, t, hover, preview, walk) {
    const c = palettes[run.level - 1];
    g.drawImage(map.canvas, 0, 0);
    for (const i of map.pools) {
      const x = posX(i),
        y = posY(i);
      box(g, '#66fff9', x - 6 + sin(t * 2 + i) * 3, y, 4);
      box(g, '#57d5f0', x + sin(t * 3 + i) * 5, y + 4, 5);
    }
    for (const i of map.lights) {
      if (sin(t + i) > 0.44) spark(g, posX(i), posY(i), '#afffff', 1);
    }
    for (let i = 0; i < N; i++) {
      const x = posX(i),
        y = posY(i);
      if (!run.seen[i]) {
        box(g, '#0a0c2b99', x - 12, y - 12, T, T);
        box(g, '#09133233', x - 12, y - 12, T, T);
        if (run.board[i] === '.') {
          box(g, '#8b8ce677', x + ((i * 3) % 12) - 6, y + ((i * 13) % 8) - 5, 2);
          box(g, '#9da2ca40', x - 4, y + 3, 3);
        }
      }
    }
    for (const [key, kind] of Object.entries(run.pickups)) {
      const i = Number(key);
      if (run.seen[i] || i === run.exit) marker(g, kind, posX(i), posY(i), t);
    }
    const px = posX(run.pos),
      py = posY(run.pos);
    glow(g, px, py, 44, '255,207,97');
    for (const p of preview) box(g, '#ffffa5', posX(p) - 1, posY(p) - 1, 3, 3);
    if (hover >= 0 && run.board[hover] === '.') {
      const col = preview.length > run.fuel ? '#ff916c' : '#fff28b';
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          const x = posX(hover) + sx * 10,
            y = posY(hover) + sy * 10;
          box(g, col, x, y, 5 * -sx, sy * -2);
          box(g, col, x, y, sx * -2, 5 * -sy);
        }
    }
    if (run.pos === run.exit && run.pickups[run.pos]) box(g, '#ffe779', px - 7, py + 10, 15);
    window.Sprites.draw(g, 'hero', px, py + 4, { dir: run.dir, t, walk });
    if (run.fuel <= 4) spark(g, px + 9, py - 8, '#ffae47');
    for (const i of [0, W - 1, N - W, N - 1]) {
      const x = posX(i),
        y = posY(i);
      glow(g, x, y, 30, '52,152,255');
      facet(g, x - 5, y - 3, 3, 10, blue);
      facet(g, x + 2, y - 7, 4, 14, blue);
      facet(g, x + 7, y + 1, 3, 7, c);
      spark(g, x - 2, y - 6, '#e1ffff', 1);
    }
    for (const i of [4, 8, 4 * W, 5 * W - 1, N - 5, N - 9]) {
      const x = posX(i),
        y = posY(i);
      glow(g, x, y, 23 + round(2 * sin(t * 2 + i)), '255,132,43');
      box(g, '#1d1838', x - 5, y - 6, 11, 13);
      box(g, '#f0923c', x - 3, y - 4, 7, 9);
      box(g, '#fff5a4', x - 2, y - 3, 5, 6);
      box(g, '#fffdf3', x - 1, y - 1 + round(sin(t * 6 + i)), 2, 3);
      box(g, '#b75d4b', x - 6, y - 6, 13, 2);
      box(g, '#fdc067', x - 5, y - 7, 11);
      box(g, '#944053', x - 4, y + 5, 9);
      box(g, '#ffcd60', x - 2, y + 6, 5);
      if (sin(t * 3 + i) > 0) spark(g, x + 7, y - 5, '#ffe286', 1);
    }
  }

  window.BayCave = class BayCave {
    constructor(container, ctx) {
      const { t } = ctx,
        cave = ctx.state.cave;
      const el = (this.el = document.createElement('section'));
      const controller = (this.controller = new AbortController());
      const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal });
      const button = (key, label, cursor = 'hand') =>
        '<button type="button" data-cv="' + key + '" data-cursor="' + cursor + '">' + label + '</button>';
      const find = (selector) => el.querySelector(selector);
      const action = (key) => find('[data-cv="' + key + '"]');
      const kinds = ['ore', 'gem', 'coin'];
      const names = [t('铜铃巷', 'Copper Chimes'), t('回声潭', 'Echo Pool'), t('月心窟', 'Moonheart')];
      const labels = [t('向左', 'Left'), t('向上', 'Up'), t('向下', 'Down'), t('向右', 'Right')];
      const guide = t(
        '点地图或用方向键行走。每步耗一格灯油，走到矿上就能拾取。',
        'Tap the map or use arrows. A step costs one oil. Walk onto minerals to collect.',
      );
      el.className = 'bay-cave';
      el.lang = ctx.lang;
      el.innerHTML =
        '<div class="cv-wrap">' +
        '<div class="cv-field">' +
        '<canvas class="cv-chart" data-cursor="walk" width="' +
        W * T +
        '" height="' +
        H * T +
        '" tabindex="0" aria-label="' +
        guide +
        '"></canvas>' +
        '<div class="cv-key"></div>' +
        '</div>' +
        '<div class="cv-ledger">' +
        '<div class="cv-title"><h3></h3><b></b></div>' +
        '<div class="cv-fuel"><span></span><b></b></div><div class="cv-track"><i></i></div>' +
        '<div class="cv-bag"><span>' +
        t('矿袋', 'Bag') +
        '</span></div>' +
        '<div class="cv-note" aria-live="polite" role="status"></div>' +
        '<div class="cv-move">' +
        ['←', '↑', '↓', '→'].map((label, i) => button(i, label, 'walk')).join('') +
        '</div>' +
        '<div class="cv-choices">' +
        button('scan', t('探路 −2 灯油', 'Survey −2 oil'), 'inspect') +
        button('descend', t('沿梯下行', 'Descend'), 'travel') +
        button('oil', t('下层 · 灯油 +4', 'Descend · +4 oil'), 'travel') +
        button('chart', t('下层 · 藏宝图', 'Treasure map'), 'travel') +
        button('stay', t('留在这层', 'Stay here')) +
        button('bank', t('升井入库', 'Bank loot'), 'travel') +
        button('retry', t('再下一趟', 'New run'), 'travel') +
        button('forge', t('去修造铺', 'Workshop'), 'travel') +
        '</div>' +
        '</div>' +
        '</div>';
      container.replaceChildren(el);
      const g = find('.cv-chart').getContext('2d');
      const supports = ctx.state.built.bridge;
      let run = cave.run,
        map,
        lastFrame = 0,
        lastStep = 0,
        trail = [],
        hover = -1,
        preview = [],
        note = '',
        held = -1;
      const bagLabels = {};
      for (const key of kinds) {
        const group = document.createElement('span');
        group.title = ctx.item(key);
        group.append(ctx.icon(key, 24));
        bagLabels[key] = document.createElement('b');
        group.append(bagLabels[key]);
        find('.cv-bag').append(group);
      }
      for (const [kind, label] of [
        ['oil', t('灯油 +3', 'Oil +3')],
        ['cache', t('贝币 +4', '4 shells')],
        ['ladder', t('下层入口', 'Ladder')],
      ]) {
        const span = document.createElement('span'),
          icon = document.createElement('canvas');
        icon.width = icon.height = 24;
        marker(icon.getContext('2d'), kind, 12, 12, 0);
        span.append(icon, label);
        find('.cv-key').append(span);
      }
      for (let i = 0; i < 4; i++) action(i).setAttribute('aria-label', labels[i]);

      const resetMotion = () => {
        hover = -1;
        preview = [];
        trail = [];
        held = -1;
      };
      const redraw = (now) =>
        paint(
          g,
          map,
          run,
          ctx.motion() ? now / 1000 : 0,
          hover,
          trail.length ? trail : preview,
          ctx.motion() && now - lastStep < 105 && lastStep > 0 && !!cave.run,
        );
      function refresh() {
        const done = !cave.run,
          choosing = !done && run.offer;
        const atLadder = run.pickups[run.pos] === 'ladder';
        find('.cv-title h3').textContent = done ? t('平安归来', 'Safe return') : names[run.level - 1];
        find('.cv-title b').textContent = run.level + ' / 3';
        const shells = run.richCache ? 8 : 4;
        find('.cv-key span:nth-child(2)').lastChild.nodeValue = t('贝币 +' + shells, shells + ' shells');
        find('.cv-fuel span').textContent = done
          ? t('本次行走', 'Steps taken')
          : run.maxFuel > 20
            ? t('灯油 · 修桥 +8', 'Oil · Bridge +8')
            : t('灯油', 'Lamp oil');
        find('.cv-fuel b').textContent = done ? run.steps || 0 : run.fuel + ' / ' + run.maxFuel;
        find('.cv-track').hidden = done;
        find('.cv-track i').style.width = (100 * run.fuel) / run.maxFuel + '%';
        find('.cv-track i').classList.toggle('cv-low', run.fuel <= 5);
        for (const k of kinds) {
          bagLabels[k].textContent = run.bag[k];
          bagLabels[k].parentNode.setAttribute('aria-label', ctx.item(k) + ' ' + run.bag[k]);
        }
        const warning = run.fuel <= 4 && !choosing && !done ? t(' 灯灭时自动入库。', ' Loot banks at zero.') : '';
        find('.cv-note').textContent = choosing
          ? t(
              '下一层带什么？添四格灯油，或带藏宝图点亮全层，让小宝箱的贝币翻倍。',
              'Choose four extra steps or reveal the next floor and double its shell cache.',
            )
          : note + warning;
        find('.cv-move').hidden = done || choosing;
        action('scan').hidden = done || choosing || atLadder;
        action('scan').disabled = run.chart || run.fuel <= 2;
        action('scan').textContent = run.chart
          ? t('地图已点亮', 'Map revealed')
          : t('探路 −2 灯油', 'Survey −2 oil');
        action('descend').hidden = done || choosing || !atLadder;
        for (const key of ['oil', 'chart', 'stay']) action(key).hidden = !choosing;
        action('bank').hidden = done;
        action('retry').hidden = action('forge').hidden = !done;
        find('.cv-chart').tabIndex = done ? -1 : 0;
        el.classList.toggle('cv-done', done);
        redraw(performance.now());
      }
      function enter() {
        resetMotion();
        if (!cave.run) {
          run = cave.run = fresh(supports);
          cave.runs = (cave.runs || 0) + 1;
        } else if (supports && run.maxFuel === 20) {
          run.maxFuel += 8;
          run.fuel += 8;
        }
        map = terrain(run);
        note = guide;
        ctx.save();
        refresh();
      }
      function bank(out = false) {
        if (!cave.run) return;
        resetMotion();
        // Clear the active run before the atomic trade saves both the bag and
        // the shared stock. Restoring this view can never apply a bag twice.
        cave.run = null;
        if (!ctx.trade({}, { ...run.bag })) {
          cave.run = run;
          note = t('矿袋还在。请再试一次。', 'Loot is safe. Try banking again.');
          refresh();
          return;
        }
        cave.deepest = max(cave.deepest || 1, run.level);
        cave.completed = (cave.completed || 0) + (run.relic ? 1 : 0);
        ctx.save();
        note =
          (out ? t('灯油用尽，吊篮送你回到井口。', 'The lift brought you home at zero oil. ') : '') +
          (run.relic ? t('月心宝箱已找到！', 'Moonheart chest found! ') : '') +
          t('矿袋已入库。', 'Loot banked.');
        refresh();
        ctx.chime('win');
      }
      function step(to) {
        if (!cave.run || run.offer || run.fuel <= 0 || !neighbors(run.pos).includes(to) || run.board[to] !== '.')
          return;
        run.dir = dirs[neighbors(run.pos).indexOf(to)];
        run.pos = to;
        run.fuel--;
        run.steps = (run.steps || 0) + 1;
        reveal(run);
        const kind = run.pickups[to];
        if (kind && kind !== 'ladder') delete run.pickups[to];
        if (kind === 'ladder') {
          resetMotion();
          run.offer = true;
        } else if (kind === 'oil') {
          run.fuel = min(run.maxFuel, run.fuel + 3);
          note = t('添了三格灯油！', 'Three more steps of light!');
        } else if (kind === 'relic') {
          run.relic = true;
          run.bag.gem++;
          run.bag.coin += 6;
          note = t(
            '月心宝箱！月晶 +1，贝币 +6。可升井入库。',
            'Moonheart! +1 moonstone, +6 shells. Bank when ready.',
          );
          trail = [];
        } else if (kind) {
          const key = kind === 'cache' ? 'coin' : kind;
          const amount = key === 'coin' ? (run.richCache ? 8 : 4) : key === 'ore' ? 2 : 1;
          run.bag[key] += amount;
          note = ctx.item(key) + ' +' + amount + ' · ' + t('升井后入库。', 'Bank when ready.');
        }
        if (!run.fuel) {
          bank(true);
          return;
        }
        ctx.save();
        ctx.chime(kind ? 'win' : 'step');
        refresh();
      }
      function direction(which) {
        const target = neighbors(run.pos)[which];
        if (run.board[target] !== '.') {
          note =
            run.board[target] === '~'
              ? t('地下河挡路了，绕着水走。', 'Go around the underground pool.')
              : t('前面是岩壁，走浅色石板。', 'Rock wall. Follow the pale stone tiles.');
          refresh();
        } else step(target);
      }
      function choose(key) {
        if (!ctx.active() || controller.signal.aborted) return;
        if (key === 'forge' && !cave.run) return ctx.go('forge');
        if (key === 'retry' && !cave.run) return enter();
        if (!cave.run) return;
        resetMotion();
        if (key === 'bank') return bank();
        if (run.offer) {
          if (key === 'stay') {
            run.offer = false;
            note = t('回到梯口还能下行。', 'Return to the ladder to descend.');
          } else if (key === 'oil' || key === 'chart') {
            if (key === 'oil') run.fuel = min(run.maxFuel, run.fuel + 4);
            descend(run, key === 'chart');
            map = terrain(run);
            note =
              run.level === 3
                ? t('最后一层。找找月心宝箱！', 'Last floor. Find the Moonheart chest!')
                : t('跟着微光向前走。升井可带走整袋矿石。', 'Follow the light. Bank to keep your whole bag.');
          } else return;
        } else if (key === 'scan' && !run.chart && run.fuel > 2) {
          run.fuel -= 2;
          run.chart = true;
          reveal(run);
          note = t('矿脉、灯油和宝箱都在图上了。', 'All minerals, oil and treasure revealed.');
        } else if (key === 'descend' && run.pickups[run.pos] === 'ladder') run.offer = true;
        else if (/^[0-3]$/.test(key)) return direction(Number(key));
        else return;
        ctx.save();
        ctx.chime('tap');
        refresh();
      }
      listen(el, 'click', (e) => {
        const btn = e.target.closest('[data-cv]');
        if (btn && !btn.hidden && !btn.disabled) choose(btn.dataset.cv);
      });
      function cell(e) {
        const r = g.canvas.getBoundingClientRect();
        const x = floor((W * (e.clientX - r.left)) / r.width),
          y = floor((H * (e.clientY - r.top)) / r.height);
        return x < 0 || y < 0 || x >= W || y >= H ? -1 : at(x, y);
      }
      listen(g.canvas, 'click', (e) => {
        if (!ctx.active() || !cave.run || run.offer) return;
        resetMotion();
        const p = cell(e);
        if (p < 0) return;
        if (run.board[p] !== '.') {
          note = t('岩壁和池水不能落脚，请点浅色石板。', 'Tap pale stone tiles to walk around walls and pools.');
          refresh();
          return;
        }
        if (p === run.pos && run.pickups[p] === 'ladder') return choose('descend');
        trail = path(run, p);
        if (trail.length) {
          lastStep = performance.now();
          step(trail.shift());
        }
      });
      listen(g.canvas, 'pointermove', (e) => {
        if (!cave.run || run.offer || e.pointerType === 'touch') return;
        const p = cell(e);
        if (p === hover) return;
        hover = p;
        preview = p >= 0 && run.board[p] === '.' ? path(run, p) : [];
        redraw(performance.now());
      });
      listen(g.canvas, 'pointerleave', () => {
        hover = -1;
        preview = [];
        redraw(performance.now());
      });
      listen(window, 'keydown', (e) => {
        if (!ctx.active() || !cave.run || run.offer || e.ctrlKey || e.metaKey || e.altKey || !(e.code in controls))
          return;
        if (e.target.isContentEditable || e.target.matches?.('input,textarea,select')) return;
        e.preventDefault();
        if (e.repeat) return;
        resetMotion();
        held = controls[e.code];
        lastStep = performance.now();
        direction(held);
      });
      listen(window, 'keyup', (e) => {
        if (controls[e.code] === held) held = -1;
      });
      listen(window, 'blur', resetMotion);
      const tick = (now) => {
        if (controller.signal.aborted) return;
        if (!ctx.active()) resetMotion();
        else if (cave.run) {
          if (trail.length && now - lastStep >= 128) {
            lastStep = now;
            step(trail.shift());
          } else if (held >= 0 && now - lastStep >= 185) {
            lastStep = now;
            direction(held);
          }
          if (ctx.motion() && now - lastFrame >= 80) {
            lastFrame = now;
            redraw(now);
          }
        }
        this.frame = requestAnimationFrame(tick);
      };
      enter();
      this.frame = requestAnimationFrame(tick);
    }
    destroy() {
      this.controller.abort();
      cancelAnimationFrame(this.frame);
      this.el.remove();
    }
  };
})();
