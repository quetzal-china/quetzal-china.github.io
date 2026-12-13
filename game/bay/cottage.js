// Moonwake Bay · a little house above the waves.
(() => {
  'use strict';
  const W = 336,
    H = 232,
    COLS = 6,
    ROWS = 3,
    STEP = 52,
    DY = 38,
    LEFT = 12,
    TOP = 98;
  const X = (i) => LEFT + (i % COLS) * STEP + 26,
    Y = (i) => TOP + Math.floor(i / COLS) * DY + 30;
  const skyKeys = ['day', 'sunset', 'night'];
  const furnishing = [
    ['chair', '海盐沙发', 'Seafoam chair', 0],
    ['bed', '格子被窝', 'Patchwork bed', 0],
    ['shelf', '漂流书架', 'Bookcase', 0],
    ['table', '柠檬茶桌', 'Lemon tea', 0],
    ['cat', '午睡的猫', 'Napping cat', 0],
    ['tree', '橘子树', 'Tangerine tree', 3],
    ['chest', '船长行李箱', 'Captain’s chest', 4],
    ['radio', '贝壳唱机', 'Shell gramophone', 5],
    ['scope', '观星镜', 'Telescope', 6],
    ['piano', '胡桃木钢琴', 'Walnut piano', 9],
    ['aquarium', '珊瑚鱼缸', 'Reef tank', 12],
    ['mill', '迎风小磨坊', 'Summer windmill', 'mill'],
    ['bridge', '一池锦鲤', 'Koi garden', 'bridge'],
    ['arch', '花市手推车', 'Flower cart', 'arch'],
    ['lantern', '琥珀宫灯', 'Amber lantern', 'lantern'],
    ['festival', '星海玻璃球', 'Star globe', 'festival'],
  ];
  const initial = { chair: 8, bed: 5, shelf: 0, table: 9, cat: 14 };
  const palette = {
    k: '#17213b',
    d: '#412b42',
    v: '#613549',
    b: '#974630',
    c: '#ce6d38',
    o: '#f79338',
    s: '#ffc557',
    a: '#ffe99c',
    h: '#fff8d9',
    w: '#fffef2',
    r: '#be2843',
    p: '#f74b40',
    f: '#ff917a',
    y: '#ffe14c',
    t: '#196066',
    n: '#135077',
    i: '#2c86ac',
    j: '#57d8da',
    l: '#a7f8e1',
    m: '#55aa74',
    e: '#167451',
    g: '#86c740',
    u: '#c6e240',
    z: '#b0b5d4',
    x: '#565782',
    q: '#7652bd',
    P: '#eb90ff',
  };
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function brush(layer) {
    const g = layer.getContext('2d');
    const box = (x, y, w, h, c) => {
      g.fillStyle = palette[c] || c;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const oval = (x, y, a, b, c) => {
      for (let i = -b; i <= b; i++) {
        const dx = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)));
        box(x - dx, y + i, dx * 2 + 1, 1, c);
      }
    };
    const line = (x, y, X, Y, c, size = 1) => {
      const n = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
      for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, size, size, c);
    };
    const bevel = (x, y, w, h, fill, light, low, edge = 'k') => {
      box(x + 1, y, w - 2, h, edge);
      box(x, y + 1, w, h - 2, edge);
      box(x + 1, y + 1, w - 2, h - 2, low);
      box(x + 1, y + 1, w - 2, h - 4, fill);
      box(x + 2, y + 1, w - 4, 1, light);
    };
    const star = (x, y, c = 'w') => {
      box(x - 2, y, 5, 1, c);
      box(x, y - 2, 1, 5, c);
    };
    const stamp = (x, y, rows, scale = 1) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++)
          if (row[i] !== '.') box(x + i * scale, y + j * scale, scale, scale, row[i]);
      });
    };
    const flora = (x, y, r = 5) => {
      for (const [dx, dy] of [
        [-r, 1],
        [r, 1],
        [0, -Math.ceil(r * 0.6)],
      ]) {
        oval(x + dx, y + dy, r, r, 't');
        oval(x + dx, y + dy - 1, r - 1, r - 1, 'e');
        oval(x + dx - 1, y + dy - 2, r - 2, r - 2, 'g');
        box(x + dx, y + dy - 3, 2, 1, 'u');
        box(x + dx - 2, y + dy, 2, 1, 'm');
      }
    };
    const pot = (x, y) => {
      bevel(x - 5, y - 7, 11, 8, 'c', 'o', 'b');
      bevel(x - 7, y - 9, 15, 5, 's', 'a', 'o');
      flora(x, y - 11, 4);
      for (const a of [-5, 0, 5]) {
        const dy = a ? 12 : 15;
        box(x + a - 1, y - dy - 1, 3, 3, 'p');
        box(x + a, y - dy, 2, 1, 'h');
      }
    };
    return { g, box, oval, line, bevel, star, stamp, flora, pot };
  }

  function interior(sky, dye) {
    const layer = canvas(W, H);
    const { g, box, oval, line, bevel, star, flora, pot } = brush(layer);
    const light = (x, y, r, col) => {
      const fill = g.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, col);
      fill.addColorStop(1, 'transparent');
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = fill;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
    };
    const night = sky === 'night',
      sunset = sky === 'sunset';
    let seed = 1793;
    const roll = (max) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % max;
    };
    const [deep, mid, hi, bright] = [
      ['#12485a', '#168587', '#5ed7be', '#b7ffdd'],
      ['#8c2537', '#cc4642', '#ff8a65', '#ffd597'],
      ['#443780', '#6f60b8', '#bc8ff4', '#f9dcff'],
    ][dye];
    // Copper-bound timber frame, beadboard and sea-green wainscot.
    box(0, 0, W, H, 'b');
    for (let x = 0; x < W; x += 12) {
      box(x, 4, 11, 73, '#efb665');
      box(x, 5, 2, 71, 'a');
      box(x + 5, 20 + roll(25), 1, 12, '#f3ca7c');
      box(x, 73, 11, 22, mid);
      box(x + 1, 73, 2, 21, hi);
      box(x + 9, 73, 3, 21, deep);
    }
    for (const y of [0, 69, 90]) bevel(0, y, W, 8, 'c', 's', 'b');
    function beam(x) {
      box(x, 0, 11, 98, 'd');
      box(x + 2, 0, 6, 96, 'b');
      box(x + 3, 0, 2, 96, 'c');
      for (let y = 0; y < 90; y += 6) box(x + 5 + roll(3), y, 1, roll(7), 'c');
      for (const y of [7, 76]) bevel(x - 1, y, 13, 8, 'x', 'z', 'd');
    }
    for (const x of [1, 95, 229, 324]) beam(x);
    for (let i = 0; i < 11; i++) {
      const y = 98 + i * 11;
      for (let j = 0; j < 6; j++) {
        const x = 74 * j - (i % 2) * 37;
        box(x, y, 73, 10, ['#df8046', '#df8645', '#e6934a', '#ef9851'][roll(4)]);
        box(x + 1, y, 71, 1, '#ffb560');
        box(x + 2, y + 4, 1, 1, 'b');
        box(x + 70, y + 4, 1, 1, 'b');
        for (let k = 0; k < 5; k++)
          box(x + 2 + roll(50), y + 2 + roll(7), 3 + roll(16), 1, ['#f1a455', '#cf753e', '#ffb560'][roll(3)]);
      }
    }
    // Step edges cast a geometric shadow across the boards.
    for (let i = 0; i < 7; i++) box(0, 98 + i, W, 1, '#601d2533');
    for (let i = 0; i < 15; i++) {
      box(i, 98, 1, 114, '#50203270');
      box(W - 1 - i, 98, 1, 114, '#50203270');
    }
    // Woven compass rug.
    for (let i = 0; i < 42; i++) {
      box(87 + i * 4, 127, 2, 81, 'b');
      box(87 + i * 4, 126, 2, 81, 'a');
    }
    for (const [n, col] of [
      [0, 'd'],
      [1, 'a'],
      [3, deep],
      [6, hi],
      [7, mid],
      [10, deep],
      [11, mid],
    ]) {
      box(83 + n, 129 + n, 171 - 2 * n, 75 - 2 * n, col);
    }
    for (let i = 0; i < 20; i++) {
      box(91 + i * 8, 133, 3, 1, 'l');
      box(91 + i * 8, 199, 3, 1, 'l');
    }
    for (const [r, c] of [
      [27, deep],
      [25, hi],
      [23, mid],
    ])
      oval(168, 166, r, Math.round(r * 0.78), c);
    for (let i = -5; i <= 5; i++) {
      const k = 5 - Math.abs(i);
      box(168 + i, 166 - 4 * k, 1, 8 * k + 1, bright);
      box(168 - 5 * k, 166 + i, 10 * k + 1, 1, bright);
    }
    oval(168, 166, 5, 4, deep);
    oval(168, 166, 2, 2, 's');
    for (const x of [113, 130, 206, 223]) for (const y of [151, 166, 181]) star(x, y, hi);
    // Through the open window, the sea and Bellport.
    bevel(106, 8, 123, 78, 'b', 's', 'v');
    box(110, 12, 115, 68, night ? '#141a5b' : sunset ? '#db5088' : '#1a9bff');
    for (const [y, light, late, dark] of [
      [24, '#52caff', '#fe8189', '#1c2c85'],
      [34, '#91f2ff', '#ffbf73', '#2b4ba9'],
      [44, '#bbf7ff', '#ffe390', '#5775c9'],
      [53, '#1284d6', '#bf546f', '#18195c'],
      [60, '#169fe8', '#ed6a6f', '#143ea4'],
      [67, '#33ccde', '#ff894d', '#1778b4'],
    ])
      box(110, y, 115, 79 - y, night ? dark : sunset ? late : light);
    if (night) {
      for (let i = 0; i < 38; i++) box(113 + roll(110), 15 + roll(27), 1, 1, 'h');
      oval(181, 22, 7, 7, 'a');
      oval(178, 19, 6, 6, '#192769');
      star(161, 30);
    } else {
      if (sunset) {
        oval(184, 44, 8, 8, 's');
        oval(184, 44, 6, 6, 'h');
      }
      for (const [x, y] of [
        [129, 25],
        [155, 39],
        [213, 23],
      ]) {
        const c = sunset ? '#ffbd96' : '#fff9da';
        oval(x, y, 12, 4, c);
        oval(x + 5, y - 3, 6, 6, c);
        oval(x - 6, y - 3, 5, 5, c);
        box(x - 14, y + 2, 32, 2, sunset ? '#dc6d7d' : '#ceefff');
      }
    }
    for (let i = 0; i < 66; i++)
      box(111 + roll(108), 54 + roll(23), 1 + roll(5), 1, night ? '#44afff' : sunset ? '#ffc370' : '#adffff');
    for (let x = 177; x < 225; x++) {
      const y = 39 + Math.max(0, Math.floor((204 - x) * 0.65)) + roll(3);
      box(x, y, 1, 59 - y, night ? 'd' : ['x', '#7393af', '#ba7755', '#eda665'][Math.floor(x / 4) % 4]);
      box(x, y, 1, 4, night ? 't' : 'g');
      if (x % 7 < 4) box(x, 58 + roll(2), 1, 1, night ? 'j' : 'h');
    }
    for (const x of [196, 209]) {
      box(x, 37, 7, 8, night ? 'x' : 'h');
      box(x + 3, 40, 2, 5, night ? 'y' : 't');
      for (let i = 0; i < 5; i++) box(x + 3 - i, 33 + i, 2 * i + 1, 1, 'p');
    }
    box(202, 24, 7, 19, 'h');
    box(202, 32, 7, 5, 'p');
    box(207, 24, 2, 19, '#67408072');
    box(201, 21, 9, 5, 'v');
    box(202, 22, 7, 3, 'y');
    box(204, 22, 4, 2, 'w');
    for (let i = 0; i < 5; i++) box(205 - i, 16 + i, 2 * i + 1, 1, 'p');
    box(150, 53, 1, 13, 't');
    for (let i = 1; i < 11; i++) box(150 - Math.ceil(0.7 * i), 53 + i, Math.ceil(0.7 * i), 1, 'h');
    box(141, 65, 17, 2, 'r');
    box(143, 67, 13, 1, 'k');
    for (const x of [137, 189]) {
      box(x, 10, 4, 70, 'd');
      box(x + 1, 10, 2, 70, 'o');
    }
    box(111, 48, 114, 3, 'b');
    box(112, 49, 112, 1, 'o');
    bevel(103, 77, 128, 8, 'c', 'a', 'b');
    for (const side of [0, 1]) {
      for (let i = 0; i < 63; i++) {
        const length = 7 + Math.floor(17 * Math.pow((i - 39) / 39, 2));
        const x = side ? 226 - length : 108;
        box(x, 12 + i, length, 1, deep);
        box(x + 1, 12 + i, length - 2, 1, mid);
        for (let p = 2; p < length - 2; p += 5) box(x + p, 12 + i, 2, 1, hi);
        if (i > 35 && i < 40) box(x - 1, 12 + i, length + 2, 1, 's');
      }
    }
    for (let i = 0; i < 13; i++) {
      const x = 108 + i * 9,
        y = 9 + Math.round(Math.sin((i / 12) * Math.PI) * 6);
      box(x, y, 10, 1, 'd');
      for (let n = 0; n < 4; n++) box(x + 1 + n, y + 1 + 2 * n, 7 - 2 * n, 2, ['p', 'a', hi][i % 3]);
    }
    pot(114, 77);
    pot(221, 77);
    // Framed sailing print and harbor clock.
    bevel(28, 24, 52, 37, 'c', 'o', 'b');
    box(32, 28, 44, 28, 'n');
    box(32, 45, 44, 11, 'j');
    oval(43, 35, 4, 4, 's');
    box(53, 31, 1, 18, 'w');
    for (let i = 0; i < 13; i++) {
      box(52 - i, 32 + i, i + 1, 1, 'h');
      box(55, 35 + i, Math.round(i * 0.7), 1, 's');
    }
    box(42, 48, 25, 3, 'r');
    box(44, 51, 21, 2, 'v');
    box(60, 53, 13, 1, 'h');
    bevel(16, 72, 78, 7, 'o', 'a', 'b');
    pot(29, 72);
    for (let i = 0; i < 4; i++)
      bevel(66 + i * 5, 64 - (i % 2) * 3, 6, 9 + (i % 2) * 3, [hi, 'p', 'y', deep][i], 'a', 'v');
    oval(281, 35, 18, 18, 'd');
    oval(281, 34, 16, 16, 'c');
    oval(281, 34, 14, 14, 's');
    oval(281, 34, 12, 12, 'h');
    for (let i = 0; i < 12; i++)
      box(281 + 10 * Math.cos((i * Math.PI) / 6), 34 + 10 * Math.sin((i * Math.PI) / 6), 2, 2, 'b');
    line(281, 34, 281, 27, 'd', 2);
    line(281, 34, night ? 275 : 287, sunset ? 38 : 31, 'v', 2);
    box(280, 33, 3, 3, 'p');
    bevel(242, 72, 79, 7, 'o', 'a', 'b');
    pot(307, 72);
    for (let i = 0; i < 4; i++) bevel(248, 67 - 4 * i, 22 + roll(5), 5, [hi, 'w', 'p', 'y'][i], 'a', 'v');
    for (const x of [15, 85, 246, 315]) {
      box(x, 0, 1, 31, 'e');
      flora(x, 21, 5);
      flora(x, 13, 5);
      box(x + 1, 18, 1, 21, 'e');
      box(x - 2, 37, 4, 4, 'g');
      box(x + 1, 32, 4, 4, 'u');
    }
    if (night) {
      box(0, 0, W, 209, '#26104855');
      light(205, 23, 12, '#ffbc4fbd');
      light(168, 82, 54, '#4ac5ff4f');
    } else {
      g.save();
      g.globalAlpha = 0.15;
      for (let i = 0; i < 113; i++) {
        box(112 - i * 0.61, 97 + i, 37, 1, 'l');
        box(154 - i * 0.61, 97 + i, 11, 1, 'l');
        box(177 - i * 0.61, 97 + i, 32, 1, 'l');
      }
      g.restore();
    }
    for (const x of [100, 234]) {
      box(x - 1, 3, 3, 31, 'd');
      bevel(x - 6, 28, 13, 19, night ? 's' : 'c', 'y', 'b');
      box(x - 3, 31, 7, 12, night ? 'h' : 's');
      for (const y of [30, 42]) box(x - 6, y, 13, 2, 'd');
      if (night || sunset) light(x, 36, 31, night ? '#ff8339e8' : '#ff9a4c86');
    }
    // Low front rail and flowerpots frame the room.
    bevel(0, 212, W, 21, 'b', 's', 'v');
    for (let x = 5; x < 336; x += 36) {
      box(x, 216, 27, 15, 'd');
      box(x + 1, 217, 25, 13, mid);
      box(x + 1, 217, 25, 2, deep);
    }
    for (const x of [13, 28, 305, 320]) {
      flora(x, 219, 9);
      for (let i = 0; i < 5; i++) box(x + roll(16) - 8, 207 + roll(11), 3, 3, i % 2 ? 'h' : 's');
    }
    return layer;
  }

  // Each piece is 48×48, with its floor anchor at (24, 40).
  function furniture(id, t = 0) {
    const c = canvas(48, 48);
    const { g, box, oval, line, bevel, star, stamp, flora, pot } = brush(c);
    const wood = (x, y, w, h) => bevel(x, y, w, h, 'c', 's', 'b');
    const feet = (l, r, y) => {
      for (const x of [l, r]) {
        box(x, y, 5, 7, 'k');
        box(x + 1, y + 1, 2, 5, 'c');
      }
    };
    oval(24, 40, 21, 4, '#30173560');
    switch (id) {
      case 'chair':
        feet(10, 33, 35);
        bevel(7, 10, 34, 25, 'i', 'l', 'n');
        bevel(10, 12, 28, 20, 'j', 'l', 't');
        bevel(14, 18, 15, 12, 's', 'h', 'c');
        box(18, 20, 6, 6, 'p');
        star(20, 22, 'h');
        bevel(7, 28, 34, 11, 't', 'j', 'n');
        bevel(8, 28, 32, 8, 'j', 'l', 'i');
        for (const x of [3, 35]) bevel(x, 23, 10, 14, 'i', 'l', 'n');
        break;
      case 'bed':
        feet(9, 35, 36);
        wood(7, 5, 34, 34);
        bevel(9, 10, 30, 25, 'h', 'w', 's');
        bevel(11, 11, 26, 9, 'l', 'w', 'j');
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 3; j++) box(9 + i * 6, 21 + j * 5, 6, 5, ['h', 'f', 'p'][(i % 2) + (j % 2)]);
        box(9, 20, 30, 2, 'h');
        wood(7, 35, 34, 6);
        for (const x of [6, 38]) wood(x, 32, 5, 11);
        break;
      case 'shelf':
        wood(4, 4, 40, 37);
        box(8, 7, 32, 30, 'd');
        for (let i = 0; i < 5; i++) {
          const n = (i % 2) * 2;
          bevel(8 + i * 5, 8 + n, 6, 13 - n, ['p', 'y', 'j', 'i', 'o'][i], 'h', 'b');
        }
        wood(6, 20, 36, 4);
        pot(32, 37);
        wood(5, 36, 38, 6);
        for (let i = 0; i < 3; i++) bevel(10, 25 + 4 * i, 15, 5, ['g', 'p', 'q'][i], 'a', 'b');
        break;
      case 'table':
        feet(8, 34, 34);
        wood(5, 27, 38, 10);
        oval(24, 26, 21, 8, 'k');
        oval(24, 25, 20, 7, 's');
        oval(24, 24, 19, 5, 'h');
        for (const x of [12, 28])
          stamp(x, 17, [
            'kkkkkkkk..',
            'kocccookkk',
            'khhhhjhkhk',
            'khhhhjhkhk',
            'kttttttkkk',
            '.khlllk...',
            '..kkkk....',
          ]);
        oval(24, 28, 6, 2, 'j');
        oval(24, 27, 4, 2, 'y');
        for (let j = 0; j < 2; j++) {
          const h = (t * 6 + j * 4) % 10;
          box(15 + Math.sin(h) * 2, 14 - h, 2, 3, '#ffffffda');
        }
        break;
      case 'cat':
        oval(24, 37, 20, 6, 'd');
        oval(24, 36, 19, 5, 'r');
        oval(24, 35, 17, 4, 'f');
        stamp(
          6,
          16,
          [
            '..........k.....k.',
            '.........kok...kok',
            '....kkkkkokfkkkffk',
            '..kkococohooooook.',
            '.koooocochllhlllhk',
            '.kocoocochkkkkhkkk',
            '.khhloohhhhhhphhlk',
            'kckhhhhhhllhllhlk.',
            'kockkkkkkkkkkkkk..',
            '.kocoocccck.......',
            '..kkkkkkkk........',
          ],
          2,
        );
        box(26, 26, 4, 2, 'd');
        box(30, 26, 4, 2, 'h');
        box(34, 26, 4, 2, 'd');
        stamp(11 + Math.sin(t) * 2, 11, ['kkkkk', '...k.', '..k..', '.k...', 'kkkkk']);
        break;
      case 'tree':
        bevel(14, 30, 20, 13, 'c', 's', 'b');
        bevel(12, 27, 24, 6, 'r', 'f', 'r');
        box(21, 14, 6, 14, 'b');
        box(22, 18, 2, 10, 'o');
        flora(24, 15, 10);
        for (const [x, y] of [
          [12, 15],
          [25, 7],
          [35, 17],
          [21, 20],
        ]) {
          oval(x, y, 3, 3, 'c');
          oval(x, y - 1, 3, 2, 'o');
          box(x - 1, y - 2, 2, 1, 'y');
        }
        break;
      case 'chest':
        wood(5, 17, 38, 23);
        wood(5, 14, 38, 14);
        bevel(4, 22, 40, 8, 'o', 'y', 'c');
        for (const x of [10, 33]) bevel(x, 16, 5, 24, 'b', 'v', 'd');
        bevel(18, 23, 12, 11, 'y', 'h', 'o');
        box(23, 25, 3, 5, 'd');
        bevel(13, 7, 20, 8, 'l', 'w', 's');
        line(14, 8, 23, 12, 'b');
        line(23, 12, 31, 8, 'b');
        box(21, 11, 5, 4, 'p');
        break;
      case 'radio':
        wood(6, 27, 36, 14);
        box(11, 31, 26, 5, 'd');
        box(15, 32, 14, 2, 'b');
        oval(24, 26, 14, 4, 'd');
        oval(24, 26, 6, 2, 'p');
        oval(24, 26, 3, 1, 'y');
        line(13, 23, 19, 11, 'c', 4);
        line(14, 25, 29, 16, 's', 3);
        oval(28, 13, 13, 10, 'k');
        oval(28, 12, 12, 9, 'o');
        oval(29, 11, 11, 8, 'y');
        oval(29, 11, 9, 6, 'c');
        oval(28, 12, 4, 4, 'b');
        stamp(4, 6 + Math.sin(t * 3), ['..kkk', '..k..', '..k..', 'kkk..', 'kkk..']);
        break;
      case 'scope':
        for (const end of [12, 23, 35]) {
          line(23, 20, end, 40, 'k', 3);
          line(24, 20, end + 1, 40, 'c');
        }
        for (let i = 0; i < 26; i++) {
          const n = Math.floor(i / 9) + 3;
          box(9 + i, 22 - i * 0.58 - n, 1, n * 2 + 1, 'd');
          box(9 + i, 22 - i * 0.58 - n + 1, 1, n * 2 - 2, i % 8 < 2 ? 's' : 'i');
        }
        oval(35, 7, 4, 6, 'k');
        oval(36, 7, 3, 5, 'j');
        star(36, 6, 'w');
        break;
      case 'piano':
        feet(5, 37, 35);
        bevel(4, 8, 40, 31, 'v', 'c', 'd');
        wood(10, 13, 28, 11);
        bevel(3, 27, 42, 10, 'b', 'o', 'd');
        box(6, 25, 36, 7, 'k');
        for (let i = 0; i < 12; i++) {
          box(6 + 3 * i, 26, 2, 6, 'w');
          if (i % 4 < 3) box(7 + 3 * i, 25, 2, 4, 'k');
        }
        for (const x of [17, 25]) {
          bevel(x, 14, 10, 11, 'h', 'w', 'a');
          box(x + 3, 18, 5, 1, 'x');
          box(x + 2, 21, 4, 1, 'x');
        }
        break;
      case 'aquarium':
        feet(7, 35, 34);
        bevel(4, 8, 40, 28, 'i', 'a', 'n');
        box(6, 10, 36, 14, 'j');
        for (let i = 0; i < 9; i++) {
          box(7 + i * 4, 29 - (i % 4) * 2, 3, 6 + (i % 4) * 2, i % 2 ? 'p' : 'e');
          box(7 + i * 4, 32, 4, 3, i % 2 ? 's' : 'a');
        }
        wood(3, 6, 42, 6);
        wood(3, 34, 42, 5);
        stamp(Math.round(17 + Math.cos(t) * 7), 16, [
          '...pppp..p.',
          '.pppoooppp.',
          'pkpohhoop..',
          '.pppoooppp.',
          '...pppp..p.',
        ]);
        box(10, 13, 2, 10, 'l');
        box(28, 12 + ((t * 5) % 6), 2, 2, 'w');
        break;
      case 'mill':
        flora(14, 34, 6);
        bevel(15, 17, 20, 23, 'h', 'w', 's');
        bevel(21, 30, 7, 10, 'b', 's', 'v');
        for (let i = 0; i < 12; i++) box(24 - i, 7 + i, i * 2 + 1, 1, i < 10 ? 'p' : 'r');
        g.save();
        g.translate(24, 18);
        for (let i = 0; i < 4; i++) {
          g.rotate(Math.PI / 2);
          line(0, 0, -12, -12, 'd', 2);
          line(-12, -12, -6, -6, 's', 4);
          line(-12, -12, -6, -6, 'l', 2);
        }
        g.restore();
        oval(24, 18, 3, 3, 'b');
        box(23, 17, 3, 3, 'y');
        break;
      case 'bridge':
        oval(24, 33, 22, 9, 'k');
        oval(24, 32, 21, 8, 'e');
        oval(24, 32, 18, 7, 'j');
        flora(10, 24, 4);
        flora(37, 24, 4);
        for (let x = 0; x < 25; x++) {
          const y = Math.round((x - 12) ** 2 / 22);
          box(12 + x, 20 + y, 1, 6, 'r');
          box(12 + x, 15 + y, 1, 2, 'p');
          if (x % 6 === 0) box(12 + x, 14 + y, 2, 10, 'r');
        }
        oval(24 + Math.cos(t) * 4, 34, 4, 2, 'p');
        box(24 + Math.cos(t) * 4, 32, 2, 3, 'h');
        break;
      case 'arch':
        wood(9, 22, 30, 11);
        for (const x of [14, 33]) {
          oval(x, 36, 6, 6, 'k');
          oval(x, 36, 4, 4, 's');
          oval(x, 36, 2, 2, 'b');
          box(x, 12, 2, 11, 'b');
        }
        for (let i = 0; i < 14; i++) {
          box(9 + i * 2, 17 + (i % 3) * 2, 4, 6, 'g');
          box(9 + i * 2, 16 + (i % 3) * 2, 3, 4, ['p', 'y', 'P'][i % 3]);
        }
        for (let i = 0; i < 7; i++) bevel(6 + i * 5, 5, 6, 10, i % 2 ? 'h' : 'p', 'a', i % 2 ? 's' : 'r');
        break;
      case 'lantern':
        wood(7, 36, 34, 6);
        wood(13, 33, 22, 6);
        oval(24, 19, 13, 14, 'd');
        oval(24, 19, 12, 13, 'r');
        oval(24, 19, 10, 13, 'o');
        oval(24, 19, 6, 13, 'y');
        for (const y of [4, 29]) bevel(15, y, 18, 6, 'b', 's', 'v');
        star(24, 17);
        star(21, 22);
        break;
      case 'festival':
        wood(8, 33, 32, 9);
        oval(24, 19, 17, 17, 'k');
        oval(24, 18, 16, 16, 'j');
        oval(24, 18, 14, 14, 'n');
        oval(24, 18, 12, 13, 'q');
        box(12, 22, 24, 5, 'i');
        box(14, 27, 20, 2, 'j');
        stamp(
          16,
          12,
          [
            '......h......',
            '.....hh......',
            '....hhh..h...',
            '...hhhh..hh..',
            '..hhhhh..hhh.',
            '.hhhhhh..hhhh',
            '.............',
            'rrrrrrrrrrrrr',
            '.ooooooooooo.',
          ],
          1,
        );
        star(29, 10);
        star(12, 15);
        star(16, 38, 'y');
        break;
    }
    return c;
  }

  window.BayCottage = class BayCottage {
    constructor(container, ctx) {
      const { state, t, lang } = ctx;
      const data = state.cottage;
      const records = new Map(furnishing.map(([id, zh, en, cost]) => [id, { id, name: t(zh, en), cost }]));
      const isOwned = ({ id, cost }) =>
        cost === 0 ||
        (typeof cost === 'number'
          ? data.owned[id] === true
          : cost === 'festival'
            ? state.festival.won === true
            : state.built[cost] === true);
      const saved = JSON.stringify(data);
      if (!data.owned || typeof data.owned !== 'object' || Array.isArray(data.owned)) data.owned = {};
      if (!skyKeys.includes(data.sky)) data.sky = skyKeys.includes(ctx.sky()) ? ctx.sky() : 'day';
      if (![0, 1, 2].includes(data.dye)) data.dye = 0;
      const valid = (index) => Number.isInteger(index) && index >= 0 && index < COLS * ROWS;
      const placements = {};
      for (const [id, index] of Object.entries(data.placed ?? initial)) {
        if (
          records.has(id) &&
          isOwned(records.get(id)) &&
          valid(index) &&
          !Object.values(placements).includes(index)
        )
          placements[id] = index;
      }
      data.placed = placements;
      if (JSON.stringify(data) !== saved) ctx.save();
      let selected = '',
        hovering = null,
        drag = null,
        previous = null,
        clock = 0;
      const el = (this.root = document.createElement('section'));
      el.className = 'bc-home';
      el.lang = lang === 'en' ? 'en' : 'zh-CN';
      el.innerHTML =
        '<div class="bc-stage"><div class="bc-scene"><canvas width="336" height="232" aria-hidden="true"></canvas><div class="bc-grid" role="group"></div></div><div class="bc-tools"><button class="bc-light"></button><button class="bc-style"></button><button class="bc-undo"></button></div></div><div class="bc-inventory"><div class="bc-caption"><strong></strong><span></span></div><div class="bc-items"></div><div class="bc-note"><p role="status"></p><button class="bc-use"></button></div></div>';
      container.replaceChildren(el);
      const get = (s) => el.querySelector(s);
      const field = get('.bc-scene canvas'),
        pen = brush(field),
        grid = get('.bc-grid'),
        list = get('.bc-items');
      const light = get('.bc-light'),
        style = get('.bc-style'),
        undo = get('.bc-undo'),
        note = get('p'),
        use = get('.bc-use');
      // The layout changes only on placement, stowing or undo.
      const cells = new Array(COLS * ROWS);
      const at = (i) => cells[i];
      const owned = () => Array.from(records.values()).filter(isOwned).length;
      const names = [t('晴昼', 'Day'), t('落日', 'Dusk'), t('星夜', 'Night')];
      const unlock = {
        mill: t('修好风车', 'Restore the mill'),
        bridge: t('修好木桥', 'Repair the bridge'),
        arch: t('重搭牌坊', 'Restore the arch'),
        lantern: t('点亮天灯', 'Light the lantern'),
        festival: t('赢得星灯节', 'Win the Lantern Fair'),
      };
      get('strong').textContent = t('我的家具', 'Furnishings');
      undo.textContent = t('撤销', 'Undo');
      grid.setAttribute('aria-label', t('选择一格摆放家具', 'Choose a floor tile'));
      let painted = interior(data.sky, data.dye);
      const cache = new Map([...records.keys()].map((id) => [id, furniture(id)]));
      const frames = new Map();
      function artFor(id) {
        if (!clock || !['cat', 'aquarium', 'table', 'bridge', 'radio'].includes(id)) return cache.get(id);
        // Reuse the small sprite frames instead of allocating while the room idles.
        const index = Math.floor(clock * 5) % 32,
          key = id + index;
        if (!frames.has(key)) frames.set(key, furniture(id, (index * Math.PI) / 16));
        return frames.get(key);
      }
      function draw(updateHighlights = true) {
        const { g, box } = pen;
        g.drawImage(painted, 0, 0);
        for (let i = 0; i < 10; i++) {
          if (Math.sin(clock * 2 + i * 9) > 0.32) box(123 + i * 8, 56 + ((i * 5) % 18), (i % 4) + 1, 1, 'h');
        }
        if (selected) {
          for (let i = 0; i < COLS * ROWS; i++) {
            const x = X(i),
              y = Y(i) - 10;
            box(x - 2, y, 5, 1, '#fff6acbe');
            box(x, y - 2, 1, 5, '#fff6acbe');
          }
        }
        for (let i = 0; i < COLS * ROWS; i++) {
          const id = at(i);
          if (!id || (id === drag?.id && drag.moving)) continue;
          if (data.sky === 'night' && ['lantern', 'festival', 'aquarium'].includes(id)) {
            const glow = g.createRadialGradient(X(i), Y(i) - 18, 2, X(i), Y(i) - 18, 36);
            glow.addColorStop(0, id === 'lantern' ? '#ffa026db' : '#91ecffaf');
            glow.addColorStop(1, 'transparent');
            g.save();
            g.globalCompositeOperation = 'lighter';
            g.fillStyle = glow;
            g.fillRect(X(i) - 36, Y(i) - 54, 72, 72);
            g.restore();
          }
          g.drawImage(artFor(id), X(i) - 24, Y(i) - 40);
        }
        if (drag?.moving) {
          g.globalAlpha = 0.85;
          g.drawImage(cache.get(drag.id), drag.x - 24, drag.y - 24);
          g.globalAlpha = 1;
        }
        if (!updateHighlights) return;
        for (let i = 0; i < grid.children.length; i++) {
          const tile = grid.children[i];
          tile.classList.toggle('bc-target', hovering === i);
          tile.classList.toggle('bc-chosen', !!selected && at(i) === selected);
        }
      }
      function tell(message) {
        const item = records.get(selected),
          locked = item && !isOwned(item);
        use.hidden = !item;
        let line = t(
          '挑件家具，再点地板摆放。两件家具可以互换位置。',
          'Select a piece, then a floor tile. Occupied tiles swap furniture.',
        );
        if (item) {
          line = item.name + ' · ';
          use.disabled = false;
          if (locked) {
            if (typeof item.cost === 'number') {
              line += t('购买后永久留在小屋。', 'Keep this piece in your cottage.');
              use.replaceChildren(t('买下 ', 'Buy '), ctx.icon('coin', 16), String(item.cost));
            } else {
              line += unlock[item.cost] + t('后赠送。', ' for this keepsake.');
              use.textContent = t('收起', 'Close');
            }
          } else {
            const placed = valid(data.placed[selected]);
            line += t('点地板摆放，点家具对调。', 'Tap a tile to place or swap.');
            use.textContent = placed ? t('收纳', 'Stow') : t('取消', 'Cancel');
          }
        }
        note.textContent = message || line;
      }
      function refresh(message) {
        cells.fill(undefined);
        for (const [id, index] of Object.entries(data.placed)) cells[index] = id;
        get('.bc-caption span').textContent = owned() + ' / ' + records.size;
        undo.disabled = !previous;
        light.textContent = names[skyKeys.indexOf(data.sky)];
        light.title = t('切换窗景', 'Change light');
        light.setAttribute('aria-label', light.title + ' · ' + light.textContent);
        style.textContent = t('换布艺', 'Fabric');
        for (const tile of grid.children) {
          const n = Number(tile.dataset.cell),
            item = records.get(at(n));
          tile.setAttribute(
            'aria-label',
            (item?.name || t('空地板', 'Empty tile')) +
              ' ' +
              (Math.floor(n / COLS) + 1) +
              ' · ' +
              ((n % COLS) + 1),
          );
          tile.dataset.cursor = item ? 'push' : 'hand';
          tile.title = item?.name || '';
        }
        for (const card of list.children) {
          const id = card.dataset.furniture,
            item = records.get(id),
            mine = isOwned(item);
          card.setAttribute('aria-pressed', String(id === selected));
          card.classList.toggle('bc-locked', !mine);
          card.dataset.cursor = mine ? 'push' : 'inspect';
          const status = mine
            ? valid(data.placed[id])
              ? t('已摆放', 'Placed')
              : t('已收纳', 'Stowed')
            : typeof item.cost === 'number'
              ? item.cost + ' ' + ctx.item('coin')
              : unlock[item.cost];
          card.title = item.name + ' · ' + status;
          card.setAttribute('aria-label', card.title);
          const tag = card.lastElementChild;
          tag.replaceChildren();
          if (mine && valid(data.placed[id])) tag.append(ctx.icon('check', 13));
          else if (!mine) {
            if (typeof item.cost === 'number') tag.append(ctx.icon('coin', 12), String(item.cost));
            else tag.append(ctx.icon('star', 14));
          }
        }
        tell(message);
        draw();
      }
      function select(id) {
        if (!id) {
          selected = '';
          refresh();
          return;
        }
        selected = selected === id ? '' : id;
        refresh();
      }
      function arrange(id, target) {
        if (!isOwned(records.get(id))) return;
        const origin = data.placed[id],
          other = at(target);
        if (origin === target) {
          select('');
          const messages = {
            chair: t('往后一靠，连海风都绕着你走。', 'Sink in. Even the breeze takes the long way around.'),
            bed: t('被窝里藏着晒了一整天的太阳。', 'A whole day of sunshine is tucked into the quilt.'),
            shelf: t('游记里夹着一封没寄出的信。', 'An unsent letter slips out of a travelogue.'),
            table: t('冰块轻轻碰着杯沿。好酸！', 'Ice clinks against the rim. That lemon has a bite!'),
            cat: t('呼噜噜……它又往你这边挪了一点。', 'Prrrr… The cat shuffles a little closer.'),
            tree: t('枝头的橘子熟了，满屋清香。', 'A ripe tangerine perfumes the room.'),
            scope: t('镜筒里，一艘远航的船正在掉头。', 'Through the lens, a distant ship turns for home.'),
            aquarium: t('小鱼吐了三个泡泡，好像在打招呼。', 'Three bubbles. A little hello from the fish.'),
            radio: t('唱针落下，第一声竟然是海鸥。', 'The needle drops. The first note is a gull.'),
            piano: t('你弹了个和弦，楼下的小猫跟着唱。', 'A cat downstairs sings along with your chord.'),
          };
          if (messages[id]) tell(messages[id]);
          if (id === 'piano' || id === 'radio') ctx.chime('win');
          return;
        }
        previous = { ...data.placed };
        if (other) {
          if (valid(origin)) data.placed[other] = origin;
          else delete data.placed[other];
        }
        if (valid(target)) data.placed[id] = target;
        else delete data.placed[id];
        ctx.save();
        selected = '';
        ctx.chime('step');
        refresh(other && !valid(origin) ? records.get(other).name + t('已收纳。', ' returned to storage.') : null);
      }
      function chooseTile(i) {
        if (selected && isOwned(records.get(selected))) arrange(selected, i);
        else select(at(i));
      }
      use.onclick = (event) => {
        const item = records.get(selected);
        if (!item) return;
        if (isOwned(item) || typeof item.cost !== 'number') {
          if (valid(data.placed[selected])) arrange(selected, null);
          else select('');
          if (!event.detail) list.querySelector('[data-furniture="' + item.id + '"]').focus();
          return;
        }
        if (ctx.trade({ coin: item.cost }, {})) {
          data.owned[item.id] = true;
          ctx.save();
          ctx.chime('win');
          refresh(t('买下了', 'Bought ') + item.name + t('，点地板放下吧。', '. Pick a tile.'));
          if (!event.detail) grid.children[cells.indexOf(undefined)]?.focus();
        } else {
          ctx.chime('fail');
          tell(
            t('还差 ', 'You need ') +
              (item.cost - state.stock.coin) +
              t(' 枚贝币。去集市卖些收成吧。', ' more shells. Sell produce at the market.'),
          );
        }
      };
      light.onclick = () => {
        data.sky = skyKeys[(skyKeys.indexOf(data.sky) + 1) % 3];
        redraw();
      };
      style.onclick = () => {
        data.dye = (data.dye + 1) % 3;
        redraw();
      };
      // The clock and window control the light; the framed sail controls textiles.
      for (const [key, label, control] of [
        ['print', t('换布艺', 'Change fabric'), style],
        ['window', light.title, light],
        ['clock', light.title, light],
      ]) {
        const spot = document.createElement('button');
        spot.className = 'bc-spot bc-' + key;
        spot.title = label;
        spot.dataset.cursor = 'inspect';
        spot.type = 'button';
        spot.tabIndex = -1;
        spot.setAttribute('aria-label', label);
        spot.onclick = control.onclick;
        get('.bc-scene').append(spot);
      }
      function redraw() {
        ctx.save();
        painted = interior(data.sky, data.dye);
        refresh();
        if (room) {
          room.update(data);
          if (data.sky === 'sunset') award('room-2');
        }
      }
      undo.onclick = () => {
        if (!previous) return;
        data.placed = previous;
        previous = null;
        selected = '';
        ctx.save();
        refresh();
      };
      function draggable(node, id, act) {
        node.type = 'button';
        let dragged = false;
        node.onclick = (e) => {
          if (dragged && e.detail > 0) return;
          act(e);
        };
        node.onpointerdown = (e) => {
          dragged = false;
          const key = id();
          if (!key || !isOwned(records.get(key)) || e.button !== 0 || !e.isPrimary) return;
          drag = { id: key, token: e.pointerId, x0: e.clientX, y0: e.clientY, moving: false };
          node.setPointerCapture(e.pointerId);
        };
        node.onpointermove = (e) => {
          if (!drag || drag.token !== e.pointerId) return;
          if (!drag.moving && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
          const r = field.getBoundingClientRect();
          drag.moving = true;
          drag.x = Math.round(((e.clientX - r.left) / r.width) * W);
          drag.y = Math.round(((e.clientY - r.top) / r.height) * H);
          const col = Math.floor((drag.x - LEFT) / STEP),
            row = Math.floor((drag.y - TOP) / DY);
          hovering = col >= 0 && col < COLS && row >= 0 && row < ROWS ? col + row * COLS : null;
          draw();
        };
        node.onpointerup = (e) => {
          if (!drag || e.pointerId !== drag.token) return;
          const held = drag;
          drag = null;
          if (!held.moving) return;
          dragged = true;
          if (valid(hovering)) arrange(held.id, hovering);
          hovering = null;
          draw();
        };
        node.onlostpointercapture = () => {
          drag = null;
          hovering = null;
          draw();
        };
      }
      for (let i = 0; i < COLS * ROWS; i++) {
        const tile = document.createElement('button');
        tile.dataset.cell = String(i);
        tile.tabIndex = i ? -1 : 0;
        tile.onfocus = () => {
          for (const b of grid.children) b.tabIndex = b === tile ? 0 : -1;
        };
        tile.onkeydown = (e) => {
          if (!ctx.active()) return;
          if (e.key === 'Delete' && at(i)) {
            e.preventDefault();
            arrange(at(i), null);
            return;
          }
          const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key];
          if (!d) return;
          e.preventDefault();
          const n = i + d;
          if (valid(n) && (Math.abs(d) > 1 || Math.floor(n / COLS) === Math.floor(i / COLS)))
            grid.children[n].focus();
        };
        tile.onpointerenter = () => {
          if (!drag) {
            hovering = i;
            draw();
          }
        };
        tile.onpointerleave = () => {
          if (!drag) {
            hovering = null;
            draw();
          }
        };
        draggable(
          tile,
          () => at(i),
          () => chooseTile(i),
        );
        grid.append(tile);
      }
      for (const id of records.keys()) {
        const card = document.createElement('button');
        card.dataset.furniture = id;
        card.append(cache.get(id), document.createElement('span'));
        draggable(
          card,
          () => id,
          (event) => {
            select(id);
            if (event.detail || !selected) return;
            if (isOwned(records.get(id))) grid.children[data.placed[id] ?? cells.indexOf(undefined)]?.focus();
            else use.focus();
          },
        );
        list.append(card);
      }
      // Editing always stays on the pixel board. The cutaway only reads its live layout.
      let room = null;
      const view = document.createElement('div');
      view.className = 'bc-observe';
      view.hidden = true;
      get('.bc-stage').prepend(view);
      const toggle = document.createElement('button');
      toggle.className = 'bc-view';
      toggle.type = 'button';
      get('.bc-tools').append(toggle);
      const seen = new Set();
      function award(key) {
        if (seen.has(key)) return;
        seen.add(key);
        window.IslandTrips?.award(key);
      }
      function mode(enabled) {
        el.classList.toggle('bc-looking', enabled);
        view.hidden = !enabled;
        toggle.textContent = enabled ? t('布置', 'Edit') : t('观景', 'View');
        if (!enabled && window.THREE && window.WebGL2RenderingContext)
          toggle.textContent = t('3D 小屋', '3D view');
        toggle.setAttribute('aria-pressed', String(enabled));
        toggle.title = enabled
          ? t('返回像素布置', 'Back to pixel editor')
          : t('立体观察小屋', 'Inspect cottage in 3D');
      }
      function leave() {
        room?.destroy();
        room = null;
        view.replaceChildren();
        mode(false);
        refresh();
        sync();
        toggle.focus({ preventScroll: true });
      }
      function inspect() {
        if (room) {
          leave();
          return;
        }
        selected = '';
        hovering = null;
        drag = null;
        draw();
        mode(true);
        const surface = document.createElement('canvas');
        surface.tabIndex = 0;
        surface.dataset.cursor = 'push';
        const tray = document.createElement('div');
        tray.className = 'bc-lens';
        const say = document.createElement('div');
        say.className = 'bc-hint';
        say.setAttribute('role', 'status');
        view.append(surface, tray, say);
        const lost = () => {
          leave();
          ctx.toast(t('已回到像素小屋。家具布置仍在。', 'Pixel view restored. Your layout is safe.'));
        };
        const hint = () =>
          room.flat
            ? t('原画观察 · 拖动看细节', 'Pixel view · Drag to pan')
            : t('立体观察 · 拖动或用方向键', '3D view · Drag or use arrow keys');
        const action = (key) => {
          if (key === 'light') light.click();
          else if (key === 'fabric') style.click();
          say.textContent = records.get(key)?.name || hint();
        };
        try {
          room = new window.BayRoom(surface, { source: field, data, award, action, lost });
        } catch {
          lost();
          return;
        }
        say.textContent = hint();
        surface.setAttribute(
          'aria-label',
          hint() + ' · ' + t('加减键缩放，0 复位', 'Plus or minus to zoom, 0 to center'),
        );
        for (const [caption, label, fn] of [
          ['−', t('缩小', 'Zoom out'), () => room.zoomBy(-0.2)],
          ['+', t('放大', 'Zoom in'), () => room.zoomBy(0.2)],
          [t('复位', 'Reset'), t('复位', 'Reset'), () => room.reset()],
        ]) {
          const key = document.createElement('button');
          key.type = 'button';
          key.textContent = caption;
          key.title = label;
          key.setAttribute('aria-label', label);
          key.onclick = fn;
          tray.append(key);
        }
        sync();
        surface.focus({ preventScroll: true });
        award('room-1');
        if (data.sky === 'sunset') award('room-2');
      }
      toggle.onclick = inspect;
      this.disposeRoom = () => room?.destroy();
      mode(false);
      refresh();
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const tick = () => {
        if (drag || !ctx.active()) return;
        clock += 0.16;
        draw(false);
      };
      const sync = () => {
        clearInterval(this.timer);
        if (room || this.paused || document.hidden || !el.isConnected) return;
        if (ctx.motion() && !reduced.matches) this.timer = setInterval(tick, 160);
      };
      this.pause = (paused) => {
        this.paused = paused;
        room?.pause(paused);
        if (paused) drag = hovering = null;
        else draw();
        sync();
      };
      this.events = new AbortController();
      reduced.addEventListener('change', sync, { signal: this.events.signal });
      sync();
    }
    destroy() {
      this.disposeRoom();
      this.events.abort();
      clearInterval(this.timer);
      this.root.remove();
    }
  };
})();
