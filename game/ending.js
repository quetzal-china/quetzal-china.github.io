// Bellport, after the storm. The camera travels from the smallest signal
// to the lit headland. Thirteen boats stay in the bay after the sunrise.
(() => {
  'use strict';
  const lanternX = 391;
  const round = Math.round;
  const ink = '#090f34',
    light = '#fff5af';
  function sheet() {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 200;
    return canvas;
  }
  function pixel(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function smallOval(g, c, x, y, r, s = r) {
    for (let j = -s; j <= s; j++) {
      const half = round(r * Math.sqrt(1 - (j * j) / (s * s)));
      pixel(g, c, x - half, y + j, 2 * half + 1);
    }
  }
  function glow(g, x, y, r, color) {
    const lamp = g.createRadialGradient(x, y, 0, x, y, r);
    lamp.addColorStop(0, color);
    lamp.addColorStop(0.38, color.slice(0, 7) + '46');
    lamp.addColorStop(1, color.slice(0, 7) + '00');
    pixel(g, lamp, x - r, y - r, 2 * r, 2 * r);
  }

  // This is the same two-tier headland used in the original epilogue.
  function paintBay() {
    const headland = sheet();
    const g = headland.getContext('2d', { willReadFrequently: true });
    let seed = 2685804593;
    const pick = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const choose = (list) => list[pick(list.length)];
    const dot = (...args) => pixel(g, ...args);

    function leaves(x, y, r) {
      smallOval(g, '#061c37', x, y, r, Math.max(2, r - 1));
      smallOval(g, '#0e4c42', x - 1, y - 1, r - 1, Math.max(1, r - 2));
      smallOval(g, '#128457', x - 2, y - 2, r - 2, Math.max(1, r - 3));
      dot('#4dc858', x - r + 1, y - 3, 3);
      dot('#8fec67', x - 2, y - r, 2);
      for (let i = 0; i < r * 2; i++) {
        const ox = pick(2 * r) - r,
          oy = pick(2 * r) - r;
        if (ox * ox + oy * oy > r * r) continue;
        const upper = oy < 0;
        dot(
          choose(upper ? ['#1fa458', '#3eb752', '#0b654f'] : ['#105c48', '#0c473e', '#091d36']),
          x + ox,
          y + oy,
          1 + pick(2),
        );
      }
    }
    function evergreen(x, y, h) {
      dot('#081334', x - 1, y - h, 3, h);
      for (let j = 0; j < h - 3; j++) {
        const w = round(j * 0.28 * (0.58 + (j % 6) * 0.1));
        dot('#071736', x - w, y - h + j, w * 2 + 1);
        dot(j % 6 < 3 ? '#10586a' : '#0d354f', x - w, y - h + j, w);
        dot(j % 6 === 0 ? '#2fc6a9' : '#227f8e', x - w, y - h + j);
      }
    }
    function windowLight(x, y, w = 4, h = 5) {
      dot(ink, x - 1, y - 1, w + 2, h + 2);
      dot('#f99830', x, y, w, h);
      dot('#fffba4', x, y, w - 1, h - 2);
      if (w >= 4) dot('#96462c', x + 2, y, 1, h);
      if (h >= 5) dot('#b74d1b', x, y + 2, w);
      glow(g, x + 1, y + 1, 9, '#ffd759a4');
    }
    function cottage(x, y, w) {
      const h = round(w * 0.52);
      smallOval(g, '#08162ed9', x + Math.floor(w * 0.54), y + 1, Math.floor(w * 0.56), 2);
      dot(ink, x - 1, y - h - 1, w + 2, h + 2);
      dot('#7188be', x, y - h, w, h);
      dot('#b7d7ee', x, y - h, 3, h);
      dot('#374a8b', x + w - 6, y - h, 6, h);
      dot('#344178', x, y - h, w, 2);
      dot('#23315a', x + w - 6, y - h - 10, 4, 8);
      dot('#97adcf', x + w - 6, y - h - 10, 2, 7);
      dot(ink, x + w - 7, y - h - 11, 6, 2);
      for (let j = 0; j < 9; j++) {
        const inset = 6 - j;
        dot(ink, x + inset - 1, y - h - 9 + j, w - 2 * inset + 2, 2);
        dot(j % 2 ? '#982343' : '#ea4c4e', x + inset, y - h - 9 + j, w - 2 * inset);
        dot('#ff9758', x + inset, y - h - 9 + j, 3);
        for (let i = 5; i < w - 2 * inset; i += 4) dot('#6d1f4a', x + inset + i, y - h - 9 + j);
      }
      windowLight(x + 3, y - h + 4);
      windowLight(x + w - 9, y - h + 4);
      if (w >= 26) {
        dot(ink, x + 11, y - 7, 5, 8);
        dot('#ffba3e', x + 12, y - 6, 3, 5);
      }
    }
    function lighthouse() {
      const x = lanternX;
      for (let j = 0; j < 55; j++) {
        const w = 9 + Math.floor(j / 13),
          red = j >= 16 && j < 29;
        dot(ink, x - w - 1, 48 + j, w * 2 + 3);
        dot(red ? '#aa2542' : '#778ec1', x - w, 48 + j, w * 2 + 1);
        dot(red ? '#ea4b46' : '#b5d6f4', x - w, 48 + j, 6);
        dot(red ? '#ff774e' : '#e3f8ff', x - w, 48 + j, 2);
        dot(red ? '#691945' : '#3e5795', x + w - 4, 48 + j, 5);
        if (pick(4) === 0) dot('#16255a6b', x - 6 + pick(12), 48 + j, 2);
      }
      for (const y of [54, 70, 85]) windowLight(x + 3, y, 3, 6);
      dot(ink, x - 8, 91, 6, 12);
      dot('#c76833', x - 7, 93, 4, 10);
      dot(light, x - 5, 97);
      dot(ink, x - 14, 45, 29, 5);
      dot('#6574a5', x - 13, 46, 27, 3);
      dot('#b9d6e6', x - 12, 47, 14);
      dot(ink, x - 10, 31, 21, 15);
      dot('#ff9b2e', x - 9, 32, 19, 12);
      dot('#fffb9d', x - 8, 33, 17, 9);
      dot('#ffffed', x - 5, 34, 11, 7);
      for (let i = -6; i <= 6; i += 4) dot('#742d20', x + i, 31, 1, 14);
      for (let i = -13; i <= 13; i += 4) dot(ink, x + i, 41, 1, 5);
      dot(ink, x - 13, 41, 27);
      dot(ink, x, 13, 1, 12);
      dot('#ffc066', x - 1, 17, 3, 3);
      for (let j = 0; j < 10; j++) {
        const w = 1 + round(j * 1.1);
        dot(ink, x - w - 1, 21 + j, 2 * w + 3, 2);
        dot('#a72440', x - w, 21 + j, 2 * w + 1);
        dot('#ee4838', x - w, 21 + j, w);
        dot('#ffb365', x - w, 21 + j, 2);
      }
      dot(ink, x - 12, 30, 25, 2);
      dot('#ff8539', x - 11, 31, 22);
    }

    // Striated cliff facets and foam at the base of each ledge.
    function bluff(sx, sy, ex, ey, bottom) {
      for (let x = sx; x < ex; x++) {
        const u = (x - sx) / (ex - sx);
        const top = round(sy + (ey - sy) * u + Math.sin(x * 0.16) + pick(3));
        const shore = round(bottom + 3 * Math.sin(x * 0.19) + pick(2));
        for (let y = top; y < shore; y++) {
          const cut =
            (x + round(y * 0.34 + Math.sin(x * 0.18 + y * 0.24) * 1.6) + pick(2) + Math.floor(y / 7)) % 11;
          const tone = cut < 2 ? '#547da1' : cut < 4 ? '#2d4d83' : cut < 8 ? '#1b326b' : '#101d4e';
          dot(tone, x, y);
        }
        dot('#168050', x, top - 2, 1, 5 + pick(5));
        dot('#054340', x, top + 2, 1, 4 + pick(5));
        dot('#70d867', x, top - 3, 1, 2);
        dot('#9aeafd', x, shore, 1 + pick(3));
        if (pick(3) === 0) dot('#28a0cd', x - 1, shore + 1, 3);
      }
    }

    for (let i = 0; i < 12; i++) evergreen(283 + i * 17, 130 - pick(8), 21 + pick(22));
    bluff(279, 131, 423, 89, 136);
    bluff(399, 90, 480, 115, 144);
    for (let i = 0; i < 28; i++) {
      const x = 281 + i * 7;
      leaves(x, round(95 + Math.abs(x - 400) * 0.29) + pick(6), 4 + pick(5));
    }
    evergreen(360, 109, 34);
    evergreen(349, 106, 26);
    evergreen(423, 102, 36);
    evergreen(438, 110, 30);
    lighthouse();
    for (let i = 0; i < 11; i++) leaves(380 + i * 6, 106 + pick(3), 4 + pick(3));
    cottage(410, 106, 24);
    bluff(292, 145, 395, 112, 153);
    bluff(387, 112, 480, 139, 160);
    cottage(309, 138, 17);
    cottage(329, 131, 20);
    cottage(354, 123, 24);
    cottage(427, 120, 26);
    for (let i = 0; i < 17; i++) {
      const x = 303 + i * 10;
      leaves(x, 144 - round((x - 300) * 0.19), 3 + pick(5));
    }
    bluff(344, 161, 480, 128, 175);
    for (let n = 0; n < 25; n++) {
      const x = 350 + n * 6;
      leaves(x, 158 - round((x - 350) * 0.22), 4 + pick(6));
    }
    cottage(395, 152, 28);
    cottage(440, 146, 30);
    // Pale stone steps winding down to the quayside.
    for (let j = 0; j < 22; j++) {
      const x = round(385 + 10 * Math.sin(j * 0.28) - 0.56 * j),
        y = 107 + j * 3;
      dot('#162960', x, y, 10, 4);
      dot('#869fd0', x, y, 10, 2);
      dot('#ffe5b1', x + 1, y, 7);
      if (j % 2 === 0) {
        dot('#5d85ae', x + 2, y, 1, 2);
        dot('#223445', x + 8, y + 1, 1);
      }
      if (j % 3 === 1) dot('#d9a765', x + 10, y - 3, 2, 6);
    }
    for (let i = 0; i < 7; i++) {
      const x = 317 + i * 13;
      dot(ink, x, 166, 3, 13);
      dot('#ab6238', x, 166, 1, 10);
      dot('#983754', x, 180, 4);
      dot('#fbcc79', x, 165, 3);
    }
    dot(ink, 316, 168, 82, 5);
    dot('#d18a46', 316, 168, 82, 2);
    dot('#ffda84', 317, 168, 77);
    for (const x of [319, 350, 394]) {
      dot(ink, x, 156, 2, 12);
      windowLight(x - 1, 154, 3, 4);
      glow(g, x, 156, 12, '#ffc744ce');
    }
    for (let j = 0; j < 11; j++) {
      const r = 6 + pick(10);
      leaves(408 + j * 8, 195 + pick(14) - j * 2, r);
      leaves(406 + j * 8, 209 - j * 2, 12);
    }
    // Bellflowers along the cliff edge.
    for (let j = 0; j < 68; j++) {
      const x = 412 + pick(72),
        y = round(199 - (x - 412) * 0.27 + pick(14) - 5);
      dot('#0c4344', x, y, 1, 6);
      dot('#8db433', x - 2, y + 2, 2);
      dot('#28c07d', x + 1, y + 1, 1, 3);
      const petal = choose(['#ffd346', '#ff9d45', '#e373b2', '#9da6f0']);
      dot(petal, x - 1, y, 3);
      dot(petal, x, y - 1, 1, 3);
      dot('#fffad9', x, y - 1);
    }

    return { headland };
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos, abs, min, max, sqrt, floor, round: R, exp, pow } = Math;
  const W = 960,
    H = 540,
    TAU = PI * 2;
  function pad(w = W, h = H) {
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = h;
    const g = layer.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }
  const sat = (x, l = 0, h = 1) => max(l, min(h, x)),
    lerp = (a, b, u) => a + (b - a) * u;
  function ease(l, h, t) {
    const u = sat((t - l) / (h - l));
    return u * u * (3 - 2 * u);
  }
  function rnd(seed) {
    return (n) => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * n;
  }
  const mix = (a, b, t) => {
    a = parseInt(a.slice(1), 16);
    b = parseInt(b.slice(1), 16);
    return (
      '#' +
      [16, 8, 0]
        .reduce((n, s) => n + (R(lerp((a >> s) & 255, (b >> s) & 255, sat(t))) << s), 0)
        .toString(16)
        .padStart(6, '0')
    );
  };
  function alpha(g, x) {
    g.globalAlpha = sat(x);
  }
  function box(g, color, x, y, w = 1, h = 1) {
    g.fillStyle = color;
    g.fillRect(R(x), R(y), R(w), R(h));
  }
  function oval(g, c, x, y, a, b = a) {
    b = max(1, R(b));
    for (let j = -b; j <= b; j++) {
      const r = R(a * sqrt(1 - (j / (b + 0.3)) ** 2));
      box(g, c, x - r, y + j, 2 * r + 1);
    }
  }
  function line(g, c, x, y, u, v, n = 1) {
    const len = Math.ceil(max(1, abs(u - x), abs(v - y)));
    for (let i = 0; i <= len; i++) box(g, c, lerp(x, u, i / len), lerp(y, v, i / len), n, n);
  }
  function wash(g, t, b, colors) {
    const grad = g.createLinearGradient(0, t, 0, b);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    box(g, grad, 0, t, W, b - t);
  }
  function halo(g, x, y, r, color, opacity = 1) {
    if (r < 1 || opacity <= 0) return;
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    const base = g.globalAlpha;
    alpha(g, opacity * base);
    q.addColorStop(0, color + 'ff');
    q.addColorStop(0.23, color + '9a');
    q.addColorStop(0.55, color + '37');
    q.addColorStop(1, color + '00');
    box(g, q, x - r, y - r, r * 2, r * 2);
    g.globalAlpha = base;
  }
  function diamond(g, x, y, r, c = '\x23fff7d5') {
    r = R(r);
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      const q = R(r * 0.5 * (1 - abs(i / r)) ** 2.75);
      box(g, c, x - q, y + i, q * 2 + 1);
    }
    if (r > 4) box(g, '#fffcef', x - r, y, r * 2 + 1);
  }
  const pen = '#070f31';

  function sourceCliff() {
    const layer = paintBay().headland;
    // A fold in the quayside, visible between the last bluff and the pier.
    const base = layer.getContext('2d');
    base.globalCompositeOperation = 'destination-over';
    for (let x = 305; x < 352; x++) {
      const y = 149 + Math.sin(x * 0.24) * 3;
      box(base, x % 8 === 0 ? '#244465' : '#112346', x, y, 1, min(168 - y, 9 + (x - 305) * 0.4));
    }
    base.globalCompositeOperation = 'source-over';
    return layer;
  }
  function relight(town, mode) {
    const p = pad(480, 200);
    const image = town.getContext('2d').getImageData(0, 0, 480, 200),
      data = image.data;
    for (let y = 0; y < 200; y++)
      for (let x = 265; x < 480; x++) {
        const pos = (y * 480 + x) * 4;
        if (!data[pos + 3]) continue;
        const r = data[pos],
          G = data[pos + 1],
          b = data[pos + 2];
        const l = (r * 2 + G * 3 + b) / 6;
        const lantern = x >= 381 && x <= 401 && y >= 32 && y <= 44;
        if (mode === 'dark') {
          data[pos] = lantern ? 11 : r * 0.35 + 3;
          data[pos + 1] = lantern ? 24 : G * 0.43 + 9;
          data[pos + 2] = lantern ? (x % 4 === 1 ? 82 : 52) : b * 0.64 + 26;
        } else {
          const edge = data[pos - 1] < 45 ? 1 : 0;
          const sun = sat((l - 30) / 170) + edge * 0.47;
          data[pos] = r * 1.1 + sun * 75 + 10;
          data[pos + 1] = G * 0.97 + sun * 18 + 1;
          data[pos + 2] = b * 0.77 + 20;
        }
      }
    p.putImageData(image, 0, 0);
    return p.canvas;
  }
  function camera(t) {
    const drift = ease(-0.52, 2.9, t),
      lift = ease(1.97, 4.42, t),
      open = ease(3.5, 8.35, t);
    const focus = 175 + 33 * drift + 242 * lift + 30 * open;
    const k = 1.78 - 0.18 * drift - 0.44 * lift - 0.16 * open;
    const h = R(128 + 103 * ease(-0.17, 1.9, t) + 26 * ease(2, 4.2, t) + 26 * open);
    const horizon = h + R(1.6 * sin(2.4 * t) * (1 - open));
    const x = (u) => W * 0.5 + (u - focus) * k;
    const towerX = x(782),
      towerY = horizon - 164 * k;
    const moonX = 275 - 35 * drift - 93 * lift - 26 * open,
      moonY = horizon - 150 - 48 * open;
    const sunX = 580 + 22 * (1 - open),
      sunY = horizon + 58 - 93 * ease(4.07, 7.95, t);
    const dawn = ease(4.02, 6.7, t);
    const pulse = t < 4 ? 0 : 0.48 + 0.52 * ease(4, 4.13, t);
    const light = ease(0.08, 1.45, t);
    return { t, k, h: horizon, x, towerX, towerY, moonX, moonY, sunX, sunY, light, dawn, pulse, open, focus };
  }

  // Cumulonimbus silhouettes with scalloped, stepped front faces. Pre-render
  // two illuminated versions. The moving camera parallax is applied separately.
  function cloudLayer(w, h, clusters, palette, seed) {
    const ctx = pad(w, h),
      rand = rnd(seed);
    const plane = ctx.createImageData(w, h);
    const pixels = new Uint32Array(plane.data.buffer);
    const colors = palette.map((color) => {
      const rgb = parseInt(color.slice(1), 16);
      const sample = new Uint8ClampedArray([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255]);
      return new Uint32Array(sample.buffer)[0];
    });
    // Fill the outlines by row in a scratch array. This skips a large number
    // of tiny canvas operations on the first visit to the lighthouse.
    function run(x, y, n, i) {
      x = R(x);
      y = R(y);
      if (y < 0 || y >= h || x >= w || x + n <= 0) return;
      pixels.fill(colors[i], y * w + max(x, 0), y * w + min(x + R(n), w));
    }
    function disc(x, y, r, index) {
      const h = max(1, R(r * 0.76));
      for (let j = -h; j <= h; j++) {
        const half = R(r * sqrt(1 - (j / (h + 0.3)) ** 2));
        run(x - half, y + j, half * 2 + 1, index);
      }
    }
    function dab(x, y, r) {
      x = R(x);
      y = R(y);
      r = R(r);
      if (r < 2) return;
      disc(x, y, r, 0);
      disc(x + 1, y + 1, r - 0.5, 1);
      disc(x + 2, y + r * 0.06 + 1, r - 0.5, 2);
      disc(x + 4, y + r * 0.18 + 2, r - 0.5, 3);
      disc(x + 6, y + r * 0.29 + 3, r - 1, 4);
      for (let j = 0; j < 8; j++) {
        const X = x + rand(2 * r) - r;
        const Y = y - r * 0.75 * sqrt(1 - ((X - x) / r) ** 2);
        run(X, Y - 1, 1 + rand(3), 0);
      }
    }
    for (const [x, y, r] of clusters) {
      dab(x, y, r);
      for (let i = 0; i < 11; i++) {
        const a = PI + rand(PI * 0.65);
        dab(x + cos(a) * r * 0.9, y + sin(a) * r * 0.68, r * (0.1 + rand(0.18)));
      }
      for (let i = 0; i < 6; i++)
        dab(x + rand(r * 1.6) - r * 0.75, y + rand(r * 0.72), r * (0.21 + rand(0.25)));
    }
    ctx.putImageData(plane, 0, 0);
    return ctx.canvas;
  }

  function clouds() {
    const rand = rnd(47),
      back = [],
      near = [];
    for (let x = -20; x < 1560; x += 26) {
      const hill = 42 * exp(-((x - 1130) ** 2) / 42553) + 55 * exp(-((x - 154) ** 2) / 48822);
      back.push([x, 197 - hill - rand(14), 24 + rand(23)]);
    }
    for (let x = -50; x < 1600; x += 32) {
      const hill = 94 * exp(-((x - 1120) ** 2) / 19803) + 28 * exp(-((x - 260) ** 2) / 12080);
      near.push([x, 220 - hill - rand(27), 27 + rand(37)]);
    }
    for (let x = -50; x < 1600; x += 19) near.push([x, 226 - rand(19), 24 + rand(16)]);
    return [
      [
        cloudLayer(1540, 240, back, ['#94daf1', '#52a3d3', '#3171bc', '#185199', '#173579'], 4321),
        cloudLayer(1540, 240, back, ['#fff6c9', '#ffdb97', '#ffae78', '#f1767b', '#b3507f'], 4321),
      ],
      [
        cloudLayer(1540, 240, near, ['#4ac0e6', '#2077ad', '#174886', '#132f67', '#091e53'], 3761),
        cloudLayer(1540, 240, near, ['#ffdd9b', '#ff8d53', '#db635f', '#954477', '#4a3b79'], 3761),
      ],
    ];
  }

  function landscape() {
    const random = rnd(1087);
    const town = sourceCliff();
    const darkCliff = relight(town, 'dark'),
      sunCliff = relight(town, 'sun');
    const skies = clouds();
    const stars = Array.from({ length: 620 }, (_, i) => [
      random(1150),
      random(260),
      random(TAU),
      random(2),
      i,
    ]);
    const nebula = pad(1220, 320);
    for (let i = 0; i < 3700; i++) {
      const x = random(1150),
        y = 305 - x * 0.47 + random(95) - random(101);
      box(nebula, ['#9fd8fc4c', '#7656e84a', '#21bbe337', '#286fed70'][i % 4], x, y, 1);
    }
    const ridges = pad(1340, 118);
    for (let n = 0; n < 3; n++) {
      for (let x = 0; x < 1340; x++) {
        const y = R(
          89 +
            7 * n +
            4 * sin(0.025 * x) +
            3 * cos(0.097 * x) +
            7 * sin(0.015 * x + n * 0.7) +
            random(2) -
            13 * cos(0.011 * x + n * 0.6) ** 5,
        );
        box(ridges, ['#2677a6', '#164682', '#10265c'][n], x, y, 1, 119 - y);
        if (n === 2 && random(10) < 1) box(ridges, '#ffc68a', x, y + 2 + random(6), 1 + random(3));
      }
    }
    for (let i = 0; i < 74; i++) {
      const x = 25 + i * 4.4,
        y = 111 + sin(i * 0.68) * 2 - random(8);
      box(ridges, pen, x, y, 6, 118 - y);
      box(ridges, '#23417c', x + 1, y + 1, 4, 115 - y);
      box(ridges, i % 6 === 0 ? '#ff9253' : '#ffc88b', x + 1, y + 3, 2, 1);
    }
    const waves = Array.from({ length: 4300 }, (_, i) => [
      random(1100),
      random(1),
      random(6.28),
      random(1),
      i % 5,
    ]);

    const hedge = foliage(waves);
    return { town, darkCliff, sunCliff, skies, stars, nebula, ridges, waves, hedge };
  }
  function foliage(waves) {
    const g = pad(260, 200);
    for (let j = 0; j < 128; j++) {
      const [u, v, , r] = waves[j];
      const xx = R(17 + u * 0.19),
        yy = R(210 - (93 * xx) / 200 + v * 53 - 17) - 100;
      const q = R(7 + 8 * r);
      oval(g, '#071735', xx, yy, q + 3, q + 3);
      oval(g, '#104343', xx, yy - 3, q, q);
      oval(g, '#20835f', xx - 2, yy - 7, q * 0.78, q * 0.76);
    }
    return g.canvas;
  }

  function renderer(g, { town, darkCliff, sunCliff, skies, stars, nebula, ridges, waves, hedge }) {
    function sky(p) {
      const { t, k, h, moonX: X, moonY: Y, light, dawn, sunX: sx, sunY: sy } = p;
      const early = ['#02051a', '#03102e', '#041a3a', '#06244b', '#093863'];
      const bright = ['#050b2e', '#0d1b5c', '#0d3486', '#1276bc', '#5dd1dc'];
      const morning = ['#211e61', '#533783', '#c25a8c', '#ff9168', '#ffd58c'];
      wash(
        g,
        0,
        h,
        early.map((c, i) => mix(mix(c, bright[i], light), morning[i], dawn)),
      );
      g.save();
      g.beginPath();
      g.rect(0, 0, W, h);
      g.clip();
      alpha(g, (1 - dawn * 0.82) * (0.27 + 0.73 * light));
      g.drawImage(nebula.canvas, R(-p.focus * 0.12), h - 304);
      for (const [x, y, a, r, i] of stars) {
        const px = x - p.focus * 0.17,
          py = y + h - 296;
        if (py < 0 || py >= h) continue;
        const intensity = 0.5 + 0.5 * sin(t * (1.1 + r) + a);
        alpha(g, (0.3 + intensity * 0.7) * (0.18 + 0.74 * light) * (1 - 0.76 * dawn));
        box(g, i % 4 === 0 ? '#5cdafa' : i % 3 === 0 ? '#a3b8ff' : '#fffad2', px, py);
        if (i % 21 === 0 && intensity > 0.4) diamond(g, px, py, 1 + intensity * 1.8, '#9cdeff');
      }
      alpha(g, (1 - 0.76 * dawn) * light);
      halo(g, X, Y, 102, '#57c8ff', 0.42);
      halo(g, X, Y, 54, '#c1fcff', 0.32);
      const m = 29 - p.open * 6;
      for (let j = -R(m); j <= m; j++) {
        for (let i = -R(m); i <= m; i++) {
          if (i * i + j * j > m * m) continue;
          if ((i + 8) ** 2 + (j + 6) ** 2 < m * m * 0.91) continue;
          box(g, i * i + j * j > (m - 2) ** 2 ? '#ffe595' : '#fffae2', X + i, Y + j);
        }
      }
      alpha(g, 1);
      const drift = t <= 8 ? t : 8 + 12 * sin((t - 8) / 12);
      for (let n = 0; n < 2; n++) {
        const x = R(-25 - p.focus * (n ? 0.58 : 0.37) - drift * (n ? 1.92 : 1.2));
        const y = h - 221;
        alpha(g, 0.32 + 0.68 * light);
        g.drawImage(skies[n][0], x, y);
        if (dawn > 0) {
          alpha(g, dawn);
          g.drawImage(skies[n][1], x, y);
        }
      }
      alpha(g, 0.45 + 0.55 * light);
      g.drawImage(ridges.canvas, R(-p.focus * 0.71), h - 118);
      if (dawn > 0.01) {
        halo(g, sx, sy, 277, '#ff9229', dawn * 0.89);
        halo(g, sx, sy, 135, '#ffd852', dawn);
        for (let i = 0; i < 22; i++) {
          const a = -PI + 0.178 * i + 0.035 * sin(t * 0.61 + i),
            v = -182 - i * 2.3;
          const ray = g.createLinearGradient(sx, sy, sx + cos(a) * v, sy + sin(a) * v);
          ray.addColorStop(0, '#fff3a542');
          ray.addColorStop(1, '#ffbd6000');
          alpha(g, dawn * 0.88);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx + cos(a) * v, sy + sin(a) * v);
          g.lineTo(sx + cos(a + 0.055) * v, sy + sin(a + 0.055) * v);
          g.closePath();
          g.fillStyle = ray;
          g.fill();
        }
        alpha(g, dawn);
        oval(g, '#ffe59d', sx, sy, 31);
        oval(g, '#fffcdd', sx, sy, 29);
        halo(g, sx, sy, 69, '#fff7bf', 0.9);
        box(g, '#fff9c7aa', sx - 70, sy - 6, 143, 2);
        box(g, '#ffe486bb', sx - 54, sy + 12, 111, 1);
      }
      g.restore();
    }

    // Use a single upload for the entire moving sea. Each wave or reflection
    // is a short translucent span in the same RGBA buffer, never a DOM sprite.
    const water = pad(W, H);
    const ocean = water.createImageData(W, H);
    const rgba = ocean.data;
    const rows = new Uint32Array(rgba.buffer);
    const sample = new Uint8ClampedArray([0, 0, 0, 255]);
    const swatch = new Uint32Array(sample.buffer);
    const dusk = ['#044d90', '#05336e', '#0b205b', '#041039', '#030923'];
    const day = ['#ffbd8a', '#9f679b', '#40569a', '#224376', '#121e56'];
    const pale = ['#1972bd', '#50d9ed', '#498fe7', '#051546', '#11124b'];
    const warm = ['#ffa777', '#d57775', '#e2a0c7', '#32265d', '#101f54'];
    function streak(x, y, width, height, color, amount) {
      const a = R(amount * 255);
      if (a < 1 || x > W || x + width < 0) return;
      const srcR = color >> 16,
        srcG = (color >> 8) & 255,
        srcB = color & 255;
      const left = max(0, R(x)),
        right = min(W, R(x) + R(width)),
        end = min(H, R(y) + R(height));
      for (let j = max(0, R(y)); j < end; j++) {
        const through = 4 * (j * W + right);
        for (let p = 4 * (j * W + left); p < through; p += 4) {
          rgba[p] += ((srcR - rgba[p]) * a + 128) >> 8;
          rgba[p + 1] += ((srcG - rgba[p + 1]) * a + 128) >> 8;
          rgba[p + 2] += ((srcB - rgba[p + 2]) * a + 128) >> 8;
        }
      }
    }
    function sea(p) {
      const { h, t, dawn, moonX: M, sunX: S, light, focus } = p;
      const colors = pale.map((c, i) => parseInt(mix(c, warm[i], dawn).slice(1), 16));
      const gradient = dusk.map((c, i) => parseInt(mix(c, day[i], dawn).slice(1), 16));
      for (let y = h; y < H; y++) {
        const idx = ((y - h + 0.5) * 4) / (H - h),
          n = floor(idx),
          f = idx - n;
        const lo = gradient[n],
          hi = gradient[n + 1];
        sample[0] = lerp(lo >> 16, hi >> 16, f);
        sample[1] = lerp((lo >> 8) & 255, (hi >> 8) & 255, f);
        sample[2] = lerp(lo & 255, hi & 255, f);
        rows.fill(swatch[0], y * W, (y + 1) * W);
      }
      for (const [x0, d, phase, r, i] of waves) {
        const a = d * d,
          y = R(h + a * (H - h));
        const x = (x0 - focus * (0.5 + a * 1.3) + 1100 + sin(t * (1.1 + r) + phase) * (3 + a * 19)) % 1100;
        const field = 0.5 + 0.5 * cos(phase + t * 2.5 + y * 0.012);
        const w = R((2 + a * 26) * (0.45 + r + field));
        const o = sin(x * 0.03 + t + phase) * a * 4;
        const amount = (0.1 + 0.42 * field) * (1 - 0.24 * a);
        streak(x, y + o, w, i === 3 ? 1 + 3 * a : 1 + a * 1.5, colors[i], amount);
        if (i === 1 && a > 0.38 && field > 0.77) {
          streak(x + w * 0.6, y + o + 2, w * 0.7, 2, 0x1673be, amount);
          streak(x - w * 0.6, y + o - 1, w * 0.7, 1, 0x1d66b3, amount);
        }
      }
      for (const [center, strength, color, shine, n] of [
        [M, light * (1 - 0.85 * dawn), 0x18c5ff, 0xe6fbff, 1],
        [S, dawn, 0xffaf31, 0xfff2ad, 2],
        [p.towerX - 115, p.pulse * 0.8, 0xff9918, 0xffea77, 4],
      ]) {
        if (strength < 0.01) continue;
        for (let i = 0; i < 930; i++) {
          const [x0, d, f, r] = waves[i * 3 + n];
          const a = d * d,
            y = h + a * (H - h);
          const w = (35 + 106 * a) * (n === 2 ? 1.39 : 1);
          const X = center + (x0 / 550 - 1) * w * (0.4 + 0.6 * r) + sin(t * 1.7 + f) * w * 0.14;
          const A = 0.5 + 0.5 * sin(f + t * (1.6 + 2 * r));
          const amount = strength * A * (0.82 - 0.32 * a) * (0.2 + 0.95 * sat(1 - abs(X - center) / w));
          streak(
            X,
            y + sin(t * 2 + f) * 3,
            2 + r * 7 + 13 * a,
            A > 0.8 ? 2 : 1,
            r > 0.42 ? color : shine,
            amount,
          );
          if (i % 17 === 0 && A > 0.89) {
            const radius = R(3 + r * 3);
            streak(X - radius, y, radius * 2 + 1, 1, shine, amount);
            streak(X, y - radius, 1, radius * 2 + 1, shine, amount);
          }
        }
      }
      water.putImageData(ocean, 0, 0, 0, h, W, H - h);
      g.drawImage(water.canvas, 0, h, W, H - h, 0, h, W, H - h);
      if (dawn > 0) halo(g, S, h, 116, '#ffbe3e', dawn * 0.77);
    }

    function cape(p) {
      const { towerX: X, towerY: Y, k, t, pulse: L } = p;
      if (X > W + 246 * k) return;
      const x = R(X - 782 * k),
        y = R(p.h - 240 * k),
        width = R(960 * k),
        height = R(400 * k);
      // Harbour lamps above the water, lit sequentially in response.
      g.drawImage(darkCliff, x, y, width, height);
      if (L) {
        alpha(g, L);
        g.drawImage(town, x, y, width, height);
        alpha(g, p.dawn * 0.98);
        g.drawImage(sunCliff, x, y, width, height);
      }
      alpha(g, 1);

      g.drawImage(hedge, R(X), R(p.h + 100 * k), R(260 * k), R(200 * k));
      for (let i = 0; i < 108; i++) {
        const [u, d, b, r] = waves[i * 2 + 27];
        const a = R(X + (38 + u * 0.14) * k),
          v = R(p.h + (178 - (61 * (a - X)) / (195 * k) + d * 90) * k);
        const z = R(2 * sin(t * 2.8 + b));
        line(g, '#064934', a, v + 20, a + z, v, 2);
        if (i % 5 === 0) oval(g, '#5ba63d', a, v + 8, 5, 2);
        alpha(g, 0.35 + 0.65 * L);
        const petal = ['#ffd747', '#ff9074', '#f490ce', '#feffc3'][i % 4];
        box(g, petal, a + z - 3, v - 1, 7, 3);
        box(g, petal, a + z - 1, v - 3, 3, 7);
        box(g, '#fff9bd', a + z, v, 2, 2);
      }
      alpha(g, 1);
      if (L <= 0) return;
      // A warm, slowly turning shaft. The leading edge sweeps the waves.
      const flash = exp(-pow((t - 4.11) / 0.19, 2));
      const fall = 0.07 + 0.185 * sin((t - 4.07) * 1.15);
      const len = 728 + 137 * cos((t - 4) * 1.35);
      const fan = g.createLinearGradient(X, Y, X - len, Y);
      fan.addColorStop(0, '#fffc9fc8');
      fan.addColorStop(0.38, '#ffbf5b69');
      fan.addColorStop(1, '#ffcd5100');
      alpha(g, L);
      g.beginPath();
      g.moveTo(X, Y - 5);
      g.lineTo(X - len, Y + fall * len - (5 + len * 0.105));
      g.lineTo(X - len, Y + fall * len + (5 + len * 0.105));
      g.lineTo(X, Y + 5);
      g.closePath();
      g.fillStyle = fan;
      g.fill();
      halo(g, X, Y, 123 + 55 * flash, '#ff9115', L * 0.9);
      halo(g, X, Y, 58 + 36 * flash, '#ffce31', L);
      halo(g, X, Y, 28, '#fffead', 1);
      diamond(g, X, Y, 14 + flash * 26);
      box(g, '#ffffff', X - 11, Y - 4, 22, 8);
      box(g, '#ffebb694', X - 84, Y, 168);
      if (flash > 0.01) {
        alpha(g, flash * 0.15);
        box(g, '#ffdb8b', 0, 0, W, H);
        alpha(g, flash);
        box(g, '#fffabe', X - 212, Y, 424, 2);
      }
      alpha(g, 1);
    }
    // Final berths deliberately separated in depth so thirteen flags are readable.
    const fleet = [
      [82, 17, 19],
      [208, 20, 18],
      [336, 16, 15],
      [485, 15, 20],
      [160, 46, 33],
      [282, 49, 31],
      [416, 51, 34],
      [539, 54, 33],
      [85, 83, 48],
      [359, 90, 55],
      [602, 96, 48],
      [234, 140, 72],
      [492, 147, 81],
    ];
    const stripes = ['#ed4132', '#00afa7', '#ff5e20', '#117fc3'];
    function boat(p, i) {
      const { t, k, h, light, dawn } = p;
      const [end, d, ht] = fleet[i];
      const q = ease(3.45 + (i % 4) * 0.1, 8.6 + (i % 4) * 0.03, t),
        signal = i === 2;
      const far = end * 0.46 + 30;
      const u = lerp(far, end, q) + 6 * min(1, t / 8) + 1.8 * sin((t - 8.6) * 0.52 + i) * ease(8.6, 11, t);
      const x = R(p.x(u)),
        y = R(h + lerp(d * 0.3, d, q) * (0.6 + 0.4 * k) + sin(t * 2.28 + i * 2) * (1 + ht * 0.021));
      const H = R(lerp(6.4 + ht * 0.108, ht, q) * (0.67 + 0.33 * k)),
        r = R(H * 0.7),
        hh = max(3, R(H * 0.16));
      const phase = t * 3 + i;
      const l = t < 2 ? 0 : 0.51 + 0.49 * ease(2, 2.09, t),
        answer = signal ? l * (1 - ease(3.0, 4.2, t)) : 0;
      const vis = signal ? 0.65 + light * 0.35 : 0.08 + 0.27 * light + 0.65 * ease(3.6, 4.59 + i * 0.038, t);
      if (x < -85 || x > 1010) return;
      const fy = y - hh - H;

      alpha(g, vis * 0.74);
      for (let j = 0; j < 9 + H * 0.45; j++) {
        const sh = R(sin(phase + j * 0.78) * r * 0.22);
        box(
          g,
          j % 3 ? '#ffe8a8' : '#a7fcff',
          x - r * 0.38 + sh,
          y + 3 + j,
          r * 0.84 * (1 - j / (9 + H * 0.45)),
          1,
        );
        box(g, '#ff8b37', x + r * 0.48 + sh, y + j, r * 0.21, 1);
      }
      const wakeLen = R(H * (1.38 + q * 0.99) * (1 - 0.9 * ease(8, 11, t)));
      for (const n of [-1, 1])
        for (let j = 0; j < wakeLen; j++) {
          const f = j / wakeLen;
          const py = y + 1 + f * 7 + n * (1 + f * H * 0.17) + sin(j * 0.16 + t * 2 + i) * f * 1.5;
          alpha(g, vis * sqrt(1 - f));
          box(g, j % 7 === 0 ? '#ffedad' : '#7ce8f5', x - r * 0.25 - j, py, 1, n === 1 ? 3 : 2);
          if (sin(j * 2.4 + t * 5) > 0) box(g, '#acf8ff', x - r * 0.5 - j, py + f * 4, 2);
        }
      alpha(g, vis);
      const sail = lerp(0.38, 1, ease(3.77, 4.35, t)) + answer * 0.26;
      const white = mix('#3c7aaa', '#fffbd9', sail),
        shade = mix('#124079', '#ffad55', sail);
      const low = mix('#27467b', '#78b4e0', sail);
      const stripe = stripes[i % 4];
      box(g, pen, x - 1, fy, 2, H + 1);
      box(g, stripe, x - R(r * 0.45), fy - 1, R(r * 0.45) + 1, max(2, R(H * 0.065)));
      if (H > 22) {
        box(g, '#ff9b48', x - R(r * 0.45), fy - 1, R(r * 0.29), 1);
        line(g, '#452944', x - 2, fy + 1, x - r, y - hh);
        line(g, '#754a37', x, fy + 2, x + r * 0.87, y - hh);
        box(g, '#ffe881', x - 2, fy - 2, 3, 2);
      }
      for (let j = 1; j < H - 1; j++) {
        const f = j / H,
          w = R((r - 0.8) * f + sin(f * PI) * H * 0.135);
        if (w < 1) continue;
        const bow = R(sin(f * PI) * (1 + 0.35 * sin(t * 3.2 + i)) * H * 0.026);
        const l = x - w - 1 + bow;
        box(g, low, l, fy + j, w);
        box(g, white, l + 1, fy + j, max(1, R(w * 0.82)));
        if (H > 22) {
          box(g, '#d4e7f0', l + R(w * 0.64), fy + j, max(1, R(H * 0.04)));
          if (j % 17 === 0 && j > 10) box(g, '#bbcce7', l + 1, fy + j, w - 1);
          if (f > 0.78 && f < 0.83) box(g, stripe, l + 1, fy + j, w - 1);
        }
        if (f > 0.165) {
          const b = R(w * 0.78);
          box(g, shade, x + 1, fy + j, b);
          box(g, '#ffe5ae', x + 1, fy + j, R(b * 0.72));
          if (H > 25) box(g, white, x + 2, fy + j, R(b * 0.39));
        }
      }
      for (let j = 0; j < hh; j++) {
        const inset = R((j * r * 0.36) / hh);
        box(g, pen, x - r + inset, y - hh + j, 2 * r - inset * 2);
        if (j < hh * 0.63)
          box(g, j === 0 ? '#fff6a1' : stripe, x - r + inset + 2, y - hh + j, 2 * r - inset * 2 - 4);
        if (H > 29 && j === R(hh * 0.42)) {
          box(g, pen, x - r + inset + 5, y - hh + j, 2 * r - inset * 2 - 12);
          for (let n = 0; n < 3; n++) box(g, '#fff5ab', x + n * 6 - 5, y - hh + j, 2, 2);
        }
      }
      box(g, white, x - r * 0.66, y, 1.42 * r);
      if (H > 24) halo(g, x + r * 0.47, y - hh, 6, '#ffd234', 0.79);
      alpha(g, 1);
      if (answer > 0.01) {
        const w = answer * (1 + 0.54 * exp(-((t - 2.14) ** 2) / 0.015));
        halo(g, x, fy, 48 * w, '#ffb621', w * 0.92);
        halo(g, x, fy, 21 * w, '#fff685', w);
        diamond(g, x, fy, 12 * w, '#fff88e');
        alpha(g, answer);
        box(g, '#fff38f', x - 26, fy, 52);
        for (let k = 0; k < 38; k++)
          box(g, '#ffcf54b6', x + sin(k * 3.21 + t * 4) * (4 + k * 0.34), y + k * 1.4, 3 + sin(k * 4) * 3);
        alpha(g, 1);
      }
    }

    function burst(x, y, r, age, hue) {
      if (age < 0 || age > 1.9) return;
      const a = age,
        power = 1 - exp(-2.5 * a),
        fade = 1 - ease(0.81, 1.83, a);
      halo(g, x, y, r * 1.75, hue, 0.41 * exp(-a * 3));
      for (let i = 0; i < 64; i++) {
        const angle = (i * TAU) / 64;
        const len = r * (0.35 + (i % 3) * 0.295 + 0.075 * sin(i * 116));
        const u = len * cos(angle),
          v = len * sin(angle);
        alpha(g, fade * (0.83 + 0.17 * sin(i * 45 + a * 14)));
        for (let j = 1; j < 7; j++) {
          const f = power * (1 - 0.027 * j);
          box(g, j < 3 ? hue + 'cd' : hue + '8a', x + u * f, y + v * f + a * a * 17 - j * 0.8);
        }
        const px = x + u * power,
          py = y + v * power + a * a * 17;
        if (i % 6 === 0) diamond(g, px, py, 4, hue);
        else box(g, i % 3 ? '#fffaac' : '#fff6ee', px, py, 2, 2);
      }
      alpha(g, 1);
    }
    function gull(x, y, h, phase, shade) {
      const height = h * (0.42 * sin(phase) - 0.28),
        spread = h * (1 - 0.14 * cos(phase));
      for (const n of [-1, 1]) {
        const elbow = y + height - h * 0.15;
        line(g, shade, x, y, x + spread * 0.51 * n, elbow, max(1, R(h * 0.115)));
        line(
          g,
          shade,
          x + spread * 0.51 * n,
          elbow,
          x + spread * n,
          elbow + h * (0.1 + 0.29 * cos(phase)),
          max(1, R(h * 0.069)),
        );
      }
      oval(g, shade, x, y, h * 0.15, h * 0.082);
    }

    return function draw(t, events, still) {
      const p = camera(t);
      sky(p);
      sea(p);
      cape(p);
      for (let i = 0; i < 13; i++) boat(p, i);
      if (t < 1.77) {
        alpha(g, 0.79 * (1 - ease(-0.35, 1.8, t)));
        box(g, '#030620', 0, 0, W, H);
        alpha(g, 1);
      }
      burst(248, 83, 70, (t % 16) - 5.87, '#ffe851');
      burst(424, 52, 48, (t % 16) - 6.42, '#fff090');
      burst(335, 115, 74, (t % 16) - 7.13, '#ff9740');
      for (let j = 0; j < 9; j++) {
        const dt = (t % 19) - 4.46 - j * 0.043;
        if (dt <= 0) continue;
        const f = ease(0, 1.03, dt);
        const x = 655 - 245 * dt + j * 22;
        const y = 225 - 53 * f - sin(j * 3.93) * 32 * f + 17 * cos(t * 2 + j) - dt * 10;
        if (x > -60) gull(x, y, 4 + dt * (0.83 + j * 0.39), dt * 6 + j * 3, '#fffddf');
      }
      if (t > 5.6)
        for (let i = 0; i < 4; i++) {
          const u = (t % 19) - 5.6 - i * 0.16;
          if (u < 0) continue;
          const x = 1035 - u * 516,
            y = 259 + sin(u * 4.2 + i) * 36 - u * 62;
          gull(x, y, 13 + u * 4, u * 6.2 + i, '#191636');
        }

      for (const e of events) burst(e.x, e.y, e.r, still ? 0.65 : t - e.time + 0.08, e.hue);
    };
  }
  // Build the art only when the player actually reaches the light. It is the
  // same immutable set on replay; clocks and firework positions are per player.
  let scenery;
  const stillTime = 7.78;
  window.Homecoming = class Homecoming {
    constructor(canvas, { motion = () => !reduced.matches } = {}) {
      this.canvas = canvas;
      this.motion = motion;
      this.time = 0;
      this.events = [];
      this.visible = true;
      this.listeners = new AbortController();
      const { signal } = this.listeners;
      canvas.tabIndex = 0;
      canvas.setAttribute('role', 'button');
      canvas.setAttribute(
        'aria-label',
        window.site?.t?.('在夜空放烟花', 'Light a firework') || 'Light a firework',
      );
      canvas.width = W;
      canvas.height = H;
      this.context = canvas.getContext('2d', { alpha: false });
      scenery ??= landscape();
      this.draw = renderer(this.context, scenery);
      this.celebrate = (e) => {
        if (this.suspended || this.destroyed) return;
        const bounds = canvas.getBoundingClientRect();
        const x =
          e.detail && bounds.width ? sat(((e.clientX - bounds.left) * W) / bounds.width, 22, W - 22) : 414;
        const y = e.detail && bounds.height ? ((e.clientY - bounds.top) * H) / bounds.height : 92;
        const view = camera(this.time);
        const ceiling = x > view.towerX - 115 ? min(view.h * 0.62, view.towerY + 12) : view.h * 0.8;
        const colors = ['#ffad35', '#79f9ff', '#ff678f', '#ffe45b'];
        if (this.still) this.events.length = 0;
        if (this.events.length >= 5) this.events.shift();
        this.events.push({
          x,
          y: sat(y, 18, ceiling),
          time: this.time,
          r: 44 + this.events.length * 3,
          hue: colors[this.events.length % colors.length],
        });
        if (this.still) this.render();
        window.IslandTrips?.award?.('beacon-8');
      };
      this.celebrateKey = (e) => {
        if (
          e.repeat ||
          e.isComposing ||
          e.altKey ||
          e.metaKey ||
          e.ctrlKey ||
          !['Enter', ' '].includes(e.key)
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        canvas.click();
      };
      canvas.addEventListener('click', this.celebrate, { signal });
      canvas.addEventListener('keydown', this.celebrateKey, { signal });
      const refresh = () => this.sync();
      reduced.addEventListener('change', refresh, { signal });
      document.addEventListener('visibilitychange', refresh, { signal });
      this.inView = new IntersectionObserver(([entry]) => {
        if (this.visible === entry.isIntersecting) return;
        this.visible = entry.isIntersecting;
        this.sync();
      });
      this.inView.observe(canvas);
      this.layout = new ResizeObserver(() => {
        if (!this.suspended && !this.destroyed && this.resize()) this.render();
      });
      this.layout.observe(canvas);
      this.tick = (now) => {
        this.frame = null;
        if (this.suspended || this.destroyed) return;
        if (document.hidden || !this.motion() || reduced.matches) return this.sync();
        this.time += sat((now - (this.previous ?? now)) * 0.001, 0, 0.1);
        this.previous = now;
        while (this.events.length && this.time - this.events[0].time > 1.9) this.events.shift();
        this.render();
        this.frame = requestAnimationFrame(this.tick);
      };
      this.sync();
    }
    resize() {
      const width = this.canvas.clientWidth * (window.devicePixelRatio || 1);
      // Preserve the native 16:9 pixel grid. On a narrow display do not paint
      // a larger backing surface than the screen can actually resolve.
      const target = width > 0 && width <= 640 ? 640 : W;
      if (this.canvas.width === target && this.ready) return false;
      this.canvas.width = target;
      this.canvas.height = (target * 9) / 16;
      this.context.setTransform(target / W, 0, 0, target / W, 0, 0);
      this.context.imageSmoothingEnabled = false;
      this.ready = true;
      return true;
    }
    render() {
      this.draw(this.time, this.events, this.still);
    }
    sync() {
      cancelAnimationFrame(this.frame);
      this.frame = null;
      this.previous = null;
      this.suspended = this.destroyed || this.paused || document.hidden || !this.visible;
      if (this.suspended) return;
      const still = reduced.matches || !this.motion();
      if (still !== this.still) {
        this.events.length = 0;
        if (still) this.time = stillTime;
        this.still = still;
      }
      this.resize();
      this.render();
      if (!still) this.frame = requestAnimationFrame(this.tick);
    }
    pause(flag) {
      this.paused = !!flag;
      this.sync();
    }
    replay() {
      if (this.destroyed) return;
      this.time = this.still ? stillTime : 0;
      this.events.length = 0;
      this.sync();
    }
    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.sync();
      this.listeners.abort();
      this.inView.disconnect();
      this.layout.disconnect();
      this.draw = null;
      this.events.length = 0;
    }
  };
})();
