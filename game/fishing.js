// Tide fishing, Bellport. The backdrop and the pocket-sized field guide are pixel art.
(() => {
  'use strict';
  const W = 348,
    H = 128,
    INK = '#14243e',
    WHITE = '#fffdf2';
  const { sin, cos, abs, round, floor, min, max } = Math;
  const storeKey = 'fish.v1';
  const species = [
    {
      id: 'citrus',
      name: ['橘灯鲷', 'Citrus snapper'],
      size: [15, 31],
      note: [
        '日落时，它的鳞片会映出一排橘色的小灯。',
        'At sunset, its scales shine like a row of little orange lanterns.',
      ],
      hint: ['傍晚的码头下，有一盏橘灯在游动。', 'An orange light swims under the pier at dusk.'],
      palette: ['#be4146', '#ff783c', '#ffc747', '#fff5bd'],
    },
    {
      id: 'sail',
      name: ['纸帆鱼', 'Paper sailfin'],
      size: [22, 49],
      note: [
        '起风时它会竖起背鳍，跟港口的帆船比赛。',
        'It raises its fin to race the sailboats when the wind picks up.',
      ],
      hint: ['小船回港了，水里还剩一张蓝帆。', 'The boats have come in, but one blue sail remains.'],
      palette: ['#2046a2', '#1383de', '#6aeaff', '#f3faff'],
    },
    {
      id: 'chime',
      name: ['风铃鲀', 'Chime puffer'],
      size: [7, 18],
      note: [
        '肚皮里藏着灯塔的钟声。先敲西，再敲东，最后敲北。',
        'Its belly echoes the tower bells. Ring West, East, then North.',
      ],
      hint: ['听见了吗？这条鱼肚皮里有钟声。', 'Listen for a bell inside a fish’s belly.'],
      palette: ['#cb692a', '#faaf24', '#ffe452', '#fff6ca'],
    },
    {
      id: 'mint',
      name: ['薄荷鳐', 'Mint ray'],
      size: [34, 80],
      note: [
        '它翻过身来，海面便多了一朵薄荷色的浪花。',
        'When it rolls over, a mint-green wave breaks on the surface.',
      ],
      hint: ['薄荷色的影子从海底滑过。', 'A mint-green shadow glides across the seabed.'],
      palette: ['#076b78', '#09a992', '#54ecb5', '#dffff0'],
    },
    {
      id: 'ribbon',
      name: ['晚霞绸', 'Sunset ribbon'],
      size: [13, 29],
      note: [
        '尾巴像一条粉色的丝带，爱在船桨上打蝴蝶结。',
        'Its ribbon tail ties pink bows around the oars of passing boats.',
      ],
      hint: ['谁把粉丝带系在了船桨上？', 'Who tied that pink ribbon to the oar?'],
      palette: ['#a32e67', '#ef5286', '#ff9ea2', '#fff0c4'],
    },
    {
      id: 'star',
      name: ['星屑灯鱼', 'Starfall angler'],
      size: [12, 26],
      note: [
        '头顶的星星是它从逐星海捡来的。涨潮时会眨眼。',
        'It found its star in the Starwake Sea. The little light winks at high tide.',
      ],
      hint: ['海里有颗会眨眼的小星星。', 'A tiny star is winking under the waves.'],
      palette: ['#433074', '#7054c7', '#a28bff', '#ffe989'],
    },
  ];

  function pixel(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), w, h);
  }
  function ellipse(g, c, x, y, w, h) {
    for (let i = -h; i <= h; i++) {
      const r = round(w * Math.sqrt(1 - (i / (h + 0.32)) ** 2));
      pixel(g, c, x - r, y + i, 2 * r + 1);
    }
  }
  function line(g, c, x, y, u, v, size = 1) {
    const n = max(1, abs(u - x), abs(v - y));
    for (let i = 0; i <= n; i++) pixel(g, c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size);
  }
  function glint(g, c, x, y, n = 1) {
    pixel(g, c, x - n, y, 2 * n + 1);
    pixel(g, c, x, y - n, 1, 2 * n + 1);
  }

  // Draw the six silhouettes first, then add a one-pixel contour and markings.
  function fishArt(index, hidden = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 20;
    const g = canvas.getContext('2d');
    const [shadow, base, light, shine] = species[index].palette;
    const eye = index === 3 ? 7 : index === 2 ? 10 : 8;
    const body = (dx, dy, w, h) => (dx * dx) / (w * w) + (dy * dy) / (h * h) <= 1;
    const mask = [];
    for (let y = 1; y < 19; y++)
      for (let x = 1; x < 31; x++) {
        const d = abs(y - 10),
          tail = x >= 19 && d <= 0.74 * (x - 18) && x <= 25 + d * 0.55;
        let c;
        switch (index) {
          case 0:
            if (tail || (x > 9 && x < 19 && d <= 7 && (x + y) % 3)) c = shadow;
            if (body(x - 13, y - 10, 10, 5.8))
              c = y > 12 ? shine : (x + floor(y / 3)) % 6 < 2 ? shadow : y < 8 ? light : base;
            break;
          case 1:
            if (tail || (x > 7 && x < 22 && y > max(1, 9 - (x - 7) * 1.5) && y < 10))
              c = x % 3 ? base : shadow;
            if (body(x - 13, y - 11, 11, 3.7) || (y === 11 && x <= 6))
              c = y > 12 ? shine : y < 11 ? base : light;
            if (x > 13 && x < 20 && y > 13 && y < 17 && x + y > 30) c = shadow;
            break;
          case 2:
            if (x >= 21 && x <= 27 && d <= (x - 20) * 0.55) c = base;
            if (body(x - 14, y - 10, 8.8, 7.4)) c = y > 10 ? shine : (x + 2 * y) % 5 === 0 ? shadow : light;
            if ((x === 10 || x === 15 || x === 19) && (y === 3 || y === 17)) c = base;
            break;
          case 3:
            if (x > 14 && y === round(10 + sin(x * 0.48) * 1.7)) c = shadow;
            if (x > 2 && x <= 20 && d <= 8.5 - abs(x - 12) * 0.83) c = d > 5 ? shadow : x < 10 ? light : base;
            if (body(x - 10, y - 10, 7, 3)) c = base;
            if (c && x < 15 && (x + y * 3) % 7 === 0) c = shine;
            break;
          case 4:
            if (x >= 14 && abs(y - 10 - sin(x * 0.48) * 2) < 2 + (x - 14) * 0.12) c = y < 10 ? base : light;
            if (x >= 15 && abs(y - 13 - sin((x + 5) * 0.4) * 3) < 1.3) c = light;
            if (x >= 11 && x <= 23 && abs(y - 6 + sin((x - 6) * 0.3) * 3) < 1.3) c = shadow;
            if (body(x - 10, y - 10, 7, 4)) c = y > 11 ? shine : y > 8 ? base : light;
            break;
          default:
            if (tail) c = shadow;
            if (body(x - 14, y - 11, 9, 6)) c = y > 13 ? light : y > 10 ? base : shadow;
            if (c && x >= 11 && (x + 3 * y) % 8 === 0) c = shine;
            if ((x === 12 && y <= 6) || (y === 2 && x >= 5 && x <= 12)) c = base;
            if (body(x - 5, y - 3, 2, 2)) c = shine;
        }
        if (c) mask.push([x, y, c]);
      }
    for (const [x, y] of mask) {
      pixel(g, hidden ? '#68858b' : INK, x - 1, y, 3);
      pixel(g, hidden ? '#68858b' : INK, x, y - 1, 1, 3);
    }
    if (!hidden) {
      for (const [x, y, c] of mask) pixel(g, c, x, y);
      const y = index === 1 || index === 5 ? 10 : 9;
      pixel(g, WHITE, eye - 1, y - 1, 4, 4);
      pixel(g, INK, eye - 1, y, 3, 3);
      pixel(g, WHITE, eye, y);
      if (index !== 3) {
        pixel(g, shadow, eye + 5, y + 2, 4, 2);
        pixel(g, light, eye + 6, y + 2, 3);
      }
    }
    return canvas;
  }

  const fish = species.map((_, i) => fishArt(i));
  const unknown = species.map((_, i) => fishArt(i, true));

  function makeHarbor() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    let seed = 13557;
    const rng = (n) => floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const swells = [];
    const sky = g.createLinearGradient(0, 0, 0, 54);
    sky.addColorStop(0, '#0c8df6');
    sky.addColorStop(0.64, '#54d4ff');
    sky.addColorStop(1, '#abf6fa');
    pixel(g, sky, 0, 0, W, 56);
    function cloud(x, y, w) {
      const puffs = [];
      for (let i = -w; i <= w; i += max(3, round(w / 5))) {
        const h = round((w - abs(i)) * 0.21) + rng(5) + 1;
        puffs.push([x + i, y - round(h / 2) - rng(3), h + 3, h]);
      }
      for (const [dx, dy, rx, ry] of puffs) ellipse(g, '#9adaff', dx, dy, rx, ry);
      for (const [dx, dy, rx, ry] of puffs) {
        ellipse(g, '#d6f4ff', dx - 1, dy - 2, rx - 1, ry - 1);
      }
      for (const [dx, dy, rx, ry] of puffs) ellipse(g, WHITE, dx - 2, dy - 4, rx - 2, max(1, ry - 3));
      pixel(g, '#edfaff', x - w - 4, y, w * 2 + 8);
    }
    cloud(51, 27, 44);
    cloud(94, 29, 16);
    cloud(215, 37, 16);
    cloud(315, 29, 48);
    cloud(127, 39, 10);
    for (let x = 0; x < W; x++) {
      const height = round(5 + 4 * sin(x * 0.06) + 2 * cos(x * 0.14) + sin(x * 0.28) + rng(2));
      pixel(g, '#65b7ee', x, 55 - height, 1, height);
      const near = round(3 + 2 * sin(x * 0.04) + 2 * sin(x * 0.15) + rng(2));
      pixel(g, '#4094d9', x, 56 - near, 1, near);
    }
    // Reflected sunlight gets brighter towards the inshore shallows.
    const water = g.createLinearGradient(0, 55, 0, H);
    water.addColorStop(0, '#145dbd');
    water.addColorStop(0.28, '#078ce1');
    water.addColorStop(0.63, '#06b5e4');
    water.addColorStop(1, '#29d3c9');
    pixel(g, water, 0, 55, W, H - 55);
    for (let i = 0; i < 1560; i++) {
      const x = rng(W),
        y = 55 + rng(73),
        w = rng(10) + 1;
      const path = abs(x - 128 + sin(y * 1.5) * 7) < (y - 50) * 0.6 + 5;
      pixel(g, path && rng(3) ? '#eaffffbb' : rng(2) ? '#146ece50' : '#8dfff959', x, y, w);
      if (!rng(5) && (x > 112 || y > 65) && (x + w < 235 || y > 75))
        swells.push([x, y, w, rng(40) / 6, path]);
    }

    function shrub(x, y, r) {
      ellipse(g, '#134469', x, y, r, r);
      ellipse(g, '#10836d', x - 1, y - 1, r - 1, r - 1);
      ellipse(g, '#65c443', x - 1, y - 3, r - 2, r - 2);
      for (let i = 0; i < r * 2; i++)
        pixel(g, rng(2) ? '#9bdc35' : '#d5ef47', x - rng(r), y - rng(r - 1) - 2, 2);
    }
    function house(x, y, w, h, red = false) {
      const roof = red ? '#ec6640' : '#1476cd';
      const dark = red ? '#a63739' : '#194e9d';
      pixel(g, '#b7d5e5', x, y - h, w, h);
      pixel(g, '#fff9dc', x, y - h, w - 4, h);
      for (let k = 0; k < 6; k++) {
        pixel(g, dark, x - 2 + k, y - h - k, w + 4 - k * 2);
        if (k) pixel(g, roof, x - 2 + k, y - h - k, w - k * 2);
      }
      pixel(g, red ? '#ffb04d' : '#70e4ff', x + 3, y - h - 5, w - 7);
      for (let i = 1; i < w - 3; i += 5) {
        pixel(g, '#18508a', x + i, y - h + 2, 3, 4);
        pixel(g, '#81d8f9', x + i + 1, y - h + 2, 1, 3);
        if (h > 11) pixel(g, '#236195', x + i, y - 5, 3, 4);
      }
      pixel(g, '#e57a46', x + 3, y - 3, 3);
    }
    function light(x, y) {
      for (let i = 0; i < 30; i++) {
        const r = 8 - floor(i / 11),
          red = i < 4 || (i > 12 && i < 21);
        pixel(g, '#354669', x - r, y - i, r * 2 + 1);
        pixel(g, red ? '#be3a39' : '#a9c9dd', x - r + 1, y - i, 2 * r - 1);
        pixel(g, red ? '#fc6741' : '#fff5d6', x - r + 1, y - i, 2 * r - 5);
        pixel(g, red ? '#ffa245' : WHITE, x - r + 2, y - i, 2);
      }
      pixel(g, INK, x - 3, y - 7, 4, 8);
      pixel(g, '#ffbd3d', x, y - 4);
      pixel(g, INK, x - 2, y - 17, 3, 4);
      pixel(g, INK, x - 2, y - 26, 3, 4);
      pixel(g, '#294160', x - 9, y - 31, 19, 3);
      pixel(g, '#e16d47', x - 9, y - 31, 19);
      pixel(g, INK, x - 6, y - 40, 13, 9);
      pixel(g, '#ffaf35', x - 5, y - 39, 11, 8);
      pixel(g, '#fff785', x - 4, y - 39, 5, 8);
      pixel(g, WHITE, x - 3, y - 38, 2, 5);
      pixel(g, INK, x - 9, y - 34, 19);
      for (const a of [-9, -5, 0, 5, 9]) pixel(g, INK, x + a, y - 34, 1, 4);
      for (let i = 0; i < 7; i++) {
        pixel(g, '#8c3547', x - 8 + i, y - 40 - i, 17 - 2 * i);
        if (i) pixel(g, '#fc5b38', x - 7 + i, y - 40 - i, 11 - i);
      }
      pixel(g, INK, x, y - 51, 1, 5);
      pixel(g, '#ffb432', x - 1, y - 50, 3, 2);
    }
    for (let i = 0; i < 24; i++) shrub(rng(104), 38 + rng(13), 4 + rng(5));
    for (let i = 0; i < 8; i++) house(-6 + 14 * i, 51 + rng(4), 14 + rng(7), 10 + rng(10), i === 3);
    for (let i = 0; i < 8; i++) shrub(rng(105), 53, 4 + rng(4));
    for (let i = 0; i < 6; i++) house(-9 + 18 * i, 61, 18, 9 + rng(5), i === 0);
    pixel(g, '#294976', 0, 60, 111, 4);
    pixel(g, '#ffdf9d', 0, 59, 112);
    for (let x = 0; x < 114; x += 7) pixel(g, '#6482a2', x, 61, 5, 2);
    for (let x = 0; x < 110; x += 4) pixel(g, '#203e843f', x, 64, 3, 3 + rng(10));
    for (let x = 237; x < W; x++) {
      const top = round(70 - 23 * min(1, (x - 237) / 55) + sin(x * 0.21) * 2 + rng(3));
      const base = 71 + round(sin(x * 0.11) * 2);
      const shade = cos(x * 0.37 + top * 0.06);
      pixel(g, shade > 0.4 ? '#ffca79' : shade > -0.4 ? '#cf905e' : '#755c70', x, top, 1, base - top + 2);
      pixel(g, '#6ac632', x, top - 3, 1, 6);
      pixel(g, '#caeb41', x, top - 3, 1, 2);
      pixel(g, '#ccfff9', x, base, 1, 2 + rng(2));
      pixel(g, '#12549044', x, base + 4, 2, rng(8));
    }
    for (let i = 0; i < 18; i++) shrub(261 + rng(92), 47 + rng(6), 4 + rng(4));
    light(289, 55);
    house(311, 50, 24, 12, true);
    house(327, 53, 23, 12, true);
    for (const x of [265, 276, 301, 347]) shrub(x, 52, 6);
    for (let i = 0; i < 45; i++) {
      const x = 261 + rng(87);
      if (abs(x - 289) > 9) pixel(g, rng(2) ? '#fff299' : '#ff9280', x, 51 + rng(5), 2);
    }
    return { canvas, swells };
  }

  function boat(g, x, y, scale) {
    g.save();
    g.translate(round(x), round(y));
    g.scale(scale, scale);
    pixel(g, '#0b5088', -7, 0, 16, 2);
    pixel(g, '#ec4f39', -8, -1, 18, 2);
    pixel(g, WHITE, -8, -2, 18);
    pixel(g, INK, 0, -18, 1, 16);
    pixel(g, '#e84d3a', -4, -17, 4, 2);
    for (let i = 1; i <= 12; i++) {
      const w = round(i * 0.6);
      pixel(g, WHITE, -w, -16 + i, w);
      pixel(g, '#b2dfff', 1, -16 + i, w);
      pixel(g, WHITE, 2, -16 + i, max(0, w - 2));
    }
    pixel(g, '#a9ffff', -9, 2, 19);
    pixel(g, '#ffffffcc', -5, 4, 6);
    g.restore();
  }

  function pier(g) {
    for (let i = 0; i <= 4; i++) {
      const y = 109 + i * 5;
      pixel(g, '#472d39', 0, y, 54 + i * 3, 6);
      pixel(g, '#c27842', 0, y, 53 + i * 3, 4);
      pixel(g, '#f2b45d', 0, y, 53 + i * 3);
      pixel(g, '#854e38', 6 + i * 4, y + 2, 13);
      pixel(g, '#854e38', 48 + i * 3, y + 2, 2);
    }
    for (const x of [6, 44]) {
      pixel(g, '#572f31', x, 96, 11, 21);
      pixel(g, '#aa6136', x + 1, 96, 7, 20);
      pixel(g, '#e18b43', x + 1, 96, 2, 19);
      ellipse(g, '#6c3a31', x + 5, 96, 5, 2);
      ellipse(g, '#efb261', x + 5, 95, 4, 2);
      pixel(g, '#a7673e', x + 4, 95, 3);
      pixel(g, '#fcd389', x - 1, 100, 13, 2);
      pixel(g, '#ffd690', x - 1, 103, 13);
    }
    for (let i = 15; i < 44; i++) pixel(g, '#ffe09a', i, 101 + 4 * sin(((i - 15) / 29) * Math.PI), 1, 2);
  }
  function scene(g, map, t, state, elapsed, caught) {
    g.drawImage(map.canvas, 0, 0);
    for (const [x, y, w, p, bright] of map.swells) {
      const s = sin(t * 2.2 + p);
      if (s > 0) pixel(g, bright ? '#eaffff' : '#e6fffd77', x + s * 3, y, w);
      if (s > 0.92 && (bright || w > 9)) glint(g, WHITE, x + 4, y, 1);
    }
    for (const [x, y] of [
      [156, 13],
      [176, 20],
      [149, 26],
    ]) {
      const a = round(x + sin(t * 0.34) * 12),
        b = round(y + sin(t * 0.8 + x) * 2);
      const tip = round(2 * sin(t * 2.3 + x));
      for (const side of [-1, 1]) {
        line(g, '#22659b', a, b, a + side * 2, b - 2);
        line(g, '#22659b', a + side * 2, b - 2, a + side * 5, b - 1 + tip);
      }
    }
    boat(g, 233 + sin(t * 0.13) * 7, 60 + sin(t * 2.1), 0.6);
    boat(g, 69 + sin(t * 0.14) * 11, 77 + sin(t * 1.7), 1);
    for (let i = 0; i < 3; i++) {
      const x = (260 + 30 * i - t * 11 + W * 100) % W;
      const y = 105 + 8 * sin(t * 1.4 + i);
      ellipse(g, '#055e994a', x, y, 7, 2);
      pixel(g, '#055e994a', x + 7, y + sin(t * 6), 3, 3);
    }
    pier(g);
    const angle = state === 'cast' && elapsed < 0.4 ? -sin(elapsed * 7.85) * 22 : state === 'bite' ? 4 : 0;
    const tip = 58 + round(angle + sin(2 * t));
    // A slightly bowed bamboo rod with a brass spinning reel.
    const rodY = (x) => round(140 + ((tip - 140) * x) / 139 - 9 * sin((x * Math.PI) / 139));
    for (let x = 0; x <= 139; x++) {
      const w = x < 39 ? 10 : x < 86 ? 6 : x < 115 ? 4 : 3;
      const y = rodY(x);
      pixel(g, INK, x, y, 1, w);
      pixel(g, x % 22 < 4 ? '#ad363a' : x < 39 ? '#885038' : '#d98a41', x, y + 1, 1, w - 2);
      if (w > 3) pixel(g, x % 22 < 4 ? '#ff8a58' : '#ffd268', x, y + 1);
      if (x > 38 && x % 22 === 1) pixel(g, INK, x, y + w, 2, 2);
    }
    ellipse(g, INK, 39, 117, 7, 7);
    ellipse(g, '#e89540', 39, 117, 6, 6);
    ellipse(g, INK, 39, 117, 4, 4);
    ellipse(g, '#60a6b5', 39, 117, 3, 3);
    pixel(g, WHITE, 37, 115, 2);
    line(g, INK, 39, 117, 46, 123, 2);
    pixel(g, '#693836', 45, 121, 6, 5);
    const bite = state === 'bite',
      casting = state === 'cast' && elapsed < 0.4;
    const lift = casting ? sin(elapsed * 7.85) * 29 : 0;
    const x = round(182 + 2 * sin(t * 1.4)),
      y = round(94 + sin(t * 3) + (bite ? 5 : 0) - lift);
    for (let i = 0; i <= y - tip; i++) {
      const k = i / (y - tip),
        u = x - (x - 139) * (1 - k) ** 1.9;
      line(g, '#ecfffcbb', u, tip + i, x - (x - 139) * max(0, 1 - k - 1 / (y - tip)) ** 1.9, tip + i + 1);
    }
    if (!casting) {
      for (let i = 0; i < 2; i++) {
        const w = 7 + floor((t * (bite ? 10 : 4) + i * 6) % 12);
        pixel(g, '#c0fff9', x - w, y + 3, 6);
        pixel(g, '#eafffe', x + w - 6, y + 2, 6);
        pixel(g, '#efffff', x - w / 3, y + 4, w);
      }
      ellipse(g, '#004c938c', x, y + 1, 6, 2);
    }
    ellipse(g, INK, x, y - 2, 4, 4);
    ellipse(g, '#e23533', x, y - 2, 3, 3);
    pixel(g, '#ff6636', x, y - 9, 1, 5);
    pixel(g, WHITE, x - 3, y - 2, 7, 2);
    pixel(g, WHITE, x - 2, y - 4, 2);
    if (bite) {
      const top = y - 36 + round(1.6 * sin(t * 6));
      ellipse(g, INK, x, top + 9, 10, 10);
      ellipse(g, '#ffd451', x, top + 9, 8, 8);
      pixel(g, INK, x - 1, top + 3, 3, 8);
      pixel(g, INK, x - 1, top + 13, 3, 3);
      for (const n of [-1, 1]) {
        line(g, WHITE, x + n * 6, y - 5, x + n * 11, y - 11, 2);
        pixel(g, WHITE, x + 14 * n, y - 7, 2, 2);
      }
    }
    if (state === 'caught' && elapsed < 1.35) {
      const h = min(1, elapsed / 0.38);
      const cx = round(x - 36 * h),
        cy = round(y - 47 * h - 14 * sin(h * Math.PI) + sin(t * 4));
      g.drawImage(fish[caught], cx - 24, cy - 15, 48, 30);
      glint(g, '#fff583', cx - 25, cy - 3, 3);
      glint(g, WHITE, cx + 9, cy - 18, 2);
      glint(g, WHITE, cx + 24, cy + 6, 2);
    }
  }

  // Only the known species and positive measurements are read from storage.
  let memory;
  function readBook() {
    if (memory) return memory;
    const parsed = window.site?.read(storeKey, {}) || {};
    const book = {};
    for (const { id, size } of species) {
      const data = parsed[id];
      if (
        data &&
        Number.isSafeInteger(data.count) &&
        data.count > 0 &&
        Number.isInteger(data.best) &&
        data.best >= size[0] &&
        data.best <= size[1]
      ) {
        book[id] = { count: data.count, best: data.best };
      }
    }
    return book;
  }

  let harbor;
  window.Fishing = class Fishing {
    constructor(
      container,
      { lang = 'zh', motion = () => true, complete = () => {}, close = () => {}, chime = () => {} } = {},
    ) {
      const en = lang === 'en',
        t = (zh, english) => (en ? english : zh);
      const label = (pair) => pair[en ? 1 : 0];
      const guide = readBook();
      const count = () => Object.keys(guide).length;
      const el = (this.el = document.createElement('section'));
      el.className = 'tide';
      el.lang = en ? 'en' : 'zh-CN';
      el.setAttribute('aria-label', t('潮汐垂钓', 'Tide fishing'));
      el.innerHTML =
        '<button class="tide-view" type="button" tabindex="-1">' +
        '<canvas width="348" height="128"></canvas>' +
        '<span class="tide-timer" aria-hidden="true"></span>' +
        '</button>' +
        '<div class="tide-play">' +
        '<div role="status" aria-live="polite" aria-atomic="true"><strong></strong><p></p></div>' +
        '<button type="button" class="tide-cast" aria-keyshortcuts="Space"><span></span><kbd>' +
        t('空格', 'Space') +
        '</kbd></button>' +
        '</div>' +
        '<div class="tide-heading"><h3>' +
        t('风铃港鱼谱', 'Bellport field guide') +
        '</h3><b></b>' +
        '<button type="button" class="tide-back">' +
        t('收竿离开', 'Leave pier') +
        '</button></div>' +
        '<div class="tide-index" role="group" aria-label="' +
        t('查看鱼种', 'Inspect species') +
        '"></div>' +
        '<div class="tide-page" aria-live="polite"><div><strong></strong><span></span></div><p></p></div>';
      container.replaceChildren(el);
      const find = (selector) => el.querySelector(selector);
      const canvas = find('.tide-view canvas'),
        g = canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      harbor ??= makeHarbor();
      const eventScope = (this.events = new AbortController());
      const listen = (node, event, fn) => node.addEventListener(event, fn, { signal: eventScope.signal });
      let state = 'idle',
        selected = species.findIndex((s) => guide[s.id]),
        caught = -1;
      let clock = 0,
        start = 0,
        last = 0,
        limit = 0,
        nextDraw = 0;
      const buttons = species.map((item, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const slot = document.createElement('canvas');
        slot.width = 32;
        slot.height = 20;
        btn.append(slot);
        find('.tide-index').append(btn);
        listen(btn, 'click', () => {
          selected = i;
          album();
          chime('tap');
        });
        return btn;
      });
      function album() {
        find('.tide-heading b').textContent = count() + ' / ' + species.length;
        species.forEach(({ id, name }, i) => {
          const btn = buttons[i],
            known = !!guide[id];
          btn.setAttribute('aria-pressed', String(i === selected));
          btn.setAttribute(
            'aria-label',
            known ? label(name) : t('未发现的鱼种 ', 'Unknown species ') + (i + 1),
          );
          btn.dataset.known = String(known);
          const ctx = btn.firstChild.getContext('2d');
          ctx.clearRect(0, 0, 32, 20);
          ctx.drawImage(known ? fish[i] : unknown[i], 0, 0);
        });
        const item = species[selected],
          record = item && guide[item.id];
        find('.tide-page strong').textContent = record
          ? label(item.name)
          : item
            ? t('未发现的鱼种', 'Unknown species')
            : t('渔夫的笔记', 'A fisher’s notes');
        find('.tide-page span').textContent = record
          ? t('钓获 ' + record.count + ' 条 · 最长 ', 'Caught ' + record.count + ' · Best ') +
            record.best +
            ' cm'
          : '';
        find('.tide-page p').textContent = item
          ? label(record ? item.note : item.hint)
          : t(
              '港里有六种鱼。点一点剪影，听听它们的传闻。',
              'Six species live in this harbor. Pick a silhouette for a clue.',
            );
      }
      function status(mode, title, line, action) {
        state = el.dataset.phase = mode;
        start = clock;
        find('.tide-play strong').textContent = title;
        find('.tide-play p').textContent = line;
        find('.tide-cast span').textContent = action;
        find('.tide-view').setAttribute('aria-label', action);
        nextDraw = 0;
      }
      function collect() {
        // Always offer a new discovery until the guide is complete.
        const missing = species.filter((s) => !guide[s.id]);
        const pool = missing.length ? missing : species;
        const item = pool[floor(Math.random() * pool.length)];
        const [low, high] = item.size;
        const size = low + floor(Math.random() * (high - low + 1));
        const old = guide[item.id];
        guide[item.id] = { count: (old?.count || 0) + 1, best: max(old?.best || 0, size) };
        memory = window.site?.write(storeKey, guide) ? undefined : guide;
        selected = caught = species.indexOf(item);
        album();
        const note =
          !old && count() === species.length
            ? t('六种鱼都集齐了！', 'Field guide complete!')
            : !old
              ? t('鱼谱里多了一页。', 'New field guide entry.')
              : size > old.best
                ? t('刷新了长度纪录！', 'A new length record!')
                : t('小鱼又游回海里了。', 'Back into the sea it goes.');
        status('caught', label(item.name) + ' · ' + size + ' cm', note, t('再抛一竿', 'Cast again'));
        chime('win');
        complete(count());
      }
      const reel = t('收竿', 'Reel in');
      function act() {
        if (state === 'bite') return collect();
        if (state === 'cast') {
          find('.tide-play strong').textContent = t('再等一等……', 'Wait for a bite…');
          return;
        }
        status(
          'cast',
          t('浮漂轻轻晃动……', 'Watching the float…'),
          t('等「!」出现再收竿。', 'Reel in when you see the !'),
          reel,
        );
        limit = 1.1 + Math.random() * 1.6;
        chime('tap');
      }
      const update = (now) => {
        if (eventScope.signal.aborted) return;
        const animate = motion();
        const dt = last ? min((now - last) / 1000, 0.1) : 0;
        last = now;
        if (!document.hidden) clock += dt;
        if (state === 'cast' && clock - start >= limit) {
          status('bite', t('咬钩了！', 'A bite!'), t('现在收竿！', 'Reel it in now!'), reel + '!');
          limit = animate ? 2.75 : 7;
          chime('tap');
        }
        if (state === 'bite') {
          const remaining = 1 - (clock - start) / limit;
          find('.tide-timer').style.transform = 'scaleX(' + max(0, remaining) + ')';
          if (remaining <= 0)
            status(
              'miss',
              t('鱼溜走了。', 'It got away.'),
              t('没关系，再试一次吧。', 'Try another cast.'),
              t('再抛一竿', 'Cast again'),
            );
        }
        if (now >= nextDraw) {
          const age = clock - start;
          scene(g, harbor, animate ? clock : 0, state, animate ? age : 0.6, caught);
          nextDraw = animate ? now + 1000 / 30 : Infinity;
        }
        if (!eventScope.signal.aborted) this.frame = requestAnimationFrame(update);
      };
      listen(find('.tide-view'), 'click', act);
      listen(find('.tide-cast'), 'click', act);
      listen(find('.tide-back'), 'click', () => close());
      listen(window, 'keydown', (e) => {
        if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.code !== 'Space') return;
        if (
          e.target.matches?.(
            'input, textarea, select, [contenteditable=true], .tide-index button, .tide-back',
          )
        )
          return;
        if (e.target.closest?.('button,a') && !el.contains(e.target)) return;
        e.preventDefault();
        if (!e.repeat) act();
      });
      album();
      status(
        'idle',
        t('今天会钓到什么？', 'What will bite today?'),
        t('抛竿后，看到「!」就收竿。', 'Cast, then reel in when the ! appears.'),
        t('抛竿', 'Cast line'),
      );
      update(performance.now());
    }

    destroy() {
      cancelAnimationFrame(this.frame);
      this.events.abort();
      this.el.remove();
    }
  };
  window.Fishing.guide = () => {
    const book = readBook();
    return species.map(({ id, name, size }) => ({ id, name, size, record: book[id] }));
  };
})();
