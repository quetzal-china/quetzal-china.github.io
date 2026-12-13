// Bellport after midnight. A custom 3 x 5 bitmap alphabet on an 80 x 30 terminal.
// Positions are in square pixels, not character indices, so trajectories stay round.
(() => {
  'use strict';
  const { sin, cos, abs, round, floor, min, max, PI } = Math;
  const W = 320,
    H = 180,
    TAU = 2 * PI;
  const glyphs = {
    '.': [0, 0, 0, 0, 2],
    ':': [0, 2, 0, 0, 2],
    '-': [0, 0, 7, 0, 0],
    '~': [0, 0, 5, 2, 0],
    '*': [0, 5, 2, 5, 0],
    '+': [0, 2, 7, 2, 0],
    '=': [0, 7, 0, 7, 0],
    '%': [4, 1, 2, 4, 1],
    x: [0, 5, 2, 5, 0],
    o: [0, 2, 5, 2, 0],
    '#': [5, 7, 5, 7, 5],
    '@': [7, 5, 7, 4, 7],
    '/': [1, 1, 2, 4, 4],
    '^': [2, 5, 0, 0, 0],
    '|': [2, 2, 2, 2, 2],
    v: [0, 0, 5, 5, 2],
    _: [0, 0, 0, 0, 7],
    O: [2, 5, 5, 5, 2],
    '>': [0, 4, 2, 4, 0],
    '<': [0, 1, 2, 1, 0],
    '\\': [4, 4, 2, 1, 1],
  };
  // Precompute the occupied dots. One image upload per frame keeps the browser
  // from handling thousands of separate drawing calls for the sky and surf.
  const dots = {};
  for (const [key, rows] of Object.entries(glyphs)) {
    dots[key] = [];
    rows.forEach((bits, y) => {
      for (let x = 0; x < 3; x++) if (bits & (4 >> x)) dots[key].push([x, y]);
    });
  }
  const paper = 0xff1b1919,
    coral = 0xff4f6ff0,
    black = 0xff0a0909,
    ember = 0xff3b4ba2;
  const palette = [36, 46, 58, 73, 88, 104, 126, 145, 170, 193, 218, 239].map(
    (v) => 0xff000000 | ((v + 2) << 16) | (v << 8) | v,
  );
  const tone = (v) => palette[max(0, min(11, round(v)))];
  const ramp = '.:-=+*#@';
  const density = (v) => ramp[max(0, min(ramp.length - 1, floor(v * 8)))];
  const frame = new ImageData(W, H);
  const pixels = new Uint32Array(frame.data.buffer);
  const littleEndian = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  // Color literals are ABGR words. On big-endian hosts write RGBA bytes explicitly.
  function fill(color, x, y, w = 1, h = 1) {
    x = round(x);
    y = round(y);
    for (let j = max(0, y); j < min(H, y + h); j++)
      if (x < W && x + w > 0) pixels.fill(color, j * W + max(0, x), j * W + min(W, x + w));
  }
  function dot(color, x, y) {
    if (x >= 0 && x < W && y >= 0 && y < H) pixels[y * W + x] = color;
  }
  function glyph(char, x, y, color) {
    x = round(x);
    y = round(y);
    for (const [u, v] of dots[char]) dot(color, x + u, y + v);
  }
  const noise = (x, y) => {
    const v = sin(x * 215.14 + y * 1417.99) * 21354.54;
    return v - floor(v);
  };
  const sky = [],
    water = [];
  for (let y = 0; y < H; y += 6)
    for (let x = 0; x < W; x += 4) {
      const d = noise(x, y);
      if (y < 108) sky.push({ x, y, d, light: noise(y, x + 5), moon: Math.hypot(x - 186, y - 36) });
      else water.push({ x, y, d });
    }
  function glint(x, y, r, light) {
    x = round(x);
    y = round(y);
    r = round(r);
    for (let k = -r; k <= r; k++) {
      const c = tone(light - (abs(k) * 5) / (r + 1));
      dot(c, x + k, y);
      dot(c, x, y + k);
    }
  }
  function heavens(t) {
    const sweep = t * 0.86 + 0.45;
    const left = cos(sweep) > 0;
    const elevation = 0.09 + 0.36 * sin(sweep);
    const beamLength = abs(cos(sweep));
    for (const { x, y, d, light, moon } of sky) {
      let brightness = -1,
        char = '.';
      const field = cos(x / 23 + t * 0.39) + sin(y / 6 + x / 65 + t * 0.28) + cos(x / 11 + y / 15 + t * 0.69);
      if (y < 72 && field > 1.05) {
        brightness = (field - 1) * 2.7;
        char = density((field - 1.05) * 0.12 + light * 0.13);
      } else if (moon < 46) brightness = 3.6 - moon / 15;
      if (y < 88 && d > 0.931) {
        const pulse = sin(t * 2.4 + light * 40);
        char = d > 0.989 ? '+' : '.';
        brightness = 6 + 4 * pulse;
        if (d > 0.984 && pulse > 0.5) glint(x + 1, y + 2, (pulse - 0.5) * 7, 10);
      }
      // Two sides of the revolving lens. The beam narrows at the end of the sweep.
      const dx = 248 - x;
      const facing = dx >= 0 === left;
      const spread = abs(dx) * 0.078 + 2;
      const distance = abs(y + 2 - 61 + dx * elevation) / spread;
      if (distance < 1 && abs(dx) < beamLength * 284) {
        const intensity =
          (1 - distance * 0.76) * (1 - abs(dx) / 342) * Math.sqrt(beamLength) * (facing ? 1 : 0.56);
        if (intensity * 15 > brightness) {
          char = density(0.08 + intensity * 0.66 + d * 0.09);
          brightness = 2 + intensity * 11;
        }
      }
      if (y > 72) {
        const hill = 97 + 5 * sin(x / 23) + 2 * cos(x / 9) - 13 * cos(x / 41);
        if (y > hill) {
          char = light > 0.26 ? ':' : '/';
          brightness = 1 + d * 2;
        }
        if (y > hill + 9) {
          char = '.';
          brightness = d > 0.65 ? 4 : 0;
        }
      }
      if (brightness >= 0) glyph(char, x, y, tone(brightness));
    }
    // Keep the crescent legible through the moving cloud bands.
    for (let j = -13; j <= 13; j++) {
      const edge = floor(Math.sqrt(182 - j * j));
      const cut = floor(Math.sqrt(max(0, 178 - (j + 5) * (j + 5))));
      for (let k = -edge; k <= edge; k++)
        dot(cut && abs(k - 6) <= cut ? paper : tone(k === -edge ? 7 : 11), 186 + k, 36 + j);
    }
    return { elevation, beamLength };
  }
  function ocean(t, beam) {
    for (const { x, y, d } of water) {
      const depth = (y - 108) / 72;
      // Alternating crests move at different rates. Nearer troughs roll further.
      const swell = sin(x * 0.084 + t * 1.68 + sin(y * 0.72)) + cos(x * 0.23 + t * 2.76 + y * 0.48);
      const crest = 0.46 + 0.22 * swell + 0.1 * sin(x * 0.15 - t * 3.6) + 0.16 * d;
      const path = abs(x - 184 + sin(t * 1.7 + y) * 7 + 3 * swell);
      const reflection = max(0, 1 - path / (6 + depth * 29));
      const scan = max(0, 1 - abs(y - 61 + (248 - x) * beam.elevation) / 20) * beam.beamLength;
      const value = crest * 6.2 + reflection * (4 + 2 * crest) + scan * 5;
      const ch = crest > 0.85 ? '=' : crest > 0.63 ? '-' : crest > 0.39 ? '~' : '.';
      glyph(ch, x + depth * swell, y + round(swell * depth), tone(value));
    }
  }

  function shore(t) {
    for (let x = 212; x < 320; x += 4) {
      const h = round(106 - (15 * (x - 214)) / 96 - 4 * sin(x / 12));
      fill(paper, x, h, 4, 112 - h);
      glyph('-', x, h, tone(5));
      glyph('.', x, h + 3, tone(2));
    }
    for (let x = 232; x < 320; x += 4) if (noise(x, 0) > 0.53) fill(tone(7), x, 101 + 2 * sin(x * 0.3));
    [222, 260, 274, 292, 309].forEach((x, i) => {
      const y = 92 - i * 2;
      fill(paper, x, y, 12, 8);
      fill(tone(3), x, y, 2, 8);
      for (let j = 0; j < 4; j++) fill(tone(j === 3 ? 8 : 4), x + 2 * j, y - j, 13 - 4 * j);
      const lights = tone(7 + 3 * sin(t * 1.3 + i * 5.4));
      fill(lights, x + 3, y + 2, 2, 2);
      fill(tone(5), x + 9, y + 2, 1, 2);
      for (let j = 0; j < 3; j++) glyph('-', x + 3 + sin(t * 2.4 + j) * 3, 111 + 6 * j, lights);
    });
    for (let j = 0; j < 30; j++) {
      const a = floor(j / 8);
      fill(paper, 244 - a, 68 + j, 10 + a * 2);
      fill(tone(j > 10 && j < 18 ? 3 : 8), 244 - a, 68 + j, 6 + a);
      fill(tone(2), 252 + a, 68 + j, 2);
    }
    for (let j = 0; j < 6; j++) fill(tone(5), 248 - j, 50 + j, 1 + 2 * j);
    fill(tone(7), 241, 56, 16);
    fill(tone(4), 243, 57, 12, 9);
    fill(tone(10), 244, 58, 9, 7);
    fill(tone(2), 248, 58, 1, 7);
    fill(tone(7), 240, 66, 18, 2);
    fill(tone(1), 246, 88, 2, 4);
    fill(tone(1), 246, 71, 2, 3);
    const flash = Math.pow(abs(sin(t * 0.86 + 0.45)), 18);
    if (flash > 0.1) glint(248, 61, flash * 13, 11);
  }

  function meteor(age, x, y, travel, angle) {
    if (age < 0 || age > 1.6) return;
    // A diagonal stream of punctuation that breaks into a ring of sparks.
    const part = min(1, age / 0.86);
    const u = x + (1 - part) * travel,
      v = y - (1 - part) * travel * angle;
    for (let k = 0; k < 16; k++) {
      const fade = 1 - k / 16 - max(0, age - 0.78) * 2;
      if (fade > 0) glyph(k < 3 ? '/' : k < 7 ? '-' : '.', u + 3 * k, v - angle * k * 3, tone(fade * 11));
    }
    if (age < 0.86) {
      glint(u + 1, v + 2, 4, 11);
      return;
    }
    const burst = (age - 0.86) / 0.74;
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      const r = (1 - (1 - burst) ** 2) * (14 + (i % 3) * 7);
      glyph(i % 4 === 0 ? '+' : '.', x + r * cos(a), y + r * sin(a) + burst ** 2 * 10, tone(11 * (1 - burst)));
    }
  }

  // An ASCII whale rises in an arc. Each character keeps its own vertical stem.
  const whale = [
    '    ___====___       ',
    '  /#@@@@@@@@@@#_    /',
    ' /@@@@@@@@@@@@@@#  /#',
    '|@@o@@@@@@@@@@@@@#@# ',
    ' ==@@@@@@@@@###/  \\#',
    '  ~~======~~        \\',
  ];
  function breach(age) {
    if (age < 0 || age > 3.8) return;
    const u = min(age / 3, 1);
    const x = 264 - 61 * u;
    const y = 174 - 85 * 4 * u * (1 - u);
    const angle = 0.7 * (1 - 2 * u),
      ca = cos(angle),
      sa = sin(angle);
    const level = 143 + 2 * sin(age * 10);
    for (let j = 0; j < whale.length; j++)
      for (let i = 0; i < whale[j].length; i++) {
        const ch = whale[j][i];
        if (ch === ' ') continue;
        const dx = (i - 10) * 3.5,
          dy = (j - 2) * 5.2 + (i > 16 ? sin(12 * age + i * 0.4) * (i - 16) * 1.5 : 0);
        const X = x + dx * ca - dy * sa,
          Y = y + dx * sa + dy * ca;
        if (Y > level) continue;
        fill(paper, X - 1, Y - 1, 5, 7);
        if (ch === 'o') {
          fill(tone(11), X - 1, Y + 1, 4, 3);
          fill(black, X, Y + 2, 2, 2);
        } else {
          const shade = ch === '@' ? tone(5 + 2 * cos(i * 0.4 + j)) : tone(10);
          const sign = ch === '@' && j > 2 ? (j === 3 ? '#' : '=') : ch;
          glyph(sign, X, Y, shade);
        }
      }
    // The spout breaks into individual drops just as the whale crests.
    if (age > 0.8 && age < 2.4) {
      for (let k = 0; k < 32; k++) {
        const p = (age - 0.8 - k * 0.022) / 0.91;
        if (p < 0 || p >= 1) continue;
        const sx = x - 13 * ca + 8 * sa,
          sy = y - 8 * ca - 13 * sa;
        const r = (k % 2 === 0 ? -1 : 1) * p * (10 + 14 * noise(k, 1));
        glyph(
          p < 0.3 ? '|' : k % 3 === 0 ? '+' : '.',
          sx + r,
          sy - 4 * p * (1 - p) * (18 + 9 * noise(k, 2)),
          tone(11 - p * 7),
        );
      }
    }
    for (const start of [0.15, 2.37]) {
      const q = (age - start) / 1.33;
      if (q < 0 || q > 1) continue;
      const center = start < 1 ? 267 : 200;
      for (let i = 0; i < 22; i++) {
        const spread = (i % 2 ? 1 : -1) * (5 + noise(i, 3) * 37);
        const h = 4 * q * (1 - q) * (9 + noise(i, 9) * 29);
        glyph(i % 4 === 0 ? '*' : i % 3 === 1 ? ':' : '.', center + q * spread, level - h, tone(11 - q * 9));
      }
      for (let i = -4; i <= 4; i++) glyph('~', center + q * i * 11, level + q * 7 + sin(i), tone(10 - q * 9));
    }
  }

  function pier(t) {
    // The lights swing on short pendulums and brighten in a traveling wave.
    for (let x = 0; x < 150; x++) {
      const y = 13 + 0.24 * x + 9 * sin(x / 48) + 1.8 * sin(x * 0.07 + t * 2.3) * sin((PI * x) / 150);
      fill(tone(3), x, y);
      if ((x + 2) % 19 !== 0) continue;
      const swing = sin(t * 2.6 + x * 0.03) * 2;
      for (let n = 0; n < 6; n++) fill(tone(5), x + (swing * n) / 5, y + n);
      const wave = (1 + cos(t * 3 - x * 0.057)) * 0.5;
      fill(tone(6 + wave * 5), x + swing - 1, y + 5, 3, 2);
      if (wave > 0.83) glint(x + swing, y + 6, (wave - 0.83) * 24, 11);
    }
    fill(tone(3), 148, 46, 3, 86);
    fill(tone(1), 151, 46, 3, 86);
    fill(tone(6), 145, 50, 12);
    fill(paper, 0, 132, 168, 8);
    for (let x = 0; x < 168; x += 4) {
      glyph('=', x, 132, tone(x % 12 === 0 ? 6 : 4));
      fill(tone(4), x, 131, 3);
    }
    for (const x of [4, 38, 113, 161]) {
      fill(paper, x, 138, 6, 44);
      for (let y = 138; y < 180; y += 6) glyph(':', x, y, tone(2));
    }
    fill(paper, 8, 110, 13, 21);
    fill(tone(5), 8, 109, 13, 2);
    fill(tone(4), 9, 111, 2, 20);
    // Portable receiver and expanding waves.
    fill(tone(7), 98, 117, 22, 14);
    fill(paper, 99, 118, 20, 12);
    for (let k = 0; k < 3; k++) glyph(':', 100 + k * 3, 121, tone(6));
    fill(tone(8), 110, 120, 7, 2);
    fill(tone(4), 111, 125, 5, 2);
    fill(coral, 113 + 2 * cos(t * 4), 119, 1, 4);
    for (let i = 0; i < 16; i++) fill(tone(7), 113 + i * 0.4, 117 - i);
    for (let k = 0; k < 3; k++) {
      const r = 2 + ((t * 12 + 5 * k) % 15);
      for (let dy = -r; dy <= r; dy += 1.5) fill(tone(12 - r * 0.67), 120 + r - (dy * dy) / (r * 2), 102 + dy);
    }
  }

  // Hold each silhouette for a beat. Reach and tuck in short, hand-timed
  // sequences, leaving the four feet planted on the pier throughout.
  // Columns: tick (12 Hz), left reach, right reach, left and right height.
  const poses = [
    [0, 8, 8, 0, 0],
    [23, 6, 8, 1, 0], [24, 4, 6, 2, 1], [25, 2, 4, 3, 2], [26, 2, 2, 3, 3],
    [34, 4, 2, 2, 3], [35, 6, 3, 1, 2], [36, 8, 5, 0, 1], [37, 8, 8, 0, 0],
    [61, 8, 8, 0, -1], [62, 8, 8, 0, -2], [67, 8, 8, 0, -1], [68, 8, 8, 0, 0],
    [89, 8, 6, 0, 1], [90, 8, 4, 0, 2], [91, 8, 2, 0, 3],
    [105, 8, 4, 0, 2], [106, 8, 6, 0, 1], [107, 8, 8, 0, 0],
    [143, 6, 7, 1, 1], [144, 4, 5, 2, 2], [145, 2, 3, 3, 3],
    [158, 3, 5, 2, 2], [159, 5, 7, 1, 1], [160, 7, 8, 0, 0], [161, 8, 8, 0, 0],
  ];

  function listen(t) {
    const tick = floor(t * 12) % 192;
    const [, left, right, ly, ry] = poses.findLast(([at]) => tick >= at);
    const x = 40;
    const y = 101 + Number((tick >= 25 && tick < 34) || (tick >= 145 && tick < 158));
    fill(coral, x + 8, y, 32, 124 - y);
    fill(coral, x + 8 - left, y + 8 + ly, left, 8);
    fill(coral, x + 40, y + 8 + ry, right, 8);
    for (const u of [8, 16, 28, 36]) fill(coral, x + u, 124, 4, 7);

    // A look towards the receiver, then back to the water. Clicks only cue
    // the fireworks and whale, so repeated clicks cannot restart a gesture.
    const glance = tick >= 56 && tick < 78 ? 1 : 0;
    const blink = tick === 27 || tick === 28 || tick === 85 || tick === 141 || tick === 142 || tick === 185;
    for (const u of [12, 32]) fill(black, x + u + glance, y + (blink ? 6 : 4), 4, blink ? 1 : 4);
    for (let v = 144; v < 180; v += 6)
      for (let u = 0; u < 48; u += 4) {
        const wind = sin(v * 0.84 + t * 3.6 + u * 0.19);
        if (wind > -0.28) glyph(wind > 0.6 ? '=' : '-', x + u + 4 * wind, v, ember);
      }
    // Notes climb gracefully away from the aerial.
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.34 + k / 3) % 1;
      const u = 108 - f * 32 + 5 * sin(10 * f + t),
        v = 104 - f * 43;
      const c = tone(2 + 8 * sin(PI * f));
      fill(c, u, v, 1, 6);
      fill(c, u, v, 3, 2);
      fill(c, u - 3, v + 5, 4, 3);
    }
  }
  function draw(g, t = 0, signal = null) {
    const age = signal ? t - signal.at : Infinity;
    pixels.fill(paper);
    const beam = heavens(t);
    ocean(t, beam);
    shore(t);
    meteor((t + 0.46) % 5.6, 69, 61, 123, 0.45);
    meteor((t + 3) % 7.4, 224, 41, 100, 0.39);
    if (signal) {
      meteor(age, signal.x, min(96, signal.y), 88, 0.54);
      if (age < 1.7) meteor(age - 0.16, signal.x + 39, min(76, signal.y + 12), 79, 0.54);
    }
    breach(age < 3.9 ? age : (t + 9) % 11);
    pier(t);
    listen(t);
    if (!littleEndian) {
      for (let i = 0; i < pixels.length; i++) {
        const word = pixels[i];
        pixels[i] = (word >>> 24) | ((word >>> 8) & 0xff00) | ((word & 0xff00) << 8) | (word << 24);
      }
    }
    g.putImageData(frame, 0, 0);
  }
  window.RadioNight = { draw };
})();
