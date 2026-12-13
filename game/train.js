// Window seat on the Bellport Line. Landscape strips tile in world space;
// the cabin, its moving straps and reflections are independent foreground layers.
(() => {
  'use strict';
  const H = 218,
    L = 624,
    PI = Math.PI,
    TAU = 2 * PI;
  const { sin, cos, round, floor, abs, min, max } = Math;
  const ink = '#141c37',
    wine = '#532f45',
    wood = '#9e5842',
    gold = '#ffca61',
    milk = '#fff2c2';
  const make = (w, h = H) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  };
  const random = (seed) => (n) =>
    (((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) * n) / 4294967296) | 0;
  const mix = (a, b, q) => {
    const parse = (v) => Number.parseInt(v.slice(1), 16);
    const u = parse(a),
      v = parse(b);
    const channels = [16, 8, 0].map((s) => round(((u >> s) & 255) * (1 - q) + ((v >> s) & 255) * q));
    return 'rgb(' + channels.join(',') + ')';
  };
  function brush(g) {
    function r(c, x, y, w = 1, h = 1) {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), round(w), round(h));
    }
    function ln(c, x, y, X, Y, s = 1) {
      const n = max(1, abs(X - x), abs(Y - y));
      for (let j = 0; j <= n; j++) r(c, x + ((X - x) * j) / n, y + ((Y - y) * j) / n, s, s);
    }
    function oval(c, x, y, w, h) {
      for (let j = -h; j <= h; j++) {
        const dx = round(w * Math.sqrt(max(0, 1 - (j * j) / (h + 0.35) ** 2)));
        r(c, x - dx, y + j, 2 * dx + 1);
      }
    }
    function glow(c, x, y, s, a = 0.65) {
      const f = g.createRadialGradient(x, y, 0, x, y, s);
      f.addColorStop(0, c);
      f.addColorStop(1, c + '00');
      g.globalAlpha = a;
      r(f, x - s, y - s, s * 2, s * 2);
      g.globalAlpha = 1;
    }
    function wash(c, d, y, h, w = L) {
      for (let i = 0; i < h; i += 2) r(mix(c, d, i / h), 0, y + i, w, 2);
    }
    return { g, r, ln, oval, glow, wash };
  }
  const daySky = [
    ['#1a74cf', '#9ae7fa', '#ffe7b7'],
    ['#2279ae', '#9adcdc', '#ffedb7'],
    ['#256abe', '#90dbfd', '#ffefca'],
    ['#6a88ce', '#ffbfd2', '#ffefcf'],
    ['#342d7e', '#dd69be', '#ffae6c'],
  ];
  function scene(w, id, hour) {
    const night = hour === 2,
      sunset = hour === 1,
      neon = id === 4,
      snow = id === 3,
      cold = snow || neon;
    const light = night || neon;
    const sky = make(w),
      clouds = make(L),
      far = make(L),
      land = make(L),
      middle = make(L),
      near = make(L);
    const [a, b, c] = night
      ? ['#111333', '#293c7e', '#8a83c1']
      : sunset
        ? ['#774493', '#f4879a', '#ffe3a1']
        : daySky[id];
    const sun = night ? '#ffeaa7' : '#fffad2';
    const sx = round(w * 0.29),
      sy = night ? 62 : sunset ? 91 : 68;
    const rnd = random(2551 + id * 657);
    const foliage = night
      ? ['#172448', '#233969', '#316580', '#65a3ac']
      : snow
        ? ['#213960', '#45729a', '#b4d6f1', '#fff8ed']
        : sunset
          ? ['#482e59', '#884054', '#d5793c', '#ffd363']
          : ['#163c55', '#167363', '#56aa50', '#bdd955'];
    const [deep, pine, leaf, lime] = foliage;
    const rock = night ? ['#202447', '#404674', '#595b8f'] : ['#4b405a', '#997476', '#e5b281'];
    {
      const { r, oval, wash, glow } = brush(sky);
      wash(a, b, 0, 85, w);
      wash(b, c, 85, 39, w);
      r(c, 0, 122, w, 96);
      if (night || neon) {
        for (let i = 0; i < 106; i++) r(i % 4 ? '#fffccf' : '#95aafb', rnd(w), 19 + rnd(71), 1, 1);
      }
      glow(sun, sx, sy, 37, 0.65);
      oval(sun, sx, sy, night ? 12 : 14, night ? 12 : 14);
      if (night) oval(mix(a, b, (sy - 5) / 85), sx - 5, sy - 4, 11, 11);
      const colors = night
        ? ['#3b4375', '#224064']
        : sunset
          ? ['#d86d74', '#893b69']
          : neon
            ? ['#e987ac', '#62407b']
            : snow
              ? ['#a4badf', '#526394']
              : ['#43b3d1', '#1a63a5'];
      wash(colors[0], colors[1], 120, 85, w);
      for (let i = 0; i < w * 1.4; i++) {
        const x = rnd(w),
          y = 121 + rnd(58),
          glint = abs(x - sx) < rnd(30) + 4;
        r(glint ? sun + 'ad' : i % 3 ? '#f1fff53b' : '#26296f35', x, y, 1 + rnd(10));
      }
    }
    {
      const { oval, r } = brush(clouds);
      for (let j = 0; j < 12; j++) {
        const x = 23 + rnd(L - 76),
          y = 45 + rnd(51);
        const shade = night ? '#3a4174' : sunset ? '#ab5682' : neon ? '#cc639e' : '#94c9ed';
        for (let k = 0; k < 11; k++) {
          const z = x + 5 * k,
            u = round(sin(k * 0.32) * (6 + rnd(13)));
          oval(shade, z, y - u / 2, 9, 4 + floor(u / 2));
          oval(
            night ? '#666397' : sunset ? '#ffb381' : neon ? '#f498ac' : '#eaf8ff',
            z - 2,
            y - 2 - u / 2,
            8,
            3 + floor(u / 2),
          );
        }
        r(night ? '#615991' : '#fff8d8', x - 15, y + 5, 28 + rnd(40));
      }
    }
    {
      const { r, oval } = brush(far);
      const shades = night
        ? ['#474873', '#323e6c', '#26355b']
        : sunset
          ? ['#c3788d', '#974c75', '#633663']
          : cold
            ? ['#aea2c9', '#756db1', '#424486']
            : ['#7ab4d4', '#4888b4', '#226398'];
      for (let k = 0; k < 3; k++)
        for (let x = 0; x < L; x++) {
          const u = (x * TAU) / L;
          const crest =
            sin(u * (2 + k) + k * 1.4) * 0.5 +
            cos(u * (7 + k) + k) * 0.28 +
            sin(u * 17) * 0.1 +
            sin(u * 39) * 0.04;
          const top = round(102 + k * 8 - (id === 0 ? 10 : id === 1 ? 20 : 37) * (0.65 + crest) - rnd(2));
          const col = id === 1 ? [shades[0], '#347789', deep][k] : shades[k];
          r(col, x, top, 1, 128 - top);
          if ((snow || id === 2) && top < 78 + k * 7)
            r(
              night ? '#afaedf' : '#fff3e8',
              x,
              top,
              1,
              round((78 + k * 7 - top) * 0.56 + 3 * sin(x * 0.21) + rnd(4)),
            );
          if (x % 6 === 1) r(night ? '#ffc681' : shades[1], x, 120 + rnd(4), 2);
        }
      if (neon)
        for (let x = 0; x < L; x += 5 + rnd(12)) {
          const h = 22 + rnd(52);
          r(night ? '#27264f' : '#533d81', x, 124 - h, 13, h);
          for (let j = 0; j < h - 4; j += 5)
            for (let i = 2; i < 11; i += 4)
              if (rnd(3)) r(j % 2 ? '#ee8ec9' : '#86b8ff', x + i, 126 - h + j, 2, 2);
          if (h > 55) r('#ff9bcf', x + 6, 110 - h, 1, 14);
        }
      if (id === 1) for (let x = 0; x < L; x += 9) oval(pine, x, 116 - rnd(18), 10 + rnd(4), 10 + rnd(8));
    }
    function fir(d, x, y, size) {
      const { r, ln } = d;
      r(deep, x - 1, y - size, 3, size);
      for (let i = 0; i < 3; i++) {
        const y0 = y - size + floor(i * size * 0.18),
          h = floor(size * 0.45);
        for (let j = 0; j < h; j++) {
          const q = round(j * 0.44) + rnd(2);
          r(deep, x - q, y0 + j, 2 * q + 1);
          r(pine, x - q + 1, y0 + j, q);
          if (j % 6 < 3 || snow) r(leaf, x - q, y0 + j, q + 1);
          if (j % 3 === 1 || snow) r(lime, x - q, y0 + j, 1 + rnd(3));
          if (snow && j === h - 4) ln('#d5e3ff', x - q + 1, y0 + j, x + q - 1, y0 + j - 2);
        }
      }
    }
    function house(d, x, y, scale = 1) {
      const { r, ln } = d;
      const w = round(29 * scale),
        h = round(19 * scale);
      r(ink, x - 1, y - h, w + 2, h + 1);
      r(night ? '#764f65' : '#ffe7ae', x, y - h + 1, w - 8, h - 1);
      r(night ? '#493649' : '#cd8463', x + w - 8, y - h + 1, 8, h - 1);
      r(rock[0], x + w - 7, y - h - 9, 4, 10);
      r(ink, x + w - 8, y - h - 11, 6, 2);
      for (let i = 0; i < 10; i++) {
        r(i === 0 ? ink : i % 3 ? wine : '#d24539', x + i - 4, y - h - i, w + 8 - 2 * i);
        if (snow && i > 4) r('#fbf9ed', x + i - 4, y - h - i, w + 8 - 2 * i);
      }
      ln(snow ? '#fffcec' : gold, x - 3, y - h - 1, x + 5, y - h - 9);
      for (let i = 3; i < w - 10; i += 8) {
        r(ink, x + i - 1, y - h + 4, 6, 8);
        r(light || snow ? '#ffb354' : '#4487a9', x + i, y - h + 5, 4, 6);
        r(light || snow ? milk : '#9cdde3', x + i, y - h + 5, 1, 5);
      }
      r(ink, x + w - 8, y - 11, 5, 11);
      r(gold, x + w - 7, y - 7);
    }
    {
      const d = brush(land),
        { r, ln, oval, glow } = d;
      if (id === 0) {
        for (const [x, y] of [
          [75, 129],
          [122, 142],
          [487, 131],
        ]) {
          r(ink, x, y, 22, 2);
          r(wood, x + 3, y + 2, 16, 1);
          r(ink, x + 10, y - 17, 1, 17);
          for (let j = 1; j < 15; j++) r(sun, x + 9 - j * 0.57, y - 16 + j, max(1, j * 0.62));
          for (let j = 1; j < 11; j++) r('#ff9a43', x + 11, y - 13 + j, max(1, j * 0.61));
          r('#ef5745', x + 11, y - 17, 6, 2);
        }
        for (let x = 186; x < 403; x++) {
          const h = round(37 * Math.pow(sin((PI * (x - 186)) / 217), 0.64) + 4 * sin(x / 9)) + rnd(3);
          const y = 142 - h;
          r(rock[0], x, y, 1, max(0, h));
          r(rock[1], x, y, 1, max(0, h / 2 + 4 * sin(x * 0.3)));
          r(pine, x, y - 5, 1, 10 + rnd(3));
          r(lime, x, y - 6, 1, 4);
          if (x % 4) r('#c6fffe', x - rnd(9), 143 + rnd(6), 1 + rnd(6));
        }
        for (const x of [240, 250, 254, 282, 324, 337, 352]) fir(d, x, 122, x % 3 ? 37 : 48);
        house(d, 225, 126, 0.8);
        house(d, 320, 120, 0.8);
        house(d, 344, 134, 0.62);
        const x = 281;
        for (let j = 0; j < 52; j++) {
          const h = 8 + floor(j / 12),
            stripe = (j > 10 && j < 20) || (j >= 35 && j < 44);
          r(ink, x - h, 58 + j, 2 * h + 1);
          r(stripe ? '#aa3644' : '#a8aec3', x - h + 1, 58 + j, 2 * h - 1);
          r(stripe ? '#fa5745' : milk, x - h + 1, 58 + j, h + 4);
        }
        for (let j = 0; j < 10; j++) r(j < 3 ? ink : '#f04f32', x - j, 39 + j, 2 * j + 1);
        r(ink, x - 10, 48, 21, 11);
        r('#ffca53', x - 7, 49, 15, 8);
        r(milk, x - 3, 50, 7, 6);
        for (const k of [-5, 4]) r(wine, x + k, 49, 1, 8);
        r(ink, x - 13, 57, 27, 2);
        r(ink, x - 2, 98, 5, 12);
        r(ink, x - 1, 84, 4, 5);
        if (light || sunset) glow('#ffb858', x, 53, 34, 0.86);
      } else if (neon) {
        const lights = ['#5fffe9', '#fc637f', '#fb8de7', '#ffbf56'];
        for (let x = 0; x < L;) {
          const wide = 13 + rnd(26),
            base = 146,
            top = 45 + rnd(63),
            color = lights[rnd(4)];
          r(ink, x, top, wide, base - top);
          r('#242952', x + 3, top, wide - 4, base - top);
          r('#34316b', x + 2, top + 2, wide - 4, 6);
          r(color, x + 2, top, wide - 3, 2);
          r(color, x + 2, top + 3, 1, base - top - 4);
          for (let y = top + 9; y < base - 1; y += 6)
            for (let j = 6; j < wide - 2; j += 5) if (rnd(4)) r(rnd(4) ? '#516596' : color, x + j, y, 3, 3);
          if (wide > 22) {
            r(ink, x + 7, top + 3, 11, 27);
            r(color, x + 8, top + 4, 9, 25);
            r(wine, x + 9, top + 5, 7, 23);
            for (let j = 0; j < 3; j++) {
              r(color, x + 10, top + 7 + j * 7, 5, 1);
              r(color, x + 11 + rnd(3), top + 6 + j * 7, 1, 5);
              r(color, x + 11, top + 10 + j * 7, 4);
            }
          }
          x += wide + 1;
        }
        for (const dx of [-1, 1]) {
          ln('#ff89b9', 278 + dx * 16, 133, 278, 36, 2);
          ln('#f03d76', 278 + dx * 19, 133, 278, 38);
        }
        r('#eb1987', 277, 20, 2, 105);
        r(milk, 277, 20, 2, 3);
        for (const y of [48, 67, 91]) {
          r(ink, 266, y, 24, 9);
          r('#75f0ff', 267, y + 2, 22, 4);
          r('#fc5584', 263, y + 7, 30);
        }
        glow('#ff71aa', 278, 42, 24, 0.6);
        r('#121c39', 0, 136, L, 11);
        r('#f674a8', 0, 137, L, 2);
      } else {
        for (let x = 0; x < L; x += 7) if (id !== 2 || x > 390) fir(d, x, 132, 24 + rnd(snow ? 51 : 40));
        if (id === 1) {
          for (let x = 0; x < L; x += 22) if (x < 162 || x > 362) fir(d, x, 131, 64 + rnd(31));
          house(d, 194, 131, 1.1);
          house(d, 249, 131, 1.45);
          house(d, 312, 131, 1);
          r(wood, 137, 136, 245, 2);
          for (let x = 140; x < 380; x += 17) r('#634149', x, 136, 2, 9);
        }
        if (snow) {
          r('#ccd9f6', 0, 128, L, 30);
          for (let x = 18; x < L; x += 43) house(d, x, 134, 0.7 + rnd(5) * 0.11);
          for (let x = 0; x < L; x += 5) oval('#fff8f8', x, 139 + rnd(4), 9, 5);
          ln(ink, 44, 43, 430, 83);
          for (const x of [98, 206, 346]) {
            const y = 43 + ((x - 44) * 40) / 386;
            r(ink, x, y, 1, 6);
            r(ink, x - 9, y + 6, 19, 14);
            r('#ed535a', x - 8, y + 7, 17, 12);
            r('#c6f0ff', x - 7, y + 8, 15, 6);
            r(ink, x - 1, y + 7, 2, 7);
          }
        }
        if (id === 2) {
          for (let x = 0; x < L; x += 48) {
            r(rock[0], x, 106, 7, 39);
            r(rock[2], x, 106, 3, 39);
            r(rock[1], x - 2, 135, 11, 12);
            for (let j = 0; j < 42; j++) {
              const h = round(23 - Math.sqrt(441 - (j - 21) ** 2)),
                y = 108;
              r(rock[1], x + 7 + j, y, 1, h + 3);
              r(rock[2], x + 7 + j, y + h, 1, 2);
            }
          }
          r(rock[0], 0, 103, L, 5);
          r(rock[2], 0, 104, L, 2);
          for (let x = 2; x < L; x += 4) r(rock[0], x, 99, 1, 6);
          r(rock[0], 0, 99, L);
          for (const x of [95, 142, 288]) {
            const y = x === 142 ? 71 : x === 95 ? 53 : 47;
            oval(ink, x, y, 10, 13);
            oval(x === 95 ? '#f05352' : '#ffad3f', x, y, 9, 12);
            oval(milk, x, y, 4, 12);
            r(ink, x - 4, y + 11, 9, 3);
            r(wine, x - 3, y + 15, 7, 4);
          }
        }
      }
    }
    {
      const d = brush(middle),
        { r, oval, ln } = d;
      for (let x = 0; x < L; x++) {
        const h = round(6 + 5 * sin(((x * TAU) / L) * 3) + 3 * cos(x / 7) + rnd(2));
        const top = 158 - h;
        r(neon ? ink : deep, x, top, 1, 34);
        r(neon ? '#533676' : leaf, x, top, 1, 6 + rnd(3));
        r(neon ? '#f0679d' : lime, x, top, 1, 2);
      }
      if (!neon)
        for (let x = 0; x < L; x += 7) {
          if ((x < 40 || x > 485) && x % 4 === 0) fir(d, x, 155, 20 + rnd(35));
          else {
            const y = 152 - rnd(10);
            r(pine, x, y, 1, 14);
            oval([gold, '#fe6466', milk][rnd(3)], x, y, 2, 1);
          }
        }
      if (neon)
        for (let x = 0; x < L; x += 71) {
          r(ink, x, 122, 3, 30);
          r('#d2edfb', x, 121, 15, 3);
          r('#f2c366', x + 2, 123, 9);
          ln(ink, x, 123, x + 10, 117, 2);
        }
    }
    {
      const { r } = brush(near);
      r('#342e42', 0, 163, L, 28);
      r('#9c7064', 0, 162, L, 2);
      r('#f6c479', 0, 163, L);
      for (let x = 0; x < L; x += 26) {
        r(ink, x, 149, 5, 18);
        r(wood, x + 1, 149, 2, 14);
        r('#f6c479', x, 149, 5, 2);
        r(ink, x, 153, 26, 3);
        r('#bd745b', x, 153, 26, 1);
      }
    }
    return { sky, clouds, far, land, middle, near, sx, sy };
  }

  function carriage(w) {
    const g = make(w),
      { r, ln, oval } = brush(g);
    // Two-tone enamelled window surround; all four corners are stepped.
    r(ink, 0, 0, w, 24);
    r('#243455', 0, 2, w, 13);
    r('#345a69', 0, 14, w, 5);
    r(wood, 0, 19, w, 2);
    r(gold, 0, 21, w);
    for (const x of [0, w - 20]) {
      r(ink, x, 0, 20, 178);
      r('#294357', x + 2, 2, 16, 176);
      r('#41737b', x + 3, 3, 5, 170);
      r(wood, x + 9, 3, 5, 170);
      r('#ed9162', x + 10, 4, 1, 169);
      for (let j = 0; j < 5; j++) r(ink, x === 0 ? 20 : w - 21 - j, 24, j + 1, 6 - j);
    }
    for (let i = 22; i < w - 22; i += 16) {
      r('#405478', i, 6, 12, 2);
      r('#121e37', i, 8, 12);
    }
    r('#0f162d', 19, 168, w - 38, 50);
    r('#46777c', 20, 168, w - 40, 4);
    r('#b86542', 18, 172, w - 36, 9);
    r('#e7a166', 18, 172, w - 36, 2);
    r('#663844', 15, 178, w - 30, 4);
    r('#284354', 0, 183, w, 36);
    for (let i = 30; i < w - 30; i += 9) r('#416168', i, 185, 4, 31);
    for (const x of [27, w - 68]) {
      const lines = ['#170f28', '#5a3651', '#9b4140', '#e45f40', '#ff995e'];
      r(ink, x - 6, 128, 41, 90);
      for (let i = 0; i < 5; i++) {
        const xx = x - 10 + i * 2;
        r(lines[i], xx, 126 + i * 2, 44 - i * 4, 70 - i * 2);
        r(lines[i], xx + 5, 121 + i * 2, 34 - i * 4, 9);
      }
      r('#ffdb96', x, 128, 25, 3);
      r('#ae3343', x - 5, 142, 36, 3);
      for (let i = 0; i < 8; i++) r('#fc9064', x - 4 + i * 4, 149, 1, 42);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 30; i++) {
        const X = side < 0 ? i : w - 1 - i,
          y = 97 + floor((i * i) / 51);
        r(i < 2 ? '#77979a' : i > 27 ? ink : '#20344d', X, y, 1, H - y);
        if (i > 4 && i < 25) {
          r(i % 6 === 0 ? '#276975' : '#184958', X, y + 11, 1, 120);
          r('#b7b99e', X, y + 1, 1, 6);
        }
      }
    }
    // Luggage rack, a leather suitcase and brass clasps.
    r(ink, w - 103, 0, 89, 13);
    r('#9c5537', w - 98, 0, 58, 11);
    for (const x of [w - 91, w - 53]) {
      r(wine, x, 0, 6, 12);
      r(gold, x + 1, 3, 4, 5);
      r(wine, x + 2, 4, 2, 2);
    }
    r('#e09a58', w - 106, 12, 97, 2);
    r('#392038', w - 106, 14, 97, 3);
    const mid = w >> 1;
    r(ink, mid - 23, 1, 46, 17);
    r('#f6bc68', mid - 21, 2, 42, 14);
    r('#39445c', mid - 20, 3, 40, 12);
    for (let x = mid - 15; x <= mid + 15; x += 10) oval(gold, x, 9, 2, 2);
    // Small fold-out wooden table, well-thumbed book and enamel tea cup.
    r(ink, 52, 205, w - 104, 16);
    r('#a76145', 54, 202, w - 108, 11);
    r('#ffbe6d', 54, 202, w - 108, 2);
    r(wine, 54, 207, w - 108);
    r('#713940', 54, 211, w - 108, 2);
    const mx = mid - (w < 320 ? 43 : 16);
    r(wine, mx - 26, 192, 52, 16);
    r('#ffd899', mx - 24, 191, 47, 14);
    r('#e8a46d', mx, 191, 2, 15);
    for (let j = -2; j < 2; j++) {
      r('#b37b54', mx - 20, 199 + j * 3, 13 - j * 2);
      r('#ab7750', mx + 5, 199 + j * 3, 15 + j);
    }
    ln('#1c665c', mx + 8, 199, mx + 27, 188, 2);
    r('#e56953', mx + 27, 187, 2, 2);
    const cup = mid + (w < 320 ? 6 : 35);
    oval(ink, cup, 204, 17, 3);
    oval('#77bbb7', cup, 203, 16, 2);
    r(ink, cup + 7, 190, 9, 10);
    r('#ffeabc', cup + 8, 191, 7, 8);
    r('#52294c', cup + 9, 193, 5, 4);
    r(ink, cup - 10, 186, 21, 17);
    r('#77bfba', cup - 9, 187, 19, 14);
    r(milk, cup - 9, 188, 13, 12);
    r('#178d8c', cup - 9, 194, 19, 3);
    r(wood, cup - 7, 188, 14, 2);
    // A lamp hanging from the left panel.
    r(ink, 33, 10, 19, 9);
    r('#ae6844', 35, 12, 15, 4);
    r(ink, 40, 18, 4, 14);
    r(gold, 41, 19, 1, 12);
    for (let j = 0; j < 10; j++) {
      r(ink, 34 - j, 28 + j, 17 + j * 2, 2);
      r(j < 8 ? '#a84437' : '#d37338', 35 - j, 29 + j, 15 + j * 2);
    }
    r(ink, 23, 39, 39, 3);
    r(gold, 25, 38, 35, 2);
    return g;
  }

  function foreground(g, w, t, lamp, bob, night) {
    const { r, oval, ln, glow } = brush(g);
    // The car settles a single pixel on rail joints. The strap lags behind.
    const x = w - 41 + round(3 * sin(t * 2.65) + bob);
    ln(ink, w - 41, 9, x, 38, 4);
    ln('#b79f83', w - 40, 9, x, 39, 2);
    for (const c of [ink, '#e8ad66']) {
      const s = c === ink ? 6 : 3;
      ln(c, x + 2 - s / 2, 37, x - 10 - s / 2, 54, s);
      ln(c, x + 2 - s / 2, 37, x + 14 - s / 2, 54, s);
      ln(c, x - 10 - s / 2, 54, x + 14 - s / 2, 54, s);
    }
    const cup = (w >> 1) + (w < 320 ? 6 : 35);
    for (let i = 0; i < 3; i++) {
      const d = (t * 0.55 + i * 0.33) % 1;
      for (let j = 0; j < 8; j++)
        r('#fffce7a9', cup + i * 4 - 5 + 2 * sin(t * 2 + j * 0.6 + i), 186 - d * 14 - j, 2);
    }
    // A small curled tabby dozing on the right-hand seat.
    const cx = w - (w < 320 ? 88 : 92),
      cy = 186;
    oval(ink, cx, cy + 14, 29, 5);
    oval('#72323e', cx, cy + 5, 24, 12);
    oval('#e78a45', cx, cy + 4, 23, 12);
    for (let j = 0; j < 4; j++) r('#b65339', cx + j * 5 - 4, cy - 7, 3, 5 + (j % 2) * 3);
    const dy = round(sin(t * 1.65) * 0.65);
    oval('#ffbe69', cx - 12, cy + dy, 13, 10);
    for (const m of [-23, -10]) for (let i = 0; i < 8; i++) r('#f7aa5b', cx + m, cy - 14 + dy + i, i + 1);
    for (const k of [-18, -9]) r(ink, cx + k, cy + dy, 4, 1);
    r('#a74541', cx - 13, cy + 3 + dy, 3, 2);
    oval('#f6c899', cx - 16, cy + 10, 8, 3);
    oval('#ffcd8e', cx - 5, cy + 10, 7, 3);
    oval('#b45538', cx + 15, cy + 9, 13, 5);
    r('#fdb56b', cx + 3, cy + 7, 8, 4);
    if (night) r('#13164d52', 0, 0, w, H);
    if (lamp) {
      glow('#ffc354', 42, 46, 76, 0.65);
      glow('#ffb83a', 42, 45, 24, 0.8);
    }
    oval(ink, 42, 44, 6, 4);
    oval(lamp ? milk : '#a9b0a3', 42, 43, 5, 3);
    if (lamp) glow('#fff7b2', 42, 44, 12);
  }

  const stops = [
    ['白帆海岸', 'Sail Coast', 'reef', '潜入珊瑚海', 'Visit the reef'],
    ['青杉林', 'Cedar Wood', 'cloud', '搭乘飞艇', 'Board the airship'],
    ['回音谷', 'Echo Vale', 'stars', '探访星台', 'Visit the stars'],
    ['初雪原', 'Snowfields', 'snow', '走进雪原', 'Explore the snow'],
    ['霓虹港', 'Neon Port', 'neon', '漫游霓虹街', 'Neon walk'],
  ];
  const times = [
    ['白昼', 'Day'],
    ['落日', 'Dusk'],
    ['月夜', 'Night'],
  ];
  const span = 21;
  function windowView(g, w, art, interior, id, sec, clock, phase, light, t) {
    const a = brush(g),
      { r, ln } = a;
    const speed = sec < 12 ? 1 : sec < 15 ? (15 - sec) / 3 : sec < 18 ? 0 : (sec - 18) / 3;
    const distance =
      sec < 12 ? sec : sec < 15 ? 12 + ((sec - 12) * (1 + speed)) / 2 : 13.5 + ((sec - 18) * speed) / 2;
    const bob = speed < 0.1 ? 0 : round(sin(distance * 6) * 0.54 + sin(distance * 13) * 0.33);
    const lay = (layer, offset) => {
      const shift = ((round(offset) % L) + L) % L;
      g.drawImage(layer.canvas, -shift, 0);
      if (shift + w > L) g.drawImage(layer.canvas, L - shift, 0);
    };
    g.drawImage(art.sky.canvas, 0, 0);
    lay(art.clouds, clock * 1.5 + distance * 1.4);
    lay(art.far, distance * 4);
    lay(art.land, 281 - w * 0.64 + (distance - 1.5) * 14);
    for (let k = 0; k < 15; k++) {
      const x = (k * 71 + w * 3.7 - distance * 18 - clock * 1.8) % w;
      r(id === 4 ? '#ff679e' : '#fff7c6', x, 126 + ((k * 7) % 18), 2 + (k % 5));
    }
    if (id === 2) {
      for (let j = 0; j < 4; j++) {
        const x = w + 46 + j * 37 - ((clock * 28 + distance * 20) % (w + 212));
        r(ink, x, 87, 36, 16);
        r('#fb5444', x + 1, 88, 34, 13);
        r(milk, x + 1, 93, 34, 4);
        for (let i = 0; i < 4; i++) r('#23456c', x + 3 + i * 8, 90, 6, 5);
        r(ink, x + 3, 102, 5, 2);
        r(ink, x + 26, 102, 5, 2);
      }
    }
    if (id < 3) {
      for (let j = 0; j < 4; j++) {
        const x = round((w * 1.7 + j * 16 - clock * 6 - distance * 10 + w * 4) % w),
          y = round(54 + sin(j * 3 + clock) * 4);
        const f = round(sin(clock * 4 + j) * 2);
        ln(milk, x, y, x - 4, y - 1 + f);
        ln(milk, x, y, x + 4, y - 1 + f);
      }
    }
    lay(art.middle, distance * 27);
    lay(art.near, distance * 64);
    if (id === 3)
      for (let j = 0; j < 84; j++) {
        const x = w - ((j * 43 + distance * 36 + clock * 7) % w),
          y = 19 + ((j * 67 + clock * 19) % 155);
        r('#fffbe6', x, y, j % 3 === 0 ? 2 : 1);
      }
    // Discrete platform placard brakes to rest between 15 and 18 seconds.
    const x = round(w / 2 + (13.5 - distance) * 92);
    if (x < w + 58 && x > -58) {
      for (const s of [-35, 35]) {
        r(ink, x + s, 101, 4, 69);
        r('#b4856e', x + s + 1, 101, 1, 68);
      }
      r(ink, x - 51, 79, 102, 35);
      r(milk, x - 49, 81, 98, 31);
      r('#12606a', x - 49, 104, 98, 5);
      r(gold, x - 4, 103, 8, 7);
      g.font = '14px Fusion,monospace';
      g.textAlign = 'center';
      g.fillStyle = ink;
      g.fillText(t(stops[id][0], stops[id][1]), x, 98, 94);
    }
    // Tunnel covers the entire view on the frame where the route loops.
    if (sec < 0.9 || sec > 20.1) {
      const left = sec < 0.9 ? 0 : round((w * (span - sec)) / 0.9),
        right = sec < 0.9 ? round(w * (1 - sec / 0.9)) : w;
      r('#14152e', left, 19, right - left, 156);
      for (let j = left + 30; j < right - 20; j += 77) r('#f89f54', j, 84, 17, 2);
    }
    // Glass bands and reflected glints.
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 142; j++) {
        r('#ffffff13', w * (i ? 0.85 : 0.2) - j * 0.35, 24 + j, i ? 9 : 4);
        r('#fffbdc0f', w * (i ? 0.85 : 0.2) - j * 0.35 + 14, 24 + j, i ? 4 : 13);
      }
    if (phase === 2) r('#08154532', 0, 20, w, 150);
    g.save();
    g.translate(0, bob);
    g.drawImage(interior.canvas, 0, 0);
    foreground(g, w, clock, light, bob, phase === 2);
    g.restore();
    if (bob === 1) r(ink, 0, 0, w);
    else if (bob === -1) r(ink, 0, H - 1, w);
  }

  window.IslandTrips.register('train', ({ d, t, motion, award, has, read, write, go }) => {
    const old = read({}) || {},
      n = (a, max) => (Number.isInteger(a) && a >= 0 && a <= max ? a : 0);
    let id = n(old.station, 4),
      phase = n(old.phase, 2),
      lamp = !!old.lamp,
      punched = n(old.punched, 31);
    let stopped = false,
      covered = false,
      closed = false,
      raf = 0,
      last = null,
      elapsed = 1.5,
      clock = 0;
    const root = document.createElement('section');
    root.className = 'rail';
    d.body.replaceChildren(root);
    const create = (tag, parent, cls, text = '') => {
      const el = document.createElement(tag);
      el.className = cls;
      el.textContent = text;
      parent.append(el);
      return el;
    };
    const controls = (parent, key, fn, cls = '') => {
      const b = create('button', parent, cls || 'mini');
      b.type = 'button';
      b.dataset.train = key;
      b.onclick = fn;
      return b;
    };
    const view = create('div', root, 'rail-view');
    const canvas = create('canvas', view, 'rail-canvas');
    canvas.setAttribute('role', 'img');
    const g = canvas.getContext('2d');
    const lampToggle = controls(
      view,
      'lamp',
      () => {
        lamp = !lamp;
        settle();
      },
      'rail-lamp',
    );
    const line = create('div', root, 'rail-route');
    const stations = stops.map((stop, k) => {
      const b = controls(line, 'station', () => travel(k), 'rail-stop');
      b.dataset.station = k;
      create('b', b, '', '0' + (k + 1));
      create('span', b, '', t(...stop));
      return b;
    });
    const panel = create('div', root, 'rail-panel');
    const ticket = create('div', panel, 'rail-ticket');
    const header = create('div', ticket, 'rail-title');
    const title = create('h3', header, '');
    const amount = create('b', header, '');
    const desc = create('p', ticket, '');
    const actions = create('div', panel, 'rail-actions');
    const pause = controls(actions, 'pause', () => {
      stopped = !stopped;
      update();
      schedule();
    });
    const time = controls(actions, 'time', () => {
      phase = (phase + 1) % 3;
      settle();
    });
    const desk = controls(actions, 'light', () => {
      lamp = !lamp;
      settle();
    });
    const punch = controls(
      actions,
      'punch',
      () => {
        punched |= 1 << id;
        writeState();
        update();
        if (!has('train-1')) award('train-1');
        if (punched === 31 && !has('train-3')) award('train-3');
      },
      'mini gold',
    );
    const trip = controls(actions, 'visit', () => go(stops[id][2]));
    const save = () => ({ station: id, phase, lamp, punched });
    function writeState() {
      write(save());
    }
    function settle() {
      writeState();
      update();
      paint();
      if (phase === 2 && lamp && !has('train-2')) award('train-2');
    }
    function travel(k, auto = false) {
      id = (k + 5) % 5;
      elapsed = auto ? elapsed % span : 1.5;
      if (!auto) last = null;
      writeState();
      update();
      paint();
    }
    const currentLabel = () => t(...stops[id]);
    let standing = false;
    function update() {
      standing = elapsed >= 15 && elapsed < 18;
      const done = !!(punched & (1 << id));
      root.dataset.station = id;
      root.dataset.time = phase;
      title.textContent = currentLabel();
      amount.textContent = punched.toString(2).replace(/0/g, '').length + ' / 5';
      desc.textContent =
        (standing ? t('停靠中', 'At platform') : t('下一站', 'Next stop')) +
        ' · ' +
        (standing ? currentLabel() : t(...stops[(id + 1) % 5]));
      canvas.setAttribute(
        'aria-label',
        t('透过车窗看', 'Train window · ') + currentLabel() + ' · ' + t(...times[phase]),
      );
      stations.forEach((b, k) => {
        const active = id === k,
          p = !!(punched & (1 << k));
        b.setAttribute('aria-pressed', String(active));
        b.classList.toggle('marked', p);
        b.querySelector('b').textContent = p ? '✓' : '0' + (k + 1);
        b.setAttribute('aria-label', t(...stops[k]) + (p ? t('，已打孔', ', punched') : ''));
      });
      pause.textContent = stopped ? t('继续', 'Resume') : t('暂停', 'Pause');
      pause.hidden = !motion();
      time.textContent = t(...times[phase]) + ' ↻';
      time.title = t('切换时段 · T', 'Change time · T');
      desk.textContent = lamp ? t('关灯', 'Lights off') : t('开灯', 'Lights on');
      lampToggle.title = desk.title = desk.textContent + ' · L';
      lampToggle.setAttribute('aria-label', desk.textContent);
      for (const b of [lampToggle, desk]) b.setAttribute('aria-pressed', String(lamp));
      punch.textContent = done ? t('已打孔', 'Punched') : t('车票打孔', 'Punch ticket');
      if (done && document.activeElement === punch) stations[id].focus({ preventScroll: true });
      punch.disabled = done;
      trip.textContent = t(stops[id][3], stops[id][4]) + ' ↗';
    }
    let W = 0,
      interior,
      key = '',
      art;
    function paint() {
      if (closed || !W) return;
      const theme = id + ':' + phase;
      if (theme !== key) {
        key = theme;
        art = scene(W, id, phase);
      }
      windowView(g, W, art, interior, id, elapsed, clock, phase, lamp, t);
    }
    const size = () => {
      const w = view.clientWidth < 570 ? 296 : 448;
      if (w === W || closed) return;
      W = w;
      key = '';
      canvas.width = W;
      canvas.height = H;
      g.imageSmoothingEnabled = false;
      interior = carriage(W);
      paint();
    };
    function frame(ms) {
      raf = 0;
      if (covered || closed || stopped || document.hidden || !motion()) {
        last = null;
        return;
      }
      if (last == null) last = ms;
      if (ms - last >= 1000 / 30 - 1) {
        const dt = min(0.09, (ms - last) / 1000);
        last = ms;
        elapsed += dt;
        clock += dt;
        if (elapsed >= span) travel(id + 1, true);
        else {
          if (standing !== (elapsed >= 15 && elapsed < 18)) update();
          paint();
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function schedule() {
      cancelAnimationFrame(raf);
      last = null;
      raf = 0;
      if (!closed && !covered && !stopped && !document.hidden && motion()) raf = requestAnimationFrame(frame);
    }
    const listeners = new AbortController(),
      options = { signal: listeners.signal };
    const mq = matchMedia('(prefers-reduced-motion:reduce)');
    mq.addEventListener(
      'change',
      () => {
        update();
        schedule();
        paint();
      },
      options,
    );
    document.addEventListener('visibilitychange', schedule, options);
    window.addEventListener(
      'keydown',
      (e) => {
        if (
          covered ||
          closed ||
          e.defaultPrevented ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.repeat ||
          e.isComposing
        )
          return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          travel(id + (e.key === 'ArrowRight' ? 1 : -1));
          stations[id].focus({ preventScroll: true });
        } else if (e.key.toLowerCase() === 't') time.click();
        else if (e.key.toLowerCase() === 'l') desk.click();
        else if (e.key.toLowerCase() === 'p') punch.click();
        else if (/^[1-5]$/.test(e.key)) travel(Number(e.key) - 1);
        else return;
        e.preventDefault();
        e.stopPropagation();
      },
      options,
    );
    const observer = new ResizeObserver(size);
    observer.observe(view);
    d.pause = (flag) => {
      covered = flag;
      schedule();
    };
    d.resume = () => {
      covered = false;
      update();
      size();
      paint();
      schedule();
    };
    d.destroy = () => {
      closed = true;
      cancelAnimationFrame(raf);
      listeners.abort();
      observer.disconnect();
    };
    size();
    update();
    schedule();
  });
})();
