/* Quetzal's chart. Each island is painted from reliefs and pixel stamps.
   The sea is a separate cached layer, so the labels stay native HTML. */
(() => {
  'use strict';

  const sites = {
    harbor: ['风铃港', 'Bellport', [45, 52], [72, 47]],
    grove: ['回声林', 'Echo Grove', [14, 46], [23, 46]],
    ruins: ['潮汐遗迹', 'Tidal Ruins', [85, 65], [74, 80]],
    summit: ['星落峰', 'Starfall Peak', [33, 18], [27, 14]],
    beacon: ['灯塔之心', 'Beacon Core', [72, 20], [73, 14]],
    voyage: ['逐星海', 'Starwake Sea', [62, 78], [27, 79]],
  };
  const names = Object.keys(sites);
  const courierNames = {
    waiting: ['待拾取', 'In the field'],
    carried: ['待投递', 'In transit'],
    done: ['已送达', 'Delivered'],
  };
  const companionNames = {
    chick: ['雏鸟', 'Chick'],
    crab: ['寄居蟹', 'Crab'],
    wisp: ['灯灵', 'Wisp'],
  };
  const paths = [
    ['harbor', 'grove', 0.17],
    ['harbor', 'summit', 0.22],
    ['harbor', 'ruins', -0.16],
    ['harbor', 'voyage', 0.21],
    ['summit', 'beacon', -0.13],
    ['beacon', 'ruins', -0.22],
  ];
  const ink = '#19324e',
    white = '#fffce7',
    navy = '#134765';
  const foliage = ['#09464a', '#086144', '#0b8747', '#34ae3c', '#79d42d', '#c9ee41'];
  const pine = ['#0f3b43', '#136151', '#128769', '#20aa70', '#55ce66', '#8ff977'];
  const rocks = ['#2a4259', '#6c5865', '#ac6a52', '#db9157', '#ffc769', '#ffe89c'];
  const stone = ['#1f3f60', '#394c69', '#686985', '#8798a4', '#c5cdb9', '#fff0c8'];

  function seed(n) {
    return (limit) => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return Math.floor((n / 4294967296) * limit);
    };
  }
  function sheet(width, height) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  }

  // Integer spans keep hard, stepped silhouettes even on high-DPI screens.
  function brush(canvas) {
    const ctx = canvas.getContext('2d');
    const box = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const dot = (x, y, color) => box(x, y, 1, 1, color);
    const stroke = (x, y, X, Y, color, n = 1) => {
      const steps = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
      for (let j = 0; j <= steps; j++) box(x + ((X - x) * j) / steps, y + ((Y - y) * j) / steps, n, n, color);
    };
    const oval = (x, y, rx, ry, color) => {
      for (let i = -ry; i <= ry; i++) {
        const half = Math.round(rx * Math.sqrt(1 - (i / (ry + 0.36)) ** 2));
        box(x - half, y + i, half * 2 + 1, 1, color);
      }
    };
    const stamp = (x, y, s, palette) => {
      s.trim()
        .split(/\s+/)
        .forEach((row, j) => {
          for (let i = 0; i < row.length; i++) if (row[i] !== '.') dot(x + i, y + j, palette[row[i]]);
        });
    };
    return { ctx, box, dot, stroke, oval, stamp };
  }

  function paintIsland(id) {
    const canvas = sheet(112, 80);
    const { box, dot, stroke, oval, stamp } = brush(canvas);
    const rnd = seed(names.indexOf(id) * 5171 + 43);
    const sand = ['#c78149', '#efb05c', '#ffdb72', '#fff3ae'];
    const beach = id === 'voyage';
    const cold = id === 'summit' || id === 'beacon';
    const mineral = cold ? stone : rocks;
    const moss = id === 'beacon' ? pine : foliage;

    // Each stack is built from far to near, exposing broken strata on the cliffs.
    function relief(x, y, w, h, depth, mat, top) {
      const phase = rnd(10);
      for (let j = depth; j >= 0; j--) {
        for (let u = -w; u <= w; u++) {
          const f = u / w;
          const q = h * Math.sqrt(1 - f * f);
          const offset = Math.round(Math.sin(u * 0.42 + phase) * 1.1 + Math.sin(u * 0.16 + phase) * 1.8);
          const Y = y + j + offset,
            H = Math.round(q * (1.04 + 0.12 * Math.sin(u * 0.28 + phase)));
          const X = x + u;
          if (j === 0) {
            box(X, Y - H, 1, 2 * H + 1, top[2]);
            box(X, Y - H, 1, 1, top[3]);
            box(X, Y + H, 1, 1, top[1]);
            for (let v = 0; v < H * 0.6; v++) {
              dot(X, Y - H + rnd(2 * H), top[rnd(3) + 1]);
            }
          } else {
            const strata = Math.cos(u * 0.51 + phase) + Math.sin(u * 0.83) + Math.sin(u * 0.11);
            let tint = 3 + (strata > 1 ? 1 : strata < -0.65 ? -1 : 0) - (f > 0.28 ? 1 : 0);
            if (j === depth) tint = 0;
            else if (j > depth - 3 || j === 1) tint = 1;
            else if (rnd(7) === 0) tint += rnd(3) - 1;
            box(X, Y - H, 1, 2 * H + 1, mat[Math.max(0, tint)]);
          }
        }
      }
    }
    function tree(x, y, r, colors = foliage) {
      box(x - 1, y - r, 3, r + 1, '#6f3b32');
      box(x - 1, y - r, 1, r, '#d58c46');
      const bough = (X, Y, R) => {
        oval(X, Y, R, R, colors[0]);
        oval(X, Y - 1, R - 1, R - 1, colors[2]);
        oval(X - 1, Y - 2, R - 1, R - 2, colors[3]);
        oval(X - 2, Y - 3, R - 2, R - 3, colors[4]);
        for (let i = 0; i < 2 * R; i++) {
          const a = rnd(2 * R - 2) - R + 1;
          const b = rnd(R) - R;
          if (a * a + b * b < R * R) box(X + a, Y + b, rnd(2) + 1, 1, colors[rnd(4) + 2]);
        }
        box(X - 2, Y - R, 3, 1, colors[5]);
      };
      bough(x, y - r - 2, r);
      if (r >= 6) {
        bough(x - r + 1, y - r - 1, r - 2);
        bough(x + r - 1, y - r - 2, r - 2);
        bough(x - 1, y - r * 2 + 1, r - 1);
      }
    }
    function fir(x, y, h) {
      box(x - 1, y - h, 2, h + 1, '#6d3d31');
      for (let i = 0; i < h - 3; i++) {
        const half = Math.floor(i * 0.29) - (i % 5 === 0 ? 1 : 0);
        if (half < 0) continue;
        box(x - half, y - h + i, half * 2 + 1, 1, pine[i % 5 === 0 ? 0 : 1]);
        box(x - half, y - h + i, half + 1, 1, pine[i % 5 === 0 ? 2 : 3]);
        if (rnd(2)) dot(x - half, y - h + i, pine[5]);
      }
    }
    function palm(x, y, dir) {
      stroke(x, y, x + 2 * dir, y - 7, ink, 3);
      stroke(x + 2 * dir, y - 7, x, y - 16, ink, 3);
      for (let j = 0; j <= 15; j++) {
        const X = x + Math.round(Math.sin(j * 0.2) * 2 * dir);
        box(X, y - j, 2, 1, j % 3 === 0 ? '#c87635' : '#ffbd54');
      }
      for (const [end, height] of [
        [-10, 2],
        [10, 2],
        [-8, -3],
        [7, -5],
        [-5, 6],
        [5, 6],
        [0, -7],
      ]) {
        for (let j = 0; j < 10; j++) {
          const X = x + (end * j) / 9,
            Y = y - 16 + (height * j) / 9 - 4 * Math.sin(j * 0.34);
          box(X, Y, 2, 3, foliage[0]);
          box(X, Y, 2, j % 3 === 0 ? 1 : 2, foliage[j < 5 ? 4 : 3]);
          if (j < 6) dot(X, Y - 1, foliage[5]);
        }
      }
    }
    function house(x, y, shade) {
      const roof = shade ? ['#0b5388', '#178eb5', '#36dbec'] : ['#aa3529', '#ff5b22', '#ffad46'];
      box(x - 7, y - 13, 16, 14, ink);
      box(x - 6, y - 12, 14, 12, white);
      box(x + 2, y - 10, 6, 10, '#e1b589');
      box(x - 4, y - 5, 3, 5, '#784137');
      box(x + 4, y - 6, 2, 3, navy);
      box(x - 5, y - 9, 4, 2, navy);
      box(x + 3, y - 18, 3, 6, ink);
      box(x + 4, y - 17, 1, 4, '#e8bf8a');
      for (let j = 0; j <= 8; j++) {
        const half = Math.floor(j * 0.78);
        box(x - 3 - half, y - 17 + j, 10 + 2 * half, 1, ink);
        if (j > 0) {
          box(x - 3 - half, y - 17 + j, 2 * half, 1, white);
          box(x - 4 + half, y - 17 + j, 11, 1, j === 8 ? roof[0] : j % 3 === 1 ? roof[2] : roof[1]);
          dot(x - 3 - half, y - 17 + j, roof[1]);
        }
      }
    }
    function flower(x, y) {
      const color = ['#ff5846', '#ffe862', '#ff84ae', white][rnd(4)];
      box(x, y, 2, 1, color);
      dot(x + 1, y + 1, foliage[1]);
    }
    function pier(x, y) {
      for (let j = 0; j < 10; j++) {
        box(x - 4 + j * 0.6, y + j, 10, 1, ink);
        if (j % 3 !== 0) box(x - 3 + j * 0.6, y + j, 8, 1, j % 3 === 2 ? '#a8542f' : '#f3b559');
      }
      for (const s of [-4, 4])
        for (const j of [0, 4, 9]) {
          box(x + s + j * 0.6, y + j - 2, 2, 4, ink);
          box(x + s + j * 0.6, y + j - 2, 2, 1, '#ffc96a');
        }
    }
    function waterfall(x, y, len) {
      box(x - 4, y + len, 11, 2, '#7bf4f0');
      for (let u = 0; u < 7; u++) {
        const color = ['#e4fffa', '#95f4ff', '#009fdb', '#6ae0f7', '#118ec9', '#78edfb', '#e2fffc'][u];
        box(x - 3 + u, y, 1, len, color);
        box(x - 3 + u, y + rnd(len - 2), 1, 2, white);
        box(x - 3 + u, y + len - 1 - rnd(2), 2, 2, '#e3ffff');
      }
    }
    function crystal(x, y, r, c) {
      for (let j = 0; j < r * 4; j++) {
        const half = Math.round(r * Math.min(1, (j / r) * 0.74, ((4 * r - j) / r) * 0.81));
        box(x - half, y + j, 2 * half + 1, 1, c[0]);
        box(x - half, y + j, half + 1, 1, c[1]);
        dot(x - half, y + j, c[2]);
        if (j < r + 4) dot(x + half, y + j, c[2]);
        if (j < r * 3) dot(x - half * 0.3, y + j, c[2]);
      }
    }

    const W = beach ? 40 : id === 'harbor' ? 48 : 43;
    // Sand, rolling white breakers and little wavelets.
    const green = [moss[1], moss[3], moss[4], moss[5]];
    const foam = ['#14bdbf', '#b2ffea', '#e4fff8', '#f5ffff'];
    relief(56, 58, W + 2, 13, 1, foam, foam);
    relief(56, 57, W, 12, 1, sand, sand);
    for (let n = 0; n < 24; n++) {
      const x = 6 + rnd(100),
        y = 55 + rnd(14);
      if (Math.abs(x - 56) > 35) box(x, y, rnd(5) + 1, 1, n % 2 ? white : '#b7feee');
    }

    if (id === 'harbor') {
      relief(54, 46, 40, 12, 6, rocks, green);
      relief(66, 37, 21, 7, 6, rocks, green);
      for (let j = 0; j < 4; j++) fir(15 + j * 7, 43, 13 + rnd(9));
      tree(86, 43, 6);
      tree(95, 50, 4);
      house(33, 43, true);
      house(21, 52, false);
      house(47, 45, false);
      house(35, 54, false);
      tree(11, 52, 4);
      tree(47, 54, 4);
      for (let j = 0; j < 15; j++) box(58 + Math.sin(0.34 * j) * 3, 47 + j, 5, 1, '#ffe498');
      // The striped beacon and a terracotta lantern roof.
      const x = 67;
      for (let j = 0; j < 27; j++) {
        const half = 5 + Math.floor(j / 10);
        const red = (j >= 7 && j <= 13) || j > 21;
        box(x - half, 12 + j, half * 2 + 1, 1, ink);
        box(x - half + 1, 12 + j, half * 2 - 1, 1, red ? '#ba2746' : '#a2c3ce');
        box(x - half + 1, 12 + j, half * 2 - 5, 1, red ? '#ff4730' : white);
      }
      box(x - 1, 34, 3, 5, navy);
      box(x - 2, 28, 2, 3, navy);
      box(x - 7, 13, 15, 2, ink);
      box(x - 5, 7, 11, 6, ink);
      for (let j = -3; j < 5; j += 3) box(x + j, 8, 2, 5, '#ffd457');
      box(x - 1, 9, 3, 3, '#fffeae');
      for (let j = 0; j < 6; j++) {
        box(x - j - 1, 3 + j, 3 + 2 * j, 1, ink);
        box(x - j, 3 + j, 1 + 2 * j, 1, j === 5 ? '#b73c35' : '#ff482e');
        dot(x - j, 3 + j, '#ffad36');
      }
      box(x, 1, 1, 3, ink);
      box(x + 1, 1, 5, 2, '#ff6441');
      house(78, 50, false);
      tree(70, 54, 4);
      tree(89, 55, 4);
      pier(53, 59);
      pier(67, 60);
    }
    if (id === 'grove') {
      relief(54, 45, 39, 12, 10, rocks, green);
      for (let j = 0; j < 10; j++) fir(17 + j * 8, 40 + rnd(7), 18 + rnd(13));
      for (let j = 0; j < 4; j++) tree(23 + j * 23, 47, 5 + rnd(3));
      // Hollow in the giant tree and the guardian owl.
      for (let j = 0; j < 28; j++) {
        const w = 6 + Math.floor((j / 12) ** 3);
        box(55 - w, 21 + j, w * 2 + 1, 1, '#583338');
        box(56 - w, 21 + j, w * 2 - 4, 1, '#a85532');
        dot(56 - w, 21 + j, '#ffbd50');
      }
      for (const [x, y, r] of [
        [38, 21, 9],
        [69, 22, 10],
        [55, 13, 13],
        [48, 24, 8],
        [62, 26, 6],
      ]) {
        oval(x, y, r + 3, r - 1, foliage[0]);
        tree(x, y + r - 2, r - 1);
      }
      oval(54, 42, 6, 6, ink);
      stamp(
        49,
        36,
        `x.......x
                    xox...xox
                    xoooxooox
                    xhyhshyhx
                    xhkhshkhx
                    xoooyooox
                    .xhyhyhx.
                    .xhhhhhx.
                    ..xyxyx..`,
        { x: '#532c25', o: '#ef8f21', k: ink, y: '#ffec32', h: white, s: '#c46825' },
      );
      box(46, 45, 16, 2, '#d48c4e');
      for (let i = 0; i < 7; i++) box(52 + i, 46 + i * 2, 6, 2, '#ffe2a1');
      for (let i = 0; i < 28; i++) flower(18 + rnd(33) + (i % 2) * 42, 45 + rnd(9));
      tree(22, 55, 5);
      tree(86, 54, 5);
      waterfall(40, 53, 13);
      oval(71, 60, 5, 2, '#e1503b');
      box(70, 62, 2, 3, white);
      dot(69, 59, white);
    }
    if (id === 'ruins') {
      relief(56, 45, 40, 12, 11, rocks, green);
      relief(55, 36, 29, 9, 7, stone, green);
      for (let i = 0; i < 5; i++) tree(26 + rnd(52), 39, 4 + rnd(4));
      const pillar = (x, y, h) => {
        box(x - 4, y - h, 9, h, stone[0]);
        box(x - 3, y - h, 7, h - 1, stone[2]);
        box(x - 3, y - h, 4, h - 1, stone[5]);
        for (let i = 0; i < h; i++) if (!rnd(5)) box(x - 3, y - i, 6, 1, stone[3]);
        box(x - 6, y - 3, 13, 3, stone[1]);
        box(x - 5, y - 3, 10, 1, stone[4]);
        box(x - 5, y - h, 11, 4, stone[1]);
        box(x - 5, y - h, 9, 2, stone[5]);
        box(x - 4, y - h - 1, 8, 1, green[2]);
      };
      pillar(42, 40, 29);
      pillar(67, 40, 29);
      box(34, 9, 41, 7, ink);
      box(35, 10, 39, 4, stone[3]);
      box(35, 10, 36, 2, stone[5]);
      for (let i = 0; i < 24; i++) box(34 + rnd(38), 6 + rnd(4), 4, 2, green[rnd(4)]);
      for (let i = 0; i < 8; i++) box(34 + rnd(10) + (i % 2) * 26, 9, 1, 4 + rnd(9), moss[2]);
      pillar(25, 48, 15);
      pillar(85, 47, 11);
      tree(91, 47, 5);
      palm(19, 56, 1);
      for (let i = 0; i < 12; i++) {
        box(47 - i * 0.56, 39 + i * 2, 16 + i, 1, stone[5]);
        box(47 - i * 0.56, 40 + i * 2, 17 + i, 1, stone[2]);
      }
      waterfall(33, 46, 20);
      waterfall(78, 47, 17);
      crystal(54, 22, 3, ['#0858c5', '#15e8ec', '#e9ffff']);
      for (let i = 0; i < 18; i++) flower(20 + rnd(20) + (i % 2) * 54, 50 + rnd(6));
    }

    if (id === 'summit') {
      relief(55, 48, 38, 9, 9, stone, green);
      function crag(x, y, h) {
        for (let i = 0; i < h; i++) {
          const w = Math.floor(i * 0.63) + 1;
          const edge = x - w + Math.sin(i * 0.78) * 1.2;
          box(edge, y + i, w * 2, 1, ink);
          box(edge + 1, y + i, w * 2 - 1, 1, stone[1]);
          box(edge + 1, y + i, w + Math.floor(w * 0.3), 1, stone[3]);
          box(edge + 1, y + i, Math.ceil(w * 0.42), 1, stone[4]);
          if (i < h * 0.42) {
            box(edge, y + i, w, 1, '#f1fcff');
            box(x, y + i, w, 1, '#81c3ed');
            for (let j = 0; j < w; j += 3) box(edge + j, y + i, 2, rnd(4) + 1, '#f1fcff');
          }
        }
      }
      crag(43, 5, 37);
      crag(27, 20, 25);
      crag(79, 15, 32);
      relief(61, 35, 22, 7, 10, stone, green);
      box(49, 23, 25, 13, ink);
      box(50, 24, 23, 11, '#8982ac');
      box(50, 25, 16, 10, '#ffe5ad');
      for (let j = 0; j < 3; j++) box(53 + j * 7, 27, 3, 5, navy);
      oval(61, 22, 13, 10, ink);
      oval(61, 22, 12, 9, '#4d5dbb');
      oval(59, 20, 10, 7, '#4ca6e3');
      oval(56, 19, 6, 4, '#9ff3ff');
      for (let i = 0; i < 18; i++) {
        const y = 18 - Math.round(i * 0.7);
        const h = 5 + Math.floor(i / 7);
        box(62 + i, y, 1, h, ink);
        if (i > 0 && i < 17) box(62 + i, y + 1, 1, h - 3, i % 6 < 2 ? '#ffb33a' : '#a57953');
        if (i > 0 && i < 17) dot(62 + i, y + 1, '#fff5b8');
      }
      stroke(78, 6, 81, 11, ink, 3);
      stroke(79, 6, 82, 11, '#b0ffff');
      box(47, 23, 29, 3, ink);
      box(48, 23, 26, 1, '#ffbb45');
      box(51, 26, 15, 9, '#ffdfb0');
      for (let i = 0; i <= 2; i++) box(52 + i * 6, 27, 3, 5, '#ffb318');
      for (let i = 0; i < 9; i++) {
        box(53 - i, 36 + i * 2, 9 + i, 1, stone[4]);
        box(53 - i, 37 + i * 2, 9 + i, 1, stone[1]);
      }
      for (const [x, y] of [
        [18, 51],
        [24, 50],
        [34, 48],
        [41, 51],
        [84, 49],
        [90, 54],
        [77, 50],
        [29, 57],
        [71, 56],
      ])
        fir(x, y, 14 + rnd(16));
      for (let i = 0; i < 23; i++) flower(27 + rnd(48), 52 + rnd(4));
      waterfall(64, 54, 12);
    }
    if (id === 'beacon') {
      const gems = ['#233290', '#5e54b0', '#9584ed', '#f8bcff'];
      const shade = ['#371553', '#6d4193', '#af62eb', '#db88fd', '#ffaafb', '#ffd7eb'];
      relief(55, 45, 38, 12, 10, stone, gems);
      for (let i = 0; i < 5; i++) fir(23 + rnd(64), 48, 16 + rnd(17));
      for (const x of [22, 80, 91, 34]) tree(x, 51 + rnd(4), 6, shade);
      relief(56, 37, 22, 7, 11, stone, gems);
      for (let i = 0; i < 4; i++) {
        oval(56, 40 - i * 2, 16 - i, 4, stone[0]);
        oval(56, 39 - i * 2, 16 - i, 4, stone[3]);
      }
      oval(56, 33, 12, 3, '#04f6fb');
      for (const x of [39, 73]) {
        box(x - 2, 20, 6, 18, ink);
        box(x - 1, 21, 4, 16, '#bac1d6');
        box(x + 1, 22, 2, 15, '#72579a');
        box(x - 2, 24, 6, 2, '#ffb73d');
        crystal(x, 13, 2, ['#9c275a', '#ff774e', '#fff669']);
      }
      for (let i = 0; i < 7; i++) {
        box(51 - i, 42 + 2 * i, 11 + 2 * i, 1, gems[3]);
        box(51 - i, 43 + 2 * i, 11 + 2 * i, 1, gems[0]);
      }
      crystal(56, 1, 7, ['#1554c7', '#1de8e7', '#f5ffff']);
      crystal(32, 42, 3, ['#67249d', '#dc70eb', '#ffe3ff']);
      crystal(80, 45, 3, ['#67249d', '#dc70eb', '#ffe3ff']);
      waterfall(56, 55, 12);
      for (let i = 0; i < 14; i++) flower(23 + rnd(17) + 44 * (i % 2), 51 + rnd(5));
    }
    if (id === 'voyage') {
      relief(36, 48, 24, 10, 8, rocks, green);
      tree(37, 48, 6);
      tree(21, 49, 4);
      palm(27, 54, -1);
      palm(45, 49, 1);
      palm(87, 58, 1);
      for (let i = 0; i < 17; i++) flower(21 + rnd(30), 50 + rnd(5));
      oval(67, 61, 27, 8, '#32decd');
      oval(65, 62, 24, 7, '#0d99bf');
      for (let j = 0; j < 22; j++) box(47 + rnd(39), 58 + rnd(9), 4, 1, rnd(2) ? '#3af3e9' : '#c7ffff');
      // A two-masted cutter, white canvas and a bright tapering pennant.
      box(64, 10, 2, 45, ink);
      box(65, 10, 1, 39, '#7d3d30');
      box(64, 9, 14, 4, '#d52a3b');
      box(65, 9, 10, 2, '#ff6a30');
      box(76, 12, 6, 2, '#f33a31');
      for (let i = 0; i < 27; i++) {
        const w = 1 + Math.round(Math.sin(i * 0.045) * 16);
        box(63 - w, 16 + i, w, 1, ink);
        box(64 - w, 16 + i, w - 1, 1, i === 17 || i === 18 ? '#ffa63b' : white);
        box(66, 18 + i, w, 1, ink);
        box(67, 18 + i, w - 2, 1, i < 11 ? white : i <= 14 ? '#fb4e3e' : '#f6dca0');
        if (i > 6) dot(66 + w - 2, 18 + i, '#d5eff6');
      }
      stroke(44, 47, 83, 45, ink, 2);
      for (let i = 0; i < 10; i++) {
        box(43 + i, 49 + i, 42 - 2 * i, 1, ink);
        box(44 + i, 49 + i, 40 - i * 2, 1, i < 2 ? '#ffd271' : i < 5 ? '#c5452b' : '#763435');
      }
      box(51, 59, 24, 1, navy);
      box(55, 60, 15, 1, white);
      pier(37, 55);
    }
    return canvas;
  }

  function ocean(w, h, centers, scale) {
    const canvas = sheet(w, h);
    const { ctx, box, oval } = brush(canvas);
    const random = seed(7213);
    const colors = [
      '#075dae',
      '#086cbf',
      '#057ace',
      '#008eda',
      '#00a0dd',
      '#02b5d5',
      '#12c8d2',
      '#33dfd1',
      '#6ef1d0',
      '#c2ffe1',
    ];
    const points = Object.values(centers);
    const base = ctx.createImageData(w, h);
    const rgba = colors.map((hex) => {
      const rgb = parseInt(hex.slice(1), 16);
      return new Uint8ClampedArray([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255]);
    });
    // Quantized bathymetry gives the shoals around each low island.
    for (let y = 0; y < h; y++) {
      const dy = 2 * Math.sin(y * 0.22) + 1.4 * Math.cos(y * 1.49);
      const band = 3 + Math.sin(y * 0.05) * 0.6;
      for (let x = 0; x < w; x++) {
        const wave = dy * 0.8 + Math.sin(x * 0.12 + y * 0.05) * 1.6 + Math.cos(x * 0.055 - y * 0.05) * 2.3;
        let sq = 1e6;
        for (const [a, b] of points) {
          const dx = x - a,
            dist = (y - b - 18 * scale) * 2.7;
          sq = Math.min(sq, dx * dx + dist * dist);
        }
        const shallow = (82 - Math.sqrt(sq) / scale + wave * 2.3) / 6;
        const deep = band + Math.sin(0.045 * x + y * 0.03) * 0.85 + wave * 0.14 + random(10) / 26;
        const shade = Math.min(9, Math.max(0, Math.floor(Math.max(deep, shallow))));
        base.data.set(rgba[shade], 4 * (y * w + x));
      }
    }
    ctx.putImageData(base, 0, 0);
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < (w * h) / 125; i++) {
      const x = random(w),
        y = random(h);
      box(x, y, random(6) + 1, 1, random(2) ? '#18e7fb' : '#19559b');
    }
    ctx.globalAlpha = 0.81;
    for (let i = 0; i < (w * h) / 1250; i++) {
      const x = random(w),
        y = random(h);
      box(x, y, 3 + random(5), 1, '#8df6ff');
      box(x - 2, y + 1, 2, 1, '#8df6ff');
      if (!random(3)) box(x + 6, y + 2, 4, 1, '#a1fcf1');
    }
    ctx.globalAlpha = 1;
    for (const [x, y] of points) {
      oval(x + 1, y + 23 * scale, Math.round(39 * scale), Math.round(11 * scale), '#00afbf');
    }
    return canvas;
  }
  function routes(centers, narrow) {
    const links = [];
    for (const [from, to, bend] of paths) {
      const [x, y] = centers[from],
        [a, b] = centers[to],
        dx = a - x,
        dy = b - y;
      const n = Math.ceil(Math.hypot(dx, dy) / 6);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          turn = 4 * t * (1 - t) * bend * (narrow ? 0.5 : 1);
        pts.push([x + t * dx - turn * dy, y + 8 + t * dy + turn * dx]);
      }
      links.push({ from, to, pts });
    }
    return links;
  }

  // A coarse eight-way navigation mesh keeps the little boat off the land.
  // On small charts the last reachable square is the nearest safe berth.
  function pilot(centers, w, h) {
    const islands = Object.values(centers);
    const step = 5,
      cols = Math.floor((w - 14) / step) + 1;
    const cells = Array.from({ length: cols * (Math.floor((h - 15) / step) + 1) }, (_, i) => {
      const x = 7 + (i % cols) * step,
        y = 13 + Math.floor(i / cols) * step;
      const shore = islands.some(([a, b]) => {
        const u = Math.abs(x - a),
          v = y - b;
        return (u * u) / 2800 + (v - 9) ** 2 / 950 < 1 || (u < 25 && v > -33 && v < 49);
      });
      return { x, y, shore };
    });
    return (ship, tx, ty) => {
      let start = 0,
        shortest = Infinity;
      cells.forEach(({ x, y, shore }, i) => {
        const d = (x - ship.x) ** 2 + (y - ship.y) ** 2;
        if (!shore && d < shortest) {
          shortest = d;
          start = i;
        }
      });
      const via = new Int32Array(cells.length).fill(-1),
        queue = [start];
      via[start] = start;
      let nearest = start;
      shortest = Infinity;
      for (let k = 0; k < queue.length; k++) {
        const i = queue[k],
          { x, y } = cells[i];
        const d = (tx - x) ** 2 + (ty - y) ** 2;
        if (d < shortest) {
          shortest = d;
          nearest = i;
        }
        if (shortest <= 13) break;
        for (const offset of [1, -1, cols, -cols, 1 + cols, 1 - cols, -1 + cols, -1 - cols]) {
          const n = i + offset;
          if (via[n] !== -1 || cells[n].shore || Math.abs(x - cells[n].x) > step) continue;
          via[n] = i;
          queue.push(n);
        }
      }
      const corners = [];
      let prev;
      for (let i = nearest; i !== start; i = via[i]) {
        const turn = i - via[i];
        if (turn !== prev) corners.push(cells[i]);
        prev = turn;
      }
      if (!corners.length) corners.push(cells[start]);
      return corners;
    };
  }

  function drawShip(x, y, facing, brush) {
    const { ctx, stamp } = brush;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);
    stamp(
      -7,
      -13,
      `
      .....krrr.....
      .....kr.......
      ....wh.w......
      ....wh.ww.....
      ...wwh.ww.....
      ...wwh.www....
      ..wwwh.wwwh...
      .wwwwh.rrrrh..
      .....k........
      .kkkkkkkkkkkk.
      ..koyooooook..
      ...krrrrrrk...
      ....kkkkkk....
      .cc........cc.
      ...cwwccwc....`,
      { k: ink, r: '#ff3d37', w: white, h: '#ffd96e', y: '#ffd15a', o: '#ec903f', c: '#68ebf5' },
    );
    ctx.restore();
  }

  function drawWhale(art, x, y, t, awake) {
    const { stamp, box, dot } = art;
    const Y = y + Math.round(Math.sin(t * 2));
    stamp(
      x - 17,
      Y - 11,
      `
      ..........kkkkkkkkk................
      ........kkwaaaaaauukk..............
      ......kkwwaaaaaaauuuukk....kk....kk
      .....kwaaaauuuuuuuuuuuk...kuukkkuuk
      ....kwaaauuuuuuuuuuuuukk..kkuuuukk.
      ...kwaauuuuuuuuuuuuuuubbk...kbubk..
      ...kaauukkuuuuuuuuuuuubbk...kbubk..
      ...kauuuwkuuuuuubbbuuuubbkkkbuubk..
      ...kuuouuuuuuubbbbbbbuuuuuuuuubk...
      ...kuwwwwwwwwwwbbbbbbubuuuuubbk....
      ...kwwddwwdwwdwwwwwbbbbbbbbkkk.....
      .e..kkwwwwwwwwwwwwwwkkkkkkk..ee....
      eeeeewkkkkkkkkkkkkkkkeeeeewweeee...
      ....eeeewwwweeeewwwwweeee..........
    `,
      {
        k: '#143963',
        a: '#83ebff',
        u: '#4296e1',
        b: '#2666a7',
        w: white,
        o: '#ff988c',
        d: '#a7d9ee',
        e: '#40dfdf',
      },
    );
    // A little fountain rises when the whale is called.
    const f = awake ? 1 : Math.max(0, Math.sin(t * 1.2));
    if (f > 0.03) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const py = Y - 11 - f * (i * 4 - i * i * 0.41);
          box(x - 5 + side * i * 0.93, py, i < 4 ? 2 : 1, 2, i % 2 ? white : '#79ffff');
        }
        for (let i = 0; i < 3; i++) {
          const d = (i + t * 1.7) % 3;
          dot(x - 5 + side * (8 + d), Y - 11 + f * (-7 + d * d), white);
        }
      }
    }
  }

  function drawCompass(art, x, y, angle) {
    const { oval, stroke, box } = art;
    oval(x, y, 14, 14, navy);
    oval(x, y, 13, 13, '#e6ab50');
    oval(x, y, 12, 12, '#ffeda8');
    oval(x, y, 11, 11, '#227198');
    oval(x, y, 10, 10, '#145078');
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4,
        dx = Math.sin(a),
        dy = Math.cos(a);
      const extent = n % 2 ? 9 : 16;
      stroke(x + dx * 8, y + dy * 8, x + dx * extent, y + dy * extent, n % 2 ? '#6ba9bf' : '#ffeca2');
    }
    for (let i = -3; i <= 3; i++) {
      const X = x - Math.sin(angle) * i,
        Y = y + Math.cos(angle) * i;
      for (const dir of [-1, 1]) {
        const d = dir * (10 - 3 * Math.abs(i));
        stroke(X, Y, X + Math.cos(angle) * d, Y + Math.sin(angle) * d, dir < 0 ? white : '#ff5945');
      }
    }
    box(x - 1, y - 1, 3, 3, ink);
    box(x, y, 1, 1, '#ffea71');
  }

  // The three postmarks have distinct silhouettes as well as different colors.
  function drawMail(canvas, status) {
    const { ctx, stamp } = brush(canvas);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const palette = {
      k: '#14243e',
      c: '#fff7e1',
      o: '#e4ac5f',
      p: '#ff6b45',
      r: '#cc2b2b',
      w: '#ffffff',
      g: '#068264',
      f: '#19b67e',
      b: '#2a65b7',
      a: '#8aedff',
    };
    if (status === 'waiting') {
      stamp(
        0,
        0,
        `
        ............kkk.
        ...........kpppk
        .kkkkkkkkkkkpwpk
        koocccccccckpwpk
        kccoocccoockpppk
        kccccoooccckpwpk
        kccccprrccckpppk
        kcccorrrrocckkk.
        kccoocrrcooccck.
        kooccccccccoock.
        koooooooooooook.
        .kkkkkkkkkkkkk..`,
        palette,
      );
    } else if (status === 'carried') {
      stamp(
        0,
        1,
        `
        .....kkkkkkkkkk.
        ....kbaaaaaaaabk
        kkk.kabbwwwwbbak
        ....kaaabbbbaaak
        .kk.kwwwwbbwwwwk
        ....kaabbwwbbaak
        kkk.kabbwwwwbbak
        ....kbbbbbbbbbbk
        .....kkkkkkkkkk.`,
        palette,
      );
    } else if (status === 'done') {
      stamp(
        0,
        1,
        `
        .kkkkkkkkkk.....
        kggwwwwwwggk....
        kwggwwwwggwk.kk.
        kwwwggggwwwkkfgk
        kwwwwggwwkkkfgk.
        kwwggwwgkgffgk..
        kwggwwwwkkggk...
        kggggggggkkk....
        .kkkkkkkkkk.....`,
        palette,
      );
    }
  }

  function drawCompanion(canvas, kind) {
    const { ctx, stamp } = brush(canvas);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (window.FieldArt?.draw) {
      window.FieldArt.draw(ctx, kind, 8, 8, { shadow: false });
      return;
    }
    // A miniature face keeps the chart usable on its own.
    const color = { chick: '#ffdc53', crab: '#ff6952', wisp: '#60eeda' }[kind];
    stamp(
      2,
      2,
      `
      ...kkkkkk...
      ..kwwcccck..
      .kwccccccck.
      kcccccccccck
      kcckkcckkcck
      kcckwcckwcck
      kccccyycccck
      .kcccyyccck.
      ..kccwwcck..
      ...kkkkkk...`,
      { k: ink, c: color, w: white, y: '#f28028' },
    );
  }

  const islands = {};
  // Cache only the most recent chart. Its pixels and navigation mesh contain
  // no campaign state and can be shared when returning from another panel.
  let chartCache;
  class IslandAtlas {
    static nameOf(id, lang) {
      if (!Object.hasOwn(sites, id)) return '';
      const index = lang === 'en' ? 1 : 0;
      return window.IslandLabels?.[id]?.[index] || sites[id][index];
    }

    constructor(container, { select = () => {}, motion = () => true } = {}) {
      this.select = select;
      this.motion = motion;
      this.state = {};
      this.visible = true;
      this.paused = false;
      this.listeners = new AbortController();
      this.naturalMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.root = document.createElement('div');
      this.root.className = 'qt-atlas';
      this.root.setAttribute('role', 'group');
      this.sea = sheet(480, 224);
      this.sea.className = 'at-sea';
      this.sea.dataset.cursor = 'travel';
      this.sea.setAttribute('aria-hidden', 'true');
      this.root.append(this.sea);
      this.buttons = {};
      this.ship = { x: 0, y: 0, facing: 1 };
      this.clock = 0;
      this.ripples = [];
      for (const id of names) {
        const button = document.createElement('button');
        this.buttons[id] = button;
        button.type = 'button';
        button.className = 'at-island';
        button.dataset.island = id;
        button.dataset.cursor = 'travel';
        const landmark = sheet(112, 80);
        landmark.className = 'at-landmark';
        landmark.setAttribute('aria-hidden', 'true');
        islands[id] ??= paintIsland(id);
        landmark.getContext('2d').drawImage(islands[id], 0, 0);
        const label = document.createElement('span');
        label.className = 'at-label';
        const marker = document.createElement('span');
        marker.className = 'at-marker';
        marker.setAttribute('aria-hidden', 'true');
        const mail = sheet(16, 12);
        mail.className = 'at-mail';
        mail.setAttribute('aria-hidden', 'true');
        const friend = sheet(16, 16);
        friend.className = 'at-companion';
        friend.setAttribute('aria-hidden', 'true');
        button.append(landmark, label, marker, mail, friend);
        button.addEventListener('click', () => {
          if (this.paused || this.disposed) return;
          this.state.selected = id;
          for (const [key, target] of Object.entries(this.buttons)) {
            target.setAttribute('aria-pressed', String(id === key));
          }
          this.sailTo(id);
          this.select(id);
        });
        button.addEventListener('pointerenter', () => this.highlight(id));
        button.addEventListener('pointerleave', () => this.highlight(null));
        button.addEventListener('focus', () => {
          this.focused = id;
          this.highlight(null);
          if (button.matches(':focus-visible')) {
            button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        });
        button.addEventListener('blur', () => {
          this.focused = null;
          this.paint();
        });
        this.root.append(button);
      }
      this.root.addEventListener('keydown', (event) => {
        const id = event.target.dataset.island;
        if (
          !id ||
          !this.centers ||
          this.paused ||
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.isComposing
        )
          return;
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          return;
        }
        const direct = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
          event.key
        ];
        if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          event.stopPropagation();
          this.buttons[event.key === 'Home' ? names[0] : names.at(-1)].focus();
          return;
        }
        if (!direct) return;
        const [x, y] = this.centers[id];
        let nearest = Infinity,
          chosen;
        for (const [name, [X, Y]] of Object.entries(this.centers)) {
          const dx = X - x,
            dy = Y - y;
          const side = Math.abs(dx * direct[1] + dy * direct[0]);
          if (dx * direct[0] + dy * direct[1] < Math.max(10, side * 0.58)) continue;
          const score = Math.hypot(dx, dy) + 2 * side;
          if (score < nearest) {
            nearest = score;
            chosen = name;
          }
        }
        event.stopPropagation();
        event.preventDefault();
        if (chosen) this.buttons[chosen].focus();
      });
      this.sea.addEventListener('click', (event) => {
        const rect = this.sea.getBoundingClientRect();
        if (this.paused || !rect.width || !rect.height || !this.navigate) return;
        const x = ((event.clientX - rect.left) * this.sea.width) / rect.width;
        const y = ((event.clientY - rect.top) * this.sea.height) / rect.height;
        this.course(x, y);
      });
      this.compass = this.addShortcut('compass', () => this.buttons[this.position()].click());
      this.whale = this.addShortcut('whale', () => this.buttons.voyage.click());
      for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
        this.whale.addEventListener(event, () => this.paint());
      }
      this.compass.addEventListener('pointermove', (event) => {
        const p = this.compass.getBoundingClientRect();
        this.angle = Math.atan2(event.clientY - p.top - p.height / 2, event.clientX - p.left - p.width / 2);
        this.requestPaint();
      });
      this.compass.addEventListener('pointerleave', () => {
        this.angle = null;
        this.paint();
      });
      container.append(this.root);
      this.observer = new ResizeObserver(() => this.reflow());
      this.observer.observe(this.root);
      this.update({ lang: 'zh', current: 'harbor' });
      const refresh = () => this.syncAnimation();
      const { signal } = this.listeners;
      document.addEventListener('visibilitychange', refresh, { signal });
      this.naturalMotion.addEventListener('change', refresh, { signal });
      this.viewport = new IntersectionObserver(([entry]) => {
        if (this.visible === entry.isIntersecting) return;
        this.visible = entry.isIntersecting;
        refresh();
      });
      this.viewport.observe(this.root);
      refresh();
    }
    canAnimate() {
      return !this.naturalMotion.matches && this.motion();
    }
    pause(flag) {
      this.paused = flag;
      if (flag) {
        this.angle = null;
        this.hover = null;
      }
      this.syncAnimation();
    }
    highlight(id) {
      this.hover = id;
      this.paint();
    }
    syncAnimation() {
      cancelAnimationFrame(this.timer);
      this.timer = null;
      this.suspended = this.disposed || this.paused || !this.visible || document.hidden;
      this.running = !this.suspended && this.canAnimate();
      // Pause existing marker and mail animations in place. Removing their
      // classes here would restart them on return from every nested panel.
      if (this.suspended) {
        if (!this.disposed && !this.held) {
          this.held = this.root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running');
          for (const animation of this.held) animation.pause();
        }
        return;
      }
      this.root.classList.toggle('at-still', !this.running);
      if (this.running && this.held) {
        for (const animation of this.held) if (animation.playState === 'paused') animation.play();
      }
      this.held = null;
      this.previous = null;
      if (!this.running) {
        this.ripples.length = 0;
        this.advance(Infinity);
      }
      this.reflow();
      this.paint();
      if (this.running) this.requestPaint();
    }
    // Use one scheduled repaint for all pointer events. No frame requests
    // are left behind while a nested dialog or another tab covers the chart.
    requestPaint() {
      if (this.disposed || this.suspended || this.timer != null) return;
      this.timer = requestAnimationFrame((now) => {
        this.timer = null;
        if (!this.running) return this.paint();
        if (!this.canAnimate() || document.hidden) return this.syncAnimation();
        // Keep the chart on the display clock, including when the pointer
        // rests. Reset the clock on resume so a hidden tab never jumps ahead.
        const dt = Math.min(0.12, (now - (this.previous ?? now)) / 1000);
        this.previous = now;
        this.clock += dt;
        this.advance(dt * 130);
        this.paint();
        this.requestPaint();
      });
    }
    position() {
      return names.includes(this.state.current) ? this.state.current : 'harbor';
    }
    addShortcut(type, activate) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'at-shortcut at-' + type;
      button.dataset.cursor = 'inspect';
      button.addEventListener('click', activate);
      this.root.append(button);
      return button;
    }
    reflow() {
      if (this.suspended || this.disposed) return;
      const width = this.root.clientWidth;
      if (!width) return;
      const narrow = width < 600;
      const height = Math.round(narrow ? Math.max(346, width * 0.93) : Math.max(336, width * 0.465));
      this.root.style.height = height + 'px';
      const unit = narrow
        ? Math.min(width * 0.0036, height * 0.00324)
        : Math.min(width * 0.00208, height * 0.00439);
      const W = Math.round(width / unit),
        H = Math.round(height / unit);
      this.root.classList.toggle('at-tiny', width < 322);
      this.root.style.setProperty('--at-size', unit * 112 + 'px');
      if (this.centers && W === this.sea.width && H === this.sea.height && this.narrow === narrow) return;
      const hidingShortcut = narrow && [this.compass, this.whale].includes(document.activeElement);
      this.narrow = narrow;
      this.root.classList.toggle('at-compact', narrow);
      this.sea.width = W;
      this.sea.height = H;
      this.brush = brush(this.sea);
      this.centers = {};
      for (const id of names) {
        const [x, y] = sites[id][narrow ? 3 : 2];
        this.centers[id] = [Math.round((x * W) / 100), Math.round((y * H) / 100)];
        const item = this.buttons[id];
        item.style.left = x + '%';
        item.style.top = y + '%';
      }
      if (!chartCache || chartCache.W !== W || chartCache.H !== H || chartCache.narrow !== narrow) {
        chartCache = {
          W,
          H,
          narrow,
          water: ocean(W, H, this.centers, 1),
          courses: routes(this.centers, narrow),
          navigate: pilot(this.centers, W, H),
        };
      }
      this.water = chartCache.water;
      this.courses = chartCache.courses;
      this.routeLayer = sheet(W, H);
      this.routeKey = null;
      this.navigate = chartCache.navigate;
      this.waypoints = [];
      this.ripples.length = 0;
      const random = seed(934);
      this.glints = Array.from({ length: Math.ceil((W * H) / 1720) }, () => [
        random(W),
        random(H),
        random(70),
      ]);
      this.berth(this.destination || this.position());
      if (hidingShortcut) this.buttons[this.state.selected || this.position()]?.focus();
      this.paint();
    }
    update(state = {}) {
      const before = this.position();
      Object.assign(this.state, state);
      if (this.centers && before !== this.position()) {
        this.destination = null;
        this.berth(this.position());
      }
      const { lang, current, visited = {}, done = {}, challenges = {}, courier, companion } = this.state;
      const en = lang === 'en';
      this.root.setAttribute('aria-label', en ? 'Island chart' : '群岛航海图');
      this.root.lang = en ? 'en' : 'zh-CN';
      this.compass.title = en ? 'Locate current island' : '定位当前岛屿';
      const voyage = IslandAtlas.nameOf('voyage', lang);
      this.whale.title = en ? 'Follow the whale to ' + voyage : '跟随鲸鱼前往' + voyage;
      for (const button of [this.compass, this.whale]) {
        button.setAttribute('aria-label', button.title);
      }
      const locked = !(done.grove && done.ruins && done.summit) && !done.beacon;
      for (const id of names) {
        const el = this.buttons[id],
          label = IslandAtlas.nameOf(id, lang);
        const here = current === id,
          closed = id === 'beacon' && locked;
        const selected = id === (this.state.selected || current);
        el.classList.toggle('at-here', here);
        el.classList.toggle('at-locked', closed);
        el.classList.toggle('at-done', !!done[id]);
        el.classList.toggle('at-solved', !!challenges[id]);
        el.setAttribute('aria-pressed', String(selected));
        const plaque = el.querySelector('.at-label');
        if (plaque.textContent !== label) plaque.textContent = label;
        const details = [label];
        if (here) details.push(en ? 'You are here' : '当前位置');
        else if (closed) details.push(en ? 'Sealed' : '尚未解锁');
        else if (visited[id]) details.push(en ? 'Visited' : '已到访');
        if (done[id]) details.push(en ? 'Quest cleared' : '探索完成');
        if (challenges[id]) details.push(en ? 'Challenge cleared' : '挑战完成');
        const status = courier?.[id];
        const showMail = Object.hasOwn(courierNames, status);
        const mail = el.querySelector('.at-mail');
        mail.hidden = !showMail;
        if (!showMail) delete mail.dataset.status;
        if (showMail) {
          if (mail.dataset.status !== status) drawMail(mail, status);
          mail.dataset.status = status;
          details.push((en ? 'Mail: ' : '信件') + courierNames[status][en ? 1 : 0]);
        }
        const friend = el.querySelector('.at-companion');
        friend.hidden = !here || !Object.hasOwn(companionNames, companion);
        if (!friend.hidden) {
          if (friend.dataset.kind !== companion) drawCompanion(friend, companion);
          friend.dataset.kind = companion;
          details.push((en ? 'Companion: ' : '同行伙伴 · ') + companionNames[companion][en ? 1 : 0]);
        }
        const description = details.join(' · ');
        el.setAttribute('aria-label', description);
        el.title = description;
      }
      this.paint();
    }
    berth(id) {
      const [x, y] = this.centers[id];
      this.waypoints = [];
      Object.assign(this.ship, { x: x + (x > this.sea.width * 0.4 ? -52 : 52), y: y + 29 });
    }
    sailTo(id) {
      if (!this.centers) return;
      const [x, y] = this.centers[id];
      this.course(x + (x > this.sea.width * 0.5 ? -51 : 51), y + 28, id);
    }
    course(x, y, destination = null) {
      this.destination = destination;
      this.waypoints = this.navigate(this.ship, x, y);
      if (!this.canAnimate()) {
        this.advance(Infinity);
      } else {
        this.ripples.push({ x, y, start: this.clock });
        if (this.ripples.length > 5) this.ripples.shift();
        this.requestPaint();
      }
      this.paint();
    }
    advance(distance) {
      const { ship, waypoints } = this;
      while (distance > 0 && waypoints?.length) {
        const { x, y } = waypoints[waypoints.length - 1];
        const dx = x - ship.x,
          dy = y - ship.y,
          d = Math.hypot(dx, dy);
        if (dx) ship.facing = Math.sign(dx);
        if (d > distance) {
          ship.x += (distance * dx) / d;
          ship.y += (distance * dy) / d;
          break;
        }
        ship.x = x;
        ship.y = y;
        distance -= d;
        waypoints.pop();
      }
    }
    paint() {
      if (this.disposed || this.suspended || !this.water) return;
      const { ctx, dot, box, oval } = this.brush;
      const { ship, state, sea, clock: t } = this;
      const pick = this.hover || this.focused || state.selected || state.current;
      // The ocean and dotted paths change only when highlighting a new route.
      if (pick !== this.routeKey) {
        this.routeKey = pick;
        const layer = brush(this.routeLayer);
        layer.ctx.drawImage(this.water, 0, 0);
        this.activePaths = [];
        for (const { from, to, pts } of this.courses) {
          const active = (from === pick || to === pick) && pick !== 'harbor';
          if (active) this.activePaths.push(from === pick ? pts.slice().reverse() : pts);
          for (const [x, y] of pts) {
            layer.box(x - 1, y - 1, 3, 3, active ? '#653738' : '#067499');
            layer.box(x - 1, y - 1, 2, 2, active ? '#ffe54a' : white);
          }
        }
      }
      ctx.drawImage(this.routeLayer, 0, 0);
      if (this.running)
        for (const pts of this.activePaths) {
          const [x, y] = pts[Math.floor(t * 7) % pts.length];
          box(x - 2, y, 5, 1, white);
          box(x, y - 2, 1, 5, white);
        }
      for (const [x, y, phase] of this.glints) {
        const r = Math.sin(t * 2.1 + phase);
        if (r > 0.65) {
          box(x - 1, y, 3, 1, '#b9fffc');
          if (r > 0.91) {
            box(x, y - 1, 1, 3, white);
            box(x - 2, y, 5, 1, white);
          }
        }
      }
      if (!this.narrow) {
        const [a, b] = this.centers[this.position()];
        const x = sea.width * 0.922,
          y = sea.height * 0.162;
        drawCompass(this.brush, x, y, this.angle ?? Math.atan2(b - y, a - x));
        drawWhale(
          this.brush,
          sea.width * 0.19,
          sea.height * 0.825,
          t,
          this.whale.matches(':hover,:focus-visible'),
        );
      }
      // Small seabirds periodically change direction over the water.
      for (let i = 0; i < 5; i++) {
        const x = ((sea.width * 0.12 + i * 13 + t * 4) % (sea.width + 20)) - 10;
        const y = sea.height * (0.14 + (i % 2) * 0.065) + Math.sin(i + t) * 3;
        const flap = Math.sin(t * 3 + i * 1.5) > 0 ? -1 : 1;
        for (const dir of [-1, 1]) {
          box(x + dir * 2 - 1, y, 3, 1, white);
          box(x + dir * 4 - 1, y + flap, 2, 1, white);
        }
        dot(x, y + 1, white);
      }
      this.ripples = this.ripples.filter((r) => t - r.start < 0.7);
      for (const r of this.ripples) {
        const age = (t - r.start) / 0.7;
        ctx.globalAlpha = 1 - age;
        for (let i = 0; i < 28; i++) {
          dot(r.x + Math.cos(i * 0.23) * age * 16, r.y + Math.sin(i * 0.23) * age * 8, white);
        }
        ctx.globalAlpha = 1;
      }
      if (this.waypoints.length) {
        for (let i = 0; i < 10; i++) {
          dot(ship.x - ship.facing * (i + 6), ship.y + Math.sin(2 * i + t * 12) * 1.7, white);
        }
      }
      oval(ship.x, ship.y, 6, 1, '#0877a5');
      drawShip(ship.x, ship.y + Math.round(Math.sin(t * 2.8)), ship.facing, this.brush);
    }
    destroy() {
      this.disposed = true;
      this.held = null;
      this.syncAnimation();
      this.listeners.abort();
      this.observer.disconnect();
      this.viewport.disconnect();
      this.root.remove();
    }
  }
  window.IslandAtlas = IslandAtlas;
})();
