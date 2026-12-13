// Bellport, last broadcast before the evening tide.
// All coordinates live on a 320 × 180 pixel grid.
(() => {
  'use strict';
  const ink = '#18172f',
    dark = '#312440',
    wood = '#713c42',
    oak = '#a3553b';
  const amber = '#ffb252',
    gold = '#ffdf79',
    cream = '#fff5ba';
  const round = Math.round;
  function layer() {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    return canvas.getContext('2d');
  }
  function p(g, color, x, y, w = 1, h = 1) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function oval(g, c, x, y, r, s = r) {
    for (let i = -s; i <= s; i++) {
      const a = round(r * Math.sqrt(1 - (i * i) / (s * s)));
      p(g, c, x - a, y + i, a * 2 + 1);
    }
  }
  function line(g, c, x, y, u, v, width = 1) {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= n; i++) p(g, c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, width, width);
  }
  function glow(g, c, x, y, r) {
    const wash = g.createRadialGradient(x, y, 0, x, y, r);
    wash.addColorStop(0, c + 'ca');
    wash.addColorStop(0.4, c + '57');
    wash.addColorStop(1, c + '00');
    p(g, wash, x - r, y - r, r * 2, r * 2);
  }
  function gradient(g, colors, start, end) {
    const wash = g.createLinearGradient(0, start, 0, end);
    colors.forEach((c, i) => wash.addColorStop(i / (colors.length - 1), c));
    p(g, wash, 0, start, 320, end - start);
  }
  let seed = 534;
  const pick = (n) => (seed = (16807 * seed) % 2147483647) % n;
  const choose = (list) => list[pick(list.length)];

  function view(g) {
    gradient(g, ['#46357c', '#8f518e', '#fc7881', '#ffa563', '#ffdc78'], 0, 68);
    for (let i = 0; i < 70; i++) p(g, '#ffe6b793', 65 + pick(194), pick(37));
    for (const [cx, y, len] of [
      [66, 48, 57],
      [116, 33, 39],
      [50, 30, 40],
      [170, 26, 78],
      [205, 51, 78],
      [225, 39, 59],
    ]) {
      for (let i = 0; i < len; i += 3) {
        const h = round(4 + 5 * Math.sin((i / len) * 3) + pick(4));
        oval(g, '#ffa277', cx + i, y - h / 2, 4, round(h / 2));
        oval(g, '#d96682', cx + i - 1, y - h / 2 - 1, 5, round(h / 2));
        p(g, '#f88378', cx + i, y - pick(4), pick(11) + 1);
      }
      p(g, '#ffd07a', cx + 4, y + 2, len - 9);
    }
    glow(g, amber, 154, 55, 61);
    glow(g, gold, 154, 55, 35);
    oval(g, cream, 154, 55, 11);
    for (const [x, y, w] of [
      [134, 52, 13],
      [155, 60, 20],
      [126, 64, 27],
      [172, 54, 20],
      [144, 62, 14],
    ]) {
      p(g, '#ffc761', x, y, w);
    }
    for (let i = 0; i < 215; i++) {
      const x = i + 54;
      const h = Math.max(0, round(2 + 2 * Math.sin(x / 4) + 0.12 * Math.abs(x - 151) - 5 + pick(2)));
      if (h) p(g, '#aa5885', x, 68 - h, 1, h);
    }
    gradient(g, ['#ff9972', '#b35a87', '#654a82', '#333467'], 68, 123);
    for (let i = 0; i < 550; i++) {
      const x = 57 + pick(209),
        y = 68 + pick(45);
      p(g, choose(['#ffbe735c', '#fd83939c', '#653d814d', '#45235c57']), x, y, 1 + pick(9));
    }
    for (let i = 0; i < 160; i++) {
      const y = 68 + pick(41),
        x = 154 + pick(18) - pick(18) - 3;
      p(g, choose(['#ffe888', '#ffbe65', '#ff945a', '#fff9b4']), x, y, 1 + pick(9));
    }
    for (const [x, y] of [
      [178, 41],
      [189, 36],
      [184, 46],
    ]) {
      p(g, '#643963', x - 3, y - 1, 2);
      p(g, '#643963', x - 1, y, 3);
      p(g, '#643963', x + 2, y - 1, 2);
    }
    // The cliff, pines, and a lighthouse at the harbor entrance.
    for (let x = 190; x < 269; x++) {
      const h = round(6 + 9 * Math.sin((x - 190) * 0.028) + 4 * Math.sin(x * 0.066) + pick(3));
      p(g, '#55345e', x, 89 - h, 1, h);
      p(g, '#692f59', x, 89 - h, 1, pick(6) + 1);
      p(g, '#e28351', x, 89 - h, 1, 1);
      if (pick(3) === 1) p(g, '#ffb358', x, 89 + pick(5), 3);
    }
    for (let i = 0; i < 70; i++) {
      const x = 193 + pick(66),
        y = round(81 + pick(7) - Math.min((x - 194) / 4, 6));
      p(g, choose(['#6e3b60', '#432e54', '#93455a']), x, y, pick(5) + 2, 1 + pick(2));
      if (i % 5 === 0) p(g, '#f67a46', x, y, 3);
    }
    for (let x = 197; x < 268; x += 5) {
      const h = pick(11) + 3;
      for (let y = 0; y < h; y++) {
        const w = 1 + Math.floor(y / 4);
        p(g, '#352552', x - w, 74 - h + y, w * 2 + 1);
        p(g, '#9c485f', x - w, 74 - h + y);
      }
    }
    p(g, ink, 232, 65, 14, 10);
    p(g, '#b9543d', 233, 66, 12, 6);
    p(g, cream, 235, 68, 2, 3);
    p(g, gold, 241, 68, 2, 3);
    for (let i = 0; i < 6; i++) p(g, i < 5 ? '#d95340' : ink, 233 - i, 60 + i, 10 + 2 * i);
    for (let i = 0; i < 34; i++) {
      const r = 5 + Math.floor(i / 13),
        red = i >= 12 && i < 21;
      p(g, ink, 223 - r, 40 + i, r * 2 + 1);
      p(g, red ? '#94243c' : '#9a6590', 224 - r, 40 + i, r * 2 - 1);
      p(g, red ? '#eb5638' : '#ffbd76', 224 - r, 40 + i, r);
      p(g, red ? '#ffa349' : cream, 224 - r, 40 + i, 2);
    }
    p(g, ink, 214, 39, 19, 3);
    p(g, ink, 216, 30, 15, 10);
    p(g, amber, 217, 31, 13, 7);
    p(g, gold, 218, 32, 10, 6);
    p(g, cream, 220, 32, 5, 5);
    for (let i = 0; i < 5; i++) p(g, ink, 215 + 4 * i, 36, 1, 4);
    p(g, ink, 214, 36, 19);
    p(g, ink, 223, 21, 1, 5);
    for (let i = 0; i < 6; i++) {
      p(g, ink, 222 - 1.35 * i, 24 + i, 3 + 2.7 * i);
      p(g, '#db4132', 223 - 1.35 * i, 24 + i, 1 + i * 2);
      p(g, amber, 223 - 1.35 * i, 24 + i, 1);
    }
    for (const y of [46, 56, 67]) {
      p(g, ink, 221, y, 4, 5);
      p(g, gold, 222, y + 1, 2, 3);
      p(g, '#5e3147', 220, y + 5, 6);
    }
    glow(g, amber, 223, 34, 17);
  }

  function record(g, x, y, r, label) {
    oval(g, ink, x, y, r);
    for (let a = r - 1; a >= 4; a -= 2) oval(g, a % 4 > 1 ? '#2c2641' : '#3e3551', x, y, a);
    for (let i = -r + 1; i < r; i++) {
      if (Math.abs(i) < 3) continue;
      p(g, '#6f5571', x + i / 3, y + i, 1 + Math.abs(i) / 4);
    }
    oval(g, ink, x, y, round(r * 0.46));
    oval(g, label, x, y, round(r * 0.4));
    oval(g, ink, x, y, 1);
  }
  function foliage(g, x, y, count) {
    for (let i = 0; i < count; i++) {
      x += pick(5) - 2;
      const sign = i % 2 ? 1 : -1;
      line(g, '#123443', x, y, x + sign * 5, y + 4, 2);
      oval(g, '#122039', x + sign * 6, y + 6, 4, 5);
      oval(g, '#095353', x + sign * 6, y + 5, 3, 4);
      oval(g, '#0e8c6b', x + sign * 5, y + 4, 2, 3);
      line(g, '#adcc66', x + sign * 4, y + 1, x + sign * 7, y + 5);
      p(g, '#ffde73', x + sign * 6, y + 1, 2);
      p(g, '#123443', x, y, 1, 7);
      y += 5;
    }
  }
  function panel(g, x, y, w, h) {
    p(g, ink, x, y, w, h);
    p(g, wood, x + 1, y + 1, w - 3, h - 3);
    p(g, oak, x + 2, y + 1, 2, h - 3);
    p(g, '#ca7442', x + 1, y + 1, w - 2);
  }
  const lights = [];
  function studio(g) {
    p(g, dark, 0, 0, 70, 145);
    p(g, dark, 262, 0, 60, 145);
    for (let i = 0; i < 26; i++) {
      const x = pick(2) ? pick(68) : 262 + pick(59),
        y = pick(132);
      p(g, '#492941', x, y, pick(10) + 3, 2);
    }
    for (const x of [61, 257]) {
      panel(g, x, 0, 11, 128);
      p(g, amber, x + (x === 61 ? 10 : 0), 0, 1, 128);
    }
    panel(g, 60, -4, 207, 12);
    panel(g, 67, 106, 196, 11);
    p(g, '#ffbe61', 72, 106, 185, 2);
    panel(g, 71, 117, 185, 20);
    for (let i = 0; i < 19; i++) {
      const x = pick(2) ? pick(53) : 272 + pick(31),
        y = pick(35) + 86;
      const c = choose(['#965443', '#d46642', '#344669', '#97517a', '#e0a764']);
      p(g, ink, x - 1, y - 1, 6, 129 - y);
      p(g, c, x, y, 4, 126 - y);
      p(g, dark, x, y + 4, 4, 3);
      p(g, amber, x, y + 4, 4);
    }
    record(g, 27, 33, 19, '#d4473d');
    record(g, 295, 72, 21, '#ff983d');
    panel(g, -4, 80, 67, 6);
    panel(g, 266, 94, 57, 7);
    panel(g, 269, 43, 56, 8);
    for (let x = 270; x < 315; x += 5) {
      const y = 10 + pick(12);
      p(g, choose(['#35616b', '#ae5840', '#705178', '#d48942']), x, y, 4, 43 - y);
      p(g, ink, x, y + 5, 4, 3);
      p(g, gold, x + 1, y + 5, 2);
    }
    // A loose strand of small glowing bulbs across the woodwork.
    for (let x = 54; x <= 263; x++) {
      const y = 9 + 9 * Math.sin(((x - 54) / 209) * Math.PI);
      p(g, ink, x, y);
      if ((x - 57) % 18 === 0) {
        p(g, ink, x - 1, y, 3, 4);
        oval(g, amber, x, round(y) + 5, 2);
        p(g, cream, x - 1, y + 4, 2, 2);
        glow(g, amber, x, y + 5, 10);
        lights.push([x, round(y) + 5]);
      }
    }
    for (const args of [
      [73, -8, 10],
      [60, -7, 14],
      [92, -10, 6],
      [249, -6, 7],
      [275, -6, 11],
      [306, -5, 7],
    ])
      foliage(g, ...args);

    // Hanging brass lampshade.
    p(g, ink, 45, 0, 2, 50);
    p(g, '#dd854d', 45, 2, 1, 48);
    p(g, ink, 41, 45, 10, 8);
    p(g, amber, 43, 46, 6, 5);
    for (let y = 0; y < 10; y++) {
      p(g, ink, 40 - y, 50 + y, 13 + y * 2);
      p(g, '#b84539', 41 - y, 51 + y, 11 + y * 2);
      p(g, '#f07134', 43 - y, 51 + y, y + 2);
      p(g, amber, 45 - y, 51 + y, 2);
    }
    p(g, ink, 30, 60, 33, 3);
    p(g, gold, 32, 61, 29, 2);
    oval(g, cream, 46, 63, 4, 3);
    g.globalAlpha = 0.64;
    glow(g, amber, 46, 63, 30);
    glow(g, '#ff8921', 47, 69, 46);
    g.globalAlpha = 1;
    p(g, cream, 44, 63, 5, 2);
    // Wooden desk.
    gradient(g, ['#a95437', '#d68943', '#99523a', '#46273b'], 131, 180);
    for (let i = 0; i < 137; i++) {
      p(g, choose(['#64324271', '#4c243735', '#ffb45e71']), pick(320), 132 + pick(48), 2 + pick(28));
    }
    for (let y = 133; y < 180; y += 11) p(g, '#51273aa8', 0, y, 320, 1);
  }

  function bird(g) {
    // Headphones sit behind the far side of the crown.
    const teal = '#006777',
      mid = '#00b492',
      bright = '#32e6aa',
      jade = '#a0efac';
    oval(g, ink, 91, 90, 34, 33);
    oval(g, '#54364c', 91, 90, 32, 31);
    oval(g, amber, 91, 90, 31, 30);
    g.globalCompositeOperation = 'destination-out';
    oval(g, ink, 91, 91, 29, 28);
    p(g, ink, 56, 82, 72, 45);
    g.globalCompositeOperation = 'source-over';
    // The far earpad disappears behind the head.
    oval(g, ink, 116, 84, 7, 8);
    oval(g, '#c35734', 118, 83, 4, 7);
    for (const [x, y] of [
      [54, 143],
      [63, 145],
    ]) {
      line(g, ink, x, y, 76, 132, 5);
      line(g, teal, x + 1, y + 1, 77, 133, 3);
      line(g, bright, x + 2, y + 1, 78, 133);
    }
    for (const x of [90, 102]) {
      p(g, ink, x, 141, 10, 6);
      p(g, amber, x + 2, 142, 7, 4);
      p(g, gold, x + 6, 144, 3);
    }
    oval(g, ink, 92, 128, 24, 18);
    oval(g, teal, 92, 128, 22, 17);
    oval(g, mid, 95, 126, 20, 16);
    oval(g, '#e28950', 102, 128, 14, 16);
    oval(g, '#fff1bc', 103, 126, 13, 15);
    // Ruby scarf and its shadow.
    line(g, ink, 83, 112, 62, 124, 9);
    line(g, '#9e2742', 82, 112, 63, 125, 7);
    line(g, '#ff5035', 80, 113, 63, 124, 3);
    oval(g, ink, 95, 114, 23, 8);
    oval(g, '#b32239', 95, 114, 22, 7);
    oval(g, '#f34a2a', 92, 113, 24, 5);
    p(g, '#ff9051', 101, 116, 10, 1);
    oval(g, ink, 81, 117, 6);
    oval(g, '#b22139', 81, 117, 5);
    oval(g, '#f44428', 82, 115, 4, 3);
    p(g, '#ff9459', 82, 113, 3);

    oval(g, ink, 95, 89, 26, 24);
    oval(g, teal, 95, 89, 24, 23);
    oval(g, mid, 97, 87, 23, 21);
    oval(g, bright, 100, 85, 20, 18);
    oval(g, jade, 104, 83, 15, 15);
    oval(g, bright, 99, 87, 19, 17);
    oval(g, mid, 95, 90, 20, 17);
    for (const [x, y, w] of [
      [86, 75, 6],
      [94, 71, 4],
      [96, 75, 8],
      [109, 75, 3],
      [106, 78, 4],
      [100, 81, 3],
      [91, 79, 5],
    ]) {
      p(g, bright, x, y, w, 2);
      p(g, jade, x + 1, y, w - 2);
    }
    for (const [x, y] of [
      [89, 62],
      [80, 67],
      [74, 71],
    ]) {
      line(g, ink, x, y, x + 10, y + 6, 5);
      line(g, bright, x + 1, y + 1, x + 10, y + 6, 3);
      line(g, jade, x + 1, y + 1, x + 6, y + 4);
    }
    // Bright face and eye, with a tiny sun reflection.
    oval(g, '#ffb875', 106, 100, 12, 11);
    oval(g, '#fff0bb', 109, 99, 11, 10);
    oval(g, '#fff6c9', 113, 95, 7, 10);
    oval(g, '#ffe29e', 97, 100, 9, 7);
    oval(g, '#fff6c9', 98, 99, 8, 6);
    p(g, '#fa7954', 94, 98, 7, 2);
    p(g, '#ff9470', 96, 100, 3, 1);
    oval(g, ink, 107, 91, 5, 7);
    p(g, ink, 106, 84, 7, 2);
    oval(g, '#18475c', 107, 94, 3, 2);
    p(g, '#19b5ad', 106, 95, 4, 1);
    p(g, '#ffffff', 105, 86, 3, 3);
    p(g, '#ffffff', 109, 90, 1, 1);
    // Beak.
    for (let i = 0; i < 9; i++) {
      const w = round(13 - Math.abs(i - 4) * 2);
      p(g, ink, 117, 91 + i, w);
      if (i > 0 && i < 8) p(g, i <= 4 ? gold : '#ed7428', 118, 91 + i, w - 3);
    }
    p(g, cream, 120, 93, 4);
    p(g, ink, 118, 96, 10);
    // Deep navy leather pads, gilt brass covers, teal jewel.
    oval(g, ink, 72, 92, 15, 16);
    oval(g, '#543652', 72, 92, 13, 14);
    oval(g, '#27233e', 70, 92, 12, 14);
    oval(g, ink, 67, 92, 11, 12);
    oval(g, '#ab5338', 67, 92, 10, 11);
    oval(g, gold, 66, 91, 9, 10);
    oval(g, amber, 66, 92, 9, 9);
    oval(g, '#723337', 66, 92, 7, 8);
    oval(g, ink, 66, 92, 6, 7);
    p(g, '#50516c', 62, 88, 3, 2);
    for (let y = -4; y <= 4; y++) {
      const w = 3 - Math.floor(Math.abs(y) * 0.75);
      p(g, bright, 66 - w, 92 + y, 1 + 2 * w);
    }
    p(g, cream, 65, 91, 2, 2);
    p(g, ink, 58, 75, 8, 7);
    p(g, amber, 59, 76, 6, 4);
    p(g, gold, 59, 76, 2, 4);
    // Wing resting on the console.
    oval(g, ink, 83, 132, 13, 10);
    oval(g, teal, 83, 132, 12, 8);
    oval(g, mid, 85, 130, 10, 7);
    p(g, bright, 87, 124, 5, 2);
    for (let i = 0; i < 3; i++) {
      line(g, teal, 82 + i * 4, 135, 86 + i * 4, 131);
      p(g, bright, 83 + i * 4, 133, 2);
    }
  }

  function dial(g, x, y, r = 5) {
    oval(g, ink, x, y, r);
    oval(g, '#82504b', x, y - 1, r - 1);
    oval(g, amber, x, y - 2, r - 2);
    oval(g, '#77343a', x, y - 1, r - 3);
    p(g, cream, x - 1, y - r, 1, 3);
  }
  function radio(g) {
    oval(g, '#411b32c8', 215, 145, 66, 6);
    p(g, ink, 170, 91, 102, 51);
    p(g, ink, 165, 96, 112, 44);
    p(g, ink, 168, 93, 107, 50);
    p(g, ink, 173, 140, 9, 6);
    p(g, ink, 259, 140, 9, 6);
    p(g, '#7a3430', 167, 97, 108, 42);
    p(g, '#a94e30', 170, 95, 102, 46);
    p(g, '#d37838', 169, 96, 104, 38);
    p(g, '#ffb85a', 168, 96, 104, 2);
    p(g, '#ffc477', 171, 94, 99, 2);
    p(g, '#e59249', 168, 98, 2, 38);
    p(g, '#923d28', 271, 98, 3, 42);
    for (let i = 0; i < 42; i++) p(g, '#87352d73', 172 + pick(85), 98 + pick(39), 3 + pick(13));
    // Woven cloth speaker behind a brass grille.
    p(g, ink, 173, 101, 38, 36);
    p(g, '#703749', 174, 102, 36, 34);
    p(g, '#e39449', 175, 102, 34, 33);
    p(g, '#6d3a38', 176, 103, 32, 31);
    oval(g, dark, 192, 118, 14);
    oval(g, ink, 192, 118, 11);
    oval(g, dark, 192, 118, 6);
    for (let y = 103; y < 134; y += 2)
      for (let x = 176 + (y % 4 < 2 ? 0 : 1); x < 208; x += 2) p(g, '#d398536c', x, y);
    for (let x = 178; x <= 208; x += 4) {
      p(g, '#c3753b', x, 103, 1, 31);
      p(g, '#ffb954', x, 104, 1, 4);
    }
    // Amber tuner, a meter with long ticks and a small red needle.
    p(g, ink, 214, 101, 53, 22);
    p(g, '#842f31', 215, 102, 51, 20);
    p(g, '#ec702b', 216, 103, 49, 18);
    p(g, amber, 217, 104, 47, 16);
    p(g, '#ffdb72', 218, 105, 45, 14);
    p(g, '#fff098', 218, 106, 45, 7);
    for (let x = 220; x <= 262; x += 2) {
      p(g, '#883e32', x, 106, 1, x % 10 === 0 ? 4 : 2);
      p(g, '#b14b35', x, 115, 1, x % 8 === 0 ? 3 : 1);
    }
    p(g, '#bd5a3b', 218, 112, 45);
    p(g, '#fb482a', 243, 104, 2, 15);
    p(g, '#f13724', 242, 107, 4);
    p(g, '#fb482a', 243, 111, 3);
    for (let x = 228; x <= 253; x += 4) {
      p(g, ink, x, 128, 3, 5);
      p(g, '#ffc965', x, 128, 3, 2);
    }
    dial(g, 220, 131, 6);
    dial(g, 261, 131, 6);
    glow(g, '#ff9f2a', 246, 110, 18);
  }

  function microphone(g) {
    oval(g, ink, 145, 146, 12, 3);
    oval(g, '#4b3850', 145, 145, 9, 2);
    p(g, amber, 139, 144, 8);
    p(g, ink, 143, 113, 5, 32);
    p(g, '#795058', 144, 113, 2, 30);
    p(g, amber, 144, 113, 1, 30);
    p(g, ink, 133, 97, 3, 14);
    p(g, ink, 155, 97, 3, 14);
    line(g, ink, 133, 110, 140, 117, 3);
    line(g, ink, 155, 110, 148, 117, 3);
    p(g, ink, 139, 116, 13, 3);
    line(g, amber, 156, 104, 156, 110);
    line(g, amber, 156, 110, 150, 116);
    oval(g, ink, 145, 92, 9, 8);
    oval(g, ink, 145, 105, 9, 8);
    p(g, ink, 136, 92, 19, 14);
    oval(g, '#daa666', 145, 92, 7, 6);
    oval(g, '#a97153', 145, 105, 7, 6);
    p(g, '#cf8c56', 138, 92, 15, 14);
    for (let y = 89; y < 108; y += 3) {
      p(g, dark, 138, y, 15, 2);
      p(g, '#f9bf70', 143, y, 3, 2);
      p(g, gold, 138, y, 1, 2);
    }
    p(g, '#ffd681', 143, 88, 1, 18);
    p(g, cream, 141, 87, 7);
    p(g, ink, 152, 100, 5, 3);
  }

  function cable(g) {
    const points = [
      [65, 102],
      [65, 109],
      [61, 114],
      [55, 117],
      [51, 122],
      [50, 130],
      [52, 136],
      [59, 140],
      [70, 141],
      [79, 143],
      [83, 149],
    ];
    for (let i = 1; i < points.length; i++) {
      line(g, ink, ...points[i - 1], ...points[i], 2);
    }
    p(g, amber, 65, 105, 2, 3);
    p(g, '#82494d', 50, 125, 1, 5);
    p(g, amber, 83, 146, 2, 2);
  }

  function table(g) {
    // Twin vinyl decks.
    for (const x of [5, 224]) {
      p(g, ink, x, 148, 87, 32);
      p(g, wood, x + 1, 149, 85, 29);
      p(g, '#bf764e', x + 2, 150, 83, 27);
      p(g, '#643843', x + 3, 151, 81, 25);
      const cx = x + 38;
      oval(g, ink, cx, 165, 32, 12);
      oval(g, '#bb855f', cx, 164, 32, 11);
      oval(g, ink, cx, 162, 31, 10);
      for (let j = 1; j < 6; j++) oval(g, j % 2 ? '#302340' : '#1a1933', cx, 162, 30 - j * 3, 10 - j);
      for (let i = 1; i <= 8; i++) {
        p(g, '#876077', cx + i, 162 - i, 6);
        p(g, '#67506b', cx - i - 6, 162 + i, 6);
      }
      oval(g, '#bf392a', cx, 162, 10, 4);
      oval(g, amber, cx, 162, 7, 3);
      p(g, ink, cx - 2, 161, 4, 2);
      p(g, cream, cx - 1, 160, 2);
      line(g, ink, x + 77, 154, x + 60, 164, 4);
      line(g, '#e7b16a', x + 77, 154, x + 60, 164, 2);
      p(g, ink, x + 55, 164, 8, 4);
      p(g, amber, x + 55, 164, 5);
      dial(g, x + 76, 154, 4);
      p(g, ink, x + 3, 168, 5, 6);
      p(g, '#16ceab', x + 4, 169, 3, 3);
    }
    // Mixing console, volume channels and level meters.
    p(g, ink, 94, 147, 128, 33);
    p(g, '#976056', 95, 148, 126, 31);
    p(g, '#2d2741', 97, 149, 122, 29);
    for (let x = 102; x < 218; x += 10) {
      p(g, '#513549', x + 5, 149, 1, 29);
      if (x < 129 || x > 185) {
        dial(g, x, 155, 4);
        p(g, ink, x - 1, 160, 3, 16);
        const y = 161 + pick(12);
        p(g, ink, x - 4, y, 9, 6);
        p(g, '#d58448', x - 3, y + 1, 7, 3);
        p(g, cream, x - 3, y + 1, 7);
      }
    }
    p(g, ink, 129, 151, 58, 15);
    for (let j = 0; j < 7; j++) {
      p(g, ink, 131 + j * 8, 168, 7, 7);
      p(g, j < 4 ? '#eb7340' : '#2fa9ac', 132 + j * 8, 169, 5, 4);
      p(g, j < 4 ? gold : '#93fff0', 132 + j * 8, 169, 5);
    }
  }

  function plant(g, x, y) {
    oval(g, '#3c2233a3', x, y + 1, 16, 2);
    for (let i = 0; i < 13; i++) {
      const h = 10 + pick(20);
      const dx = pick(42) - 21;
      const a = x + dx,
        b = y - 13 - h;
      line(g, '#1b4439', x, y - 9, a, b, 2);
      oval(g, ink, a, b, 5, 8);
      oval(g, choose(['#156353', '#006a59', '#274048']), a, b, 4, 7);
      oval(g, choose(['#2f9158', '#28a872', '#a9bd52']), a + 1, b - 3, 3, 3);
      line(g, '#93bf52', a, b + 6, a, b - 4);
      p(g, gold, a + 1, b - 5, 2);
    }
    for (let i = 0; i < 14; i++) {
      const w = 12 - Math.floor(i / 4);
      p(g, ink, x - w, y - 14 + i, w * 2);
      if (i !== 0 && i !== 13) {
        p(g, '#863547', x - w + 1, y - 14 + i, w * 2 - 2);
        p(g, '#df633c', x - w + 3, y - 14 + i, w);
        p(g, amber, x - w + 4, y - 14 + i, 3);
      }
    }
    p(g, ink, x - 13, y - 15, 26, 5);
    p(g, '#f28839', x - 12, y - 14, 24, 3);
    p(g, gold, x - 10, y - 14, 14);
  }

  let room, host, desk;
  function init() {
    const a = layer(),
      b = layer(),
      c = layer();
    view(a);
    studio(a);
    // Velveteen stool.
    oval(a, ink, 82, 122, 33, 19);
    oval(a, '#8b2b47', 82, 122, 31, 17);
    oval(a, '#c04b3d', 79, 119, 26, 14);
    oval(a, '#852c43', 77, 121, 23, 12);
    plant(a, 23, 138);
    plant(a, 301, 134);
    bird(b);
    radio(c);
    microphone(c);
    // A little steaming mug beside the tuner.
    oval(c, ink, 291, 145, 13, 3);
    oval(c, '#692b3c', 302, 138, 6, 7);
    oval(c, '#ffe5a1', 302, 138, 5, 6);
    oval(c, '#9c5240', 302, 138, 3, 4);
    oval(c, ink, 291, 141, 10, 5);
    p(c, ink, 280, 130, 22, 12);
    p(c, '#c6693b', 281, 131, 20, 11);
    p(c, '#ffbf65', 282, 131, 15, 12);
    p(c, '#ffdf91', 283, 131, 4, 10);
    p(c, '#8b3440', 289, 135, 5, 4);
    p(c, '#8b3440', 290, 139, 3);
    oval(c, ink, 291, 130, 11, 3);
    oval(c, '#fff4ad', 291, 130, 10, 2);
    oval(c, wood, 291, 130, 8, 1);
    table(c);
    room = a.canvas;
    host = b.canvas;
    desk = c.canvas;
  }

  function draw(g, t = 0) {
    if (!room) init();
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(room, 0, 0);
    const sway = Math.sin(t * 2);
    for (const [x, y] of lights) {
      g.globalAlpha = 0.3 + 0.25 * Math.sin(t * 2 + x);
      glow(g, amber, x, y, 11);
    }
    g.globalAlpha = 1;
    for (let j = 0; j < 27; j++) {
      const x = 134 + ((j * 13) % 45),
        y = 69 + ((j * 5) % 25);
      p(g, j % 3 ? cream : gold, x + 2 * Math.sin(j + t * 2), y, 2 + Math.sin(t * 3 + j));
    }
    glow(g, gold, 223, 34, 8 + round(sway * 3));
    const dy = round(sway * 0.77);
    g.drawImage(host, 0, dy);
    cable(g);
    if (t % 5.3 > 5.12) {
      oval(g, '#fff6c9', 107, 91 + dy, 6, 8);
      p(g, '#fff6c9', 109, 84 + dy, 5, 3);
      p(g, ink, 103, 92 + dy, 9, 2);
      p(g, ink, 102, 91 + dy, 2, 2);
      p(g, ink, 111, 91 + dy, 2, 2);
    }
    g.drawImage(desk, 0, 0);
    for (const x of [43, 262]) {
      const angle = t * 3.5 + x;
      p(g, gold, x + Math.cos(angle) * 6, 162 + Math.sin(angle) * 2, 2);
    }
    // Discrete peak bars, green at the base and gold on the loudest notes.
    const beat = Math.floor(t * 8);
    for (let i = 0; i < 14; i++) {
      const level = 1 + round(2.1 + 1.4 * Math.sin(beat * 0.74 + i) + Math.cos(beat * 0.65 + i * 1.72));
      for (let y = 0; y < level; y++)
        p(g, y < 3 ? '#14dbad' : y < 5 ? gold : '#ff694b', 131 + i * 4, 163 - y * 2, 3, 1);
    }
    for (let i = 0; i < 3; i++) {
      p(g, i === 1 ? '#37ebbf' : '#ef7151', 231 + 7 * i, 134, 3, 2);
      if (i === beat % 3) glow(g, i === 1 ? '#32ffc9' : '#f6694b', 232 + i * 7, 134, 4);
    }
    for (let i = 0; i < 12; i++) {
      const j = (i + Math.floor(t * 7)) % 12;
      p(g, '#ffe9b980', 289 + 2 * Math.sin(j * 0.7 + t), 126 - j, 2, 1);
    }
    // Warm flecks drifting in the afternoon light.
    for (let i = 0; i < 21; i++) {
      const x = ((i * 193) % 296) + 11 + Math.sin(t + i) * 2;
      const y = 27 + ((i * 7 + 1.8 * t) % 116);
      if (x > 76 && x < 140 && y > 67) continue;
      g.globalAlpha = 0.34 + Math.sin(t + i) * 0.33;
      p(g, cream, x, y, i % 6 ? 1 : 2);
    }
    g.restore();
  }
  window.RadioArt = { draw };
})();
