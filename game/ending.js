// Bellport, after the storm. Two hand-painted canvas planes enclose the bay.
(() => {
  'use strict';
  const W = 480,
    H = 200,
    horizon = 120,
    lanternX = 391,
    lanternY = 38;
  const round = Math.round,
    tau = Math.PI * 2;
  const ink = '#090f34',
    light = '#fff5af';
  function sheet() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    return canvas;
  }
  function pixel(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function oval(g, c, x, y, r, s = r) {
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
  function wash(g, from, to, colors) {
    const grad = g.createLinearGradient(0, from, 0, to);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    pixel(g, grad, 0, from, W, to - from);
  }
  function glint(g, x, y, r, color) {
    pixel(g, color, x - r, y, 2 * r + 1);
    pixel(g, color, x, y - r, 1, 2 * r + 1);
    pixel(g, '#fffde4', x, y);
  }

  function paintBay() {
    const back = sheet(),
      headland = sheet();
    const stars = [],
      ripples = [],
      fireflies = [];
    let g = back.getContext('2d'),
      seed = 9512;
    const pick = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const choose = (list) => list[pick(list.length)];
    const dot = (...args) => pixel(g, ...args);

    wash(g, 0, horizon, ['#060b35', '#091654', '#101e73', '#123b91', '#1085be']);
    glow(g, 100, 41, 49, '#3cb1ff55');
    // A diagonal stream of fine stars and a warm crescent.
    for (let i = 0; i < 1150; i++) {
      const x = pick(360),
        y = 102 - 0.41 * x + (pick(29) - pick(29));
      dot(choose(['#aaaaef38', '#4fb4fa6a', '#53f4fa69', '#6118eb66']), x, y);
    }
    for (let i = 0; i < 285; i++) {
      const x = pick(W),
        y = pick(103);
      dot(choose(['#a3d9ff', '#a6b0f8', '#5d80d7', '#b3e9e0']), x, y);
      if (i % 5 === 0) stars.push([x, y, pick(68)]);
      if (i % 10 === 0) glint(g, x, y, 1, '#b2e7ff');
    }
    glow(g, 99, 41, 24, '#fbc27468');
    for (let y = -13; y <= 13; y++) {
      for (let x = -13; x <= 13; x++) {
        if (x * x + y * y <= 164 && (x + 5) ** 2 + (y + 3) ** 2 > 150) {
          dot(x * x + y * y > 140 ? '#ffd587' : '#fffad2', 99 + x, 41 + y);
        }
      }
    }
    // Stacked cumulus contours. The moon strikes their upper-left edges.
    function cloud(x, y, r) {
      oval(g, '#2492ce', x - 1, y - 1, r, r);
      oval(g, '#15559f', x, y, r, r);
      oval(g, '#143985', x + 2, y + 2, r - 1, r - 1);
      oval(g, '#0e2468', x + 3, y + 5, r - 2, r - 2);
      if (r > 8) {
        for (let j = 0; j < 8; j++) {
          const a = 3.1 + j * 0.28;
          const u = round(x + Math.cos(a) * (r - 1));
          const v = round(y + Math.sin(a) * (r - 1));
          const s = Math.max(2, round(r * (0.18 + 0.064 * Math.cos(a * 13))));
          oval(g, '#238dca', u - 1, v - 1, s);
          oval(g, '#1657a1', u, v, s);
          oval(g, '#16377e', u + 1, v + 1, s - 1);
          dot('#4fccec', u - 2, v - s, 2);
        }
      }
      for (let j = 0; j < 6; j++) {
        const a = pick(r) - r,
          b = round(Math.sqrt(r * r - a * a));
        dot('#49c4ec', x + a - 2, y - b, pick(3) + 1);
      }
    }
    for (let i = 0; i < 40; i++) cloud(4 + i * 13, 117 + pick(4), 4 + pick(8));
    for (let i = 0; i < 22; i++) {
      const x = 230 + i * 13;
      cloud(x, Math.min(118, 65 + Math.abs(x - 366) * 0.45) + pick(9), 10 + pick(16));
    }
    for (let i = 0; i < 17; i++) {
      const x = 263 + i * 15;
      cloud(x, Math.min(118, 92 + Math.abs(x - 396) * 0.34) + pick(8), 10 + pick(13));
    }
    for (let i = 0; i < 42; i++) {
      const x = 252 + pick(232);
      cloud(x, Math.min(120, 81 + Math.abs(x - 366) * 0.38) + pick(17), 4 + pick(6));
    }
    for (let x = 0; x < W; x++) {
      const y = round(111 + 4 * Math.sin(x * 0.052) + 3 * Math.cos(x * 0.092) + pick(2));
      dot('#125299', x, y, 1, 121 - y);
      const front = round(114 + 3 * Math.sin(x * 0.075) + 2 * Math.cos(x * 0.12) + pick(2));
      dot('#112e69', x, front, 1, 121 - front);
      if (pick(8) === 0) dot('#fbe58d', x, front + 1, 1 + pick(2));
    }
    for (let j = 0; j < 11; j++) {
      const x = 25 + j * 5;
      const y = 113 + round(2 * Math.sin(1.23 * j));
      dot('#0d2159', x, y, 6, horizon - y);
      dot('#151b54', x + 1, y - 1, 4);
      dot('#e4a376', x + 1, y + 1);
      dot('#ffe6a6', x + 3, y + 2);
    }

    wash(g, horizon, H, ['#06235f', '#052060', '#034986', '#087e9c']);
    for (let y = horizon; y < H; y++) {
      const w = 3 + Math.floor((y - horizon) / 14);
      for (let j = 0; j < 28; j++) {
        const x = pick(W);
        dot(choose(['#3ecde451', '#072459aa', '#a6f4ff46', '#0066bd92', '#0415459c']), x, y, w + pick(14));
      }
      // Two broken columns of light, one lunar and one from the town.
      for (const [cx, colors] of [
        [100, ['#9ffcff', '#19b6ef', '#a7e3cc', '#ffedc2']],
        [337, ['#ff9626', '#d97749', '#ffdd7d', '#fff387']],
      ]) {
        const spread = w * 4;
        for (let j = 0; j < 6; j++) {
          const x = cx + pick(spread) - pick(spread);
          const color = colors[pick(4)];
          if (pick(3)) dot(color + '83', x, y, 1 + pick(6));
          if (j === 0) ripples.push([x, y, w, color, pick(33)]);
        }
      }
      for (let j = 0; j < 4; j++) ripples.push([pick(W), y, w, '#42c0eb', pick(30)]);
    }

    g = headland.getContext('2d');
    function leaves(x, y, r) {
      oval(g, '#061c37', x, y, r, Math.max(2, r - 1));
      oval(g, '#0e4c42', x - 1, y - 1, r - 1, Math.max(1, r - 2));
      oval(g, '#128457', x - 2, y - 2, r - 2, Math.max(1, r - 3));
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
      oval(g, '#08162ed9', x + Math.floor(w * 0.54), y + 1, Math.floor(w * 0.56), 2);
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
    for (let j = 0; j < 22; j++) {
      const x = 253 + pick(227);
      fireflies.push([x, round(101 + Math.abs(x - 385) * 0.33 + pick(34)), pick(42)]);
    }
    return { back, headland, stars, ripples, fireflies };
  }

  // Staggered courses keep all thirteen sails visible at the quay.
  const fleet = [
    [30, 129, 210, 6],
    [116, 130, 238, 7],
    [204, 132, 265, 8],
    [76, 145, 183, 9],
    [159, 144, 224, 10],
    [247, 146, 269, 10],
    [13, 164, 166, 12],
    [101, 161, 209, 12],
    [192, 162, 255, 13],
    [274, 162, 299, 14],
    [48, 187, 229, 16],
    [141, 184, 276, 16],
    [235, 190, 336, 20],
  ];
  function sail(g, course, t, i, still) {
    const [start, y0, finish, h] = course;
    const progress = still ? 0.12 : Math.min(1, t / (17 + (i % 4)));
    const x = round(start + (finish - start) * (1 - (1 - progress) ** 1.65));
    const y = y0 + round(Math.sin(2.3 * t + i * 1.73));
    const r = round(h * 0.7);
    const d = (...args) => pixel(g, ...args);
    for (let j = 0; j < 5; j++) {
      const shift = round(3 * Math.sin(t * 4 + j * 4));
      d('#75f6ff86', x - r - j + shift, y + j + 1, r);
      d('#ffdf7eb6', x + shift, y + j + 2, Math.max(1, r - j - 2));
      d('#fffeee64', x - j + shift, y + j + 2, 2);
    }
    d(ink, x - r, y - 3, r * 2, 3);
    d(i % 4 === 1 ? '#12b8bb' : '#fc7043', x - r + 1, y - 3, 2 * r - 2, 1);
    d('#f7ffc2', x - r, y - 4, 2 * r, 1);
    d('#060e30', x - r, y - 2, 2, 2);
    d('#060e30', x + r - 2, y - 2, 2, 2);
    d('#fffbd1', x + r, y - 4, 1, 1);
    d('#562b45', x - 1, y - h - 4, 1, h);
    d('#ff5a43', x - 4, y - h - 5, 4);
    for (let j = 1; j < h; j++) {
      const w = round(((r - 1) * j) / h);
      d('#94caf0', x - w - 1, y - h - 4 + j, w);
      d('#edfaff', x - w - 1, y - h - 4 + j, Math.max(1, w - 2));
      if (j === h - 1) d('#4279b5', x - w - 1, y - h - 4 + j, w);
      const short = round(w * 0.76);
      if (j > 1) d('#fff8d1', x + 1, y - h - 4 + j, Math.max(1, short));
      if (j > 4) d('#ffcb87', x + short, y - h - 4 + j);
    }
    d('#ffd94f', x, y - 5, 2, 2);
    d('#b6f8ff', x - r + 1, y, 2 * r - 2);
  }

  function burst(g, x, y, r, age, seed) {
    if (age < 0 || age > 1.8) return;
    const spread = 1 - Math.exp(-age * 2.1);
    g.globalAlpha = Math.min(1, (1.8 - age) * 1.6);
    if (age < 1) {
      g.globalAlpha = 1 - age;
      glow(g, x, y, r, '#ffa131bd');
      g.globalAlpha = 1;
    }
    for (let i = 0; i < 32; i++) {
      const angle = (i * tau) / 32 + seed;
      const speed = (i % 3 === 0 ? 0.65 : 1) * r;
      const nx = Math.cos(angle) * speed,
        ny = Math.sin(angle) * speed;
      const height = y + age * age * 5;
      const px = x + nx * spread,
        py = height + ny * spread;
      const lit = (i + Math.floor(age * 14)) % 3;
      for (let j = 1; j <= 5; j++) {
        const tail = spread * (1 - j * 0.083);
        pixel(g, j < 3 ? '#ffb943bb' : '#ff954774', x + nx * tail, height + ny * tail - j * 0.42);
      }
      if (lit === 0 && i % 4 === 0 && age < 1.1) glint(g, px, py, 1, '#ffde60');
      else pixel(g, lit === 1 ? '#ffb546' : light, px, py);
    }
    g.globalAlpha = 1;
  }

  function paint(g, art, t, still, events) {
    const tick = Math.floor(t * 12);
    g.drawImage(art.back, 0, 0);
    for (const [x, y, n] of art.stars) {
      if ((tick + n) % 40 < 3) glint(g, x, y, 1, '#aaddff');
    }
    for (const [x, y, w, color, n] of art.ripples) {
      const phase = (tick + n) % 19;
      if (phase > w) continue;
      pixel(g, color, x + phase, y, Math.max(1, w - phase));
    }
    // The lens sweeps a slowly widening fan across the night sky.
    const reach = 160 + 58 * Math.cos(t * 0.66),
      tilt = -0.08 + 0.21 * Math.sin(0.72 * t);
    const strength = 0.68 + 0.32 * Math.min(1, t * 0.65);
    const beam = g.createLinearGradient(lanternX - reach, 0, lanternX, 0);
    beam.addColorStop(0, '#ffc45800');
    beam.addColorStop(1, '#ffc95e80');
    g.globalAlpha = strength;
    for (let j = 0; j < reach; j++) {
      const height = 3 + Math.floor(j * 0.107);
      pixel(g, beam, lanternX - j, lanternY + tilt * j - height, 1, height * 2);
    }
    g.globalAlpha = 1;
    burst(g, 191, 45, 29, (t + 0.48) % 7.5, 0);
    burst(g, 239, 30, 16, (t + 0.3) % 7.5, 1);
    burst(g, 262, 70, 19, (t + 4.8) % 7.5, 2);
    burst(g, 48, 72, 16, (t + 2.8) % 7.5, 3);
    for (const event of events) burst(g, event.x, event.y, 22, t - event.time + 0.1, event.x);
    g.drawImage(art.headland, 0, 0);
    for (const [x, y, n] of art.fireflies) {
      if ((n + tick) % 42 < 14) pixel(g, '#fff696', x + Math.sin(t + n) * 2, y + Math.cos(t + n) * 2);
    }
    const flare = strength * (0.8 + 0.2 * Math.cos(0.66 * t));
    g.globalAlpha = flare;
    glow(g, lanternX, lanternY, 43, '#ffa117bd');
    glow(g, lanternX, lanternY, 22, '#ffe355de');
    pixel(g, '#ffec90aa', lanternX - 31, lanternY, 62);
    pixel(g, '#ffffdf', lanternX - 4, lanternY - 2, 9, 5);
    g.globalAlpha = 1;
    fleet.forEach((course, i) => sail(g, course, t, i, still));
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let landscape;
  window.Homecoming = class Homecoming {
    constructor(canvas, { motion = () => !reduced.matches } = {}) {
      canvas.width = W;
      canvas.height = H;
      const g = canvas.getContext('2d', { alpha: false });
      g.imageSmoothingEnabled = false;
      landscape ??= paintBay();
      const events = [];
      let t = 0,
        previous = performance.now(),
        still = false,
        last = -1;
      this.canvas = canvas;
      canvas.tabIndex = 0;
      canvas.setAttribute('role', 'button');
      canvas.setAttribute('aria-label', window.site?.t?.('在夜空放烟花', 'Light a firework') || 'Light a firework');
      this.celebrate = (e) => {
        const box = canvas.getBoundingClientRect();
        const x = e.detail ? ((e.clientX - box.left) * W) / box.width : 207;
        const y = Math.min(x > 315 ? 55 : 95, e.detail ? ((e.clientY - box.top) * H) / box.height : 43);
        if (motion()) {
          if (events.length >= 5) events.shift();
          events.push({ x, y, time: t });
        } else {
          paint(g, landscape, 0, true, []);
          burst(g, x, y, 22, 0.65, x);
        }
        window.IslandTrips?.award?.('beacon-8');
      };
      this.celebrateKey = (event) => {
        if (event.repeat || !['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        canvas.click();
      };
      canvas.addEventListener('click', this.celebrate);
      canvas.addEventListener('keydown', this.celebrateKey);
      const frame = (now) => {
        const freeze = !motion();
        if (!freeze && !document.hidden) t += Math.max(0, Math.min(0.1, (now - previous) / 1000));
        previous = now;
        const step = Math.floor(t * 24);
        if (step !== last || freeze !== still) {
          still = freeze;
          last = step;
          while (events.length && t - events[0].time > 1.8) events.shift();
          paint(g, landscape, freeze ? 0 : t, freeze, freeze ? [] : events);
        }
        this.frame = requestAnimationFrame(frame);
      };
      frame(previous);
    }
    destroy() {
      cancelAnimationFrame(this.frame);
      this.canvas.removeEventListener('click', this.celebrate);
      this.canvas.removeEventListener('keydown', this.celebrateKey);
    }
  };
})();
