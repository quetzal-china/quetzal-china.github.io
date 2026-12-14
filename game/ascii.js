// Whalesong Sound — a 96 × 36 character seascape. The font is also the tile set.
(() => {
  'use strict';
  const W = 576,
    H = 324,
    horizon = 162,
    TAU = Math.PI * 2;
  const { sin, cos, hypot, abs, floor, round, max, min } = Math;
  const clamp = (v, a, b) => max(a, min(b, v));
  const ease = (u) => {
    const v = clamp(u, 0, 1);
    return v * v * (3 - 2 * v);
  };
  // Let the whale rise out of the sea before joining its regular flight arc.
  // The final position and velocity agree with the original 12-second loop.
  function whaleTime(sim, t) {
    const dt = t - sim.breach;
    return ((dt + 2.5) % 12) - (sim.summoned ? 2.35 * (1 - ease(dt / 1.15)) : 0);
  }
  const bits = {
    '.': [0, 0, 0, 0, 0, 4, 0],
    ',': [0, 0, 0, 0, 0, 4, 8],
    ':': [0, 4, 0, 0, 0, 4, 0],
    '-': [0, 0, 0, 14, 0, 0, 0],
    _: [0, 0, 0, 0, 0, 0, 31],
    '~': [0, 0, 9, 22, 0, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '*': [0, 21, 14, 31, 14, 21, 0],
    '>': [0, 16, 8, 4, 8, 16, 0],
    '<': [0, 1, 2, 4, 2, 1, 0],
    "'": [4, 4, 8, 0, 0, 0, 0],
    '|': [4, 4, 4, 4, 4, 4, 4],
    '/': [1, 1, 2, 4, 8, 16, 16],
    '\\': [16, 16, 8, 4, 2, 1, 1],
    '#': [10, 31, 10, 10, 31, 10, 0],
    '%': [17, 2, 2, 4, 8, 8, 17],
    '^': [4, 10, 17, 0, 0, 0, 0],
    '@': [14, 17, 23, 21, 23, 16, 15],
    o: [0, 0, 14, 17, 17, 14, 0],
    O: [14, 17, 17, 17, 17, 17, 14],
    v: [0, 0, 17, 17, 10, 4, 0],
    i: [4, 0, 12, 4, 4, 4, 14],
    '!': [4, 4, 4, 4, 4, 0, 4],
    x: [0, 0, 17, 10, 4, 10, 17],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
  };
  const pixels = {};
  for (const [k, rows] of Object.entries(bits)) {
    const dots = [];
    rows.forEach((r, y) => {
      for (let x = 0; x < 5; x++) if (r & (16 >> x)) dots.push(x + y * W);
    });
    pixels[k] = dots;
  }
  const le = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  const rgb = (r, g, b) =>
    le ? 0xff000000 | (b << 16) | (g << 8) | r : (r << 24) | (g << 16) | (b << 8) | 255;
  const colors = [
    '030a19',
    '0a192c',
    '11273f',
    '153853',
    '1d5271',
    '237c9d',
    '35aab8',
    '68d8d6',
    'aaefe5',
    'efffcf',
    'ffb544',
    'ff7655',
    'fff1a0',
    '6880c8',
    'acbdf9',
    'fffcec',
  ].map((s) => rgb(...s.match(/../g).map((x) => parseInt(x, 16))));
  const stone = '.:~+=x%#@',
    wave = ' .,-~=~=#';
  function rand(x, y) {
    const q = sin(x * 43.54 + y * 34.13) * 31567.91;
    return q - floor(q);
  }

  function scene(g) {
    const picture = g.createImageData(W, H);
    const data = new Uint32Array(picture.data.buffer);
    function put(ch, x, y, p) {
      const dots = pixels[ch];
      if (!dots) return;
      x = round(x);
      y = round(y);
      if (x < 0 || x > W - 5 || y < 0 || y > H - 7) return;
      const offset = x + y * W;
      for (let i = 0; i < dots.length; i++) data[offset + dots[i]] = colors[p];
    }
    const clear = (x, y, w, h) => {
      x = round(x);
      y = round(y);
      for (let j = max(0, y); j < min(H, y + h); j++)
        data.fill(colors[0], j * W + max(0, x), j * W + min(W, x + w));
    };
    function string(s, x, y, col, dark = false) {
      if (dark) clear(x - 1, y - 1, 6 * s.length + 1, 9);
      for (let i = 0; i < s.length; i++) put(s[i], x + 6 * i, y, col);
    }
    const sky = [],
      sea = [],
      lights = [];
    const moonX = 183,
      moonY = 56;
    for (let x = 0; x < W; x += 6) {
      const flank = abs(x - 288) / 288;
      const ridge = 128 + sin(x * 0.02) * 13 + cos(x * 0.061) * 4 + cos(x * 0.103) * 2 - flank * flank * 37;
      const bank = 180 + 20 * sin(x * 0.049) - flank ** 5 * 66;
      for (let y = 0; y < H; y += 9) {
        const r = rand(x, y),
          q = rand(y, x + 3);
        if (y >= horizon) {
          sea.push({ x, y, r, q, mirror: abs(x - moonX) });
        } else if (y >= ridge - 4 * q) {
          const peak = y > bank;
          const l = peak ? 1 : clamp(2 + floor((y - ridge) / 12 + r * 2), 0, 8);
          lights.push({
            x,
            y,
            ch: y < ridge + 4 ? '^' : stone[l],
            p: peak ? 2 : clamp(4 - floor((y - ridge) / 20 + r), 1, 4),
          });
          if (y > 140 && r > 0.59) lights.push({ x, y, ch: r > 0.86 ? 'o' : '.', p: r > 0.94 ? 12 : 10 });
        } else {
          const radius = hypot(x - moonX, y - moonY);
          sky.push({ x, y, r, q, radius, phase: x * 0.035, texture: cos(y * 0.073 + x * 0.035) });
        }
      }
    }
    // An observation tower, short-wave aerials and the silhouettes of the waterfront.
    const tower = [
      '       +       ',
      '       |       ',
      '      /^\\      ',
      '     /===\\     ',
      '     [*@*]     ',
      '    _|###|_    ',
      '    =======    ',
      '     /x#x\\     ',
      '     |x%x|     ',
      '     [#o#]     ',
      '    /x###x\\    ',
      '    |%xxx%|    ',
      '    |#+++%|    ',
      '   /#x|||x#\\   ',
    ];
    const town = [];
    for (const side of [0, 1]) {
      const n = side ? 8 : 6;
      for (let k = 0; k < n; k++) {
        const x = side ? W - 18 - k * 21 : k * 21 + 1,
          y = 129 + floor(rand(k, side) * 4) * 7;
        town.push({ x, y, k });
      }
    }
    function distant(t) {
      const angle = 0.1 + 0.24 * sin(t * 0.74),
        extent = cos(t * 0.62);
      for (const s of sky) {
        const { x, y, r, q, radius, phase, texture } = s;
        let ch = '.',
          p = 0;
        // The bands change phase independently; only glyph ink, never a blurred wash.
        const veil = abs(y - 42 - sin(x * 0.013 + t * 0.27) * 25 - cos(phase + t * 0.49) * 10);
        if (veil < 49 && x > 215) {
          const u =
            (1 - veil / 49) * (1 + cos(x * 0.11 + texture + t * 0.42) * 0.28) * min(1, (x - 215) / 50);
          p = clamp(floor(u * 4 + 0.9 * q), 0, 5);
          ch = u > 0.8 ? '/' : u > 0.51 ? ':' : '.';
          if (y > 72 && p > 1) p = 13;
        }
        if (radius < 68) {
          p = max(p, round(5 - radius * 0.072));
          ch = '.';
        }
        if (r > 0.928 && radius > 34) {
          const intensity = sin(0.9 * t + 23 * q);
          p = intensity > 0.45 ? 15 : intensity > -0.3 ? 14 : 5;
          ch = r > 0.992 ? '*' : r > 0.976 ? '+' : '.';
        }
        const dx = abs(483 - x),
          lineY = 75 - dx * angle;
        if (x < 483 === extent > 0 && dx < 260 * abs(extent) && abs(y - lineY) < 5 + dx * 0.11) {
          p = max(p, clamp(7 - floor(dx * 0.023), 2, 7));
          ch = r > 0.61 ? '=' : '-';
        }
        if (radius < 32) {
          const v = sin(x * 0.064 + y * 0.072) + cos(y * 0.135 - x * 0.114) + q;
          p = v > 0.79 ? 15 : v > 0.2 ? 9 : 14;
          ch = radius < 29 ? (v > 0.52 ? '#' : v > -0.3 ? '@' : '%') : 'o';
        }
        if (p) put(ch, x, y, p);
      }
      for (const l of lights) put(l.ch, l.x, l.y, l.p);
      const drift = (t * 12) % W;
      for (let i = 0; i < 4; i++) {
        const x = (drift + i * 73 + 50) % W;
        const y = 86 + 4 * sin(i + t);
        string(sin(3 * t + i) > 0 ? '\\v/' : '-v-', x, y, 8);
      }
      for (const { x, y, k } of town) {
        if (k % 2) string('  |', x - 3, y - 13, 5, true);
        string('/^\\', x, y - 7, k % 3 ? 5 : 11, true);
        for (let yy = y; yy < 156; yy += 8) string('|o|', x, yy, 3, true);
        if (k % 3 || sin(t * 1.1 + k) > 0.2) put(k % 2 ? 'o' : '+', x + 6, y, k % 3 === 1 ? 12 : 10);
      }
      for (let j = 0; j < tower.length; j++) {
        const str = tower[j],
          a = str.search(/\\S/);
        string(
          str.trim(),
          441 + a * 6,
          39 + 9 * j,
          j === 4 ? 12 : j === 7 || j === 8 || j === 11 ? 11 : j < 6 ? 7 : 6,
          true,
        );
      }
      string(extent > 0.5 ? '*@*' : '+o+', 477, 75, 15);
      string('  | /|   ', 11, 75, 7);
      string('__|/_|___', 11, 84, 7);
      string('/%/  |  ', 11, 93, 6);
      string(' /   |', 11, 102, 5);
      string('     v', 11, 111, 10);
      string(' |', 11, 111, 6);
      const lantern = sin(t * 2.1) > 0.56 ? 12 : 10;
      for (let i = 0; i < 17; i++) {
        const y = 130 + sin((i / 16) * Math.PI) * 13;
        put(i % 3 ? '_' : 'o', 65 + 6 * i, y, i % 3 ? 5 : lantern);
      }
      for (let i = 0; i < 2; i++) {
        const u = (t + 1.2 + i * 2.9) % (i ? 8.2 : 5.3);
        if (u > 1.1) continue;
        for (let j = 0; j < 9; j++)
          put(
            j === 0 ? '+' : '/',
            (i ? 375 : 265) - 140 * u + j * 6,
            -20 + 97 * u - j * 4,
            j === 0 ? 15 : max(1, 8 - j),
          );
      }
    }
    function water(t) {
      for (const s of sea) {
        const { x, y, r, q, mirror } = s;
        const f = ((y - horizon) / H) * 2;
        const crest =
          sin(x * 0.056 + y * 0.28 + t * 1.6) +
          cos(x * 0.031 - y * 0.41 - t * 1.18) +
          sin(x * 0.019 + y * 0.133 + t * 0.52);
        let a = clamp(floor(2.25 + 1.04 * crest + 1.45 * r - f), 0, 7);
        let p = clamp(1 + floor(0.77 * a), 1, 6);
        const shade = mirror - 8 * crest - 5 * r;
        if (shade < 14 + f * 41) {
          a = clamp(round(5 + 1.5 * crest + r), 1, 8);
          p = clamp(a + 1, 2, 9);
        }
        if ((x < 128 || x >= 426) && y < 217 && q + 0.22 * crest > 0.62 + f * 0.7) {
          p = q > 0.86 ? 12 : 10;
          a = 4 + floor(r * 3);
        }
        if (r > 0.987 && sin(q * 22 + t * 1.3) > 0.75) put('+', x, y, 15);
        else if (a) put(wave[a], x + sin(t + y) * 1.1, y, p);
      }
    }
    function vessel(x, y, t, dir, travel) {
      const bob = round(1.6 * sin(t * 2.4));
      y += bob;
      if (travel)
        for (let i = 1; i <= 8; i++) {
          const end = x - dir * (18 + i * 6);
          const dy = i * 0.8;
          put(i > 5 ? '.' : '~', end, y - dy + sin(i - t * 7), (8 - i * 0.6) | 0);
          put(i > 5 ? '-' : '=', end, y + dy + cos(i + t * 6), (8 - i * 0.6) | 0);
        }
      string(dir > 0 ? '|>>' : '<<|', x + (dir > 0 ? -3 : -15), y - 31, 11, true);
      string('/|', x - 9, y - 23, 15, true);
      string('/#|\\', x - 15, y - 15, 15, true);
      string('/##|x\\', x - 21, y - 7, 9, true);
      string('\\======/', x - 24, y + 1, 12, true);
      string(' ~~~~~~ ', x - 24, y + 9, 7);
      put('*', x + 15 * dir, y - 5, 10);
    }
    function ripple(x, y, age, k = 7) {
      if (age < 0 || age > 1.45) return;
      const r = 10 + age * 72;
      for (let i = 0; i < 32; i++) {
        const u = (i * TAU) / 32;
        put(i % 3 ? '.' : '+', x + cos(u) * r, y + sin(u) * r * 0.4, max(2, k - floor(age * 3.5)));
      }
    }
    function spray(x, y, dt, landing) {
      if (dt < 0 || dt >= 1.9) return;
      for (let i = 0; i < 66; i++) {
        const v = rand(i, 14),
          u = rand(27, i),
          a = dt - v * 0.38;
        if (a < 0) continue;
        const fly = 0.65 + 0.65 * u;
        const phase = a / fly;
        if (phase > 1) continue;
        const dx = (i % 2 ? 1 : -1) * (10 + (18 + 79 * v) * a);
        const dy = (landing ? 70 : 54) * (1.4 - v) * phase * 4 * (1 - phase);
        const glyph = phase < 0.16 ? (dx < 0 ? '\\' : '/') : i % 7 === 0 ? '+' : phase > 0.75 ? ',' : '.';
        put(glyph, x + dx, y - dy, phase < 0.6 && i % 5 === 0 ? 15 : 8 - floor(phase * 4));
      }
      for (let i = 0; i < 3; i++) ripple(x, y, dt - i * 0.21, 8 - i);
    }
    function echoArc(x, y, age) {
      if (age < 0 || age > 1.9) return;
      for (let j = 0; j < 3; j++) {
        const u = (age - j * 0.19) / 1.5;
        if (u < 0 || u > 1) continue;
        const r = 19 + u * 106;
        for (let i = -7; i <= 7; i++) {
          const a = i * 0.085 - 0.11;
          put(i % 4 ? '.' : '+', x + r * cos(a), y + r * sin(a), u < 0.48 ? 14 : floor(8 - u * 6));
        }
      }
    }
    function whale(age, animated) {
      if (age < 0 || age > 7.2) return;
      const u = age / 7.2,
        x = 89 + u * 387,
        y = 199 - 106 * sin(u * Math.PI);
      if (animated) {
        spray(136, 212, age - 0.2, false);
        spray(453, 207, age - 5.5, true);
        echoArc(x + 60, y - 7, age - 2.68);
      }
      const tilt = cos(u * Math.PI) * 0.59;
      const fade = min(1, age, 7.2 - age);
      // The wavelets directly beneath the whale catch its starlit reflection.
      for (let k = 0; k < 38; k++) {
        const yy = rand(k, 15);
        const xx = (rand(k, 18) - 0.5) * (126 - yy * 57);
        put(
          k % 4 ? '-' : '~',
          x + xx + sin(age * 5 + yy * 17) * 7,
          179 + yy * 46 + 3 * sin(age * 4 + xx),
          round(fade * (6 - yy * 4)),
        );
      }
      for (let k = 0; k < 40; k++) {
        const trail = rand(k, 219);
        const tx = x - 61 - trail * 92;
        const ty =
          y +
          tilt * (x - tx) +
          37 * trail * trail +
          (rand(6, k) - 0.5) * (18 + trail * 45) +
          sin(age * 3 + k) * 3;
        put(k % 11 ? '.' : '+', tx, ty, round(fade * (8 - 6 * trail)));
      }
      for (let j = -4; j <= 4; j++)
        for (let i = -12; i <= 12; i++) {
          const xx = i * 6,
            yy = j * 8 + 7 * cos(0.2 * i);
          const tx = x + xx,
            ty = y + yy - tilt * xx;
          const f = clamp((i + 12) / 18, 0, 1);
          const radius = hypot((i - 3) * 0.115, j * 0.24);
          const body = radius < 1.04 || (i < 3 && abs(j + sin(i * 0.2 + age * 1.4)) < f * 3 + 0.6);
          if (!body || fade < 0.05) continue;
          const tone = fade * (j === 3 || radius > 0.92 ? 9 : j > 0 ? 7 : j === 0 ? 5 : 6);
          clear(tx - 1, ty - 1, 6, 9);
          put(
            j === 3 ? '=' : j > 0 ? '/' : radius > 0.87 ? '#' : rand(i, j) > 0.5 ? 'x' : '%',
            tx,
            ty,
            max(1, round(tone)),
          );
          if (j < 0 && radius < 0.87 && rand(i, j + 16) > 0.66) {
            const bright = sin(4.2 * age + i * 0.51 + j * 0.7);
            put(bright > 0.63 ? '*' : '+', tx, ty, bright > 0.63 ? 15 : bright > -0.2 ? 14 : 7);
          }
          if (i === 8 && j === 0) put('O', tx, ty, 15);
        }
      for (let i = 0; i < 6; i++) {
        const x0 = x - 66 - i * 3,
          y0 = y + tilt * 66;
        put('\\', x0, y0 - i * 4, 8);
        put('/', x0, y0 + i * 4, 7);
        put('#', x - 4 - i * 4, y + 12 + i * 5, 6);
      }
      for (let k = 0; k < 53; k++) {
        const phase = (k * 0.19 + age * 0.46) % 1;
        const radius = phase * 68;
        put(
          k % 5 === 0 ? '+' : '.',
          x + 14 + cos(k * 10) * radius,
          y - 22 - sin(phase * Math.PI) * 70,
          radius > 49 ? 5 : 8,
        );
      }
    }
    function squall(t, calm) {
      // A spiralling current squeezes into a narrow passage when the horn sounds.
      const width = calm ? 19 : 61;
      for (let y = horizon; y < H; y += 8) {
        const swell = sin(y * 0.055 - t * 2.6) * 14;
        for (let j = -width; j <= width; j += 6) {
          const x = 282 + j + swell;
          const crest = cos(j * 0.087 + y * 0.2 - t * 6);
          clear(x, y, 6, 8);
          put(
            crest > 0.7 ? '#' : crest > 0 ? '~' : '/',
            x,
            y,
            crest > 0.84 ? (calm ? 8 : 11) : crest > 0 ? 13 : 3,
          );
        }
      }
      for (let i = 0; i < 7; i++) {
        const a = t * 2.2 + (i * TAU) / 7;
        for (let j = 0; j < 12; j++) {
          put(
            j < 3 ? '@' : '~',
            280 + cos(a + j * 0.16) * (9 + j * 5),
            226 + sin(a + j * 0.16) * (4 + j * 2),
            j < 4 ? 8 : 13,
          );
        }
      }
      for (const dir of [-1, 1]) {
        for (let j = 0; j < 14; j++) {
          const x = 97 + dir * (53 + 11 * sin(t * 2 + j * 0.4)),
            y = 239 - j * 7;
          clear(x, y, 13, 8);
          string(j < 8 ? '#o' : j < 12 ? '%o' : '/', x, y, j % 4 ? 13 : 11);
        }
        string('xOx', 90 + dir * 18, 190 + sin(t * 3) * 3, 11, true);
      }
    }
    function mist(sim, t) {
      const gate = sim.stage === 5;
      const thinning = gate ? 0.78 : sim.fog * 0.11;
      for (let j = 0; j < 11; j++) {
        for (let i = 0; i < W; i += 6) {
          const x = i + ((t * 8) % 6),
            y = 94 + j * 9;
          const v =
            sin(0.05 * y + sin(0.045 * x - t) * 0.9) +
            cos(0.041 * x + t * 0.8 + j * 0.24) +
            sin(0.12 * x - 0.8 * t);
          const l = clamp(round(3 + v - thinning * 4), 0, 6);
          if (l < 2) continue;
          clear(x, y, 6, 9);
          put('..:--=~'[l], x, y, l > 4 ? 14 : 13);
        }
      }
      if (gate) {
        // A stone portal hangs over the water. Its inside is a different sky.
        for (let i = -10; i <= 10; i++) {
          const cap = 106 - round(Math.sqrt(100 - i * i) * 5);
          const x = 288 + 6 * i;
          clear(x, cap, 6, 183 - cap);
          for (let j = cap; j < 181; j += 8) {
            const m = sin(0.12 * j + i * 0.2 - t * 2);
            put(
              j === cap ? '#' : abs(i) > 8 ? '|' : m > 0.5 ? '+' : '.',
              x,
              j,
              j === cap ? 12 : abs(i) > 8 ? 8 : m > 0.95 ? 15 : 5,
            );
          }
          put('=', x, 185 + sin(t * 2 + i * 0.6) * 3, 14);
        }
        for (const sign of [-1, 1]) {
          const x = 287 + sign * 72;
          for (let j = 0; j < 11; j++) string('|x|', x, 99 + 8 * j, 7, true);
          string('[#]', x, 90, 9, true);
          put('*', x + 6, 80, 12);
        }
      } else if (sim.fog === 3) {
        const offset = sin(t * 1.8) * 4;
        for (let j = -10; j <= 10; j++) {
          const x = 302 + j * 6,
            y = 135 + offset - round(Math.sqrt(100 - j * j) * 4);
          clear(x, y, 6, 152 - y);
          for (let m = y; m < 153; m += 8)
            put(m === y ? '@' : m < y + 12 ? '#' : '+', x, m, m === y ? 15 : m < y + 12 ? 14 : 13);
          if (j % 3 === 0)
            for (let i = 0; i < 8; i++)
              put('~', x + 8 * sin(t * 3 + i * 0.83), 149 + i * 6 + offset, i > 5 ? 7 : 14);
        }
      }
    }
    return (sim, t) => {
      data.fill(colors[0]);
      distant(t);
      water(t);
      if (sim.stage === 3) {
        squall(t, sim.calm);
        whale(sim.still ? 3.55 : whaleTime(sim, t), !sim.still);
      }
      if (sim.stage >= 4) mist(sim, t);
      if (sim.pulse !== null) ripple(sim.pulse.x, sim.pulse.y, t - sim.pulse.t);
      if (sim.target) {
        for (let s = 0.1; s < 1; s += 0.14)
          put('.', sim.x + (sim.target.x - sim.x) * s, sim.y + (sim.target.y - sim.y) * s, 9);
        if (!sim.target.mark) put('+', sim.target.x, sim.target.y, 12);
      }
      vessel(sim.x, sim.y, t, sim.dir, sim.moving);
      g.putImageData(picture, 0, 0);
    };
  }

  const el = (tag, style, text = '') => {
    const n = document.createElement(tag);
    n.className = style;
    n.textContent = text;
    return n;
  };
  const stars = [
      [85, 206],
      [285, 278],
      [477, 221],
    ],
    bells = [
      [108, 270],
      [275, 202],
      [435, 275],
    ],
    echo = [[411, 213]];
  const tune = [1, 2, 0];
  const directions = {
    a: [-1, 0],
    d: [1, 0],
    w: [0, -1],
    s: [0, 1],
    arrowleft: [-1, 0],
    arrowright: [1, 0],
    arrowup: [0, -1],
    arrowdown: [0, 1],
  };
  window.IslandTrips.register('ascii', ({ d, t, motion, award, has, read, write, go }) => {
    const saved = read({}) || {};
    const sim = {
      x: Number.isFinite(saved.x) ? clamp(saved.x, 25, W - 25) : 236,
      y: Number.isFinite(saved.y) ? clamp(saved.y, 192, H - 27) : 230,
      dir: 1,
      stage: [5, 4, 3, 2, 1].find((n) => has('ascii-' + n)) || 0,
      fog: Number.isInteger(saved.fog) ? clamp(saved.fog, 0, 3) : 0,
      taken: has('ascii-1') ? 7 : Number.isInteger(saved.taken) ? clamp(saved.taken, 0, 6) : 0,
      score: has('ascii-2') ? 3 : Number.isInteger(saved.score) ? clamp(saved.score, 0, 2) : 0,
      moving: false,
      target: null,
      breach: 0,
      summoned: false,
      still: !motion(),
      pulse: null,
    };
    const events = new AbortController(),
      listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal });
    const keys = new Set();
    let battling = false,
      playing = true,
      alive = true,
      frame = 0,
      clock = 0,
      previous = null,
      pad = '',
      near = -1,
      moving = false;
    const chime = (signal) => window.site?.chime?.(signal);
    const root = el('section', 'ascii-sea');
    const chart = el('div', 'ascii-chart'),
      c = el('canvas', 'ascii-field');
    c.width = W;
    c.height = H;
    c.tabIndex = 0;
    c.dataset.cursor = 'travel';
    c.setAttribute(
      'aria-label',
      t(
        '夜航图。点海面或用方向键驾驶，E 键鸣笛。',
        'Night chart. Tap the water or use the arrows to steer. Press E to sound the horn.',
      ),
    );
    const draw = scene(c.getContext('2d', { alpha: false }));
    const waypoints = el('div', 'ascii-waypoints');
    const camera = el('div', 'ascii-camera');
    camera.append(c, waypoints);
    chart.append(camera);
    const footer = el('div', 'ascii-footer'),
      controls = el('div', 'ascii-controls'),
      helm = el('div', 'ascii-helm');
    const phase = el('strong', 'ascii-phase'),
      note = el('span', 'ascii-note');
    const log = el('div', 'ascii-log');
    log.setAttribute('aria-live', 'polite');
    const whaleNote = t(
      '鲸身跃起，黑潮拦住去路。鸣笛破浪，驶向西边的 ! 挑战渊潮巨触。',
      'The whale leaps. Sound your horn to calm the black tide. Sail to ! and face the Undertow.',
    );
    // Reserve the longest line during this sequence so the horn and sea stay in place.
    const measure = el('span', 'ascii-measure', whaleNote);
    measure.setAttribute('aria-hidden', 'true');
    log.append(phase, note, measure);
    const holder = el('div', 'ascii-strip');
    const legend = el('span', '', t('点击航标或用方向键航行', 'Tap a marker or use arrow keys'));
    const count = el('span', 'ascii-count');
    holder.append(legend, count);
    const horn = el('button', 'mini gold ascii-horn', t('鸣笛 [E]', 'Horn [E]'));
    const reset = el('button', 'mini ascii-replay', t('再出海', 'Sail again'));
    const valley = el('button', 'mini gold ascii-valley', t('进入夜谷', 'Night Vale'));
    valley.onclick = () => {
      if (has('ascii-5')) go('valley');
    };
    controls.append(helm, horn, valley, reset);
    footer.append(log, controls);
    root.append(chart, holder, footer);
    d.body.replaceChildren(root);

    // Stage III, in the same 576 × 324 coordinates as the sea. Keep the west
    // marker and player within the frame even on a narrow phone. Controls live
    // outside the camera; both canvas and marker use the same optical transform.
    let shot = null;
    function focusWhale() {
      if (shot || !motion() || keys.size || pad || (sim.target && !sim.target.mark)) return;
      const left = max(0, min(58, sim.x - 30));
      const right = min(W, max(422, sim.x + 30));
      const bottom = max(263, sim.y + 19);
      const zoom = min(1.4, W / (right - left), H / (bottom - 38));
      if (zoom <= 1.04) return;
      const hw = W / (2 * zoom),
        hh = H / (2 * zoom);
      // Clamp the focus so neither the field edges nor the control strip move.
      const cx = clamp(269 + (sim.x - 411) * 0.08, max(hw, right - hw), min(left + hw, W - hw));
      const cy = clamp(154 + (sim.y - 213) * 0.15, max(hh, bottom - hh), min(38 + hh, H - hh));
      shot = { start: clock, zoom, x: W / 2 - cx * zoom, y: H / 2 - cy * zoom, weight: 0 };
    }
    function steerCamera() {
      if (!shot || shot.release) return;
      // Start from the last *presented* frame; repeated keys must not restart the pullback.
      shot.release = { clock, weight: shot.weight };
    }
    function presentCamera() {
      if (!shot) return;
      const { start, zoom, x, y, release } = shot;
      const age = clock - start;
      const weight = release
        ? release.weight * (1 - ease((clock - release.clock) / 0.32))
        : ease((age - 0.22) / 1.18) * (1 - ease((age - 2.8) / 1.52));
      if (sim.still || sim.stage !== 3 || (weight === 0 && (release || age > 2.8))) {
        shot = null;
        camera.style.removeProperty('transform');
        waypoints.firstElementChild?.style.removeProperty('transform');
        return;
      }
      if (weight === shot.weight && shot.mark === waypoints.firstElementChild) return;
      shot.weight = weight;
      shot.mark = waypoints.firstElementChild;
      const scale = 1 + (zoom - 1) * weight;
      camera.style.transform =
        'translate(' + (x * weight * 100) / W + '%, ' + (y * weight * 100) / H + '%) scale(' + scale + ')';
      // The mark's center follows the camera but its CSS hit size stays constant.
      if (shot.mark) shot.mark.style.transform = 'scale(' + 1 / scale + ')';
    }

    function save() {
      write({ x: round(sim.x), y: round(sim.y), taken: sim.taken, score: sim.score, fog: sim.fog });
    }
    const coords = () =>
      [
        stars,
        bells,
        echo,
        [[97, 225]],
        [
          [103, 277],
          [251, 215],
          [458, 275],
          [304, 206],
        ],
        [],
      ][sim.stage];
    function update() {
      const n = sim.stage;
      phase.textContent = [
        t('Ⅰ · 月盐', 'I · Moon Salt'),
        t('Ⅱ · 雾铃', 'II · Fog Bell'),
        t('Ⅲ · 鲸歌', 'III · Whale Song'),
        t('Ⅳ · 黑潮鳞', 'IV · Undertow Scale'),
        t('Ⅴ · 雾门钥匙', 'V · Mistgate Key'),
        t('鲸歌夜海 · 雾门', 'Beyond the Mistgate'),
      ][n];
      const i = stars.filter((_, j) => sim.taken & (1 << j)).length;
      count.textContent =
        n === 0
          ? '* ' + i + '/3'
          : n === 1
            ? '[ ' + tune.map((j, k) => (k < sim.score ? 'ABC'[j] : '_')).join(' ') + ' ]'
            : n === 2
              ? '? · 1/1'
              : n === 3
                ? '[ ! ]'
                : n === 4
                  ? '[ ' + sim.fog + ' / 3 ]'
                  : '* · 5/5';
      note.textContent = [
        t(
          '三枚星屑落进了潮水。驶近 *，把它们捞起来。',
          'Three stars fell into the sea. Sail up to each * to catch it.',
        ),
        t(
          '岛上寄来一小节乐谱。按 B → C → A 依次触响浮标。',
          'A tune drifted in from shore. Ring the buoys in order B → C → A.',
        ),
        t(
          '海底传来一声低鸣。驶到 ? 附近，再鸣笛回应。',
          'A low call rises from below. Reach the ? and sound your horn.',
        ),
        whaleNote,
        sim.fog === 3
          ? t('雾里传来钟响。驶向 ! ，迎战沉钟水母。', 'A bell tolls. Sail to ! and face the Drowned Bell.')
          : t(
              '黑潮鳞在发光。依次驶过 1、2、3 三处雾标，找到雾门。',
              'Your scale glows. Visit fog markers 1, 2 and 3 in order to find the gate.',
            ),
        t(
          '雾门钥匙在掌心一转。鲸的回声在门那边忽然断了。',
          'The key turns in your palm. Beyond the gate, the whale’s echo suddenly falls silent.',
        ),
      ][n];
      root.dataset.stage = n;
      reset.hidden = n !== 5;
      valley.hidden = n !== 5;
      horn.hidden = n === 5;
      waypoints.replaceChildren();
      coords().forEach(([x, y], i) => {
        if (n === 0 && sim.taken & (1 << i)) return;
        if (n === 4 && i !== sim.fog) return;
        const symbol =
          n === 0 ? '*' : n === 1 ? 'ABC'[i] : n === 2 ? '?' : n === 4 && i < 3 ? String(i + 1) : '!';
        const b = el('button', 'ascii-mark', symbol);
        b.dataset.id = i;
        b.dataset.cursor = 'travel';
        b.style.left = (x / W) * 100 + '%';
        b.style.top = (y / H) * 100 + '%';
        const name = [
          t('星屑', 'Star') + ' ' + (i + 1),
          t('浮标', 'Buoy') + ' ' + symbol,
          t('鲸的回声', 'Whale echo'),
          t('渊潮巨触', 'The Undertow'),
          i === 3 ? t('沉钟水母', 'The Drowned Bell') : t('雾标 ', 'Fog buoy ') + (i + 1),
        ][n];
        const lit = n === 1 && tune.indexOf(i) < sim.score;
        b.classList.toggle('ascii-lit', lit);
        b.setAttribute('aria-label', name + (lit ? t(' · 已触响', ' · Rung') : ''));
        b.onpointerdown = (e) => {
          if (shot && e.button === 0) b.setPointerCapture(e.pointerId);
        };
        b.onclick = () => sail(x, y, true);
        waypoints.append(b);
      });
    }
    function stop() {
      keys.clear();
      pad = '';
      sim.target = null;
      root.dataset.sailing = 'false';
    }
    function sail(x, y, mark = false) {
      if (!playing) return;
      steerCamera();
      sim.target = { x: clamp(x, 25, W - 25), y: clamp(y, 192, H - 27), mark };
      root.dataset.sailing = 'true';
      c.focus({ preventScroll: true });
      request();
    }
    function next() {
      const id = 'ascii-' + ++sim.stage;
      if (sim.stage === 4) sim.fog = 0;
      if (!has(id)) award(id);
      chime('win');
      near = -1;
      if (sim.stage === 3) sim.target = null;
      else stop();
      save();
      update();
      c.focus({ preventScroll: true });
    }
    function distance(index) {
      const spot = coords()[index];
      return spot ? hypot(sim.x - spot[0], sim.y - spot[1]) : Infinity;
    }
    function ring() {
      if (!playing || !alive || battling || document.hidden) return;
      sim.pulse = { x: sim.x, y: sim.y, t: clock };
      if (sim.stage === 2 && distance(0) <= 33) {
        focusWhale();
        sim.breach = clock;
        sim.summoned = true;
        next();
      } else if (sim.stage >= 3) {
        chime(246.94);
        // A second horn parts the tide without teleporting an airborne whale.
        if (sim.stage === 3 && whaleTime(sim, clock) > 7.2) {
          sim.breach = clock;
          sim.summoned = true;
          focusWhale();
        }
        sim.calm = true;
        update();
        if (sim.stage === 3)
          note.textContent = t('潮水让开了一条路。向西驶向 ! 。', 'The current parts. Sail west to !');
      } else {
        chime(329.63);
        if (sim.stage === 2)
          note.textContent = t(
            '回声还很远。先驶向问号，再鸣笛。',
            'The call is too faint. Reach the question mark first.',
          );
        else if (sim.stage === 1)
          note.textContent = t('下一盏浮标是 ', 'Next buoy is ') + 'ABC'[tune[sim.score]] + '。';
        else
          note.textContent = t(
            '听见浪花了吗？点一下海上金色的星号。',
            'Hear the waves? Tap a golden star on the waves.',
          );
      }
      request();
    }
    function fight() {
      if (battling || !playing) return;
      const enemy = sim.stage === 3 ? 'undertow' : 'bell';
      stop();
      battling = true;
      window.StarMagic.fight({
        enemy,
        win() {
          if (!alive || !battling) return;
          battling = false;
          near = -1;
          next();
          request();
        },
        flee() {
          if (!alive || !battling) return;
          battling = false;
          near = -1;
          sim.x = enemy === 'bell' ? 365 : 166;
          sim.y = 241;
          stop();
          save();
          update();
          note.textContent = t(
            '船已退到浅水。准备好后，再驶向 ! 挑战。',
            'You withdrew to the shallows. Sail to ! to try again.',
          );
          request();
        },
      });
    }
    function check() {
      const i = coords().findIndex((_, i) => (sim.stage !== 4 || i === sim.fog) && distance(i) < 22);
      if (i === near) return;
      near = i;
      if (i < 0) return;
      if (sim.stage === 0) {
        if (sim.taken & (1 << i)) return;
        sim.taken |= 1 << i;
        chime(523 + 80 * i);
        sim.pulse = { x: sim.x, y: sim.y, t: clock };
        if (sim.taken === 7) {
          next();
          return;
        }
        save();
        update();
      } else if (sim.stage === 1) {
        const ok = i === tune[sim.score];
        if (ok) {
          sim.score++;
          chime([783.99, 523.25, 659.25][i]);
          if (sim.score === 3) {
            next();
            return;
          }
        } else {
          sim.score = i === tune[0] ? 1 : 0;
          chime('fail');
        }
        sim.pulse = { x: sim.x, y: sim.y, t: clock };
        save();
        update();
        if (!ok)
          note.textContent = t(
            '雾里传来另一个音。再试一次，B → C → A。',
            'A different note in the fog. Try again, B → C → A.',
          );
      } else if (sim.stage === 3 || (sim.stage === 4 && sim.fog === 3)) fight();
      else if (sim.stage === 4) {
        sim.fog++;
        near = -1;
        chime(330 + sim.fog * 110);
        sim.pulse = { x: sim.x, y: sim.y, t: clock };
        save();
        update();
      } else if (sim.stage === 2)
        note.textContent = t('回声就在船底。鸣笛吧！', 'The song is right below us. Sound your horn!');
    }
    horn.onclick = ring;
    reset.onclick = () => {
      stop();
      Object.assign(sim, {
        stage: 0,
        taken: 0,
        score: 0,
        fog: 0,
        calm: false,
        x: 236,
        y: 230,
        pulse: null,
        breach: 0,
        summoned: false,
      });
      near = -1;
      save();
      update();
      c.focus({ preventScroll: true });
      request();
    };
    // Remember the world point under the finger even when the lens is moving.
    function atPointer(e) {
      const r = c.getBoundingClientRect();
      return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
    }
    let pressedAt = null;
    listen(c, 'pointerdown', (e) => {
      pressedAt = e.isPrimary && e.button === 0 && shot ? atPointer(e) : null;
    });
    listen(c, 'pointercancel', () => {
      pressedAt = null;
    });
    listen(c, 'click', (e) => {
      const { x, y } = pressedAt || atPointer(e);
      pressedAt = null;
      if (y < horizon) {
        sim.pulse = { x, y, t: clock };
        chime(659);
        request();
        return;
      }
      sail(x, y);
    });
    for (const [key, glyph, label] of [
      ['a', '◀', t('左', 'Left')],
      ['w', '▲', t('上', 'Up')],
      ['s', '▼', t('下', 'Down')],
      ['d', '▶', t('右', 'Right')],
    ]) {
      const b = el('button', 'mini ascii-dir ascii-' + key, glyph);
      b.setAttribute('aria-label', label);
      b.onpointerdown = (e) => {
        if (!playing || battling) return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        steerCamera();
        pad = key;
        sim.target = null;
        request();
      };
      b.onlostpointercapture = () => {
        pad = '';
        request();
      };
      b.onclick = (e) => {
        if (e.detail === 0) {
          const [dx, dy] = directions[key];
          sail(sim.x + dx * 28, sim.y + dy * 28);
        }
      };
      helm.append(b);
    }
    listen(window, 'keydown', (e) => {
      if (
        !playing ||
        document.hidden ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.isComposing ||
        e.defaultPrevented
      )
        return;
      const key = e.key.toLowerCase();
      if (Object.hasOwn(directions, key)) {
        e.preventDefault();
        steerCamera();
        keys.add(key);
        sim.target = null;
        request();
      } else if ((key === 'e' || (e.target === c && (key === ' ' || key === 'enter'))) && !e.repeat) {
        e.preventDefault();
        ring();
      }
    });
    listen(window, 'keyup', (e) => {
      keys.delete(e.key.toLowerCase());
      request();
    });
    listen(window, 'blur', () => {
      stop();
      save();
    });
    function tick(time) {
      frame = 0;
      if (!alive || !playing || document.hidden) return;
      const animated = motion(),
        dt = previous === null ? 1 / 60 : clamp((time - previous) / 1000, 0, 0.06);
      previous = time;
      sim.still = !animated;
      if (animated) clock += dt;
      let dx = 0,
        dy = 0;
      if (pad) [dx, dy] = directions[pad];
      else
        for (const key of keys) {
          dx += directions[key][0];
          dy += directions[key][1];
        }
      if (sim.target) {
        dx = sim.target.x - sim.x;
        dy = sim.target.y - sim.y;
      }
      const current = sim.stage === 3 && abs(sim.x - 281) < 61 && !sim.calm;
      const len = hypot(dx, dy),
        step = dt * (sim.target ? 235 : 152) * (current ? 0.53 : 1);
      moving = sim.moving;
      if (len > 0) {
        if (abs(dx) > 0.001) sim.dir = Math.sign(dx);
        const ratio = sim.target ? min(1, step / len) : step / len;
        sim.x = clamp(sim.x + dx * ratio, 25, W - 25);
        sim.y = clamp(sim.y + dy * ratio, 192, H - 27);
      }
      if (sim.target && len <= step) sim.target = null;
      sim.moving = !!(sim.target || pad || keys.size);
      check();
      const sailing = String(!!sim.target);
      if (root.dataset.sailing !== sailing) root.dataset.sailing = sailing;
      if (moving && !sim.moving) save();
      draw(sim, clock);
      presentCamera();
      if (animated || sim.moving) request();
      else previous = null;
    }
    function request() {
      if (!frame && alive && playing && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    listen(reduced, 'change', request);
    listen(document, 'visibilitychange', () => {
      previous = null;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        pressedAt = null;
      } else request();
    });
    d.pause = (paused) => {
      playing = !paused;
      previous = null;
      if (paused) {
        stop();
        cancelAnimationFrame(frame);
        frame = 0;
        save();
      } else request();
    };
    d.resume = () => {
      if (alive) d.pause(false);
    };
    d.destroy = () => {
      alive = false;
      cancelAnimationFrame(frame);
      events.abort();
      stop();
      save();
    };
    root.dataset.sailing = 'false';
    update();
    draw(sim, clock);
    request();
  });
})();
