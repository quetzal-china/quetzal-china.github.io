// The Hushed Deep · 缄海
// A deterministic 960 × 540 insert. The host supplies the clock, including pauses and seeks.
(() => {
  'use strict';
  const W = 960,
    H = 540,
    PI = Math.PI,
    TAU = 2 * PI;
  const { sin, cos, abs, pow, sqrt, min, max, round, floor } = Math;
  const clamp = (x) => min(1, max(0, x));
  function ease(a, b, x) {
    const f = clamp((x - a) / (b - a));
    return f * f * (3 - 2 * f);
  }
  function random(seed) {
    return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  }
  const ice = '#8cf9ff',
    gold = '#ffd476',
    white = '#fff5dc',
    night = '#040817';
  // The same five-bit strokes used in the grimoire, with a few extra ornaments.
  const font = {
    '.': [0, 0, 0, 0, 0, 4, 0],
    ':': [0, 4, 0, 0, 0, 4, 0],
    '-': [0, 0, 0, 14, 0, 0, 0],
    '~': [0, 0, 0, 9, 22, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '*': [0, 21, 14, 31, 14, 21, 0],
    '>': [0, 16, 8, 4, 8, 16, 0],
    '<': [0, 1, 2, 4, 2, 1, 0],
    '|': [4, 4, 4, 4, 4, 4, 4],
    '/': [1, 1, 2, 4, 8, 16, 16],
    '\\': [16, 16, 8, 4, 2, 1, 1],
    '#': [10, 31, 10, 10, 31, 10, 0],
    '%': [17, 2, 2, 4, 8, 8, 17],
    '^': [4, 10, 17, 0, 0, 0, 0],
    '@': [14, 17, 23, 21, 23, 16, 15],
    o: [0, 0, 14, 17, 17, 17, 14],
    O: [14, 17, 17, 17, 17, 17, 14],
    v: [0, 0, 0, 17, 10, 4, 4],
    i: [4, 0, 12, 4, 4, 4, 14],
    x: [0, 0, 17, 10, 4, 10, 17],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
    X: [17, 17, 10, 4, 10, 17, 17],
    M: [17, 27, 21, 21, 17, 17, 17],
    W: [17, 17, 17, 21, 21, 27, 17],
    V: [17, 17, 17, 17, 17, 10, 4],
    A: [14, 17, 17, 31, 17, 17, 17],
    8: [14, 17, 17, 14, 17, 17, 14],
    S: [15, 16, 16, 14, 1, 1, 30],
    Y: [17, 17, 10, 4, 4, 4, 4],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    0: [14, 17, 19, 21, 25, 17, 14],
    '{': [6, 4, 4, 8, 4, 4, 6],
    '}': [12, 4, 4, 2, 4, 4, 12],
  };
  const colors = [
    night,
    '#191638',
    '#343571',
    '#674ca5',
    '#9863e5',
    '#d596ff',
    '#eae1ff',
    '#ff547a',
    '#ffc754',
    '#fff4bf',
    '#fafbff',
    '#77eeff',
    '#adffd2',
    '#f878bc',
    '#4966af',
    '#1a507c',
    '#266daf',
    '#32b5df',
    '#b57137',
    '#f09a4e',
    '#563751',
    '#5c3d85',
    '#292354',
    '#110e28',
  ];
  const runes = 'O^XA+MV~*8YoS@V+';
  const polar = (a, r) => [cos(a) * r, sin(a) * r];
  function poly(c, color, vertices) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of vertices) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  function ring(c, r, color, line = 1, start = 0, end = TAU) {
    c.beginPath();
    c.arc(0, 0, r, start, end);
    c.lineWidth = line;
    c.strokeStyle = color;
    c.stroke();
  }
  function disc(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function haze(c, x, y, r, tint) {
    const fill = c.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, tint + 'c8');
    fill.addColorStop(0.22, tint + '64');
    fill.addColorStop(0.54, tint + '26');
    fill.addColorStop(1, tint + '00');
    c.fillStyle = fill;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function layer(w, h, paint) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    const g = surface.getContext('2d');
    g.imageSmoothingEnabled = false;
    paint(g);
    return surface;
  }
  function alphabet() {
    const cells = {},
      chars = Object.keys(font);
    const atlas = layer(8 * chars.length, 9 * colors.length, (c) => {
      chars.forEach((letter, i) => {
        cells[letter] = 8 * i;
        colors.forEach((color, j) => {
          c.fillStyle = color;
          font[letter].forEach((bits, row) => {
            for (let col = 0; col < 5; col++)
              if (bits & (16 >> col)) c.fillRect(8 * i + col + 1, 9 * j + row + 1, 1, 1);
          });
        });
      });
    });
    return (c, x, y, ch, tone, scale = 1) => {
      c.drawImage(atlas, cells[ch], tone * 9, 7, 9, x - scale * 3.5, y - scale * 4.5, scale * 7, scale * 9);
    };
  }
  function heavens(glyph) {
    const rng = random(7327);
    return layer(W, H, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, H);
      for (const [p, tint] of [
        [0, '#020418'],
        [0.33, '#0e1232'],
        [0.65, '#30215e'],
        [0.85, '#131e50'],
        [1, night],
      ])
        sky.addColorStop(p, tint);
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      haze(g, 474, 317, 383, '#564a9c');
      for (let j = 0; j < 52; j++)
        for (let k = 0; k < 155; k++) {
          const x = k * 6 + 4,
            y = j * 9 + 2;
          const a =
            sin(x * 0.013 - y * 0.018) +
            sin(y * 0.049 + 1.6 * cos(x * 0.021)) +
            0.6 * sin(x * 0.078 + y * 0.031);
          if (a > 1.15) {
            g.globalAlpha = 0.2 + 0.34 * rng();
            glyph(g, x, y, a > 1.8 ? ':' : '.', a > 2 ? 14 : 4);
            g.globalAlpha = 1;
          } else if (rng() > 0.917)
            glyph(g, x, y + floor(rng() * 4), rng() > 0.953 ? '+' : '.', rng() > 0.8 ? 6 : 14);
        }
      // Distant basalt needles and the two banks of inscribed gateposts.
      for (let i = 0; i < 112; i++) {
        const x = i * 9,
          flank = abs(x - 480) / 480;
        const roof = round(330 - flank ** 2 * 130 + rng() * 55 + sin(x * 0.08) * 17);
        g.fillStyle = '#0b102a';
        g.fillRect(x, roof, 9, H - roof);
        for (let y = roof + 5; y < 470; y += 10)
          glyph(g, x + 4, y, y < roof + 12 ? '^' : rng() > 0.37 ? '#' : '%', rng() > 0.84 ? 3 : 2);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const x = 480 + s * (295 + i * 54),
            top = 164 - i * 32 + rng() * 57,
            width = 9 + i * 2;
          const shade = 2 + (i % 2);
          g.fillStyle = '#0a0b28';
          g.fillRect(x - width, top, 2 * width, 498 - top);
          for (let y = top; y < 500; y += 9) {
            glyph(g, x - width, y, '|', shade);
            glyph(g, x + width, y, '|', shade);
            glyph(g, x, y, runes[floor(rng() * runes.length)], rng() > 0.73 ? 4 : 2);
            if ((y - top) % 63 < 1) for (let a = -2; a <= 2; a++) glyph(g, x + 6 * a, y, '=', 4);
          }
          for (let a = -3; a <= 3; a++) glyph(g, x + 6 * a, top, '=', 4);
          for (let j = 1; j <= 3; j++)
            for (const b of [-1, 1]) glyph(g, x + b * 5 * j, top - 27 + j * 6, b > 0 ? '\\' : '/', 4);
          haze(g, x, top - 27, 17, '#0074a6');
          glyph(g, x, top - 27, '*', 11, 1.25);
        }
      const shade = g.createRadialGradient(480, 270, 235, 480, 270, 548);
      shade.addColorStop(0, '#01021a00');
      shade.addColorStop(1, '#010118ab');
      g.fillStyle = shade;
      g.fillRect(0, 0, W, H);
    });
  }
  // Inscribed bronze and crystal instrument. The two plates counter-rotate.
  function seal(glyph, outer) {
    const S = outer ? 916 : 740;
    return layer(S, S, (g) => {
      g.translate(S / 2, S / 2);
      const r = S / 2 - 24,
        main = outer ? '#cf8bfe' : '#64eeff';
      for (const [off, c, w] of [
        [0, main, 1],
        [6, main + '70', 2],
        [16, main, 0.65],
        [51, main + 'c0', 1.6],
        [58, main + '60', 0.8],
      ])
        ring(g, r - off, c, w);
      const count = outer ? 24 : 16;
      for (let j = 0; j < count; j++) {
        g.save();
        g.rotate((j * TAU) / count);
        const mark = j % 4 === 0;
        g.strokeStyle = mark ? gold : main;
        g.lineWidth = 1.35;
        const interval = TAU / count;
        ring(g, r - 11, mark ? gold : main, mark ? 3 : 1, -PI / 2 + 0.017, -PI / 2 + interval - 0.017);
        ring(g, r - 64, main + '75', 2, -PI / 2 + 0.05, -PI / 2 + interval / 2);
        poly(g, mark ? gold : main, [
          [0, -r - 16],
          [6, -r],
          [0, -r + 19],
          [-6, -r],
        ]);
        poly(g, night, [
          [0, -r - 8],
          [3, -r],
          [0, -r + 9],
          [-3, -r],
        ]);
        for (let k = 0; k < 8; k++) {
          g.save();
          g.rotate((interval * (k + 0.5)) / 8);
          g.fillStyle = k % 2 ? main : gold;
          g.fillRect(-0.6, -r - 2, 1.5, k === 4 ? 15 : k % 2 ? 6 : 9);
          g.restore();
        }
        for (let i = 0; i < 4; i++) {
          g.save();
          g.rotate((interval * (i + 0.5)) / 4);
          glyph(
            g,
            0,
            -r + 34,
            runes[(j * 3 + i + 2) % runes.length],
            mark ? 9 : i % 2 ? (outer ? 5 : 11) : 6,
            i === 1 ? 2.6 : 1.45,
          );
          g.restore();
        }
        if (mark) {
          const y = -r + 61;
          poly(g, '#16112f', [
            [0, y - 11],
            [11, y],
            [0, y + 25],
            [-11, y],
          ]);
          poly(g, gold, [
            [0, y - 9],
            [6, y],
            [0, y + 14],
            [-6, y],
          ]);
          glyph(g, 0, y, '+', 10);
        }
        g.restore();
      }
    });
  }
  // Relief on the outer face is constructed from courses of lettered scales.
  function carapace(glyph) {
    const rng = random(279152);
    return layer(912, 774, (g) => {
      g.translate(456, 387);
      g.scale(2.25, 2.25);
      const fill = g.createRadialGradient(0, -45, 40, 0, 3, 174);
      fill.addColorStop(0, '#2f1d64');
      fill.addColorStop(0.6, '#180f36');
      fill.addColorStop(0.94, '#42216b');
      fill.addColorStop(1, '#120c2c');
      g.beginPath();
      g.ellipse(0, 0, 176, 145, 0, 0, TAU);
      g.fillStyle = fill;
      g.fill();
      for (let j = 0; j < 16; j++) {
        const rx = 182 - j * 4.8,
          ry = 149 - j * 5.8;
        const size = j === 0 || j === 4 || j === 7 ? 1.13 : 0.88;
        const steps = j === 0 ? 122 : 132;
        for (let i = 0; i < steps; i++) {
          const a = ((i + (j % 2) * 0.5) * TAU) / steps,
            x = cos(a) * rx,
            y = sin(a) * ry;
          const light = 2.3 + 1.46 * cos(a * 18 + j * 0.37) - 0.44 * sin(a) + rng() * 0.92;
          const color = j === 0 ? 5 : j === 1 ? 3 : (clamp(light / 5) * 4 + 1) | 0;
          glyph(g, x, y, j === 0 ? 'O' : j === 4 ? '@' : '%#8@X'[floor(rng() * 5)], color, size);
        }
      }
      for (let i = 0; i < 36; i++) {
        const a = (i * TAU) / 36,
          c = cos(a),
          s = sin(a),
          k = i % 3 === 0;
        const r = k ? 1.02 : 0.95;
        const lt = [154 * cos(a - 0.073), 125 * sin(a - 0.073)],
          rt = [154 * cos(a + 0.073), 125 * sin(a + 0.073)];
        const tip = [184 * c * r, 153 * s * r],
          base = [123 * c, 92 * s];
        poly(g, '#110e2b', [tip, rt, base, lt]);
        poly(g, k ? '#a671e8' : '#6558a7', [tip, lt, [151 * c, 121 * s]]);
        poly(g, k ? '#664799' : '#463577', [tip, rt, [151 * c, 121 * s]]);
        poly(g, '#2d1d52', [base, lt, [151 * c, 121 * s]]);
        poly(g, '#191032', [base, rt, [151 * c, 121 * s]]);
        glyph(g, 157 * c, 127 * s, runes[i % 16], k ? 9 : 5, 1.15);
      }
      // Deep ridges running from the corners of the lids toward the crown.
      for (const s of [-1, 1])
        for (const v of [-1, 1])
          for (let k = 0; k < 6; k++) {
            const path = new Path2D();
            path.moveTo(s * (159 + k * 3), 0);
            path.bezierCurveTo(
              s * (135 + 5 * k),
              v * (46 + k * 6),
              s * (51 + k * 9),
              v * (83 + k * 3),
              s * k * 8,
              v * (105 + k * 6),
            );
            g.lineWidth = 2.3;
            g.strokeStyle = '#120d30';
            g.stroke(path);
            g.lineWidth = 0.8;
            g.strokeStyle = k === 4 ? '#c88dff' : '#795dd1';
            g.stroke(path);
          }
      for (const v of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const y = v * (112 + j * 8);
          for (let k = -j; k <= j; k++) glyph(g, k * 8, y, 'X@M8'[j], abs(k) === j ? 6 : 4, 1);
        }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 19; j++) {
          const a = (j - 9) * 0.105;
          glyph(g, s * 184 * cos(a), 154 * sin(a), 'o', j % 3 === 0 ? 11 : 5);
        }
      }
    });
  }

  // Irregular polar tessellation. Neighboring crystal shards share edges.
  function crystal(glyph) {
    const rng = random(60713);
    return layer(656, 656, (g) => {
      g.translate(328, 328);
      const n = 127;
      const levels = [44, 72, 115, 158, 197, 242, 270, 288, 305, 314];
      const spectra = [
        ['#823736', '#ffd67a', '#8e4132', '#ffecaa', '#ddb04f'],
        ['#8d4537', '#ecc371', '#f8bc69', '#884235', '#fce987'],
        ['#472951', '#fd9970', '#bd5b60', '#ffdb8b', '#9c4b64'],
        ['#352260', '#ab64dd', '#7442b5', '#ed9ce5', '#513da1'],
        ['#1e3292', '#4772da', '#78deff', '#8b8df1', '#412766'],
        ['#18377b', '#346dee', '#3da5fc', '#97fff4', '#4545b3'],
        ['#531f85', '#a05dff', '#723fc2', '#e6adff', '#a787ff'],
        ['#231543', '#7459c2', '#4261aa', '#729adf', '#441c76'],
        ['#19366b', '#5ae9f8', '#bfffee', '#3069c2', '#609bef'],
      ];
      disc(g, 0, 0, 320, '#0b0c32');
      const knots = levels.map((r, j) =>
        Array.from({ length: n }, (_, i) => {
          const a = (TAU * i) / n;
          const bend = 0.05 * sin(a * 7 + j * 0.8) + 0.08 * cos(j * 0.6);
          const noise = j >= 7 ? 2 : 15;
          return polar(
            a + bend + (rng() - 0.5) * 0.024,
            r + (rng() - 0.5) * noise * 2 + sin(a * 23) * noise * 0.39,
          );
        }),
      );
      for (let j = 0; j < levels.length - 1; j++) {
        const pal = spectra[j];
        for (let i = 0; i < n; i++) {
          const a = knots[j][i],
            b = knots[j + 1][i],
            c = knots[j + 1][(i + 1) % n],
            d = knots[j][(i + 1) % n];
          const split = polar(
            (TAU * (i + 0.4)) / n + 0.018 * cos(i * 3.3),
            (levels[j] + levels[j + 1]) * 0.5,
          );
          const intensity = rng() * 0.9 + sin(((i * TAU) / n) * 5 + j * 0.2) * 0.26;
          poly(g, pal[0], [a, b, c, d]);
          poly(g, pal[(clamp(intensity) * 4) | 0], [a, b, c]);
          poly(g, pal[1 + floor(rng() * 4)], [a, c, d]);
          if (rng() > 0.45 && j === 3) poly(g, '#feceb38c', [a, b, split]);
          if (i % 3 === 0) {
            g.strokeStyle = rng() > 0.5 ? '#fff9dca6' : '#291947b8';
            g.lineWidth = 1 + rng();
            g.beginPath();
            g.moveTo(...a);
            g.lineTo(...b);
            g.stroke();
          }
        }
      }
      for (let i = 0; i < 660; i++) {
        const a = TAU * rng(),
          r = 109 + 146 * rng();
        const point = polar(a, r);
        g.beginPath();
        g.moveTo(...point);
        g.lineTo(...polar(a + 0.003 * rng(), r + 8 + rng() ** 3 * 54));
        g.strokeStyle = ['#130f3f7e', '#efffff5e', '#ffe57b8e', '#27206491'][i % 4];
        g.lineWidth = 0.42 + rng() * 1.4;
        g.stroke();
      }
      for (let i = 0; i < 840; i++) {
        const a = TAU * rng(),
          r = 100 + 199 * rng();
        glyph(g, ...polar(a, r), '%x:*+.'[i % 6], i % 3 === 0 ? 6 : 11, 0.4 + rng() * 0.66);
      }
      // Fine ticks and seals stand proud of the mineral facets.
      for (let i = 0; i < 90; i++) {
        const a = (TAU * i) / 90;
        g.save();
        g.rotate(a);
        g.fillStyle = i % 5 ? '#aafeff' : '#fff4bc';
        g.fillRect(-1, 295, 2, i % 5 ? 7 : 14);
        if (i % 5 === 0) glyph(g, 0, 280, runes[(i / 5) % 16], 9, 1.7);
        g.restore();
      }
      ring(g, 319, '#bbfff9', 2);
      ring(g, 312, '#6af4ee', 5);
      ring(g, 300, '#9effff', 2);
    });
  }

  function whites(glyph) {
    return layer(840, 504, (g) => {
      g.translate(420, 252);
      g.scale(2.5, 2.5);
      const base = g.createLinearGradient(0, -93, 0, 99);
      base.addColorStop(0, '#0b0d2c');
      base.addColorStop(0.39, '#302970');
      base.addColorStop(0.58, '#284773');
      base.addColorStop(1, '#101546');
      g.fillStyle = base;
      g.fillRect(-168, -100, 336, 200);
      const rng = random(1492);
      for (let j = -10; j <= 10; j++)
        for (let i = -21; i <= 21; i++) {
          const r = rng(),
            x = i * 7.5,
            y = j * 9 + cos(i * 0.32) * 3.5;
          const polarDistance = sqrt(x * x + y * y);
          const light = polarDistance < 105 ? 11 : polarDistance < 135 ? (r > 0.56 ? 8 : 6) : 5;
          glyph(g, x, y, j < 0 ? '%' : '#', light, 0.76 + r * 0.34);
        }
      for (const s of [-1, 1])
        for (let k = -8; k <= 8; k++) {
          const p = k / 9,
            y = p * 78;
          const path = new Path2D();
          path.moveTo(s * 147, -p * 9);
          path.bezierCurveTo(s * 125, 6 + y * 0.49, s * 97, y * 0.9, s * (63 - 17 * abs(p)), y);
          g.strokeStyle = '#261855c0';
          g.lineWidth = 3;
          g.stroke(path);
          g.strokeStyle = '#93f9fc99';
          g.lineWidth = 0.63;
          g.stroke(path);
        }
    });
  }
  function cornea(glyph) {
    return layer(624, 624, (g) => {
      g.translate(312, 312);
      const glass = g.createRadialGradient(-38, -48, 69, -38, -46, 333);
      glass.addColorStop(0, '#a5e5ff00');
      glass.addColorStop(0.55, '#efffff00');
      glass.addColorStop(0.75, '#4284f519');
      glass.addColorStop(0.84, '#7fdfff8e');
      glass.addColorStop(1, '#e9ffff08');
      disc(g, 0, 0, 306, glass);
      g.rotate(-0.28);
      g.beginPath();
      g.moveTo(-273, -90);
      g.bezierCurveTo(-213, -306, 138, -366, 254, -141);
      g.bezierCurveTo(108, -231, -140, -214, -273, -90);
      const top = g.createLinearGradient(0, -292, 0, -124);
      top.addColorStop(0, '#ecffffb0');
      top.addColorStop(0.47, '#cfefff45');
      top.addColorStop(1, '#95cfff00');
      g.fillStyle = top;
      g.fill();
      for (const [r, c, w, a, b] of [
        [279, '#d6ffffd1', 4, 3.87, 4.39],
        [285, '#ffffff65', 2, 4.42, 4.98],
        [263, '#fff6dde1', 2, 1.41, 1.77],
        [255, '#fff6dd8a', 4, 1.61, 1.74],
        [286, '#efa1ffb8', 5, 0.37, 0.66],
        [292, '#a9fffd', 3, 0.52, 0.82],
      ])
        ring(g, r, c, w, a, b);
      for (let i = 0; i < 8; i++) glyph(g, ...polar(3.45 + i * 0.05, 276 + (i % 2) * 7), '+', 11, 0.82);
    });
  }
  function pupil(glyph) {
    return layer(366, 366, (g) => {
      g.translate(183, 183);
      const rng = random(866);
      for (let i = 0; i < 136; i++) {
        const a = (TAU * i) / 136;
        const outer = 126 + rng() * 46;
        poly(g, i % 2 ? '#80437c' : '#fad08a', [
          polar(a - 0.032, 128),
          polar(a, outer),
          polar(a + 0.025, 129),
        ]);
        if (i % 4 === 0) glyph(g, ...polar(a, outer), '@', i % 3 ? 8 : 9, 0.91);
      }
      ring(g, 136, '#7b3257', 11);
      ring(g, 134, '#ffc35c', 6);
      ring(g, 128, '#fffcbb', 3);
      ring(g, 125, '#ff9234', 4);
      const shade = g.createRadialGradient(0, 0, 10, 0, 0, 125);
      shade.addColorStop(0, '#010312');
      shade.addColorStop(0.67, '#060b20');
      shade.addColorStop(0.9, '#130e32');
      shade.addColorStop(1, '#480f4e');
      disc(g, 0, 0, 124, shade);
      for (let i = 0; i < 217; i++) {
        const a = i * 2.409,
          r = 119 * sqrt(rng());
        glyph(g, ...polar(a, r), i % 11 === 0 ? '+' : '.', i % 15 ? (i % 4 ? 14 : 4) : 6, rng() * 0.74 + 0.4);
      }
      for (let j = 0; j < 4; j++) {
        ring(g, 108 + j * 3, '#3e1b66', 0.9, -1 + (j * PI) / 2, 0.38 + (j * PI) / 2);
        ring(g, 115, '#a74777', 1.1, 0.56 + (j * PI) / 2, 0.86 + (j * PI) / 2);
      }
    });
  }
  function flareSheet() {
    return layer(448, 254, (g) => {
      g.translate(224, 127);
      g.globalCompositeOperation = 'lighter';
      haze(g, 0, 0, 115, '#317bd6');
      haze(g, 0, 0, 55, '#b7efff');
      for (let i = 0; i < 8; i++) {
        const l = [201, 42, 88, 37][i % 4];
        const stroke = g.createLinearGradient(0, 0, l, 0);
        stroke.addColorStop(0, '#fffff7');
        stroke.addColorStop(0.23, i % 4 ? '#ffe793c0' : '#98daffc1');
        stroke.addColorStop(1, '#c3ffff00');
        poly(g, stroke, [
          [0, -7],
          [11, -2],
          [l, 0],
          [11, 2],
          [0, 7],
        ]);
        g.rotate(PI / 4);
      }
      disc(g, 0, 0, 7, '#ffffff');
      for (let j = 0; j < 4; j++) ring(g, 54 + j * 6, j % 2 ? '#e77eff82' : '#82f8ff88', 1.35, 1.6, 2.6);
    });
  }

  // Each arm has a fixed arc-length sampling table; paired limbs have distinct phase offsets.
  const shapes = [
    [
      [46, -79],
      [70, -201],
      [200, -248],
      [223, -172],
      [246, -112],
      [161, -109],
      [184, -160],
    ],
    [
      [75, -38],
      [192, -83],
      [367, -252],
      [413, -158],
      [454, -77],
      [332, -75],
      [359, -130],
    ],
    [
      [71, -14],
      [220, -8],
      [440, -132],
      [448, -3],
      [450, 51],
      [364, 20],
      [414, -21],
    ],
    [
      [82, 31],
      [237, 7],
      [248, 175],
      [388, 124],
      [476, 92],
      [413, 26],
      [367, 64],
    ],
    [
      [65, 62],
      [105, 128],
      [242, 263],
      [306, 182],
      [355, 121],
      [230, 87],
      [262, 139],
    ],
    [
      [37, 66],
      [70, 145],
      [20, 221],
      [133, 221],
      [200, 221],
      [171, 137],
      [121, 178],
    ],
  ];
  function armPath(index, side) {
    const pts = shapes[index];
    const path = [];
    let length = 0;
    for (let n = 0; n <= 188; n++) {
      const d = (n / 188) * 2,
        offset = d > 1 ? 3 : 0,
        t = d > 1 ? d - 1 : d,
        u = 1 - t;
      const curve = (k) =>
        u ** 3 * pts[offset][k] +
        3 * u * u * t * pts[offset + 1][k] +
        3 * u * t * t * pts[offset + 2][k] +
        t ** 3 * pts[offset + 3][k];
      const x = curve(0) * side,
        y = curve(1);
      const last = path.at(-1);
      if (last) length += Math.hypot(x - last.x, y - last.y);
      path.push({ x, y, length });
    }
    const count = round(length / 6.5);
    let k = 0;
    return Array.from({ length: count + 1 }, (_, j) => {
      const f = j / count;
      while (path[k].length < length * f && k < path.length - 1) k++;
      const { x, y } = path[k];
      return {
        x,
        y,
        nx: 0,
        ny: 0,
        tx: 0,
        ty: 0,
        u: f,
        r: (30 + (index % 2) * 6) * (1 - f) ** 1.2 + 1.6,
      };
    });
  }
  function tendril(g, points, side, index, t, spread, glyph, focus) {
    const phase = index * 1.761 + side * 1.21;
    const { length: n } = points;
    for (let j = 0; j < n; j++) {
      const p = points[j],
        q = p.u;
      const sway = sin(t * 1.89 - phase + q * 6);
      p.tx = p.x * (1 - 0.21 * (1 - spread) * q) + side * q * 14 * sway;
      p.ty = p.y + q * (14 * cos(t * 2.5 + phase + q * 5) + 14 * sway + 56 * (1 - spread));
    }
    for (let j = 0; j < n; j++) {
      const a = points[max(0, j - 1)],
        b = points[min(n - 1, j + 1)];
      const vx = b.tx - a.tx,
        vy = b.ty - a.ty;
      const factor = (side * points[j].r) / sqrt(vx * vx + vy * vy + 0.001);
      points[j].nx = -vy * factor;
      points[j].ny = vx * factor;
    }
    const close = index === 2 || index === 4;
    // Nested tapered ribbons form the shaded, ridged back of each limb.
    function ribbon(a, b, tone) {
      g.beginPath();
      for (let j = 0; j < n; j++) {
        const p = points[j];
        g.lineTo(p.tx + p.nx * a, p.ty + p.ny * a);
      }
      for (let j = n - 1; j >= 0; j--) {
        const p = points[j];
        g.lineTo(p.tx + p.nx * b, p.ty + p.ny * b);
      }
      g.closePath();
      g.fillStyle = tone;
      g.fill();
    }
    ribbon(-1.1, 1.14, '#050721');
    ribbon(-1, 0.96, close ? '#7246be' : '#4c348b');
    ribbon(-0.88, 0.89, close ? '#2e1a60' : '#201749');
    ribbon(-0.55, 0.3, '#110e32');
    ribbon(-0.79, -0.7, close ? '#c788ff' : '#7460c5');
    for (let j = 2; j < n - 1; j++) {
      const p = points[j];
      if (focus > 0.82 && (abs(p.tx) > 232 || abs(p.ty) > 156)) continue;
      const q = p.u;
      const scale = min(1, p.r * 0.15);
      const c = sin(q * 16 + t * 3 + phase);
      if (j % 2 === 0) glyph(g, p.tx - 0.69 * p.nx, p.ty - 0.69 * p.ny, '#', close ? 5 : 4, scale);
      if (p.r < 3) continue;
      glyph(g, p.tx, p.ty, '#@%8'[j % 4], c > 0.65 ? 5 : 3, scale);
      if (j % 3 === 1) {
        const k = 0.64 + 0.13 * c;
        const x = p.tx + k * p.nx,
          y = p.ty + k * p.ny;
        glyph(g, x, y, 'O', c > 0.68 ? 13 : 5, max(0.69, min(1.42, p.r / 13)));
        if (p.r > 12) glyph(g, x, y, '.', 9, 0.8);
      }
      if (p.r > 14) glyph(g, p.tx + 0.33 * p.nx, p.ty + 0.33 * p.ny, 'v', 14, 0.85);
    }
    const tip = points[n - 1];
    glyph(g, tip.tx, tip.ty, '*', 13, 1.2);
  }

  function satellite(g, x, y, a, scale, pink, opening, glyph) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(scale, scale);
    const color = pink ? '#fa8acc' : '#ffcf63';
    g.beginPath();
    g.ellipse(0, 0, 31, 20, 0, 0, TAU);
    g.fillStyle = '#090720';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#6f477d';
    g.stroke();
    const h = 13 * opening + 1;
    g.beginPath();
    g.moveTo(-27, 0);
    g.quadraticCurveTo(0, -2 * h, 27, 0);
    g.quadraticCurveTo(0, 2 * h, -27, 0);
    g.fillStyle = color;
    g.fill();
    g.save();
    g.clip();
    disc(g, 0, 0, 12, '#4f2b6f');
    disc(g, 0, 0, 9, '#170c2d');
    glyph(g, 1, -2, '*', 9, 0.82);
    g.restore();
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12;
      glyph(g, 31 * cos(a), 20 * sin(a), i % 3 ? 'o' : '*', i % 3 ? (pink ? 13 : 8) : 6, i % 3 ? 0.75 : 1.0);
    }
    g.restore();
  }

  function aperture(open) {
    const p = new Path2D();
    // Moving lids are independent at the lash line. Never scale the eyeball flat.
    const top = 124 * open,
      bottom = 111 * open;
    p.moveTo(-155, 1);
    p.bezierCurveTo(-56, -top - 2, 60, -top - 2, 155, 1);
    p.bezierCurveTo(61, bottom + 3, -61, bottom + 3, -155, 1);
    p.closePath();
    return p;
  }
  function eye(g, assets, t, open, focus) {
    const { glyph } = assets;
    const rim = aperture(open);
    g.save();
    g.clip(rim);
    g.drawImage(assets.sclera, -168, -100.8, 336, 201.6);
    const gazeX =
      -17 * ease(0.42, 0.94, t) + 26 * ease(1.46, 1.7, t) - 9 * ease(2.08, 2.5, t) + 2.7 * sin(5.7 * t);
    const gazeY = -5 + 3.4 * sin(t * 3.6) + 4 * ease(1.6, 2.1, t);
    const pulse = sin(8.8 * t);
    g.save();
    g.translate(gazeX, gazeY);
    disc(g, 0, 0, 94, '#060a22');
    ring(g, 91.5, '#8cefff', 2.5);
    const r = 89.2 + 0.55 * pulse;
    g.save();
    g.rotate(0.045 * sin(3.7 * t) + 0.22 * ease(0.8, 2.35, t));
    g.drawImage(assets.iris, -r, -r, 2 * r, 2 * r);
    g.restore();
    // Sparsely scattered, individually phased glints on the moving facets.
    for (let i = 0; i < 38; i++) {
      const a = i * 2.399 + t * 0.105;
      const f = sin(i * 96.15 + t * 5);
      if (f < 0.48) continue;
      const r = 50 + ((i * 13) % 34);
      glyph(g, r * cos(a), r * sin(a), i % 2 ? '+' : '*', i % 3 ? 10 : 9, 0.2 + (f - 0.48) * 1.27);
    }
    const pupilY = 42 + 3.2 * pulse + 9 * ease(0.47, 1.45, t) - 10 * ease(1.7, 2.24, t);
    const dilation = 0.21 + 0.74 * ease(0.87, 1.53, t) + 0.05 * sin(11 * t);
    const pupils = (183 * pupilY) / 124;
    g.drawImage(assets.void, -pupils * dilation, -pupils, 2 * pupils * dilation, pupils * 2);
    // As the lens recedes the engraved cyan alphabet resolves into the combat iris.
    const iceLight = ease(2.22, 2.98, t);
    if (iceLight > 0) {
      g.save();
      g.scale(dilation, 1);
      g.globalAlpha = iceLight;
      ring(g, pupilY * 1.08, '#192c63', pupilY * 0.28);
      ring(g, pupilY * 1.13, '#42dfec', pupilY * 0.23);
      ring(g, pupilY, '#f0ffff', 1.75);
      ring(g, pupilY * 1.26, '#005c9c', 1.9);
      for (let i = 0; i < 38; i++) {
        const a = (i * TAU) / 38 - 0.25 * t;
        glyph(g, ...polar(a, pupilY * 1.13), '@', 15, 0.93);
        glyph(g, ...polar(a + 0.07, pupilY * 1.52), i % 3 ? '@' : 'O', 11, 1.04);
      }
      g.restore();
    }
    const beat = 0.57 + 0.17 * sin(6.8 * t) + 0.24 * focus + 0.18 * iceLight;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = beat;
    g.drawImage(assets.flare, -14 - 9 * iceLight, -10 - 5 * iceLight, 28 + 18 * iceLight, 16 + 10 * iceLight);
    if (iceLight > 0.4) glyph(g, 0, -1, '*', 10, 1.1);
    g.restore();
    g.drawImage(assets.glass, -88, -88, 176, 176);
    // The main caustic is attached to the glass, not to the rotating iris.
    const glint = pow(max(0, 1 - abs(t - 1.67) * 1.9), 2);
    const lx = -40 - gazeX * 0.7 + 8 * sin(t * 3.1),
      ly = -42 - 7 * cos(t * 2.3);
    g.save();
    g.translate(lx, ly);
    g.rotate(-0.19 + 0.13 * sin(t * 3));
    const flareScale = 0.12 + 0.36 * glint;
    g.scale(flareScale, flareScale);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(assets.flare, -224, -127);
    g.restore();
    g.globalAlpha = 0.6 + glint * 0.25;
    disc(g, lx + 8, ly + 3, 1.7, white);
    disc(g, lx - 4, ly + 11, 0.94, ice);
    g.globalAlpha = 0.45 + glint * 0.4;
    g.drawImage(assets.flare, 21, 29, 73, 42);
    g.restore();
    // The rim darkens the upper cornea and catches light along the lower edge.
    const glassShadow = g.createLinearGradient(0, -96 * open - 2, 0, 90 * open + 1);
    glassShadow.addColorStop(0, '#05030fcc');
    glassShadow.addColorStop(0.2, '#1118430c');
    glassShadow.addColorStop(0.72, '#3a288500');
    glassShadow.addColorStop(1, '#8cd8ff4a');
    g.fillStyle = glassShadow;
    g.fillRect(-155, -100, 310, 203);
    g.restore();
    g.lineJoin = 'round';
    for (const [width, color] of [
      [12, '#090a25'],
      [7, '#493684'],
      [4, '#b467d6'],
      [1.6, ice],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(rim);
    }
    for (let side of [-1, 1])
      for (let i = 0; i <= 39; i++) {
        const a = (i + 0.6) / 40.2,
          b = 1 - a;
        const x = -154 * b * b * b - 168 * b * b * a + 180 * b * a * a + 154 * a * a * a;
        const y = side * ((side < 0 ? 372 : 333) * a * b * open + 7);
        glyph(g, x, y, side < 0 ? '^' : 'v', i % 5 === 0 ? 9 : i % 2 === 0 ? 6 : 5, 0.87);
      }
    if (open < 0.4) {
      const energy = (1 - open / 0.4) * ease(0.16, 0.46, t);
      if (energy > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = energy;
        g.drawImage(assets.flare, -171, -37, 342, 74);
        g.restore();
      }
    }
  }

  function waterImage(glyph) {
    const rng = random(1816);
    return layer(W, 210, (g) => {
      const color = g.createLinearGradient(0, 0, 0, 210);
      color.addColorStop(0, '#17164c');
      color.addColorStop(0.23, '#0c1435');
      color.addColorStop(1, '#030617');
      g.fillStyle = color;
      g.fillRect(0, 0, W, 210);
      for (let j = 0; j < 25; j++)
        for (let i = 0; i < 159; i++) {
          const x = i * 6 + 4,
            y = j * 8.5 + 2;
          const level = sin(j * 0.87 + sin(x * 0.032)) + sin(x * 0.038 + j * 0.49) + rng() - 0.65;
          if (level < -0.9) continue;
          const reflecting = abs(x - 480) < 120 + level * 63;
          const shade = level > 1.5 ? (reflecting ? 17 : 14) : level > 0.4 ? (reflecting ? 14 : 3) : 2;
          glyph(g, x, y, level > 1 ? '~' : level > 0.4 ? '=' : level > -0.2 ? '-' : '.', shade);
        }
    });
  }

  function water(g, A, t, level) {
    if (level >= H) return;
    const h = H - level;
    // Copy the visible strip once. Each row of the reflection has a different wave phase.
    const reflected = A.reflection.getContext('2d');
    reflected.drawImage(g.canvas, 0, level - h, W, h, 0, 0, W, h);
    g.drawImage(A.water, 0, level);
    g.save();
    g.globalAlpha = 0.48;
    g.translate(0, level + h);
    g.scale(1, -1);
    for (let y = 0; y < h; y += 4) {
      const d = h - y;
      const dx = round((4 + d * 0.09) * (sin(t * 4 + y * 0.33) + cos(t * 1.8 - y * 0.61)));
      g.drawImage(A.reflection, 0, y, W, min(4, d), dx, y, W, min(4, d));
    }
    g.restore();
    // Coherent wake, star foam and broken wave fronts.
    for (let i = 0; i < 230; i++) {
      const x = (i * 137 + t * 7) % W,
        y = level + ((i * 29) % 151);
      if (y > H) continue;
      const light = sin(x * 0.07 + y * 0.31 - t * 3.2) + sin(y * 0.18 + x * 0.11 + t);
      if (light > 0.25) A.glyph(g, x, y, i % 4 ? '~' : '=', light > 1.4 ? 11 : 14, 1.12);
    }
    for (let i = 0; i < 160; i++) {
      const x = i * 6,
        y = level + 3 * sin(x / 36 + t * 4);
      const k = sin(x * 0.034 + 1.8 * t);
      A.glyph(g, x, y, k < -0.3 ? '-' : '~', k > 0.63 ? 11 : k > 0.24 ? 17 : 14, 1);
      if (k > 0.15) A.glyph(g, x, y + 7 + cos(i) * 2, '=', i % 2 ? 15 : 14);
    }
    for (let n = 0; n < 4; n++) {
      const u = (t * 0.81 + n * 0.25) % 1;
      g.save();
      g.globalAlpha = (1 - u) * 0.8;
      for (let j = 0; j < 45; j++) {
        const a = (j / 44) * PI;
        A.glyph(
          g,
          480 + (68 + u * 427) * cos(a),
          level + sin(a) * (15 + u * 50),
          j % 3 ? '~' : '-',
          u < 0.45 ? 11 : 14,
        );
      }
      g.restore();
    }
    for (const p of A.spray) {
      const u = clamp((t - p.delay) * 1.2);
      if (!u || u >= 1) continue;
      const life = sin(u * PI);
      const x = 480 + p.x * (1 + u * 0.75);
      const y = level - life * p.h;
      A.glyph(g, x, y, u > 0.5 ? 'i' : '+', life > 0.7 ? 11 : 17, p.s);
    }
  }

  function create(canvas) {
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d', { alpha: false });
    g.imageSmoothingEnabled = true;
    const rng = random(9673);
    const glyph = alphabet();
    const A = {
      glyph,
      back: heavens(glyph),
      water: waterImage(glyph),
      reflection: layer(W, 210, () => {}),
      outer: seal(glyph, true),
      inner: seal(glyph, false),
      body: carapace(glyph),
      iris: crystal(glyph),
      sclera: whites(glyph),
      glass: cornea(glyph),
      void: pupil(glyph),
      flare: flareSheet(),
      arms: [],
      dust: [],
      spray: [],
    };
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) A.arms.push({ side: s, id: i, path: armPath(i, s) });
    for (let i = 0; i < 290; i++) A.dust.push({ a: rng() * TAU, depth: rng(), r: 85 + rng() * 402 });
    for (let i = 0; i < 120; i++)
      A.spray.push({
        delay: rng() * 0.42,
        x: (rng() - 0.5) * 535,
        h: 14 + rng() ** 3 * 118,
        s: 0.52 + rng() * 0.91,
      });
    let disposed = false;
    function plate(image, r, rot, alpha, squash = 1) {
      if (alpha < 0.005 || r < 1) return;
      g.save();
      g.scale(1, squash);
      g.rotate(rot);
      g.globalAlpha = alpha;
      g.drawImage(image, -r, -r, r * 2, r * 2);
      g.restore();
    }
    function draw(seconds) {
      if (disposed) return;
      const t = clamp((Number(seconds) || 0) / 3.2) * 3.2;
      const rise = ease(0, 0.72, t),
        pull = ease(2.12, 3.04, t);
      const focus = ease(0.66, 1.62, t) * (1 - pull);
      const opening = ease(0.34, 0.96, t);
      const s = 0.77 + 0.18 * rise + 1.78 * focus + 0.018 * sin(t * 5.18);
      const cx = 480 + focus * (14 * sin(3.7 * t) - 8);
      const cy = 423 - 193 * rise + 43 * ease(0.7, 1.55, t) + 2 * pull + 4 * sin(4 * t);
      const spread = 0.4 + 0.4 * rise + 0.2 * pull;
      const haloAlpha = 0.45 + 0.45 * opening;
      g.drawImage(A.back, 0, 0);
      g.save();
      g.translate(cx, cy);
      plate(A.outer, 270 + 60 * rise + 125 * focus, 0.21 * t, haloAlpha, 0.81);
      plate(A.inner, 240 + 44 * rise + 177 * focus, -0.31 * t, 0.64, 0.86);
      for (const particle of A.dust) {
        const phase = (particle.depth + t * 0.126) % 1;
        const a = particle.a + t * (0.03 + 0.05 * phase);
        const radius = particle.r * (0.7 + phase * 0.36 + focus * 0.56);
        const x = cos(a) * radius,
          y = sin(a) * radius * 0.64;
        if (abs(x) > 487 || abs(y) > 342) continue;
        const shine = sin(phase * PI);
        glyph(g, x, y, phase > 0.74 ? '*' : '+', shine > 0.81 ? 11 : shine > 0.5 ? 6 : 4, 0.4 + shine * 0.85);
      }
      g.scale(s, s);
      g.rotate(0.022 * sin(t * 3.4) - 0.047 * focus);
      for (const { side, id, path } of A.arms) tendril(g, path, side, id, t, spread, glyph, focus);
      plate(A.outer, 211 + sin(t) * 3, -0.22 * t, 0.99, 0.88);
      g.drawImage(A.body, -202.67, -172, 405.34, 344);
      eye(g, A, t, opening, focus);
      // Eight watchers on an inclined orbit reappear as the camera clears the crown.
      if (focus < 0.82) {
        for (let i = 0; i < 8; i++) {
          const a = (TAU * i) / 8 + 0.12 * t - 0.32;
          const x = 350 * cos(a),
            y = 208 * sin(a);
          const awake = ease(0.34 + (i % 3) * 0.14, 1.03 + (i % 3) * 0.14, t);
          const blink = 1 - 0.86 * max(0, cos(t * 3 + i * 2.5)) ** 46;
          satellite(
            g,
            x,
            y,
            0.22 * sin(a * 2 + 0.08 * t),
            (0.69 + 0.32 * pull) * (1 - 0.14 * cos(a)),
            i % 2,
            awake * blink,
            glyph,
          );
        }
      }
      g.restore();
      const level = round(352 + 99 * rise + 134 * focus + 44 * pull);
      water(g, A, t, level);
      g.save();
      g.translate(cx, cy);
      // Project the front seals along the optical axis. They sweep past the lens,
      // leaving the iris unobstructed at the center of the shot.
      for (let j = 0; j < 2; j++) {
        const u = clamp((t - 0.3 - j * 0.23) / 1.13);
        const radius = 72 / max(0.085, 1 - u * 0.98);
        const alpha = ease(0.01, 0.2, u) * (1 - ease(0.83, 0.997, u)) * 0.9;
        const rotation = (j ? 0.32 : -0.37) * t + j * 0.7;
        plate(j ? A.inner : A.outer, radius, rotation, alpha, 0.86 + 0.14 * u);
        if (alpha > 0.005) {
          g.save();
          g.globalAlpha = alpha;
          g.scale(1, 0.86 + 0.14 * u);
          const a = j ? 8 : 12;
          for (let i = 0; i < a; i++) {
            const theta = rotation + (i * TAU) / a;
            const r = radius * 0.865;
            const q = radius / 215;
            g.save();
            g.translate(r * cos(theta), r * sin(theta));
            g.rotate(theta + PI * 0.5);
            g.scale(q, q);
            poly(g, j ? '#6bdcf9' : '#f8d9a1', [
              [0, -16],
              [11, 0],
              [0, 17],
              [-11, 0],
            ]);
            poly(g, '#231448', [
              [0, -13],
              [9, 0],
              [0, 14],
              [-9, 0],
            ]);
            glyph(g, 0, 0, runes[(i + 5 * j) % 16], j ? 11 : 9, 1.6);
            g.restore();
          }
          g.restore();
        }
      }
      if (focus > 0.24) {
        const a = ease(0.24, 0.88, focus);
        const shine = pow(max(0, 1 - abs(t - 1.7) / 0.5), 2);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a * (0.31 + 0.4 * shine);
        g.rotate(-0.16);
        for (let i = 0; i < 7; i++) {
          const x = -260 + i * 88;
          const r = i % 2 ? 15 : 7;
          ringAt(g, x, 65 + i * 3, r, i % 3 === 0 ? '#ffc07c80' : '#a588ff79');
        }
      }
      g.restore();
    }
    function ringAt(ctx, x, y, r, color) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.lineWidth = 1;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    function destroy() {
      if (disposed) return;
      disposed = true;
      for (const value of Object.values(A)) {
        if (value instanceof HTMLCanvasElement) value.width = value.height = 0;
        else if (Array.isArray(value)) value.length = 0;
      }
    }
    return { draw, destroy };
  }
  window.IslandIris = { create };
})();
