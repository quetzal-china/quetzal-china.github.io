// The Lost Echo. All layers use the trailer's timeline, rendered live at 960 × 540.
// The enclosing scene owns its clock. Replaying or seeking never starts another animation loop.
(() => {
  'use strict';
  function create(canvas) {
    const createCanvas = (w, h) => {
      const el = document.createElement('canvas');
      el.width = w;
      el.height = h;
      return el;
    };
    const { sin, cos, abs, floor, round, PI, min, max, exp } = Math;
    const W = 960,
      H = 540,
      T = 2 * PI;
    const layer = () => {
      const g = createCanvas(W, H).getContext('2d');
      g.imageSmoothingEnabled = false;
      return g;
    };
    canvas.width = W;
    canvas.height = H;
    let out = canvas.getContext('2d');
    out.imageSmoothingEnabled = false;
    let fish = null,
      scaleMap = null,
      belly = null,
      bellyInk = null;
    const mountains = [];
    const clamp = (x, l = 0, h = 1) => min(h, max(l, x)),
      lerp = (a, b, f) => a + (b - a) * f;
    const sm = (a, b, t) => {
      const f = clamp((t - a) / (b - a));
      return f * f * (3 - 2 * f);
    };
    const rcolor = ['#08071f', '#15215d', '#3169b0', '#56adca', '#6effff', '#f9fff0'];
    const purple = ['#1f073e', '#3d106e', '#6927b9', '#a457ef', '#e69cff', '#fff2ff'];

    const moon = '#fff6ff',
      pink = '#ff66ca',
      violet = '#aa65ff',
      ultra = '#7437ec',
      cyan = '#67eeff',
      aqua = '#10b7f7',
      gold = '#ffe498';
    let seed = 934235;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const arr = (n) =>
      Array.from({ length: n }, (_, i) => ({
        a: rand(),
        b: rand(),
        c: rand(),
        d: rand(),
        e: rand(),
        f: rand(),
        i,
      }));
    const stars = arr(580),
      rays = arr(232),
      clouds = arr(94),
      waves = arr(750),
      dust = arr(540),
      drops = arr(400),
      spots = arr(153);
    function track(t, pts) {
      let n = 0;
      while (n + 2 < pts.length && pts[n + 1][0] < t) n++;
      const [a, x] = pts[n],
        [b, y] = pts[n + 1],
        [c, u] = pts[max(0, n - 1)],
        [d, v] = pts[min(n + 2, pts.length - 1)];
      const f = clamp((t - a) / (b - a));
      return (
        lerp(x, y, f * f * (3 - 2 * f)) +
        (b - a) * f * (1 - f) * (((1 - f) * (y - u)) / (b - c) - (f * (v - x)) / (d - a))
      );
    }
    const bits = {
      '.': [0, 0, 0, 0, 2],
      ':': [0, 2, 0, 2, 0],
      '-': [0, 0, 7, 0, 0],
      '~': [0, 0, 5, 2, 0],
      '+': [0, 2, 7, 2, 0],
      '*': [0, 5, 2, 5, 0],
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
    const letters = Object.keys(bits),
      inkMap = new Map(),
      idx = Object.fromEntries(letters.map((ch, i) => [ch, 4 * i]));
    function stamp(col) {
      const cache = inkMap.get(col);
      if (cache) return cache;
      const sheet = createCanvas(letters.length * 4, 6),
        p = sheet.getContext('2d');
      p.fillStyle = col;
      for (const [n, ch] of letters.entries())
        for (let y = 0; y < 5; y++)
          for (let x = 0; x < 3; x++) if (bits[ch][y] & (4 >> x)) p.fillRect(n * 4 + x, y, 1, 1);
      inkMap.set(col, sheet);
      return sheet;
    }
    function glyph(g, s, x, y, col, k = 1) {
      g.drawImage(stamp(col), idx[s], 0, 3, 5, round(x), round(y), k * 3, k * 5);
    }
    function box(g, x, y, w, h, c) {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), max(1, round(w)), max(1, round(h)));
    }
    function disc(g, x, y, r, c) {
      g.beginPath();
      g.arc(x, y, r, 0, T);
      g.fillStyle = c;
      g.fill();
    }
    function line(g, x, y, X, Y, col, w = 1) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.strokeStyle = col;
      g.lineWidth = w;
      g.stroke();
    }
    function ring(g, x, y, r, col, w = 1, start = 0, end = T) {
      if (r <= 0) return;
      g.beginPath();
      g.arc(x, y, r, start, end);
      g.lineWidth = w;
      g.strokeStyle = col;
      g.stroke();
    }
    function poly(g, pts, col, w = 0) {
      g.beginPath();
      g.moveTo(...pts[0]);
      for (const p of pts.slice(1)) g.lineTo(...p);
      g.closePath();
      if (w) {
        g.lineWidth = w;
        g.strokeStyle = col;
        g.stroke();
      } else {
        g.fillStyle = col;
        g.fill();
      }
    }
    const lights = new Map();
    function aura(g, x, y, r, col, a = 1, h = r) {
      if (a <= 0 || r <= 0 || h <= 0) return;
      if (!lights.has(col)) {
        const lum = createCanvas(320, 320),
          p = lum.getContext('2d'),
          rad = p.createRadialGradient(160, 160, 0, 160, 160, 160);
        for (const [v, b] of [
          [0, 'ff'],
          [0.14, 'a5'],
          [0.37, '58'],
          [0.64, '1a'],
          [1, '00'],
        ])
          rad.addColorStop(v, col + b);
        p.fillStyle = rad;
        p.fillRect(0, 0, 320, 320);
        lights.set(col, lum);
      }
      const alpha = g.globalAlpha;
      g.globalAlpha = alpha * clamp(a);
      g.drawImage(lights.get(col), x - r, y - h, 2 * r, 2 * h);
      g.globalAlpha = alpha;
    }
    function gleam(g, x, y, r, col, scale = 1) {
      if (r < 1) return;
      aura(g, x, y, r * 2, col, 0.74);
      for (const [u, v] of [
        [r * scale, 0],
        [0, r],
      ]) {
        const a = max(1, r * 0.125);
        poly(
          g,
          [
            [x - u, y - v],
            [x + (v ? a : 0), y + (u ? a : 0)],
            [x + u, y + v],
            [x - (v ? a : 0), y - (u ? a : 0)],
          ],
          moon,
        );
      }
      box(g, x - 1, y - 1, 3, 3, moon);
    }
    function frameParams(t) {
      const blast = sm(3.01, 3.92, t),
        crest = sm(1.18, 2.08, t) - sm(2.36, 2.98, t);
      const shudder =
        (sm(1.13, 1.41, t) - sm(1.45, 1.85, t)) * 2 + (sm(2.91, 3.08, t) - sm(3.15, 3.86, t)) * 4;
      const x =
        track(t, [
          [0, 483],
          [1.26, 466],
          [1.98, 525],
          [2.38, 500],
          [2.94, 509],
          [4, 503],
        ]) +
        sin(t * 72) * shudder;
      const y =
        track(t, [
          [0, 203],
          [1.31, 200],
          [2.12, 211],
          [2.8, 180],
          [3.2, 203],
          [4, 246],
        ]) +
        cos(t * 83) * shudder;
      const r = track(t, [
        [0, 63],
        [0.43, 78],
        [1.24, 94],
        [1.42, 111],
        [2.12, 128],
        [2.83, 96],
        [3.16, 86],
        [4, 115],
      ]);
      const hz =
        track(t, [
          [0, 344],
          [1.32, 365],
          [2.2, 406],
          [2.85, 341],
          [3.16, 391],
          [4, 465],
        ]) +
        shudder * cos(t * 53);
      return {
        t,
        x,
        y,
        r,
        hz,
        crest,
        blast,
        drive: sm(0, 1.49, t),
        angle: 0.18 * t + 0.75 * t * t + 2.1 * sm(0.72, 1.45, t),
      };
    }
    function dome(g, P) {
      const { x, y, t, hz, r, blast } = P;
      const sky = g.createLinearGradient(0, 0, 0, hz);
      sky.addColorStop(0, '#040622');
      sky.addColorStop(0.44, '#160d40');
      sky.addColorStop(0.84, '#432280');
      sky.addColorStop(1, '#ba5baf');
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      aura(g, x, y, 540, '#5323af', 0.77);
      aura(g, x, y, r * 2.8, '#9e247a', 0.62);
      for (const s of clouds) {
        const yy = hz - 36 - 210 * s.c + 17 * sin(7 * s.e + t * 0.92);
        const xx = ((s.a * 1220 + 1320 - t * 16 * s.d) % 1220) - 130;
        const gap = abs(xx - x);
        if (gap < 160) continue;
        aura(g, xx, yy, 42 + s.b * 160, s.i % 2 ? '#0964a5' : '#69228f', 0.065 + 0.2 * s.e, 3 + 28 * s.f);
      }
      for (const s of stars) {
        const u = x + (s.a - 0.5) * 1190 * (0.93 + 0.08 * t * s.b + blast * s.b),
          v = y + (s.c - 0.5) * 683 * (0.93 + 0.08 * t * s.b + blast * s.b),
          near = abs(u - x);
        if (u < 0 || v < 0 || u >= W || v > hz) continue;
        const l = 0.5 + 0.5 * sin(t * 2 + s.i * 17);
        if (s.f > 0.961) gleam(g, u, v, 1.4 + l * 3.8, s.e < 0.5 ? cyan : violet);
        else if (s.e > 0.35)
          glyph(
            g,
            s.b > 0.86 ? '+' : s.f > 0.44 ? '.' : ':',
            u,
            v,
            [purple, rcolor][s.i % 2][1 + floor(l * 3)],
          );
        else box(g, u, v, 1, 1, near > 430 ? '#6882c0' : '#ac95dd');
      }
      for (let n = 0; n < 62; n++) {
        const s = rays[n];
        const u = ((s.a * 1360 + t * 53 * s.e) % 1360) - 120,
          v = hz - 25 - s.b ** 3 * 230;
        if (abs(u - x) < 145) continue;
        g.globalAlpha = 0.2 * s.c;
        line(g, u, v, u + 32 * s.d, v, s.i % 2 ? pink : cyan, 1);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    function horizon(g, P) {
      const { t, hz, x } = P;
      // One cached silhouette per depth. The camera offset moves each band independently.
      for (let band = 0; band < 3; band++) {
        const k = 0.25 + 0.12 * band;
        const scroll = round((x - 480) * k);
        if (!mountains[band]) {
          const strip = (mountains[band] = createCanvas(W + 56, 220));
          const b = strip.getContext('2d');
          const col = ['#3a1f73', '#13114d', '#090a31'][band];
          for (let i = -27; i < W + 27; i += 3) {
            const ridge =
              sin(0.012 * i + band * 4) * 23 +
              12 * sin(0.065 * i + band) +
              15 * cos(0.025 * i) +
              6 * sin(0.084 * i + band) +
              2 * cos(0.46 * i);
            const h = max(0, (35 + ridge) * (1 + (1.4 * abs(i - 480)) / 480) - band * 6);
            box(b, i + 27, 212 - h, 3, h + 5, col);
            if (h > 4 && i % 6 === 0)
              glyph(b, i % 12 ? '^' : '/', i + 27, 210 - h, band ? '#6940bd' : '#ab64cb');
            if (h > 10 && band === 2 && sin(i * 139) > 0.72) box(b, i + 27, 219 - h, 2, 2, gold);
          }
        }
        g.drawImage(mountains[band], -27 - scroll, round(hz - 212));
      }
      // Slivers of the broken gate.
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const xx = x + s * (294 + i * 49 + sin(i * 3.21) * 15),
            base = hz - 18 + i * 6;
          const h = 42 + abs(cos(i * 7 + s)) * 83;
          g.save();
          g.translate(xx, base);
          g.rotate(s * (0.06 + 0.1 * sin(i * 0.7)));
          poly(
            g,
            [
              [-12, 0],
              [-11, -h],
              [-9, -h + 9],
              [4, -h - 4],
              [6, -h - 18],
              [11, -h - 10],
              [15, 0],
            ],
            '#060820',
          );
          line(g, -s * 8, -h + 8, -s * 8, -4, s > 0 ? pink : cyan, 1);
          for (let j = 24; j < h - 4; j += 11)
            glyph(g, j % 3 ? '#' : 'x', -2, -j, j % 4 ? '#583a99' : '#bc7bef');
          g.restore();
        }
      }
    }

    function sigil(g, r, a, n, k, thin, col) {
      g.save();
      g.rotate(a);
      ring(g, 0, 0, r, col, thin);
      ring(g, 0, 0, r - 6, col, 1);
      for (let i = 0; i < n; i++) {
        const q = (i / n) * T;
        const l = r + (i % k ? 3 : 13);
        line(g, (r - 3) * cos(q), (r - 3) * sin(q), l * cos(q), l * sin(q), col, i % k ? 0.7 : 2);
        if (i % k === 0) {
          const j = r + 21;
          const dx = j * cos(q),
            dy = j * sin(q);
          poly(
            g,
            [
              [dx, dy - 5],
              [dx + 4, dy],
              [dx, dy + 5],
              [dx - 4, dy],
            ],
            col,
            1.2,
          );
          if (i % (k * 2) === 0) gleam(g, dx, dy, 4, col);
        }
      }
      for (let i = 0; i < 10; i++) ring(g, 0, 0, r + 7, col, 2, (i * T) / 10 + 0.035, (i * T) / 10 + 0.44);
      g.restore();
    }
    function eclipse(g, P) {
      const { t, x, y, r, drive, angle, crest } = P;
      const charge = sm(0.5, 1.42, t),
        fade = 1 - sm(3.02, 3.44, t);
      g.save();
      g.translate(x, y);
      g.globalCompositeOperation = 'lighter';
      aura(g, 0, 0, r * 3.25, ultra, 0.76);
      aura(g, 0, 0, r * 1.84, pink, 0.65);
      // Helium streamers and solar filaments.
      for (const s of rays) {
        const q = T * s.a + t * (s.d - 0.5) * 0.56;
        const f = 0.48 + 0.5 * sin(t * 2.1 + s.f * 31);
        const extent = (23 + f * 35 + 50 * s.c ** 5) * (1 + 0.5 * charge);
        g.globalAlpha = 0.11 + 0.32 * s.b;
        line(
          g,
          (r - 4) * cos(q),
          (r - 4) * sin(q),
          (r + extent) * cos(q),
          (r + extent) * sin(q),
          s.i % 3 ? pink : violet,
          s.f * 2 + 0.3,
        );
      }
      g.globalAlpha = fade;
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        for (let i = 0; i <= 300; i++) {
          const a = (i / 300) * T;
          const f0 =
            r +
            12 +
            j * 1.6 +
            (5 + j) * sin(5 * a + t * 2 + j) * cos(9 * a + j + t * 2.4) +
            2.7 * sin(30 * a - t * 2) +
            sin(52 * a + j) * 2;
          g.lineTo(cos(a) * f0, sin(a) * f0);
        }
        g.strokeStyle = j % 2 ? '#a729ae' : '#8253bb';
        g.lineWidth = 1.4;
        g.stroke();
      }
      g.globalAlpha = clamp((0.62 - 0.3 * crest) * fade);
      sigil(g, r + 42 + 9 * (1 - drive), angle * 0.77, 72, 6, 1.4, '#bc61ff');
      g.globalAlpha = clamp((0.23 + 0.57 * sm(0, 0.54, t) - 0.49 * crest) * fade);
      sigil(g, r + 87 + 10 * cos(t * 3), -0.36 - angle * 0.49, 96, 8, 1.25, '#639cee');
      const outR = r + 111;
      for (let j = 0; j < 3; j++) {
        const pts = [];
        for (let i = 0; i < 3; i++) {
          const q = angle * 0.42 + (T * i) / 3 + (j * T) / 9;
          pts.push([outR * cos(q), outR * sin(q)]);
        }
        poly(g, pts, j === 0 ? '#aa5798' : '#7725a7', 1);
      }
      g.globalAlpha = clamp((0.12 + 0.51 * sm(0.32, 1.19, t) - 0.39 * crest) * fade);
      g.save();
      g.rotate(-0.28 + 0.08 * sin(t));
      g.scale(1, 0.42 + 0.12 * cos(1.92 * t));
      sigil(g, r * 2.8 + 5 * sin(t * 7), -angle * 0.55 + 2, 90, 9, 2, '#dc53d6');
      g.restore();
      // Outer runes keep a constant grid, orbiting the eclipse without interpolating their pixels.
      g.globalAlpha = clamp((0.56 + 0.32 * drive - 0.53 * crest) * fade);
      for (let i = 0; i < 82; i++) {
        const q = (T * i) / 82 - angle * 0.48;
        const radius = r + (0.5 + 0.5 * sin((i * Math.PI) / 2)) * 0.5 + 68;
        glyph(
          g,
          '|x+%@*/=o'[i % 9],
          radius * cos(q),
          radius * sin(q),
          i % 7 === 0 ? gold : rcolor[4],
          i % 7 === 0 ? 2 : 1,
        );
      }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      // Eclipse occultation remains nearly black until the beam punctures the disc.
      disc(g, 0, 0, r + 2, '#040519');
      const inner = g.createRadialGradient(0, 0, 0, 0, 0, r);
      inner.addColorStop(0, '#020413');
      inner.addColorStop(0.74, '#06041d');
      inner.addColorStop(0.93, '#190936');
      inner.addColorStop(1, '#581c6a');
      disc(g, 0, 0, r, inner);
      g.globalCompositeOperation = 'lighter';
      ring(g, 0, 0, r + 4, '#8a235c', 12);
      ring(g, 0, 0, r + 2, '#c64bc3', 5);
      ring(g, 0, 0, r + 1, '#fe91b4', 2);
      for (let i = 0; i < 16; i++) {
        const q = angle * 0.51 + (i * T) / 16;
        ring(
          g,
          0,
          0,
          r + 8 + 0.5 * sin(i * 13),
          i % 2 ? gold : '#7034bf',
          i % 2 ? 1 : 2,
          q,
          q + 0.11 + 0.08 * sin(7 * i + t),
        );
      }
      for (let j = 0; j < 3; j++) {
        const a = (j * T) / 3 + angle * 0.51 - 0.67;
        const xx = r * cos(a),
          yy = r * sin(a);
        gleam(g, xx, yy, j ? 6 : 12 + 5 * sin(t * 6), j ? pink : gold, j ? 1 : 2.8);
        aura(g, xx, yy, j ? 44 : 106, j ? pink : '#fa557f', 0.7);
      }

      const e = sm(0.6, 1.33, t) * (1 - sm(1.36, 1.76, t));
      if (e > 0) {
        g.globalAlpha = e * 0.8;
        sigil(g, r * 0.6 * e + 2, angle * 0.7, 36, 6, 0.9, '#6641ad');
        gleam(g, 0, 0, 3 + e * 10, violet, 2);
        aura(g, 0, 0, 86, violet, 0.35);
      }
      g.restore();
    }

    // Small ocean passes cover many cells. Rasterize their stepped crests in memory, then
    // composite one strip at its native pixel size instead of thousands of Canvas calls.
    const top = 228;
    const seaCanvas = createCanvas(W, H - top),
      foreCanvas = createCanvas(W, H - top);
    const fgCtx = foreCanvas.getContext('2d');
    const seaCtx = seaCanvas.getContext('2d');
    let seaLayer = seaCtx.createImageData(W, H - top);
    let rgb = new Uint32Array(seaLayer.data.buffer);
    const little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
    function rgba(hex) {
      const v = Number.parseInt(hex.slice(1), 16);
      return little ? 0xff000000 | (v >>> 16) | (v & 0xff00) | ((v & 255) << 16) : (v << 8) | 255;
    }
    const marks = Object.fromEntries(
      Object.entries(bits).map(([ch, rows]) => {
        const offsets = [];
        rows.forEach((r, y) => {
          for (let x = 0; x < 3; x++) if (r & (4 >> x)) offsets.push(y * W + x);
        });
        return [ch, offsets];
      }),
    );
    const depths = ['#060726', '#101340', '#101d4d', '#0a2771', '#27338a', '#453480'].map(rgba);
    const caustic = purple.map(rgba),
      rim = rcolor.map(rgba),
      dark = rgba('#050821'),
      edge = rgba('#102567');
    function seaBox(x, y, h, color) {
      const end = min(H, y + h);
      for (let i = (y - top) * W + x; y < end; y++, i += W)
        rgb[i] = rgb[i + 1] = rgb[i + 2] = rgb[i + 3] = color;
    }
    function seaChar(what, x, y, color) {
      const pixel = (y - top) * W + x;
      const dots = marks[what];
      for (let k = 0; k < dots.length; k++) rgb[pixel + dots[k]] = color;
    }
    function ocean(g, P, fore) {
      const { t, x, hz, r } = P;
      const h = fore ? hz + 85 : hz;
      if (h >= H) return;
      if (!fore) {
        const deep = g.createLinearGradient(0, h, 0, H);
        deep.addColorStop(0, '#2c1a57');
        deep.addColorStop(0.37, '#121542');
        deep.addColorStop(1, '#040921');
        g.fillStyle = deep;
        g.fillRect(0, h, W, H - h);
      }
      const impact = sm(1.19, 1.52, t) - sm(1.62, 2.76, t) + sm(2.66, 3.05, t) - sm(3.08, 3.84, t);
      const spot = lerp(227, 691, sm(1.72, 2.88, t));
      const n = fore ? 5 : 14;
      rgb.fill(0);
      const speed = t * (fore ? 3.75 : 3);
      for (let j = 0; j < n; j++) {
        const z = j / n,
          mid = fore ? h + z * 135 : h + z * 163;
        if (mid > H + 66) continue;
        const base = x + sin(j * 18 + t * 4) * 35,
          inv = 1 / (r * (0.72 + 1.48 * z));
        for (let i = 0; i < W; i += 4) {
          const beam = max(0, 1 - abs(i - base) * inv);
          const peak =
            0.83 * sin(i * 0.031 + speed + j * 2 + 1.55 * sin(i * 0.012 + j)) +
            cos(i * 0.093 - speed * 1.45 + j * 0.72) * 0.36 +
            0.18 * sin(i * 0.21 + j * 7 + t * 2);
          const flare = impact ? impact * exp(-(((i - spot) / (102 + 60 * z)) ** 2)) * 21 : 0;
          const v = round(mid - (fore ? 14 : 2 + 7 * z) * peak - flare * (0.75 + peak));
          if (v > H + 4) continue;
          if (fore) {
            seaBox(i, v, 76, dark);
            seaBox(i, v, 2, edge);
          } else {
            const l = clamp(beam * (0.7 + peak * 0.35) + 0.33 * z + 0.21 * peak);
            seaBox(i, v, round(13 + abs(peak)), depths[floor(l * 5)]);
          }
          if (beam > 0.17) seaBox(i, v, 2, caustic[clamp(floor((1 + peak) * 1.6 * beam) + 1, 0, 5)]);
          if (peak > 0.5 && (i + j * 3) % 31 < 22)
            seaChar(peak > 0.95 ? '#' : '+', i, v - 3, fore ? rim[3] : beam > 0.27 ? caustic[5] : rim[4]);
          else if (!fore && peak > -0.25) seaChar('~', i, v + 2, beam > 0.5 ? caustic[4] : rim[2]);
        }
      }
      (fore ? fgCtx : seaCtx).putImageData(seaLayer, 0, 0);
      g.drawImage(fore ? foreCanvas : seaCanvas, 0, top);
      g.globalCompositeOperation = 'lighter';
      if (!fore) aura(g, x, hz + 42, 242, '#952cce', 0.5, 87);
      for (const q of waves) {
        const v = hz + q.b * (H - hz),
          u = ((q.a * 1120 + t * q.d * 28) % 1120) - 80;
        if (fore !== (v > h + 4 && v > hz + 96)) continue;
        const intensity = sin(t * 4 + q.c * 19) + cos(q.f + v * 0.27 + u * 0.071) + 0.4;
        if (intensity < 0.17) continue;
        const near = abs(u - x) < r * 1.9;
        const col = near ? purple : rcolor;
        const light = clamp(floor(intensity * (near ? 2.4 : 1.9) + 0.8), 1, 5);
        glyph(g, intensity > 1.4 ? '=' : '-', u, v, col[light]);
        if (q.d > 0.72) box(g, u + 4, v + 2, 3 + q.f * 14, 1, col[max(0, light - 1)]);
      }
      g.globalCompositeOperation = 'source-over';
    }

    function whale(g, P) {
      const { t } = P;
      if (t < 1.14 || t > 3.23) return;
      const X = track(t, [
        [1, 159],
        [1.38, 268],
        [1.64, 352],
        [1.96, 425],
        [2.32, 518],
        [2.61, 605],
        [2.88, 690],
        [3.35, 816],
      ]);
      const Y = track(t, [
        [1, 995],
        [1.36, 554],
        [1.64, 379],
        [1.98, 219],
        [2.3, 183],
        [2.55, 226],
        [2.9, 457],
        [3.35, 918],
      ]);
      const pitch =
        (track(t, [
          [1, -61],
          [1.44, -48],
          [1.76, -38],
          [2.03, -24],
          [2.23, -10],
          [2.43, 2],
          [2.65, 21],
          [2.91, 47],
          [3.35, 64],
        ]) *
          PI) /
        180;
      const size = 1.04 + 0.11 * sm(1.33, 2.28, t) - 0.18 * sm(2.5, 3.11, t);
      const kick = sin((t - 1.63) * 6.34),
        flap = sin((t - 1.24) * 3.69);
      const bend = (u) => clamp((250 - u) / 250, 0, 1.34) ** 2 * (21 + 34 * kick);
      const point = (u, v) => {
        const px = (u - 231) * size,
          py = (v + bend(u)) * size;
        return [X + px * cos(pitch) - py * sin(pitch), Y + px * sin(pitch) + py * cos(pitch)];
      };
      const p = (fish ??= layer());
      p.clearRect(0, 0, W, H);
      function path(commands, fill, stroke, n = 1) {
        p.beginPath();
        for (let a = 0; a < commands.length; a++) {
          const q = commands[a];
          if (!a) p.moveTo(...point(...q));
          else if (q.length === 6)
            p.bezierCurveTo(...point(q[0], q[1]), ...point(q[2], q[3]), ...point(q[4], q[5]));
          else p.lineTo(...point(...q));
        }
        if (fill) {
          p.fillStyle = fill;
          p.fill();
        }
        if (stroke) {
          p.lineWidth = n;
          p.strokeStyle = stroke;
          p.stroke();
        }
      }
      const black = '#040c2c',
        trim = '#b1dfff';
      // Far flipper, back fin, the two live lobes of the fluke.
      path(
        [
          [364, 8],
          [393, 32, 447, 103 - flap * 24, 450, 138 - flap * 28],
          [409, 129, 353, 104, 324, 39],
        ],
        '#131742',
        '#49b5f4',
        2,
      );
      path(
        [
          [110, -35],
          [129, -45, 115, -56, 105, -72],
          [130, -73, 149, -69, 176, -41],
        ],
        '#171045',
        trim,
        2,
      );
      const tip = -128 + kick * 13;
      path(
        [
          [12, 1],
          [-35, -2, -29, -68, tip, -84],
          [tip + 8, -69, tip + 14, -35, -68, -14],
          [-76, -8, -63, -6, -45, 4],
          [-80, 13, -106, 38, tip - 7, 86],
          [tip + 9, 82, -80, 77, -53, 54],
          [-41, 48, -49, 34, -27, 31],
          [-14, 24, 3, 14, 12, 12],
        ],
        '#0a1642',
        '#8ee5fc',
        3,
      );
      path(
        [
          [-7, 6],
          [-44, 5, -45, -47, tip, -84],
          [-63, -76, -30, -37, -20, -28],
          [4, 2],
        ],
        '#394597',
      );
      path(
        [
          [12, 1],
          [-35, -2, -29, -68, tip, -84],
        ],
        null,
        '#85ddff',
        2.15,
      );
      path(
        [
          [-6, 6],
          [-50, 24, -70, 70, tip - 7, 86],
          [-102, 56, -56, 13, -29, 1],
        ],
        '#205a85',
      );
      path(
        [
          [-72, -14],
          [-58, -7, -24, 0, -14, 4],
          [-57, 16, -88, 59, tip - 5, 85],
        ],
        null,
        '#65fbe6',
        2,
      );
      const hull = [
        [-13, -5],
        [21, -5, 99, -34, 160, -50],
        [188, -58, 196, -58, 228, -67],
        [295, -90, 356, -103, 419, -83],
        [459, -71, 512, -62, 545, -36],
        [570, -16, 549, 15, 531, 29],
        [505, 55, 439, 72, 382, 76],
        [291, 81, 197, 59, 139, 39],
        [75, 17, 36, 13, -13, 14],
        [-8, 6, -12, 2, -13, -5],
      ];
      const grad = p.createLinearGradient(...point(340, -92), ...point(340, 80));
      grad.addColorStop(0, '#7557c4');
      grad.addColorStop(0.18, '#31358c');
      grad.addColorStop(0.65, '#08153c');
      grad.addColorStop(1, '#143562');
      path(hull, grad, black, 9);
      path(hull, null, trim, 3);
      p.save();
      p.clip();
      path(
        [
          [-15, 8],
          [84, 6, 125, 40, 224, 25],
          [277, 18, 370, -1, 446, 6],
          [505, 12, 555, -12, 563, -18],
          [537, 65, 466, 90, 365, 93],
          [235, 90, 95, 31, -15, 15],
        ],
        '#1b77a1',
      );
      path(
        [
          [19, 11],
          [168, 20, 273, 98, 431, 31],
          [472, 9, 522, 13, 558, -5],
          [535, 64, 436, 94, 327, 78],
          [242, 68, 54, 37, 19, 11],
        ],
        '#49bdcb',
      );
      if (!belly) {
        belly = createCanvas(18, 16);
        const stamp = belly.getContext('2d');
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 3; i++) glyph(stamp, (i + j) % 3 === 0 ? '=' : '/', i * 6, j * 8, '#95fbf3');
        bellyInk = p.createPattern(belly, 'repeat');
      }
      p.save();
      p.globalAlpha = 0.51;
      path(
        [
          [-15, 8],
          [84, 6, 125, 40, 224, 25],
          [277, 18, 370, -1, 446, 6],
          [505, 12, 555, -12, 563, -18],
          [537, 65, 466, 90, 365, 93],
          [235, 90, 95, 31, -15, 15],
        ],
        bellyInk,
      );
      p.restore();
      for (let i = 0; i < 10; i++) {
        const u = 175 + 16 * i,
          v = 551 - 8 * i;
        path(
          [
            [u, 39],
            [257 + 11 * i, 93 + i * 3, v - 76, 68 + 2 * i, v, 2 + i * 1.3],
          ],
          null,
          i % 3 === 0 ? '#9ff2eb' : '#143d7e',
          2.1,
        );
      }
      path(
        [
          [306, -36],
          [379, -39, 423, -87, 529, -38],
          [485, -34, 456, -49, 420, -26],
          [365, -9, 329, -9, 306, -36],
        ],
        '#1c2564',
      );
      path(
        [
          [59, -19],
          [167, -47, 282, -107, 420, -79],
          [371, -81, 290, -71, 260, -57],
          [184, -41, 94, -28, 59, -19],
        ],
        '#53449e',
      );
      path(
        [
          [193, 24],
          [257, 20, 340, -17, 419, -4],
          [379, 1, 358, 20, 297, 21],
          [248, 25, 231, 27, 193, 24],
        ],
        '#164d7c',
      );
      path(
        [
          [441, 2],
          [460, 20, 520, 4, 561, -17],
        ],
        null,
        '#060f39',
        6,
      );
      path(
        [
          [451, 9],
          [485, 16, 533, 1, 561, -16],
        ],
        null,
        '#ddffed',
        1.5,
      );
      for (const q of spots) {
        const u = 20 + q.a * 545,
          v = -88 + q.b * 147;
        const [x, y] = point(u, v);
        if (v < 0 && q.c > 0.22) glyph(p, '.:+*'[q.i % 4], x, y, q.c > 0.85 ? '#bceaff' : '#4994c3');
        if (q.c > 0.65 && u > 432) disc(p, x, y, 1.7, q.d > 0.6 ? '#93b9e4' : '#14386d');
      }
      p.restore();
      // Seamless rim over the caudal peduncle.
      const base = point(-4, 4);
      p.save();
      p.translate(...base);
      p.rotate(pitch - 0.12 * kick);
      poly(
        p,
        [
          [-28, -16],
          [20, -12],
          [20, 8],
          [-22, 16],
          [-18, 0],
        ],
        '#122357',
      );
      line(p, -25, 17, 21, 8, '#69d9ef', 2);
      p.restore();
      path(hull.slice(0, -1), null, '#5f9ce9', 2.0);
      path(hull.slice(0, 5), null, '#f5e4ff', 3);
      path(
        [
          [391, 76],
          [479, 66, 532, 43, 550, 8],
        ],
        null,
        '#adfbff',
        2.8,
      );
      // Bioluminescent pectoral flipper, hinged at the leading edge of the ribcage.
      const tipX = 182 + 23 * flap,
        tipY = 148 + 31 * flap;
      const flapShape = [
        [370, 16],
        [349, 18, 306, 46, 292, 71],
        [264, 106, tipX + 22, tipY - 28, tipX, tipY],
        [tipX + 19, tipY + 5, tipX + 47, tipY - 5, tipX + 74, tipY - 18],
        [tipX + 98, tipY - 35, 357, 91, 370, 16],
      ];
      path(flapShape, '#081536', '#8cf5fa', 3);
      path(
        [
          [367, 30],
          [326, 43, 297, 108, tipX + 5, tipY - 1],
          [tipX + 73, tipY - 21, 337, 82, 367, 30],
        ],
        '#18558f',
      );
      path(
        [
          [350, 63],
          [318, 120, tipX + 52, tipY - 17, tipX, tipY],
        ],
        null,
        '#227fbc',
        3,
      );
      for (let i = 0; i < 13; i++) {
        const a = i / 13;
        const [xx, yy] = point(355 - 154 * a, 28 + (tipY - 33) * a);
        glyph(p, i % 3 === 0 ? '*' : '+', xx, yy, cyan);
      }
      // Tint the whale with its own clipped glyph texture. No GPU readback or per-frame image allocation.
      if (!scaleMap) {
        scaleMap = createCanvas(W + 180, H + 40);
        const tex = scaleMap.getContext('2d');
        for (let j = 1; j < H + 40; j += 8)
          for (let i = 0; i < W + 180; i += 6) {
            const n = sin(i * 0.031 + j * 0.073) + cos(j * 0.15 - i * 0.018),
              a = ((i * 573 + j * 791) & 255) / 255;
            if (n + a <= -0.19) continue;
            glyph(
              tex,
              '..:-+%#@'[clamp(floor((n + a + 1) * 2), 0, 7)],
              i,
              j,
              n > 0.8 ? '#7b8fea' : '#4d8de8',
            );
          }
      }
      const u = round(t * 48),
        v = round(t * 5.76);
      p.save();
      p.globalCompositeOperation = 'source-atop';
      p.globalAlpha = 0.41;
      p.drawImage(scaleMap, u, v, W, H, 0, 0, W, H);
      p.restore();
      // The constellation passes along the flank toward an amber eye.
      const chain = [
        [41, -1],
        [82, -17],
        [110, 1],
        [165, -27],
        [189, -10],
        [231, -38],
        [264, -19],
        [300, -54],
        [334, -31],
        [385, -58],
        [405, -28],
      ];
      for (let i = 0; i < chain.length; i++) {
        const [xx, yy] = point(...chain[i]);
        if (i) line(p, ...point(...chain[i - 1]), xx, yy, '#69cbff', 0.8);
        gleam(p, xx, yy, 2 + 2.4 * (0.5 + 0.5 * sin(t * 6 - i * 0.52)), cyan);
      }
      const [eyeX, eyeY] = point(433, -7);
      disc(p, eyeX, eyeY, 7, black);
      disc(p, eyeX, eyeY, 4, gold);
      disc(p, eyeX + 1, eyeY, 2, '#742451');
      gleam(p, eyeX, eyeY, 4, gold, 2.7);
      aura(p, eyeX, eyeY, 17, '#ffae34', 0.5);
      path(
        [
          [423, -16],
          [429, -18, 437, -20, 451, -16],
        ],
        null,
        cyan,
        2,
      );
      g.save();
      g.beginPath();
      g.rect(0, 0, W, P.hz + 24);
      g.clip();
      g.drawImage(p.canvas, 0, 0);
      // Two glissading contrails linger behind the live fluke and the near flipper.
      g.globalCompositeOperation = 'lighter';
      for (const [u, v, col, f] of [
        [tip, -84, cyan, -1],
        [tip - 7, 86, violet, 1],
        [tipX, tipY, cyan, 1],
      ]) {
        const [xx, yy] = point(u, v);
        const h = sm(1.42, 2.09, t) * (1 - sm(2.55, 2.95, t));
        aura(g, xx, yy, 58, col, 0.55 * h);
        for (let k = 0; k < 3; k++) {
          let bx = xx,
            by = yy;
          for (let j = 1; j < 39; j++) {
            const a = j / 39;
            const tx = xx - a * (160 + 48 * k);
            const ty = yy + (40 - k * 12) * f * sin(a * 3.2) + a * 41 * sin(3.51 * t + k * 0.34) + 47 * a * a;
            g.globalAlpha = h * (1 - a) * (0.45 - 0.09 * k);
            line(g, bx, by, tx, ty, col, k === 0 ? 1.9 : 1);
            if ((j + k) % 6 === 0) glyph(g, '+', tx, ty - 5, col);
            bx = tx;
            by = ty;
          }
        }
        g.globalAlpha = 1;
      }
      g.restore();
    }

    function spray(g, P, near) {
      const { t, hz } = P;
      for (const [sx, stime, power] of [
        [224, 1.18, 1],
        [653, 2.47, 0.87],
        [459, 2.82, 1.25],
      ]) {
        const d = t - stime;
        if (d < 0 || d > 1.95) continue;
        const height = sm(0, 0.22, d) * (1 - sm(0.24, 1.18, d));
        for (const q of drops) {
          if (q.b < 0.48 !== near) continue;
          const age = d - q.c * 0.43;
          if (age < 0) continue;
          const sign = q.i % 2 ? 1 : -1;
          const vy = (120 + q.d ** 1.6 * 510) * power;
          const vx = sign * (24 + 180 * q.a ** 2) * power;
          const x = sx + vx * age + sign * q.f * 83,
            y = hz + 9 + age * (-vy + 365 * age);
          if (y > hz + 35 || y < 0 || x > W || x < 0) continue;
          const col = q.e > 0.71 ? moon : q.f > 0.5 ? cyan : aqua;
          const tail = near ? 0.033 : 0.017;
          if (q.a > 0.61) {
            line(g, x, y, x - vx * tail, y + tail * (vy - 730 * age), col, near ? 1.8 : 1);
            box(g, x, y, 1 + q.c * 2, 2, moon);
          } else glyph(g, q.f > 0.6 ? '*' : '+', x, y, col);
          if (q.f > 0.92) gleam(g, x, y, 6.2 * q.b, cyan);
        }
        if (height <= 0.03) continue;
        g.save();
        g.globalAlpha = clamp((height - 0.03) / 0.26);
        for (let k = 0; k < 7; k++)
          for (const side of [-1, 1]) {
            const x = sx + side * (20 + k * 16 + d * 36);
            const base = hz + (near ? 18 : -8);
            const amplitude = (0.6 + 0.39 * sin(k * 57 + side + t * 5)) * height * (near ? 53 : 94) * power;
            const thick = near ? 56 : 38;
            const tipX = x + side * (16 + (37 * k) / 7) * height;
            const tipY = base - amplitude;
            // Each crest consists of a bending column of water, separated globs and a thin vapor lip.
            const tilt = side * (48 + k * 5 + d * 28) * height;
            for (let n = 0; n <= 30; n++) {
              const a = n / 30;
              const m = cos(k * 43 + side * 7 + n * 0.8 + t * 11);
              const dx = lerp(tipX, x, a) + tilt * (1 - a) ** 3 + 2 * m * height;
              const dy = lerp(tipY, base, a ** 1.6) + 3 * m + 6 * sin(k * 45 + side * 3 + t * 7);
              const w = (1 + thick * a * a * 0.67 + (0.4 + 0.6 * m) * 6) * height;
              if (a > 0.27 || m > 0.02) box(g, dx - w, dy, w * 2, 3 + a * 4, near ? '#1565bd' : '#5048ae');
              if (a > 0.1 && m > -0.9)
                box(g, dx - 0.35 * w, dy, 1 + w * 0.9, 3 + a * 2, near ? '#67def8' : '#219aeb');
              if (a < 0.53 && n % 3 > 0)
                glyph(g, n % 2 ? '*' : '#', dx + w * m * 2, dy - 4, near ? moon : '#a9d3ff');
              if (a < 0.44 && n % 2 === 0) box(g, dx - 4 * m, dy + 3, 3, 2, '#eeffff');
              if (a < 0.34 && k % 3 === 0) box(g, dx + k * m * 4, dy - 16 + 8 * m, 2, 3, cyan);
            }
          }
        g.restore();
      }
    }
    function strike(g, P) {
      const { t, x, y, blast } = P;
      if (t < 2.65) return;
      const prep = sm(2.65, 2.97, t),
        penetrate = sm(2.97, 3.12, t),
        sun = sm(3.045, 3.25, t),
        tail = sm(3.14, 3.78, t);
      const rise = x - 140,
        base = H + 219;
      g.save();
      g.globalCompositeOperation = 'lighter';
      aura(g, rise + 46, P.hz, 188, cyan, prep * 0.9);
      for (let i = 0; i < 46; i++) {
        const q = rays[i],
          h = (q.a * 1.3 + t * 0.96) % 1;
        const rad = (1 - h) * (55 + 117 * q.c) * prep;
        const u = rise + 35 + cos(i * 12) * rad,
          v = P.hz - 67 * h + sin(i * 12) * rad * 0.6;
        g.globalAlpha = prep * min(1, (1 - h) * 8);
        line(g, u, v, u + (rise + 24 - u) * 0.2, v + (P.hz - 42 - v) * 0.12, cyan, 1.5);
      }
      g.globalAlpha = 1;
      const apex = y + 102 - (y + 225) * penetrate;
      const head = lerp(P.hz + 100, apex, sm(2.84, 3.035, t));
      const xx = lerp(x, rise, (head - y) / (base - y));
      const settle = sm(3.34, 3.98, t);
      const spread = (4 + 17 * sun + 13 * tail) * sm(2.81, 3.1, t) * (1 - 0.985 * settle);
      if (head < base) {
        for (const [w, c, a] of [
          [5.3, violet, 0.17],
          [3.6, cyan, 0.22],
          [2.1, aqua, 0.6],
          [1.4, '#91fbff', 0.76],
          [0.83, moon, 1],
        ]) {
          g.globalAlpha = a * (1 - settle);
          const width = spread * w;
          poly(
            g,
            [
              [rise - width, base],
              [xx - width * 0.29, head],
              [xx + width * 0.29, head],
              [rise + width, base],
            ],
            c,
          );
        }
        g.globalAlpha = 1 - settle;
        gleam(g, xx, head, 20, cyan, 4.4);
        for (let i = 0; i < 23; i++) {
          const q = rays[i],
            u = (q.a + t * 1.86) % 1;
          const xc = lerp(rise, xx, u) + (q.b - 0.5) * spread * 3.6;
          line(
            g,
            xc,
            lerp(base, head, u),
            xc + 6,
            lerp(base, head, u) - 23 - q.d * 83,
            q.i % 2 ? cyan : '#ffe8fd',
            1,
          );
        }
      }
      if (!sun) {
        g.restore();
        return;
      }
      // This central blaze builds without full-frame white flash cuts.
      const age = t - 3.045;
      aura(g, x, y, 170 + 315 * blast, '#b430bd', sun * (1 - 0.85 * settle));
      aura(g, x, y, 135 + 250 * blast, '#3963ff', sun * (1 - 0.82 * settle));
      aura(g, x, y, 70 + 94 * tail, '#ffe4a6', sun * (1 - settle));
      for (let i = 0; i < 3; i++) {
        const f = age - 0.12 * i;
        if (f <= 0) continue;
        const rr = f * (970 - 265 * f);
        ring(g, x, y, rr, i === 0 ? moon : i === 1 ? pink : cyan, 1.6 + 2.8 * (1 - f));
        ring(g, x, y, rr + 7, violet, 4);
        for (let j = 0; j < 48; j++) {
          const a = (j * T) / 48 + 0.52 * i;
          const end = rr + 4 + 25 * cos(j * 32);
          line(
            g,
            x + rr * cos(a),
            y + rr * sin(a),
            x + end * cos(a),
            y + end * sin(a),
            i === 1 ? pink : cyan,
            1.5,
          );
        }
      }
      for (const q of dust) {
        const a = q.a * T,
          depth = 1.22 - q.b;
        const elapsed = (age + q.f * 0.14) * (1.1 + q.e * 0.6);
        if (elapsed <= 0) continue;
        const scale = (elapsed ** 1.33 * 225) / depth;
        const srcX = x + cos(a) * scale * 1.4,
          srcY = y + sin(a) * scale;
        if (srcX < -70 || srcX > W + 70 || srcY < -80 || srcY > H + 80) continue;
        const k = scale * (0.037 + 0.24 * q.c) + 3;
        const col = [cyan, violet, pink, gold, moon][q.i % 5];
        const width = clamp((scale / 140) * q.d, 1, 4.5);
        const bx = srcX - k * 1.4 * cos(a),
          by = srcY - k * sin(a);
        g.globalAlpha = 0.18 + 0.65 * q.c;
        if (q.d > 0.69)
          poly(
            g,
            [
              [srcX - 2 * width * sin(a), srcY + width * cos(a)],
              [bx, by],
              [srcX + width * sin(a), srcY - width * cos(a)],
            ],
            col,
          );
        else line(g, srcX, srcY, bx, by, col, width * 0.61);
        g.globalAlpha = 0.94;
        if (q.c > 0.91) gleam(g, srcX, srcY, width * 3, col);
        else if (width > 1.2) glyph(g, '+@*#'[q.i % 4], srcX, srcY, col, ceilScale(width));
        else box(g, srcX, srcY, 2, 2, col);
      }
      g.globalAlpha = 1;
      for (let n = 0; n < 153; n++) {
        const q = dust[n];
        const u = (q.e + age * (0.57 + 0.72 * q.d)) % 1;
        const a = q.a * T;
        const s = 52 + u * u * 647;
        const xx = x + s * cos(a) * 1.46,
          yy = y + s * sin(a);
        if (xx < 0 || yy < 0 || xx > W || yy > H) continue;
        const hue = [violet, pink, gold, cyan][q.i % 4];
        g.globalAlpha = 0.86 * sun * sm(0.05, 0.23, u) * (1 - sm(0.84, 1, u));
        if (q.b > 0.58) {
          const radius = (1 + 7 * q.c) * u;
          gleam(g, xx, yy, radius, hue, 1.9);
        } else {
          glyph(g, '*#@+'[q.i % 4], xx, yy, hue, floor(1 + u * 3));
          line(g, xx, yy, xx - 90 * u * cos(a), yy - 63 * u * sin(a), hue, 1.4 * u);
        }
      }
      g.globalAlpha = 1;
      gleam(g, x, y, (41 * sun + tail * 44) * (1 - 0.88 * settle), '#fffec9', 3.45);
      aura(g, x, y, W * 0.82, cyan, 0.46 * sun * (1 - settle), 6 + tail * 9);
      aura(g, x, y, 498 + 240 * tail, '#492196', 0.19 * sm(3.42, 4, t));
      g.restore();
    }
    const ceilScale = (w) => (w > 2 ? 2 : 1);
    function rush(g, P) {
      const { t, x, y } = P;
      const amount = 0.09 + 0.8 * sm(0.45, 1.41, t) - 0.72 * sm(1.39, 1.93, t) + sm(2.62, 3.26, t);
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let n = 0; n < 177; n++) {
        const q = dust[n];
        const a = q.a * T;
        const life = (t * (0.39 + q.c * 0.82) + q.e * 11) % 1;
        const distance = 1.13 - life * 0.93;
        const nx = 630 * cos(a),
          ny = 380 * sin(a);
        const flight = life * 0.23 * q.c * amount;
        const alpha = clamp((distance - 0.32) * 2);
        if (alpha < 0.1) continue;
        const sx = x + nx * distance,
          sy = y + ny * distance;
        g.globalAlpha = min(0.9, q.f * amount * alpha);
        const c = [violet, cyan, pink, moon][q.i % 4];
        line(g, sx, sy, sx + nx * flight, sy + ny * flight, c, 1 + q.d);
        if (q.d > 0.9) glyph(g, q.a > 0.5 ? '+' : '*', sx, sy, c, 1);
      }
      g.restore();
    }

    function draw(seconds) {
      if (!out) return;
      const t = Number.isFinite(seconds) ? clamp(seconds, 0, 3.999) : 0,
        p = frameParams(t),
        g = out;
      g.save();
      g.resetTransform();
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.imageSmoothingEnabled = false;
      dome(g, p);
      eclipse(g, p);
      horizon(g, p);
      ocean(g, p, false);
      spray(g, p, false);
      whale(g, p);
      spray(g, p, true);
      ocean(g, p, true);
      rush(g, p);
      strike(g, p);
      g.restore();
    }
    function destroy() {
      if (!out) return;
      for (const image of [
        ...inkMap.values(),
        ...lights.values(),
        fish?.canvas,
        scaleMap,
        seaCanvas,
        foreCanvas,
        ...mountains,
        belly,
      ]) {
        if (image) image.width = 0;
      }
      inkMap.clear();
      lights.clear();
      mountains.length = 0;
      fish = scaleMap = out = seaLayer = rgb = belly = bellyInk = null;
    }
    return { draw, destroy };
  }
  window.IslandLeviathan = { create };
})();
