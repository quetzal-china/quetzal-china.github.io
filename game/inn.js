// The Low Tide Inn. Paint the woodwork and harbor only once per visit.
(() => {
  'use strict';
  const W = 400,
    H = 180;
  const colors = {
    k: '#25192e',
    v: '#4b2639',
    b: '#713435',
    w: '#a54b34',
    c: '#df7336',
    o: '#ff9f45',
    s: '#feca6b',
    l: '#ffe6a2',
    h: '#fff8da',
    p: '#ec3942',
    r: '#a31f39',
    f: '#ff9170',
    d: '#312943',
    m: '#565070',
    t: '#29697a',
    a: '#478ead',
    j: '#6bcbd1',
    e: '#156456',
    g: '#52aa44',
    u: '#b9dd44',
    y: '#ffeb55',
  };
  function scene() {
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    const g = layer.getContext('2d');
    let seed = 30159;
    const roll = (n) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % n;
    };
    const rect = (x, y, w, h, c) => {
      g.fillStyle = colors[c] || c;
      g.fillRect(Math.floor(x), Math.floor(y), w, h);
    };
    function oval(x, y, rx, ry, c) {
      for (let n = -ry; n <= ry; n++) {
        const a = Math.round(rx * Math.sqrt(1 - (n * n) / ry / ry));
        rect(x - a, y + n, 2 * a + 1, 1, c);
      }
    }
    function line(x, y, X, Y, c, size = 1) {
      const length = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
      for (let i = 0; i <= length; i++)
        rect(x + ((X - x) * i) / length, y + ((Y - y) * i) / length, size, size, c);
    }
    function stamp(x, y, rows, zoom = 1) {
      rows.forEach((row, r) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          if (c !== '.') rect(x + i * zoom, y + r * zoom, zoom, zoom, c);
        }
      });
    }
    function glow(x, y, r, c) {
      const grad = g.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, c);
      grad.addColorStop(1, 'transparent');
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
    }
    function plank(x, y, w, h, light = false) {
      rect(x, y, w, h, 'v');
      rect(x + 1, y + 1, w - 2, h - 2, light ? 'c' : 'b');
      rect(x + 1, y + 1, w - 2, 1, light ? 's' : 'w');
      for (let i = 0; i < w / 8; i++) {
        rect(
          x + 2 + roll(w - 11),
          y + 2 + roll(h - 4),
          1 + roll(8),
          1,
          light ? ['w', 'o'][roll(2)] : ['w', 'v'][roll(2)],
        );
      }
    }
    function beam(x, y, h) {
      rect(x, y, 12, h, 'k');
      rect(x + 1, y, 9, h, 'v');
      rect(x + 2, y, 5, h, 'w');
      rect(x + 2, y, 1, h, 'o');
      for (let i = 0; i < h / 5; i++) rect(x + 3 + roll(5), y + roll(h - 6), 1, 1 + roll(6), 'b');
      for (const a of [7, h - 15]) {
        rect(x, y + a, 12, 5, 'k');
        rect(x + 1, y + a + 1, 10, 3, 'd');
        rect(x + 2, y + a + 1, 3, 2, 'm');
        rect(x + 3, y + a + 1, 1, 1, 'l');
      }
    }
    function bush(x, y, n) {
      for (const [dx, dy] of [
        [0, 0],
        [-4, 1],
        [4, 1],
        [1, -3],
      ]) {
        oval(x + dx, y + dy, n, n, 'e');
        oval(x + dx, y + dy - 2, n - 1, n - 1, 'g');
        for (let i = 0; i < 5; i++) rect(x + dx - n + roll(2 * n - 1), y + dy - n + roll(n), 2, 1, 'u');
      }
    }
    function plant(x, y, n = 7) {
      oval(x, y, 11, 2, 'v');
      rect(x - 6, y - 8, 13, 8, 'k');
      rect(x - 5, y - 7, 11, 6, 'w');
      rect(x - 5, y - 7, 6, 6, 'o');
      rect(x - 8, y - 11, 17, 5, 'k');
      rect(x - 7, y - 10, 15, 3, 'c');
      rect(x - 6, y - 10, 9, 1, 's');
      bush(x, y - 13, n);
      for (let i = 0; i < 4; i++) {
        const a = x - 6 + i * 4,
          b = y - 15 - roll(6);
        rect(a, b, 3, 3, 'p');
        rect(a, b, 2, 1, 'h');
      }
    }
    function jar(x, y, n, shade, shine) {
      const h = 8 + n;
      rect(x - 1, y - h - 4, 5, h, 'k');
      rect(x - 3, y - h, 9, h - 1, 'k');
      rect(x - 2, y - h + 2, 7, h - 4, shade);
      rect(x, y - h - 3, 3, 5, shade);
      rect(x - 1, y - h - 4, 5, 2, 'o');
      rect(x - 2, y - h + 2, 1, h - 6, shine);
      rect(x - 2, y - 8, 7, 4, 'l');
      rect(x + 3, y - 8, 2, 4, 'c');
      rect(x, y - 7, 2, 2, 'b');
    }
    function harbor() {
      rect(25, 9, 149, 110, '#4cb9fb');
      rect(25, 34, 149, 40, '#74d7fb');
      rect(25, 62, 149, 21, '#aceffa');
      for (const [x, y, n] of [
        [47, 45, 17],
        [85, 59, 9],
        [153, 33, 18],
        [131, 48, 9],
      ]) {
        for (let j = 0; j < 8; j++) {
          const a = x + roll(n * 2) - n,
            b = y - roll(n),
            d = 3 + roll(n);
          oval(a, b, d, Math.ceil(d * 0.75), '#dff8ff');
          oval(a, b - 2, d - 1, Math.ceil(d * 0.66), 'h');
          rect(a - d, b, 2 * d, y - b + 5, '#e6faff');
        }
      }
      for (let i = 0; i < 70; i++) rect(25 + roll(137), 45 + roll(29), 3 + roll(8), 1, '#c3f8ff');
      for (let i = 25; i < 174; i++) {
        const n = Math.round(3 + Math.sin(i / 7) * 4 + roll(3));
        rect(i, 77 - n, 1, 3 + n, '#6eb0d0');
      }
      for (const [y, c] of [
        [79, '#1e7fc5'],
        [84, '#119fdf'],
        [94, '#22c9e0'],
        [106, '#29dfd2'],
      ])
        rect(25, y, 149, 120 - y, c);
      for (let i = 0; i < 195; i++)
        rect(25 + roll(140), 79 + roll(37), 1 + roll(6), 1, ['#83f2f2', '#affcf6', '#137fc0', 'h'][roll(4)]);
      // The view from the west pier.
      for (let x = 95; x < 174; x++) {
        const y = Math.max(60, 84 - Math.floor((x - 95) * 0.57)) + roll(3);
        const cliff = ['#a198ac', '#6b6587', '#e0aa80', '#efc28a', '#a198ac', '#567484'][Math.floor(x / 3) % 6];
        const surf = 78 + (Math.floor(x / 11) % 4) + roll(2);
        if (surf > y) rect(x, y, 1, surf - y, cliff);
        rect(x, y, 1, Math.min(surf - y + 1, roll(4) + 3), '#64a832');
        rect(x, y + roll(2), 1, 1, 'u');
        if (x % 7 < 4) rect(x, Math.max(y, surf) + roll(2), 2, 1, 'h');
      }
      for (const [x, y] of [
        [121, 61],
        [147, 58],
        [158, 61],
      ])
        bush(x, y, 4);
      for (const x of [118, 150, 161]) {
        rect(x, 58, 9, 10, 'h');
        rect(x + 6, 58, 3, 10, '#91bde7');
        for (let i = 0; i < 6; i++) rect(x + 4 - i, 54 + i, 1 + 2 * i, 1, 'p');
        rect(x + 4, 62, 2, 5, 'a');
      }
      for (let y = 38; y < 66; y++) {
        const n = 4 + Math.floor((y - 38) / 11);
        rect(136 - n, y, 2 * n + 1, 1, '#87add5');
        rect(136 - n, y, n + 2, 1, 'h');
        if (y > 46 && y < 54) {
          rect(136 - n, y, 2 * n + 1, 1, 'r');
          rect(136 - n, y, n + 2, 1, 'p');
        }
      }
      rect(130, 32, 13, 7, 'd');
      rect(131, 33, 11, 4, 'o');
      rect(132, 33, 4, 4, 'y');
      rect(137, 33, 3, 4, 'l');
      rect(129, 38, 15, 2, 'v');
      rect(136, 22, 1, 10, 'k');
      for (let i = 0; i < 6; i++) rect(136 - i, 26 + i, 1 + i * 2, 1, i < 5 ? 'p' : 'r');
      rect(134, 43, 2, 3, 'a');
      rect(134, 58, 2, 4, 'v');
      rect(51, 88, 22, 2, 'r');
      rect(54, 90, 16, 2, 'v');
      rect(63, 68, 1, 20, 't');
      for (let i = 1; i < 18; i++) {
        const n = Math.ceil(i * 0.62);
        rect(63 - n, 68 + i, n, 1, 'h');
        rect(65, 68 + i, Math.ceil(n * 0.6), 1, '#ffebbe');
      }
      for (const [x, y] of [
        [73, 33],
        [82, 30],
        [88, 35],
      ])
        stamp(x, y, ['tt....tt', '..t..t..', '...tt...']);
      // Window joinery and seat.
      for (const [x, d] of [
        [26, 1],
        [164, -1],
      ])
        for (let i = 0; i < 29; i++) {
          const n = Math.round(29 - Math.sqrt(29 * 29 - (i - 29) * (i - 29)));
          rect(d === 1 ? x : x - n, 12 + i, n + 10, 1, 'b');
          rect(d === 1 ? x + n : x - n, 12 + i, 7, 1, 'o');
        }
      for (const x of [32, 97, 165]) {
        rect(x, 11, 5, 107, 'v');
        rect(x + 1, 11, 2, 107, 'o');
        rect(x + 3, 11, 1, 107, 's');
      }
      rect(34, 49, 135, 4, 'b');
      rect(34, 51, 135, 2, 's');
      rect(25, 115, 148, 8, 'v');
      plank(24, 111, 151, 9, true);
      rect(29, 111, 133, 2, 'l');
      plant(154, 111, 8);
      plant(141, 111, 5);
    }
    function shelves() {
      for (let row = 0; row < 3; row++) {
        const y = 26 + row * 27;
        rect(198, y, 113, 25, 'v');
        rect(200, y + 3, 108, 21, 'k');
        for (let i = 0; i < 9; i++) {
          const x = 204 + i * 12,
            r = roll(5);
          if (r === 0) {
            rect(x - 3, y + 10, 10, 13, 'w');
            rect(x - 2, y + 11, 6, 12, 's');
            rect(x - 3, y + 9, 10, 2, 'c');
            rect(x - 2, y + 14, 2, 5, 'l');
          } else if (r === 1) {
            rect(x - 3, y + 16, 10, 7, 't');
            rect(x - 3, y + 16, 7, 6, 'h');
            rect(x - 3, y + 20, 7, 1, 'p');
            rect(x - 2, y + 10, 8, 6, 'l');
            rect(x - 1, y + 10, 6, 2, 'w');
          } else jar(x, y + 25, roll(7), ['e', 't', 'r'][r - 2], ['u', 'j', 'f'][r - 2]);
        }
        plank(194, y + 24, 118, 7, true);
        rect(194, y + 30, 118, 2, 'k');
      }
    }
    function stove() {
      rect(28, 0, 16, 98, 'k');
      rect(31, 0, 11, 98, 'd');
      rect(38, 0, 3, 98, 'm');
      for (const y of [26, 69]) {
        rect(26, y, 20, 6, 'k');
        rect(27, y + 1, 18, 2, 'm');
      }
      oval(37, 153, 33, 5, 'v');
      for (const x of [16, 53]) {
        rect(x, 137, 8, 17, 'k');
        rect(x + 2, 144, 4, 7, 'm');
      }
      rect(10, 96, 55, 49, 'k');
      rect(12, 98, 51, 45, 'd');
      rect(60, 98, 3, 44, 'm');
      for (const y of [97, 140]) {
        rect(9, y, 57, 5, 'k');
        rect(10, y + 1, 55, 2, 'm');
      }
      oval(36, 118, 17, 14, 'o');
      rect(18, 117, 37, 19, 'o');
      oval(36, 119, 15, 13, 'v');
      rect(20, 118, 33, 16, 'v');
      rect(21, 120, 31, 13, 'r');
      rect(20, 130, 32, 3, 'c');
      rect(53, 116, 7, 4, 'k');
      rect(54, 116, 5, 2, 's');
      // Copper kettle.
      stamp(
        33,
        74,
        [
          '....kkkkkkk....',
          '...kk.....kk...',
          '..kk...k...kk..',
          '..k..kkskk..k..',
          '..kkksossskkk..',
          '..ksoooooowk.kk',
          '.kssoooooowkkok',
          '.ksoooooocwcck.',
          '.kooooooccwwk..',
          '.kcccccccwwk..',
          '..kkkkkkkkk...',
        ],
        2,
      );
    }
    function lamp(x, y) {
      rect(x - 1, 0, 3, y, 'k');
      stamp(
        x - 10,
        y - 6,
        [
          '....kkk....',
          '...kkkkk...',
          '..kwwwwwk..',
          '.kcooooock.',
          'kkkkkkkkkkk',
          '.koyyyyysk.',
          '.kylhhhlsk.',
          '.kylhhhlsk.',
          '.kylhhhlsk.',
          '.koyyyyysk.',
          'kkkkkkkkkkk',
          '.kccooocck.',
          '..kkkkkkk..',
        ],
        2,
      );
      glow(x, y + 8, 28, '#ff842f8e');
    }
    function mail() {
      rect(326, 36, 53, 61, 'v');
      rect(328, 38, 49, 57, 'o');
      rect(329, 40, 47, 53, 'b');
      for (const [x, y] of [
        [334, 45],
        [357, 43],
        [345, 69],
      ]) {
        rect(x + 1, y + 2, 13, 17, 'v');
        rect(x, y, 13, 16, 's');
        rect(x + 2, y + 5, 9, 1, 'c');
        rect(x + 2, y + 7, 6, 1, 'w');
        rect(x + 5, y, 3, 3, 'p');
      }
      rect(326, 94, 55, 22, 'k');
      rect(328, 96, 51, 17, 'r');
      rect(328, 96, 49, 3, 'p');
      stamp(
        338,
        83,
        [
          'kkkkkkkkkkkkkk',
          'kshhhhhhhhhhlk',
          'kllshhhhhhslsk',
          'klllslhhlslssk',
          'klllsrppwllssk',
          'klsslwpwsllssk',
          'kssllllllllssk',
          'ksllllllllllsk',
          'kkkkkkkkkkkkkk',
        ],
        2,
      );
      rect(331, 106, 43, 5, 'v');
      rect(331, 110, 43, 1, 'o');
    }
    function counter() {
      for (let i = 0; i < 7; i++) beam(158 + i * 36, 124, 56);
      for (let i = 0; i < 3; i++) plank(153, 141 + i * 14, 252, 14);
      for (let i = 0; i < 2; i++) plank(146, 119 + i * 11, 264, 11, true);
      rect(148, 119, 249, 2, 'l');
      rect(146, 138, 254, 2, 's');
      rect(146, 141, 254, 4, 'k');
      for (let x = 150; x < 400; x += 36) {
        rect(x, 145, 5, 35, 'v');
        rect(x + 1, 145, 1, 35, 'c');
        for (const y of [147, 174]) rect(x + 1, y, 2, 2, 's');
      }
      // Checkered runner draped over counter.
      rect(232, 121, 42, 54, 'v');
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 13; j++) {
          const stripe = (i % 2) + (j % 2);
          rect(233 + i * 4, 121 + j * 4, 4, 4, (j < 5 ? ['h', 'f', 'p'] : ['l', 'p', 'r'])[stripe]);
        }
      for (let i = 0; i < 10; i++) rect(233 + i * 4, 173, 2, 3 + roll(3), 'h');
      // Tea service.
      oval(186, 127, 25, 3, 'w');
      oval(184, 126, 23, 3, 'l');
      stamp(
        163,
        105,
        [
          '.......kkk.....',
          '......ksssk....',
          '....kkhhhhkk...',
          'kktkktaaaajkkk.',
          'kshkjhhhhhhkahk',
          '.ktjjhhhhhhjkjk',
          '..ktjttttttjkk.',
          '...ktjjjjjjtk..',
          '....ktjhjjtk...',
          '.....kkkkkk....',
        ],
        2,
      );
      stamp(192, 115, ['kkkkkkk.', 'kcooockk', 'khhhhkhk', 'kttttkkk', '.khhhk..', '..kkk...'], 2);
      // Lattice pastry.
      oval(309, 128, 27, 4, 'b');
      oval(308, 126, 25, 4, 'h');
      oval(308, 125, 21, 4, 't');
      oval(308, 121, 20, 6, 'v');
      oval(308, 120, 19, 6, 'c');
      oval(308, 117, 18, 5, 'w');
      oval(308, 116, 18, 5, 'o');
      oval(308, 116, 15, 4, 'r');
      for (let i = 0; i < 4; i++) {
        line(294 + i * 6, 118, 300 + i * 6, 113, 's', 2);
        line(301 + i * 6, 118, 295 + i * 6, 113, 'o', 2);
      }
      for (const dx of [-16, -9, -2, 5, 12]) rect(308 + dx, 121, 4, 2, 's');
      plant(376, 127, 9);
      jar(348, 125, 8, 'e', 'j');
      jar(357, 129, 1, 'r', 'f');
      for (const x of [195, 315]) {
        rect(x - 11, 163, 5, 17, 'k');
        rect(x + 6, 163, 5, 17, 'k');
        oval(x, 164, 20, 6, 'k');
        oval(x, 161, 20, 6, 'b');
        oval(x, 159, 20, 6, 'o');
        oval(x, 158, 18, 5, 'w');
        rect(x - 9, 157, 12, 1, 'c');
      }
    }
    const floor = () => {
      for (let j = 0; j < 4; j++) plank(0, 124 + j * 15, 408, 15, true);
      for (const x of [18, 68, 116, 148]) line(x, 125, x - 49, 180, 'w', 1);
      oval(98, 152, 47, 14, 'v');
      oval(98, 150, 46, 14, 'r');
      oval(98, 150, 43, 12, 's');
      oval(98, 150, 39, 10, 'p');
      oval(98, 150, 32, 8, 'r');
    };
    function decor() {
      for (let x = 0; x < 400; x += 14) {
        rect(x, 0, 14, 140, 'b');
        rect(x, 0, 3, 140, 'v');
        rect(x + 3, 0, 1, 140, 'c');
        for (let i = 0; i < 9; i++) rect(x + 5 + roll(8), roll(125), 1, 7, 'w');
      }
      harbor();
      floor();
      shelves();
      mail();
      for (const x of [8, 170, 312, 384]) beam(x, 0, 125);
      for (let j = 0; j < 2; j++) plank(0, j * 9, 400, 10);
      rect(0, 0, 400, 5, 'k');
      rect(0, 17, 400, 3, 'v');
      for (let i = 0; i < 36; i++) {
        const x = 33 + i * 8,
          y = Math.round(16 + Math.sin((i / 36) * Math.PI) * 8);
        rect(x, y, 8, 2, 'v');
        if (!((i + 1) % 2) && (x < 123 || x > 141))
          for (let j = 0; j < 6; j++) {
            rect(x + j, y + 2 + j * 2, 13 - 2 * j, 2, ['p', 'l', 'j', 's', 'g'][((i - 1) / 2) % 5]);
          }
      }
      stove();
      counter();
      lamp(205, 42);
      lamp(375, 20);
      // A life ring and coiled line hang on a peg.
      rect(175, 54, 3, 3, 'k');
      rect(176, 54, 1, 1, 'l');
      line(175, 56, 167, 67, 's');
      line(176, 56, 185, 67, 's');
      for (let y = -11; y <= 11; y++)
        for (let x = -11; x <= 11; x++) {
          const r = x * x + y * y;
          if (r < 36 || r > 124) continue;
          const band = Math.abs(x) > 4 && Math.abs(y) > 4;
          rect(176 + x, 72 + y, 1, 1, r > 102 || r < 45 ? 'v' : band ? (y > 3 ? 'r' : 'p') : y > 3 ? 's' : 'h');
        }
      for (const [x, y] of [
        [8, 12],
        [20, 8],
        [0, 32],
        [7, 48],
        [396, 29],
        [393, 56],
        [333, 9],
        [398, 153],
        [386, 161],
        [375, 172],
        [3, 159],
        [17, 171],
      ]) {
        bush(x, y, 12);
      }
      for (const x of [22, 192, 330, 397]) {
        const h = 21 + roll(24);
        rect(x, 0, 1, h, 'e');
        for (let y = 0; y < h; y += 5) rect(x + (y % 2 ? 0 : -4), y, 5, 5, ['g', 'u', 'e'][roll(3)]);
      }
      // Bands of light crossing the floor from the open window.
      g.save();
      g.globalAlpha = 0.14;
      for (let i = 0; i < 100; i++) {
        rect(72 + Math.floor(i * 0.61), 80 + i, 23, 1, 'l');
        rect(101 + Math.floor(i * 0.61), 80 + i, 10, 1, 'l');
      }
      g.restore();
      glow(81, 79, 78, '#ffe28036');
      glow(36, 121, 47, '#ff501940');
    }
    decor();
    return layer;
  }

  // Sprite rows use one character per source pixel.
  const almond = [
    '...........kkkkkk............',
    '.........kkhhhhhhkk..........',
    '.......kkhhhhhhhhhhkk........',
    '......khhhhhhhhhhhhhlk.......',
    '......khhhhhhhhhhhlhlk.......',
    '.......khlhhhhlhhlllk........',
    '........khhllhhhhhlk.........',
    '...kkk..kkkkkkkkkkkk..kkk....',
    '..khhhkkkllllllllllkkkhhhk...',
    '..khckbbkkkkkkkkkkkkbbkchk...',
    '..khfbbooooccccccccobbbfhk...',
    '..khboooooccccccccooooobhk...',
    '...kcoooollcccccclloooock....',
    '...kcooolhhhcccclhhhlooock...',
    '..kcccllhhhlcccclhhhhhllck...',
    '..kccclbbbblooooolbbbblcck...',
    '..kcclbkkkkblooolbkkkkblck...',
    '..kcclbkhkkblhhhlbkhkkblck...',
    '..kwhlbkkkkhhhhhhhkkkkblhk...',
    '..kwhhlbbblhhkkkhhlbbblhhk...',
    '...khhffflhhhkkkhhhlfffhk....',
    '...kllhhhhhbhhbhhbhhhhllk....',
    '....kwllhhhhbbhbbhhhhllwk....',
    '.....kbbllhhhhhhhhhllbbk.....',
    '.....kbbbrpppppppprbbbbk.....',
    '....kccbbrpppypppprbbbcck....',
    '...kcccbklrrsysrrlkbbccwck...',
    '...kccbkkhhhlylhhhkkbbcwck...',
    '..kbbbkkhhhhhhhhhhhhkkbbbk...',
    '..kkbkkhhhllllllllhhhkkbbk...',
    '...kkklllllkkkkkklllllkkk....',
  ];
  const sleeping = [
    '..................k......k....',
    '...........kkkkk.kok....kok...',
    '.......kkkkooccckkffkkkkffk...',
    '.....kkooccooccckofocococok...',
    '....kocccoccooocohoococoohok..',
    '...kooccocllhhhhhhooooooohhk..',
    '...koocloohhhhhhhhhhhhhhhhhk..',
    '..kocccohhhhhhvhkkkhhhlkkkhk..',
    '..koccoohhhhhlfflhhhphhhlffk..',
    '..kccccohhhhhhhhhhhlvllhhhlk..',
    '...kwhhhhhhhhhhlhhhlllhhhhk...',
    '....kkkkkkkkkkkkkkkkkkkkkk....',
  ];
  function paintFrame(g, t, state) {
    const box = (x, y, w, h, c) => {
      g.fillStyle = colors[c] || c;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const stamp = (x, y, rows, z = 1) => {
      for (let r = 0; r < rows.length; r++) {
        for (let i = 0; i < rows[r].length; i++)
          if (rows[r][i] !== '.') box(x + i * z, y + r * z, z, z, rows[r][i]);
      }
    };
    // The host is a red panda, with a little sailor's knot and a paper hat.
    const talks = state.choice === 'rumor' && t - state.since < 2;
    const b = talks ? Math.floor(Math.sin(12 * t) * 1.2) : Math.round(Math.sin(2 * t));
    stamp(223, 61 + b, almond, 2);
    if (t > 0 && t % 4.75 > 4.54) {
      for (const x of [237, 257]) {
        box(x, 93 + b, 8, 6, 'b');
        box(x, 97 + b, 8, 2, 'k');
      }
    }
    if (talks && Math.sin(16 * t) > 0.15) box(249, 105 + b, 4, 3, 'p');
    for (const x of [230, 260]) stamp(x, 116, ['..kkkk..', '.kccccck.', 'kbhhhhhk', 'khlhlhlk', '.kkkkkk.'], 2);
    // Fire dances in the stove behind the iron grate.
    for (let i = 0; i < 8; i++) {
      const x = 22 + i * 3.5,
        h = 7 + Math.round(4 * Math.sin(5 * t + 2 * i) + 4 * Math.sin(8 * t - i * 0.6));
      box(x, 130 - h, 5, h + 3, 'c');
      box(x + 1, 128 - h, 2, h, 'o');
      box(x + 1, 133 - h * 0.68, 3, Math.ceil(h * 0.68), 'y');
      box(x, 133 - h * 0.4, 2, Math.ceil(h * 0.4), 'l');
    }
    for (const y of [127, 131]) box(20, y, 32, 1, 'v');
    for (const x of [24, 32, 40, 48]) box(x, 118, 1, 16, 'v');
    // Under the sun a little white-and-orange cat curls up on the mat.
    const awake = state.choice === 'cat' && t - state.since < 4;
    const catY = awake ? 124 : 126 + Math.round(Math.sin(t * 3));
    stamp(70, catY, sleeping, 2);
    if (awake) {
      for (const x of [102, 116]) {
        box(x, catY + 12, 6, 6, 'k');
        box(x + 2, catY + 12, 2, 2, 'h');
      }
      const n = Math.floor(Math.sin(4 * t) * 2);
      stamp(112, 108 + n, ['.pp.pp.', 'pffpppp', 'phppppp', '.ppppp.', '..prp..', '...r...'], 2);
    } else {
      for (let i = 0; i < 2; i++) {
        const p = (t * 0.48 + i * 0.5) % 1;
        stamp(119 + Math.floor(p * 10), 111 - Math.floor(p * 20), ['kkkkk', '...k.', '..k..', '.k...', 'kkkkk']);
      }
    }
    stamp(
      68,
      139,
      [
        '.kkk................',
        'koockk..............',
        'kcoockkkkkkkkkkkk...',
        'kocccooocccoooocc...',
        '.koccccoccoooccoc...',
        '..kkkkkkkkkkkkkkkk..',
      ],
      2,
    );
    // Reflections, dust, steam and a fresh cup for Quetzal.
    for (let i = 0; i < 16; i++) {
      const x = 41 + ((i * 19) % 108),
        y = 80 + ((i * 17) % 23);
      if ((x < 97 || x > 102) && (x < 132 || y < 88) && Math.sin(t * 3 + i * 4.2) > 0.57)
        box(x, y, 1 + (i % 4), 1, 'h');
    }
    for (let i = 0; i < 15; i++) {
      const x = 68 + i * 6 + Math.sin(t + i) * 3,
        y = 67 + ((t * 5 + i * 19) % 88);
      if (Math.cos(t + i) > 0) box(x, y, 1 + (i % 2), 1, '#fff7cfce');
    }
    const tea = state.choice === 'tea';
    const stream = (x, y, scale) => {
      for (let i = 0; i < 4; i++) {
        const n = (t * 0.75 + i / 4) % 1;
        box(x + Math.sin(n * 7) * 2 * scale, y - n * 13 * scale, 2, 2, '#fff8dad0');
      }
    };
    stream(199, 113, tea ? 1.8 : 1);
    stream(306, 109, 1.25);
    stream(58, 80, 1.4);
    if (tea) {
      stamp(206, 119, ['.kkkkk.', 'kgggggk', 'kgugggk', '.kgggk.', '..kgk..'], 1);
      box(208, 116, 1, 10, 'e');
      stamp(207, 112, ['.uuuu..', 'uugg...', '..gg..g', '..ggggu'], 1);
      if (t - state.since < 1.7)
        stamp(194, 89, ['.pp.pp.', 'pffpppp', 'phppppp', '.ppppp.', '..prp..', '...r...'], 2);
    }
    for (const spot of state.spots) {
      const [x, y] = spot.mark;
      if (state.over === spot.id) {
        const offset = Math.floor(Math.sin(t * 5) * 1.4);
        stamp(x - 5, y - 6 + offset, [
          'kkkkkkkkkkk',
          'kyyyyyyyyyk',
          '.kyyyyyyyk.',
          '..kyyyyyk..',
          '...kyyyk...',
          '....kyk....',
          '.....k.....',
        ]);
      } else if (Math.sin(t * 2.2 + x) > 0.1) {
        stamp(x - 3, y - 3, ['...y...', '...h...', '..hhh..', 'yhhhhhy', '..hhh..', '...h...', '...y...']);
      }
    }
  }

  window.BellInn = class BellInn {
    constructor(
      container,
      {
        lang = 'zh',
        motion = () => true,
        rumor = () => '',
        fish = () => {},
        courier = () => {},
        chime = () => {},
      } = {},
    ) {
      const tr = (zh, en) => (lang === 'en' ? en : zh);
      const state = (this.state = {
        t: 0,
        over: '',
        choice: '',
        since: 0,
        spots: [
          { id: 'cat', cursor: 'talk', label: tr('摸摸猫', 'Pet cat'), rect: [65, 119, 80, 61], mark: [89, 113] },
          { id: 'fish', cursor: 'travel', label: tr('去垂钓', 'Fish'), rect: [34, 17, 131, 100], mark: [84, 66] },
          { id: 'tea', cursor: 'hand', label: tr('点杯茶', 'Tea'), rect: [146, 67, 76, 112], mark: [177, 90] },
          {
            id: 'rumor',
            cursor: 'talk',
            label: tr('听传闻', 'Stories'),
            rect: [222, 36, 82, 143],
            mark: [250, 49],
          },
          {
            id: 'courier',
            cursor: 'inspect',
            label: tr('看委托', 'Errands'),
            rect: [314, 31, 82, 91],
            mark: [350, 64],
          },
        ],
      });
      const root = (this.root = document.createElement('section'));
      root.className = 'bell-inn';
      root.lang = tr('zh-CN', 'en');
      root.innerHTML =
        '<div class="bell-room"><canvas width="400" height="180" aria-hidden="true"></canvas></div>' +
        '<div class="bell-message" role="status" aria-live="polite" aria-atomic="true"><strong></strong><p></p></div>' +
        '<div class="bell-choices" role="group"></div>';
      container.replaceChildren(root);
      this.brush = root.querySelector('canvas').getContext('2d');
      const room = root.querySelector('.bell-room'),
        bar = root.querySelector('.bell-choices');
      const title = root.querySelector('strong'),
        message = root.querySelector('p');
      bar.setAttribute('aria-label', tr('听潮旅店', 'The Low Tide Inn'));
      const host = tr('掌柜 · 杏仁', 'Almond · Innkeeper');
      const say = (who, what) => {
        title.textContent = who;
        message.textContent = what;
      };
      say(
        host,
        tr(
          '信使，给你留了靠窗的位置。炉子旁那张椅子嘛……盐花先来的。',
          'Quetzal! I saved you a seat by the window. As for the one by the stove… Flake got there first.',
        ),
      );
      const purr = [
        tr(
          '一只软乎乎的爪子按住了你的围巾。看来得再坐一会儿。',
          'A soft paw pins down your scarf. Looks like you’ll be staying a little longer.',
        ),
        tr(
          '盐花翻了个身，把暖烘烘的肚皮朝向你。伸手前，最好再想想。',
          'Flake rolls over, offering a warm, fuzzy belly. Think carefully before you reach for it.',
        ),
        tr(
          '呼噜，呼噜……你这才知道，掌柜说的第二把水壶是什么。',
          'Purrr, purrr… So this is what Almond meant by the second kettle.',
        ),
      ];
      const pours = [
        tr(
          '薄荷从窗台上现摘的。茶钱？下回带一颗海边的漂亮石子来。',
          'Mint, fresh from the sill. The price? Bring me a pretty pebble from the shore next time.',
        ),
        tr(
          '第二杯加了蜂蜜。拿块苹果派吧，趁它还烫得舌头直跳。',
          'Honey in this one. Take a slice of apple pie while it’s still hot enough to make your tongue dance.',
        ),
        tr('这杯是给盐花的。别笑，里面只有温水。', 'This one’s for Flake. Don’t laugh, it’s just warm water.'),
      ];
      let pats = 0,
        teas = 0;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.motion = () => !reduced.matches && motion();
      this.layer = scene();
      const highlight = (id) => {
        if (id === state.over) return;
        state.over = id;
        for (const b of bar.children) b.classList.toggle('bell-hover', b.dataset.spot === id);
        this.paint();
      };
      const choose = (id) => {
        // Keep the previous conversation and animation when a side panel opens.
        if (id === 'fish') return fish();
        if (id === 'courier') return courier();
        state.since = state.t;
        state.choice = id;
        if (id === 'rumor') say(host, rumor());
        if (id === 'tea') {
          say(host, pours[teas++ % pours.length]);
          window.IslandTrips?.award?.('harbor-11');
        }
        if (id === 'cat') {
          say(tr('店猫 · 盐花', 'Flake · Inn cat'), purr[pats++ % purr.length]);
          window.IslandTrips?.award?.('harbor-12');
        }
        for (const b of bar.children) b.classList.toggle('bell-active', b.dataset.spot === id);
        if (id === 'cat' && pats % 3 === 0) chime('win');
        this.paint();
      };
      const place = (hit, [x, y, w, h]) => {
        hit.style.cssText =
          'left:' +
          (x / W) * 100 +
          '%;top:' +
          (y / H) * 100 +
          '%;width:' +
          (w / W) * 100 +
          '%;height:' +
          (h / H) * 100 +
          '%';
      };
      const extras = [];
      for (const spot of state.spots) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.spot = spot.id;
        b.dataset.cursor = spot.cursor;
        b.textContent = spot.label;
        b.onclick = () => choose(spot.id);
        b.onfocus = () => highlight(spot.id);
        b.onblur = () => highlight('');
        b.onpointerenter = () => highlight(spot.id);
        b.onpointerleave = () => highlight('');
        bar.append(b);
        // Duplicate pointer targets on the illustration, with one keyboard stop per command.
        const hit = document.createElement('button');
        hit.type = 'button';
        hit.className = 'bell-hit';
        hit.dataset.cursor = spot.cursor;
        hit.title = spot.label;
        hit.setAttribute('aria-label', spot.label);
        hit.tabIndex = -1;
        hit.onpointerenter = () => highlight(spot.id);
        hit.onpointerleave = () => highlight('');
        hit.onclick = () => choose(spot.id);
        room.append(hit);
        place(hit, spot.rect);
        if (spot.id === 'tea') {
          // The kettle and pastry belong to the same tea service as the cup.
          for (const rect of [
            [3, 67, 62, 87],
            [279, 102, 60, 40],
          ]) {
            const alias = hit.cloneNode();
            alias.onclick = hit.onclick;
            alias.onpointerenter = hit.onpointerenter;
            alias.onpointerleave = hit.onpointerleave;
            extras.push(alias);
            place(alias, rect);
          }
        }
      }
      room.append(...extras);
      const tick = () => {
        state.t += 0.1;
        this.paint();
      };
      const sync = () => {
        clearInterval(this.timer);
        if (this.paused || document.hidden || !root.isConnected) return;
        this.paint();
        if (this.motion()) this.timer = setInterval(tick, 100);
      };
      this.pause = (paused) => {
        this.paused = paused;
        sync();
      };
      this.events = new AbortController();
      reduced.addEventListener('change', sync, { signal: this.events.signal });
      sync();
    }
    paint() {
      if (this.paused || document.hidden) return;
      this.brush.drawImage(this.layer, 0, 0);
      paintFrame(this.brush, this.motion() ? this.state.t : 0, this.state);
    }
    destroy() {
      this.events.abort();
      clearInterval(this.timer);
      this.root.remove();
    }
  };
})();
