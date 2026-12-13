// Eclipse Dais — all light in the sky, sea and silhouettes is drawn with character glyphs.
(() => {
  'use strict';
  const { sin, cos, round, abs, floor, hypot, min, max, atan2 } = Math;
  const TAU = 2 * Math.PI,
    columns = 132,
    rows = 50,
    cw = 6,
    ch = 8,
    W = columns * cw,
    H = rows * ch;
  const chars = {
    '.': [0, 0, 0, 0, 0, 12, 12],
    ',': [0, 0, 0, 0, 0, 4, 8],
    ':': [0, 4, 4, 0, 4, 4, 0],
    ';': [0, 4, 4, 0, 0, 4, 8],
    '-': [0, 0, 0, 31, 0, 0, 0],
    _: [0, 0, 0, 0, 0, 0, 31],
    '~': [0, 0, 9, 22, 0, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '*': [4, 21, 14, 31, 14, 21, 4],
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
    v: [0, 0, 0, 17, 10, 4, 0],
    i: [4, 0, 12, 4, 4, 4, 14],
    '!': [4, 4, 4, 4, 4, 0, 4],
    x: [0, 0, 17, 10, 4, 10, 17],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
    X: [17, 17, 10, 4, 10, 17, 17],
    '{': [6, 8, 8, 16, 8, 8, 6],
    '}': [12, 2, 2, 1, 2, 2, 12],
    M: [17, 27, 21, 17, 17, 17, 17],
    W: [17, 17, 17, 17, 21, 21, 10],
    A: [14, 17, 17, 31, 17, 17, 17],
    V: [17, 17, 17, 17, 17, 10, 4],
    H: [17, 17, 17, 31, 17, 17, 17],
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 2, 4, 8, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    '(': [2, 4, 8, 8, 8, 4, 2],
    ')': [8, 4, 2, 2, 2, 4, 8],
    $: [4, 15, 20, 14, 5, 30, 4],
    a: [0, 0, 14, 1, 15, 17, 15],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
  };
  const glyphs = {};
  for (const [name, pixels] of Object.entries(chars)) {
    const offsets = [];
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 5; x++) if (pixels[y] & (16 >> x)) offsets.push(y * W + x);
    glyphs[name] = offsets;
  }
  const sea = ['081025', '12214d', '22356f', '325da1', '398dd1', '61cef8', '94ffff', 'effffc'];
  const orchid = ['150e33', '25174b', '3a2578', '5944a6', '9763d7', 'ca8cff', 'ffb2ff', 'ffe8ff'];
  const fire = ['281431', '53203f', '902c54', 'dc4360', 'ff824d', 'ffbe58', 'ffea97', 'fffddf'];
  const green = ['051d32', '15364d', '176179', '188f9f', '31c8bb', '68ffcb', 'b7ffdc', 'fffbea'];
  const palettes = [sea, orchid, fire, green];
  function rgba(hex) {
    const arr = new Uint8Array(
      hex
        .match(/../g)
        .map((a) => parseInt(a, 16))
        .concat(255),
    );
    return new Uint32Array(arr.buffer)[0];
  }
  const inks = palettes.map((set) => set.map(rgba));
  const back = rgba('030718');
  const density = ' .:-=+*#%@';
  const sites = [
    [21, 24],
    [66, 40],
    [110, 24],
  ];
  const shapes = [
    [
      [-17, -2],
      [-11, -5],
      [-5, -3],
      [0, 2],
      [5, -3],
      [11, -5],
      [17, -2],
      [11, 0],
      [7, 4],
      [0, 2],
      [-7, 4],
      [-11, 0],
      [-17, -2],
    ],
    [
      [-15, 0],
      [-11, -3],
      [-4, -5],
      [5, -3],
      [10, 0],
      [17, -4],
      [14, 1],
      [17, 5],
      [10, 2],
      [1, 4],
      [-4, 7],
      [-5, 4],
      [-12, 3],
      [-15, 0],
    ],
    [
      [0, -8],
      [2, -2],
      [11, 0],
      [2, 2],
      [0, 8],
      [-2, 2],
      [-11, 0],
      [-2, -2],
      [0, -8],
    ],
  ];
  const clamp = (x, a, b) => max(a, min(b, x));
  function noise(x, y) {
    const n = sin(x * 513.87 + y * 131.56) * 27251.441;
    return n - floor(n);
  }
  // A reusable 5×7 bitmap alphabet and packed RGBA surface keep the entire frame deterministic.
  function skyPainter(canvas) {
    const g = canvas.getContext('2d');
    const frame = g.createImageData(W, H);
    const image = new Uint32Array(frame.data.buffer);
    function put(x, y, k, p, n, clear = false) {
      x = round(x * cw);
      y = round(y * ch);
      if (x < 0 || x > W - cw || y < 0 || y > H - ch) return;
      const first = x + y * W,
        dots = glyphs[k];
      if (clear) for (let i = 0; i < ch; i++) image.fill(back, first + i * W, first + i * W + cw);
      if (!dots || !n) return;
      const pixel = inks[p][clamp(round(n), 0, 7)];
      for (let j = 0; j < dots.length; j++) image[first + dots[j]] = pixel;
    }
    function word(x, y, s, p, n, clear = true) {
      for (let i = 0; i < s.length; i++) put(x + i, y, s[i], p, n, clear);
    }
    function thread(x, y, u, v, p, n, spark = false) {
      const steps = max(1, round(max(abs(u - x), abs(v - y))));
      const k =
        abs(v - y) < abs(u - x) * 0.3
          ? '-'
          : abs(u - x) < abs(v - y) * 0.3
            ? '|'
            : (v - y) * (u - x) > 0
              ? '\\'
              : '/';
      for (let i = 1; i < steps; i++)
        put(x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, spark && i % 2 ? '.' : k, p, n);
    }
    function burst(x, y, p, n = 7) {
      word(x - 1, y, '-*-', p, n, false);
      put(x, y - 1, '|', p, n - 1);
      put(x, y + 1, '|', p, n - 1);
    }
    const cells = [];
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < columns; x++) {
        const dx = x - 65.5,
          dy = ((y - 15) * ch) / cw;
        const rad = hypot(dx, dy),
          theta = atan2(dy, dx);
        cells.push({
          x,
          y,
          dx,
          rad,
          theta,
          d: noise(x, y),
          q: noise(y + 7, x + 21),
          spiral: theta * 3 + rad * 0.19,
          reef: 28 + 5 * cos(x * 0.14) + 3 * sin(x * 0.31) + 4 * sin(x * 0.053) - 12 * (abs(dx) / 66) ** 6,
        });
      }
    function firmament(time, phase, family) {
      const final = phase >= 2,
        home = phase === 3;
      const sun = final ? family : 2;
      const inner = home ? 8.35 : final ? 12.84 : 14.25;
      for (const cell of cells) {
        const { x, y, dx, rad, theta, d, q, reef, spiral } = cell;
        if (y >= (home ? 32 : 36)) {
          const ky = sin(x * 0.345 + time * 1.8 + y * 0.92) + sin(x * 0.16 - time + y * 0.31) + q;
          const trail = abs(dx + cos(y * 4.8 + time * 2) * 4) < 3 + (y - 32) * 0.74 * d;
          if (trail || ky > -0.48) {
            const n = trail ? floor(q * 4 + 2) : floor(ky + 1.6);
            put(x, y, (trail ? ' .-~=~*+' : '  .-~=:+')[clamp(n, 0, 7)], trail ? sun : final ? 3 : 0, n);
          }
          continue;
        }
        const ribbon = sin(spiral - time * 0.51) + sin(theta * 8 - rad * 0.315 + time * 0.63) * 0.42;
        const aurora = abs(y - 10 - sin(x * 0.092 + time * 0.49) * 6 - abs(dx) * 0.225);
        const strength = max(0, 1 - aurora / 11) * (0.45 + sin(x * 0.26 + time * 0.23) * 0.28 + 0.6 * d);
        let n = max(0, floor((ribbon + 0.7) * 1.42 + q * 0.87 - abs(dx) * 0.016));
        let p = home ? 0 : 1,
          k = density[n];
        if (strength > 0.19) {
          p = final ? family : 0;
          n = floor(strength * 4.6) + 1;
          k = strength > 0.8 ? '/' : '.';
        }
        if (d > 0.954 && rad > inner + 3) {
          n = 5 + 2 * sin(q * 25 + time * 1.5);
          p = q > 0.55 ? sun : 0;
          k = d > 0.996 ? '*' : d > 0.983 ? '+' : '.';
        }
        const prominence =
          sin(theta * 20 + time * 0.91 + q * 0.8) * 0.45 + sin(theta * 9 - time * 1.41) * 0.65;
        const edge = rad - inner;
        if (edge < -0.38) {
          n = final ? max(0, 3 - rad * 0.14 + sin(spiral + time) * 1.22 + q) : 0;
          k = final ? density[clamp(round(n), 0, 8)] : ' ';
          p = sun;
        } else if (edge < 1.41 + prominence * 0.47) {
          p = sun;
          n = 7 - edge * 0.24;
          k = edge < 0.42 ? '@' : d > 0.48 ? '#' : '%';
        } else if (edge < 7 + prominence * 3.8 + d) {
          const brightness = 7.6 - edge * 0.94 + prominence * 1.45 + d * 1.6;
          if (brightness > 0) {
            p = sun;
            n = brightness + 0.5;
            k = density[clamp(round(brightness) + 1, 0, 9)];
          }
        }
        // Crests of the lower ridges.
        if (y > reef + q * 0.96 && abs(dx) > 20) {
          const h = y - reef;
          p = final ? 0 : 1;
          n = clamp(round(4 - h * 0.31 + d * 1.3), 1, 5);
          k = h < 1.7 ? '^' : h < 4 ? '/' : d > 0.63 ? '%' : ':';
          if (d > 0.86 && h > 6) {
            k = '.';
            p = 2;
            n = 6;
          }
        }
        if (n > 0.2) put(x, y, k, p, n);
      }
      for (let i = 0; i < 5; i++) {
        const f = (time * 0.18 + i * 0.23) % 1,
          x = 145 - f * 173,
          y = 4 + i * 4 + f * 11;
        word(x, y, '*', i % 2 ? 1 : sun, 7, false);
        for (let n = 1; n < 8; n++) put(x + n, y - 0.255 * n, '-', i % 2 ? 1 : sun, 7 - n);
      }
      // A ring plane tilts across the face of a distant ice giant.
      const tilt = sin(time * 0.22) * 0.11 - 0.19;
      for (let i = -13; i <= 13; i++) {
        const h = Math.sqrt(1 - (i / 13) ** 2) * 2.28;
        put(21 + i, 8 + i * tilt - h, '=', 3, 3);
      }
      for (let i = -7; i <= 7; i++)
        for (let j = -5; j <= 5; j++) {
          const rad = hypot(i, (j * ch) / cw);
          if (rad > 6.92) continue;
          const stripe = sin(j * 2 + i * 0.37 + time * 0.7);
          put(
            21 + i,
            8 + j,
            rad > 6 ? 'o' : stripe > 0 ? '#' : '=',
            stripe > 0.2 ? 0 : 3,
            4.6 - (i + j) * 0.25 + stripe * 0.56,
            true,
          );
        }
      for (let i = -13; i <= 13; i++) {
        const h = Math.sqrt(1 - (i / 13) ** 2) * 2.28;
        put(21 + i, 8 + i * tilt + h, '=', 3, 6, true);
      }
      burst(33, 7, 0);
      if (!final) {
        const a = 0.397 + sin(time * 0.36) * 0.15;
        burst(65.5 + cos(a) * 14.21, 15 + sin(a) * 10.64, 2);
        burst(65.5 - cos(a) * 14.21, 15 - sin(a) * 10.64, 2, 6);
      }
    }
    // Sample a curved whale body in character coordinates. The tail and fins have their own articulation.
    function leviathan(x, y, time, lit) {
      const shade = lit ? 3 : 1,
        glow = lit ? 0 : 2;
      const bend = sin(time * 0.76) * 2;
      function spine(u) {
        return -0.85 * sin(u * 4.3) - Math.max(0, u - 0.63) ** 2 * (35 + bend * 6);
      }
      // Dorsal fin and forked fluke.
      for (let j = 0; j < 6; j++) {
        for (let i = 0; i < 10 - j; i++)
          put(
            x + 2 + j + i,
            y - 3 - j * 0.77,
            i === 0 ? '/' : i === 9 - j ? '\\' : '#',
            shade,
            4 - j * 0.19,
            true,
          );
      }
      const ty = y + spine(1);
      for (let i = 0; i < 12; i++) {
        const h = round(1 + sin((i / 12) * Math.PI) * 1.9);
        for (let j = 0; j < h; j++) {
          put(
            x + 27 + i,
            ty - i * 0.52 + j - 1,
            i === 0 ? '*' : j === 0 ? '/' : '#',
            shade,
            j === 0 ? 7 : 6,
            true,
          );
          put(
            x + 25 - i * 0.53 - j,
            ty - i * 0.67 + j - 1,
            j === 0 ? '\\' : '#',
            shade,
            j === 0 ? 6 : 4,
            true,
          );
          put(x + 27 - i * 0.53, ty - i * 0.67 + j - 1, '#', shade, j === 0 ? 7 : 6, true);
        }
      }
      for (let i = 0; i < 55; i++) {
        const u = i / 54,
          xx = x - 27 + i;
        const radius = 0.71 + 5.21 * Math.pow(1 - u, 1.07) * min(1, Math.sqrt(i / 5.3));
        const yc = y + spine(u);
        const h = round(radius);
        for (let j = -h; j <= h; j++) {
          const top = j === -h,
            bottom = j === h,
            belly = j > radius * 0.27;
          const s = noise(i, j),
            z = noise(j, i);
          let p = belly ? 0 : shade,
            k = '.:o%#@'[floor(s * 5.9)],
            n = 3.5 + z * 1.82;
          if (top) {
            p = glow;
            k = s > 0.48 ? '+' : '=';
            n = 7;
          } else if (bottom) {
            k = '_';
            n = 6;
            p = lit ? 3 : 0;
          } else if (belly) {
            k = i % 3 === 1 ? '/' : 'o';
            n = 4 + z * 2.2;
          } else if (s > 0.932) {
            k = '*';
            n = 6.2;
            p = 0;
          } else if (j < 0) {
            n += 1.2;
          }
          put(xx, yc + j, k, p, n, true);
        }
      }
      // Lower jaw, gold eye and long flipper.
      for (let i = 0; i < 11; i++) put(x - 26 + i, y + 0.36 - i * 0.133, i === 0 ? '<' : '-', 0, 2, true);
      word(x - 20, y - 2, lit ? '^' : '(@)', glow, 7, true);
      if (!lit) put(x - 19, y - 2, '*', 2, 7);
      for (let i = 0; i < 13; i++) {
        const h = round(3.8 * (1 - i / 13));
        for (let j = 0; j <= h; j++)
          put(x - 9 + i, y + 0.37 * i + j + 1, j === h ? '\\' : '#', shade, j === h ? 6 : 4, true);
      }
      for (let k = 0; k < 8; k++)
        put(x - 20 + k * 0.85, y - 6 - ((k * 2 + time * 2) % 11), k % 3 ? 'o' : '.', 0, 4 + sin(time + k));
    }
    function dais(x, y, p, awake, focus, time) {
      const hue = awake ? 3 : p;
      for (let i = 0; i < 8; i++) {
        const width = floor(10 - i * 1.15);
        for (let j = -width; j <= width; j++) {
          const a = noise(i, j);
          put(
            x + j,
            y + i,
            i === 0 ? '=' : a > 0.71 ? '#' : a > 0.3 ? '%' : ':',
            hue,
            i === 0 ? 6 : i < 2 ? 4 : 3 - a * 1.3,
            true,
          );
        }
      }
      for (const side of [-1, 1]) {
        const px = x + side * 7;
        word(px - 1, y - 1, '[=]', hue, 5);
        for (let j = 2; j < 6; j++) word(px - 1, y - j, '|:|', hue, j % 2 ? 3 : 4);
        word(px - 1, y - 6, '/-\\', hue, 5);
        put(px, y - 7, '*', 2, 7);
      }
      const h = sin(time * 1.48 + p) * 0.35;
      word(x - 2, y - 1, '[===]', hue, 6);
      word(x - 1, y - 2 + h, '\\v/', hue, 6);
      word(x - 1, y - 3 + h, '<@>', hue, awake || focus ? 7 : 4);
      word(x - 1, y - 4 + h, '/^\\', hue, 6);
      if (focus) burst(x, y - 7 + h, 2);
      if (awake)
        for (let i = 0; i < 6; i++)
          put(x + ((i % 3) - 1) * 3, y - 1 - ((i * 4 + time * 2) % 10), i % 2 ? '+' : '.', 3, 6);
    }
    function harbor(time, family) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const x = side === 1 ? 86 + 5 * i : 43 - 5 * i,
            y = 31 - floor(noise(i, side) * 3);
          word(x, y - 2, ' /^\\ ', family, 5);
          word(x, y - 1, '/===\\', family, 6);
          word(x, y, '|o#o|', 2, 5 + sin(i + time));
          word(x, y + 1, '|[H]|', 2, 5);
        }
      }
      for (let i = 0; i < 13; i++) {
        const x = 4 + i * 10 + sin(time * 0.39 + i) * 1.54,
          y = 36 + ((i * 7) % 11) + sin(time * 0.89 + i) * 0.43;
        word(x - 1, y - 2, '/|', family, 5);
        word(x - 1, y - 1, '/|\\', family, 6);
        word(x - 2, y, '\\===/', 2, 6);
        put(x, y - 1, '*', 2, 7);
        for (let j = 0; j < 3; j++) put(x + (j % 2), y + 1 + j, '~', 2, 3 + sin(time * i + j));
      }
      const tower = [
        '    +    ',
        '   /^\\   ',
        '  /===\\  ',
        '  [*@*]  ',
        ' [=====] ',
        '  |###|  ',
        '  |xox|  ',
        ' /#####\\ ',
        ' |xo#ox| ',
        ' |#####| ',
        '[==[H]==]',
      ];
      tower.forEach((row, i) => word(27, 21 + i, row, i === 3 ? 2 : family, 6));
      const dir = sin(time * 0.53);
      for (let j = 0; j < 72; j++) put(31 + j, 24 + j * dir * 0.067, '=', 2, 6 - j * 0.069, false);
      for (let n = 0; n < 7; n++) {
        const x = 10 + n * 18,
          y = 6 + noise(n, 1) * 12,
          f = (time * 0.5 + n * 0.41) % 1;
        for (let k = 0; k < 13; k++) {
          const a = (TAU * k) / 13;
          put(
            x + cos(a) * f * 9,
            y + sin(a) * f * 6 + f * f * 3,
            f < 0.36 ? '*' : '+',
            n % 2 ? 2 : family,
            7 - f * 5.7,
            false,
          );
        }
      }
    }
    function constellation(id, time) {
      const outline = shapes[id],
        family = [3, 0, 2][id];
      const offset = sin(time * 0.77) * 0.43;
      for (let i = 1; i < outline.length; i++) {
        const [a, b] = outline[i - 1],
          [x, y] = outline[i];
        thread(66 + a, 13 + b + offset, 66 + x, 13 + y + offset, family, 6);
      }
      outline.forEach(([x, y], i) => {
        if (i % 3 === 0) burst(66 + x, 13 + y + offset, family);
        else put(66 + x, 13 + y + offset, '*', family, 7);
      });
    }
    return (state, time, travel, ripple) => {
      image.fill(back);
      const family = [3, 0, 2][state.sign];
      firmament(time, state.stage, family);
      if (state.stage < 2) {
        for (let i = 0; i < 3; i++) {
          const [x, y] = sites[i],
            lit = complete(state, i);
          const dest = sites[(i + 1) % 3];
          thread(x, y - 2, dest[0], dest[1] - 2, lit ? 3 : 1, lit ? 5 : 3, true);
          if (lit) thread(x, y - 5, 66, 15, 3, 5, true);
        }
        leviathan(60 + sin(time * 0.24) * 3, 22 + sin(time * 0.63) * 0.66, time, false);
        sites.forEach(([x, y], i) => dais(x, y, [1, 0, 2][i], complete(state, i), i === state.current, time));
        const [x, y] = travel;
        word(x - 1, y - 2, '/^\\', 3, 7);
        word(x - 1, y - 1, '<o>', 3, 6);
        word(x - 2, y, '/VV\\', 2, 6);
      } else {
        if (state.stage === 3) harbor(time, family);
        else for (const [x, y] of sites) dais(x, y, 3, true, false, time);
        leviathan(77 + sin(time * 0.31) * 4, state.stage === 3 ? 27 : 28, time, true);
        constellation(state.sign, time);
      }
      if (ripple) {
        const age = time - ripple.start;
        if (age < 1) {
          for (let i = 0; i < 23; i++) {
            const a = (i * TAU) / 23;
            put(
              ripple.x + cos(a) * (age * 17 + 1),
              ripple.y + sin(a) * (age * 12 + 1),
              age < 0.45 ? '+' : '.',
              2,
              7 - age * 5,
            );
          }
        }
      }
      g.putImageData(frame, 0, 0);
    };
  }

  const full = (i) => (1 << (i + 3)) - 1;
  const flip = (bits, slot, index) =>
    bits ^ (((2 ** slot) | (2 ** (slot + 1)) | ((1 << slot) >> 1)) & full(index));
  const puzzles = [[1], [0, 2], [0, 1, 3]].map((steps, i) =>
    steps.reduce((mask, k) => flip(mask, k, i), full(i)),
  );
  const complete = (state, i) => state.masks[i] === full(i);
  // Exhaustive search is bounded by 32 masks. Each tap is its own inverse.
  function nextMove(mask, index) {
    const queue = [[mask, null]],
      seen = new Set([mask]);
    for (const [bits, first] of queue) {
      for (let k = 0; k < index + 3; k++) {
        const next = flip(bits, k, index);
        if (next === full(index)) return first ?? k;
        if (!seen.has(next)) {
          seen.add(next);
          queue.push([next, first ?? k]);
        }
      }
    }
    return null;
  }
  function element(tag, cls, label) {
    const el = document.createElement(tag);
    el.className = cls;
    if (label) el.textContent = label;
    return el;
  }
  window.IslandTrips.register('eclipse', ({ d, t, motion, award, has, read, write, go }) => {
    const stored = read({}) || {};
    const stages = [
      [
        t('雾笛礁', 'Foghorn Reef'),
        t(
          '回声之羽在掌心跳了三下。晦歌吞下的第一颗星，正在模仿你的心跳。',
          'The Echo Feather beats three times in your palm. The first star Umbra swallowed has learned your heartbeat.',
        ),
      ],
      [
        t('岁潮钟', 'Tide Clock'),
        t(
          '一百年前寄来的信，今天才落进信箱。信上说，别怕那头鲸，它也在找回家的路。',
          'A hundred-year-old letter falls into the mailbox. “Don’t fear the whale. It’s lost, too.”',
        ),
      ],
      [
        t('失物庭', 'Lost Garden'),
        t(
          '庭院里长满了没能说出口的再见。信使摘下一朵，听见了晦歌小时候的名字。',
          'The flowers here are all the goodbyes left unsaid. Quetzal picks one and hears the whale’s childhood name.',
        ),
      ],
    ];
    const signs = [
      [
        t('归羽座', 'Wing'),
        t(
          '回声之羽飞回夜谷。每当有人迷路，山崖就会用那个人最熟悉的声音，喊一声“这边”。',
          'The feather flies back to the valley. When someone gets lost, the cliffs call “This way!” in a voice they know.',
        ),
      ],
      [
        t('鲸歌座', 'Whale'),
        t(
          '晦歌游向群星，留下了一小段歌。后来风铃港的小孩发现，把耳朵贴在空信封上就能听到。',
          'Umbra swims into the stars and leaves a fragment of song. The children of Bellport hear it in empty envelopes.',
        ),
      ],
      [
        t('长明座', 'Beacon'),
        t(
          '信使把最后一点星火留在窗台上。从此每一个很晚才回来的人，都能看见有人在等。',
          'Quetzal leaves the last spark on the windowsill. Even the very last traveler home finds a light waiting.',
        ),
      ],
    ];
    const letters = [
      t(
        '信使，今天山谷喊了我的名字。你猜怎么着？这回我没迷路。我只是绕远一点，想听你再叫一遍。——栗子',
        'Quetzal, the valley called my name. I wasn’t lost this time. I took the long way round just to hear you call again. — Pip',
      ),
      t(
        '信使，今早有封信从海底浮上来。没有字，只有一小片潮湿的蓝。你把它放在耳边听听。——芦白',
        'Quetzal, a letter floated up from the seabed at dawn. Not one word, only a damp patch of blue. Hold it up to your ear. — Reed',
      ),
      t(
        '信使，昨夜最后一班船回来时，你窗前还亮着。我没有敲门，给你在门口的篮子里放了两个热面包。——杏仁',
        'Quetzal, your window was still lit when the last boat came in. I didn’t knock. There are two warm rolls in the basket on your step. — Almond',
      ),
    ];
    let reading = false;
    const state = {
      stage: has('eclipse-3') ? 3 : has('eclipse-2') ? 2 : has('eclipse-1') ? 1 : 0,
      sign: Number.isInteger(stored.sign) ? clamp(stored.sign, 0, 2) : 0,
      current: Number.isInteger(stored.current) ? clamp(stored.current, 0, 2) : 0,
      opened: stored.opened === true,
      masks: puzzles.map((initial, i) => {
        const mask = stored.masks?.[i];
        if (!Number.isInteger(mask) || mask < 0 || mask > full(i)) return initial;
        return mask === full(i) || nextMove(mask, i) !== null ? mask : initial;
      }),
    };
    if (state.stage) state.masks = stages.map((_, i) => full(i));
    const save = () =>
      write({ masks: state.masks.slice(), current: state.current, sign: state.sign, opened: state.opened });
    const chime = (k) => window.site?.chime?.(k);
    const events = new AbortController();
    const listen = (target, key, fn) => target.addEventListener(key, fn, { signal: events.signal });
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const moving = () => !reduced.matches && motion();
    const root = element('section', 'eclipse-end');
    const figure = element('div', 'ec-sky');
    const field = element('canvas', 'ec-field');
    field.width = W;
    field.height = H;
    field.tabIndex = 0;
    field.dataset.cursor = 'travel';
    field.setAttribute(
      'aria-label',
      t(
        '日蚀台。按左右键选择星阵，数字键翻星。',
        'Eclipse Dais. Arrows select a shrine. Number keys turn stars.',
      ),
    );
    const count = element('span', 'ec-count');
    const panel = element('div', 'ec-panel'),
      dialogue = element('div', 'ec-dialogue');
    const title = element('h3', 'ec-title'),
      copy = element('p', 'ec-copy');
    const tools = element('div', 'ec-tools'),
      hint = element('p', 'ec-guidance'),
      commands = element('div', 'ec-commands');
    dialogue.setAttribute('aria-live', 'polite');
    hint.setAttribute('role', 'status');
    dialogue.append(title, copy);
    tools.append(commands, hint);
    panel.append(dialogue, tools);
    root.lang = t('zh-CN', 'en');
    figure.append(field, count);
    root.append(figure, panel);
    d.body.replaceChildren(root);
    const paint = skyPainter(field);
    let paused = false,
      dead = false,
      busy = false,
      frame = 0,
      time = 0,
      previous = null,
      ripple = null,
      flight = null;
    const active = () => !dead && !paused && !document.hidden;
    const target = (i) => [sites[i][0] - 4, sites[i][1] - 1];
    function cursor() {
      if (!flight || !moving()) return target(state.current);
      const k = clamp((time - flight.start) * 1.46, 0, 1);
      const [x, y] = flight.from,
        [u, v] = target(state.current);
      if (k >= 1) flight = null;
      return [x + (u - x) * k, y + (v - y) * k - sin(k * Math.PI) * 9];
    }
    function render() {
      if (!active()) return;
      if (!moving()) flight = ripple = null;
      paint(state, time, cursor(), ripple);
    }
    function schedule() {
      if (!frame && active() && moving()) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      if (!active()) return;
      if (previous === null || now - previous >= 62) {
        time += previous === null ? 0 : min((now - previous) * 0.001, 0.12);
        previous = now;
        render();
      }
      schedule();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }
    function pulse(x, y) {
      ripple = { x, y, start: time };
      render();
      schedule();
    }
    function btn(key, label, fn, cls = '') {
      const b = element('button', cls, label);
      b.type = 'button';
      b.dataset.eclipse = key;
      b.onclick = () => {
        if (active() && !busy) fn();
      };
      return b;
    }
    const markers = sites.map(([x, y], i) => {
      const b = btn('shrine-' + (i + 1), stages[i][0], () => choose(i), 'ec-shrine');
      b.style.left = ((x + 0.5) / columns) * 100 + '%';
      b.style.top = ((y + 2) / rows) * 100 + '%';
      b.dataset.cursor = 'travel';
      figure.append(b);
      return b;
    });
    const boss = btn('battle', t('破开鲸影', 'Face Umbra'), fight, 'ec-boss');
    figure.append(boss);
    function choose(i) {
      if (state.stage !== 0) return;
      flight = { from: cursor(), start: time };
      state.current = i;
      save();
      update();
      chime(440 + i * 110);
    }
    function switchStar(k) {
      const i = state.current;
      if (state.stage !== 0 || complete(state, i) || k < 0 || k >= 3 + i) return;
      state.masks[i] = flip(state.masks[i], k, i);
      if (state.masks.every((_, n) => complete(state, n))) {
        state.stage = 1;
        award('eclipse-1');
      }
      save();
      pulse(...sites[i]);
      update();
      chime(complete(state, i) ? 'win' : [392, 494, 587, 784, 988][k]);
    }
    function fight() {
      if (!active() || state.stage !== 1 || busy) return;
      if (!window.StarMagic?.fight) {
        hint.textContent = t(
          '星术尚未就绪，请稍后重试。',
          'Star magic is still arriving. Try again shortly.',
        );
        return;
      }
      save();
      busy = true;
      const flee = () => {
        if (dead || !busy) return;
        busy = false;
        update();
        copy.textContent = t(
          '回声之羽托住了你。三座星阵依然亮着，随时可以再试。',
          'The Echo Feather catches you. The three shrines are still lit. Try again when you are ready.',
        );
      };
      try {
        window.StarMagic.fight({
          enemy: 'eclipse',
          flee,
          win: () => {
            if (dead || !busy) return;
            busy = false;
            state.stage = 2;
            state.sign = 1;
            save();
            award('eclipse-2');
            update();
            pulse(66, 15);
            chime('win');
          },
        });
      } catch (error) {
        flee();
        console.error(error);
      }
    }
    function pick(k) {
      if (state.stage !== 2 || k < 0 || k > 2) return;
      state.sign = k;
      save();
      pulse(66, 13);
      update();
      chime(520 + k * 122);
    }
    function returnLight() {
      if (state.stage !== 2) return;
      state.stage = 3;
      save();
      award('eclipse-3');
      update();
      pulse(31, 24);
      chime('win');
    }
    function update() {
      if (dead) return;
      const i = state.current;
      const focus = commands.contains(document.activeElement) ? document.activeElement.dataset.eclipse : null;
      const before = document.activeElement;
      commands.replaceChildren();
      root.dataset.chapter = state.stage;
      markers.forEach((b, j) => {
        const lit = complete(state, j);
        b.hidden = state.stage !== 0;
        b.setAttribute('aria-pressed', String(i === j));
        b.classList.toggle('ec-lit', lit);
        b.textContent = (lit ? '★ ' : '') + stages[j][0];
      });
      boss.hidden = state.stage !== 1;
      count.textContent =
        state.stage < 2
          ? t('星阵 ', 'Seals ') + state.masks.filter((_, j) => complete(state, j)).length + ' / 3'
          : signs[state.sign][0];
      if (state.stage === 0) {
        title.textContent = stages[i][0] + ' · ' + t('回声之羽', 'Echo Feather');
        copy.textContent = stages[i][1];
        if (complete(state, i)) {
          const next = state.masks.findIndex((_, j) => !complete(state, j));
          commands.append(btn('next', t('飞向', 'Fly to ') + stages[next][0], () => choose(next), 'ec-gold'));
          hint.textContent = t('这片星阵记住了你的声音。', 'This shrine remembers your voice.');
        } else {
          for (let k = 0; k < 3 + i; k++) {
            const on = !!(state.masks[i] & (1 << k));
            const key = btn('star-' + (k + 1), on ? '★' : '☆', () => switchStar(k), 'ec-star');
            key.setAttribute('aria-pressed', String(on));
            key.setAttribute('aria-label', t('星位 ', 'Star ') + (k + 1));
            commands.append(key);
          }
          commands.append(
            btn('tip', t('提示', 'Hint'), () => {
              const k = nextMove(state.masks[i], i);
              const key = commands.querySelector('[data-eclipse="star-' + (k + 1) + '"]');
              key?.classList.add('ec-tip');
              hint.textContent =
                t('下一步，点左起第 ', 'Next, select star ') + (k + 1) + t(' 颗星。', ' from the left.');
            }),
          );
          hint.textContent = t(
            '点一颗星，它和左右邻星都会翻转。让所有星同时亮起。',
            'Tap a star to flip it and its neighbors. Light them all.',
          );
        }
      } else if (state.stage === 1) {
        title.textContent = t('蚀日鲸 · 晦歌', 'Umbra, the Sun Eater');
        copy.textContent = t(
          '晦歌背上的星光原是给归船引路的。如今它困在自己的影子里。信使，把光还给它！',
          'Umbra once carried stars to guide the fleet. Now the whale is trapped inside its shadow. Quetzal, set it free!',
        );
        commands.append(btn('fight', t('迎战暗影', 'Break the shadow'), fight, 'ec-gold'));
        hint.textContent = t('星阵已点亮，退回这里也能重试。', 'The shrines stay lit, even if you retreat.');
      } else if (state.stage === 2) {
        title.textContent = t('星光有了归处', 'Where the stars belong');
        copy.textContent = t(
          '鲸影碎成一场星雨。晦歌俯下身子，让你把最后几颗星挂回天上。想留给风铃港哪一座星？',
          'The shadow falls away in a shower of stars. Umbra lifts you toward the sky. Which constellation will Bellport keep?',
        );
        signs.forEach(([label], j) => {
          const pickStar = btn('sign-' + (j + 1), label, () => pick(j));
          pickStar.setAttribute('aria-pressed', String(state.sign === j));
          commands.append(pickStar);
        });
        commands.append(btn('light', t('点灯归航', 'Light the way'), returnLight, 'ec-gold'));
        hint.textContent = t('选定的星座会留在这片夜空。', 'Your choice will stay in this sky.');
      } else {
        title.textContent =
          (reading ? t('归港回信 · ', 'A letter · ') : t('十三声长笛 · ', 'Thirteen horns · ')) +
          signs[state.sign][0];
        copy.textContent = reading ? letters[state.sign] : signs[state.sign][1];
        const letter = btn(
          'letter',
          reading
            ? t('收好信', 'Fold letter')
            : state.opened
              ? t('重读回信', 'Reread')
              : t('拆回信', 'Open letter'),
          () => {
            reading = !reading;
            state.opened = true;
            save();
            update();
            pulse(66, 13);
            chime(reading ? 'step' : 'tap');
          },
        );
        commands.append(
          letter,
          btn('harbor', t('回到首页', 'Home'), () => go('harbor'), 'ec-gold'),
          btn('play', t('再访群岛', 'Islands'), () => go('play')),
        );
        hint.textContent = t(
          '无论走多远，港里还有一盏灯为你亮着。',
          'Wherever you sail, one light still waits for you.',
        );
      }
      if (
        focus ||
        (before === boss && boss.hidden) ||
        (before.classList.contains('ec-shrine') && before.hidden)
      ) {
        const next =
          Array.from(commands.children).find((b) => b.dataset.eclipse === focus) ||
          commands.firstElementChild;
        next?.focus({ preventScroll: true });
      }
      render();
    }
    listen(field, 'click', (e) => {
      const r = field.getBoundingClientRect(),
        x = ((e.clientX - r.left) * columns) / r.width,
        y = ((e.clientY - r.top) * rows) / r.height;
      if (state.stage === 0) {
        const j = sites.findIndex(([u, v]) => abs(x - u) < 12 && abs(y - v + 2) < 9);
        if (j >= 0) {
          choose(j);
          return;
        }
      }
      if (state.stage === 1 && hypot(x - 66, (y - 20) * 1.47) < 22) {
        fight();
        return;
      }
      if (state.stage === 2 && hypot(x - 66, (y - 13) * 1.47) < 18) {
        pick((state.sign + 1) % 3);
        return;
      }
      pulse(x, y);
      chime(330 + floor(x) * 3);
    });
    listen(d.el || root, 'keydown', (e) => {
      if (
        !active() ||
        busy ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.isComposing ||
        e.defaultPrevented
      )
        return;
      const index = Number(e.key) - 1;
      const shift = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (shift && state.stage === 0) choose((state.current + 3 + shift) % 3);
      else if (shift && state.stage === 2) pick((state.sign + 3 + shift) % 3);
      else if (index >= 0 && index < 5 && state.stage === 0) switchStar(index);
      else if (index >= 0 && index < 3 && state.stage === 2) pick(index);
      else if (e.target === field && ['Enter', ' '].includes(e.key)) commands.firstElementChild?.click();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    listen(reduced, 'change', () => {
      stop();
      render();
      schedule();
    });
    listen(document, 'visibilitychange', () => {
      stop();
      render();
      schedule();
    });
    d.pause = (value) => {
      paused = value;
      stop();
      if (!paused) {
        render();
        schedule();
      }
    };
    d.resume = () => d.pause(false);
    d.destroy = () => {
      dead = true;
      events.abort();
      stop();
    };
    update();
    schedule();
  });
})();
