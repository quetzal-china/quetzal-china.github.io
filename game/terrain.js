/* 32 × 18 tiles, painted once per island. Only the tide and motes tick. */
(() => {
  'use strict';

  const W = 512,
    H = 288,
    cache = new WeakMap();
  const rows = (text) => text.trim().split(/\s+/);
  const canopy = rows(`
    .......333333.......
    .....3355566533.....
    ....355666655552....
    ..3355665554565433..
    .355455344555444443.
    .456655644443354543.
    34555445553566544332
    35444335655455433232
    34334345554444323342
    .2344534433455554332
    23555433324455443322
    24443323233444332332
    12332334332233232221
    .122232333222222211.
    ..111222222211211...
    ....11101111011.....
    ......1078770.......
    ......10877701......
    .....1078787770.....
    ....007700000770....`);
  const fir = rows(`
    .........1........
    ........161.......
    ........451.......
    .......14542......
    ......1454532.....
    .....134344332....
    ......1214432.....
    .....134554432....
    ....14554434532...
    ...1344333334432..
    ....12223232221...
    ....13434543321...
    ...1345434343321..
    ..145434232434321.
    .13432333223332331
    123322212221222222
    .1111121121212111.
    .......07870......
    .......07870......
    ......0778870.....`);
  const shrub = rows(`
    ......3333......
    ..333356553.....
    .3455435453333..
    355665434455543.
    3545543455455442
    2334334555544332
    2343455443343432
    .23443323454532.
    .12232222343321.
    ..112212222211..
    ....11111111....`);
  const boulder = rows(`
    .....222222.....
    ...2256666522...
    ..156655554532..
    .1565555544432..
    .15555544343332.
    145555433433332.
    144444433333332.
    1344443333233231
    1234433333222221
    1223323322222221
    .12222222222111.
    ..1111111111....`);
  const column = rows(`
    ....1111........
    ...1566511..11..
    ..1565544311551.
    ..1643344454431.
    ..1555554444431.
    ...12222222221..
    ....145454431...
    ....145434331...
    ....145434331...
    ....145434331...
    ....144433431...
    ....134443431...
    ....145434331...
    ....144433331...
    ...15555544441..
    ..1665555444431.
    ..1344443333321.
    ..1223333222221.
    ...11111111111..`);

  const foliage = [
    rows('#382830 #154235 #147046 #28a53f #66c936 #a6e235 #e3f653 #99512e #f0943c'),
    rows('#2b2730 #113951 #15605b #108954 #18b65e #56da53 #aceb51 #945039 #e8924e'),
    rows('#222535 #133c4c #126058 #218657 #48b043 #7ed444 #cdea49 #a74f31 #e99f4c'),
  ];
  const stone = [
    rows('#14223c #293350 #475071 #677391 #8e9db4 #b7c6ca #fff5ce'),
    rows('#1a202d #374060 #586283 #75809b #b2b7ba #dbd7bf #fff6c6'),
    rows('#181833 #242043 #323162 #4b4985 #6071b4 #7f94d8 #a1dafb'),
  ];
  const grass = [
    [0x52b856, 0x77ce53, 0x88d950, 0x98e45a, 0xb7ee5c],
    [0x259b66, 0x3eb86a, 0x57c769, 0x6dd65e, 0x97e963],
    [0x37a07c, 0x62b683, 0x71bf81, 0x8acd84, 0xb7dc82],
  ];
  const flowerColors = ['#ff5361', '#ffed78', '#fffde6', '#fa78c4', '#f5f4ff'];

  // Two passes measure distance from any set of cells. Coastlines, foam and
  // the beach behind them consequently all follow the same irregular curve.
  function distances(field, match) {
    const d = new Uint16Array(W * H);
    for (let i = 0; i < d.length; i++) {
      if (!match(field[i])) d[i] = 1 + Math.min(i % W ? d[i - 1] : 999, i >= W ? d[i - W] : 999);
    }
    for (let i = d.length - 1; i >= 0; i--) {
      d[i] = Math.min(d[i], i % W < W - 1 ? d[i + 1] + 1 : 999, i < W * (H - 1) ? d[i + W] + 1 : 999);
    }
    return d;
  }

  // Smooth tile junctions just around the corners. Always keep each tile's
  // center intact so the art agrees with grid movement.
  function baseLayer(ctx, tile, random, greens) {
    const layers = { '~': 0, '-': 1, ',': 2, ':': 3, '=': 1, ' ': 5, _: 5, '#': 5, '+': 5 };
    const ground = new Uint8Array(W * H);
    const noise = new Uint8Array(W * H);
    for (let i = 0; i < noise.length; i++) noise[i] = random() * 256;
    const land = new Uint8Array(34 * 20);
    for (let j = 0; j < 20; j++) {
      for (let i = 0; i < 34; i++) land[j * 34 + i] = layers[tile(i - 1, j - 1)] ?? 4;
    }
    const sample = (x, y) => land[35 + (y >> 4) * 34 + (x >> 4)];
    const bend = Int8Array.from({ length: W }, (_, x) =>
      Math.round(1.2 * Math.sin(x * 0.31) + 0.86 * Math.sin(x * 0.71)),
    );
    for (let y = 0, i = 0; y < H; y++) {
      const shift = Math.round(1.1 * Math.sin(y * 0.7) + 1.4 * Math.sin(y * 0.31));
      for (let x = 0; x < W; x++, i++) {
        const xx = x + shift + (noise[i >> 1] >> 7);
        const yy = y + bend[x];
        const key = sample(xx, yy);
        const side = sample(xx + ((xx & 15) < 8 ? -5 : 5), yy);
        const next = sample(xx, yy + ((yy & 15) < 8 ? -5 : 5));
        ground[i] = side === next && Math.abs((xx & 15) - 7.5) + Math.abs((yy & 15) - 7.5) > 10 ? side : key;
      }
    }
    const toWater = distances(ground, (p) => p < 2);
    const toLand = distances(ground, (p) => p > 1);
    const toShoal = distances(ground, (p) => p > 0);
    const toMeadow = distances(ground, (p) => p >= 4);
    const toTrail = distances(ground, (p) => p === 2 || p === 3);
    const photo = ctx.createImageData(W, H);
    const data = photo.data;
    for (let y = 0, i = 0; y < H; y++) {
      const sine = 6 * Math.sin(y * 0.26) + 5 * Math.cos(y * 0.63);
      for (let x = 0; x < W; x++, i++) {
        const n = noise[i];
        const drift = noise[(i >> 3) + (y >> 2) * W];
        const k = ground[i];
        let color;
        if (k < 2) {
          const foam = toLand[i];
          const wave = noise[((x + 8 + (n >> 6)) >> 3) + y * 128];
          const deep = toShoal[i] + (wave >> 6) - 1;
          const ripple = wave + sine * 3 + (drift >> 2);
          if (foam < 2 || (foam < 4 && ripple > 143)) color = 0xf4ffff;
          else if (foam < 5) color = 0x91f6e4;
          else if (foam < 10) color = ripple > 240 ? 0x6ff6e4 : 0x4de9d7;
          else if (deep < 3) color = ripple > 250 ? 0x56efd9 : ripple < 82 ? 0x13c6cc : 0x26d9d7;
          else if (deep < 8) color = ripple > 230 ? 0x1cd1d9 : 0x0cbbd9;
          else if (deep < 15) color = ripple > 200 ? 0x13bfdf : 0x119fde;
          else color = ripple > 245 ? 0x139ee4 : ripple < 85 ? 0x0876d3 : 0x0986df;
        } else if (k === 2 || k === 3) {
          const edge = toMeadow[i];
          const coast = toWater[i];
          if (edge === 1) color = drift > 112 ? 0xcc9844 : 0xe5ac51;
          else if (edge === 2 && n > 64) color = 0xf4bf69;
          else if (coast < 3) color = 0xffebb0;
          else if (coast < 6) color = 0xf5cf80;
          else if (k === 2) color = n < 9 ? 0xeebb6a : n > 247 ? 0xfff6bf : drift > 180 ? 0xffe7a2 : 0xffde93;
          else color = n < 11 ? 0xd6a65a : n > 247 ? 0xffec9f : drift > 117 ? 0xf4c776 : 0xf9cf80;
        } else if (toWater[i] === 1) color = 0x6c5750;
        else if (toWater[i] < 4) color = n > 120 ? 0xbe894e : 0xeaa857;
        else if (toTrail[i] <= 1) color = n > 130 ? greens[0] : greens[3];
        else {
          const shade = noise[((x + (n >> 6)) >> 3) + ((y + (n >> 7)) >> 2) * 128] + (n >> 2) + sine * 2;
          color = greens[shade < 26 ? 0 : shade < 106 ? 1 : shade < 204 ? 2 : shade < 298 ? 3 : 4];
        }
        data[i * 4] = color >> 16;
        data[i * 4 + 1] = (color >> 8) & 255;
        data[i * 4 + 2] = color & 255;
        data[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(photo, 0, 0);
  }

  // The ground remains the collision map's original seeded painting. All additional
  // architecture is stamped onto it once; scenery never occupies a new gameplay tile.
  const ink = '#182746';
  function enrich(ctx, area, cacheEntry) {
    const { lamps, swells, petals } = cacheEntry;
    const { id, rows } = area;
    const port = id === 'harbor';
    let seed = 871;
    const int = (n) => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n;
    const r = (c, x, y, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const oval = (c, x, y, a, b) => {
      for (let i = -b; i <= b; i++) {
        const k = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)));
        r(c, x - k, y + i, 2 * k + 1);
      }
    };
    const rope = (x, y, x2, y2, depth, flags = false) => {
      for (let n = 0; n <= x2 - x; n++) {
        const t = n / (x2 - x),
          v = Math.round(y + (y2 - y) * t + depth * 4 * t * (1 - t));
        r('#573140', x + n, v);
        if (flags && n % 8 === 4 && n < x2 - x - 1) {
          const c = ['#f94e47', '#fbc641', '#fff5c2', '#139aae'][Math.floor(n / 8) % 4];
          r('#543350', x + n - 2, v + 1, 5, 2);
          r(c, x + n - 2, v + 1, 4, 2);
          r(c, x + n - 1, v + 3, 2);
          r('#ffe9b2', x + n - 1, v + 1);
        }
      }
    };
    function post(x, y, lit = false) {
      oval('#1c2d4e55', x + 3, y + 1, 5, 1);
      r(ink, x - 2, y - 9, 5, 11);
      r('#b45832', x - 1, y - 8, 3, 9);
      r('#ffb75e', x - 1, y - 7, 1, 7);
      r('#fde0a1', x - 1, y - 8, 3, 2);
      r('#ffebaa', x - 2, y - 3, 5);
      if (lit) {
        r(ink, x - 3, y - 13, 7, 6);
        r('#ed6733', x - 2, y - 12, 5, 4);
        r('#ffef8c', x - 1, y - 12, 3, 3);
        r(ink, x - 2, y - 14, 5);
        r(ink, x, y - 15);
        lamps.push([x, y - 10]);
      }
    }
    function pots(x, y, size = 5) {
      oval('#1025444d', x + 2, y, size + 2, 2);
      for (let i = 0; i < 17; i++) {
        const a = x - size + int(size * 2),
          b = y - 2 - int(size);
        r('#155746', a - 1, b, 4, 3);
        r('#379a45', a - 1, b - 1, 3, 2);
        r('#9fd743', a, b - 1, 2);
      }
      for (let i = 0; i < size; i++) {
        const a = x - size + int(size * 2),
          b = y - 2 - int(size);
        r(i % 2 ? '#f25254' : '#fff4d6', a - 1, b, 3, 2);
        r('#ffd537', a, b - 1, 1, 2);
      }
    }
    function barrel(x, y) {
      r(ink, x - 4, y - 8, 9, 9);
      r('#ad5031', x - 3, y - 7, 7, 7);
      r('#ef9843', x - 3, y - 6, 4, 6);
      for (const i of [-5, -2]) {
        r('#493340', x - 4, y + i, 9);
        r('#9d8d81', x - 3, y + i, 4);
      }
      r(ink, x - 3, y - 9, 7);
      r('#ffd083', x - 3, y - 8, 7);
      r('#c46b3c', x - 2, y - 7, 5);
    }
    function jetty(x, y, w, h) {
      oval('#0750777c', x + w / 2, y + h - 2, w / 2 + 3, 6);
      r(ink, x - 1, y - 1, w + 2, h + 4);
      for (let i = 0; i < w; i += 4) {
        r('#ae5234', x + i, y, 3, h + 2);
        r(i % 8 ? '#db803a' : '#eda353', x + i, y, 3, h);
        r('#ffca70', x + i, y, 1, h - 1);
        r('#a35937', x + i + 1, y + int(h - 3), 1, 3);
      }
      for (let i = 0; i <= w; i += 12) post(x + i, y + h + 1);
      r('#e2fff3cc', x + 1, y + h + 5, w / 2);
      r('#cdffff90', x + w / 2 + 2, y + h + 4, Math.max(2, w / 2 - 3));
    }
    function stall(x, y, blue) {
      const red = blue ? '#1db0b3' : '#fa5543',
        shade = blue ? '#135879' : '#ad3840';
      oval('#16234a5e', x + 2, y + 1, 21, 4);
      r(ink, x - 16, y - 17, 32, 18);
      r('#553342', x - 14, y - 15, 28, 12);
      r('#157980', x - 6, y - 14, 11, 7);
      r('#eed893', x - 5, y - 13, 9, 4);
      r('#b87544', x - 15, y - 14, 2, 13);
      r('#b87544', x + 13, y - 14, 2, 13);
      r('#e98842', x - 15, y - 5, 30, 5);
      r('#ffcb74', x - 15, y - 5, 30);
      r('#7f3f2a', x - 15, y - 1, 30);
      for (let i = 0; i < 3; i++) {
        const a = x - 14 + 10 * i;
        r('#55292e', a, y - 7, 8, 4);
        for (let j = 0; j < 3; j++) {
          r(
            blue ? ['#65ece6', '#ed8959', '#f6e7ac'][i] : ['#ffc627', '#f35649', '#7bcd45'][i],
            a + 1 + 2 * j,
            y - 8 + (j % 2),
            2,
            3,
          );
          r('#fff9ab', a + 1 + 2 * j, y - 8 + (j % 2));
        }
      }
      for (let j = 0; j < 10; j++) {
        const half = 14 + Math.floor(j / 2);
        r(ink, x - half - 1, y - 24 + j, half * 2 + 2, 2);
        for (let i = 0; i < 2 * half; i++) {
          const stripe = Math.floor((i * 9) / (2 * half)) % 2;
          r(stripe ? (j < 6 ? '#fff9df' : '#ffdba2') : j < 6 ? red : shade, x - half + i, y - 24 + j);
        }
      }
      for (let i = 0; i < 9; i++) {
        r(ink, x - 18 + i * 4, y - 13, 4, 3);
        r(i % 2 ? '#fff1be' : red, x - 18 + i * 4, y - 14, 4, 2);
        r(i % 2 ? '#ffd28e' : shade, x - 17 + i * 4, y - 12, 2);
      }
      r('#ffb972', x - 13, y - 24, 26);
      lamps.push([x, y - 8]);
    }

    if (id !== 'beacon' && id !== 'summit') {
      // Small wave crests run parallel to the local shoreline, with a second
      // deeper band of moving light. Sample only all-water cells.
      for (let y = 3; y < H; y += 5)
        for (let x = 0; x < W - 12; x += 12) {
          const nx = x + int(6),
            row = rows[y >> 4];
          if (!'~-'.includes(row[nx >> 4]) || !'~-'.includes(row[(nx + 9) >> 4])) continue;
          const near = ',.*:='.includes(rows[Math.max(0, (y >> 4) - 1)][nx >> 4]);
          if (near || int(4) === 0) swells.push([nx, y, 4 + int(6), int(21), near]);
          if (row[nx >> 4] === '-' && int(9) === 1) {
            r('#0086a84f', nx, y + 1, 6, 2);
            r('#41c0ce80', nx + 1, y, 4);
            r('#93fded80', nx + 2, y - 1, 2);
          }
        }
    }
    if (port) {
      // Fishmongers' gallery and a jam stall stand on pilings over the shallows.
      jetty(6, 97, 48, 20);
      stall(25, 112, false);
      barrel(47, 117);
      post(5, 115, true);
      jetty(458, 184, 48, 18);
      stall(485, 198, true);
      post(506, 200, true);
      barrel(462, 200);
      for (const [x, y] of [
        [53, 139],
        [53, 167],
        [453, 137],
        [453, 166],
        [154, 234],
        [182, 234],
        [157, 264],
        [180, 264],
      ])
        post(x, y, true);
      rope(18, 162, 51, 161, 3);
      rope(455, 161, 493, 162, 3);
      for (const x of [18, 34, 478, 494]) post(x, 167);
      barrel(149, 249);
      barrel(185, 238);
      barrel(192, 242);
      // A schooner's spare sail drying in the wind.
      for (const [x, y] of [
        [95, 98],
        [113, 94],
        [157, 94],
        [192, 88],
        [328, 86],
        [388, 86],
      ])
        post(x, y);
      rope(95, 90, 113, 86, 2);
      rope(157, 86, 192, 80, 5, true);
      rope(329, 78, 388, 78, 5, true);
      // Hanging flags along the high side of the square leave the main paths open.
      for (const x of [191, 268]) post(x, 123, true);
      rope(191, 108, 268, 108, 5, true);
      // Inlaid compass rose around the well-worn center of the port.
      const cx = 228,
        cy = 157;
      for (let i = 0; i < 48; i++) {
        const a = (i * Math.PI) / 24;
        r(i % 3 ? '#b88851' : '#fff1b5', cx + Math.cos(a) * 20, cy + Math.sin(a) * 13, 2, 1);
      }
      for (let i = 0; i < 12; i++) {
        const thickness = Math.max(1, 4 - (i >> 1));
        r('#ad7454', cx - i, cy - thickness, 1, thickness);
        r('#fff5c4', cx + i, cy, 1, thickness);
        r('#bd8151', cx - thickness, cy + i, thickness, 1);
        r('#fff9c7', cx, cy - i, thickness, 1);
      }
      // Porch trellises. Small east-facing shadows extend out onto the paths.
      for (const [x, y] of [
        [136, 104],
        [360, 200],
        [360, 88],
      ]) {
        for (let j = 0; j < 15; j++) r('#0c294717', x - 16 + j, y - 5 + j, 35, 1);
        for (const side of [-1, 1]) pots(x + side * 21, y + 5);
        for (const k of [-1, 1]) {
          post(x + 23 * k, y + 6, true);
        }
      }
      for (const [x, y] of [
        [60, 73],
        [74, 98],
        [141, 82],
        [223, 84],
        [278, 107],
        [331, 67],
        [395, 50],
        [407, 184],
        [336, 203],
        [75, 163],
        [323, 213],
        [180, 198],
        [209, 128],
        [265, 177],
        [53, 215],
      ])
        pots(x, y, 6 + int(4));
      for (const x of [94, 98, 102, 106, 110, 114, 118, 122, 126]) {
        r('#753f40', x, 184, 3, 8);
        r('#ffdf94', x + 1, 184, 2, 7);
      }
      r('#ac5b3a', 94, 188, 34, 2);
      r('#fff5a9', 94, 187, 34);
      // Terraced sea rocks and coral at the far corners.
      for (const [x, y, a] of [
        [12, 23, 17],
        [28, 29, 11],
        [481, 21, 13],
        [501, 35, 19],
        [25, 254, 16],
        [44, 258, 7],
        [260, 259, 5],
        [482, 272, 9],
      ]) {
        oval('#05759288', x + 5, y + 4, a + 4, 5);
        oval('#a4fdf1', x, y, a + 2, 5);
        oval('#303757', x, y - 1, a, 6);
        oval('#756378', x, y - 5, a - 1, 5);
        oval('#af8381', x - 1, y - 7, a - 3, 4);
        oval('#f1bf80', x - 2, y - 9, a - 4, 2);
        if (a > 10) pots(x, y - 9, a - 4);
      }
    }
    if (id === 'grove') {
      for (const y of [64, 128]) {
        const a = y === 64 ? 223 : 207,
          b = y === 64 ? 289 : 305;
        r('#00365a66', a, y + 15, b - a, 3);
        rope(a, y + 13, b, y + 13, 3);
        for (let x = a; x <= b; x += 16) post(x, y + 17, x === a || x >= b - 4);
      }
      for (const [x, y] of [
        [39, 93],
        [86, 128],
        [124, 67],
        [99, 213],
        [372, 98],
        [327, 177],
        [406, 210],
        [218, 119],
        [301, 65],
      ])
        pots(x, y, 7);
      // Sunlight catching gaps in the canopy.
      for (let i = 0; i < 7; i++) {
        const x = 18 + int(430);
        for (let j = 0; j < 190; j++) r('#fffaac13', x + Math.floor((190 - j) * 0.52), j, 7 + ((i * 13) % 18));
      }
    }
    if (id === 'ruins') {
      for (const [x, y] of [
        [121, 87],
        [174, 148],
        [391, 155],
        [415, 98],
        [148, 186],
        [63, 182],
      ])
        pots(x, y, 5);
      for (const [x, y] of [
        [214, 51],
        [361, 51],
        [199, 219],
        [375, 219],
      ])
        post(x, y, true);
      // Narrow seams of oxidized brass on the outer temple thresholds.
      for (let x = 208; x < 369; x += 16) {
        r('#664f4f', x, 44, 15, 2);
        r('#f7cd62', x + 2, 44, 11);
        r('#38bca6', x + 5, 45, 5);
      }
    }
    if (id === 'summit') {
      for (const [x, y] of [
        [140, 120],
        [385, 122],
        [199, 199],
        [322, 199],
        [188, 82],
        [329, 81],
      ])
        post(x, y, true);
      rope(141, 106, 188, 68, 7, true);
      rope(329, 67, 385, 108, 8, true);
    }
    if (id === 'beacon') {
      // Small brass astrolabes at the corners of the light chamber.
      for (const [x, y] of [
        [105, 92],
        [391, 92],
        [105, 176],
        [391, 176],
      ]) {
        for (let i = 0; i < 32; i++) {
          const a = (i * Math.PI) / 16;
          r('#fdc667', x + 8 * Math.cos(a), y + 8 * Math.sin(a));
        }
        r('#5de3fc', x - 5, y, 11);
        r('#5de3fc', x, y - 5, 1, 11);
        r('#fffbc3', x - 1, y - 1, 3, 3);
      }
    }
    if (id !== 'beacon') {
      for (let i = 0; i < 20; i++) petals.push([int(W), int(H), int(70)]);
    }
  }

  function build(area) {
    if (cache.has(area)) return cache.get(area).canvas;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const interior = area.id === 'beacon';
    const grove = area.id === 'grove';
    const alpine = area.id === 'summit';
    const masonry = interior ? stone[2] : area.id === 'ruins' ? stone[1] : stone[0];
    const mooring = (area.objects || []).find((obj) => obj.kind === 'boat');
    const tile = (x, y) => {
      if (mooring && x === mooring.x && y === mooring.y) return '-';
      return area.rows[Math.max(0, Math.min(17, y))][Math.max(0, Math.min(31, x))];
    };
    const surf = [],
      motes = [],
      butterflies = [],
      fish = [];
    let seed = 731;
    for (const letter of area.id) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0;
    const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const int = (n) => Math.floor(n * rand());
    function rect(fill, x, y, w = 1, h = 1) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    }
    function stamp(sprite, palette, x, y, mirror = false) {
      sprite.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== '.') rect(palette[row[i]], x + (mirror ? row.length - 1 - i : i), y + j);
        }
      });
    }
    function shadow(x, y, w) {
      rect('#172e5457', x + 2, y, w - 4, 1);
      rect('#12285e70', x, y + 1, w, 3);
      rect('#1129543d', x + 2, y + 4, w - 4, 1);
    }
    function grassClump(x, y) {
      const dark = grove ? '#14895b' : '#48a849';
      const tip = grove ? '#c5f965' : '#e0ff78';
      rect(dark, x, y, 1, 2);
      rect(dark, x + 2, y - 1, 1, 3);
      rect(dark, x + 4, y, 1, 2);
      rect(dark, x + 1, y + 2, 3);
      rect(tip, x - 1, y - 1);
      rect(tip, x + 2, y - 2);
      rect(tip, x + 5, y - 1);
    }
    function flower(x, y, color) {
      rect('#318547', x, y + 1, 1, 3);
      rect('#44843e', x - 2, y + 2, 4);
      rect('#c5ee55', x + 1, y + 1, 2);
      rect(color, x, y - 1, 1, 3);
      rect(color, x - 1, y, 3);
      rect(color === '#ffed78' ? '#f88440' : '#ffdf32', x, y);
      rect('#fffcbe', x, y - 1);
    }
    function beach(x, y) {
      if (rand() < 0.48) {
        const u = x + 2 + int(11),
          v = y + 2 + int(11);
        rect('#e4aa5b', u, v + 1, 3);
        rect('#ffefc2', u - 1, v, 3);
        rect('#ffeaa9', u, v - 1);
        rect('#cc974b', u + 3, v + 2);
      }
      if (rand() < 0.07) {
        rect('#e69047', x + 6, y + 10, 5);
        rect('#fb8b53', x + 8, y + 5, 1, 5);
        rect('#ff8b50', x + 5, y + 7, 7);
        rect('#f87754', x + 6, y + 9, 1, 2);
        rect('#f87754', x + 10, y + 9, 1, 2);
        rect('#ffc775', x + 7, y + 8, 3);
      }
    }
    function ocean(x, y) {
      if (rand() < 0.45) surf.push([x + 4 + int(8), y + 4 + int(8), int(30)]);
      if (
        x > 16 &&
        x < W - 32 &&
        rand() < 0.045 &&
        '~-'.includes(tile(x / 16 - 1, y / 16)) &&
        '~-'.includes(tile(x / 16 + 1, y / 16))
      ) {
        fish.push([x + 8, y + 8, int(60)]);
      }
      if (rand() < 0.62) {
        const px = x + 2 + int(6),
          py = y + 3 + int(8);
        rect('#e2ffff91', px, py, 3 + int(6));
        rect('#caffff8c', px - 2, py + 1, 3);
        rect('#eaffffa6', px + 5, py - 1, 2);
      }
      if (rand() < 0.18) rect('#ffffffde', x + int(10), y + int(12), 2 + int(5));
    }
    function dock(x, y, a, b) {
      const across = tile(a - 1, b) === '=' || tile(a + 1, b) === '=';
      const vertical = tile(a, b - 1) === '=' || tile(a, b + 1) === '=';
      const side = across && (!vertical || (tile(a + 1, b) === '=' && tile(a - 1, b) === '='));
      function plank(c, i, j, w, h) {
        if (side) rect(c, x + j, y + i, h, w);
        else rect(c, x + i, y + j, w, h);
      }
      rect('#573239', x, y, 16, 16);
      for (let i = 0; i < 16; i += 4) {
        plank(['#c57b41', '#d98f4d', '#e19a54'][int(3)], 0, i, 16, 3);
        plank('#fabc6b', 1, i, 14, 1);
        plank('#ae663e', 3 + int(4), i + 2, 4 + int(5), 1);
        for (const j of [1, 14]) plank('#704344', j, i + 1, 1, 1);
      }
      for (const j of [0, 13]) {
        const edge = j === 0 ? -1 : 1;
        if (tile(a + (side ? 0 : edge), b + (side ? edge : 0)) === '=') continue;
        plank('#764038', j === 0 ? 0 : 15, 0, 1, 16);
        if ((side ? a : b) % 2 === 0) {
          const u = x + (side ? 4 : j),
            v = y + (side ? j : 4);
          rect('#452c33', u - 1, v - 2, 5, 7);
          rect('#a95836', u, v, 3, 4);
          rect('#ffcd7d', u, v - 1, 3, 3);
          rect('#b66935', u + 1, v);
        }
      }
    }

    function paving(x, y, a, b, type) {
      const temple = type === '_' || interior;
      const q = interior ? 2 : temple ? 1 : 0;
      const dark = ['#a9825e', '#8b8b82', '#2e3561'][q];
      const light = ['#ffe6ad', '#e7e5b2', '#727ab9'][q];
      const middle = [
        ['#eabf84', '#f0ce93', '#ebc88e'],
        ['#c7c796', '#b9bf9b', '#c7cea5'],
        ['#494f8e', '#4c5598', '#505ba1'],
      ][q];
      if (temple) {
        rect(dark, x, y, 16, 16);
        rect(middle[int(3)], x, y, 15, 15);
        rect(light, x + 1, y, 13);
        rect(light, x, y + 1, 1, 13);
        rect(dark, x + 14, y + 14);
        rect(dark, x, y);
        if ((a + b) % 2 === 0) {
          for (let i = 0; i < 4; i++) {
            rect(light, x + 2 + i, y + 2);
            rect(light, x + 2, y + 2 + i);
            rect(light, x + 12 - i, y + 12);
            rect(light, x + 12, y + 12 - i);
          }
        }
        if (interior && type === '+') {
          // Inlaid brass and turquoise guide lines across the dark floor.
          rect('#204478', x, y, 15, 15);
          rect('#285885', x + 1, y + 1, 13, 13);
          for (const offset of [0, 15]) {
            const sign = offset ? 1 : -1;
            if (tile(a + sign, b) !== '+') {
              rect('#fdc981', x + offset, y, 1, 16);
              rect('#72ebde', x + offset - 2 * sign, y, 1, 16);
            }
            if (tile(a, b + sign) !== '+') {
              rect('#fdc981', x, y + offset, 16);
              rect('#72ebde', x, y + offset - 2 * sign, 16);
            }
          }
          rect('#4a889e', x + 5, y + 7, 5);
          rect('#4a889e', x + 7, y + 5, 1, 5);
        }
        if (tile(a, b - 1) === '#') rect('#08122c66', x, y, 16, 5);
        if (tile(a - 1, b) === '#') rect('#08122c44', x, y, 3, 16);
        if (rand() < 0.2) {
          rect(dark, x + 6, y, 1, 2);
          rect(dark, x + 5, y + 2, 1, 2);
          rect(dark, x + 6, y + 4);
        }
      } else {
        rect('#b49169', x, y, 16, 16);
        for (let j = 0; j < 16; j += 4) {
          let start = 0;
          const joint = int(3);
          for (const size of j % 8 ? [4 + joint, 7, 5 - joint] : [7 + joint, 9 - joint]) {
            const grey = alpine || area.id === 'ruins';
            const stoneFill = grey ? ['#c4bda2', '#cfcdaf', '#b7b7a3'][int(3)] : middle[int(3)];
            const highlight = grey ? '#e7e2ba' : light;
            const u = x + start,
              v = y + j;
            rect(stoneFill, u, v, size - 1, 3);
            rect(highlight, u + 1, v, size - 3);
            if (rand() < 0.46) rect(dark, u, v + 2);
            if (rand() < 0.32) rect('#d7b786', u + size - 2, v);
            if (rand() < 0.08) rect('#96aa63', u + size - 2, v + 2, 2, 2);
            if ((start === 0 && tile(a - 1, b) === '.') || (start + size === 16 && tile(a + 1, b) === '.')) {
              const edge = start === 0 ? x : x + 14;
              if (rand() < 0.6) rect('#85ce58', edge, v + 2, 2, 2);
            }
            start += size;
          }
        }
      }
    }

    function wall(x, y, a, b) {
      const top = tile(a, b - 1) !== '#',
        bottom = tile(a, b + 1) !== '#';
      const p = masonry;
      rect(p[1], x, y, 16, 16);
      if (bottom) rect('#0e224157', x, y + 16, 16, 2);
      // Stagger the joints and recess the lowest row into the footing.
      for (let j = top ? 6 : 0; j < 16; j += 5) {
        const widths = j % 2 ? [5, 11] : [10, 6];
        let left = 0;
        for (const w of widths) {
          const h = Math.min(16 - j - 1, 4);
          if (!h) break;
          rect(p[2 + int(2)], x + left, y + j, w - 1, h);
          rect(p[4], x + left, y + j, w - 2);
          rect(p[2], x + left + w - 2, y + j);
          if (rand() < 0.46 && h > 2) rect(p[1], x + left + 1 + int(w - 3), y + j + 2);
          left += w;
        }
      }
      if (top) {
        rect(p[5], x, y, 15, 5);
        rect(p[6], x, y, 14);
        rect(p[4], x, y + 4, 15);
        rect(p[4], x + 14, y, 1, 4);
        if (interior) {
          rect('#839ee5', x, y + 4, 16);
          rect('#8ef1f9', x + 5, y + 4, 4);
        }
      }
      if (tile(a + 1, b) !== '#') rect(p[1], x + 15, y, 1, 16);
      if (tile(a - 1, b) !== '#') rect(p[4], x, y, 1, 16);
      if (!interior && top && rand() < 0.55) {
        const u = x + 2 + int(7);
        rect('#3f793a', u, y, 6, 3);
        for (let i = 0; i < 3; i++) {
          const h = 2 + int(8);
          rect('#367848', u + 2 * i, y + 1, 1, h);
          rect('#81bc46', u + 2 * i, y, 2, 2);
          rect('#79b54b', u + 2 * i - 1, y + h - 1);
        }
      }
    }

    function escarpment(x, y, a, b) {
      const p = alpine ? stone[0] : rows('#2e3446 #553744 #864549 #b36347 #dc8954 #fdc16f #ffe19a');
      const edge = tile(a, b - 1) !== '^';
      rect(p[1], x, y, 16, 16);
      for (let j = 0; j < 16; j += 8) {
        let i = 0;
        for (const w of j ? [4, 7, 5] : [6, 5, 5]) {
          const h = 6 + int(2);
          rect(p[3 + int(2)], x + i, y + j, w - 1, h);
          rect(p[5], x + i, y + j, w - 2, 2);
          rect(p[6], x + i + 1, y + j, w - 2);
          rect(p[2], x + i + w - 2, y + j + 1, 1, h - 1);
          rect(p[2], x + i + w - 3, y + j + h - 1);
          if (rand() < 0.65) rect(p[4], x + i, y + j + 1, 1, 4);
          i += w;
        }
      }
      if (edge) {
        rect(alpine ? '#b2c9af' : '#87d540', x, y, 16, 3);
        for (let i = 0; i < 16; i += 2) {
          const j = int(3);
          rect(alpine ? '#edf3cf' : '#b8ef51', x + i, y + 1, 2, j + 1);
          rect(alpine ? '#5d8566' : '#4a892d', x + i, y + 2 + j, 2);
        }
      }
      if (tile(a, b + 1) !== '^') rect('#14294c4d', x + 1, y + 16, 16, 2);
    }

    function trees(x, y, type) {
      const bush = type === '%',
        pine = type === 'P';
      const colors = foliage[pine ? 1 : grove ? 1 + int(2) : int(3) === 0 ? 2 : 0];
      const shape = bush ? shrub : pine ? fir : canopy;
      const ox = x + (16 - shape[0].length) / 2;
      const oy = y + 16 - shape.length;
      shadow(x + 1, y + 11, 18);
      if (bush) {
        stamp(shrub, foliage[2], x, y - 1, true);
        stamp(shape, colors, ox, oy);
      } else {
        stamp(shape, colors, ox, oy, rand() > 0.5);
      }
      if (!pine && rand() < 0.37) {
        const fruit = rand() < 0.51 ? '#ff9637' : '#ff5043';
        for (let i = 0; i < 3; i++) {
          const u = x + 2 + i * 4,
            v = oy + 4 + int(4);
          rect('#7d3539', u, v + 1, 3, 2);
          rect(fruit, u, v, 3, 2);
          rect('#ffe990', u, v);
        }
      }
    }

    function garden(object) {
      const x = object.x * 16 + 8,
        y = object.y * 16 + 8;
      const tower = object.kind === 'lighthouse';
      // This bed is kept inside the occupied footprint of each building.
      if (tower) {
        for (let i = -22; i < 22; i += 4) {
          rect('#754033', x + i, y - 13, 3, 13);
          rect('#ffd48e', x + i, y - 13, 2, 12);
          rect('#ffebb0', x + i + 1, y - 14);
        }
        rect('#a0603c', x - 24, y - 10, 48, 2);
        rect('#f8c674', x - 24, y - 10, 48);
      }
      for (const side of [-1, 1]) {
        const u = x + (side > 0 ? 8 : -24);
        stamp(shrub, foliage[2], u, y - 5, side > 0);
        stamp(shrub, foliage[0], u, y - 2, side > 0);
        const blooms = side === 1 ? '#ff5e67' : '#fffce5';
        for (let i = 0; i < 2; i++) flower(x + side * (19 + i * 3), y + i, blooms);
      }
    }

    function cloudSea() {
      // Paint through a stepped silhouette so the distant sky peeks out only
      // where the summit falls away. Separate hills of clouds catch the light.
      ctx.save();
      ctx.beginPath();
      for (let b = 0; b < 18; b++) {
        for (let a = 0; a < 32; a++) {
          if (tile(a, b) === ' ') ctx.rect(a * 16, b * 16, 16, 16);
        }
      }
      ctx.clip();
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#282c80');
      sky.addColorStop(0.38, '#9172ce');
      sky.addColorStop(0.65, '#f993ab');
      sky.addColorStop(0.82, '#ffce91');
      sky.addColorStop(1, '#ffe7a5');
      rect(sky, 0, 0, W, H);
      for (let i = 0; i < 115; i++) {
        const x = int(W),
          y = int(98);
        rect('#fcdaf2', x, y);
        if (i % 8 === 0) {
          rect('#fff4c5', x - 1, y, 3);
          rect('#fff4c5', x, y - 1, 1, 3);
        }
      }
      for (let y = 32; y < H; y += 3) {
        const x = int(W);
        rect('#ffcbca59', x, y, 10 + int(50));
      }
      function cloudLine(base, lit, mid, shade) {
        const top = new Int16Array(W).fill(H + 5);
        for (let x = -10; x < W + 20; x += 6 + int(9)) {
          const radius = 7 + int(14);
          const cy = base + Math.round(Math.sin(x / 21) * 9 + Math.cos(x / 45) * 6) + int(8);
          for (let u = -radius; u <= radius; u++) {
            if (x + u < 0 || x + u >= W) continue;
            top[x + u] = Math.min(top[x + u], cy - Math.floor(Math.sqrt(radius * radius - u * u) * 0.75));
          }
        }
        for (let x = 0; x < W; x++) {
          const y = top[x];
          if (y >= H) continue;
          rect(lit, x, y, 1, H - y);
          rect(mid, x, y + 3, 1, H - y);
          rect(shade, x, y + 8 + int(2), 1, H - y);
        }
        for (let i = 0; i < 92; i++) {
          const x = int(W);
          rect(mid, x, top[x] + 9 + int(13), 3 + int(9));
        }
      }
      cloudLine(64, '#ffc7d8', '#ca9dce', '#887bc941');
      cloudLine(198, '#fff3aa', '#ffd497', '#fc999e');
      cloudLine(229, '#ffdda6', '#ffb5ac', '#d781ad');
      cloudLine(257, '#ffb7af', '#e58cad', '#906cbd');
      cloudLine(286, '#e092ba', '#a677cd', '#6655a1');
      ctx.restore();
    }

    function beaconLight() {
      // Cast a soft pool of light behind the beacon and smaller ones at
      // its pedestals, leaving the actual items to the dynamic sprite layer.
      const edge = ctx.createRadialGradient(256, 130, 28, 256, 130, 245);
      edge.addColorStop(0, '#352c6400');
      edge.addColorStop(1, '#0d042881');
      rect(edge, 0, 0, W, H);
      for (const object of area.objects || []) {
        if (object.kind !== 'pad' && object.kind !== 'beacon') continue;
        const x = object.x * 16 + 8,
          y = object.y * 16 + 8;
        const central = object.kind === 'beacon';
        const radius = central ? 72 : 40;
        const pool = ctx.createRadialGradient(x, y, 0, x, y, radius);
        pool.addColorStop(0, central ? '#43fcffaa' : '#b19bff99');
        pool.addColorStop(0.55, central ? '#25d0ed4a' : '#a563eb44');
        pool.addColorStop(1, '#7588f000');
        rect(pool, x - radius, y - radius, 2 * radius, 2 * radius);
      }
    }

    if (!interior) baseLayer(ctx, tile, rand, grass[grove ? 1 : alpine ? 2 : 0]);
    if (alpine) cloudSea();
    for (let b = 0; b < 18; b++) {
      for (let a = 0; a < 32; a++) {
        const t = tile(a, b),
          x = a * 16,
          y = b * 16;
        switch (t) {
          case '~':
          case '-':
            ocean(x, y);
            break;
          case ',':
            beach(x, y);
            break;
          case ':':
            if (rand() < 0.4) {
              const u = x + 3 + int(10),
                v = y + 3 + int(9);
              rect('#d59d53', u, v, 3);
              rect('#ffd98e', u, v - 1, 2);
              rect('#d7994d', u + 4, v + 2);
            }
            break;
          case '_':
          case '+':
            paving(x, y, a, b, t);
            break;
          case 'O':
            if (interior || (tile(a - 1, b) === '_' && tile(a + 1, b) === '_')) paving(x, y, a, b, '_');
            break;
          case ' ':
            if (alpine) break;
            rect('#10152e', x, y, 16, 16);
            if (int(4) === 0) rect('#425686', x + int(16), y + int(16));
            break;
          case '.':
          case '*': {
            if (rand() < 0.5) grassClump(x + 1 + int(10), y + 3 + int(10));
            if (t === '*') {
              const color = flowerColors[int(flowerColors.length)];
              for (let j = 0; j < 5; j++) {
                flower(x + 2 + int(12), y + 2 + int(11), j === 0 ? '#fffdf0' : color);
              }
              if (rand() < 0.16) butterflies.push([x + 7, y + 4, int(24)]);
            } else if (rand() < 0.12) {
              flower(x + 5, y + 6, '#fff9c5');
              flower(x + 9, y + 9, '#ffdb6e');
            }
            break;
          }
        }
      }
    }
    for (let b = 0; b < 18; b++) {
      for (let a = 0; a < 32; a++) {
        const t = tile(a, b),
          x = a * 16,
          y = b * 16;
        switch (t) {
          case '=':
            dock(x, y, a, b);
            break;
          case '#':
            wall(x, y, a, b);
            break;
          case '^':
            escarpment(x, y, a, b);
            break;
          case 'R':
            shadow(x, y + 11, 17);
            stamp(boulder, stone[int(2)], x, y + 2 + int(2), rand() < 0.5);
            if (rand() < 0.5) grassClump(x + 8, y + 12);
            break;
          case 'O':
            shadow(x, y + 11, 18);
            stamp(column, masonry, x, y - 3, rand() < 0.5);
            if (!interior && rand() < 0.5) grassClump(x + 1, y + 12);
            break;
          case 'P':
          case 'T':
          case '%':
            trees(x, y, t);
            break;
        }
      }
    }
    for (const obj of area.objects || []) {
      if (obj.kind === 'house' || obj.kind === 'lighthouse') garden(obj);
    }
    if (interior) beaconLight();
    if (grove || interior || alpine) {
      for (let i = 0; i < 32; i++) motes.push([int(W), int(H), int(60)]);
    }
    const scenery = { canvas, surf, butterflies, motes, fish, lamps: [], swells: [], petals: [], skies: {} };
    enrich(ctx, area, scenery);
    cache.set(area, scenery);
    return canvas;
  }

  function view(area, sky) {
    const scene = cache.get(area);
    if (area.id === 'beacon' || !['sunset', 'night'].includes(sky)) return scene.canvas;
    if (scene.skies[sky]) return scene.skies[sky];
    const buffer = document.createElement('canvas');
    buffer.width = W;
    buffer.height = H;
    const g = buffer.getContext('2d');
    const night = sky === 'night';
    g.drawImage(scene.canvas, 0, 0);
    const dusk = g.createLinearGradient(0, H, W, 0);
    dusk.addColorStop(0, night ? '#628bc6' : '#ffe0a1');
    dusk.addColorStop(0.65, night ? '#6785c2' : '#f3a578');
    dusk.addColorStop(1, night ? '#5574af' : '#c07ea3');
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = dusk;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = night ? '#161b6045' : '#c0445920';
    g.fillRect(0, 0, W, H);
    for (const [x, y] of scene.lamps) {
      const radius = night ? 23 : 19;
      const lit = g.createRadialGradient(x, y, 0, x, y, radius);
      lit.addColorStop(0, '#ffe263af');
      lit.addColorStop(0.35, '#ffa5376d');
      lit.addColorStop(1, '#ff680900');
      g.fillStyle = lit;
      g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      g.fillStyle = '#ffb939';
      g.fillRect(x - 2, y - 2, 5, 4);
      g.fillStyle = '#fffab6';
      g.fillRect(x - 1, y - 2, 3, 4);
    }
    scene.skies[sky] = buffer;
    return buffer;
  }

  function animate(ctx, area, t, motion, weather = 'day') {
    if (!motion) return;
    const sky = cache.get(area);
    if (!sky) return;
    const tick = Math.floor(t * 10);
    ctx.save();
    const port = area.id === 'harbor';
    const night = weather === 'night',
      evening = weather === 'sunset';
    const wind = t * 1.4;
    ctx.fillStyle = night ? '#8ebbf5' : evening ? '#ffdf95' : '#d6ffff';
    for (const [x, y, len, n, near] of sky.swells) {
      const k = (tick + n) % 21;
      if (k >= 14) continue;
      const a = Math.sin((k * Math.PI) / 14);
      ctx.globalAlpha = a * (near ? 0.93 : 0.42);
      ctx.fillRect(x + Math.floor(k / 4), y + Math.round(k / 7), Math.ceil(len * a), 1);
    }
    if (port) {
      // The tips of moorings, the white sloop and the pier lamps reflected in the tide.
      for (const [x, y, size] of [
        [168, 271, 10],
        [29, 122, 16],
        [486, 207, 11],
        [373, 260, 5],
        [37, 169, 12],
      ]) {
        for (let k = 0; k < 6; k++) {
          const shift = Math.round(Math.cos(t * 2.8 + k * 2 + x) * 2.2);
          ctx.globalAlpha = (6 - k) * 0.088;
          ctx.fillStyle = night ? '#ffe690' : evening ? '#efb365' : k % 2 ? '#fffdca' : '#08537b';
          ctx.fillRect(x - size / 2 + k + shift, y + k * 2, Math.max(1, size - k * 2), 1);
        }
      }
    }
    // A short gust ripples through the grass and carries a few leaves out to sea.
    for (const [x, y, n] of sky.petals) {
      const age = (wind + n) % 12;
      if (age > 5) continue;
      const a = Math.round(x + age * 18 + 3 * Math.cos(t * 2 + n)),
        b = Math.round(y + Math.sin(t * 2 + n) * 3 - age * 4);
      ctx.globalAlpha = Math.sin(age * 0.62) * 0.88;
      ctx.fillStyle = night ? '#fff99e' : n % 2 ? '#ffed97' : '#fffddd';
      ctx.fillRect(a, b, 2, 1);
      ctx.fillRect(a + 1, b - 1, 1, 1);
      if (age > 2 && age < 3.5) {
        ctx.globalAlpha *= 0.45;
        ctx.fillRect(a - 6, b + 1, 5, 1);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fcffff';
    for (const [x, y, phase] of sky.surf) {
      const k = (tick + phase) % 30;
      if (k > 5) continue;
      const radius = Math.min(k, 5 - k);
      ctx.fillRect(x - radius, y, 2 * radius + 1, 1);
      if (radius === 2) ctx.fillRect(x, y - 2, 1, 5);
    }
    for (const [x, y, n] of sky.butterflies) {
      const step = tick + n;
      const xx = x + Math.round(Math.sin(step * 0.2) * 6);
      const yy = y + Math.round(Math.cos(step * 0.33) * 4);
      const w = step % 3 === 0 ? 1 : 2;
      ctx.fillStyle = '#15334b';
      ctx.fillRect(xx, yy, 1, 3);
      ctx.fillStyle = n % 2 ? '#fbef68' : '#fcfdff';
      ctx.fillRect(xx - w, yy - 1, w, 2);
      ctx.fillRect(xx + 1, yy - 1, w, 2);
    }
    ctx.fillStyle = '#15599163';
    for (const [x, y, n] of sky.fish) {
      const k = (tick + n) % 60;
      if (k > 36) continue;
      const dir = n % 2 ? 1 : -1;
      const xx = x + (k - 18) * dir;
      const yy = y + Math.round(Math.sin(k * 0.35) * 2);
      ctx.globalAlpha = Math.sin((k * Math.PI) / 36);
      ctx.fillRect(xx - 2, yy, 5, 2);
      ctx.fillRect(xx + dir, yy - 1, 1, 1);
      ctx.fillRect(xx - 4 * dir, yy - 1 + (k % 2), dir, 3);
    }
    for (const [x, y, n] of sky.motes) {
      const k = (tick + n) % 60;
      if (k > 28) continue;
      const xx = x + Math.round(Math.sin(k * 0.25 + n) * 3);
      const yy = y - ((k * 0.5) | 0);
      ctx.fillStyle = area.id === 'beacon' ? '#91fbff' : '#ffff97';
      ctx.globalAlpha = 0.7 * Math.sin((k * Math.PI) / 28);
      ctx.fillRect(xx, yy, 2, 1);
      ctx.globalAlpha *= 0.2;
      ctx.fillRect(xx - 1, yy - 1, 4, 3);
    }
    ctx.restore();
  }

  window.Terrain = { build, view, animate };
})();
