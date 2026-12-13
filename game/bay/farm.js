// Lamp Farm. One turn is a day in the bay, independent of real time.
(() => {
  'use strict';
  const W = 352,
    H = 140;
  const X = (i) => 94 + (i % 4) * 42;
  const Y = (i) => 71 + (i >> 2) * 33;
  const seasons = [
    ['春', 'Spring'],
    ['夏', 'Summer'],
    ['秋', 'Autumn'],
    ['冬', 'Winter'],
  ];
  const skies = [
    ['晴', 'Sunny'],
    ['雨', 'Rain'],
    ['风', 'Wind'],
  ];
  const weather = (day) => (day - 1) % 3;
  const season = (day) => Math.floor((day - 1) / 4) % 4;
  const favorite = (day) => (season(day) % 2 ? 'flax' : 'berry');
  const ripe = (bed) => bed?.age === 3;
  function neighbors(i) {
    const slots = [i < 4 ? i + 4 : i - 4];
    if (i % 4) slots.push(i - 1);
    if (i % 4 < 3) slots.push(i + 1);
    return slots;
  }
  function boost(plots, i, day) {
    const mixed = neighbors(i).some((j) => plots[j] && plots[j].kind !== plots[i].kind);
    const favored = weather(day) === (plots[i].kind === 'berry' ? 0 : 2);
    return 1 + Number(favored) + Number(mixed);
  }
  function rareBloom(plots) {
    const result = new Set();
    for (let i = 0; i < 3; i++) {
      const square = [i, i + 1, i + 4, i + 5];
      if (!square.every((j) => ripe(plots[j]))) continue;
      if (
        plots[i].kind !== plots[i + 1].kind &&
        plots[i].kind === plots[i + 5].kind &&
        plots[i + 1].kind === plots[i + 4].kind
      )
        square.forEach((j) => result.add(j));
    }
    return result;
  }

  function makeCanvas(width = W, height = H) {
    const node = document.createElement('canvas');
    node.width = width;
    node.height = height;
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  // Background pixels are painted once per change of season or weather.
  function landscape(day, sky, mill) {
    const bitmap = makeCanvas(),
      g = bitmap.getContext('2d');
    function box(c, x, y, w = 1, h = 1) {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    }
    let seed = 541;
    const rnd = (n) => Math.floor(((seed = (seed * 48271) % 2147483647) / 2147483647) * n);
    const pick = (a) => a[rnd(a.length)];
    const ink = '#192e4b',
      blue = '#255674',
      brown = '#764331',
      cream = '#fff4cc';
    const s = season(day),
      night = sky === 'night',
      dusk = sky === 'sunset',
      wet = weather(day) === 1;
    const air = night
      ? ['#11245e', '#3d518d', '#956dac']
      : wet
        ? ['#6da0ca', '#9ac9da', '#d2edf3']
        : dusk
          ? ['#8a77bb', '#f7a187', '#ffdb8b']
          : ['#308de9', '#77d9ff', '#c5faff'];
    const grass = [
      ['#215e4c', '#48a950', '#77c854', '#a4dc53', '#d1ed69'],
      ['#215d51', '#2d9655', '#60b643', '#85cb44', '#c5e85c'],
      ['#794235', '#a76c30', '#d69c3f', '#edb845', '#ffda68'],
      ['#275676', '#5389a6', '#91c7d5', '#c5e6e8', '#ecf7ef'],
    ][s];
    const foliage = [
      ['#124e42', '#178956', '#55bc55', '#a8dd4c'],
      ['#0f5148', '#168656', '#3dae47', '#89d742'],
      ['#743337', '#ae3b2b', '#e47022', '#ffb434'],
      ['#163d53', '#266978', '#70afbb', '#d3f2ff'],
    ][s];
    for (let i = 0; i < 3; i++) box(air[i], 0, i * 13, W, 13);
    for (let i = 0; i < 2; i++) for (let x = 0; x < W; x += 4) box(air[i + 1], x, (i + 1) * 13 - 1, 2);
    if (night) {
      for (let i = 0; i < 85; i++) box('#defcff', rnd(W), rnd(28));
      box('#fff9c8', 182, 7, 8, 8);
      box('#fff9c8', 180, 9, 11, 4);
      box(air[0], 180, 6, 8, 7);
    }
    for (const [x, y, w] of [
      [8, 24, 51],
      [56, 16, 36],
      [112, 20, 27],
      [196, 24, 28],
      [237, 14, 35],
      [293, 21, 56],
    ]) {
      const shade = night ? '#555085' : wet ? '#bdd4dd' : dusk ? '#ffe5b5' : '#fffef3';
      box(shade, x, y, w, 2);
      box(shade, x + 4, y - 2, w - 9, 3);
      box(shade, x + 9, y - 5, w - 18, 4);
      box(shade, x + 11, y - 7, 6, 3);
      box(night ? '#585ca1' : '#a3daf3', x - 4, y + 3, w - 4);
    }
    // Headlands and a glittering band of sea.
    for (let x = 0; x < W; x += 3) {
      const y = Math.round(33 + Math.sin(x * 0.043) * 3 + Math.cos(x * 0.1) * 1.3 + rnd(2));
      box(night ? '#325588' : '#619dd1', x, y, 3, 12);
      box(night ? '#26486c' : '#337daa', x, y + 3, 3, 12);
    }
    box(night ? '#134675' : '#188bc6', 0, 37, W, 16);
    box(night ? '#136188' : '#1fbecf', 0, 46, W, 8);
    for (let i = 0; i < 165; i++)
      box(pick(['#80efff', '#c5fff9', '#3583b7']), rnd(W), 38 + rnd(16), 1 + rnd(6));
    for (const x of [144, 195, 303]) {
      box(blue, x, 43, 7, 2);
      box(ink, x + 3, 37, 1, 6);
      box(cream, x + 2, 38, 1, 4);
      box(cream, x, 41, 3, 1);
      box('#ffc55c', x + 4, 39, 1, 3);
      box('#ffc55c', x + 5, 41, 1);
    }

    // Wind-clipped meadow and the stone track.
    box(grass[0], 0, 54, W, H);
    box(grass[2], 0, 55, W, H);
    box(grass[3], 0, 57, W, H);
    for (let i = 0; i < 2200; i++) {
      const x = rnd(W),
        y = 55 + rnd(85);
      box(pick([grass[2], grass[4], grass[2], grass[3]]), x, y, 1 + rnd(3));
      if (!(i % 6)) box(grass[1], x - 1, y - 1, 1, 2);
    }
    for (let y = 60; y < H; y++) {
      const x = 107 + Math.round((y - 60) * 0.9 + Math.sin(y / 6) * 3);
      box('#d39857', x - rnd(4), y, 18 + rnd(9));
      box('#f1c779', x + rnd(3), y, 15 + rnd(6));
      for (let i = 0; i < 4; i++) box(pick(['#d59a56', '#ffe197']), x + rnd(17), y, 2);
    }
    function leaves(x, y, w, h) {
      box(foliage[0], x + 2, y + 3, w - 3, h - 1);
      box(foliage[1], x, y + 3, w, h - 3);
      box(foliage[2], x + 2, y + 1, w - 4, h - 4);
      box(foliage[3], x + 3, y, w - 8, 2);
      for (let i = 0; i < w; i++) {
        const dx = 1 + rnd(w - 2),
          dy = 1 + rnd(h - 3);
        box(foliage[dy < h / 2 ? 2 + rnd(2) : 1 + rnd(2)], x + dx, y + dy, 2);
      }
    }
    function tree(x, y) {
      box(grass[1], x - 12, y - 2, 24, 4);
      box(grass[0], x - 7, y, 14);
      box('#492f39', x - 3, y - 15, 6, 16);
      box('#aa6035', x - 2, y - 14, 3, 14);
      box('#b2763c', x - 5, y - 1, 3, 2);
      box('#633437', x + 2, y - 2, 3, 3);
      leaves(x - 14, y - 27, 18, 16);
      leaves(x - 2, y - 26, 17, 14);
      leaves(x - 9, y - 36, 19, 19);
      leaves(x - 17, y - 21, 10, 9);
      for (let i = 0; i < 5; i++) {
        const dx = x - 10 + rnd(19),
          dy = y - 25 + rnd(10);
        box('#9b3234', dx, dy, 3, 3);
        box(s === 3 ? '#f4fefd' : '#ff6a44', dx, dy, 3, 2);
        box('#ffeda4', dx, dy);
      }
    }
    for (let x = -4; x < W; x += 10) leaves(x, 49 + rnd(5), 14, 9);
    for (const [x, y] of [
      [8, 67],
      [37, 66],
      [65, 63],
      [133, 61],
      [216, 62],
      [277, 62],
      [311, 64],
      [339, 64],
    ])
      tree(x, y);

    function fence(x, y, count) {
      for (let i = 0; i < count; i++, x += 9) {
        box(brown, x, y + 1, 9, 3);
        box('#e59e56', x, y + 1, 9);
        box('#483343', x, y - 2, 4, 10);
        box('#d08140', x + 1, y - 1, 2, 8);
        box('#ffe1a2', x, y - 2, 4, 2);
        box('#fbba70', x + 1, y + 1, 1, 4);
        box('#6b4639', x + 1, y);
      }
    }
    fence(0, 61, 9);
    fence(121, 60, 12);
    fence(269, 64, 10);
    // Cream cottage, scalloped roof, lit windows.
    const brick = '#b5442c',
      wall = '#f3bd7c',
      glass = night ? '#ffc34c' : '#519abe';
    box(grass[0], 73, 62, 48, 4);
    box(ink, 77, 38, 39, 26);
    box(wall, 78, 41, 37, 21);
    box('#ffe9b1', 80, 44, 31, 16);
    box('#b97452', 78, 61, 37, 2);
    box(ink, 105, 24, 6, 13);
    box(brick, 106, 26, 4, 10);
    box('#fff3be', 104, 23, 8, 2);
    for (let y = 0; y < 16; y++) {
      const x = 83 - Math.floor(y * 0.65),
        w = 27 + Math.floor(y * 0.65) * 2;
      box(ink, x, 28 + y, w + 2, 2);
      box(y % 4 === 3 ? '#9c4130' : '#e75630', x + 1, 28 + y, w);
      for (let n = x + 2; n < x + w - 1; n += 5) box('#ff9845', n, 28 + y, 2);
    }
    box('#ffd276', 83, 27, 29, 2);
    for (const x of [82, 104]) {
      box(brown, x, 48, 8, 9);
      box(glass, x + 1, 49, 6, 7);
      box(cream, x + 3, 49, 1, 7);
      box(cream, x + 1, 52, 6);
      box('#8a4839', x - 1, 57, 10, 2);
    }
    box(brown, 92, 48, 9, 16);
    box('#208899', 93, 49, 7, 14);
    box('#74ded0', 94, 50, 5, 4);
    box('#ffd238', 98, 56, 1, 2);
    box('#f8d595', 90, 64, 13, 2);
    // Sails are painted separately so the repaired mill can spin.
    for (let i = 0; i < 30; i++) {
      const half = 6 + Math.floor(i / 5);
      box(ink, 251 - half, 33 + i, half * 2 + 1);
      box(i % 6 === 0 ? '#d79f66' : '#ffefc1', 252 - half, 33 + i, half * 2 - 1);
      box('#dc9966', 251 + half - 4, 33 + i, 4);
    }
    for (let i = 0; i < 11; i++) {
      box(ink, 249 - i, 22 + i, 5 + i * 2, 2);
      box(i < 5 ? '#ff8c3f' : '#e25430', 250 - i, 22 + i, 3 + i * 2);
    }
    box(ink, 247, 50, 8, 13);
    box(mill ? '#4095a3' : '#854038', 248, 51, 6, 12);
    box('#ffe28d', 252, 57, 1, 2);
    box(ink, 248, 42, 5, 6);
    box(glass, 249, 43, 3, 4);
    // Orchard edges, garden gate, little wildflower clusters.
    for (const a of [
      [20, 101],
      [42, 98],
      [309, 95],
      [347, 104],
      [9, 135],
      [53, 138],
      [302, 135],
      [335, 148],
    ])
      tree(...a);
    fence(56, 76, 4);
    fence(262, 78, 4);
    fence(55, 127, 4);
    fence(266, 128, 4);
    for (let i = 0; i < 175; i++) {
      const x = rnd(W),
        y = 62 + rnd(78);
      if (x > 90 && x < 263 && y > 65 && y < 136) continue;
      if (x > 70 && x < 118 && y < 75) continue;
      const color = pick(['#fc5391', '#ffe364', '#fffbd6', '#92e7ff']);
      box(grass[0], x, y + 1, 1, 3);
      box(color, x - 1, y, 3);
      box(color, x, y - 1, 1, 3);
      box('#ffa431', x, y);
    }
    // Well and wooden bucket.
    box(ink, 267, 102, 18, 9);
    box('#638197', 268, 103, 16, 7);
    box('#bdd7cc', 267, 101, 18, 3);
    box('#167eac', 270, 102, 12);
    for (const x of [269, 281]) {
      box(brown, x, 90, 2, 13);
      box('#f4c050', x, 91, 1, 10);
    }
    box(brown, 267, 90, 18, 2);
    box(cream, 275, 92, 1, 9);
    box('#ad6427', 284, 106, 6, 6);
    box(cream, 284, 107, 6);
    if (night || dusk || wet) {
      box(night ? '#0c194f66' : dusk ? '#dc524621' : '#286c9d21', 0, 0, W, H);
      if (night)
        for (const x of [83, 105, 249]) box('#ffdb67', x, x === 249 ? 43 : 49, x === 249 ? 3 : 5, 5);
    }
    return bitmap;
  }

  function paintPlot(g, i, bed, raining, bloom) {
    const x = X(i),
      y = Y(i),
      wet = !ripe(bed) && (raining || bed?.wet);
    const rect = (c, a, b, w = 1, h = 1) => {
      g.fillStyle = c;
      g.fillRect(x + a, y + b, w, h);
    };
    const ink = '#4c3130',
      gold = '#ffe854',
      leaf = '#207f44';
    // Stacked planks and irrigation furrows. The four pegs are clickable corners.
    rect('#759744', 0, 3, 39, 28);
    rect(ink, 0, 0, 39, 29);
    rect('#a95329', 1, 1, 37, 27);
    rect('#ffbf67', 1, 1, 37, 25);
    rect('#7a3b29', 2, 2, 35, 23);
    rect(wet ? '#65434b' : '#aa6134', 3, 3, 33, 21);
    for (let k = 0; k < 4; k++) {
      rect(wet ? '#895e53' : '#d48549', 4, 4 + k * 5, 31, 2);
      rect(wet ? '#432f3d' : '#8b4529', 5, 6 + k * 5, 29);
      for (let p = 0; p < 4; p++)
        rect(wet ? '#6388a7' : '#f2a559', 5 + ((p * 19 + k * 7 + i * 11) % 28), 4 + 5 * k, 2);
    }
    for (const a of [0, 36])
      for (const b of [0, 24]) {
        rect(ink, a, b, 3, 4);
        rect('#fad38c', a, b, 3, 2);
        rect('#b06a3b', a + 1, b + 1);
      }
    if (!bed) {
      rect('#4b3241', 18, 8, 4, 12);
      rect('#4b3241', 14, 12, 12, 4);
      rect('#ffdfa4', 19, 9, 2, 10);
      rect('#ffdfa4', 15, 13, 10, 2);
      return;
    }
    const flax = bed.kind === 'flax',
      age = bed.age;
    const locations =
      age === 0
        ? [
            [10, 13],
            [19, 16],
            [28, 12],
          ]
        : [
            [9, 17],
            [28, 17],
            [19, 21],
          ];
    for (const [a, b] of locations) {
      const height = age === 0 ? 3 : age === 1 ? 7 : 10;
      const stem = b - height;
      rect('#57382f', a - 4, b, 9, 2);
      rect('#2a442b', a - 1, stem, 3, height + 1);
      rect('#93d837', a, stem, 1, height);
      for (let j = 0; j <= Math.min(age, 2); j++) {
        for (const side of [-1, 1]) {
          const left = a + (side < 0 ? -5 : 1),
            top = b - 4 - j * 3 + (side === 1 ? 1 : 0);
          rect('#164f37', left, top, 5, 3);
          rect('#164f37', left + 1, top + 2, 3, 2);
          rect(leaf, left, top, 4, 2);
          rect('#9adc2b', left + (side < 0 ? 0 : 1), top - 1, 3, 2);
          if (age === 0) rect('#e2f67a', left, top - 1, 2);
        }
      }
      if (age === 2) {
        rect('#fff2bc', a - 2, stem - 1, 5, 2);
        rect(flax ? '#c0c7ff' : '#ffc0d4', a - 1, stem - 3, 2, 6);
        rect('#ffd125', a - 1, stem - 1, 2, 2);
      } else if (age === 3) {
        for (const side of [-1, 1]) {
          const l = a + side * 3,
            q = stem + (side === 1 ? 0 : -2);
          if (flax) {
            rect('#3f388a', l - 3, q - 1, 7, 4);
            rect('#3f388a', l - 2, q - 3, 5, 7);
            rect('#8b8af3', l - 2, q - 2, 5, 5);
            rect('#77dfff', l - 3, q - 1, 7, 2);
            rect('#edeaff', l - 1, q - 3, 2, 7);
            rect('#ffcb4d', l - 1, q - 1, 2, 2);
          } else {
            rect('#761d38', l - 3, q, 6, 5);
            rect('#761d38', l - 2, q + 4, 4, 2);
            rect('#ff3448', l - 2, q, 4, 5);
            rect('#ff9262', l - 2, q + 1, 2, 2);
            rect('#b4e748', l - 1, q - 2, 2, 3);
            rect('#fff4a1', l - 2, q + 1);
          }
        }
      }
    }
    for (let k = 0; k < 3; k++) {
      rect('#472e32', 11 + k * 6, 24, 6, 4);
      rect(k < age ? gold : '#967052', 12 + k * 6, 25, 4, 2);
    }
    if (age < 3) {
      // Each sprout has a miniature plant label, readable even before it flowers.
      rect(ink, 3, 1, 8, 7);
      rect('#f6d798', 4, 2, 6, 5);
      if (flax) {
        rect('#3a59ad', 4, 4, 6);
        rect('#6863dc', 5, 3, 4, 3);
        rect('#8de4fa', 6, 2, 2, 5);
        rect('#f5e167', 6, 4, 2);
      } else {
        rect('#ba2948', 5, 3, 4, 3);
        rect('#f94639', 6, 4, 2, 3);
        rect('#3d9937', 6, 2, 2, 2);
        rect('#fff5a8', 5, 4);
      }
    }
    if (wet) {
      rect('#104c77', 31, 1, 3, 8);
      rect('#104c77', 29, 4, 7, 4);
      rect('#32d7ff', 30, 5, 5, 2);
      rect('#42bcff', 31, 3, 3, 5);
      rect('#fcffff', 31, 5, 1, 2);
    }
    if (ripe(bed)) {
      if (bloom)
        for (const a of [3, 32]) {
          rect('#c03863', a, 20, 4, 3);
          rect('#fc6293', a - 1, 20, 6, 2);
          rect('#ffe66f', a + 1, 19, 2, 3);
        }
    }
  }

  function paintMill(g, t, mill) {
    const angle = mill ? t * 0.73 : 0.55;
    for (let blade = 0; blade < (mill ? 4 : 3); blade++) {
      const a = angle + (blade * Math.PI) / 2,
        cos = Math.cos(a),
        sin = Math.sin(a);
      const len = !mill && blade === 1 ? 10 : 18;
      for (let d = len; d >= 0; d--) {
        for (let w = 0; w <= (d < 5 ? 1 : 5); w++) {
          const x = Math.round(251 + cos * d - sin * w),
            y = Math.round(36 + sin * d + cos * w);
          g.fillStyle =
            !w || d === len || w === 5
              ? '#5b3332'
              : d % 5 === 1
                ? '#ce8051'
                : mill
                  ? '#fff4b8'
                  : '#e6bd7d';
          g.fillRect(x, y, 2, 2);
        }
      }
    }
    g.fillStyle = '#472f32';
    g.fillRect(248, 33, 7, 7);
    g.fillStyle = '#e99435';
    g.fillRect(249, 34, 5, 5);
    g.fillStyle = '#ffe777';
    g.fillRect(250, 35, 3, 3);
  }

  function drawScene(canvas, field, farm, ctx, t) {
    const g = canvas.getContext('2d'),
      sky = weather(farm.day);
    g.imageSmoothingEnabled = false;
    g.drawImage(field, 0, 0);
    if (ctx.state.built.mill) paintMill(g, t, true);
    for (let i = 0; i < 8; i++) {
      if (!ripe(farm.plots[i])) continue;
      for (let p = 0; p < 2; p++) {
        const a = X(i) + (p ? 35 : 3),
          b = Y(i) + (p ? 10 : 4);
        const k = 1 + (Math.floor(t * 3 + p) % 2);
        g.fillStyle = '#ffeda0';
        g.fillRect(a - k, b, k * 2 + 1, 1);
        g.fillStyle = '#fffbd0';
        g.fillRect(a, b - k - 1, 1, k * 2 + 3);
      }
    }
    if (window.Sprites) Sprites.draw(g, 'hero', 79, 101, { t, dir: 'right' });
    for (let i = 0; i < 7; i++) {
      const x = 140 + ((i * 29) % 73),
        y = 38 + ((i * 7) % 11);
      g.fillStyle = '#fff';
      g.fillRect(x, y, 1 + Math.floor((1 + Math.sin(t * 2 + i)) * 2), 1);
    }
    if (sky === 1) {
      g.fillStyle = '#e1f8ff99';
      for (let i = 0; i < 83; i++) {
        const y = Math.floor((i * 31 + t * 71) % H),
          x = (i * 71 - Math.floor(y / 3) + W) % W;
        g.fillRect(x, y, 1, 3);
        g.fillRect(x - 1, y + 3, 1, 2);
      }
    }
    if (sky === 2) {
      for (let i = 0; i < 17; i++) {
        const y = Math.floor(((i * 37) % 108) + Math.sin(i + t * 1.5) * 3) + 16,
          x = Math.floor((i * 59 + t * 22) % W);
        g.fillStyle = i % 2 ? '#ffde58' : '#ffae47';
        g.fillRect(x, y, 3, 1);
        g.fillRect(x + 2, y - 1, 1, 1);
      }
    }
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }
  function badge(w) {
    const c = makeCanvas(16, 16),
      g = c.getContext('2d');
    const box = (color, x, y, a = 1, b = 1) => {
      g.fillStyle = color;
      g.fillRect(x, y, a, b);
    };
    if (w === 0) {
      for (let i = 0; i < 8; i++)
        box(
          '#ffda3a',
          Math.round(7 + 7 * Math.cos((i * Math.PI) / 4)),
          Math.round(7 + 7 * Math.sin((i * Math.PI) / 4)),
          2,
          2,
        );
      box('#ff9736', 3, 5, 10, 6);
      box('#ff9736', 5, 3, 6, 10);
      box('#ffdb41', 4, 5, 8, 5);
      box('#ffdb41', 5, 4, 6, 7);
      box('#fff9a2', 6, 5, 3, 2);
    } else if (w === 1) {
      box('#85a6cd', 1, 4, 14, 5);
      box('#f7f6ff', 2, 3, 12, 4);
      box('#f7f6ff', 5, 1, 6, 4);
      for (const x of [3, 7, 11]) {
        box('#48d5f3', x, 10, 2, 3);
        box('#47b1fb', x - 1, 12, 2, 3);
      }
    } else {
      box('#94f1fb', 1, 4, 10, 2);
      box('#94f1fb', 10, 1, 3, 4);
      box('#94f1fb', 8, 1, 3, 1);
      box('#fff', 3, 8, 11, 2);
      box('#fff', 11, 9, 2, 3);
      box('#83ffca', 1, 11, 7, 2);
      box('#83ffca', 6, 13, 2, 2);
    }
    return c;
  }

  window.BayFarm = class BayFarm {
    constructor(container, ctx) {
      this.ctx = ctx;
      this.alive = true;
      this.f = ctx.state.farm;
      if (!Array.isArray(this.f.plots) || this.f.plots.length !== 8) {
        Object.assign(this.f, {
          day: 1,
          plots: Array(8).fill(null),
          seed: 'berry',
          bonus: false,
          milled: false,
          rare: false,
          bouquets: 0,
        });
        ctx.save();
      } else {
        // Recover individual invalid beds without discarding the rest of a saved crop.
        const f = this.f;
        if (!Number.isSafeInteger(f.day) || f.day < 1) f.day = 1;
        if (!['berry', 'flax'].includes(f.seed)) f.seed = 'berry';
        if (!Number.isSafeInteger(f.bouquets) || f.bouquets < 0) f.bouquets = 0;
        let water = 4;
        f.plots = f.plots.map((bed) => {
          if (!bed || !['flax', 'berry'].includes(bed.kind) || ![0, 1, 2, 3].includes(bed.age))
            return null;
          const wet = bed.wet === true && !ripe(bed) && weather(f.day) !== 1 && water > 0;
          if (wet) water--;
          return { kind: bed.kind, age: bed.age, wet };
        });
      }
      const { t } = ctx;
      const root = (this.root = make('section', 'bf-farm'));
      root.setAttribute('aria-label', t('星灯田', 'Lamp Farm'));
      const scene = (this.scene = make('div', 'bf-scene'));
      this.art = makeCanvas();
      this.field = makeCanvas();
      const land = make('div', 'bf-land');
      land.append(this.art);
      this.beds = [];
      for (let i = 0; i < 8; i++) {
        const tile = make('button', 'bf-bed');
        tile.dataset.bed = i;
        tile.dataset.cursor = 'hand';
        tile.style.left = (X(i) / W) * 100 + '%';
        tile.style.top = (Y(i) / H) * 100 + '%';
        this.beds.push(tile);
        land.append(tile);
      }
      const spots = [
        ['mill', 231, 16, 40, 50, t('风车 · 打开修造铺', 'Windmill · Open workshop')],
        ['cottage', 73, 24, 46, 42, t('拜访海边小屋', 'Visit the cottage')],
        ['well', 265, 87, 27, 29, t('打水浇田', 'Water the beds')],
        ['quill', 66, 84, 25, 29, t('请信使翻开农书', 'Read Quetzal’s field notes')],
      ];
      for (const [id, x, y, w, h, label] of spots) {
        const marker = make('button', 'bf-marker');
        marker.dataset.field = id;
        marker.dataset.cursor = ['well', 'quill'].includes(id) ? 'hand' : 'travel';
        marker.setAttribute('aria-label', label);
        marker.title = label;
        marker.style.cssText = `left:${(100 * x) / W}%;top:${(100 * y) / H}%;width:${(100 * w) / W}%;height:${(100 * h) / H}%`;
        land.append(marker);
      }
      this.land = land;
      const top = make('div', 'bf-top');
      this.date = make('span', 'bf-date');
      this.forecast = make('span', 'bf-forecast');
      const guide = make('button', 'bf-help');
      guide.dataset.farm = 'guide';
      guide.append(ctx.icon('book', 21), t('农书', 'Guide'));
      guide.setAttribute('aria-expanded', 'false');
      this.guide = guide;
      top.append(this.date, this.forecast, guide);
      this.book = make('section', 'bf-book');
      this.book.hidden = true;
      scene.append(land, top, this.book);
      const bar = make('div', 'bf-controls');
      this.buttons = {};
      for (const [key, icon] of [
        ['berry', 'berry'],
        ['flax', 'flax'],
        ['water', ''],
        ['pick', 'basket'],
        ['next', ''],
      ]) {
        const b = make('button', 'bf-tool');
        b.dataset.farm = key;
        if (key === 'water') b.append(badge(1));
        if (icon) b.append(ctx.icon(icon, 26));
        b.append(make('span', ''));
        this.buttons[key] = b;
        bar.append(b);
      }
      this.message = make('p', 'bf-status');
      this.message.setAttribute('role', 'status');
      root.append(scene, bar, this.message);
      container.replaceChildren(root);
      root.onclick = (e) => {
        if (!ctx.active() || !this.alive) return;
        const btn = e.target.closest('button');
        if (!btn || btn.disabled) return;
        const feature = btn.dataset.field;
        if (btn.dataset.farm === 'guide' || feature === 'quill') return this.toggle();
        if (feature === 'mill') return ctx.go('forge', { plan: 'mill' });
        if (feature === 'cottage') return ctx.go('cottage');
        if (feature === 'well') {
          if (this.buttons.water.disabled)
            return this.render(
              weather(this.f.day) === 1
                ? t('今天有雨，井水留到明天吧。', 'Rain is doing the work today.')
                : t('等新苗种下了再来打水吧。', 'Plant a new crop before drawing water.'),
            );
          if (!this.pours() || !this.thirsty().length)
            return this.render(t('田里的水够了，点下一日吧。', 'Watering is done. Choose Next day.'));
          return this.use('water');
        }
        if (!this.book.hidden) this.toggle(false);
        if (btn.hasAttribute('data-bed')) this.plot(Number(btn.dataset.bed));
        else this.use(btn.dataset.farm);
      };
      this.keys = (e) => {
        if (!this.alive || !ctx.active() || e.isComposing || e.metaKey || e.altKey || e.ctrlKey) return;
        const node = document.activeElement;
        const cell = this.beds.indexOf(node);
        if (!this.book.hidden && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.toggle(false);
          return;
        }
        if (node?.matches('input,textarea,select')) return;
        const key = e.key.toLowerCase();
        if (cell >= 0 && key.startsWith('arrow')) {
          const next = {
            arrowleft: cell % 4 ? cell - 1 : cell + 3,
            arrowright: cell % 4 === 3 ? cell - 3 : cell + 1,
            arrowup: cell ^ 4,
            arrowdown: cell ^ 4,
          }[key];
          if (next !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            this.beds[next].focus();
          }
          return;
        }
        const act = { 1: 'berry', 2: 'flax', w: 'water', r: 'pick', d: 'next', '?': 'guide' }[key];
        if (!act) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (act === 'guide') this.toggle();
        else if (this.book.hidden && !this.buttons[act].disabled) this.use(act);
      };
      document.addEventListener('keydown', this.keys, true);
      this.render();
      this.controller = new AbortController();
      const { signal } = this.controller;
      this.sync = () => {
        if (!this.alive || !this.inView || !this.book.hidden || !ctx.active() || !ctx.motion()) {
          clearInterval(this.timer);
          this.timer = null;
          return;
        }
        if (this.timer == null)
          this.timer = setInterval(() => {
            if (ctx.active() && ctx.motion()) this.draw(performance.now() / 1000);
            else this.sync();
          }, 110);
      };
      this.visibility = new IntersectionObserver(([entry]) => {
        this.inView = entry.isIntersecting && entry.intersectionRatio > 0;
        this.sync();
      });
      this.visibility.observe(this.art);
      // A modal may be removed before its toggle event bubbles, with no focus target to restore.
      this.dialogs = new MutationObserver(this.sync);
      this.dialogs.observe(document.body, { childList: true });
      document.addEventListener('visibilitychange', this.sync, { signal });
      document.addEventListener('toggle', this.sync, { signal, capture: true });
      document.addEventListener('focusin', this.sync, { signal });
      matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', this.sync, { signal });
    }
    draw(t) {
      drawScene(this.art, this.field, this.f, this.ctx, t);
    }
    toggle(open = this.book.hidden) {
      const { t, state } = this.ctx;
      const focusInBook = this.book.contains(document.activeElement);
      if (open)
        this.guideReturn = this.root.contains(document.activeElement)
          ? document.activeElement
          : this.guide;
      this.guide.setAttribute('aria-expanded', String(open));
      this.book.hidden = !open;
      this.land.inert = open;
      this.guide.inert = open;
      this.sync();
      if (!open) {
        if (focusInBook) this.guideReturn.focus({ preventScroll: true });
        return;
      }
      const text = [
        t(
          '一、先点种子，再点空地。再点一次给苗浇水。一天四瓢，也可以按浇水让信使代劳。',
          'Pick a seed, then an empty bed. Tap a sprout to water it. You get four pours a day. Water lets Quetzal choose.',
        ),
        t(
          '二、点下一日，浇过水的苗长一格，三格成熟。晴天灯莓、风天海麻多长一格。雨天浇遍全田。',
          'Next day grows each wet bed by one pip. Three pips ripen a crop. Sun adds one for berries, wind one for flax. Rain waters every bed.',
        ),
        t(
          '三、上下左右紧挨着另一种作物，浇水又多长一格。四块田交错成方，若一同成熟，摘下第一株可得两枚贝币，每日一次。',
          'A different crop next door adds one pip. Ripen a 2×2 checkerboard of both crops and pick one for two Shells, once a day.',
        ),
        t(
          '四、四日一季。春秋每天第一份灯莓多收一颗，夏冬换成海麻。成熟的果子会等你回来。',
          'Seasons last four days. The first berry harvest each day yields one extra in spring and autumn. Flax gets the bonus in summer and winter. Ripe crops keep.',
        ),
        state.built.mill
          ? t(
              '风车转起来了！每日第一篮再多收一份。',
              'The mill is turning! Get one extra crop on the first harvest of each day.',
            )
          : t(
              '去工坊修好风车，每日第一篮会多收一份。',
              'Repair the mill at the forge for one extra crop on the first harvest of each day.',
            ),
        t(
          '键盘：1 / 2 选种，W 浇水，D 次日，R 收获。方向键移格，回车耕种。',
          '1 / 2 seeds · W water · D next day · R harvest · arrows move · Enter tend',
        ),
      ];
      const head = make('h3', '', t('信使的农书', 'Quetzal’s field notes'));
      if (this.f.bouquets)
        text.splice(
          -1,
          0,
          t(
            '花开四角 · 收获过 ' + this.f.bouquets + ' 回。',
            'Crossblooms gathered · ' + this.f.bouquets,
          ),
        );
      this.book.replaceChildren(head, ...text.map((str) => make('p', '', str)));
      const done = make('button', 'bf-close', t('回田里', 'Back to the fields'));
      done.dataset.field = 'quill';
      this.book.append(done);
      this.book.tabIndex = 0;
      this.book.scrollTop = 0;
      this.book.focus({ preventScroll: true });
    }
    pours() {
      return 4 - this.f.plots.filter((b) => b?.wet).length;
    }
    thirsty() {
      return this.f.plots.map((b, i) => (b && !ripe(b) && !b.wet ? i : -1)).filter((i) => i !== -1);
    }
    plot(i) {
      const { t } = this.ctx;
      const f = this.f,
        bed = f.plots[i];
      if (!bed) {
        f.plots[i] = { kind: f.seed, age: 0, wet: false };
        this.commit();
      } else if (ripe(bed)) this.harvest([i]);
      else if (weather(f.day) === 1)
        this.render(
          t('雨水已浇透了田，点下一日便好。', 'Rain watered the whole field. Choose Next day.'),
        );
      else if (bed.wet || this.pours()) {
        bed.wet = !bed.wet;
        this.commit(bed.wet ? this.growth(i) : '');
      } else
        this.render(
          t(
            '水用完了。点一块湿地能收回一瓢，也可进到下一日。',
            'No water left. Tap a wet bed to undo a pour, or go to the next day.',
          ),
        );
    }
    growth(i) {
      const { plots, day } = this.f,
        { t, item } = this.ctx;
      const bed = plots[i],
        gain = Math.min(3 - bed.age, boost(plots, i, day));
      return (
        item(bed.kind) +
        ' +' +
        gain +
        '  ' +
        (gain + bed.age === 3
          ? t('明天就能摘了！', 'Ready tomorrow!')
          : t('明天再来瞧瞧。', 'Check again tomorrow.'))
      );
    }
    use(action) {
      const { t } = this.ctx,
        f = this.f;
      if (action === 'berry' || action === 'flax') {
        f.seed = action;
        this.commit(
          f.plots.some((b) => !b)
            ? t(
                '点空地播种，两种苗挨着长得快。',
                'Tap an empty bed. Neighbors of different kinds grow faster.',
              )
            : '',
        );
      } else if (action === 'water') {
        if (weather(f.day) === 1) return;
        const slots = this.thirsty().sort(
          (i, j) =>
            f.plots[j].age + boost(f.plots, j, f.day) - (f.plots[i].age + boost(f.plots, i, f.day)),
        );
        if (!this.pours() || !slots.length)
          f.plots.forEach((b) => {
            if (b) b.wet = false;
          });
        else for (const i of slots.slice(0, this.pours())) f.plots[i].wet = true;
        this.commit();
      } else if (action === 'next') {
        for (const [i, b] of f.plots.entries()) {
          if (!b || ripe(b) || (!b.wet && weather(f.day) !== 1)) continue;
          b.age = Math.min(3, b.age + boost(f.plots, i, f.day));
          b.wet = false;
        }
        f.day++;
        f.bonus = f.milled = f.rare = false;
        this.commit();
      } else if (action === 'pick') {
        this.harvest(f.plots.map((b, i) => (ripe(b) ? i : -1)).filter((i) => i !== -1));
      }
    }
    commit(text = '') {
      this.ctx.save();
      this.ctx.chime('step');
      this.render(text);
    }
    harvest(indices) {
      const { t, item, state } = this.ctx;
      const f = this.f,
        ready = indices.filter((i) => ripe(f.plots[i]));
      if (!ready.length) return;
      // Claim the crops before trading. A failed trade restores the previous farm.
      const before = { ...f, plots: f.plots.slice() },
        bloom = rareBloom(f.plots);
      const gain = {};
      for (const i of ready) {
        const { kind } = f.plots[i];
        let amount = 1;
        if (!f.bonus && kind === favorite(f.day)) {
          amount++;
          f.bonus = true;
        }
        if (!f.milled && state.built.mill) {
          amount++;
          f.milled = true;
        }
        if (!f.rare && bloom.has(i)) {
          gain.coin = 2;
          f.rare = true;
          f.bouquets++;
        }
        gain[kind] = (gain[kind] || 0) + amount;
        f.plots[i] = null;
      }
      if (!this.ctx.trade({}, gain)) {
        Object.assign(f, before);
        this.render(t('篮子没装好，再试一次。', 'The basket slipped. Try again.'));
        return;
      }
      this.ctx.chime('win');
      const note = gain.coin ? t('花开四角！', 'Crossbloom! ') : t('收进篮子啦！', 'Gathered! ');
      this.render(
        note +
          Object.entries(gain)
            .map(([key, n]) => item(key) + ' +' + n)
            .join('  ·  '),
      );
    }
    render(text = '') {
      const f = this.f,
        { t, item, state } = this.ctx;
      const seasonName = t(...seasons[season(f.day)]),
        w = weather(f.day),
        raining = w === 1;
      const day = t(seasonName + ' · 第 ' + f.day + ' 日', seasonName + ' · Day ' + f.day);
      this.date.textContent = day;
      if (this.weather !== w) {
        this.weather = w;
        this.forecast.replaceChildren(
          badge(w),
          t(...skies[w]),
          make('span', '', '›'),
          badge((w + 1) % 3),
          t(...skies[(w + 1) % 3]),
        );
      }
      this.forecast.title = t('今日和明日天色', 'Today and tomorrow');
      const sky = this.ctx.sky();
      const key = [season(f.day), w, sky, state.built.mill].join('.');
      if (this.key !== key) {
        this.base = landscape(f.day, sky, state.built.mill);
        this.key = key;
      }
      const bloom = f.rare ? new Set() : rareBloom(f.plots);
      // Repaint soil and crops on edits only. The ambient frames reuse the resulting bitmap.
      const fieldKey = [key, f.rare, ...f.plots.map((b) => b && b.kind + b.age + b.wet)].join('/');
      if (this.fieldKey !== fieldKey) {
        this.fieldKey = fieldKey;
        const brush = this.field.getContext('2d');
        brush.drawImage(this.base, 0, 0);
        if (!state.built.mill) paintMill(brush, 0, false);
        for (let i = 0; i < 8; i++) paintPlot(brush, i, f.plots[i], raining, bloom.has(i));
        this.draw(this.ctx.motion() ? performance.now() / 1000 : 0);
      }
      const focus = document.activeElement;
      const b = this.buttons,
        num = f.plots.filter(ripe).length,
        water = this.pours(),
        dry = this.thirsty().length;
      const sown = f.plots.filter(Boolean).length;
      for (const kind of ['berry', 'flax']) {
        b[kind].lastChild.textContent = item(kind);
        b[kind].setAttribute('aria-pressed', String(f.seed === kind));
      }
      b.water.disabled = raining || sown === num;
      b.water.lastChild.textContent = raining
        ? t('雨水', 'Rain')
        : (!water || !dry) && sown !== num
          ? t('收回水', 'Undo water')
          : t('浇水 ', 'Water ') + water;
      b.pick.disabled = !num;
      b.pick.lastChild.textContent = t('收获', 'Pick') + (num ? ' ' + num : '');
      b.next.lastChild.textContent = t('下一日 ›', 'Next day ›');
      const rare = bloom.size;
      for (const [i, bed] of f.plots.entries()) {
        const tile = this.beds[i];
        const desc = !bed
          ? t('种下', 'Plant ') + item(f.seed)
          : item(bed.kind) +
            ' ' +
            bed.age +
            '/3 · ' +
            (ripe(bed)
              ? t('收获', 'Harvest')
              : raining
                ? t('雨润', 'Rain')
                : bed.wet
                  ? t('收回水', 'Undo water')
                  : t('浇水', 'Water'));
        tile.title = desc;
        tile.setAttribute('aria-label', t('田地', 'Bed ') + (i + 1) + ' · ' + desc);
        tile.dataset.crop = bed?.kind || '';
        tile.dataset.age = String(bed?.age ?? '');
        tile.dataset.wet = String(!!bed && !ripe(bed) && (raining || bed.wet));
      }
      const status = !sown
        ? t(
            '选种子，点 ＋ 播种。两种苗挨着长得快！',
            'Choose seeds and tap + to plant. Mixed neighbors grow faster!',
          )
        : rare
          ? t(
              '花开四角！拾取粉花田的收成，另得两枚贝币。',
              'Crossbloom! Harvest a pink-flowered bed for two extra Shells.',
            )
          : num
            ? t(
                '三格金黄，收获啦！点一株摘取，或按收获装满一篮。',
                'Three gold pips! Tap a ripe plant or pick the whole crop.',
              )
            : raining
              ? t(
                  '雨水浇满了八块田，空地也能补种。点下一日看苗长高。',
                  'Rain waters every bed. Fill any empty ones, then choose Next day.',
                )
              : water < 4
                ? t(
                    '带水滴的苗明天就会长高。点下一日吧。',
                    'Watered sprouts will grow. Choose Next day.',
                  )
                : t(
                    '按浇水，或点苗分配四瓢水。今天' + item(w === 0 ? 'berry' : 'flax') + '多长一格。',
                    'Water up to four beds. ' +
                      item(w === 0 ? 'berry' : 'flax') +
                      ' gains one extra pip today.',
                  );
      this.message.textContent = text || status;
      if ((focus === b.pick || focus === b.water) && focus.disabled) {
        (sown ? b.next : b[f.seed]).focus({ preventScroll: true });
      }
    }
    destroy() {
      this.alive = false;
      clearInterval(this.timer);
      this.visibility.disconnect();
      this.dialogs.disconnect();
      this.controller.abort();
      document.removeEventListener('keydown', this.keys, true);
      this.root.onclick = null;
      this.root.remove();
    }
  };
})();
