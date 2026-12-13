// The rainy strip is drawn at one pixel per unit; its reflections come from the actual storefronts.
(() => {
  'use strict';
  const W = 480,
    H = 206,
    ink = '#0a102f',
    navy = '#171542',
    pink = '#ff5193',
    gold = '#ffdb6e',
    aqua = '#66f7fd',
    paper = '#fff3d3';
  const palette = [aqua, '#ff9561', '#b79aff', pink, gold];
  const centers = [52, 151, 232, 314, 426];
  const widths = [98, 106, 54, 116, 106];
  const keyNames = ['photo', 'bento', 'soda', 'arcade', 'tram'];
  const create = (type, cls, text) => {
    const el = document.createElement(type);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    if (type === 'button') el.type = 'button';
    return el;
  };
  function canvas(w, h) {
    const c = create('canvas');
    c.width = w;
    c.height = h;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function brush(g) {
    const rect = (c, x, y, w = 1, h = 1) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const line = (c, x, y, u, v, r = 1) => {
      const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
      for (let i = 0; i <= n; i++) rect(c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, r, r);
    };
    const disc = (c, x, y, r) => {
      for (let i = -r; i <= r; i++) {
        const w = Math.floor(Math.sqrt(r * r - i * i));
        rect(c, x - w, y + i, 2 * w + 1);
      }
    };
    const glow = (c, x, y, r) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, c);
      grad.addColorStop(1, c.slice(0, 7) + '00');
      rect(grad, x - r, y - r, r * 2, r * 2);
    };
    const text = (msg, x, y, size, c, font = 'Jersey') => {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = size + 'px ' + font + ',Fusion,monospace';
      g.fillStyle = c;
      g.fillText(msg, x, y);
    };
    return { rect, line, disc, glow, text };
  }

  function panorama() {
    const c = canvas(W, H),
      g = c.getContext('2d');
    const { rect, line, disc, glow, text } = brush(g);
    let seed = 19293;
    const rnd = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
    const pick = (a) => a[rnd(a.length)];
    const grad = g.createLinearGradient(0, 0, 0, 110);
    grad.addColorStop(0, '#211250');
    grad.addColorStop(0.46, '#803e99');
    grad.addColorStop(1, '#ec6386');
    rect(grad, 0, 0, W, H);
    for (let i = 0; i < 90; i++) rect('#ffd9ff8a', rnd(W), rnd(58), 1, 1);
    glow('#ffb7ec95', 235, 24, 44);
    disc('#fff0c6', 235, 23, 13);
    for (const [x, y] of [
      [13, 23],
      [191, 28],
      [214, 34],
      [271, 11],
      [344, 24],
    ]) {
      rect('#733584', x, y, 39, 2);
      rect('#733584', x + 8, y - 2, 22, 2);
      rect('#af569b', x + 7, y + 2, 38);
    }
    for (let row = 0; row < 3; row++) {
      for (let x = 0; x < W;) {
        const w = 9 + rnd(24);
        const y = Math.max(2, 3 + row * 13 + rnd(26) + (Math.abs(x - 235) < 55 ? 30 : 0));
        const base = ['#4e387b', '#372768', '#271f54'][row];
        rect(base, x, y, w, 131 - y);
        rect('#22225388', x + 1, y + 2, Math.floor(w * 0.32), 126 - y);
        rect('#120f3522', x, y, w, 2);
        rect(base, x + 2, y - 5, 4 + rnd(6), 5);
        rect(base, x + 4, y - 10, 1, 9);
        rect(pink, x + 4, y - 10);
        for (let dx = 2; dx < w - 1; dx += 4)
          for (let dy = y + 4; dy < 112; dy += 5) {
            rect(
              pick(['#433984', '#784497', '#80baff99', '#e993c2', '#ffbb90aa', '#120f3588']),
              x + dx,
              dy,
              2,
              3,
            );
          }
        if (w > 16 && rnd(3) === 0) rect(pick([pink, aqua, gold]), x + w - 3, y + 4, 2, 15 + rnd(24));
        x += w + 1;
      }
    }
    // Rail viaduct, upper balconies, neon edge strips and wiring.
    for (let x = 9; x < W; x += 74) {
      rect(ink, x, 57, 11, 80);
      rect('#493a79', x + 3, 61, 2, 62);
      line(ink, x + 8, 82, x + 25, 57, 3);
      line(ink, x, 82, x - 18, 57, 3);
    }
    rect(ink, 0, 53, W, 8);
    rect('#3f3b77', 0, 53, W);
    rect('#ac6c9c', 0, 55, W);
    for (let x = 0; x < W; x += 11) rect('#736294', x, 56, 1, 4);
    for (const [x, y, w] of [
      [0, 13, 64],
      [62, 25, 37],
      [102, 50, 98],
      [260, 32, 110],
      [355, 19, 33],
      [440, 11, 40],
    ]) {
      rect(ink, x, y, w, 96 - y);
      rect('#262457', x + 3, y + 2, w - 6, 96 - y);
      for (let u = x + 6; u < x + w - 9; u += 12)
        for (let v = y + 7; v < 85; v += 16) {
          rect('#101439', u, v, 10, 11);
          rect(pick(['#bf5c8b', '#5769b0', '#4f3985', '#ffaa76', '#313766']), u + 1, v + 1, 7, 8);
          rect(ink, u + 4, v + 1, 1, 10);
        }
      for (let p = y + 13; p < 70; p += 16) {
        rect('#10102c', x - 1, p, w + 3, 3);
        rect('#484684', x, p, w, 1);
      }
      rect('#cd5598', x - 2, y, w + 4);
      rect('#493d7c', x - 2, y - 4, w + 4, 4);
    }
    for (const x of [23, 67, 165, 277, 329, 459]) {
      const y = x < 100 ? 47 : 61;
      rect('#11102b', x, y, 18, 10);
      rect('#625689', x + 1, y + 1, 16, 8);
      for (let i = 0; i < 3; i++) rect('#231f49', x + 3, y + 3 + i * 2, 7);
      disc('#262042', x + 13, y + 5, 3);
      disc('#a597b4', x + 13, y + 5, 1);
    }
    function cable(x, y, u, v, sag) {
      for (let i = 0; i < u - x; i++) {
        const f = i / (u - x);
        rect(ink, x + i, y + (v - y) * f + 4 * f * (1 - f) * sag, 1, 1.4);
      }
    }
    for (const x of [96, 363, 451]) {
      rect(ink, x, 5, 4, 126);
      rect('#413858', x, 9, 1, 95);
      rect(ink, x - 9, 11, 24, 3);
      rect(ink, x - 6, 20, 18, 2);
      for (let u = 0; u < 3; u++) rect('#151234', x - 7 + u * 8, 7, 3, 6);
    }
    for (const offset of [0, 4, 9]) {
      cable(-4, 0, 96, 12 + offset, 12);
      cable(96, 9 + offset, 363, 9 + offset, offset === 9 ? 31 : 24);
      cable(363, 8 + offset, 451, 10 + offset, 10);
      cable(451, 8 + offset, 485, 2, 4);
    }
    function marquee(x, y, w, h, label, color, size) {
      glow(color + '55', x + w / 2, y + h / 2, w * 0.76);
      rect(ink, x - 2, y - 2, w + 4, h + 5);
      rect(color, x, y, w, h);
      rect('#241743', x + 2, y + 2, w - 4, h - 4);
      g.shadowBlur = 5;
      g.shadowColor = color;
      text(label, x + w / 2, y + h / 2 + 1, size, color);
      g.shadowBlur = 0;
      rect('#ffffffbb', x + 2, y, w - 4);
    }
    function poleSign(x, y, s, color) {
      rect(ink, x - 2, y - 1, 19, s.length * 13 + 6);
      rect(color, x, y, 15, s.length * 13 + 3);
      rect('#2e1746', x + 1, y + 1, 13, s.length * 13 + 1);
      [...s].forEach((char, i) => text(char, x + 7, y + 9 + i * 13, 12, color, 'Fusion'));
    }
    // Photo studio: strips of test prints and a luminous lens.
    rect(ink, 0, 69, 102, 78);
    rect('#174367', 3, 74, 94, 69);
    for (let i = 0; i < 7; i++) rect('#0f2953', 3, 85 + i * 8, 94, 1);
    marquee(10, 66, 77, 21, 'FOTO', aqua, 23);
    rect('#101037', 12, 95, 74, 50);
    rect('#4679a0', 14, 97, 70, 47);
    rect('#214671', 16, 98, 41, 44);
    rect('#122047', 58, 96, 3, 49);
    rect('#23385c', 63, 99, 18, 43);
    rect('#427bb1', 65, 101, 14, 25);
    for (let i = 0; i < 3; i++) {
      rect('#fff1dd', 18 + i * 12, 101, 9, 12);
      rect(['#cd64a6', '#f29071', '#6967b4'][i], 19 + i * 12, 102, 7, 7);
      rect('#df80ca', 20 + i * 12, 104, 3, 3);
    }
    rect(ink, 20, 119, 31, 19);
    rect(aqua, 19, 117, 31, 18);
    rect('#386686', 22, 119, 24, 13);
    rect(aqua, 22, 114, 8, 4);
    disc(ink, 35, 126, 7);
    disc('#876ddb', 35, 126, 5);
    disc('#b2ffff', 33, 124, 2);
    poleSign(84, 49, '写真', aqua);
    // Night canteen with striped awning, hanging lanterns and an open kitchen.
    rect('#512041', 102, 65, 102, 81);
    rect('#d57152', 106, 88, 94, 55);
    marquee(114, 60, 77, 20, 'BENTO', '#ffd762', 20);
    rect(ink, 108, 87, 88, 57);
    rect('#ffab62', 111, 91, 82, 46);
    for (let i = 0; i < 10; i++) {
      rect(i % 2 ? '#ff7655' : '#d44951', 102 + 10 * i, 81, 10, 12);
      rect(i % 2 ? '#ffbc79' : '#f36445', 102 + 10 * i, 89, 10, 5);
      rect('#762738', 103 + 10 * i, 93, 8, 2);
    }
    for (const x of [113, 126, 174, 185]) {
      rect('#ffeab0', x, 98, 7, 15);
      for (let y = 100; y < 112; y += 3) rect('#b93838', x + 2, y, 3, 1);
    }
    for (const x of [119, 182]) {
      glow('#ff6531a6', x, 102, 20);
      rect(ink, x - 3, 92, 6, 23);
      for (let i = 0; i < 15; i++)
        rect(
          i % 3 === 1 ? '#e44442' : '#ff8051',
          x - (i < 2 || i > 12 ? 4 : 6),
          95 + i,
          i < 2 || i > 12 ? 8 : 12,
        );
      rect('#ffe0a3', x - 3, 98, 2, 9);
    }
    // The raccoon cook.
    rect('#3c2035', 141, 108, 19, 17);
    disc('#78433b', 150, 109, 8);
    rect('#fff6d0', 142, 101, 16, 4);
    disc(paper, 145, 100, 3);
    disc(paper, 150, 99, 4);
    disc(paper, 155, 100, 3);
    rect('#341c39', 144, 107, 13, 4);
    rect(paper, 146, 108, 2, 2);
    rect(paper, 154, 108, 2, 2);
    rect(paper, 147, 112, 7, 3);
    rect('#d64941', 144, 115, 14, 8);
    rect('#321e35', 108, 122, 88, 22);
    rect('#a74a43', 110, 124, 84, 18);
    rect('#ffd591', 107, 121, 90, 3);
    for (let x = 111; x < 194; x += 8) rect('#63233e', x, 125, 2, 16);
    for (const x of [117, 141, 167, 187]) {
      rect('#281632', x - 2, 135, 4, 12);
      rect('#252638', x - 5, 144, 11, 2);
      rect('#fc7044', x - 6, 132, 13, 4);
      rect(paper, x - 5, 117, 9, 4);
      rect('#ff6e40', x - 4, 116, 6, 2);
    }
    poleSign(98, 38, '夜食', '#ffc965');
    // Side alley and a lavender vending machine.
    rect('#172252', 205, 110, 54, 36);
    rect('#140f2e', 214, 94, 36, 55);
    rect('#7349ba', 216, 96, 32, 50);
    rect('#cc8df1', 217, 96, 30, 3);
    rect('#9af6ff', 219, 102, 26, 22);
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 5; i++) {
        rect([pink, '#e89e48', '#5373d9'][i % 3], 220 + i * 5, 104 + r * 10, 3, 6);
        rect('#fffddd', 220 + i * 5, 106 + r * 10, 3);
        rect(ink, 220 + i * 5, 111 + r * 10, 3, 2);
      }
    rect(ink, 233, 127, 11, 4);
    rect('#fff075', 234, 128, 7);
    rect('#1a1148', 220, 134, 22, 7);
    rect('#453c84', 222, 136, 18, 4);
    text('POP', 232, 87, 14, '#ebccff');
    // Arcade. Neon gamepad, luminous door and two cabinets.
    rect('#111134', 260, 69, 109, 77);
    rect('#791158', 262, 73, 105, 69);
    marquee(268, 61, 93, 25, 'ARCADE', pink, 23);
    rect('#24163f', 266, 88, 97, 57);
    for (let i = 0; i < 5; i++) {
      rect(i % 2 ? pink : '#861755', 268, 91 + i * 4, 94, 2);
      rect(i % 2 ? aqua : '#685ebe', 272 + i * 21, 112, 2, 30);
    }
    rect(ink, 296, 88, 37, 57);
    rect('#4c3278', 298, 90, 33, 54);
    for (let i = 0; i < 7; i++) rect('#cd76fd', 300 + i * 2, 141 - i * 2, 30 - 4 * i, 1);
    for (const x of [273, 338]) {
      rect(ink, x, 106, 18, 37);
      rect('#4f3a85', x + 2, 108, 14, 32);
      rect(x === 273 ? pink : aqua, x + 2, 108, 14, 5);
      rect('#131638', x + 3, 115, 12, 9);
      rect('#70ffc3', x + 6, 117, 7, 4);
      rect(pink, x + 3, 126, 10);
      rect('#8b54af', x + 2, 133, 14, 4);
    }

    poleSign(355, 51, '遊戯', pink);
    // Tram shelter, ticket box, route map and striped gate.
    rect('#121a40', 376, 78, 104, 69);
    rect('#164275', 379, 92, 100, 52);
    for (let x = 378; x < 480; x += 14) rect('#2f6594', x, 90, 2, 54);
    marquee(385, 77, 88, 16, 'TRAM  07', gold, 16);
    rect(ink, 390, 99, 50, 28);
    rect('#f5d79e', 392, 101, 46, 24);
    for (let x = 395; x < 436; x += 6) {
      rect('#b5415d', x, 106, 4, 2);
      rect('#5083af', x, 116, 4, 2);
    }
    rect('#323153', 385, 134, 48, 5);
    rect('#f0bf73', 384, 132, 50, 3);
    for (const x of [389, 422]) rect(ink, x, 137, 4, 10);
    rect('#1c1332', 447, 108, 21, 37);
    rect('#d98a40', 449, 109, 16, 34);
    rect(ink, 451, 114, 12, 8);
    rect(aqua, 453, 116, 8, 3);
    rect('#5c2442', 451, 133, 12, 4);
    rect(gold, 377, 143, 103, 3);
    // Bright window pools fall onto the pavement.
    rect('#292654', 0, 146, W, 17);
    for (let i = 0; i < 100; i++) rect('#392f67', (i * 37) % W, 147 + ((i * 59) % 15), 6 + rnd(8));
    for (let x = 0; x < W; x += 19) rect('#141637', x, 146, 1, 15);
    rect('#0d1132', 0, 160, W, 6);
    rect('#80578a', 0, 160, W);
    for (let i = 0; i < centers.length; i++) glow(palette[i] + '42', centers[i], 135, 58);
    rect('#141430', 0, 166, W, 40);
    for (let i = 0; i < 5; i++) {
      const x = centers[i],
        color = palette[i];
      for (let j = 0; j < 70; j++)
        rect(color + pick(['33', '55', '18', '28']), x + rnd(79) - 39, 166 + rnd(40), rnd(22) + 1);
    }
    for (let x = 0; x < W; x += 57) rect('#908092', x, 194, 24, 2);
    return c;
  }

  function street(g, bg, x, dir, walk, time, rain) {
    const { rect, disc, glow, text } = brush(g);
    g.drawImage(bg, 0, 0);
    // A two-car train passes through the gap between shops.
    const pos = Math.round((time * 36 + 181) % 530) - 134;
    g.save();
    g.beginPath();
    g.rect(101, 36, 157, 18);
    g.clip();
    for (let i = 0; i < 2; i++) {
      const a = pos + i * 66;
      rect(ink, a, 39, 65, 14);
      rect('#d16f9f', a + 1, 40, 63, 11);
      rect('#ff9c9a', a + 1, 40, 63, 2);
      rect('#473a82', a + 1, 49, 63, 2);
      for (let j = 0; j < 7; j++) {
        rect('#563964', a + 3 + j * 9, 42, 7, 7);
        rect(j % 3 ? '#ffefa4' : '#9cdffd', a + 4 + j * 9, 43, 5, 5);
      }
    }
    g.restore();
    for (let i = 0; i < 10; i++) {
      const phase = (i * 0.47 + time * 0.49) % 1;
      rect(
        '#ffe2ba88',
        116 + (i % 4) * 22 + Math.round(Math.sin(i + phase * 5) * 2),
        116 - Math.floor(phase * 9),
        1,
        3,
      );
    }
    for (let i = 0; i < 34; i++) {
      const tx = 3 + i * 14,
        lift = 4 * Math.sin(i + time * 3);
      const y = 171 + ((i * 17) % 28);
      g.globalAlpha = 0.33;
      g.drawImage(bg, tx, 132 - (y - 170), 14, 4, tx + lift, y, 14, 3);
      g.globalAlpha = 1;
    }
    // A stray behind the ticket machine.
    rect('#2a143d', 399, 139, 11, 8);
    rect('#fa8d51', 400, 137, 9, 9);
    rect('#fa8d51', 400, 135, 2, 3);
    rect('#fa8d51', 407, 135, 2, 3);
    rect(ink, 402, 139, 1, 2);
    rect(ink, 406, 139, 1, 2);
    rect('#ffefad', 403, 142, 3);
    rect('#fa8d51', 407, 145, 5, 2);
    rect('#fa8d51', 412, 143 + Math.round(Math.sin(time * 3)), 2, 3);

    const py = 150;
    rect('#170e4055', x - 8, 156, 18, 3);
    if (window.Sprites)
      Sprites.draw(g, 'hero', Math.round(x), py, { t: time, dir: walk ? dir : 'down', walk });
    else {
      disc('#0b826c', x, py - 3, 7);
      rect(gold, x + 2, py - 5, 6, 3);
    }
    const cx = Math.round(x),
      cy = py - 16 + (walk ? Math.round(Math.sin(time * 8)) : 0);
    rect(ink, cx - 1, cy, 1, 11);
    for (let i = 0; i < 6; i++) {
      rect(ink, cx - 6 - i, cy - 5 + i, 13 + i * 2, 2);
      rect('#fa5981', cx - 5 - i, cy - 5 + i, 11 + i * 2);
      rect('#ffe4b0', cx - i, cy - 5 + i, 2 + i);
    }
    rect(ink, cx - 1, cy - 7, 2, 2);
    if (rain) {
      for (let i = 0; i < 135; i++) {
        const y = (i * 71 + time * (89 + (i % 4) * 20)) % H;
        const px = (((i * 37 - Math.floor(y / 4)) % W) + W) % W;
        rect('#a9eaff73', px, y, 1, 3);
        rect('#a9eaff73', px - 1, y + 3, 1, 2);
        if (y > 187) rect('#ccf5ff86', px - 3, y, 6);
      }
    }
    for (let i = 0; i < 3; i++) {
      const px = 106 + i * 46;
      rect(ink, px, 152, 4, 10);
      rect('#8068a4', px + 1, 152, 2, 4);
    }
    glow('#ff56942e', 310, 75, 14 + 10 * Math.sin(time * 2));
    const signal = rain ? '#50ffff' : '#ffda84';
    text('07', 457, 125, 7, signal);
  }

  function rail(n) {
    const c = canvas(50, 48),
      g = c.getContext('2d');
    const { rect, line, disc } = brush(g);
    const from = n < 2 ? 12 : 36,
      to = n % 2 ? 36 : 12;
    rect('#1f1a4d', 0, 0, 50, 48);
    for (const y of [12, 36]) {
      rect('#454578', 0, y, 50);
      for (let i = 4; i < 50; i += 8) rect('#594c85', i, y - 1, 2, 3);
    }
    for (const delta of [-2, 2]) {
      line(aqua, 0, from + delta, 11, from + delta, 2);
      line(aqua, 11, from + delta, 37, to + delta, 2);
      line(aqua, 38, to + delta, 49, to + delta, 2);
    }
    disc(gold, 2, from, 3);
    disc(gold, 47, to, 3);
    return c;
  }

  window.IslandTrips.register('neon', ({ d, t, motion, award, has, read, write, go }) => {
    const names = [
      t('相馆', 'Foto'),
      t('夜食', 'Bento'),
      t('汽水', 'Pop'),
      t('街机', 'Arcade'),
      t('电车', 'Tram'),
    ];
    const food = [
      t('饭团', 'Rice'),
      t('煎蛋', 'Egg'),
      t('萝卜', 'Radish'),
      t('鲜虾', 'Shrimp'),
      t('豆腐', 'Tofu'),
    ];
    const orders = [
      [0, 3, 1],
      [2, 4, 0],
      [3, 1, 4],
      [0, 2, 3],
      [1, 2, 4],
    ];
    const stored = read({}) || {};
    const state = {
      frame: [0, 1, 2].includes(stored.frame) ? stored.frame : 0,
      route:
        Array.isArray(stored.route) &&
        stored.route.length === 3 &&
        stored.route.every((n) => [0, 1, 2, 3].includes(n))
          ? stored.route
          : [0, 0, 3],
      meals: Number.isSafeInteger(stored.meals) && stored.meals >= 0 ? stored.meals : 0,
      drink: [0, 1, 2].includes(stored.drink) ? stored.drink : 0,
    };
    const base = panorama();
    const root = create('section', 'rn-night');
    root.lang = t('zh-CN', 'en');
    const scene = create('div', 'rn-street');
    const town = canvas(W, H),
      g = town.getContext('2d');
    scene.append(town);
    const nav = create('nav', 'rn-tabs');
    nav.setAttribute('aria-label', t('雨巷店铺', 'Night shops'));
    const panel = create('section', 'rn-panel');
    root.append(scene, nav, panel);
    d.body.replaceChildren(root);
    let stopped = false,
      covered = false,
      focus = 0,
      x = centers[0],
      clock = 0,
      last = 0,
      frame = 0;
    let plated = [],
      mealDone = false,
      photoOpen = has('neon-1'),
      ticket = has('neon-2');
    const tabs = [],
      markers = [];
    const filters = ['none', 'sepia(.68) saturate(1.55)', 'grayscale(1) contrast(1.2)'];
    const music = (tone) => window.site?.chime?.(tone);
    const button = (label, kind, fn, cls = '') => {
      const b = create('button', 'rn-choice ' + cls, label);
      b.dataset.night = kind;
      b.onclick = fn;
      return b;
    };
    const mark = (key) => {
      if (!has(key)) award(key);
      music('win');
      syncTabs();
    };
    function syncTabs() {
      for (let i = 0; i < tabs.length; i++) {
        const done = [has('neon-1'), has('neon-3'), false, false, has('neon-2')][i];
        tabs[i].textContent = (done ? '★ ' : '') + names[i];
        tabs[i].setAttribute('aria-pressed', String(i === focus));
        markers[i].classList.toggle('rn-current', i === focus);
      }
    }
    function paint() {
      street(
        g,
        base,
        x,
        centers[focus] > x ? 'right' : 'left',
        x !== centers[focus],
        clock,
        state.drink !== 1,
      );
    }
    function run(now) {
      frame = 0;
      if (stopped || covered || document.hidden) return;
      if (!motion()) {
        x = centers[focus];
        clock = 0;
        paint();
        return;
      }
      if (!last || now - last > 47) {
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        clock += dt;
        const delta = centers[focus] - x;
        x += Math.sign(delta) * Math.min(Math.abs(delta), dt * 152);
        paint();
      }
      frame = requestAnimationFrame(run);
    }
    function controls() {
      const group = create('div', 'rn-options');
      panel.append(group);
      return group;
    }
    function intro(text) {
      const msg = create('p', 'rn-line', text);
      msg.setAttribute('role', 'status');
      panel.append(msg);
      return msg;
    }
    function photo() {
      const print = canvas(240, 103);
      print.className = 'rn-photo';
      panel.append(print);
      const p = print.getContext('2d');
      p.imageSmoothingEnabled = false;
      const message = intro(
        photoOpen
          ? t('你的雨巷底片收好了。要换一卷胶片吗？', 'Your street print is ready. Try another film?')
          : t(
              '带一张雨夜的照片回风铃港吧。挑一卷胶片，再按快门。',
              'Take a picture back to Bellport. Pick a film and press the shutter.',
            ),
      );
      const group = controls(),
        buttons = [];
      const preview = () => {
        const image = canvas(W, H);
        street(image.getContext('2d'), base, centers[0], 'down', false, clock, state.drink !== 1);
        p.filter = filters[state.frame];
        p.drawImage(image, 0, 0, 240, 103);
        p.filter = 'none';
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.frame)));
      };
      [t('原色', 'Color'), t('暖调', 'Amber'), t('黑白', 'Mono')].forEach((label, i) => {
        const b = button(label, 'film-' + i, () => {
          state.frame = i;
          write(state);
          preview();
        });
        group.append(b);
        buttons.push(b);
      });
      group.append(
        button(
          t('按快门', 'Shutter'),
          'shutter',
          () => {
            photoOpen = true;
            preview();
            mark('neon-1');
            if (motion()) print.animate([{ opacity: 0.38 }, { opacity: 1 }], { duration: 260 });
            message.textContent = t(
              '咔嚓！雨巷底片已经放进纪念册。',
              'Click! Rainy Negative is in your album.',
            );
          },
          'rn-gold',
        ),
      );
      preview();
    }
    function bento() {
      const request = orders[state.meals % orders.length];
      const next = () => {
        mealDone = false;
        plated = [];
        render();
        panel.querySelector('button').focus({ preventScroll: true });
      };
      if (mealDone) {
        intro(
          t(
            '便当正冒着热气。小浣熊递给你第 ' + state.meals + ' 张餐券。',
            'A warm bento! The cook stamps meal ticket ' + state.meals + '.',
          ),
        );
        controls().append(button(t('再做一份', 'Next order'), 'order', next, 'rn-gold'));
        return;
      }
      intro(t('按顺序装盒  ', 'Pack in order  ') + request.map((i) => food[i]).join(' → '));
      const row = controls(),
        feedback = create('span', 'rn-receipt', t('空便当盒', 'Empty tray'));
      feedback.setAttribute('aria-live', 'polite');
      const show = () => {
        feedback.textContent = plated.length
          ? plated.map((i) => food[i]).join('  +  ')
          : t('空便当盒', 'Empty tray');
      };
      food.forEach((name, i) => {
        row.append(
          button(name, 'food-' + i, () => {
            if (plated.length === 3) plated = [];
            plated.push(i);
            show();
            if (plated.length < 3) return;
            if (plated.every((n, j) => n === request[j])) {
              mealDone = true;
              state.meals++;
              write(state);
              mark('neon-3');
              render();
              panel.querySelector('button').focus({ preventScroll: true });
            } else {
              music('fail');
              feedback.textContent = t(
                '顺序不对。再点食材重新装盒。',
                'Wrong order. Pick the first ingredient again.',
              );
            }
          }),
        );
      });
      row.append(
        button(t('清空', 'Clear'), 'clear', () => {
          plated = [];
          show();
        }),
      );
      panel.append(feedback);
    }
    function soda() {
      const flavors = [
        t(
          '蓝莓汽水，瓶盖上写着「给路过的信使」。',
          'Blueberry fizz, with a cap engraved “To the passing courier.”',
        ),
        t('一口柠檬苏打，雨就停了。', 'One sip of lemon soda and the rain lets up.'),
        t('喝完梅子茶，满街招牌都变成了玫瑰色。', 'Plum tea turns the neon signs rose pink.'),
      ];
      const msg = intro(flavors[state.drink]),
        row = controls();
      [t('蓝莓汽水', 'Blueberry'), t('柠檬苏打', 'Lemon'), t('梅子茶', 'Plum')].forEach((name, i) => {
        const b = button(name, 'drink-' + i, () => {
          state.drink = i;
          write(state);
          paint();
          msg.textContent = flavors[i];
          scene.classList.toggle('rn-plum', i === 2);
          Array.from(row.children).forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)));
          music([523, 659, 784][i]);
        });
        b.setAttribute('aria-pressed', String(state.drink === i));
        row.append(b);
      });
    }
    function tram() {
      const msg = intro(
        ticket
          ? t(
              '末班车进站了！车票已经夹在你的纪念册里。',
              'The last tram is here! Your ticket is in the album.',
            )
          : t(
              '点击三段轨道。从左下到右上，把相邻的金色端点接起来。',
              'Tap the tracks. Join the gold ends from bottom left to top right.',
            ),
      );
      const row = controls();
      row.classList.add('rn-lines');
      const parts = [];
      const refresh = () => {
        parts.forEach((el, i) => {
          const n = state.route[i];
          const pos = (k) => (k ? t('下', 'low') : t('上', 'high'));
          el.setAttribute(
            'aria-label',
            t('轨道 ', 'Track ') + (i + 1) + ' · ' + pos(n >> 1) + ' → ' + pos(n % 2),
          );
          el.replaceChildren(rail(n));
        });
      };
      const check = () => {
        const [a, b, c] = state.route;
        if (a >> 1 === 1 && a % 2 === b >> 1 && b % 2 === c >> 1 && c % 2 === 0) {
          ticket = true;
          mark('neon-2');
          msg.textContent = t(
            '叮铃，通车了！请收好末班车票。',
            'Ding! All connected. Take your last tram ticket.',
          );
        } else
          msg.textContent = t(
            '点击轨道，金色端点要从左下连到右上。',
            'Join the gold ends from bottom left to top right.',
          );
      };
      row.append(create('b', 'rn-from', '→'));
      for (let i = 0; i < 3; i++) {
        const part = button('', 'rail-' + i, () => {
          state.route[i] = (state.route[i] + 1) % 4;
          write(state);
          refresh();
          check();
        });
        parts.push(part);
        row.append(part);
      }
      row.append(create('b', 'rn-to', '→'));
      row.append(
        button(t('重排', 'Reset'), 'reset', () => {
          state.route = [0, 0, 3];
          write(state);
          refresh();
          check();
        }),
      );
      refresh();
    }
    function render() {
      panel.replaceChildren();
      panel.dataset.shop = keyNames[focus];
      if (focus === 0) photo();
      if (focus === 1) bento();
      if (focus === 2) soda();
      if (focus === 3) {
        intro(t('七台街机还亮着。想来一局吗？', 'Seven machines are still lit. Play a round?'));
        controls().append(
          button(t('进入街机厅 ›', 'Enter the arcade ›'), 'enter', () => go('arcade'), 'rn-gold'),
        );
      }
      if (focus === 4) tram();
    }
    function select(i) {
      purr.hidden = true;
      focus = i;
      syncTabs();
      render();
      if (!motion()) x = centers[i];
      paint();
    }
    for (let i = 0; i < 5; i++) {
      const target = create('button', 'rn-marker');
      target.dataset.place = keyNames[i];
      target.dataset.cursor = 'walk';
      target.setAttribute('aria-label', names[i]);
      target.title = names[i];
      target.style.left = (100 * (centers[i] - widths[i] / 2)) / W + '%';
      target.style.width = (100 * widths[i]) / W + '%';
      target.onclick = () => select(i);
      markers.push(target);
      scene.append(target);
      const tab = create('button', 'rn-tab', names[i]);
      tab.dataset.shop = keyNames[i];
      tab.style.setProperty('--store', palette[i]);
      tab.onclick = () => select(i);
      tabs.push(tab);
      nav.append(tab);
    }
    const purr = create('div', 'rn-purr');
    purr.hidden = true;
    purr.setAttribute('role', 'status');
    const pet = create('button', 'rn-cat');
    pet.dataset.night = 'cat';
    pet.setAttribute('aria-label', t('摸摸站台上的橘猫', 'Pet the station cat'));
    pet.title = pet.getAttribute('aria-label');
    const tales = [
      t('喵。最后一班车上，总有个空座留给我。', 'Mew. They save me a seat on the last tram.'),
      t('浣熊的便当有鲜虾。你吃过吗？', 'The cook puts shrimp in his bento. Have you tried it?'),
      t('咕噜……等雨停了再走吧。', 'Prrr… stay until the rain lets up.'),
    ];
    let tale = 0;
    pet.onclick = () => {
      purr.hidden = false;
      purr.textContent = tales[tale++ % tales.length];
      music(784);
    };
    pet.onblur = () => {
      purr.hidden = true;
    };
    scene.append(pet, purr);

    function keys(e) {
      if (stopped || covered || document.hidden || e.metaKey || e.altKey || e.ctrlKey || e.isComposing)
        return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd') {
        e.preventDefault();
        if (e.repeat) return;
        select((focus + (['arrowleft', 'a'].includes(k) ? 4 : 1)) % 5);
        tabs[focus].focus({ preventScroll: true });
      } else if (k === 'e') {
        e.preventDefault();
        panel.querySelector('button')?.focus();
      }
    }
    document.addEventListener('keydown', keys);
    scene.classList.toggle('rn-plum', state.drink === 2);
    function resize() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (!covered && !stopped && !document.hidden) run(performance.now());
    }
    d.pause = (value) => {
      covered = value;
      resize();
    };
    d.resume = () => {
      covered = false;
      resize();
    };
    d.destroy = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', keys);
    };
    select(0);
    document.fonts.ready.then(() => {
      if (!stopped) {
        paint();
        if (focus === 0) render();
      }
    });
    resize();
  });
})();
