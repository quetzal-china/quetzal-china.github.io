// Star Magic. All art is drawn with a small atlas of hand-lettered ASCII glyphs.
(() => {
  'use strict';

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const { sin, cos, abs, hypot, round, floor, sqrt, PI } = Math;
  const tau = PI * 2;
  const letters = {
    '.': [0, 0, 0, 0, 0, 4, 0],
    ',': [0, 0, 0, 0, 0, 4, 8],
    ':': [0, 4, 0, 0, 0, 4, 0],
    '-': [0, 0, 0, 14, 0, 0, 0],
    _: [0, 0, 0, 0, 0, 0, 31],
    '~': [0, 0, 0, 9, 22, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    '+': [0, 0, 4, 14, 4, 0, 0],
    '*': [0, 21, 14, 31, 14, 21, 0],
    '>': [0, 16, 8, 4, 8, 16, 0],
    '<': [0, 1, 2, 4, 2, 1, 0],
    "'": [4, 4, 8, 0, 0, 0, 0],
    '|': [4, 4, 4, 4, 4, 4, 4],
    '/': [1, 1, 2, 4, 8, 16, 16],
    '\\': [16, 16, 8, 4, 2, 1, 1],
    '#': [10, 31, 10, 10, 31, 10, 0],
    '%': [17, 2, 2, 4, 8, 8, 17],
    '^': [0, 0, 4, 10, 17, 0, 0],
    '@': [14, 17, 23, 21, 23, 16, 15],
    o: [0, 0, 14, 17, 17, 17, 14],
    O: [14, 17, 17, 17, 17, 17, 14],
    v: [0, 0, 17, 17, 10, 4, 4],
    i: [4, 0, 12, 4, 4, 4, 14],
    '!': [4, 4, 4, 4, 4, 0, 4],
    x: [0, 0, 17, 10, 4, 10, 17],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
    X: [17, 17, 10, 4, 10, 17, 17],
    M: [17, 27, 21, 21, 17, 17, 17],
    W: [17, 17, 17, 21, 21, 27, 17],
    V: [17, 17, 17, 17, 17, 10, 4],
    A: [14, 17, 17, 31, 17, 17, 17],
    8: [14, 17, 17, 14, 17, 17, 14],
    '{': [6, 4, 4, 8, 4, 4, 6],
    '}': [12, 4, 4, 2, 4, 4, 12],
    S: [15, 16, 16, 14, 1, 1, 30],
    '(': [2, 4, 8, 8, 8, 4, 2],
    ')': [8, 4, 2, 2, 2, 4, 8],
    $: [4, 15, 20, 14, 5, 30, 4],
  };
  const flavors = {
    undertow: ['#0d2240', '#164369', '#166f8c', '#21aab1', '#46eccc', '#bcfff1'],
    bell: ['#18193c', '#303371', '#6451b0', '#a56ede', '#e99aff', '#ffe9ff'],
    demon: ['#2a102d', '#661b38', '#b42641', '#ed4d3a', '#ff9247', '#ffe798'],
    oracle: ['#191638', '#343571', '#674ca5', '#9863e5', '#d596ff', '#eae1ff'],
    eclipse: ['#171642', '#342672', '#6734af', '#924cca', '#f67ebd', '#ffe3b1'],
  };
  const light = ['#ff6559', '#71ebff', '#ffe168', '#5be1c6', '#b6ff88', '#ffaceb'];
  const CW = 126,
    CH = 32,
    mid = CW / 2;
  const hash = (x, y) =>
    (((Math.imul(x + 320, 1597334677) ^ Math.imul(y + 10, 3812015801)) >>> 0) % 149) / 149;

  function theater(canvas, id, seal = null) {
    const g = canvas.getContext('2d', { alpha: false });
    canvas.width = CW * 6;
    canvas.height = CH * 9;
    const chars = Object.keys(letters),
      codes = Object.fromEntries(chars.map((c, i) => [c, i + 1]));
    const colors = [
      '#040817',
      ...flavors[id],
      '#ff547a',
      '#ffc754',
      '#fff4bf',
      '#fafbff',
      '#77eeff',
      '#adffd2',
      '#f878bc',
      '#4966af',
      ...light,
    ];
    // Glyphs are cached once and blitted in one pass after all foreground occlusion.
    const atlas = document.createElement('canvas');
    atlas.width = 6 * (chars.length + 1);
    atlas.height = 9 * colors.length;
    const a = atlas.getContext('2d');
    colors.forEach((color, p) => {
      a.fillStyle = color;
      chars.forEach((char, i) =>
        letters[char].forEach((bits, y) => {
          for (let x = 0; x < 5; x++) if (bits & (16 >> x)) a.fillRect((i + 1) * 6 + x, p * 9 + y, 1, 1);
        }),
      );
    });
    const field = new Uint16Array(CW * CH);
    // Diffuse a hint of each glyph's light under it. This keeps the silhouettes
    // readable even when a phone scales the 5×7 lettering down to a few pixels.
    const haze = document.createElement('canvas');
    haze.width = CW;
    haze.height = CH;
    const mist = haze.getContext('2d'),
      image = mist.createImageData(CW, CH);
    const rgba = new Uint32Array(image.data.buffer);
    const palette = colors.map((hex) => {
      const pixels = new Uint8Array([
        ...hex
          .slice(1)
          .match(/../g)
          .map((c) => parseInt(c, 16)),
        255,
      ]);
      return new Uint32Array(pixels.buffer)[0];
    });
    function put(x, y, c, p) {
      x = round(x + mid);
      y = round(y);
      if (x >= 0 && x < CW && y >= 0 && y < CH) field[y * CW + x] = c ? (p << 8) | codes[c] : 0;
    }
    function span(x, y, text, p) {
      for (let i = 0; i < text.length; i++) put(x + i, y, text[i], p);
    }
    function line(x, y, u, v, c, p) {
      const steps = Math.max(1, Math.ceil(Math.max(abs(x - u), abs(y - v))));
      for (let j = 0; j <= steps; j++) put(x + ((u - x) * j) / steps, y + ((v - y) * j) / steps, c, p);
    }
    function disk(x, y, rx, ry, fn) {
      for (let j = -floor(ry); j <= floor(ry); j++) {
        const ext = floor(rx * sqrt(1 - (j / ry) ** 2));
        for (let i = -ext; i <= ext; i++) {
          const [c, p] = fn(i, j, ext);
          put(x + i, y + j, c, p);
        }
      }
    }
    function eye(x, y, r, p, t, slit = false) {
      const open = clamp((1 - cos(t * 1.9)) * 18, 0, 1);
      const h = Math.max(0.4, r * (slit ? 0.29 : 0.4) * open);
      disk(x, y, r, h + 0.8, (i, j, b) => {
        if (abs(i) === b || abs(j) > h - 0.1) return [j < 0 ? '^' : 'v', p];
        return ['', 0];
      });
      if (open < 0.2) {
        line(x - r, y, x + r, y, '=', p);
        return;
      }
      const drift = round(sin(t) * r * 0.16);
      disk(x, y, r * 0.79, h, (i, j) => {
        const dist = hypot((i - drift) * (slit ? 1.1 : 0.63), j);
        if (dist < h * 0.58) return [i === drift && j === -1 ? '*' : '', 10];
        if (dist < h * 0.9) return ['@', p];
        return [j < 0 ? '%' : '#', p === 7 ? 8 : 6];
      });
      if (r < 5) put(x, y, '@', 9);
    }

    function ring(x, y, r, t, p, count = 20) {
      for (let i = 0; i < 144; i++) {
        const angle = (i / 144) * tau;
        put(x + r * cos(angle), y + r * 0.58 * sin(angle), i % 4 ? '.' : '+', p);
      }
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * tau + t;
        put(x + r * cos(angle), y + r * 0.58 * sin(angle), '^+xo*~AS'[i % 8], i % 3 ? p + 1 : 8);
      }
    }

    function tendril(x, y, length, dx, dy, phase, t, glint) {
      let oldX = x,
        oldY = y;
      for (let i = 1; i <= length; i++) {
        const u = i / length,
          arc = phase + u * 4 + 0.38 * sin(0.9 * t + phase + u * 2);
        const a = x + dx * u + sin(arc) * u * 9,
          b = y + dy * u + cos(arc) * u * 4.6;
        const h = (1 - u) * 2.7;
        for (let j = -floor(h); j <= floor(h); j++)
          line(oldX, oldY + j, a, b + j, j < 0 ? '%' : j > 0 ? '@' : '#', j < 0 ? 5 : j > 0 ? 2 : 4);
        if (i % 5 === 0 && u < 0.8) put(a, b - floor(h), 'o', glint);
        oldX = a;
        oldY = b;
      }
      put(oldX, oldY, '*', glint);
    }

    function kraken(t, phase) {
      const y = 12 + round(0.7 * sin(t));
      for (const sign of [-1, 1])
        for (let k = 0; k < 4; k++) {
          tendril(
            sign * 4,
            y + 6,
            38,
            sign * (39 - k * 7),
            -11 + k * 7,
            sign + k * 0.65,
            t,
            phase > 1 ? 7 : 11,
          );
        }
      disk(0, y, 16, 11, (i, j, b) => {
        const q = abs(i),
          v = hash(i, j);
        if (q === b) return [i < 0 ? '/' : '\\', 6];
        if (q === b - 1 || j < -8) return ['#', 5];
        return [
          v > 0.8 ? '@' : v > 0.45 ? '%' : 'x',
          clamp(4 - floor((j + 8) / 7) + (v > 0.77 ? 1 : 0), 2, 5),
        ];
      });
      for (const s of [-1, 1]) {
        eye(7 * s, y + 1, 6, phase > 1 ? 7 : 8, t + 0.9, true);
        line(s * 13, y - 4, s * 2, y - 1, '#', 2);
        line(s * 13, y - 5, s * 2, y - 2, 'x', 5);
        line(s * 4, y + 4, s * 7, y + 7, 'M', 6);
        tendril(s * 4, y + 7, 25, 19 * s, 7, s + 3, t, 11);
        tendril(s * 2, y + 7, 23, 6 * s, 10, 6 + s, t, 8);
      }
      span(-3, y + 5, '<VVVVV>', 9);
      span(-2, y + 6, '\\###/', 1);
      span(-1, y + 7, '\\v/', 6);
      if (phase > 1) eye(0, y - 5, 4, 7, t + 1);
    }
    function bell(t, phase) {
      const h = round(2 * sin(t * 0.94));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 13; i++) put(s * (17 + i * 1.8), 15 - i + h, 'o', i % 3 ? 4 : 8);
        for (let j = 0; j < 4; j++)
          tendril(s * (3 + j * 4), 19 + h, 19, s * (j * 6 - 3), 10 + j * 0.7, j * 2 + t * 0.2, t, 11);
      }
      ring(0, 9 + h, 14, t / 3, 3, 13);
      for (let y = 3; y <= 20; y++) {
        const b = floor(6 + 10 * sqrt(1 - ((y - 15) / 12) ** 2) + Math.max(0, y - 15) ** 1.44);
        for (let x = -b; x <= b; x++) {
          const u = abs(x) / b,
            f = hash(x, y);
          let c = f > 0.62 ? '%' : '=',
            p = 2;
          if (u > 0.84 || y < 6) {
            c = '#';
            p = 4;
          }
          if (y === 7 || y === 17) {
            c = '=';
            p = 6;
          }
          if (abs(x) === b || y > 18) {
            c = '@';
            p = y % 2 ? 8 : 5;
          }
          if (abs(u - 0.65) < 0.08 && y < 17) {
            c = '|';
            p = 5;
          }
          put(x, y + h, c, p);
        }
      }
      eye(0, 12 + h, 10, phase > 1 ? 7 : 11, t + 1);
      const clapper = round(5 * sin(t * 2));
      line(0, 21 + h, clapper, 25 + h, '|', 6);
      disk(clapper, 26 + h, 3, 2, (x, y, b) => [abs(x) === b ? 'O' : '@', abs(x) === b ? 8 : 9]);
      for (const s of [-1, 1]) {
        const cx = 35 * s,
          cy = 12 + round(1.3 * sin(t + s));
        line(cx, 0, cx, cy - 4, '|', 4);
        for (let i = 0; i <= 5; i++)
          span(cx - 2 - i, cy - 3 + i, '/' + '~'.repeat(3 + 2 * i) + '\\', i === 4 ? 9 : 5);
        span(cx - 8, cy + 3, '(===============)', 8);
        put(cx, cy + 4, '@', 9);
        if (phase > 1) eye(cx, cy, 4, 7, t);
      }
    }
    function demon(t, phase) {
      const beat = sin(t * 2),
        heat = phase > 1 ? 8 : 7;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 35; i++) {
          const y = round(6 + 0.24 * abs(i - 21) + 0.14 * i + beat * i * 0.09);
          const x = (10 + i) * s;
          const upper = y - 4 - floor(5 * sin(i * 0.13));
          const lower = round(y + 11 + sin(i * 0.65) * 3 - i * 0.075);
          for (let j = upper; j <= lower; j++) {
            const c =
              j === upper ? 'M' : j < upper + 3 ? '#' : i % 9 === 0 ? '|' : '.:x%#'[floor(hash(i, j) * 5)];
            put(
              x,
              j,
              c,
              j === upper
                ? heat
                : j < upper + 2 || i % 9 === 0
                  ? 4
                  : j === lower
                    ? 5
                    : 1 + floor(hash(i, j) * 3),
            );
          }
        }
        for (let i = 0; i < 13; i++) {
          const x = round(7 + 10 * sin(i * 0.18));
          for (let j = 0; j <= floor((13 - i) * 0.6); j++)
            put((x + j - 2) * s, 12 - i, j ? '#' : '%', j === 0 ? 8 : i % 3 ? 5 : 4);
        }
      }
      for (let j = 0; j <= 24; j++) {
        const y = j + 5,
          w = round(j < 12 ? 6 + 8 * sin(j * 0.18) : 16 - j * 0.53);
        for (let x = -w; x <= w; x++) {
          const edge = abs(x) === w,
            v = hash(abs(x), j);
          put(x, y, edge ? 'M' : v < 0.4 ? '@' : '%', edge ? 5 : v > 0.4 ? 3 : 2);
        }
      }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 10; j++) {
          const x = (3 + j) * s,
            y = 15 - round(j * 0.31);
          put(x, y - 1, '_', 1);
          put(x, y, '#', 9);
          put(x, y + 1, '@', heat);
          put(x, y + 2, '~', 7);
        }
        for (let i = 0; i < 5; i++) {
          const x = s * (1 + 2 * i),
            y = 21 - floor(i * 0.8);
          put(x, y, 'V', 9);
          put(x, y + 1, 'v', 8);
        }
        line(s * 11, 20, 0, 26, '=', 7);
        for (let i = 0; i < 7; i++) line(s * (13 + i * 2), 22, s * (24 + i * 2), 31, '#', i % 2 ? 4 : 2);
      }
      if (phase > 1) eye(0, 9, 6, 8, t + 1.6);
      else span(-2, 9, '<*X*>', 8);
    }
    function oracle(t, phase) {
      const cy = 15 + round(sin(t * 0.8));
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const a = -1.22 + i * 0.49;
          tendril(13 * s * cos(a), cy + 7 * sin(a), 42, s * 31 * cos(a), 15 * sin(a), i * 0.65 + s, t, 13);
        }
      ring(0, cy, 25, t * 0.21, 3);
      disk(0, cy, 20, 12, (i, j, b) => [
        abs(i) === b ? 'O' : '%#@8'[floor(hash(i, j) * 4)],
        abs(i) === b ? 6 : abs(i) > b - 4 ? 4 : 2,
      ]);
      eye(0, cy, 18, phase > 1 ? 7 : 11, t + 0.7);
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8 + t * 0.19;
        const x = 41 * cos(a),
          y = cy + 13 * sin(a);
        eye(x, y, 5, i % 2 ? 13 : 8, t + i);
      }
      if (phase > 1) for (const s of [-1, 1]) eye(s * 8, cy + 8, 4, 8, t + 1);
    }
    function eclipse(t, phase) {
      const cy = 17 + sin(t) * 1.2;
      ring(5, 13, 21, t * 0.18, 4);
      disk(5, 13, 18, 12, (x, y, b) => [abs(x) > b - 2 ? '@' : '.', abs(x) > b - 2 ? 8 : 1]);
      for (let i = 0; i < 7; i++) {
        const y = 7 + 4 * i;
        for (let j = -46; j < 40; j++) {
          const offset = sin(j * 0.2 + t + i) * 1.8;
          if (hash(i, j) > 0.4) put(j, y + offset, '~', 2 + (i % 3));
        }
      }
      // A vast whale with a luminous rib cage, long flukes and an eclipsed sun.
      const tailY = cy - 8 + sin(t * 1.6) * 3;
      for (const s of [-1, 1])
        for (let i = 0; i < 17; i++) {
          const x = 35 + i * 0.37 + s * i * 0.63,
            y = tailY - i * 0.38;
          for (let j = 0; j < 6 * sin(i * 0.185); j++) put(x, y + j, '#', j < 1 ? 6 : 4);
        }
      for (let i = 0; i < 13; i++)
        line(21, cy + i * 0.31, 36 + i * 0.15, tailY + i * 0.35, '%', i % 4 ? 3 : 5);
      disk(-7, cy, 33, 10, (x, y, b) => {
        const v = hash(x, y);
        if (abs(x) === b) return [y < 0 ? '~' : '=', 6];
        if (y > 3 && x < 12) return [(x + y) % 4 ? '#' : '|', x % 4 === 0 ? 3 : 5];
        return [v > 0.8 ? '#' : v > 0.6 ? 'x' : '%', v > 0.71 ? 4 : 2];
      });
      for (let i = 0; i < 30; i++) put(-39 + i, cy + 2 + Math.floor(i * 0.05), '=', 8);
      for (let i = 0; i < 17; i++) line(-6 + i, cy + 2, 9 + i, cy + 11 - i * 0.25, '%', i % 3 ? 4 : 6);
      eye(-21, cy - 1, 5 + phase, phase > 1 ? 7 : 11, t + 0.6);
      const n = phase === 3 ? 8 : 5;
      for (let i = 0; i < n; i++) {
        const x = i * 5 - 10,
          y = cy - 4 + sin(t * 2 + i);
        span(x, y, '+*+', phase > 1 ? 8 : 6);
        if (phase === 3) line(x + 1, y - 2, x + 1, y - 7, '|', 5);
      }
    }
    // A sealed folio uses only a cipher, never the undiscovered creature's silhouette.
    function emblem(t) {
      const p = seal === -1 ? 6 : 15 + seal;
      const rows = [
        [30, 51, 51, 3, 6, 12, 12, 0, 12], // ?
        [4, 12, 14, 30, 63, 55, 51, 30, 12],
        [0, 0, 25, 38, 0, 25, 38, 0, 0],
        [7, 14, 28, 56, 63, 7, 14, 28, 24],
        [12, 30, 63, 51, 51, 51, 30, 12, 0],
        [0, 12, 12, 63, 63, 12, 12, 0, 0],
        [12, 12, 12, 30, 63, 30, 12, 12, 12],
      ][seal + 1];
      ring(0, 15, 23, t * 0.17, 4, 24);
      ring(0, 15, 18, -t * 0.29, 3, 12);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          const x = side * (22 + i * 1.8),
            y = 15 + sin(i * 0.5 + t) * 1.5;
          put(x, y, i % 3 ? '~' : '*', i % 3 ? 4 : p);
          put(x, 30 - y, '.', 3);
        }
        for (const y of [7, 23]) {
          const x = side * (32 + 4 * cos(t * 0.8));
          span(x - 3, y, '<-+*+->', p);
          put(x, y - 1, '|', 6);
          put(x, y + 1, '|', 6);
        }
      }
      for (let y = 0; y < rows.length; y++)
        for (let x = 0; x < 6; x++) {
          if (!(rows[y] & (32 >> x))) continue;
          const sx = x * 3 - 9,
            sy = 6 + y * 2;
          span(sx, sy, '#@#', p);
          span(sx, sy + 1, '#%#', y % 3 === 0 ? 9 : p);
        }
    }
    const drawEnemy = seal == null ? { undertow: kraken, bell, demon, oracle, eclipse }[id] : emblem;

    return (time, phase, fx, age, victory) => {
      field.fill(0);
      for (let y = 0; y < CH; y++)
        for (let x = -mid; x < mid; x++) {
          const edge = abs(x) / mid,
            r = hash(x, y);
          if (y > 25 + sin(x * 0.18) * 1.6) {
            const v = sin(x * 0.33 + y + time * 1.6);
            put(x, y, r > 0.6 ? '~' : v > 0.45 ? '=' : '.', v > 0.7 ? 3 : 1);
          } else if (edge > 0.65 && y > 9 + cos(x * 0.21) * 4 + (1 - edge) * 30) {
            put(x, y, r > 0.6 ? '#' : r > 0.28 ? '%' : 'x', r > 0.8 ? 3 : 1);
          } else if (r > 0.86) put(x, y, r > 0.97 ? '+' : '.', r > 0.95 && sin(time * 1.7 + x) > 0 ? 5 : 2);
        }
      for (const s of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          const x = s * (50 + 9 * k),
            start = 5 + k * 4;
          for (let j = start; j < 29; j++)
            span(x - 2, j, j % 7 === 1 ? '[===]' : '|i:i|', j % 7 === 1 ? 4 : 2);
          span(x - 3, start - 1, '[=====]', 4);
          span(x - 2, start - 2, '/^^^\\', 3);
          put(x, start - 3, '*', phase === 1 ? 11 : 7);
        }
      }
      if (!victory || age < 0.57) drawEnemy(time, phase);
      if (victory) {
        for (let i = 0; i < 145; i++) {
          const y = 30 - ((time * 4 + i * 5.14) % 33);
          put(45 * sin(i * 6.72) + cos(i * 10 + time) * 3, y, i % 3 ? '*' : '+', i % 3 ? 9 : 11);
        }
        if (age >= 0.57) {
          ring(0, 15, 17, time * 0.3, 4);
          for (let i = -8; i <= 8; i++) {
            const w = round(9 * (1 - sqrt(abs(i) / 8)));
            for (let x = -w; x <= w; x++) put(x, 15 + i, abs(x) === w ? '*' : '#', abs(x) === w ? 8 : 10);
          }
        }
      }
      if (age < 0.47 && fx != null) {
        const u = age / 0.47;
        for (let i = 0; i < 100; i++) {
          const a = (i * tau) / 100 + u,
            r = (1 - u) * 8 + u * 42;
          const x = cos(a) * r,
            y = 14 + sin(a) * r * 0.55;
          put(x, y, i % 2 ? '*' : '+', i % 5 === 0 ? 9 : 15 + fx);
          if (i % 7 === 0) line(x, y, x * 0.76, 14 + (y - 14) * 0.76, 'x', 15 + fx);
        }
      }
      g.fillStyle = colors[0];
      g.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < field.length; i++) rgba[i] = palette[field[i] >> 8];
      mist.putImageData(image, 0, 0);
      g.imageSmoothingEnabled = true;
      g.globalAlpha = 0.17;
      g.drawImage(haze, 0, 0, canvas.width, canvas.height);
      g.globalAlpha = 1;
      g.imageSmoothingEnabled = false;
      for (let i = 0; i < field.length; i++)
        if (field[i]) {
          const n = field[i];
          g.drawImage(atlas, (n & 255) * 6, (n >> 8) * 9, 6, 9, (i % CW) * 6, floor(i / CW) * 9, 6, 9);
        }
    };
  }

  // Intent decks are open information. Health thresholds change both the moves
  // and their sequence; the player always sees the next move before committing.
  const encounters = {
    undertow: {
      name: ['渊潮巨触', 'The Undertow'],
      hp: 66,
      lead: [
        '它在暗流里蓄力。巨浪扑来时，开星盾把潮水送回去。',
        'The current gathers. Cast Ward against a heavy blow to send it back.',
      ],
      moves: [
        [
          ['strike', 6, 2],
          ['heavy', 16, 2],
          ['strike', 7, 2],
          ['drain', 5, 0],
        ],
        [
          ['drain', 8, 2],
          ['strike', 9, 0],
          ['heavy', 19, 2],
        ],
      ],
    },
    bell: {
      name: ['沉钟水母', 'The Drowned Bell'],
      hp: 80,
      lead: [
        '第二声钟响会缝合裂痕。用星火打断它，星盾挡住接下来的巨响。',
        'Ember interrupts the second chime’s healing. Ward the peal that follows.',
      ],
      moves: [
        [
          ['drain', 6, 1],
          ['heal', 4, 0],
          ['heavy', 21, 1],
          ['strike', 6, 1],
        ],
        [
          ['heal', 6, 0],
          ['heavy', 22, 2],
          ['drain', 8, 1],
        ],
      ],
    },
    demon: {
      name: ['守渊魔 · 弥烬', 'Emberwarden'],
      hp: 98,
      lead: [
        '它的余火会追上你。霜潮能灭火，趁着霜印还在，唤雷。',
        'Tide quenches the embers. Cast Storm on the next turn to shatter the frost mark.',
      ],
      moves: [
        [
          ['burn', 8, 1],
          ['strike', 8, 2],
          ['heavy', 21, 1],
          ['wall', 7, 1],
        ],
        [
          ['burn', 10, 1],
          ['wall', 9, 2],
          ['heavy', 23, 1],
          ['burn', 7, 1],
        ],
      ],
    },
    oracle: {
      name: ['万触古神 · 缄海', 'The Hushed Deep'],
      hp: 113,
      lead: [
        '它每眨一次眼就会换一道结界。看清弱点，再出手。',
        'Its wards change with every blink. Read the new weakness before each spell.',
      ],
      moves: [
        [
          ['wall', 7, 0],
          ['wall', 9, 1],
          ['strike', 9, 2],
          ['heavy', 22, 0],
        ],
        [
          ['wall', 10, 2],
          ['drain', 8, 0],
          ['heavy', 24, 1],
          ['heal', 7, 0],
          ['wall', 10, 1],
        ],
      ],
    },
    eclipse: {
      name: ['蚀日鲸 · 晦歌', 'Umbra, the Sun Eater'],
      hp: 146,
      lead: [
        '晦歌困在自己的长影里。让它听见你的星火，打散缠身的暗影。',
        'Umbra is caught in its own reflection. Scatter the shadow and call it home.',
      ],
      moves: [
        [
          ['wall', 8, 0],
          ['drain', 7, 2],
          ['heavy', 21, 1],
          ['heal', 5, 0],
        ],
        [
          ['burn', 10, 1],
          ['wall', 11, 2],
          ['drain', 9, 0],
          ['heavy', 23, 1],
        ],
        [
          ['heavy', 26, 2],
          ['wall', 11, 0],
          ['burn', 9, 1],
          ['strike', 12, 2],
        ],
      ],
    },
  };
  const schools = [
    ['星火', 'Ember'],
    ['霜潮', 'Tide'],
    ['唤雷', 'Storm'],
    ['星盾', 'Ward'],
    ['回春', 'Mend'],
    ['星落', 'Nova'],
  ];
  const moves = {
    strike: ['暗潮', 'Surge'],
    heavy: ['重击 · 星盾反弹', 'Heavy · Ward reflects'],
    wall: ['结界 · 弱点破防', 'Barrier · Hit weakness'],
    drain: ['汲魔 −2 MP', 'Siphon −2 MP'],
    heal: ['自愈 +9 · 星火打断', 'Heal +9 · Ember breaks'],
    burn: ['灼烧 · 霜潮灭火', 'Burn · Tide quenches'],
  };
  const sigils = ['✦', '≈', 'ϟ', '◇', '+', '★'];
  const gains = [2, -2, -3, 3, -3, 0];
  const key = 'magic.v1';
  function make(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }
  function book() {
    const data = site.read(key, {}) || {};
    const wins = {};
    for (const id of Object.keys(encounters)) {
      const n = data.wins?.[id];
      if (Number.isSafeInteger(n) && n > 0) wins[id] = Math.min(n, 9999);
    }
    const level = Math.min(6, 1 + Object.values(wins).reduce((a, b) => a + b, 0));
    return { level, wins };
  }
  function start(enemy, level, attempt) {
    const target = encounters[enemy],
      max = 50 + 4 * (level - 1) + Math.min(attempt, 4) * 12;
    return {
      enemy,
      target,
      level,
      attempt,
      turn: 0,
      max,
      life: max,
      mp: 6,
      maxMP: level >= 4 ? 10 : 8,
      hp: target.hp,
      stars: (level >= 5 ? 1 : 0) + (attempt > 0 ? 1 : 0),
      burn: 0,
      frost: false,
      rest: 0,
    };
  }
  function phase(b) {
    const last = b.target.moves.length;
    return last - clamp(Math.floor(((Math.max(b.hp, 1) - 1) * last) / b.target.hp), 0, last - 1);
  }
  function intent(b) {
    const deck = b.target.moves[phase(b) - 1];
    return deck[b.turn % deck.length];
  }
  function available(b, i) {
    if (i === 5) return b.level >= 2 && b.stars === 3;
    if (i === 4 && (b.rest > 0 || b.life === b.max)) return false;
    return b.mp + gains[i] >= 0;
  }
  // Preview and resolution share these formulas so the displayed damage is exact.
  function forecast(b, i) {
    const [kind, power, weak] = intent(b);
    const shield = i === 3,
      perfect = shield && kind === 'heavy',
      nova = i === 5;
    const extra = b.level >= 6 ? 2 : 0;
    let damage = [
      6 + extra,
      10 + extra,
      15 + extra + (b.frost ? 9 : 0),
      perfect ? (b.level >= 4 ? 13 : 9) : 0,
      0,
      27 + extra,
    ][i];
    if (i === weak) damage += 6;
    else if (kind === 'wall' && !shield && !nova) damage = Math.max(0, damage - 8);
    const heal = i === 4 ? (b.level >= 3 ? 24 : 19) : nova ? 6 : 0;
    const fire = b.burn > 0 && i !== 1 && !shield ? 3 : 0;
    const hit = shield
      ? 0
      : (i === 1 ? Math.ceil(power / 2) : i === 4 ? Math.max(0, power - 5) : power) + fire;
    return { damage, heal, hit, perfect };
  }
  function cast(b, i) {
    const [kind, , weak] = intent(b);
    const { damage, heal, hit, perfect } = forecast(b, i);
    const oldPhase = phase(b);
    b.mp = Math.min(b.maxMP, b.mp + gains[i]);
    b.life = Math.min(b.max, b.life + heal);
    b.hp = Math.max(0, b.hp - damage);
    b.turn++;
    if (i === 5) b.stars = 0;
    else if (i === weak || perfect) b.stars = Math.min(3, b.stars + 1);
    b.rest = i === 4 ? 2 : Math.max(0, b.rest - 1);
    const shattered = b.frost && i === 2;
    b.frost = i === 1;
    const reflected = kind === 'heavy' && perfect;
    const counter = kind === 'heal' && i === 0;
    let restored = 0;
    if (b.hp > 0) {
      if (kind === 'heal' && !counter) {
        restored = Math.min(9, b.target.hp - b.hp);
        b.hp += restored;
      }
      if (kind === 'drain' && i !== 3) b.mp = Math.max(0, b.mp - 2);
      b.burn = i === 1 || i === 3 ? 0 : kind === 'burn' ? 2 : Math.max(0, b.burn - 1);
      b.life = Math.max(0, b.life - hit);
    }
    return { oldPhase, restored, reflected, counter, shattered, damage, hit };
  }

  function fight({ enemy, win = () => {}, flee = () => {} }) {
    if (!Object.hasOwn(encounters, enemy)) throw new RangeError('Unknown encounter');
    const { open, t, motion, chime } = site;
    const local = (pair) => t(...pair);
    const record = book();
    let b = start(enemy, record.level, 0);
    const name = local(b.target.name);
    const d = open(name, 'spark', 'star-magic');
    const root = make('section', 'sm');
    root.lang = t('zh-CN', 'en');
    root.dataset.enemy = enemy;
    root.style.setProperty('--sm-accent', flavors[enemy][4]);
    d.body.replaceChildren(root);
    const head = make('div', 'sm-head');
    const rank = make('span', 'sm-rank');
    const hp = make('span', 'sm-count');
    const enemyBar = make('div', 'sm-gauge sm-enemy');
    enemyBar.append(make('i'));
    head.append(rank, enemyBar, hp);
    const canvas = make('canvas', 'sm-stage');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', name + t(' · 字符绘像', ' · ASCII portrait'));
    const paint = theater(canvas, enemy);
    const message = make('p', 'sm-log');
    message.setAttribute('role', 'status');
    const strip = make('div', 'sm-intent');
    const warning = make('span', 'sm-warning');
    const weak = make('span', 'sm-weak');
    strip.append(warning, weak);
    const info = make('div', 'sm-stats');
    const player = make('strong', 'sm-player');
    const life = make('span', 'sm-life');
    const mana = make('span', 'sm-mana');
    const stars = make('span', 'sm-stars');
    info.append(player, life, mana, stars);
    const group = make('div', 'sm-spells');
    const footer = make('div', 'sm-bottom');
    const guide = make('section', 'sm-guide');
    guide.hidden = true;
    const retreat = make('button', 'sm-secondary', t('撤离', 'Retreat'));
    const help = make('button', 'sm-secondary', t('魔法书', 'Spellbook'));
    help.setAttribute('aria-expanded', 'false');
    const turn = make('span', 'sm-turn');
    footer.append(turn, help, retreat);
    const result = make('div', 'sm-result');
    result.hidden = true;
    root.append(head, canvas, strip, info, message, group, result, footer, guide);
    const spells = [];
    for (let i = 0; i < schools.length; i++) {
      const btn = make('button', 'sm-spell');
      btn.dataset.spell = String(i + 1);
      btn.setAttribute('aria-keyshortcuts', String(i + 1));
      btn.style.setProperty('--sm-rune', light[i]);
      const rune = make('span', 'sm-rune', sigils[i]);
      rune.setAttribute('aria-hidden', 'true');
      const title = make('span', 'sm-name', local(schools[i]));
      const keycap = make('kbd', '', String(i + 1));
      keycap.setAttribute('aria-hidden', 'true');
      btn.append(rune, title, keycap, make('small', 'sm-detail'));
      btn.onclick = () => turnSpell(i);
      spells.push(btn);
      group.append(btn);
    }
    let finished = false,
      cleared = false,
      closed = false,
      paused = false,
      timer = 0;
    let fx = null,
      since = -1000,
      clock = 1.35;
    const canPlay = () => !closed && !paused && site.top() === d && !document.hidden;
    function draw() {
      const animate = motion();
      paint(animate ? clock : 1.35, phase(b), animate ? fx : null, animate ? clock - since : 2, cleared);
    }
    function animate() {
      clearInterval(timer);
      timer = 0;
      if (!canPlay()) return;
      draw();
      if (motion())
        timer = setInterval(() => {
          if (!canPlay()) return;
          if (!motion()) {
            clearInterval(timer);
            timer = 0;
            draw();
            return;
          }
          clock += 0.075;
          draw();
        }, 75);
    }
    function present() {
      const [kind, power, weakness] = intent(b);
      const step = phase(b);
      root.dataset.phase = String(step);
      root.dataset.turn = String(b.turn);
      rank.textContent = t('第 ' + step + ' 阶', 'Phase ' + step) + ' / ' + b.target.moves.length;
      hp.textContent = 'HP ' + b.hp + ' / ' + b.target.hp;
      enemyBar.firstChild.style.width = (100 * b.hp) / b.target.hp + '%';
      player.textContent = t('信使', 'Quetzal') + ' Lv.' + b.level;
      life.textContent = 'HP ' + b.life + '/' + b.max;
      life.classList.toggle('sm-danger', b.life <= power + (b.burn ? 3 : 0));
      mana.textContent = 'MP ' + b.mp + '/' + b.maxMP;
      stars.textContent = '★'.repeat(b.stars) + '☆'.repeat(3 - b.stars);
      stars.setAttribute('aria-label', t('星能 ', 'Starlight ') + b.stars + '/3');
      turn.textContent = t('回合 ', 'Turn ') + (b.turn + (finished ? 0 : 1));
      warning.textContent = local(moves[kind]) + '  −' + (power + (b.burn ? 3 : 0)) + ' HP';
      const w = local(schools[weakness]);
      weak.textContent = t('弱点 · ', 'Weak · ') + w;
      weak.style.color = light[weakness];
      spells.forEach((btn, i) => {
        const { damage, heal, perfect } = forecast(b, i);
        const effect =
          i === 0
            ? damage + t(' 伤害', ' hit')
            : i === 1
              ? damage + t(' · 减伤一半', ' · Half hit')
              : i === 2
                ? damage + (b.frost ? t(' · 碎冰', ' · Shatter') : t(' 伤害', ' hit'))
                : i === 3
                  ? perfect
                    ? t('反弹 ', 'Reflect ') + damage
                    : t('全挡', 'Block')
                  : i === 4
                    ? b.rest
                      ? t('冷却 ', 'Wait ') + b.rest
                      : '+' + heal + ' HP'
                    : b.level < 2
                      ? t('Lv.2 解锁', 'Unlock Lv.2')
                      : b.stars < 3
                        ? t('集满三星', 'Need 3 stars')
                        : damage + ' · +6 HP';
        const cost = i === 5 ? '' : (gains[i] > 0 ? '+' : '') + gains[i] + ' MP';
        btn.lastChild.textContent = effect + (cost ? '  ' + cost : '');
        btn.disabled = !available(b, i);
        btn.classList.toggle('sm-match', i === weakness || perfect);
        btn.setAttribute('aria-label', i + 1 + ' · ' + local(schools[i]) + ' · ' + btn.lastChild.textContent);
      });
      draw();
    }
    function toggleGuide(open = guide.hidden) {
      guide.hidden = !open;
      help.setAttribute('aria-expanded', String(open));
      help.textContent = open ? t('收起', 'Close book') : t('魔法书', 'Spellbook');
      if (!open) return;
      const notes = [
        t(
          '先看魔物下一招和弱点。选中弱点多打 6 点，并积一颗星。敌人先倒下便不会还手。',
          'See the next move and weakness above. Hit the weakness for +6 damage and a star. Defeated foes cannot retaliate.',
        ),
        t(
          '星火回魔，打断自愈。霜潮让本回合的来袭伤害减半并灭火，紧接唤雷再加 9 点。',
          'Ember restores mana and cancels healing. Tide halves the incoming hit and puts out fire. Follow immediately with Storm for +9.',
        ),
        t(
          '星盾抵挡伤害和汲魔。挡住重击，反弹伤害并集星。结界抵消 8 点伤害，弱点与星落可以穿透。',
          'Ward blocks hits and siphons. Block a heavy blow to reflect it and gain a star. A barrier stops 8 damage unless you use Nova or a weakness.',
        ),
        t(
          '灼烧持续两回合，每次多受 3 点伤害。回春恢复体力，减伤 5 点，再等两回合才能重用。',
          'Burn adds 3 damage for two turns. Mend restores health and softens a hit by 5. Wait two turns to use it again.',
        ),
        t(
          '每次获胜升一级，最高六级。二级开启星落，消耗三星造成 27 点伤害并恢复 6 点体力。三级强化回春，四级强化星盾，五级起手带星，六级增伤。',
          'Win to level up, up to Lv.6. Lv.2 unlocks Nova: spend 3 stars for 27 damage and 6 health. Later levels improve Mend, Ward, starting stars and spell power.',
        ),
      ];
      guide.replaceChildren(...notes.map((line) => make('p', '', line)));
      guide.scrollIntoView({ block: 'nearest' });
    }
    function finish(success) {
      if (finished) return;
      finished = true;
      cleared = success;
      root.dataset.outcome = success ? 'win' : 'loss';
      group.hidden = strip.hidden = footer.hidden = true;
      result.hidden = false;
      toggleGuide(false);
      if (success) {
        record.wins[enemy] = (record.wins[enemy] || 0) + 1;
        site.write(key, { wins: record.wins });
        const kinds = Object.keys(record.wins).length;
        const cards = ['magic-1'];
        if (kinds >= 3) cards.push('magic-2');
        if (enemy === 'eclipse') cards.push('magic-3');
        for (const card of cards) if (!window.IslandTrips.has?.(card)) window.IslandTrips.award(card);
        const done = make('button', 'sm-primary', t('继续旅程 ›', 'Continue ›'));
        done.dataset.combat = 'continue';
        done.onclick = d.close;
        const newLevel =
          record.level >= 6
            ? t('魔法已满级', 'Max level')
            : t('升至 Lv.', 'Reached Lv.') +
              (record.level + 1) +
              (record.level === 1 ? t(' · 习得星落', ' · Learned Nova') : '');
        const final =
          enemy === 'eclipse'
            ? t('暗影散开，晦歌听见了回家的潮声。', 'The shadow lifts. Umbra hears the tide calling home.')
            : t('星光照开了前路。', 'Starlight opens the way.');
        message.textContent = final;
        result.replaceChildren(make('strong', '', newLevel), done);
        done.focus({ preventScroll: true });
        chime('win');
      } else {
        const again = make('button', 'sm-primary', t('再战', 'Retry'));
        again.dataset.combat = 'retry';
        again.onclick = () => {
          b = start(enemy, record.level, b.attempt + 1);
          finished = false;
          fx = null;
          root.dataset.outcome = 'fighting';
          result.hidden = true;
          group.hidden = strip.hidden = footer.hidden = false;
          message.textContent = t(
            '灯塔送来援光。体力已回满，开局多一颗星。',
            'The tower sends aid. Health restored, with a bonus star.',
          );
          present();
          spells[0].focus({ preventScroll: true });
        };
        const back = make('button', 'sm-secondary', t('撤离', 'Retreat'));
        back.onclick = d.close;
        back.dataset.combat = 'flee';
        message.textContent = t(
          '灯火散了。重试会得到额外体力和星能。',
          'The light fades. Retry with more health and a bonus star.',
        );
        result.replaceChildren(again, back);
        again.focus({ preventScroll: true });
        chime('fail');
      }
      present();
    }
    function turnSpell(i) {
      if (!canPlay() || finished || !available(b, i)) return;
      const hadFocus = spells[i] === document.activeElement;
      const result = cast(b, i);
      fx = i;
      since = clock;
      if (!b.hp || !b.life) return finish(!b.hp);
      const details = [];
      if (result.reflected) details.push(t('反弹！', 'Reflected!'));
      else if (result.shattered) details.push(t('碎冰！', 'Shattered!'));
      else if (result.counter) details.push(t('打断自愈！', 'Heal stopped!'));
      if (result.oldPhase !== phase(b)) details.push(t('魔物变换了姿态。', 'Phase shifted.'));
      if (result.restored) details.push(t('敌方回春 +', 'Foe healed +') + result.restored);
      if (b.burn) details.push(t('灼烧 ', 'Burn ') + b.burn);
      if (b.frost) details.push(t('霜印 · 下轮雷伤 +9', 'Frost · Storm +9 next'));
      message.textContent =
        local(schools[i]) +
        ' · ' +
        t('造成 ', 'Dealt ') +
        result.damage +
        t('，承受 ', ' · Took ') +
        result.hit +
        '  ' +
        details.join(' ');
      present();
      if (hadFocus && spells[i].disabled) spells[0].focus({ preventScroll: true });
      chime([440, 523, 659, 349, 587, 784][i]);
    }
    help.onclick = () => toggleGuide();
    retreat.dataset.combat = 'flee';
    retreat.onclick = d.close;
    function keys(e) {
      if (!canPlay() || e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.isComposing || finished) return;
      if (/^[1-6]$/.test(e.key)) {
        e.preventDefault();
        turnSpell(Number(e.key) - 1);
      } else if (e.key === '?' || e.key.toLowerCase() === 'h') {
        e.preventDefault();
        toggleGuide();
      } else if (e.key.startsWith('Arrow')) {
        const where = spells.indexOf(document.activeElement);
        if (where < 0) return;
        const shift = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
        e.preventDefault();
        for (let j = 1; j <= spells.length; j++) {
          const next = spells[(where + shift * j + spells.length) % spells.length];
          if (!next.disabled) {
            next.focus();
            break;
          }
        }
      }
    }
    document.addEventListener('keydown', keys);
    d.pause = (value) => {
      paused = value;
      animate();
    };
    d.resume = () => {
      paused = false;
      animate();
    };
    d.destroy = () => {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      document.removeEventListener('keydown', keys);
      // site.open removes the dialog and restores the caller after destroy().
      queueMicrotask(() => {
        if (cleared) win();
        else flee();
      });
    };
    message.textContent = local(b.target.lead);
    root.dataset.outcome = 'fighting';
    present();
    animate();
    spells[0].focus({ preventScroll: true });
    return d;
  }
  // The bestiary is a view of the combat ledger. No separate unlock path or save key.
  function grimoire({ d, t, motion, go, has }) {
    const entries = Object.keys(encounters);
    let state = book(),
      monster = Math.max(
        0,
        entries.findIndex((id) => state.wins[id]),
      ),
      spell = 0;
    let spells = false,
      stage = 1,
      paused = false,
      closed = false,
      timer = 0,
      clock = 1.5,
      fx = null,
      castAt = -2,
      paint;
    const read = (pair) => t(...pair);
    const index = () => (spells ? spell : monster);
    const root = make('section', 'sm-library');
    root.lang = t('zh-CN', 'en');
    const nav = make('div', 'smg-nav');
    const counters = make('strong', 'smg-count');
    const pages = [t('魔物图鉴', 'Bestiary'), t('法术手记', 'Spell notes')].map((name, i) => {
      const b = make('button', 'smg-tab', name);
      b.dataset.grimoire = i ? 'spells' : 'bestiary';
      b.onclick = () => {
        spells = !!i;
        refresh();
      };
      nav.append(b);
      return b;
    });
    nav.append(counters);
    const page = make('div', 'smg-page'),
      list = make('div', 'smg-list'),
      leaf = make('article', 'smg-leaf');
    list.setAttribute('role', 'group');
    const art = make('canvas', 'smg-art');
    art.setAttribute('role', 'img');
    const caption = make('div', 'smg-caption'),
      head = make('h3', 'smg-heading'),
      meta = make('span', 'smg-meta');
    const note = make('p', 'smg-note'),
      foot = make('div', 'smg-foot');
    caption.setAttribute('aria-live', 'polite');
    caption.append(head, meta, note);
    leaf.append(art, caption, foot);
    page.append(list, leaf);
    root.append(nav, page);
    d.body.replaceChildren(root);
    const active = () => !closed && !paused && !document.hidden && site.top() === d;
    function animate() {
      clearInterval(timer);
      timer = 0;
      if (!active()) return;
      paint(clock, stage, fx, clock - castAt, false);
      if (motion())
        timer = setInterval(() => {
          if (!active()) return;
          if (!motion()) {
            clearInterval(timer);
            timer = 0;
            return;
          }
          clock += 0.09;
          paint(clock, stage, fx, clock - castAt, false);
        }, 90);
    }
    function control(key, label, fn, primary = false) {
      const b = make('button', primary ? 'sm-primary' : 'sm-secondary', label);
      b.dataset.grimoire = key;
      b.onclick = fn;
      foot.append(b);
      return b;
    }
    function spellPage() {
      const upgraded = state.level === 6 ? 2 : 0;
      const damage = [
        6 + upgraded,
        10 + upgraded,
        15 + upgraded,
        state.level >= 4 ? 13 : 9,
        state.level >= 3 ? 24 : 19,
        27 + upgraded,
      ][spell];
      const locked = spell === 5 && state.level < 2;
      const cost = spell === 5 ? t('三星', '3 stars') : (gains[spell] > 0 ? '+' : '') + gains[spell] + ' MP';
      const notes = [
        t(
          '火花能打断自愈。魔力耗尽时，先让一点星火落在敌人身上。',
          'A spark stops a healing chant. Cast it when you need to replenish mana.',
        ),
        t(
          '冰潮扑灭灼烧，抵消一半来袭伤害。留下一枚霜印，下一回合用唤雷击碎它。',
          'Quench burns, halve the incoming hit and leave a frost mark for Storm on the next turn.',
        ),
        t(
          '紧接霜潮施放，碎冰会额外造成 9 点伤害。先留足两招所需的 5 点魔力。',
          'Follow Tide immediately to shatter the frost mark for 9 extra damage. Keep 5 MP for the pair.',
        ),
        t(
          '挡下这一回合的伤害和汲魔，还能熄灭余火。若对方正要重击，反弹伤害并获得一颗星。',
          'Block damage and mana drain. Clear burns. Against a heavy blow, reflect damage and earn a star.',
        ),
        t(
          '恢复体力并抵挡 5 点来袭伤害。施放后须等两回合，体力全满时无法使用。',
          'Heal and soften the incoming hit by 5. Wait two turns between casts. Unavailable at full health.',
        ),
        t(
          '击中弱点或反弹重击各得一星。三星齐聚，便能穿透结界，另恢复 6 点体力。',
          'Earn a star by hitting a weakness or reflecting a heavy blow. Spend three to pierce a barrier and restore 6 HP.',
        ),
      ];
      head.textContent = read(schools[spell]);
      meta.textContent =
        cost +
        ' · ' +
        (spell === 4 ? t('恢复 ', 'Heal ') : spell === 3 ? t('反弹 ', 'Reflect ') : t('伤害 ', 'Damage ')) +
        damage;
      note.textContent = notes[spell];
      paint = theater(art, ['demon', 'undertow', 'eclipse', 'undertow', 'undertow', 'bell'][spell], spell);
      if (locked) {
        foot.append(make('span', 'smg-hint', t('首胜后解锁星落。', 'Win your first duel to unlock Nova.')));
        control('travel', t('去鲸歌夜海', 'Whalesong Sound'), () => go('ascii'), true);
      } else {
        foot.append(make('span', 'smg-hint', t('试咏不消耗魔力。', 'Practice costs no mana.')));
        const preview = control(
          'preview',
          t('试咏', 'Practice'),
          () => {
            castAt = clock;
            fx = spell;
            site.chime([440, 523, 659, 349, 587, 784][spell]);
            paint(clock, stage, spell, motion() ? 0 : 0.2, false);
            preview.textContent = t('再咏一次', 'Cast again');
          },
          true,
        );
      }
    }
    function monsterPage() {
      const id = entries[monster],
        target = encounters[id],
        count = state.wins[id] || 0;
      if (!count) {
        head.textContent = t('雾中的书页', 'A page in the mist');
        const location = monster < 2 ? 'ascii' : monster < 4 ? 'valley' : 'eclipse';
        const route =
          location === 'ascii' || !has('ascii-5')
            ? 'ascii'
            : location === 'valley' || !has('valley-4')
              ? 'valley'
              : 'eclipse';
        const names = {
          ascii: t('鲸歌夜海', 'Whalesong Sound'),
          valley: t('夜谷', 'Night Vale'),
          eclipse: t('日蚀台', 'Eclipse Dais'),
        };
        meta.textContent = names[location] + ' · ? ? ?';
        note.textContent = t(
          '纸上只有一圈微光。等你在旅途中战胜这道影子，它的名字和模样才会浮现。',
          'Only a ring of light remains. Defeat this shadow on your journey to reveal its name and likeness.',
        );
        paint = theater(art, 'oracle', -1);
        control('travel', t('前往', 'Visit ') + names[route] + ' ›', () => go(route), true);
        return;
      }
      head.textContent = read(target.name);
      meta.textContent =
        'HP ' + target.hp + ' · ' + t('胜利 ' + count + ' 次', count + (count === 1 ? ' win' : ' wins'));
      note.textContent = read(target.lead);
      paint = theater(art, id);
      const switchLabel = () => t('形态 ', 'Phase ') + stage + ' / ' + target.moves.length;
      const cycle = control('phase', switchLabel(), () => {
        stage = (stage % target.moves.length) + 1;
        cycle.textContent = switchLabel();
        paint(clock, stage, null, 2, false);
      });
      control(
        'rematch',
        t('重新挑战', 'Rematch'),
        () => {
          if (!active() || !book().wins[id]) return;
          fight({ enemy: id });
        },
        true,
      );
    }
    function select(i) {
      if (spells) spell = i;
      else monster = i;
      for (const [j, button] of Array.from(list.children).entries())
        button.setAttribute('aria-pressed', String(i === j));
      stage = 1;
      fx = null;
      castAt = -2;
      foot.replaceChildren();
      if (spells) spellPage();
      else monsterPage();
      art.setAttribute('aria-label', head.textContent);
      animate();
    }
    function refresh() {
      const restore = foot.contains(document.activeElement) ? document.activeElement.dataset.grimoire : '';
      state = book();
      const discovered = Object.keys(state.wins).length;
      counters.textContent = 'Lv.' + state.level + '  ·  ' + t('已记载 ', 'Found ') + discovered + '/5';
      pages.forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === spells)));
      list.setAttribute('aria-label', pages[Number(spells)].textContent);
      list.replaceChildren();
      const total = spells ? schools.length : entries.length;
      for (let i = 0; i < total; i++) {
        const id = entries[i];
        const known = spells ? i < 5 || state.level >= 2 : !!state.wins[id];
        const title = spells ? read(schools[i]) : known ? read(encounters[id].name) : '???';
        const tag = spells ? sigils[i] : String(i + 1).padStart(2, '0');
        const btn = make('button', 'smg-index');
        btn.dataset.folio = String(i);
        btn.setAttribute('aria-label', tag + ' · ' + title + (known ? '' : t(' · 封印', ' · Sealed')));
        btn.style.setProperty('--smg-ink', known ? (spells ? light[i] : flavors[id][4]) : '#95a0c8');
        btn.append(make('b', '', tag), make('span', '', title));
        btn.onclick = () => select(i);
        btn.onkeydown = (event) => {
          const next = {
            ArrowLeft: i - 1,
            ArrowUp: i - 1,
            ArrowRight: i + 1,
            ArrowDown: i + 1,
            Home: 0,
            End: total - 1,
          }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const target = (next + total) % total;
          select(target);
          list.children[target].focus();
        };
        list.append(btn);
      }
      select(index());
      if (restore) foot.querySelector('[data-grimoire="' + restore + '"]')?.focus({ preventScroll: true });
    }
    d.pause = (value) => {
      paused = value;
      animate();
    };
    d.resume = () => {
      paused = false;
      refresh();
    };
    d.destroy = () => {
      closed = true;
      clearInterval(timer);
    };
    refresh();
  }
  if (window.IslandTrips?.register) window.IslandTrips.register('magic', grimoire);

  window.StarMagic = Object.freeze({ fight });
})();
