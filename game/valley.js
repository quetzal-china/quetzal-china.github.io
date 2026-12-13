// Night Valley. The sky, creatures, ruins, bridges and traveler are drawn with ASCII strokes.
(() => {
  'use strict';
  const W = 672,
    H = 368;
  const { sin, cos, abs, round, floor, hypot, min, max, PI } = Math;
  const TAU = 2 * PI;
  const clamp = (x, a, b) => min(b, max(a, x));
  const map = [
    [65, 315, '渡口', 'Landing'],
    [107, 226, '倒松崖', 'Pine Bluff'],
    [202, 277, '听风亭', 'Wind Shrine'],
    [291, 334, '镜泉', 'Mirror Well'],
    [324, 248, '回音祭坛', 'Echo Altar'],
    [355, 187, '沉星台', 'Sunken Star'],
    [441, 295, '石阶', 'Stone Steps'],
    [563, 231, '灰烬门', 'Ash Gate'],
    [585, 333, '断钟楼', 'Broken Bell'],
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 6],
    [4, 6],
    [4, 5],
    [6, 7],
    [6, 8],
    [7, 8],
  ];
  // Clockwise from north. Every bridge can be traversed in either direction.
  const neighbors = [
    [1, 2, -1, -1],
    [-1, 2, 0, -1],
    [1, 4, 3, 0],
    [2, 6, -1, -1],
    [5, 6, -1, 2],
    [-1, -1, 4, -1],
    [7, 8, 3, 4],
    [-1, -1, 8, 6],
    [7, -1, -1, 6],
  ];
  const fragments = [1, 3, 8];
  const symbols = ['O', '~', 'V'];
  const solution = [2, 1, 0];
  const glyphs = {
    '.': [0, 0, 0, 0, 0, 4, 0],
    ':': [0, 4, 0, 0, 0, 4, 0],
    ',': [0, 0, 0, 0, 0, 4, 8],
    "'": [4, 4, 8, 0, 0, 0, 0],
    '-': [0, 0, 0, 31, 0, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    _: [0, 0, 0, 0, 0, 0, 31],
    '~': [0, 0, 9, 22, 0, 0, 0],
    '/': [1, 1, 2, 4, 8, 16, 16],
    '\\': [16, 16, 8, 4, 2, 1, 1],
    '|': [4, 4, 4, 4, 4, 4, 4],
    '!': [4, 4, 4, 4, 0, 0, 4],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '*': [0, 21, 14, 31, 14, 21, 0],
    x: [0, 0, 17, 10, 4, 10, 17],
    X: [17, 17, 10, 4, 10, 17, 17],
    '^': [4, 10, 17, 0, 0, 0, 0],
    '#': [10, 10, 31, 10, 31, 10, 10],
    '%': [17, 17, 2, 4, 8, 17, 17],
    '@': [14, 17, 23, 21, 23, 16, 15],
    '>': [0, 8, 4, 2, 4, 8, 0],
    '<': [0, 2, 4, 8, 4, 2, 0],
    o: [0, 0, 14, 17, 17, 14, 0],
    O: [14, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 10, 10, 4],
    v: [0, 0, 17, 17, 10, 4, 0],
    U: [17, 17, 17, 17, 17, 17, 14],
    A: [4, 10, 17, 17, 31, 17, 17],
    i: [4, 0, 12, 4, 4, 4, 14],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
    '(': [2, 4, 8, 8, 8, 4, 2],
    ')': [8, 4, 2, 2, 2, 4, 8],
    '{': [3, 4, 4, 8, 4, 4, 3],
    '}': [24, 4, 4, 2, 4, 4, 24],
  };
  const offsets = {};
  for (const [char, rows] of Object.entries(glyphs)) {
    const dots = [];
    rows.forEach((mask, y) => {
      for (let x = 0; x < 5; x++) if (mask & (16 >> x)) dots.push(y * W + x);
    });
    offsets[char] = dots;
  }
  const palette = [
    '040516',
    '10102e',
    '221c51',
    '302868',
    '454293',
    '6565b9',
    '8994f3',
    'bdc5ff',
    'd6d7ff',
    'ffffea',
    '143855',
    '196078',
    '2b98af',
    '35d3d5',
    '69f2e1',
    'bbffea',
    '411759',
    '642984',
    '9a42bd',
    'bd63dc',
    'e299fd',
    'ffceff',
    '551e3a',
    '912d4c',
    'da4348',
    'ff7151',
    'ffb25a',
    'ffe588',
    'fff8ce',
  ].map((hex) => {
    const [r, g, b] = hex.match(/../g).map((x) => parseInt(x, 16));
    return new Uint32Array(new Uint8Array([r, g, b, 255]).buffer)[0];
  });
  function hash(x, y) {
    let a = (Math.imul(x, 4783491) ^ Math.imul(y, 658093)) >>> 0;
    a = Math.imul(a ^ (a >>> 13), 1274126177);
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  }

  function artwork(canvas) {
    const g = canvas.getContext('2d', { alpha: false });
    const image = g.createImageData(W, H),
      words = new Uint32Array(image.data.buffer);
    const paper = palette[0];
    // Every bright pixel belongs to a glyph. Erasing a glyph cell makes the silhouettes solid.
    function stamp(ch, x, y, tone, clear = false) {
      x = round(x);
      y = round(y);
      if (x < 0 || y < 0 || x > W - 5 || y > H - 7) return;
      const off = y * W + x;
      if (clear) for (let j = 0; j < 7 * W; j += W) words.fill(paper, off + j, off + j + 5);
      const dots = offsets[ch];
      if (!dots) return;
      for (let j = 0; j < dots.length; j++) words[off + dots[j]] = palette[tone];
    }
    function text(s, x, y, c, clear = true) {
      for (let i = 0; i < s.length; i++) stamp(s[i], x + i * 6, y, c, clear);
    }
    function centered(s, x, y, c) {
      text(s, x - s.length * 3, y, c);
    }
    function flash(x, y, c, arms = 1) {
      stamp('*', x - 2, y - 3, c, true);
      if (arms > 0)
        for (const side of [-1, 1]) {
          stamp('-', x - 2 + side * 6, y - 3, c - 1);
          stamp('|', x - 2, y - 3 + side * 8, c - 1);
        }
    }
    const stars = [],
      veil = [],
      waters = [];
    const moonX = 306,
      moonY = 85;
    // Fixed relief: a harbor of broken columns between two mountains.
    words.fill(paper);
    for (let row = 0; row < H / 8; row++)
      for (let col = 0; col < W / 6; col++) {
        const x = col * 6,
          y = row * 8,
          r = hash(col + 6, row + 1),
          q = hash(row + 177, col);
        const flank = abs(x - W * 0.5) / (W * 0.5);
        const skyline = 155 - 105 * flank ** 2 + 23 * sin(x / 31) + 9 * cos(x / 17) + 15 * r;
        const ridge = 204 - 97 * flank ** 2 + 13 * cos(x / 37) + 18 * q;
        if (y < skyline) {
          const u = (x - moonX) / 167,
            v = (y - moonY) / 124;
          const a = hypot(u, v);
          if (a < 1.55) stamp(r > 0.7 ? ':' : '.', x, y, a < 0.83 ? 17 : 16);
          if (q > 0.913) stars.push({ x, y, offset: r * TAU, large: q > 0.988 });
          else veil.push({ x, y, q, off: x * 0.026, phase: y * 0.031, dist: a });
        } else if (y < ridge) {
          const depth = (y - skyline) / 67;
          stamp(
            y < skyline + 9 ? '^' : r > 0.69 ? '/' : q > 0.58 ? '#' : ':',
            x,
            y,
            depth > 0.66 ? 2 : depth > 0.28 ? 3 : 4,
          );
        } else if (y < 220) {
          stamp(y < ridge + 10 ? 'A' : q > 0.7 ? '|' : r > 0.43 ? '%' : '+', x, y, q > 0.68 ? 2 : 1);
        }
        if (y > 146 && y < 235) veil.push({ x, y, q, off: x * 0.03, phase: y * 0.02, dist: 2 });
        if (y >= 218) waters.push({ x, y, r, q, phase: x * 0.026 + y * 0.074, low: y * 0.19 - x * 0.04 });
      }
    const sky = words.slice();
    function atmosphere(t, done) {
      words.set(sky);
      for (const s of veil) {
        const { x, y, q, off, phase } = s;
        const band = abs(
          y -
            (y < 146 ? 48 : 189) -
            21 * sin(off * 0.46 + t * 0.19) -
            9 * cos(off + t * 0.52) -
            7 * sin(phase - t * 0.27),
        );
        if (band > 35) continue;
        const a = (35 - band) / 35 + 0.22 * q + 0.18 * sin(off * 1.7 + phase + t * 0.38);
        const k = clamp(floor(4 * a), 0, 5);
        if (!k) continue;
        const c = done ? 9 + k : s.dist < 1 ? 15 + k : y < 146 ? k : 9 + min(4, k);
        stamp(' .:~=+'[k], x, y, c);
      }
      for (const s of stars) {
        const a = sin(t * 1.74 + s.offset * 8);
        stamp(s.large ? '+' : a > 0.68 ? '*' : '.', s.x, s.y, s.large ? 9 : a > 0.31 ? 8 : a > -0.3 ? 6 : 5);
      }
      for (let i = 0; i < 3; i++) {
        const delay = (t + i * 2.82) % 8.3;
        if (delay > 1.3) continue;
        for (let k = 0; k < 10; k++)
          stamp(
            k ? '/' : '*',
            108 + i * 236 - delay * 126 + 6 * k,
            -13 + delay * 103 - 5 * k,
            k === 0 ? 9 : max(1, 7 - k),
          );
      }
      for (const s of waters) {
        const n =
          sin(s.phase + t * 0.8) + cos(s.low - t * 1.18) + 0.6 * sin(s.x * 0.043 + s.y * 0.23 + t * 0.52);
        const k = clamp(floor(2 + n + 1.35 * s.r), 0, 5);
        const gleam = abs(s.x - 304 + 55 * sin(s.y * 0.065 + t * 0.39)) < 47 + 12 * n;
        if (k) stamp(' .:~-='[k], s.x, s.y, gleam ? 10 + min(k, 4) : k < 3 ? 2 : 3);
        if (s.q > 0.989 && n > 1.35) stamp('+', s.x, s.y, 14);
      }
    }
    function circle(x, y, rx, ry, slope, t, shade, count) {
      const c = cos(slope),
        s = sin(slope);
      for (let i = 0; i < count; i++) {
        const a = (TAU * i) / count + t;
        const u = rx * cos(a),
          v = ry * sin(a);
        stamp(
          i % 9 === 0 ? '+' : i % 4 === 0 ? 'o' : '.',
          x + u * c - v * s - 2,
          y + v * c + u * s - 3,
          i % 9 === 0 ? shade + 2 : shade,
        );
      }
    }
    // Tapered articulated tentacles. Normals along a cubic spine place ridges and suckers.
    const arms = [
      [8, 119, 62, 157, 209, 173, 93, 206, 12],
      [35, 98, 137, 192, 242, 105, 201, 51, 15],
      [38, 86, 152, 133, 81, -7, 171, 14, 11],
      [20, 105, 130, 146, 143, 37, 78, 40, 10],
      [11, 112, 44, 192, 112, 180, 102, 116, 10],
    ];
    function tentacle(side, index, t, rage) {
      const [ax, ay, bx, by, cx, cy, dx, dy, width] = arms[index];
      const phase = t * (0.68 + index * 0.048) + side * 2.6 + index * 2.18;
      const flex = sin(phase) * 15;
      const qx = cx + cos(phase * 0.83) * 19,
        qy = cy + flex;
      const ex = dx + sin(phase * 0.9) * 16,
        ey = dy + cos(phase) * 18;
      let lastX = ax,
        lastY = ay;
      const count = index === 0 ? 42 : 54;
      for (let j = 1; j <= count; j++) {
        const u = j / count,
          v = 1 - u;
        const x = v * v * v * ax + 3 * v * v * u * bx + 3 * v * u * u * qx + u * u * u * ex;
        const y = v * v * v * ay + 3 * v * v * u * by + 3 * v * u * u * qy + u * u * u * ey;
        const vx = x - lastX,
          vy = y - lastY,
          len = hypot(vx, vy) || 1;
        lastX = x;
        lastY = y;
        const nx = -vy / len,
          ny = vx / len;
        const r = width * (1 - u ** 1.35) + 1;
        const twist = sin(phase + u * 8);
        for (let off = -r; off < r; off += 5) {
          const a = off / r;
          const lit = clamp(round((1 - abs(a + 0.34 * twist)) * 4), 0, 4);
          const glyph = lit === 4 ? '@' : lit === 3 ? '#' : lit === 2 ? '%' : lit === 1 ? 'x' : ':';
          stamp(glyph, moonX + side * (x + nx * off) - 2, y + off * ny - 3, (rage ? 17 : 16) + lit, true);
        }
        if (j % 3 === 0 && r > 4)
          stamp('o', moonX + side * (x + nx * r * 0.68) - 2, y + ny * r * 0.68 - 3, rage ? 27 : 7, true);
        if (r < 4 && j % 2 === 1)
          stamp(
            j + 2 >= count ? '*' : vx * vy * side > 0 ? '\\' : '/',
            moonX + side * x - 2,
            y - 3,
            20,
            true,
          );
      }
    }
    function oracle(t, stage) {
      const cx = moonX,
        cy = moonY + sin(t * 0.76) * 3,
        rage = stage === 3;
      if (stage === 4) {
        circle(cx, cy, 98, 70, -0.18, t * 0.12, 12, 82);
        circle(cx, cy, 105, 45, 0.26, -t * 0.14, 5, 86);
        for (let a = -49; a <= 49; a += 7)
          for (let b = -51; b <= 51; b += 6) {
            const r = hypot(a, b);
            if (r < 49) stamp(r > 40 ? '@' : r > 37 ? 'O' : ' ', cx + b, cy + a, r > 45 ? 26 : 28, true);
          }
        for (const s of [-1, 1])
          for (let i = 0; i < 6; i++) {
            const x = cx + s * (11 + i * 4),
              y = cy + 13 - i * 4;
            stamp(s < 0 ? '\\' : '/', x, y, 14);
            stamp('>', x, y + 6, 15);
          }
        flash(cx + 2, cy + 14, 28);
        return;
      }
      circle(cx, cy, 85, 76, 0.08, t * 0.077, 18, 84);
      circle(cx, cy, 97, 72, -0.22, -t * 0.057, 6, 78);
      for (const i of [2, 3, 1, 0]) for (const s of [-1, 1]) tentacle(s, i, t, rage);
      // The broken crown and the iris are separate, so the gaze follows the traveler.
      const lift = sin(t * 0.67) * 2;
      for (let j = -9; j <= 8; j++)
        for (let k = -11; k <= 11; k++) {
          const x = k * 6,
            y = j * 7;
          const a = abs(x) / 62,
            b = (y + 8) / 61,
            r = hash(k, j);
          const shape = a * a + b * b;
          const crown = y < -38 && y > -62 + 19 * abs(sin(x * 0.12)) && abs(k) < 8;
          if (shape > 1 && !crown) continue;
          const tone = clamp(floor(2.2 + r + sin(a * 12 + b * 4 + t * 0.43) - shape * 1.44), 0, 4);
          const glyph = crown ? 'A' : shape > 0.79 ? '#' : r > 0.68 ? '@' : r > 0.45 ? '%' : '+';
          stamp(glyph, cx + x - 2, cy + y - 3, 16 + tone, true);
        }
      for (const s of [-1, 1]) {
        tentacle(s, 4, t, rage);
        for (let k = 0; k < 6; k++) {
          stamp(s < 0 ? '\\' : '/', cx + s * (25 + 5 * k) - 2, cy - 36 - k * 4, 19, true);
          stamp('o', cx + s * (45 - 5 * k) - 2, cy + 26 + k * 4, 20, true);
        }
        for (let k = 0; k < 3; k++) stamp('V', cx + s * (13 + k * 6) - 2, cy + 39 + k * 4, 7, true);
      }
      const open = 1 - 0.9 * max(0, cos(t * 1.31 + 2)) ** 96;
      const target = (actor.x - cx) * 0.03;
      for (let i = -8; i <= 8; i++) {
        const x = i * 6,
          aperture = 27 * (1 - (x / 52) ** 2) * open;
        for (let j = -4; j <= 4; j++) {
          const y = j * 7;
          if (abs(y) > aperture + 4) continue;
          const r = hypot(x - target, y - lift);
          let ch = r < 9 ? '#' : r < 17 ? '@' : r < 24 ? '%' : 'x';
          let c = r < 9 ? 22 : r < 17 ? 26 : r < 24 ? 27 : 21;
          if (rage && r >= 9) c = r < 17 ? 14 : r < 24 ? 15 : 20;
          if (abs(y) > aperture - 2) {
            c = rage ? 14 : 25;
            ch = y < 0 ? '_' : '~';
          } else if (abs(x - target) < 6 && abs(y) < 18) {
            c = 1;
            ch = '|';
          }
          stamp(ch, cx + x - 2, cy + y - 3, c, true);
        }
      }
      if (open > 0.65) stamp('+', cx + target + 5, cy - 11, 9, true);
    }
    let actor = { x: 65, y: 315 };
    function demon(t, awake) {
      const x = 563,
        y = 164 + round(sin(t * 1.25) * 3);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          const base = y + 5 - 36 * sin(i * 0.2) - i * 1.7 + sin(t * 1.37) * i * 0.72;
          const height = 42 - 14 * abs(sin(i * 0.64)) + cos(i * 0.27) * 6;
          for (let j = 0; j <= height; j += 7) {
            const ridge = j === 0 || i % 4 === 0;
            stamp(
              ridge ? (side === 1 ? '/' : '\\') : j < 14 ? '#' : '%',
              x + side * (14 + i * 5),
              base + j,
              ridge ? 24 : j < 18 ? 23 : 22,
              true,
            );
          }
        }
        for (let j = 0; j < 6; j++) {
          const u = x + side * (12 + sin(j * 0.48) * 16);
          stamp(j < 3 ? '#' : side === 1 ? '\\' : '/', u, y - 12 - 6 * j, j > 3 ? 27 : 24, true);
        }
        for (let j = 0; j < 5; j++) {
          stamp('#', x + side * (15 + 3 * j), y + 12 + j * 5, 23, true);
          stamp('X', x + side * (19 + 3 * j), y + 11 + j * 5, 25, true);
        }
        for (let j = 0; j < 12; j++) {
          const phase = (t * 11 + j * 3.1) % 42;
          stamp(
            j % 2 ? '*' : '.',
            x + side * (34 + sin(phase * 0.16 + j) * 16),
            y + 46 - phase,
            phase < 21 ? 26 : 24,
          );
        }
      }
      const head = [
        ' /^^^\\ ',
        '<#@#@#>',
        'x#X#X#x',
        ' \\V@V/ ',
        '  >v<  ',
        '/##O##\\',
        ' |@X@| ',
        '  [%]  ',
        ' /###\\ ',
        '/X|#|X\\',
      ];
      head.forEach((row, i) => centered(row, x + 3, y - 17 + i * 7, i < 5 ? 24 : i === 5 ? 26 : 23));
      stamp(awake ? '*' : '>', x - 7, y - 3, 28, true);
      stamp(awake ? '*' : '<', x + 7, y - 3, 28, true);
      flash(x + 2, y + 22, awake ? 28 : 26, 0);
    }
    function bridge(a, b, secret) {
      const [x, y] = map[a],
        [i, j] = map[b];
      const count = max(5, round(hypot(x - i, y - j) / 6));
      for (let step = 0; step <= count; step++) {
        const q = step / count,
          xx = x + (i - x) * q,
          yy = y + (j - y) * q + 6 * sin(PI * q);
        const u = abs(i - x) > abs(j - y);
        const plank = u ? '|' : '=';
        stamp(plank, xx - 2, yy, secret ? 13 : 5, true);
        stamp(plank, xx + (u ? -2 : 3), yy + (u ? 5 : 0), secret ? 11 : 3, true);
        stamp(u ? '_' : '|', xx - (u ? 1 : 3), yy - 4, secret ? 15 : 7);
        if (step % 4 === 1) {
          stamp('i', xx - 2, yy - 6, secret ? 14 : 26);
          stamp('|', xx - 2, yy + 9, secret ? 10 : 2);
        }
      }
    }
    function island(x, y, i, lit) {
      const w = i === 4 ? 8 : i === 7 ? 7 : 5;
      // Cross-sections of crumbling columns, with long strands of starlit moss.
      for (let k = -w; k <= w; k++) {
        const h = hash(k, i + 9);
        const n = round(2 + h * 3 + 1.8 * (1 - abs(k) / w));
        for (let j = 0; j < n; j++) {
          const level = clamp(floor(4.8 - j * 0.7) + floor(2 * h) - 1, 1, 5);
          const glyph = h > 0.54 ? (j % 2 ? '#' : '%') : j < 2 ? 'x' : '|';
          stamp(glyph, x - 2 + k * 6, y + j * 7 + 5, level, true);
        }
        if (h > 0.78) {
          for (let j = 0; j < 5; j++)
            stamp(j % 3 ? '|' : 'o', x - 2 + k * 6, y + 9 + j * 6, 12 - floor(j * 0.5));
        }
        for (let j = -1; j <= 1; j++) {
          const edge = (k * k) / (w * w) + (j * j) / 1.8;
          if (edge > 1.1) continue;
          const ramp = lit ? 12 : 5;
          stamp(
            j === 1 ? '=' : j === -1 ? '_' : edge > 0.7 ? '#' : h > 0.5 ? '~' : '-',
            x + k * 6 - 2,
            y + j * 6 - 2,
            j ? ramp + 1 : ramp,
            true,
          );
        }
      }
      for (const s of [-1, 1]) {
        stamp('i', x + s * w * 6 - 2, y - 9, lit ? 15 : 7, true);
        stamp('o', x + s * w * 6 - 2, y - 13, lit ? 27 : 13, true);
      }
    }
    function pine(x, y, h) {
      for (let i = 0; i < h; i++) {
        const n = min(5, floor(i * 0.59) + 1 - (i % 3 === 0 ? 1 : 0));
        centered(
          '/' + 'X'.repeat(n) + '^' + 'X'.repeat(n) + '\\',
          x,
          y + (i - h) * 6,
          i < 3 ? 12 : i % 3 ? 10 : 11,
        );
      }
      centered('|||', x, y, 11);
    }
    function candle(x, y, t, c) {
      stamp('i', x - 2, y, 26, true);
      stamp('o', x - 2, y - 6, c);
      stamp(sin(t * 6 + x) > 0 ? '*' : '+', x - 2, y - 10, c + 1);
    }
    function grounds(t, sim) {
      for (const [a, b] of edges) if (b !== 5 || sim.stage >= 3) bridge(a, b, b === 5);
      for (const i of [5, 1, 7, 4, 2, 6, 0, 3, 8]) {
        const [x, y] = map[i];
        const light =
          sim.stage >= 3 ||
          (i === 4 && sim.stage > 0) ||
          (fragments.includes(i) && !!(sim.stars & (1 << fragments.indexOf(i))));
        island(x, y, i, light);
      }
      pine(58, 213, 9);
      pine(27, 229, 7);
      pine(82, 220, 6);
      pine(13, 326, 10);
      pine(648, 330, 7);
      for (let j = 0; j < 7; j++) {
        const x = 197 - 5 * j;
        stamp('/', x, 205 + 5 * j, 7, true);
        stamp('\\', 207 + 5 * j, 205 + 5 * j, 7, true);
      }
      centered('~======+======~', 204, 237, 12);
      for (const x of [176, 224]) {
        for (let j = 0; j < 4; j++) stamp('|', x, 244 + 7 * j, 7, true);
        candle(x + 3, 245, t, 26);
      }
      for (let j = 0; j < 6; j++) {
        const y = 285 + j * 7;
        text('[%]', 552, y, 4);
        text('[#]', 610, y, 4);
      }
      centered('^====+====^', 589, 283, 7);
      centered('/O\\', 589, 291, 26);
      centered('(_)', 589, 298, 27);
      for (let j = 0; j < 9; j++) {
        const y = 155 + j * 8;
        for (const s of [-1, 1]) {
          const x = 561 + s * 42;
          centered(j % 3 === 0 ? '[=]' : '|#|', x, y, sim.stage < 2 ? 23 : 5);
          if (j === 0) centered('A', x, y - 8, sim.stage < 2 ? 26 : 13);
        }
      }
      if (sim.stage < 2) demon(t, sim.stage === 1);
      else {
        centered('   .-*-.   ', 564, 173, 12);
        centered('  /     \\  ', 564, 180, 7);
        centered(' /   +   \\ ', 564, 187, 13);
        for (const s of [-1, 1]) candle(564 + 23 * s, 224, t, 13);
      }
      // The lamp, west pier, mirror well and fragments.
      for (let k = 0; k < 3; k++) text('========', 32, 324 + k * 5, 5);
      centered(' |\\ ', 44, 282, 8);
      centered(' | \\', 44, 289, 8);
      centered(' |__\\', 44, 296, 8);
      centered('\\____/', 44, 303, 26);
      for (let j = 0; j < 4; j++) centered(j % 2 ? '(~~~)' : '{===}', 291, 331 + j * 4, j % 2 ? 13 : 6);
      for (const s of [-1, 1]) {
        const x = 324 + s * 35;
        centered('/^\\', x, 200, 7);
        centered('[+]', x, 207, sim.stage ? 26 : 5);
        centered('|%|', x, 214, 6);
        centered('|%|', x, 221, 6);
        centered('|%|', x, 228, 6);
        candle(x, 199, t, sim.stage ? 26 : 6);
      }
      const lamp = sim.stage ? 27 : 5;
      centered(' /^\\ ', 324, 207, lamp);
      centered('[ O ]', 324, 215, lamp);
      centered(' \\=/ ', 324, 223, lamp);
      centered('  |  ', 324, 231, lamp);
      if (sim.stage) flash(324, 218, 28, 0);
      if (sim.stage === 0)
        fragments.forEach((index, j) => {
          const [x, y] = map[index];
          if (!(sim.stars & (1 << j))) {
            const a = sin(t * 2.1 + j);
            circle(x, y - 16, 22, 15, 0.04, t * 0.32, 12, 11);
            flash(x, y - 16 + round(a * 3), 28);
          }
        });
      if (sim.stage >= 3) {
        centered('[  +  ]', 355, 168, 14);
        for (let j = 0; j < 6; j++) {
          const a = j * 1.7 + t * 1.41;
          stamp('+', 354 + cos(a) * 22, 168 + sin(a) * 11, 14);
        }
      }
    }
    function quill(x, y, t, dir, moving) {
      const bob = moving ? abs(sin(t * 13)) * 4 : sin(t * 2.7);
      centered('(___)', x, y + 1, 10);
      centered('^v^', x, y - 27 - bob, 14);
      centered(dir === 1 ? '(@>' : '<@)', x, y - 20 - bob, 15);
      stamp(dir === 1 ? '>' : '<', x + dir * 10 - 3, y - 20 - bob, 27);
      centered(dir === 1 ? '~~=v' : 'v=~~', x - 5 * dir, y - 13 - bob, 25);
      centered(moving && sin(t * 13) > 0 ? '/i' : 'i\\', x, y - 6 - bob, 14);
      stamp('~', x - 21 * dir - 3, y - 14 - bob + sin(t * 7) * 3, 25);
      stamp('v', x - 12 * dir - 3, y - 7 - bob, 13);
      if (!moving) {
        centered('V', x, y - 41 + sin(t * 2) * 2, 15);
        centered('---', x, y - 47 + sin(t * 2) * 2, 13);
      }
    }
    // Three glyphs magnified from the same bitmap alphabet as the valley.
    function runes(t, sim) {
      for (let j = 64; j <= 190; j++) words.fill(paper, j * W + 112, j * W + 560);
      for (const y of [62, 184]) {
        for (let x = 114; x <= 554; x += 6) stamp(x % 18 ? '=' : '+', x, y, x % 18 ? 5 : 7);
        for (const x of [114, 261, 410, 553]) flash(x, y + 3, 27, 0);
      }
      for (const x of [112, 555])
        for (let y = 69; y <= 181; y += 8) stamp(y % 3 ? '|' : 'o', x, y, y % 3 ? 6 : 20);
      for (let i = 0; i < 3; i++) {
        const x = 188 + 148 * i,
          y = 127,
          ch = symbols[sim.dials[i]];
        const lit = sim.flash === i;
        const c = lit ? 26 : sim.dials[i] === solution[i] ? 12 : 18;
        circle(x, y, 52, 47, 0, t * 0.24, c, 39);
        circle(x, y, 58, 53, 0, -t * 0.39, c - 1, 46);
        glyphs[ch].forEach((bits, k) => {
          for (let j = 0; j < 5; j++)
            if (bits & (16 >> j)) stamp(k % 2 ? '#' : '@', x - 17 + 7 * j, y - 27 + 8 * k, c + 2);
        });
        if (i < 2) centered('>>>', x + 74, y - 4, 7);
      }
    }
    return (sim, t) => {
      actor = sim;
      atmosphere(t, sim.stage === 4);
      oracle(t, sim.stage);
      grounds(t, sim);
      if (sim.puzzle) runes(t, sim);
      quill(sim.x, sim.y, t, sim.dir, sim.walking);
      if (sim.effect && t - sim.effect.at < 0.7) {
        const q = (t - sim.effect.at) / 0.7;
        circle(sim.effect.x, sim.effect.y, 14 + 40 * q, 10 + 29 * q, 0, t, 13, 19);
      }
      g.putImageData(image, 0, 0);
    };
  }

  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  function button(key, name, fn, cls = '') {
    const node = el('button', 'nv-button ' + cls, name);
    node.type = 'button';
    node.dataset.valley = key;
    node.dataset.cursor = 'hand';
    node.onclick = fn;
    return node;
  }
  function shortest(from, to, stage) {
    const queue = [[from]],
      visited = new Set([from]);
    while (queue.length) {
      const path = queue.shift(),
        node = path.at(-1);
      if (node === to) return path.slice(1);
      for (const next of neighbors[node]) {
        if (next < 0 || visited.has(next) || (next === 5 && stage < 3)) continue;
        visited.add(next);
        queue.push([...path, next]);
      }
    }
    return [];
  }
  // Pressing any rune advances it and its clockwise neighbor one step in Z/3.
  function hintFor(dials) {
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++)
        for (let c = 0; c < 3; c++) {
          const turns = [a, b, c];
          if (dials.every((v, i) => (v + turns[i] + turns[(i + 2) % 3]) % 3 === solution[i]))
            return turns.findIndex((n) => n > 0);
        }
    return -1;
  }

  window.IslandTrips.register('valley', ({ d, t, motion, read, write, go, award, has }) => {
    const saved = read({}) || {},
      ids = [1, 2, 3, 4].map((i) => 'valley-' + i);
    let stage = 0;
    ids.forEach((id, i) => {
      if (has(id)) stage = i + 1;
    });
    const start =
      Number.isInteger(saved.place) && map[saved.place] && !(saved.place === 5 && stage < 3)
        ? saved.place
        : 0;
    const sim = {
      x: map[start][0],
      y: map[start][1],
      place: start,
      stage,
      dir: 1,
      stars: stage
        ? 7
        : Number.isInteger(saved.stars) && saved.stars >= 0 && saved.stars <= 7
          ? saved.stars
          : 0,
      dials:
        Array.isArray(saved.dials) &&
        saved.dials.length === 3 &&
        saved.dials.every((v) => [0, 1, 2].includes(v))
          ? [...saved.dials]
          : [2, 0, 0],
      puzzle: stage === 2 && start === 4 && saved.puzzle === true,
      walking: false,
      flash: -1,
      effect: null,
    };
    const controller = new AbortController();
    const on = (node, type, fn, capture = false) =>
      node.addEventListener(type, fn, { capture, signal: controller.signal });
    const chime = (note) => window.site?.chime?.(note);
    let alive = true,
      playing = true,
      battle = false,
      clock = 0,
      last = 0,
      frame = 0,
      route = [];
    const root = el('div', 'nv-valley');
    const canvas = el('canvas', 'nv-field');
    canvas.width = W;
    canvas.height = H;
    canvas.tabIndex = 0;
    canvas.setAttribute(
      'aria-label',
      t('夜谷九处石台。按方向键移动，E 互动。', 'Nine stone islands. Arrow keys move. E interacts.'),
    );
    canvas.dataset.cursor = 'walk';
    const paint = artwork(canvas);
    const spots = el('div', 'nv-spots');
    const board = el('div', 'nv-board', canvas, spots);
    const placeLabel = el('span', 'nv-place');
    const phaseLabel = el('span', 'nv-phase');
    const status = el('span', 'nv-status');
    const keys = el('span', 'nv-keys');
    const line = el('div', 'nv-log', phaseLabel, placeLabel, keys, status);
    const story = el('p', 'nv-story');
    story.setAttribute('role', 'status');
    const directions = el('div', 'nv-directions');
    const arrowNames = [
      ['北', 'North'],
      ['东', 'East'],
      ['南', 'South'],
      ['西', 'West'],
    ];
    const arrows = arrowNames.map((label, i) => {
      const node = button('step-' + i, ['▲', '▶', '▼', '◀'][i], () => step(i), 'nv-step');
      node.dataset.cursor = 'walk';
      node.setAttribute('aria-label', t(...label));
      directions.append(node);
      return node;
    });
    const action = button('action', '', interact, 'nv-gold');
    const follow = button('seek', t('寻路', 'Find path'), seek);
    follow.dataset.cursor = 'travel';
    const actions = el('div', 'nv-actions', directions, el('div', 'nv-move', follow, action));
    const message = el('div', 'nv-message', story, actions);
    const glyphNames = [t('月', 'Moon'), t('潮', 'Tide'), t('羽', 'Wing')];
    const spells = el('div', 'nv-spells');
    const spellButtons = symbols.map((_, i) => {
      const tile = button('rune-' + i, '', () => turn(i), 'nv-spell');
      tile.dataset.rune = i;
      spells.append(tile);
      return tile;
    });
    const hint = button('hint', t('听回音', 'Hint'), () => showHint());
    const leave = button('leave', t('离开祭坛', 'Leave altar'), () => setPuzzle(false));
    const puzzle = el('div', 'nv-puzzle', spells, el('div', 'nv-runes-actions', hint, leave));
    const footer = el('div', 'nv-footer', message, puzzle);
    root.append(board, line, footer);
    d.body.replaceChildren(root);

    const name = (i) => t(map[i][2], map[i][3]);
    const markers = map.map(([x, y], i) => {
      const node = button('spot-' + i, '', () => travel(i), 'nv-spot');
      node.dataset.spot = i;
      node.style.left = (x / W) * 100 + '%';
      node.style.top = ((y - 9) / H) * 100 + '%';
      node.dataset.cursor = 'travel';
      spots.append(node);
      return node;
    });
    const phases = [
      t('雾中灯', 'Mist Lantern'),
      t('灰烬门', 'Ash Gate'),
      t('听潮咒', 'Tidesong'),
      t('万触古神', 'The Hushed Deep'),
      t('回声之羽', 'Echo Feather'),
    ];
    function save() {
      write({ place: sim.place, stars: sim.stars, dials: [...sim.dials], puzzle: sim.puzzle });
    }
    function targets() {
      if (sim.stage === 0 && sim.stars !== 7) return fragments.filter((_, j) => !(sim.stars & (1 << j)));
      return [[4], [7], [4], [5], [5]][sim.stage];
    }
    function currentStory() {
      if (sim.puzzle)
        return t(
          '石刻写着「月、潮、羽」。回声要倒着念。点一枚符，它和右邻一同轮转，最后一枚会带动第一枚。',
          'The carving reads Moon, Tide, Wing. Echo it backwards. A rune turns with its right neighbor. The last turns the first.',
        );
      if (!sim.stage && sim.stars === 7)
        return t(
          '三枚星屑在掌心发烫。去桥心的回音祭坛，点亮雾中灯。',
          'The three sparks are warm. Light the lamp at the Echo Altar in the middle.',
        );
      return [
        t(
          '雾门在身后合拢，鲸的回声断了。点三处金星拾取星屑，给雾中灯添火。',
          'The fog gate closes behind Quetzal. The whale’s echo is gone. Visit the three gold stars to feed the lamp.',
        ),
        t(
          '雾散了，守渊魔弥烬拦在东边的灰烬门。它怕冷。让寒霜先行。',
          'The mist lifts. The Emberwarden guards the eastern gate. Lead with frost.',
        ),
        t(
          '弥烬消散了。灰里浮出一行字：「欲闻鲸歌，倒读其声。」回祭坛试试。',
          'The Emberwarden vanishes. In the ash you read “Reverse the notes to hear the whale.” Return to the altar.',
        ),
        t(
          '古神缄海把鲸歌锁在梦里。踏上北边的沉星台唤醒它，留心它变换的弱点。',
          'The Hushed Deep trapped the song in a dream. Wake it at the northern platform. Its weakness shifts.',
        ),
        t(
          '「回家吧。」是鲸的声音！回声在信使掌心凝成一根羽毛，指向日蚀台。',
          '“Come home.” The whale’s voice! Its echo forms a feather in Quetzal’s palm and points to the Eclipse Dais.',
        ),
      ][sim.stage];
    }
    const whispers = [
      [
        '船缆微微发颤。鲸仍在对岸，替信使守着归路。',
        'The mooring rope trembles. A whale keeps watch over the voyage home.',
      ],
      [
        '倒生的松针都朝着同一个方向。风从灰烬门吹来。',
        'Every pine needle points away from the Ash Gate. The wind begins there.',
      ],
      [
        '亭柱上刻着一圈小字：「灰怕霜，潮听月，羽认风。」',
        'The pillar reads “Ash fears frost. Tides hear the moon. Feathers know the wind.”',
      ],
      ['泉里映着一轮月，抬头却只见一只眼。', 'A moon shines in the well. Look up and you see only an eye.'],
      ['石灯的灯芯还冷，三枚星屑才够引火。', 'The wick is cold. It takes three sparks to kindle this lamp.'],
      [
        '归鸟都在这里歇过脚，石头上满是细小的爪印。',
        'Tiny footprints mark this stone. Every bird on its way home has rested here.',
      ],
      [
        '石阶下压着半张谱。末尾的音符连回了第一个。',
        'A torn score lies beneath the steps. The final note leads back to the first.',
      ],
      [
        '焦黑的门楣上还有余温。只有灯能照出门后的影子。',
        'The gate still smolders. Only the lamp can reveal what waits beyond.',
      ],
      [
        '谁摘掉了钟舌？海雾里，钟声却从远处倒着传来。',
        'The bell has lost its clapper. Yet a chime rolls backwards through the mist.',
      ],
    ];
    function refresh(text = '') {
      const goals = targets();
      const here = goals.includes(sim.place);
      root.dataset.phase = sim.stage;
      root.dataset.walking = String(sim.walking);
      root.dataset.place = sim.place;
      phaseLabel.textContent = phases[sim.stage];
      placeLabel.textContent = name(sim.place);
      keys.textContent = sim.puzzle
        ? t('1 2 3 转动 · H 提示 · Esc 离开', '1 2 3 turn · H hint · Esc leave')
        : t('方向键移动 · E 互动 · H 寻路', 'Arrows move · E interact · H find path');
      status.textContent = sim.puzzle
        ? 'O  ~  V'
        : !sim.stage
          ? '*  ' + (3 - fragments.filter((_, j) => !(sim.stars & (1 << j))).length) + '/3'
          : sim.stage + ' / 4';
      markers.forEach((node, i) => {
        const target = goals.includes(i),
          current = i === sim.place;
        node.hidden = i === 5 && sim.stage < 3;
        node.setAttribute('aria-current', current ? 'location' : 'false');
        node.classList.toggle('nv-goal', target);
        node.classList.toggle('nv-spark', target && fragments.includes(i));
        const title = name(i) + (target ? t(' · 目标', ' · Goal') : '');
        node.title = title;
        node.setAttribute('aria-label', title);
      });
      arrows.forEach((node, i) => {
        const pos = neighbors[sim.place][i];
        const blocked = pos < 0 || (pos === 5 && sim.stage < 3);
        node.setAttribute('aria-disabled', String(blocked));
        node.title = t(...arrowNames[i]) + (blocked ? '' : ' · ' + name(pos));
        node.setAttribute('aria-label', node.title);
      });
      const word = [
        t('点灯', 'Light lamp'),
        t('挑战弥烬', 'Challenge'),
        t('解咒', 'Solve runes'),
        t('唤醒古神', 'Awaken'),
        t('去日蚀台', 'Eclipse Dais'),
      ][sim.stage];
      action.textContent = here || sim.stage === 4 ? word : t('调查', 'Inspect');
      action.setAttribute('aria-label', action.textContent + ' [E]');
      action.title = action.ariaLabel;
      follow.hidden = here || sim.stage === 4;
      actions.hidden = sim.puzzle;
      puzzle.hidden = !sim.puzzle;
      spots.hidden = sim.puzzle;
      spellButtons.forEach((btn, i) => {
        const n = sim.dials[i];
        btn.textContent = i + 1 + ' · ' + symbols[n] + ' ' + glyphNames[n];
        btn.classList.toggle('nv-lit', n === solution[i]);
      });
      story.textContent = text || currentStory();
      request();
    }
    function earn(n) {
      if (sim.stage >= n) return;
      sim.stage = n;
      if (!has(ids[n - 1])) award(ids[n - 1]);
      chime('win');
      sim.effect = { x: sim.x, y: sim.y - 10, at: clock };
      save();
      refresh();
    }
    function available() {
      return alive && playing && !battle && !document.hidden;
    }
    function focusMap() {
      canvas.focus({ preventScroll: true });
    }
    function arrive(index) {
      sim.place = index;
      sim.x = map[index][0];
      sim.y = map[index][1];
      const j = fragments.indexOf(index);
      let text = '';
      if (sim.stage === 0 && j >= 0 && !(sim.stars & (1 << j))) {
        sim.stars |= 1 << j;
        sim.effect = { x: sim.x, y: sim.y - 12, at: clock };
        chime([523, 659, 784][j]);
        if (sim.stars !== 7)
          text = t(
            '拾起一枚星屑。还有光，藏在别处的雾里。',
            'A spark gathered. More lights glimmer across the mist.',
          );
      }
      if (!route.length) {
        sim.walking = false;
        save();
        refresh(text);
      }
    }
    function travel(index) {
      if (!available() || sim.puzzle || index < 0) return;
      if (index === 5 && sim.stage < 3) {
        refresh(
          t(
            '北桥沉在雾里，祭坛能唤它回来。',
            'The north bridge sleeps beneath the mist. Wake it at the altar.',
          ),
        );
        return;
      }
      if (sim.walking) return;
      if (index === sim.place) {
        interact();
        return;
      }
      const path = shortest(sim.place, index, sim.stage);
      if (!path.length) return;
      route = path;
      focusMap();
      sim.walking = true;
      root.dataset.walking = 'true';
      if (!motion()) {
        while (route.length) arrive(route.shift());
      }
      request();
    }
    function seek() {
      const goal = targets().sort(
        (a, b) => shortest(sim.place, a, sim.stage).length - shortest(sim.place, b, sim.stage).length,
      )[0];
      if (goal !== undefined) travel(goal);
    }
    function step(i) {
      if (!available() || sim.puzzle || sim.walking) return;
      const index = neighbors[sim.place][i];
      if (index >= 0) travel(index);
    }
    function interact() {
      if (!available() || sim.walking || sim.puzzle) return;
      if (sim.stage === 4) {
        go('eclipse');
        return;
      }
      if (!targets().includes(sim.place)) {
        if (sim.place === 4 && sim.stage >= 1)
          refresh(
            t('灯焰安稳，火里映着一条通往灰烬门的路。', 'A path to the Ash Gate shimmers in the flame.'),
          );
        else if (sim.place === 7 && sim.stage >= 2)
          refresh(t('余烬里那道咒文，要回祭坛才能解开。', 'The spell in the embers belongs at the altar.'));
        else refresh(t(...whispers[sim.place]));
        return;
      }
      switch (sim.stage) {
        case 0:
          if (sim.stars === 7) earn(1);
          break;
        case 1:
          fight('demon', 2);
          break;
        case 2:
          setPuzzle(true);
          break;
        case 3:
          fight('oracle', 4);
          break;
      }
    }
    function fight(enemy, next) {
      if (!window.StarMagic?.fight) {
        refresh(t('法阵还未亮起。请稍后再试。', 'The circle is still dark. Try again in a moment.'));
        return;
      }
      battle = true;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      const finish = (won) => {
        if (!alive || !battle) return;
        battle = false;
        if (won) earn(next);
        else
          refresh(
            t(
              '雾中灯护着信使回到了原处。准备好再战吧。',
              'The lamp brought Quetzal back. Try again whenever you’re ready.',
            ),
          );
        action.focus({ preventScroll: true });
        request();
      };
      window.StarMagic.fight({ enemy, win: () => finish(true), flee: () => finish(false) });
    }
    function setPuzzle(open) {
      if (!available() || sim.stage !== 2 || sim.place !== 4) return;
      sim.puzzle = open;
      sim.flash = -1;
      save();
      refresh();
      (open ? spellButtons[0] : action).focus({ preventScroll: true });
    }
    function turn(i) {
      if (!available() || !sim.puzzle) return;
      for (const j of [i, (i + 1) % 3]) sim.dials[j] = (sim.dials[j] + 1) % 3;
      sim.flash = -1;
      chime([392, 493.88, 587.33][sim.dials[i]]);
      if (sim.dials.every((v, j) => v === solution[j])) {
        sim.puzzle = false;
        earn(3);
        focusMap();
      } else {
        save();
        refresh();
      }
    }
    function showHint() {
      if (!available() || !sim.puzzle) return;
      sim.flash = hintFor(sim.dials);
      const n = sim.flash + 1;
      refresh(
        t(
          '回声是 羽、潮、月。下一步转第 ' + n + ' 枚，再听一次。',
          'The echo is Wing, Tide, Moon. Turn rune ' + n + ' next. Listen again if needed.',
        ),
      );
    }
    function tick(now) {
      frame = 0;
      if (!available()) return;
      const dt = last ? clamp((now - last) * 0.001, 0, 0.07) : 1 / 60;
      last = now;
      const animated = motion();
      if (animated) clock += dt;
      if (route.length) {
        const next = route[0],
          [x, y] = map[next];
        const dx = x - sim.x,
          dy = y - sim.y,
          dist = hypot(dx, dy);
        const step = dt * 266;
        if (abs(dx) > 1) sim.dir = Math.sign(dx);
        if (!animated || dist <= step) {
          route.shift();
          arrive(next);
        } else {
          sim.x += (dx * step) / dist;
          sim.y += (dy * step) / dist;
        }
      }
      paint(sim, clock);
      if (animated || route.length) request();
      else last = 0;
    }
    function request() {
      if (!frame && available()) frame = requestAnimationFrame(tick);
    }
    on(canvas, 'click', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W,
        y = ((e.clientY - r.top) / r.height) * H;
      if (sim.puzzle) {
        if (y >= 60 && y <= 190 && x >= 114 && x <= 558) turn(clamp(floor((x - 114) / 148), 0, 2));
        return;
      }
      if (y < 148 && abs(x - moonX) < 90) {
        refresh(
          sim.stage === 3
            ? t('缄海睁开了眼。去北边的沉星台。', 'The Hushed Deep is awake. Reach the northern platform.')
            : currentStory(),
        );
        return;
      }
      const distance = ([u, v]) => hypot(x - u, y - v + 8);
      const closest = map.reduce((best, point, i) => (distance(point) < distance(map[best]) ? i : best), 0);
      if (distance(map[closest]) < 55) travel(closest);
    });
    on(
      d.el,
      'keydown',
      (e) => {
        if (!available() || e.altKey || e.metaKey || e.ctrlKey || e.isComposing || e.defaultPrevented) return;
        const key = e.key.toLowerCase();
        const direct = { arrowup: 0, w: 0, arrowright: 1, d: 1, arrowdown: 2, s: 2, arrowleft: 3, a: 3 }[key];
        const handled = (fn) => {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) fn();
        };
        if (sim.puzzle) {
          if (['1', '2', '3'].includes(key)) handled(() => turn(+key - 1));
          else if (key === 'h' || key === '?') handled(showHint);
          else if (key === 'escape') handled(() => setPuzzle(false));
          else if (direct !== undefined)
            handled(() => {
              const index = max(0, spellButtons.indexOf(document.activeElement));
              spellButtons[(index + ([0, 3].includes(direct) ? 2 : 1)) % 3].focus();
            });
          return;
        }
        if (direct !== undefined) handled(() => step(direct));
        else if (key === 'e' || (e.target === canvas && (key === ' ' || key === 'enter'))) handled(interact);
        else if (key === 'h' || key === '?') handled(seek);
      },
      true,
    );
    on(document, 'visibilitychange', () => {
      last = 0;
      if (!document.hidden) request();
    });
    on(matchMedia('(prefers-reduced-motion:reduce)'), 'change', request);
    d.pause = (paused) => {
      playing = !paused;
      last = 0;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else request();
    };
    d.resume = () => d.pause(false);
    d.destroy = () => {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(frame);
      controller.abort();
      save();
    };
    if (sim.puzzle && sim.dials.every((v, j) => v === solution[j])) {
      sim.puzzle = false;
      earn(3);
    }
    refresh();
    paint(sim, 0);
  });
})();
