// Moonwake Bay · Four illustrated workshop plans. Cache only the static scenery.
(() => {
  'use strict';
  const W = 248,
    H = 146,
    cache = new Map();
  const ink = '#162044',
    deep = '#0b1335',
    ivory = '#fffbdb',
    gold = '#ffca36',
    orange = '#eb6125';
  const { round, sin, cos, floor, PI } = Math;
  function brush(g) {
    const box = (c, x, y, w = 1, h = 1) => {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), round(w), round(h));
    };
    function line(c, x, y, X, Y, w = 1, h = w) {
      const l = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
      for (let i = 0; i <= l; i++) box(c, x + ((X - x) * i) / l, y + ((Y - y) * i) / l, w, h);
    }
    function oval(c, x, y, a, b = a) {
      a = round(a);
      b = round(b);
      for (let i = -b; i <= b; i++) {
        const l = round(a * Math.sqrt(Math.max(0, 1 - (i * i) / (b * b || 1))));
        box(c, x - l, y + i, 2 * l + 1);
      }
    }
    function grad(x, y, to, stops) {
      const wash = g.createLinearGradient(0, y, 0, to);
      stops.forEach((c, i) => wash.addColorStop(i / (stops.length - 1), c));
      box(wash, x, y, W, to - y);
    }
    function glow(x, y, r, color) {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color.slice(0, 7) + '00');
      box(grad, x - r, y - r, 2 * r, 2 * r);
    }
    function star(c, x, y, s = 1) {
      box(c, x - s, y, 1 + s * 2);
      box(c, x, y - s, 1, 1 + s * 2);
      box(ivory, x, y);
    }
    return { box, line, oval, grad, glow, star };
  }

  function plan(kind, ready) {
    const image = document.createElement('canvas');
    image.width = W;
    image.height = H;
    const { box, line, oval, grad, glow, star } = brush(image.getContext('2d'));
    let seed = { mill: 159, bridge: 293, arch: 475, lantern: 808 }[kind];
    const rng = (n) => floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) * n) / 4294967296);
    const pick = (arr) => arr[rng(arr.length)];
    const night = kind === 'lantern',
      horizon = night ? 93 : 82;
    const leaves = night
      ? ['#100e2a', '#132347', '#104254', '#167077', '#2e9391']
      : ['#113654', '#0d715c', '#1aa85d', '#79cc43', '#d4f255'];
    const waterGlow = [];
    function cloud(x, y, r) {
      const c = night
        ? ['#4881c0', '#3056a0', '#203577', '#192663']
        : ['#fffef1', '#e8fbff', '#b9e3fd', '#92cbfb'];
      for (let j = 0; j < 10; j++) {
        const u = x - r + (j * r) / 4 + rng(5),
          s = round(r * (0.27 + 0.48 * sin(j * 0.35))) + rng(3);
        const v = y - s * 0.5 - rng(s * 0.35);
        oval(c[0], u, v, s, s * 0.8);
        oval(c[1], u + 1, v + 3, s, s * 0.75);
        oval(c[2], u + 3, v + 5, s, s * 0.65);
        oval(c[3], u + 2, v + 6, s, s * 0.48);
        for (let i = 0; i < 4; i++) {
          const t = rng(5),
            a = PI + j / 5 + i * 0.18;
          oval(c[0], u + cos(a) * s * 0.92, v + sin(a) * s * 0.73, t);
        }
      }
    }
    function sea() {
      grad(
        0,
        horizon,
        H,
        night ? ['#1b387c', '#247bad', '#1c3c86', '#131d54'] : ['#037dce', '#0dc4e1', '#2fd4c6', '#1aaaa6'],
      );
      for (let i = 0; i < 650; i++) {
        const x = rng(W),
          y = horizon + rng(H - horizon),
          w = 1 + rng(11);
        box(
          night
            ? pick(['#185288', '#408ece', '#1a3278', '#328fb2'])
            : pick(['#83effa', '#1ab6d5', '#157fbe', '#4accf0']),
          x,
          y,
          w,
        );
        if (i % 9 === 0) waterGlow.push([x, y, w, i]);
      }
    }
    function pine(x, y, h) {
      box(ink, x - 1, y - h, 3, h);
      for (let i = 0; i < h - 2; i++) {
        const a = round(i * 0.21 + 2 * Math.sin(i * 0.72));
        if (a < 1) continue;
        box(leaves[0], x - a, y - h + i, a * 2 + 1);
        box(leaves[1], x - a + 1, y - h + i, a + 1);
        if (!rng(3)) box(leaves[2], x - a, y - h + i, 1 + rng(3));
      }
    }
    function bush(x, y, r) {
      oval(leaves[0], x, y, r, r * 0.76);
      for (let i = 0; i < 9; i++) {
        const a = PI + 0.38 * i,
          u = x + cos(a) * r * 0.72,
          v = y + sin(a) * r * 0.58;
        const b = round(r * 0.36) + rng(3);
        oval(leaves[1], u, v, b);
        oval(leaves[2], u - 1, v - 1, b - 1);
        if (i < 7) oval(leaves[3], u - 1, v - 2, Math.max(1, b - 2));
        box(leaves[4], u - 1, v - b, 2);
      }
    }
    function tree(x, y, r) {
      oval('#14204170', x + 6, y, r, 3);
      box('#51253c', x - 3, y - r * 2, 7, r * 2);
      box('#a55432', x - 2, y - r * 2, 2, r * 2 - 2);
      for (const d of [-1, 1]) {
        line('#532f34', x, y - r * 0.6, x + d * r * 0.8, y - r * 1.2, 3);
        line('#542b36', x, y - 5, x + d * 6, y - 1, 2);
      }
      for (const d of [-1, 1]) bush(x + d * r * 0.58, y - r * 1.3, r * 0.65);
      bush(x - r * 0.16, y - r * 1.94, r * 0.84);
    }
    function cottage(x, y, w, roof = orange) {
      const h = round(w * 0.75),
        r = round(w * 0.4);
      box(ink, x - 1, y - h, w + 2, h + 2);
      box(night ? '#45365f' : '#edd8b9', x, y - h, w, h);
      box(night ? '#232451' : '#9280a0', x + w * 0.68, y - h, w * 0.32, h);
      box(night ? '#342750' : '#a37a7b', x + w * 0.7, y - h - r - 1, 3, r + 4);
      for (let j = 0; j < r; j++) {
        const q = round((r - j) * 0.84);
        box(night ? deep : '#62273d', x + q - 3, y - h + j, w + 6 - q * 2, 2);
        box(night ? '#742b4c' : roof, x + q - 2, y - h + j, w + 4 - q * 2);
        if (j % 3 === 0) box(night ? '#b94c51' : '#ffb23b', x + q - 2, y - h + j, w * 0.5);
      }
      for (let i = 2; i < w - 3; i += 5) box(night ? gold : ink, x + i, y - h + r + 3, 2, 3);
      box(ink, x + round(w / 2) - 1, y - 4, 3, 5);
    }
    function flags(x1, y1, x2, y2, n, sag, broken = false) {
      let prev = [x1, y1];
      for (let i = 1; i <= n; i++) {
        const x = x1 + ((x2 - x1) * i) / n,
          y = y1 + ((y2 - y1) * i) / n + sag * sin((PI * i) / n);
        line(ink, ...prev, x, y);
        if (i < n && (!broken || i % 3 === 0)) {
          const c = ['#ff3746', '#ffcc21', '#25ceb7', '#ff7542', '#fffadf'][i % 5];
          for (let j = 0; j < 5; j++) box(c, x - 2 + floor(j / 2), y + 1 + j, 5 - floor(j / 2) * 2);
        }
        prev = [x, y];
      }
    }
    function fence(x, y, n, broken = false) {
      for (let i = 0; i < n; i++) {
        const u = x + i * 12;
        if (i + 1 < n) {
          const drop = broken && i % 3 === 0 ? 6 : 0;
          line('#623c4c', u, y - 7, u + 12, y - 7 + drop, 1, 3);
          line('#edaa56', u, y - 7, u + 12, y - 7 + drop);
        }
        box(ink, u - 1, y - 10, 5, 11);
        box('#b46239', u, y - 9, 3, 9);
        box('#ffd276', u, y - 9, 1, 8);
        box(ivory, u, y - 10, 3);
      }
    }
    function patch(x, y, w, n) {
      for (let i = 0; i < n; i++) {
        const u = x + rng(w),
          v = y + rng(H - y);
        box(leaves[1], u, v, 2, 3);
        line(leaves[2], u, v + 2, u - 3, v);
        if (rng(3)) {
          box(pick(['#fffcc1', '#ff7646', '#ffe044', '#ea4792']), u - 1, v - 1, 3, 2);
          box(ivory, u, v - 2);
        }
      }
    }

    // Shared skyline. Different coastlines frame each repair.
    if (night) {
      grad(0, 0, horizon, ['#100c3e', '#28216f', '#345ba3', '#899ad5']);
      glow(179, 26, 52, '#4fb0fe91');
      for (let i = 0; i < 180; i++) {
        const x = rng(W),
          y = rng(horizon);
        box(pick(['#5d89ff', '#bdf0f7', '#c4deff', '#9487c7']), x, y);
        if (i % 12 === 0) star('#9adfff', x, y);
      }
      for (let j = -10; j <= 10; j++)
        for (let i = -10; i <= 10; i++)
          if (i * i + j * j < 100 && (i + 4) ** 2 + (j + 3) ** 2 > 85) box('#fff7cd', 179 + i, 26 + j);
      cloud(6, 62, 20);
      cloud(224, 65, 22);
    } else {
      grad(0, 0, horizon, ['#0873d8', '#26b9ff', '#65dafa', '#fffcca']);
      cloud(12, 55, 28);
      cloud(213, 55, 30);
      cloud(59, 67, 16);
      cloud(159, 70, 18);
      for (let i = 0; i < 20; i++) box('#fffeeb', rng(W), 38 + rng(40), 5 + rng(15));
    }
    for (let x = 0; x < W; x++) {
      const v = round((sin(x * 0.1) + cos(x * 0.033)) * 3 + sin(x * 0.18) * 1.8) + rng(3);
      box(night ? '#293683' : '#5ca7d3', x, horizon - 10 - v, 1, 14 + v);
      box(night ? '#161e57' : '#338ac2', x, horizon - 5 + v * 0.4, 1, 9);
      if (night && rng(4) === 0) box(gold, x, horizon - 1 - rng(3));
    }
    sea();
    const nightlights = [];

    if (kind === 'mill') {
      for (let x = 0; x < W; x++) {
        const y = round(95 + cos(x * 0.044) * 6 + sin(x * 0.02) * 3);
        box('#247958', x, y, 1, H - y);
        box('#7bcf43', x, y + 2, 1, H - y);
        box('#cbea4b', x, y + 2, 1, 2);
      }
      for (let i = 0; i < 600; i++)
        box(pick(['#acdd3e', '#a9e357', '#4cba4b', '#269951']), rng(W), 105 + rng(41), 2 + rng(6));
      for (let j = 0; j < 42; j++) {
        const x = 114 - j * 0.65 + 8 * sin(j * 0.12),
          w = 7 + j * 0.58;
        box('#fce98c', x - w, j + 105, w * 2);
        box('#f3b962', x - w + 2 + rng(5), j + 105, rng(6));
      }
      for (let x = 0; x < 68; x += 6) pine(x, 98 + rng(4), 28 + rng(31));
      cottage(171, 99, 23);
      cottage(196, 103, 17);
      tree(216, 106, 19);
      tree(240, 110, 25);
      tree(23, 111, 22);
      bush(64, 108, 10);
      fence(8, 121, 6, !ready);
      fence(166, 119, 8, !ready);
      oval('#18635380', 134, 108, 39, 5);
      for (let j = 0; j < 60; j++) {
        const a = round(15 + j * 0.15),
          y = 47 + j;
        box(ink, 112 - a, y, 2 * a + 1);
        box('#f7dcab', 113 - a, y, 2 * a - 1);
        box('#fffcda', 114 - a, y, a - 2);
        box('#d6866b', 115 + a * 0.4, y, a * 0.6 - 3);
        box('#a7524f', 109 + a, y, 3);
        if (j % 5 === 0) box('#d9a777', 114 - a + rng(10), y, 3 + rng(3));
      }
      for (let i = 0; i < 40; i++) box('#bf8355', 93 + rng(28), 64 + rng(42), 2 + rng(3));
      box(ink, 91, 72, 43, 5);
      box('#b35830', 92, 73, 40, 2);
      box(ink, 91, 103, 43, 4);
      for (const x of [98, 121]) {
        box(ink, x, 81, 6, 9);
        box('#227997', x + 1, 82, 4, 7);
        box(ivory, x + 1, 82, 1, 4);
        box(ink, x, 86, 6);
      }
      oval(ink, 111, 95, 7);
      box(ink, 104, 95, 15, 13);
      if (ready) {
        oval('#da783a', 111, 95, 5);
        box('#b95336', 106, 95, 11, 12);
        for (let x = 107; x <= 115; x += 3) box('#703040', x, 94, 1, 13);
        box(gold, 113, 98, 2, 2);
      } else {
        line('#a57449', 104, 100, 117, 95, 2, 3);
        line('#794739', 104, 99, 118, 94);
        line('#794739', 101, 89, 116, 105, 2, 3);
        line('#edaf6e', 101, 89, 116, 105);
        line('#6c3c49', 130, 76, 124, 78);
        line('#6c3c49', 124, 78, 128, 82);
      }
      for (let j = 0; j <= 20; j++) {
        const a = round(j * 1.14),
          y = 29 + j;
        box(ink, 111 - a, y, a * 2 + 3, 2);
        box(ready ? '#e83f25' : '#a96845', 112 - a, y, a * 2 + 1);
        box(ready ? '#8d2447' : '#744147', 112 + a * 0.25, y, a * 0.75);
        if (j % 3 === 0) box(ready ? '#ff993b' : '#d99962', 112 - a, y, 1 + a * 1.15);
      }
      box(ink, 111, 21, 2, 9);
      box(ready ? '#e63b38' : '#6d4943', 113, 21, 9, 5);
      for (let i = 0; i < 4; i++) box('#ffb73b', 113 + i, 21 + i, 2);
      bush(83, 109, 9);
      bush(143, 111, 12);
      bush(165, 122, 8);
      patch(0, 120, 91, 80);
      patch(138, 125, 110, 90);
      if (!ready) {
        line(ink, 43, 131, 98, 116, 2, 4);
        line('#995334', 43, 131, 98, 116, 2, 2);
        for (let i = 0; i < 4; i++) line('#9e6241', 56 + i * 9, 127 - i * 2, 52 + i * 9, 118 - i * 2, 2);
      }
    }

    if (kind === 'bridge') {
      // Pale distant mountain range and a waterfall behind the trestle.
      for (let x = 0; x < W; x++) {
        const y = 46 + round(11 * sin(x * 0.057) + 6 * cos(x * 0.131)) + rng(4);
        box('#447fc1', x, y, 1, 83 - y);
        box('#569ed2', x, y + 2, 1, rng(9));
        const f = 66 + round(6 * sin(x * 0.075)) + rng(5);
        box('#22588e', x, f, 1, 31);
        if (x % 4 === 0) pine(x, 89, 9 + rng(15));
      }
      for (let x = 110; x <= 127; x++) {
        box(pick(['#5ac7ef', '#adf5ff', '#d2fbfc']), x, 61, 1, 42);
        box('#a0ffec', x, 60, 1, rng(11));
      }
      for (let x = 0; x < W; x += 6) if (x < 105 || x > 132) oval('#156976', x, 94 + rng(4), 6, 6);
      for (let x = 111; x <= 125; x += 4) oval('#dbffff', x, 102, 7, 4);
      for (let x = 0; x < W; x++) {
        const u = Math.min(x, W - x);
        if (u > 61) continue;
        const y = 28 + round(0.51 * u) + rng(5);
        box('#473148', x, y, 1, H - y);
        for (let j = y; j < H; j += 10 + rng(10)) box(pick(['#ac5550', '#dc8360', '#833f4f']), x, j, 3, 8);
      }
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < 6; i++) {
          const x = side ? 200 + i * 9 : 39 - i * 7;
          pine(x, 66, 29 + rng(32));
        }
        for (let i = 0; i < 8; i++) {
          const x = side ? 190 + i * 9 : 57 - i * 7;
          bush(x, 65, 9);
        }
        const e = side ? 187 : 0;
        box(ink, e, 72, 62, 4);
        box('#f6ae58', e, 76, 62, 3);
        for (let x = e; x < e + 60; x += 6) box('#349951', x, 80, 6, 1 + rng(7));
        for (let k = 0; k < 6; k++) {
          const u = side ? 192 + 8 * k : 44 - 8 * k;
          const l = 12 + rng(24);
          box('#71374e', u, 80, 10, l + 12);
          box('#c55b41', u + 1, 80, 8, l + 8);
          box('#e68860', u + 1, 81, 4, l);
          line('#763846', u + 1, 83 + l, u + 6, 80 + l);
          box('#94c330', u, 79, 6, 1 + rng(6));
        }
        for (let i = 0; i < 9; i++) bush(side ? 207 + rng(50) : rng(37), 109 + rng(34), 7 + rng(8));
        patch(side ? 212 : 0, 119, 36, 21);
      }
      box('#6f3d44', 194, 61, W - 194, 17);
      box(ink, 0, 63, 62, 13);
      for (let i = 0; i < 8; i++) {
        const u = i * 8;
        box('#ffad50', u, 66, 7, 2);
        box('#b76538', u, 68, 7, 5);
        box('#522638', u + 1, 70, 5, 2);
      }
      for (let i = 0; i < 4; i++) {
        const x = 10 + 13 * i;
        box(ink, x, 50, 4, 13);
        box('#da733f', x + 1, 51, 2, 14);
        box('#ffdca1', x, 50, 4);
      }
      box(ink, 10, 52, 42, 4);
      box('#ffb455', 11, 52, 40, 2);
      for (let i = 0; i < 10; i++) {
        const x = 93 + i * 7;
        line('#589cc1', x, 53 + sin(i) * 3, x + 4, 50 + sin(i) * 3);
      }
      box(deep, 199, 38, 38, 34);
      oval(deep, 218, 41, 19, 15);
      for (const x of [197, 231]) {
        box(ink, x, 32, 8, 41);
        box('#8b4146', x + 1, 33, 6, 37);
        box('#faae4e', x + 2, 36, 2, 34);
      }
      box(ink, 194, 28, 48, 8);
      box('#b5643e', 195, 29, 46, 5);
      box('#ffba60', 196, 29, 44);
      line('#834041', 219, 36, 219, 43);
      box(gold, 217, 43, 5, 7);
      glow(219, 47, 17, '#ff9f3acb');
      function span(x) {
        line(ink, x, 74, x + 32, 113, 3);
        line(ink, x + 32, 74, x, 113, 3);
        line('#ee9b4a', x + 1, 74, x + 33, 113);
        line('#dc7e46', x + 33, 74, x + 1, 113);
        box(ink, x, 100, 34, 5);
        box('#9a5234', x, 101, 34, 3);
      }
      for (let i = 0; i < 4; i++) {
        const x = 60 + i * 32;
        if (ready || i === 0 || i === 3) {
          span(x);
          box(ink, x, 68, 33, 10);
          box('#bb5d36', x, 69, 32, 6);
          box('#f1ad6d', x, 69, 32, 2);
          for (let j = 0; j < 8; j++) box(ink, x + j * 4, 65, 2, 3);
        }
      }
      for (let i = 0; i <= 4; i++) {
        if (!ready && i === 2) continue;
        const x = 58 + i * 32;
        box(ink, x, 71, 7, 56);
        box('#a85536', x + 1, 72, 5, 54);
        box('#f6aa52', x + 1, 72, 2, 53);
        box(ink, x - 2, 114, 11, 5);
        box('#597992', x - 1, 115, 9, 2);
        box(ivory, x - 3, 127, 14);
        box('#82e4e5', x - 5, 129, 18);
      }
      for (let x = 0; x < 224; x++) {
        if (!ready && x > 97 && x < 151) continue;
        box(ink, x, 63, 1, 3);
        box(ivory, x, 63);
      }
      if (!ready) {
        line('#482735', 99, 64, 105, 96, 2);
        line('#482735', 152, 66, 143, 86, 2);
        for (let i = 0; i < 4; i++) {
          box('#9e573a', 96 + i * 2, 71 + i * 6, 10, 4);
          box('#ffc96e', 96 + i * 2, 71 + i * 6, 9);
        }
      } else {
        flags(62, 78, 121, 78, 9, 10);
        flags(121, 78, 184, 78, 9, 10);
      }
      bush(5, 141, 21);
      bush(42, 144, 15);
      bush(232, 143, 27);
    }

    if (kind === 'arch') {
      for (let i = 0; i < 24; i++) cottage(1 + i * 11, 90, 9 + rng(7));
      box('#bc9468', 0, 99, W, 48);
      for (let j = 0; j < 11; j++) {
        const step = 6 + j,
          y = 99 + 2 * j + j * j * 0.27;
        for (let i = -step / 2; i < W; i += step)
          box(pick(['#f4cd8b', '#f8dfac', '#eeba76', '#ffebbb']), i + (j % 2) * 4, y, step - 1, 2 + j * 0.53);
      }
      for (const d of [1, -1]) {
        const x = d === 1 ? 0 : 206;
        tree(x + 21, 102, 31);
        bush(x + 9, 102, 11);
        cottage(x + 3, 106, 40);
      }
      const stone = (x, y) => {
        box(ink, x, y, 21, 70);
        for (let i = 0; i < 7; i++) {
          box('#bd785a', x + 1, y + i * 10, 19, 9);
          box('#f9d794', x + 1, y + i * 10, 12, 9);
          box('#fff9c5', x + 1, y + i * 10, 19);
          box('#c5996c', x + rng(9) + 2, y + i * 10 + 6, 3);
        }
        box(ink, x - 3, 111, 27, 8);
        box('#db8f66', x - 2, 112, 25, 6);
        box('#ffe792', x - 2, 112, 22, 2);
      };
      stone(55, 44);
      stone(172, 44);
      for (let j = 0; j < 51; j++) {
        const outer = round(77 * Math.sqrt(1 - ((j - 50) / 51) ** 2)),
          inner = round(47 * Math.sqrt(Math.max(0, 1 - ((j - 50) / 37) ** 2)));
        for (let i = -outer; i <= outer; i++) {
          if ((inner && Math.abs(i) < inner) || (!ready && i > -35 && i < 27 && j < 35 + Math.cos(i * 0.4) * 6))
            continue;
          const x = 124 + i,
            y = 14 + j;
          const edge = Math.abs(i) > outer - 2 || Math.abs(i) < inner + 2;
          const joint = Math.abs(sin(Math.atan2(i, 50 - j) * 14)) < 0.06;
          box(
            edge
              ? ink
              : joint
                ? '#b37453'
                : j % 4 === 0 && rng(10) === 0
                  ? '#ecaa6a'
                  : i > 0
                    ? '#dfa56e'
                    : '#ffdb8b',
            x,
            y,
          );
        }
      }
      for (const x of [48, 168]) {
        box(ink, x, 59, 32, 7);
        box('#c95c31', x + 1, 60, 30, 4);
        box('#ffa13f', x + 1, 60, 30);
        box(ink, x + 4, 42, 24, 5);
        box('#ff9e32', x + 5, 43, 22, 2);
      }
      for (const x of [65, 182]) {
        for (let j = 0; j < 5; j++) {
          box('#784443', x - 8, 71 + j * 8, 1, 6);
          box(ivory, x - 7, 71 + j * 8, 1, 5);
          box('#874345', x + 7, 71 + j * 8, 1, 6);
        }
        box('#9e4d33', x - 4, 45, 8, 14);
        oval(ink, x, 52, 5);
        oval('#2e86a2', x, 52, 4);
        star(gold, x, 52, 2);
      }
      if (ready) {
        oval(ink, 124, 22, 14);
        oval('#da4f20', 124, 22, 12);
        oval(gold, 124, 22, 10);
        oval('#178ca9', 124, 22, 8);
        for (let i = -6; i <= 6; i++)
          box(ivory, 124 - Math.abs(6 - Math.abs(i)) * 0.5, 22 + i, 1 + 6 - Math.abs(i));
        flags(14, 30, 117, 27, 16, 19);
        flags(131, 27, 230, 30, 16, 19);
      } else {
        line('#492f42', 93, 29, 87, 81);
        line('#492f42', 153, 34, 157, 74);
        for (let j = 0; j < 3; j++) box('#b75835', 91 - j, 42 + j * 11, 5, 6);
        for (let i = 0; i < 18; i++) {
          const x = 94 + rng(62),
            y = 114 + rng(12),
            w = 4 + rng(5),
            h = 2 + rng(4);
          oval('#633144', x, y, w, h);
          oval('#d98b5a', x - 1, y - 1, w - 1, h - 1);
          box('#ffdc8e', x - 3, y - h, 3);
        }
      }
      for (const [x, c] of [
        [-4, '#e5432a'],
        [196, '#168b9f'],
      ]) {
        for (const u of [x + 8, x + 45]) {
          box(ink, u, 82, 5, 49);
          box('#9f5632', u + 1, 84, 3, 46);
        }
        for (let j = 0; j < 7; j++) {
          const col = j % 2 ? ivory : c;
          box(ink, x + j * 8, 72, 8, 18);
          box(col, x + j * 8, 73, 8, 14);
          oval(ink, x + 3 + j * 8, 88, 4, 5);
          oval(col, x + 3 + j * 8, 88, 4, 4);
        }
        box(ink, x + 3, 111, 50, 19);
        box('#aa5534', x + 4, 112, 48, 17);
        for (let i = 0; i < 6; i++) box('#e08739', x + 6 + i * 8, 114, 6, 14);
        box('#ffe291', x + 4, 112, 48, 2);
        if (ready)
          for (let i = 0; i < 32; i++) {
            const x1 = x + 6 + rng(44),
              y = 106 + rng(5);
            oval(ink, x1, y, 3);
            oval(pick([gold, '#f63732', '#9de335']), x1, y, 2);
            box(ivory, x1 - 1, y - 1);
          }
      }
      bush(65, 127, 11);
      bush(182, 127, 12);
      for (const u of [34, 208]) {
        box(ink, u - 10, 127, 19, 14);
        box('#d88a48', u - 9, 128, 17, 12);
        box('#754145', u - 7, 129, 13, 9);
        line('#f5ad56', u - 9, 128, u + 6, 138, 2);
        line('#f5ad56', u - 9, 138, u + 6, 128, 2);
        box('#ffcd73', u - 9, 128, 17);
        box('#ffcd73', u - 9, 138, 17);
      }
      for (let i = 0; i < 14; i++) {
        const u = 50 + rng(138);
        box('#bd8757', u, 128 + rng(18), 1 + rng(3));
      }
    }

    if (kind === 'lantern') {
      for (let x = 0; x < 80; x += 10) {
        cottage(x - 7, 96, 13);
        cottage(239 - x, 96, 12);
      }
      if (!ready)
        for (const x of [78, 170]) {
          line(deep, x, 130, 124, 68);
          line('#d28256', x, 130, 124, 72);
        }
      tree(7, 109, 35);
      tree(238, 111, 29);
      for (let i = 0; i < 8; i++) {
        const x = 5 + i * 34,
          y = 126 + rng(6);
        box(deep, x, y, 6, 22);
        box('#ab654d', x + 1, y, 2, 19);
        box('#f99754', x, y, 6);
      }
      box(deep, 0, 130, W, 16);
      for (let j = 0; j < 4; j++) {
        const y = 131 + j * 4;
        box('#6e3b51', 0, y, W, 3);
        for (let i = 0; i < 40; i++) box(pick(['#b15d3c', '#48213d', '#442346']), rng(W), y + rng(3), rng(13));
      }
      for (const x of [26, 216]) {
        box(deep, x, 31, 6, 103);
        box('#87403d', x + 2, 32, 3, 97);
        box('#ff9754', x + 2, 34, 1, 84);
        box('#f28a43', x - 2, 38, 10, 3);
        box(gold, x - 2, 38, 10);
        for (let j = 0; j < 6; j++) {
          const u = x === 26 ? x + 3 + j * 13 : x + 4 - j * 13,
            v = 39 + j * 7;
          if (j > 0) line(deep, u + (x === 26 ? -13 : 13), v - 7, u, v);
          nightlights.push([u, v + 6]);
        }
      }
      bush(4, 139, 18);
      bush(235, 144, 21);
      for (let i = 0; i < 100; i++) {
        const x = rng(W),
          y = 138 + rng(9);
        if (x < 63 || x > 177) box(pick(['#ff765f', '#ffb960', '#ccb5ff', '#ff59a8']), x, y, 2, 2);
      }
    }
    const lantern = night ? lanternPanel(ready) : null;
    return { image, waterGlow, nightlights, lantern };
  }

  function draw(g, kind, ready, t = 0) {
    const key = kind + (ready ? '+' : '-');
    if (!cache.has(key)) cache.set(key, plan(kind, ready));
    const { image, waterGlow, nightlights, lantern } = cache.get(key);
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(image, 0, 0);
    const { box, line, oval, glow, star } = brush(g);
    if (kind !== 'arch') {
      for (const [x, y, w, i] of waterGlow) {
        const water =
          kind === 'mill'
            ? y < 88
            : kind === 'bridge'
              ? x > 68 && x < 180 && y > 110
              : x > 77 && x < 171 && y < 122;
        if (water && sin(t * 2.5 + i) > 0.6)
          box(kind === 'lantern' ? '#7abbff88' : '#afffff9c', x + sin(t + i) * 2, y, 1 + floor(w * 0.55));
      }
    }
    if (kind === 'mill') {
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + (ready ? t * 0.58 : -0.07 * sin(t * 0.7)) + 0.69;
        const x = (r, b) => 112 + r * cos(a) - b * sin(a),
          y = (r, b) => 49 + r * sin(a) + b * cos(a);
        const r = ready ? 45 : [19, 42, 31, 43][i];
        line(ink, x(0, -1), y(0, -1), x(r, -1), y(r, -1), 4);
        line('#aa5331', x(0, 0), y(0, 0), x(r, 0), y(r, 0), 2);
        // Sample the sail in local coordinates at each destination pixel.
        // Independent rotated strokes otherwise leave holes at diagonal angles.
        const cs = cos(a),
          sn = sin(a);
        const xx = [x(13, 0), x(13, 6), x(r, 0), x(r, 13)],
          yy = [y(13, 0), y(13, 6), y(r, 0), y(r, 13)];
        const xMin = floor(Math.min(...xx)),
          xMax = round(Math.max(...xx)),
          yMax = round(Math.max(...yy));
        for (let py = floor(Math.min(...yy)); py <= yMax; py++)
          for (let px = xMin; px <= xMax; px++) {
            const u = round((px - 112) * cs + (py - 49) * sn),
              v = round((py - 49) * cs - (px - 112) * sn);
            const edge = 3 + round(u * 0.21);
            if (u < 13 || u > r || v < 1 || v > edge) continue;
            if (!ready && (i === 0 || i === 2 || ((u + v) % 31 < 5 && v > 2))) continue;
            const c =
              v === 1 || v === edge || u === r || u === 13
                ? ink
                : u % 7 === 0
                  ? '#b6773f'
                  : v === edge - 1
                    ? '#ffc866'
                    : ready
                      ? u > r - 6
                        ? '#ed543c'
                        : ivory
                      : '#c39c72';
            box(c, px, py);
          }
      }
      oval(ink, 112, 49, 7);
      oval('#91432e', 112, 49, 5);
      oval('#ffb737', 111, 48, 3);
      oval(ink, 112, 49, 1);
    }
    if (kind === 'bridge') {
      for (let i = 0; i < 13; i++) {
        const y = 78 + ((i * 3 + floor(t * 23)) % 20);
        const x = 112 + ((i * 7) % 15);
        if (!ready) box('#ecffff', x, y, 1, 3);
        if (i % 2 === 0) box('#fff', x, 103 + round(2 * sin(t * 4 + i)), 2);
      }
      if (ready) {
        const x = ((95 + t * 19) % 263) - 20;
        for (let i = 0; i < 2; i++) {
          const u = x - 19 * i;
          for (const j of [3, 11]) {
            oval(ink, u + j, 60, 3);
            oval('#a5a4cd', u + j, 60, 1);
          }
          for (let n = 0; n < 6; n++) {
            const v = u + 1 + n * 2,
              y = 50 + ((n * 5) % 3);
            oval(ink, v, y, 3);
            oval(i ? '#69e8fa' : '#ef8d37', v, y, 2);
            box(ivory, v - 1, y - 1);
          }
          box(ink, u - 2, 51, 19, 4);
          box('#d59346', u - 1, 52, 17, 2);
          box(ink, u, 54, 15, 5);
          box('#8e4640', u + 1, 55, 13, 3);
          box('#ffa43b', u + 2, 55, 8);
        }
        // The cars tuck under the stone portal on arrival.
        g.drawImage(image, 231, 18, 17, 54, 231, 18, 17, 54);
      }
    }
    if (kind === 'arch' && ready) {
      for (const x of [65, 182]) {
        const b = round(sin(t * 2 + x) * 1.7);
        line(ink, x, 68, x + b, 84);
        oval(ink, x + b, 84, 7, 9);
        oval('#fb4428', x + b, 84, 6, 8);
        oval('#ff9124', x + b - 2, 83, 3, 7);
        box('#ffdd46', x + b - 4, 78, 9);
        box('#ffdd46', x + b - 4, 90, 9);
        line('#e9492e', x + b, 94, x + b * 2, 99, 2);
      }
      for (let i = 0; i < 15; i++)
        box(
          pickColor(i),
          16 + ((i * 71 + round(t * 6)) % 220),
          9 + ((i * 23 + round(t * 11)) % 54),
          1 + (i % 2),
          2,
        );
    }
    if (kind !== 'lantern') {
      for (let i = 0; i < 3; i++) {
        const x = ((96 + 13 * i + t * 5) % 280) - 13,
          y = 9 + sin(i * 23 + t * 0.88) * 4 + i * 2;
        const h = 1 + sin(4 * t + i);
        line(ivory, x, y, x - 3, y - h);
        line(ivory, x, y, x + 3, y - h);
      }
    } else {
      for (const [x, y] of nightlights) {
        if (ready) {
          glow(x, y, 12, '#ff894338');
          oval('#e94929', x, y, 4, 5);
          oval('#ffcb53', x, y, 3, 4);
          box('#fff491', x - 1, y - 3, 2, 7);
        } else oval('#41204c', x, y, 4, 5);
        box(ink, x - 2, y + 5, 5);
      }
      // The procession's lantern is tied down while its torn panels are being sewn.
      const x = 124 + round(ready ? sin(t * 1.7) * 2 : 0),
        y = ready ? 44 + round(sin(t * 1.3) * 3) : 83;
      if (ready) {
        glow(x, y, 66, '#ff6c19df');
        for (let j = 0; j < 70; j++) {
          const v = j % 2 === 1 ? 1 : -1;
          const u = x + round((4 + ((j * 53) % 23)) * v + sin(t + j) * 2);
          const h = 137 - ((j * 13 + t * 9) % 44);
          box(j % 2 ? '#ffc65c' : '#ef7126', u, h, 1 + rngWidth(j));
        }
        for (let j = 0; j < 8; j++) {
          const u = 45 + ((j * 53 + round(t * 2)) % 156);
          if (Math.abs(u - 124) < 40) continue;
          const v = 80 - ((j * 47 + t * 6) % 90);
          glow(u, v, 10, '#ff991156');
          box('#ef4933', u - 2, v - 3, 5, 6);
          box('#ffd462', u - 1, v - 2, 3, 5);
          box(ivory, u, v + 2);
        }
      }
      g.drawImage(lantern, x - 32, y - 31);
      for (const q of [-1, 1]) {
        box(ink, x - 18, y + q * 31 - 2, 37, 6);
        box('#965136', x - 17, y + q * 31 - 1, 35, 3);
        if (ready) box('#ffe956', x - 17, y + q * 31 - 1, 35);
        line('#cf592e', x + q * 13, y + 34, x + q * (14 + sin(t * 2) * 3), y + 43, 2);
        box(gold, x + q * 13, y + 36, 2, 2);
      }
      if (ready) {
        oval('#f44323', x, y, 15);
        oval(gold, x, y, 13);
        for (let i = -10; i <= 10; i++) {
          const k = round(1 + 8 * (1 - Math.abs(i / 10)) ** 2);
          box('#fffed5', x - k, y + i, 2 * k + 1);
        }
        oval('#ffe573', x, y + 36, 4, 3);
        glow(x, y + 34, 20, '#ff922a99');
        star('#fff1ae', x + 27, y - 19, 2);
        star('#fff1ae', x - 34, y + 7, 2);
      }
    }
    g.restore();
  }
  function lanternPanel(ready) {
    const sprite = document.createElement('canvas');
    sprite.width = 65;
    sprite.height = 63;
    const { box } = brush(sprite.getContext('2d'));
    for (let j = -31; j <= 31; j++) {
      const half = round(32 - 16 * (j / 31) ** 2);
      for (let a = -half; a <= half; a++) {
        const f = Math.abs(a) / half;
        const rim = Math.abs(a) > half - 2,
          rib = f < 0.02 || Math.abs(f - 0.58) < 0.023;
        if (!ready && !rim && !rib && ((a > 4 && absGap(a, j)) || (a < -7 && j > 6 + sin(a) * 3))) continue;
        let c = ready ? (f > 0.6 ? '#fc5b34' : f > 0.25 ? '#ffac2d' : '#ffdd5a') : f > 0.6 ? '#512654' : '#834353';
        if (Math.abs(j) === 26 || Math.abs(j) === 29) c = ready ? '#ffe789' : '#a36c45';
        if (ready && f > 0.78 && f < 0.9 && Math.abs(j) < 12) c = '#ff8c3a';
        if (rib) c = ready ? '#ee6731' : '#b16650';
        if (rim) c = ink;
        box(c, 32 + a, 31 + j);
      }
    }
    return sprite;
  }
  function pickColor(i) {
    return [gold, '#00b995', '#ffa293', '#fff2a3'][i % 4];
  }
  function rngWidth(i) {
    return (i * 7) % 4;
  }
  function absGap(x, y) {
    return Math.abs(y + 12) < 10 + Math.sin(x) * 3 && x + y < 9;
  }
  window.WorkshopArt = { draw };
})();
