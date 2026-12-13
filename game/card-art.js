// Quetzal's island postcards. The landscape, postage seal and lettering
// occupy separate pixel grids so even small print stays legible on export.
(() => {
  'use strict';

  const ink = '#142540',
    paper = '#fff3cf',
    ivory = '#fffeec',
    gilt = '#ffcf62';
  const { sin, cos, PI, round, floor, abs, sqrt, max, min } = Math;
  const tau = PI * 2;
  const domain = 'quetzal-china.github.io';
  const profiles = {
    // Place, English label, sky and water palette, ink, collectible.
    diorama: ['风铃港沙盘', 'Port Diorama', 'day', '#14608a', 'tower'],
    harbor: ['风铃港', 'Bellport', 'day', '#14608a', 'boat'],
    grove: ['回声林', 'Echo Grove', 'grove', '#126450', 'bell'],
    ruins: ['潮汐遗迹', 'Tidal Ruins', 'jade', '#036366', 'lens'],
    summit: ['星落峰', 'Starfall Peak', 'dawn', '#614a95', 'feather'],
    beacon: ['灯塔之心', 'Beacon Core', 'night', '#3b4b94', 'lamp'],
    bay: ['月栖湾', 'Moonwake Bay', 'sunset', '#963954', 'shell'],
    voyage: ['逐星海', 'Starwake Sea', 'dusk', '#265d94', 'star'],
    fish: ['潮汐垂钓', 'Tide Fishing', 'jade', '#065c75', 'fish'],
    sky: ['天色印记', 'Sky Stamps', 'dawn', '#904c74', 'sun'],
    radio: ['海岛电台', 'Island Radio', 'sunset', '#813e42', 'radio'],
    courier: ['群岛邮局', 'Island Post', 'day', '#a14637', 'mail'],
    coast: ['晴空海岸', 'Sunny Coast', 'day', '#167370', 'flower'],
    room: ['海边小屋', 'Seaside Room', 'day', '#925231', 'key'],
    stars: ['星空', 'Starlight', 'night', '#583991', 'star'],
    orbit: ['环星轨道', 'Orbit', 'cosmos', '#673789', 'planet'],
    cloud: ['云海', 'Cloud Sea', 'day', '#256aa2', 'cloud'],
    snow: ['雪境', 'Snowfall', 'snow', '#325895', 'snow'],
    arcade: ['街机厅', 'Arcade', 'neon', '#893566', 'game'],
    neon: ['霓虹', 'Neon', 'neon', '#863366', 'disc'],
    ascii: ['字符夜海', 'Whalesong Sound', 'matrix', '#005d72', 'whale'],
    valley: ['夜谷', 'Night Valley', 'night', '#423677', 'star'],
    eclipse: ['日蚀台', 'Eclipse Dais', 'cosmos', '#81294a', 'eclipse'],
    magic: ['魔法战斗', 'Star Magic', 'night', '#452084', 'spellbook'],
    train: ['海岸列车', 'Coast Express', 'sunset', '#89374b', 'ticket'],
    reef: ['珊瑚礁', 'Coral Reef', 'jade', '#105b80', 'coral'],
    music: ['海岸乐章', 'Sea Songs', 'dusk', '#683b80', 'note'],
    forge: ['工坊', 'Workshop', 'forge', '#903734', 'gem'],
    islands: ['群岛', 'The Islands', 'day', '#185580', 'compass'],
  };
  const palettes = {
    // Sky zenith / middle / horizon, water at horizon / shore, mountain / earth.
    day: ['#1765c6', '#43c8f1', '#ffefa1', '#1474c7', '#20cbbf', '#547eae', '#175685'],
    jade: ['#036fa7', '#52e4d4', '#fff7bc', '#1689ad', '#1cd9b0', '#3c94a9', '#1d667c'],
    grove: ['#036783', '#5fc897', '#fffaa0', '#62bda2', '#126685', '#4baf81', '#147c60'],
    dawn: ['#6353b9', '#ef91bf', '#ffe69b', '#9e76b3', '#2b66ae', '#a876aa', '#674c90'],
    sunset: ['#442a89', '#f36784', '#ffd86c', '#f88a56', '#3e397a', '#b95772', '#713963'],
    dusk: ['#142b85', '#8054bd', '#ffb387', '#f08487', '#143e79', '#774f97', '#3d377d'],
    night: ['#050f43', '#263a96', '#e888a3', '#166ac2', '#141c5c', '#414b9b', '#132264'],
    snow: ['#274592', '#74bcea', '#ffe4be', '#63a8db', '#3666a1', '#6389ba', '#315088'],
    cosmos: ['#140835', '#592386', '#e773aa', '#60317a', '#280f52', '#9447a9', '#442563'],
    neon: ['#15083a', '#7f168e', '#ff8b61', '#ab297e', '#2e1458', '#8a328d', '#42155c'],
    matrix: ['#041c2d', '#07504d', '#91f982', '#107356', '#002733', '#008b70', '#01575b'],
    forge: ['#241539', '#983157', '#ff993a', '#f36527', '#581b37', '#963850', '#4a203e'],
  };
  const locationFor = (item) => (Object.hasOwn(profiles, item.group) ? item.group : 'islands');
  function groupName(group, lang) {
    return Object.hasOwn(profiles, group) ? profiles[group][lang === 'en' ? 1 : 0] : '';
  }
  function hash(str) {
    let n = 0x31be92d;
    for (const c of str) n = Math.imul(n ^ c.codePointAt(0), 16777619);
    return n >>> 0;
  }
  function grid(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d', { willReadFrequently: width === 24 });
    g.imageSmoothingEnabled = false;
    function box(c, x, y, w = 1, h = 1) {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), round(w), round(h));
    }
    function line(c, x, y, u, v, w = 1) {
      const n = max(1, Math.ceil(max(abs(x - u), abs(y - v))));
      for (let j = 0; j <= n; j++) box(c, x + ((u - x) * j) / n, y + ((v - y) * j) / n, w, w);
    }
    function oval(c, x, y, r, s = r) {
      s = max(0, round(s));
      for (let i = -s; i <= s; i++) {
        const half = round(r * sqrt(1 - (i * i) / (s + 0.16) ** 2));
        box(c, x - half, y + i, 2 * half + 1);
      }
    }
    function shape(c, points) {
      const ys = points.map((pt) => pt[1]);
      for (let y = round(min(...ys)); y < max(...ys); y++) {
        const hits = [];
        for (let i = 0; i < points.length; i++) {
          const [x1, y1] = points[i],
            [x2, y2] = points[(i + 1) % points.length];
          if (y1 > y !== y2 > y) hits.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
        }
        hits.sort((a, b) => a - b);
        for (let i = 0; i < hits.length; i += 2)
          box(c, round(hits[i]), y, max(1, round(hits[i + 1]) - round(hits[i]) + 1));
      }
    }
    function wash(colors, y, stop) {
      const fill = g.createLinearGradient(0, y, 0, stop);
      colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
      box(fill, 0, y, width, stop - y);
    }
    function glow(c, x, y, r) {
      const fill = g.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, c + 'ed');
      fill.addColorStop(0.38, c + '52');
      fill.addColorStop(1, c + '00');
      box(fill, x - r, y - r, 2 * r + 1, 2 * r + 1);
    }
    function spark(c, x, y, r = 2) {
      box(c, x - r, y, r * 2 + 1);
      box(c, x, y - r - 1, 1, r * 2 + 3);
      if (r > 2) box(c, x - 1, y - 1, 3, 3);
      box(ivory, x, y);
    }
    return { canvas, g, box, line, oval, shape, wash, glow, spark };
  }

  // The four night maps share a little character press. At 6 by 8 pixels
  // per cell every +, # and slash survives the exact 2× zoom on the print.
  const matrices = {
    '.': [0, 0, 0, 0, 0, 4, 4],
    ':': [0, 4, 4, 0, 0, 4, 4],
    ',': [0, 0, 0, 0, 0, 4, 8],
    '-': [0, 0, 0, 31, 0, 0, 0],
    '=': [0, 0, 31, 0, 31, 0, 0],
    '~': [0, 0, 9, 22, 0, 0, 0],
    _: [0, 0, 0, 0, 0, 0, 31],
    '+': [0, 4, 4, 31, 4, 4, 0],
    '*': [4, 21, 14, 31, 14, 21, 4],
    x: [0, 0, 17, 10, 4, 10, 17],
    X: [17, 17, 10, 4, 10, 17, 17],
    '#': [10, 31, 10, 10, 31, 10, 0],
    '%': [17, 17, 2, 4, 8, 17, 17],
    '@': [14, 17, 23, 21, 23, 16, 15],
    o: [0, 0, 14, 17, 17, 14, 0],
    O: [14, 17, 17, 17, 17, 17, 14],
    '|': [4, 4, 4, 4, 4, 4, 4],
    '/': [1, 1, 2, 4, 8, 16, 16],
    '\\': [16, 16, 8, 4, 2, 1, 1],
    '^': [4, 10, 17, 0, 0, 0, 0],
    '[': [14, 8, 8, 8, 8, 8, 14],
    ']': [14, 2, 2, 2, 2, 2, 14],
    '<': [0, 2, 4, 8, 4, 2, 0],
    '>': [0, 8, 4, 2, 4, 8, 0],
    V: [17, 17, 17, 17, 17, 10, 4],
    A: [4, 10, 17, 17, 31, 17, 17],
    '!': [4, 4, 4, 4, 4, 0, 4],
    M: [17, 27, 21, 17, 17, 17, 17],
  };

  function nightPrint(place, seed, variant) {
    const { canvas, box, wash, glow } = grid(396, 300);
    const sea = ['#0d1b41', '#164576', '#1782ab', '#39cbdc', '#8efefa', '#fffecc'];
    const mist = ['#191944', '#373372', '#6d6bca', '#ae95ff', '#e7c3ff', '#fffaeb'];
    const dawn = ['#361739', '#72233e', '#cb4053', '#ff7750', '#ffcb6b', '#ffffc2'];
    const magic = ['#2b1548', '#612784', '#a153be', '#e677fd', '#ffa8d4', '#fff7d2'];
    const palette = { ascii: sea, valley: mist, eclipse: dawn, magic }[place];
    const rand = (n) => floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const width = 66,
      height = 37;
    const cells = new Array(width * height);
    function put(x, y, symbol, inks = palette, level = 4) {
      x = round(x);
      y = round(y);
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      cells[x + y * width] = symbol === ' ' ? null : [symbol, inks[min(5, max(0, round(level)))]];
    }
    const string = (x, y, s, inks, tone) => {
      for (let i = 0; i < s.length; i++) put(x + i, y, s[i], inks, tone);
    };
    function star(x, y, inks = palette, size = 1) {
      for (let i = 1; i <= size; i++) {
        put(x - i, y, '-', inks, 5 - i);
        put(x + i, y, '-', inks, 5 - i);
        put(x, y - i, '|', inks, 5 - i);
        put(x, y + i, '|', inks, 5 - i);
      }
      put(x, y, '*', inks, 5);
    }
    function stroke(x, y, u, v, char, inks, tone) {
      const steps = max(1, Math.ceil(max(abs(x - u), abs(y - v))));
      for (let i = 0; i <= steps; i++)
        put(x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, char, inks, tone);
    }
    function shine(x, y, inks, r) {
      glow(inks[2], x * 6 + 3, y * 8 + 4, r);
    }
    function sliver(x, y, r, inks, eclipse = false) {
      shine(x, y, inks, r * 13);
      for (let j = -r - 2; j <= r + 2; j++)
        for (let i = -r - 2; i <= r + 2; i++) {
          const d = Math.hypot(i, j * 1.33);
          if (d > r + 1.25) continue;
          if (d > r) put(x + i, y + j, '*', inks, 3 + rand(3));
          else if (eclipse && d < r - 1.35) {
            put(x + i, y + j, ' ');
            box('#08061a', (x + i) * 6, (y + j) * 8 + 1, 6, 8);
          } else put(x + i, y + j, rand(4) === 0 ? '@' : '#', inks, 4 + rand(2));
        }
    }
    // The night sea, violet ravine, eclipse and star duel each have
    // their own horizon. Only the ink behind the letters is continuous.
    wash(['#030816', palette[0], '#060318'], 0, 300);
    for (let i = 0; i < 320; i++) {
      const x = rand(width),
        y = rand(30);
      if (i % 61 === 0) star(x, y);
      else put(x, y, ['.', '.', ':', '+'][rand(4)], palette, 1 + rand(4));
    }
    function mountains(y, inks) {
      for (let x = 0; x < width; x++) {
        const top = round(y - 1.5 * cos(x * 0.43) - 2 * sin(x * 0.2) - abs(x - 33) * 0.12) - rand(2);
        for (let j = top; j <= y; j++) put(x, j, j === top ? '^' : 'x%#:'[rand(4)], inks, j === top ? 3 : 1);
      }
    }
    function tide(start, xLight, inks) {
      for (let y = start; y < height; y++)
        for (let x = 0; x < width; x++) {
          const d = abs(x - xLight),
            light = d < rand(7) + (y - start) * 0.42;
          const symbol = light ? '~-===*'[rand(6)] : ' .,~-='[rand(6)];
          put(x, y, symbol, light ? inks : sea, light ? 3 + rand(3) : rand(3));
        }
    }
    if (place === 'ascii') {
      sliver(21, 9, 7, sea);
      mountains(21, sea);
      tide(22, 20, sea);
      // The lamp, distant harbor lights and the whale surfacing.
      const tower = [
        '    +    ',
        '   /^\\   ',
        '  /===\\  ',
        '  [*O*]  ',
        ' =|###|= ',
        '  |x%x|  ',
        '  |x.x|  ',
        ' /#xxx#\\ ',
      ];
      tower.forEach((s, j) => string(47, 8 + j, s, sea, 3 + rand(2)));
      shine(51, 11, dawn, 22);
      string(50, 11, '***', dawn, 5);
      for (let i = 0; i < 21; i++) put(44 + rand(21), 17 + rand(4), 'o', dawn, 3 + rand(3));
      // A bright arched back, forked tail and one golden eye.
      const whale = [
        '         ___==~~~~~==___',
        '     _=##XXXX######XXXX##=_',
        '   /##XX%xxxxxxxxxxxxx%XX##\\       ___  ___',
        '  /#X%xx:::.........::::x%X#\\      \\#%\\/%#/',
        ' |#Xx: O    ..........   .:x%\\      \\#%%#/',
        ' \\Xx:..  ..___..    ..   .:XX#====##XX#/',
        '  \\________\\##\\_____________~========~/',
        '    ~=xxxxx=\\XX\\===xxxx====~~',
        '       ~=====\\%#\\===~~',
        '              \\_V',
      ];
      whale.forEach((row, j) => {
        const start = row.search(/[^ ]/);
        for (let u = start; u < row.length; u++) {
          const ch = row[u];
          const level =
            ch === 'X' || ch === 'x' ? 2 : ch === '.' || ch === ':' ? 1 : ch === '%' ? 3 : ch === '#' ? 4 : 5;
          put(8 + u, 14 + j, ch, ch === 'O' ? dawn : sea, level);
        }
      });
      string(25, 13, '// \\\\', sea, 3);
      string(24, 12, '~  |  ~', sea, 3);
      star(34 + variant, 23, sea);
      for (let j = 0; j < 25; j++) put(7 + rand(40), 24 + rand(3), '~', sea, 3 + rand(3));
    } else if (place === 'valley') {
      sliver(31, 8, 6, mist);
      mountains(23, mist);
      for (let x = 0; x < 66; x++) {
        const y = round(33 - 0.8 * abs(x - 32) - 2 * sin(x * 0.72));
        for (let i = y; i < 37; i++) put(x, i, i === y ? '^' : '#%x.'[rand(4)], mist, i === y ? 3 : rand(2));
      }
      for (let i = 0; i < 3; i++) {
        const cx = [10, 33, 55][i],
          cy = [21, 17, 22][i];
        shine(cx, cy - 3, sea, 24);
        for (let j = 0; j < 8; j++) {
          const w = 7 - j;
          for (let u = -w; u <= w; u++)
            put(cx + u, cy + j, j === 0 ? '=' : 'x%#'[rand(3)], mist, j === 0 ? 5 : 2 + rand(2));
        }
        put(cx - 5, cy - 2, '|', mist, 3);
        put(cx + 5, cy - 2, '|', mist, 3);
        star(cx, cy - 4, i === 1 ? dawn : sea, 2);
      }
      for (let i = 0; i < 2; i++) {
        const start = i === 0 ? 13 : 37;
        for (let dx = 0; dx < 16; dx++) {
          const h = (i === 0 ? 21 : 17) + ((i === 0 ? -4 : 5) * dx) / 15 + sin((PI * dx) / 15) * 3;
          put(start + dx, h, '=', dawn, 4);
          put(start + dx, h - 2, '~', mist, 3);
          if (dx % 4 === 0) put(start + dx, h - 1, '|', mist, 5);
        }
      }
      // A waterfall from the hanging temple.
      for (let x = 29; x <= 36; x++)
        for (let j = 22; j < 37; j++) {
          put(x, j, rand(3) ? '|' : ':', sea, 1 + rand(4));
        }
      for (let i = 0; i < 8; i++) star(rand(66), 22 + rand(11), dawn);
    } else if (place === 'eclipse') {
      // Ember corona with a cool star shrine in the center.
      for (let i = 0; i < 70; i++) {
        const angle = (tau * i) / 70,
          r = 13 + rand(8);
        stroke(
          33 + cos(angle) * 11,
          11 + sin(angle) * 8,
          33 + cos(angle) * r,
          11 + sin(angle) * r * 0.75,
          '=~*:'[rand(4)],
          dawn,
          1 + rand(3),
        );
      }
      sliver(33, 11, 10, dawn, true);
      star(41, 6, dawn, 2);
      mountains(24, magic);
      tide(25, 33, dawn);
      for (const x of [13, 21, 45, 53]) {
        const h = x === 13 || x === 53 ? 10 : 7;
        for (let j = 0; j < h; j++) string(x - 1, 24 - j, '|#|', mist, 3);
        string(x - 2, 24 - h, '[===]', dawn, 4);
        star(x, 21 - h, magic);
      }
      for (let j = 0; j < 12; j++) {
        const w = 4 + j;
        string(33 - w, 22 + j, '[' + '='.repeat(w * 2 - 1) + ']', mist, 2 + (j % 2));
        put(33, 22 + j, j % 2 ? '*' : '+', dawn, 4);
      }
      star(33, 19, sea, 2);
    } else {
      // Radiating wheel of spells and a pair of rising waves.
      shine(33, 14, magic, 116);
      const side = variant % 2 === 0 ? sea : dawn;
      for (const r of [8, 13, 15, 19])
        for (let i = 0; i < 128; i++) {
          const angle = (i * tau) / 128;
          put(
            33 + cos(angle) * r,
            14 + sin(angle) * r * 0.75,
            r === 15 ? '#' : r === 13 ? 'o' : i % 2 ? '.' : '+',
            r === 19 ? magic : side,
            3 + rand(3),
          );
        }
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6 - PI / 2,
          b = a + tau / 3;
        const x = 33 + cos(a) * 13,
          y = 14 + sin(a) * 9.75;
        stroke(x, y, 33 + cos(b) * 13, 14 + sin(b) * 9.75, '+', magic, 4);
        star(x, y, dawn, 1);
      }
      for (let y = 0; y < 7; y++)
        string(
          30,
          11 + y,
          ['   ^   ', '  /#\\  ', ' /@@@\\ ', '<@***@>', ' \\@@@/ ', '  \\#/  ', '   V   '][y],
          dawn,
          5,
        );
      for (const dir of [-1, 1]) {
        const spell = dir === 1 ? dawn : sea;
        for (let i = 0; i < 25; i++) {
          const x = 33 + dir * (9 + i),
            y = 20 + sin(i * 0.21) * 6;
          for (let j = 0; j < 4; j++) put(x, y + rand(5), '#~*x'[rand(4)], spell, 2 + j);
        }
        star(33 + dir * 13, 23, spell, 2);
        for (let i = 0; i < 18; i++) {
          const y = round(29 - 2 * sin(i / 6));
          for (let j = 0; j < 4; j++) put(33 + dir * i, y + j, j === 0 ? '=' : '~', j === 3 ? dawn : mist, 4);
        }
      }
    }
    // A small amount of the local ink fills each glyph's footprint. It
    // keeps silhouettes visible when the handbook uses half-size thumbnails.
    cells.forEach((cell, i) => {
      if (!cell) return;
      const [ch, c] = cell;
      const dots = matrices[ch],
        x = (i % width) * 6,
        y = floor(i / width) * 8 + 1;
      if (!dots) return;
      box(c + '2a', x, y, 6, 8);
      dots.forEach((mask, j) => {
        for (let u = 0; u < 5; u++) if (mask & (16 >> u)) box(c, x + u, y + j);
      });
    });
    return canvas;
  }

  // A landscape has no clock or personal metadata. The card identity only
  // controls fixed variations in light, foliage, waves and distant settlements.
  function scene(place, seed, item) {
    if (['ascii', 'valley', 'eclipse', 'magic'].includes(place))
      return nightPrint(place, seed, edition(item));
    const { canvas, g, box, line, oval, shape, wash, glow, spark } = grid(198, 150);
    const rand = (n) => floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
    const pick = (xs) => xs[rand(xs.length)];
    const v = edition(item);
    const climate = {
      diorama: ['sunset', 'night', 'day'],
      harbor: ['day', 'sunset', 'night'],
      grove: ['grove', 'sunset', 'night'],
      ruins: ['jade', 'dawn', 'night'],
      beacon: ['night', 'sunset', 'dusk'],
      bay: ['sunset', 'dusk', 'night'],
      coast: ['day', 'dawn', 'night'],
      train: ['sunset', 'day', 'night'],
      sky: ['day', 'sunset', 'night'],
      room: ['day', 'sunset', 'dusk'],
      cloud: ['day', 'dawn', 'jade'],
      voyage: ['dusk', 'day', 'night'],
      fish: ['jade', 'sunset', 'day'],
      snow: ['snow', 'sunset', 'night'],
      radio: ['sunset', 'night', 'dusk'],
      music: ['dusk', 'night', 'sunset'],
      stars: ['night', 'dusk', 'night'],
      orbit: ['cosmos', 'dusk', 'neon'],
    };
    const type = climate[place]?.[v] || profiles[place][2],
      [a, b, c, sea, shore, hills, rock] = palettes[type];
    const evening = ['night', 'cosmos', 'neon', 'dusk', 'forge', 'matrix'].includes(type);
    const warm = ['sunset', 'dawn', 'dusk', 'forge'].includes(type);
    const cloudTop = warm ? '#ffefab' : evening ? '#aaaeff' : '#ffffff';
    const cloudMid = warm ? '#ffad86' : evening ? '#5655a3' : '#c9f6ff';
    const cloudBase = warm ? '#ce6491' : evening ? '#303c84' : '#609cdb';
    const sunX = ['train', 'radio', 'voyage', 'music'].includes(place) ? 144 : 48 + rand(18);
    const sunY = evening ? 31 : 55;
    const seaY = 91;

    function cloud(x, y, r) {
      const shapes = [];
      for (let i = 0; i < 12; i++) {
        const dx = rand(2 * r) - r;
        const size = round((r * 0.26 + rand(5)) * (1 - abs(dx / r) * 0.78)) + 2;
        shapes.push([x + dx, y - size - rand(5), size]);
      }
      oval(cloudBase, x, y - 3, r + 6, 4);
      for (const [u, v, s] of shapes) oval(cloudMid, u, v, s + 1, s);
      for (const [u, v, s] of shapes) oval(cloudTop, u - 2, v - 2, s, s - 1);
      for (let i = 0; i < r; i++) {
        const u = x - r + rand(r * 2),
          v = y - 7 + rand(6);
        oval(cloudMid, u, v, 4, 2);
        box(cloudTop, u - 2, v - 2, 3);
      }
      for (let i = 0; i < r / 2; i++) box(cloudTop, x - r + rand(r * 2), y - 1 + rand(5), 1 + rand(8));
    }

    function stars(n) {
      for (let i = 0; i < n; i++) {
        const x = rand(198),
          y = rand(82);
        if (rand(27) === 0) spark('#a7e9ff', x, y, 1);
        else box(pick([ivory, '#ffffff8c', '#ffd1a9', '#76c9f3']), x, y);
      }
    }
    function heavens() {
      wash([a, b, c], 0, seaY + 1);
      if (evening) stars(182);
      if (!['cosmos', 'neon', 'matrix'].includes(type)) {
        glow(evening ? '#9dd9ff' : '#ffea8e', sunX, sunY, 46);
        oval('#ffefb0', sunX, sunY, 15);
        oval(ivory, sunX - 1, sunY - 1, 13);
      }
      if (!['cosmos', 'neon', 'matrix'].includes(type)) {
        for (const [x, y, r] of [
          [14, 39, 23],
          [172, 35, 28],
          [117, 66, 16],
          [36, 79, 12],
          [180, 76, 27],
        ])
          cloud(x + rand(16) - 8, y + rand(7), r);
        for (let i = 0; i < 35; i++) box('#fff5b774', rand(198), 40 + rand(50), rand(13) + 1);
      }
    }
    function ridge(color, start, base, amplitude, off) {
      for (let x = 0; x < 198; x++) {
        const y =
          round(
            start +
              amplitude * (0.45 * sin(x * 0.064 + off) + 0.27 * sin(x * 0.147) + 0.12 * sin(x * 0.264 + off)),
          ) + rand(2);
        box(color, x, y, 1, base - y);
      }
    }
    function ocean() {
      ridge(hills, 82, seaY, 11, 1);
      ridge(rock, 90, seaY, 8, 2.5);
      for (let x = 0; x < 198; x += 3) {
        const h = round(1.5 + sin(x * 0.05) * 2 + rand(3));
        if (h >= 3 && x % 8 !== 0) {
          box(warm ? '#ffd780' : evening ? '#cdc3ff' : ivory, x, seaY - h, 2, h);
          box(evening ? gilt : '#db7556', x, seaY - h, 2);
        }
      }
      wash([sea, shore], seaY, 150);
      box('#fff9d08a', 0, seaY, 198);
      for (let i = 0; i < 465; i++) {
        const x = rand(198),
          y = seaY + rand(59),
          w = 1 + rand(5);
        box(pick(['#f8ffff61', '#060e541f', '#ffcea344', '#001a4736']), x, y, w);
      }
      for (let i = 0; i < 113; i++) {
        const y = rand(55),
          w = 4 + floor(y * 0.27);
        box(pick([ivory, gilt, '#ffd475c2', '#ffefae75']), sunX - w + rand(2 * w), seaY + y, 1 + rand(5));
      }
      for (let i = 0; i < 10; ++i) spark(creamColor(), sunX + rand(52) - 26, seaY + 3 + rand(42), 1);
    }
    function creamColor() {
      return warm ? '#ffdf99' : '#e2ffff';
    }
    function gulls(x, y) {
      for (const [dx, dy] of [
        [0, 0],
        [-9, 4],
        [6, 7],
      ]) {
        const u = x + dx,
          v = y + dy;
        box(rock, u - 4, v - 1, 3);
        box(rock, u - 1, v, 3);
        box(rock, u + 2, v - 1, 3);
        box(ivory, u - 1, v - 1, 2);
      }
    }
    function pine(x, y, h, snow = false, shade = ink) {
      box(ink, x - 1, y - h, 3, h);
      for (let i = 0; i < 4; i++) {
        const r = round(h * (0.085 + i * 0.042)),
          v = y - h + round(i * h * 0.18);
        shape(shade, [
          [x, v],
          [x + r, v + 3 + r],
          [x, v + 2 + r],
          [x - r, v + 3 + r],
        ]);
        if (snow)
          shape('#d6efef', [
            [x, v],
            [x + r - 1, v + r],
            [x, v + r - 2],
            [x - r + 1, v + r + 1],
          ]);
        else line('#287980', x, v, x - r, v + 1 + r);
      }
    }
    function bush(x, y, r, autumn = false) {
      const palette = autumn
        ? ['#502751', '#9d3d50', '#de5936', '#ffa449']
        : ['#122f4b', '#09595b', '#16996e', '#97d248'];
      oval(palette[0], x, y, r + 1, r);
      for (let i = 0; i < r * 3; i++) {
        const dx = rand(r * 2) - r,
          dy = rand(r * 2) - r;
        if (dx * dx + dy * dy > r * r) continue;
        oval(palette[1], x + dx, y + dy, 3);
        oval(palette[2], x + dx, y + dy - 1, 2);
        if (dy < 1) box(palette[3], x + dx - 1, y + dy - 3, 3);
      }
    }
    function flowers(x, y, n) {
      for (let i = 0; i < n; i++) {
        const u = x + rand(38),
          v = y + rand(12),
          petal = pick([ivory, '#ff8477', '#ffca52', '#fac4ed']);
        box('#6fb743', u, v, 1, 4);
        box(petal, u - 1, v, 3);
        box(petal, u, v - 1, 1, 3);
        box('#ff9220', u, v);
      }
    }
    function sail(x, y, s) {
      box(ink, x, y - 2 * s, 1, 2 * s + 1);
      shape(ivory, [
        [x - 1, y - 2 * s],
        [x - 1, y - 2],
        [x - s, y - 2],
      ]);
      shape('#f99a57', [
        [x + 1, y - 1.5 * s],
        [x + 1, y - 2],
        [x + s, y - 2],
      ]);
      box(ink, x - s - 1, y, s * 2 + 3, 2);
      box('#ba462b', x - s + 1, y + 2, s * 2 - 2);
      box(ivory, x - s - 3, y + 3, s * 2 + 5);
      if (s > 7) {
        box('#e84435', x, y - 2 * s - 1, 7, 2);
        line('#a5c5e4', x - s + 3, y - 4, x - 2, y - s);
        line(ink, x - s, y - 1, x + 2, y - 2 * s);
        line(ink, x + 2, y - 2 * s, x + s + 1, y);
        for (let i = 0; i < 11; i++) box('#ffc47e9a', x - s + rand(2 * s), y + 4 + rand(s), 3);
      }
    }
    function cottage(x, y, w, snow = false) {
      const h = round(w * 0.65);
      box(ink, x - 1, y - h - 1, w + 2, h + 1);
      box(warm ? '#fba96c' : '#fff4c2', x, y - h, w, h - 1);
      box('#b76d59', x + round(w * 0.74), y - h, round(w * 0.26), h - 1);
      for (let j = 2; j < w - 2; j += 5) {
        box(rock, x + j, y - h + 2, 3, 5);
        box(evening || snow ? gilt : '#4d9fc3', x + j, y - h + 3, 2, 3);
      }
      if (w > 26) {
        box('#7a473b', x, y - 8, w, 1);
        for (let j = 2; j < w - 3; j += 9) {
          box(ink, x + j, y - 13, 5, 7);
          box(evening || snow ? gilt : '#67b6c5', x + j + 1, y - 12, 3, 5);
          box('#e69658', x + j + 2, y - 12, 1, 5);
        }
        for (let i = 0; i < 14; i++) box('#f19655', x + rand(w - 3), y - 2 - rand(h - 2), 2);
      }
      box(ink, x + round(w * 0.42), y - 7, 5, 7);
      box('#ae5233', x + round(w * 0.42) + 1, y - 6, 3, 6);
      const roof = round(w * 0.32);
      box(ink, x + w - 5, y - h - roof - 3, 3, 7);
      for (let i = roof; i >= 0; i--) {
        const xx = x + roof - i - 2,
          yy = y - h - roof + i;
        box(ink, xx - 1, yy - 1, w + 6 - 2 * (roof - i), 2);
        box(snow ? '#fff4d9' : i % 3 === 2 ? '#9d3542' : '#dc4730', xx, yy, w + 4 - 2 * (roof - i));
        for (let j = xx; j < x + w - roof + i; j += 4) box(snow ? '#b3e3fa' : '#fe9348', j, yy, 2);
      }
      if (snow || evening) glow('#fba241', x + 4, y - h + 4, 8);
    }
    function tower(x, y) {
      const lens = y - 55;
      for (let i = 0; i < 55; i++) {
        const r = 6 + floor(i / 13),
          red = (i >= 12 && i <= 21) || (i >= 35 && i <= 44);
        box(ink, x - r - 1, lens + i, r * 2 + 3);
        box(red ? '#922547' : '#8596bc', x - r, lens + i, r * 2 + 1);
        box(red ? '#f1533c' : '#fff6d0', x - r, lens + i, r + 3);
        box(red ? '#ff9e62' : ivory, x - r, lens + i, 2);
      }
      for (let i = 6; i < 48; i += 12) {
        box(ink, x - 2, lens + i, 4, 5);
        box(evening ? gilt : '#56a8be', x - 1, lens + i + 1, 2, 3);
      }
      box(ink, x - 3, y - 9, 6, 9);
      box('#90412b', x - 2, y - 8, 4, 8);
      box(ink, x - 8, lens - 12, 17, 14);
      box('#ffb72e', x - 6, lens - 11, 13, 9);
      box('#fff2a3', x - 3, lens - 10, 7, 8);
      for (let i = -6; i < 7; i += 4) box(ink, x + i, lens - 11, 1, 10);
      box(ink, x, lens - 25, 1, 10);
      box(gilt, x - 1, lens - 26, 3, 3);
      for (let j = 8; j >= 0; j--) {
        box(ink, x - j - 1, lens - 22 + j, j * 2 + 3, 2);
        box('#db3838', x - j, lens - 21 + j, j * 2 + 1);
        box('#ff985b', x - j, lens - 21 + j, j + 1);
      }
      box(ink, x - 12, lens, 25, 4);
      box('#d8c6a3', x - 11, lens + 1, 22);
      for (let i = -12; i <= 12; i += 4) box(ink, x + i, lens - 5, 1, 6);
      box(ink, x - 12, lens - 5, 25);
      glow('#ffc05c', x, lens - 7, 16);
      if (evening) {
        shape('#fff1b73a', [
          [x - 1, lens - 8],
          [0, lens - 25],
          [0, lens + 4],
          [x - 1, lens - 6],
        ]);
        spark(ivory, x, lens - 7, 4);
      }
    }
    function headland(x, y) {
      let crack = 7;
      for (let u = x - 53; u < 198; u++) {
        const v = y + max(0, x - 15 - u) * 0.62 + sin(u * 0.31) * 2 + rand(3);
        const len = max(1, 113 - v);
        crack = crack < 1 ? 5 + rand(10) : crack - 1;
        box(ink, u, v, 1, len);
        const body = evening ? '#49315d' : '#7d5977';
        if (crack > 0) {
          box(body, u, v, 1, len - 2);
          box(evening ? '#835284' : '#bc8068', u, v, 1, min(len - 1, 3 + crack * 2 + rand(2)));
          box(evening ? '#ba5771' : '#ffbe6d', u, v, 1, min(len - 1, 4 + floor(crack * 0.95) + rand(2)));
        }
        box(evening ? '#24576a' : '#7fb439', u, v - 2, 1, 4);
        box(evening ? '#989067' : '#c9e54f', u, v - 2);
      }
      for (let i = 0; i < 37; i++) oval(rock, x - 51 + rand(105), 111 + rand(4), 3 + rand(5), 1 + rand(4));
      for (let i = 0; i < 38; i++) box('#c8e7e7', x - 55 + rand(101), 114 + rand(4), 2 + rand(4));
    }

    function forest() {
      for (let i = 0; i < 22; i++) {
        const x = rand(198),
          h = rand(30) + 45;
        box('#4e947a', x, 38, 4, h);
        oval('#309477', x, 31, 16, 18);
      }
      glow('#fff494', 89, 62, 58);
      for (let i = 0; i < 74; i++) {
        const w = round((80 - i) * 0.58),
          x = 90 + sin(i * 0.12) * 12;
        box('#176153', 0, 149 - i, 198);
        box('#88bb3c', x - w - 22, 149 - i, w * 2 + 44);
        box('#d3da66', x - w - 9, 149 - i, w * 2 + 17);
        box('#2e8889', x - w, 149 - i, w * 2);
        for (let j = 0; j < 2; j++) box('#fbffb3a8', x + rand(w * 2) - w, 149 - i, 4);
      }
      for (const x of [6, 29, 157, 181]) {
        box('#102643', x, 0, 14, 120);
        box('#76423d', x + (x > 100 ? 1 : 8), 0, 5, 116);
        for (let i = 0; i < 20; i++) box('#b16039', x + rand(12), rand(90), 1, rand(19));
        line('#123c44', x + 4, 62, x < 100 ? 82 : 114, 9, 9);
        bush(x, 114, 17);
      }
      for (let x = 3; x < 208; x += 11) bush(x, 12 + 12 * cos(x * 0.04), 16);
      for (let x = 58; x < 132; x += 25) {
        const yy = x === 83 ? 60 : 45;
        box(ink, x, 12, 1, yy - 12);
        oval(ink, x, yy, 6);
        oval(gilt, x, yy, 5);
        oval('#eba23d', x + 2, yy + 1, 3);
        box(ink, x - 6, yy + 2, 13, 2);
        box(ink, x, yy + 4, 1, 5);
        box('#f85e39', x - 1, yy + 9, 3, 9);
      }
      for (let y = 96; y <= 112; y += 4) {
        box(ink, 41, y, 99, 5);
        box('#c07c46', 42, y, 97, 3);
        box('#ffc877', 42, y, 97);
      }
      for (let x = 42; x < 150; x += 24) box(ink, x, 88, 3, 11);
      box(ink, 42, 89, 99, 2);
      for (let i = 0; i < 68; i++) spark(gilt, rand(198), 20 + rand(130), rand(2));
    }
    function mountains() {
      if (place === 'snow' && v === 2) {
        for (let i = 0; i < 198; i++) {
          const y = 33 + sin(i / 23) * 11 + sin(i / 9) * 3;
          const length = 20 + rand(12);
          box('#84fbd928', i, y - length, 1, length);
          box('#67f7c856', i, y - 9, 1, 9);
          box('#a3ffcd98', i, y - 2, 1, 3);
        }
      }
      for (const [x, y, r] of [
        [33, 51, 59],
        [153, 44, 66],
        [90, 21, 73],
      ]) {
        shape(rock, [
          [x - r, 110],
          [x, y],
          [x + r, 110],
        ]);
        shape(hills, [
          [x - r, 110],
          [x, y],
          [x - 7, y + 41],
          [x + 3, y + 49],
          [x - 12, 110],
        ]);
        shape('#fbf1d0', [
          [x - r * 0.54, y + (110 - y) * 0.54],
          [x, y],
          [x + r * 0.46, y + (110 - y) * 0.46],
          [x + 6, y + 22],
          [x + 2, y + 27],
          [x - 8, y + 19],
          [x - 12, y + 29],
        ]);
        shape('#fdadc0', [
          [x, y],
          [x + r * 0.46, y + (110 - y) * 0.46],
          [x + 6, y + 22],
          [x + 2, y + 27],
          [x + 1, y + 14],
          [x - 7, y + 21],
        ]);
        for (let j = 0; j < 19; j++) {
          const u = x + rand(21) - 11,
            v = y + 18 + rand(19);
          line('#ffdab390', u, v, u - 2 - rand(10), v + 6 + rand(12));
        }
      }
      ridge('#244e77', 97, 150, 11, 2);
      for (let x = 0; x < 205; x += 6) pine(x, 114, rand(25) + 17, true, '#285277');
      oval('#c2dfef', 123, 141, 140, 32);
      oval('#eff6ed', 29, 144, 94, 30);
      if (place === 'snow') {
        cottage(v === 1 ? 24 : 53, 121, 51, true);
        if (v === 1) {
          oval('#264463', 107, 118, 41, 11);
          oval('#2fabc3', 107, 117, 38, 9);
          for (let i = 0; i < 20; i++) box('#eefee5b0', 85 + rand(44), 112 + rand(11), 7);
          for (let j = 0; j < 5; j++)
            for (let i = 0; i < 20; i++) box('#fff9e584', 89 + j * 9 + sin(i / 3) * 3, 116 - i, 3);
        }
        for (let i = 0; i < 185; i++) box(ivory, rand(198), rand(150), 1 + rand(2));
      } else {
        box(ink, 93, 76, 3, 38);
        shape('#ef4937', [
          [96, 76],
          [117, 81],
          [96, 86],
        ]);
        box('#ffbe47', 97, 79, 7);
        gulls(128, 31);
      }
      for (const x of [9, 26, 172, 193]) pine(x, 139, rand(32) + 56, true);
    }
    function arch(x, y, w, h) {
      const stone = '#dab172',
        shade = '#976254';
      for (const u of [x, x + w]) {
        box(ink, u - 2, y, 15, h);
        box(shade, u, y + 2, 12, h - 2);
        for (let j = 2; j < h; j += 8) {
          box(stone, u, y + j, 9, 7);
          box('#fff2b7', u, y + j, 2, 6);
          if (rand(2) === 0) box(shade, u + rand(7), y + j + 3, 2);
        }
        for (let k = 0; k < 2; k++) {
          box(ink, u - 5, y + k * 6, 21, 6);
          box(stone, u - 4, y + k * 6, 19, 4);
          box('#fff6cd', u - 4, y + k * 6, 19);
        }
        box(shade, u - 5, y + h - 5, 21, 5);
        box(stone, u - 4, y + h - 5, 19, 3);
        bush(u + 4, y + 2, 6);
        bush(u + 3, y + h - 2, 9);
      }
      box(ink, x - 6, y - 6, w + 24, 8);
      box(stone, x - 5, y - 5, w + 22, 5);
      box(creamColor(), x - 4, y - 5, w + 19);
      for (let i = 0; i < 18; i++) {
        const u = x + rand(w + 8),
          h = rand(20);
        oval('#267957', u, y - 6, 4, 2);
        box('#499443', u, y - 5, 1, h);
        box('#94c640', u - 1, y - 4, 2);
      }
      spark(ivory, x + round(w / 2), y + 27, 5);
      glow('#7ffff3', x + round(w / 2), y + 27, 17);
    }
    function platform() {
      for (let y = 0; y < 5; y++) {
        box(ink, 25 - y * 6, 112 + 6 * y, 141 + y * 12, 7);
        box('#d0835c', 26 - y * 6, 113 + 6 * y, 139 + y * 12, 4);
        box('#ffe597', 26 - y * 6, 112 + 6 * y, 140 + y * 12, 2);
      }
      arch(46, 45, 75, 69);
      gulls(143, 23);
    }
    function balloon(x, y, r) {
      oval(ink, x, y, r, r + 3);
      oval('#ff5845', x, y, r - 2, r + 1);
      oval('#fff5cd', x, y, r * 0.58, r + 1);
      oval('#ef4030', x, y, r * 0.25, r + 1);
      box(ink, x - r / 3, y + r + 1, r * 0.67, 3);
      line(ink, x - r / 3, y + r + 2, x - 3, y + r + 9);
      line(ink, x + r / 3, y + r + 2, x + 3, y + r + 9);
      box(ink, x - 4, y + r + 8, 9, 6);
      box('#c36232', x - 3, y + r + 9, 7, 4);
      box(gilt, x - 3, y + r + 9, 7);
      box(ivory, x - r + 3, y - 6, 2, 5);
    }
    function deep() {
      wash(['#85f7e2', '#139aaf', '#006281', '#01274e'], 0, 150);
      for (let i = 0; i < 13; i++) {
        const x = rand(214);
        shape('#cffff61c', [
          [x, 0],
          [x + rand(15), 0],
          [x - 57, 123],
          [x - 92, 150],
        ]);
      }
      for (let i = 0; i < 190; i++) box('#e7fee4aa', rand(198), rand(9), 2 + rand(14));
      for (let i = 0; i < 59; i++) {
        const x = rand(198),
          y = rand(111),
          r = rand(3) + 1;
        oval('#84e3dc9c', x, y, r);
        oval('#095f7f98', x, y, r - 1);
        box(ivory, x - r + 1, y - r + 1);
      }
      function swimmer(x, y, s, c) {
        shape(ink, [
          [x - s + 1, y],
          [x - s * 1.5, y - s * 0.45],
          [x - s * 1.5, y + s * 0.45],
        ]);
        shape(c, [
          [x - s, y],
          [x - s * 1.5 + 2, y - s * 0.45 + 2],
          [x - s * 1.5 + 2, y + s * 0.45 - 2],
        ]);
        oval(ink, x, y, s, s * 0.52);
        oval(c, x, y, s - 2, s * 0.52 - 2);
        for (const dx of [-0.42, 0.21]) {
          const w = round(s * 0.12);
          for (let i = -w; i <= w; i++) {
            const r = round(s * 0.52 * sqrt(1 - (dx + i / s) ** 2)) - 2;
            box('#ffedd4', x + s * dx + i, y - r, 1, r * 2 + 1);
          }
        }
        oval(ink, x + 0.59 * s, y - 2, s * 0.12);
        box(ivory, x + 0.59 * s, y - 3);
      }
      swimmer(86, 65, 29, '#ff7632');
      swimmer(137, 36, 13, '#ffcc55');
      swimmer(151, 56, 9, '#f7a34b');
      ridge('#07455c', 113, 150, 18, 3);
      function branch(x, y, h, deep) {
        if (h < 2) return;
        const dx = rand(8) - 4;
        line(deep ? '#ff5164' : '#fbab63', x, y, x + dx, y - h, deep ? 3 : 2);
        for (let side of [-1, 1]) {
          const end = x + dx + side * h * 0.8;
          line('#ff926a', x + dx, y - h, end, y - h - 3, 2);
          if (deep > 0) branch(end, y - h - 3, floor(h * 0.6), deep - 1);
        }
      }
      for (let x = -3; x < 216; x += 37) branch(x, 135, 11 + rand(12), 3);
      for (let i = 0; i < 49; i++) oval('#03213e', rand(198), 147, 12, rand(17));
    }
    function planet(x, y, r) {
      glow('#db60ff', x, y, r * 2);
      for (let i = -r; i <= r; i++) {
        const w = round(sqrt(r * r - i * i));
        box(
          ['#ff9d81', '#ffda97', '#fb8558', '#f66c7e', '#ac478c', '#562579'][
            min(5, floor((6 * (i + r)) / (2 * r + 1)))
          ],
          x - w,
          y + i,
          2 * w + 1,
        );
        if (rand(3) === 0) box('#ffeaba79', x - w, y + i, w * 1.7);
      }
      for (let i = -r * 2; i < r * 2; i++) {
        const h = sqrt(1 - (i / (r * 2)) ** 2) * r * 0.22;
        const v = y - i * 0.27;
        if (abs(i) > r) box('#e19fda', x + i, v - h, 1, 3);
        box('#ffbfad', x + i, v + h, 1, 4);
        box('#fffaad', x + i, v + h);
      }
    }
    function nightSky() {
      if (place === 'orbit') {
        planet(102, 59, 33);
        planet(22, 31, 7);
        ridge('#97459c', 113, 150, 29, 2);
        ridge('#331e60', 124, 150, 28, 5);
        for (let i = 0; i < 15; i++) oval('#27164f', rand(198), 134 + rand(15), 12, 5);
      } else {
        for (let i = 0; i < 81; i++) {
          const x = rand(198),
            y = round(95 - x * 0.42 + rand(22) - rand(22));
          box('#f5bdf3c5', x, y, 1, 1);
        }
        for (let i = 0; i < 4; i++) {
          const x = 75 + rand(94),
            y = 41 + rand(43);
          line('#f29cd2', x, y, x + 31, y - 22);
          line('#ffe4a0', x, y, x + 16, y - 11);
          spark(ivory, x, y, 2);
        }
        if (v === 0) {
          glow('#33baee', 103, 63, 55);
          oval('#183267', 103, 63, 27);
          oval('#17519f', 103, 62, 26);
          oval('#26a7c7', 100, 58, 22);
          shape('#b0e572', [
            [87, 45],
            [97, 40],
            [100, 47],
            [95, 53],
            [97, 61],
            [89, 56],
            [83, 54],
          ]);
          shape('#65d388', [
            [99, 61],
            [111, 62],
            [116, 69],
            [111, 71],
            [104, 81],
            [100, 72],
          ]);
          shape('#85ee9c', [
            [109, 42],
            [121, 49],
            [126, 61],
            [117, 58],
            [113, 51],
          ]);
          for (let i = 0; i < 29; i++) box('#dbffffb4', 90 + rand(24), 42 + rand(35), rand(9) + 1);
          spark(ivory, 84, 44, 4);
        } else if (v === 1) {
          for (let i = 0; i < 4; i++) {
            const x = 34 + i * 39,
              y = 72 - i * 8,
              r = [7, 14, 17, 11][i];
            glow('#ffc691', x, y, r * 2);
            oval(ink, x, y, r + 1);
            oval(['#ca927d', '#d57857', '#4594c6', '#cf674a'][i], x, y, r);
            for (let j = 0; j < 9; j++) box('#ffffff66', x - r / 2 + rand(r), y - r / 2 + rand(r), 3);
          }
        } else planet(105, 68, 28);
        ridge('#24396c', 117, 150, 25, 4);
        for (let x = -4; x < 211; x += 7) pine(x, 137, 24 + rand(24));
        for (let i = 0; i < 16; i++) spark(gilt, rand(198), 105 + rand(27), 1);
      }
    }
    function city() {
      oval('#ffe08f', 94, 66, 37);
      for (let i = 0; i < 11; i++) box('#f54b84', 58, 61 + i * 4, 73, 1 + floor(i / 5));
      for (let x = -5; x < 206;) {
        const w = 8 + rand(15),
          y = 50 + rand(41) + round((90 - abs(x - 90)) * 0.24);
        box(ink, x, y, w, 105 - y);
        box('#aa2c88', x, y, w, 2);
        box('#53dbe2', x + (x < 90 ? w - 1 : 0), y, 1, 104 - y);
        for (let u = x + 2; u < x + w - 2; u += 3)
          for (let v = y + 4; v < 102; v += 4)
            if (rand(3) !== 0) box(pick(['#dd56e1', '#2ad6ec', gilt]), u, v, 2);
        x += w;
      }
      box('#210d41', 0, 103, 198, 47);
      for (let x = -160; x <= 380; x += 26) line('#d443a9', 98, 103, x, 150);
      for (const y of [105, 108, 112, 117, 125, 137]) box('#ff60ba', 0, y, 198);
    }
    function terminal(center) {
      const x = center - 38;
      box(ink, x - 3, 26, 83, 110);
      box('#864863', x, 28, 77, 104);
      box('#e67c51', x + 2, 29, 60, 102);
      box('#f7c687', x + 2, 29, 55, 3);
      box(ink, x + 4, 35, 65, 65);
      box('#67516b', x + 6, 37, 60, 60);
      box('#082841', x + 9, 40, 54, 54);
      g.drawImage(token(item, place), x + 12, 42, 48, 48);
      for (let i = 0; i < 7; i++) box(gilt, x + 14 + i * 2, 43);
      for (let i = 0; i < 54; i += 2) box('#070a345f', x + 9, 40 + i, 54);
      box(ink, x - 4, 100, 80, 15);
      box('#ff9070', x - 3, 103, 75, 6);
      box(ink, x + 15, 92, 3, 14);
      oval(ink, x + 16, 92, 6);
      oval('#ff3357', x + 16, 91, 5);
      box(ivory, x + 14, 88, 3);
      for (let i = 0; i < 3; i++) oval([gilt, '#17caa0', '#ff5566'][i], x + 36 + i * 11, 102, 4, 2);
    }

    function station() {
      // Oak window frame and a desk overlooking the boats.
      for (const x of [0, 29, 157, 189]) {
        box(ink, x, 0, 9, 127);
        box('#813b3b', x + 2, 0, 5, 127);
        box('#ff9244', x + 5, 0, 1, 127);
      }
      box(ink, 0, 0, 198, 8);
      box(ink, 0, 108, 198, 42);
      for (let i = 0; i < 17; i++) {
        const x = i * 13,
          y = round(9 + sin(i * 0.44) * 10);
        line(ink, x, y, x + 13, round(9 + sin((i + 1) * 0.44) * 10));
        box(ink, x, y, 1, 5);
        oval(gilt, x, y + 6, 2);
        glow('#ffaf33', x, y + 7, 10);
      }
      for (let y = 110; y < 150; y += 8) box('#935133', 0, y, 198, 7);
      for (let i = 0; i < 118; i++) box('#57283a91', rand(198), 111 + rand(40), rand(16) + 4);
      if (place === 'room') {
        for (let i = 0; i < 4; i++) {
          const w = 45 + rand(8);
          box(ink, 22 - i * 2, 103 - i * 9, w + 2, 10);
          box(['#178483', '#bf4c35', '#331a50', '#d87b37'][i], 23 - i * 2, 105 - i * 9, w, 7);
          box('#ffe4a3', 27 - i * 2, 106 - i * 9, w - 6, 4);
        }
        oval(ink, 123, 95, 14);
        oval(creamColor(), 123, 95, 12);
        oval(rock, 123, 95, 8);
        box(ink, 88, 82, 35, 32);
        box('#fffbcc', 90, 85, 30, 26);
        box('#f2764b', 109, 85, 11, 26);
        oval(ink, 105, 83, 17, 4);
        oval('#e58740', 105, 83, 14, 2);
        oval(ink, 105, 83, 12, 1);
        for (let i = 0; i < 19; i++) box('#fff9d78a', 104 + sin(i * 0.48) * 2, 77 - i, 2);
      } else {
        box(ink, 38, 63, 102, 54);
        box('#ac4533', 40, 65, 98, 49);
        box('#ffb14e', 43, 67, 91, 43);
        if (place === 'music') {
          oval(ink, 79, 87, 33, 21);
          for (let r = 31; r > 3; r -= 2) oval(r % 4 === 3 ? '#332044' : ink, 79, 87, r, r * 0.6);
          oval('#fd5851', 79, 87, 10, 6);
          oval(gilt, 79, 87, 3, 2);
          line(ink, 121, 73, 99, 94, 4);
          line(creamColor(), 121, 73, 99, 94, 2);
        } else {
          oval(ink, 67, 88, 20);
          oval('#462b46', 67, 88, 17);
          for (let x = 52; x <= 82; x += 3) box('#d27a30', x, 75, 1, 26);
          box(ink, 91, 71, 41, 19);
          box(gilt, 93, 73, 37, 15);
          for (let x = 95; x < 131; x += 3) box('#9f4b34', x, 74, 1, 3);
          box('#f4672a', 107, 73, 2, 15);
          glow('#ffae31', 110, 80, 14);
        }
        for (const x of [102, 123]) {
          oval(ink, x, 100, 7);
          oval('#cd6434', x, 100, 5);
          box(ivory, x, 95, 1, 3);
        }
      }
      bush(8, 61, 16);
      bush(27, 55, 10);
      bush(177, 79, 20);
      bush(192, 45, 13);
    }
    function express() {
      for (let x = 0; x < 214; x += 44) {
        box(ink, x, 94, 8, 44);
        line(ink, x + 3, 96, x + 21, 115, 3);
        line(ink, x + 22, 115, x + 46, 96, 3);
      }
      box(ink, 0, 92, 198, 6);
      box('#c77240', 0, 93, 198);
      for (let x = -37; x < 194; x += 66) {
        box(ink, x, 64, 65, 28);
        box('#ed4a3d', x + 2, 66, 61, 23);
        box('#fff2bb', x + 2, 67, 61, 15);
        box(ink, x + 1, 63, 61, 2);
        box('#ab6992', x + 10, 60, 43, 3);
        for (let i = 0; i < 6; i++) {
          box(ink, x + 4 + 10 * i, 68, 8, 11);
          box('#ffbe4a', x + 5 + 10 * i, 69, 6, 9);
          if (rand(2)) box(rock, x + 6 + 10 * i, 74, 3, 4);
        }
        box(gilt, x + 31, 67, 2, 20);
      }
      for (let x = 7; x < 198; x += 91) {
        box(ink, x, 38, 2, 58);
        box(ink, x - 5, 42, 15, 2);
        line(ink, x + 2, 42, x + 92, 51);
      }
    }
    function smithy() {
      ridge('#59263e', 64, 150, 22, 0);
      ridge('#281b36', 89, 150, 20, 5);
      for (const x of [13, 32, 129, 161, 188]) {
        const h = 22 + rand(45);
        box(ink, x, h, 13, 101 - h);
        box('#8c3831', x, h, 4, 101 - h);
        box('#e04e34', x - 1, h, 14, 3);
        glow('#ff5c24', x + 4, h + 1, 16);
      }
      for (let i = 0; i < 130; i++)
        box(pick([gilt, '#ff6736', '#ee4034']), rand(198), rand(126), 1, rand(3) + 1);
      glow('#ffa539', 91, 77, 62);
      shape(ink, [
        [37, 75],
        [137, 75],
        [130, 87],
        [107, 93],
        [101, 109],
        [122, 118],
        [122, 127],
        [52, 127],
        [52, 119],
        [69, 110],
        [65, 92],
        [45, 86],
      ]);
      box('#e68547', 38, 74, 99, 3);
      for (let j = 0; j < 24; j++) {
        const r = round(6 + sin((PI * j) / 24) * 12);
        box(ink, 90 - r, 49 + j, r * 2 + 1);
        box(j < 11 ? '#8ef2e2' : '#0d79a6', 91 - r, 49 + j, r * 2 - 2);
        box('#f7ffbf', 92 - r, 49 + j, 2);
      }
      spark(ivory, 78, 55, 5);
    }
    function village() {
      ridge('#652c50', 63, 100, 22, 1.8);
      ridge('#492543', 74, 101, 12, 4);
      for (let x = -8; x < 203; x += 15) cottage(x, 73 + rand(13), 12 + rand(7));
      for (const x of [29, 112, 168]) {
        box(ink, x - 7, 39, 15, 46);
        box('#ff9157', x - 6, 39, 12, 42);
        box('#ab4856', x + 1, 40, 5, 42);
        shape(ink, [
          [x - 11, 42],
          [x, 21],
          [x + 12, 42],
        ]);
        shape('#e64035', [
          [x - 8, 40],
          [x, 25],
          [x + 3, 40],
        ]);
        oval(ink, x, 50, 5);
        oval(gilt, x, 50, 4);
        box('#87373c', x, 47, 1, 4);
        box(ink, x, 50, 3);
        box(gilt, x - 3, 61, 3, 7);
      }
      for (let x = -5; x < 209; x += 20) {
        const w = 17 + rand(10);
        cottage(x, 93 + rand(4), w);
        for (let i = 0; i < 8; i++) box('#ffd36295', x + rand(w), 97 + rand(20), 3);
      }
      for (let i = 0; i < 198; i++) {
        const y = 27 + 12 * sin(i / 32);
        box(ink, i, y);
        if (i % 13 === 0) {
          box(ink, i, y, 1, 5);
          oval(gilt, i, y + 5, 2, 3);
          glow('#ff8845', i, y + 5, 6);
        }
      }
      for (let i = 0; i < 23; i++) {
        const x = rand(198),
          y = 4 + rand(53);
        box(ink, x, y, 5, 8);
        box('#ff7825', x, y + 1, 5, 6);
        box('#fffaa6', x + 1, y + 2, 3, 4);
        glow('#ffbc52', x + 2, y + 4, 10);
      }
      sail(88, 118, 12);
    }

    heavens();
    if (!['orbit', 'arcade', 'ascii', 'neon', 'forge', 'reef', 'summit', 'snow', 'grove'].includes(place))
      ocean();
    else if (place === 'orbit') {
      wash([a, b, '#6d3896'], 0, 150);
      for (let i = 0; i < 220; i++) box('#e5b5ff5d', i, 92 - i * 0.42 + rand(30) - rand(29));
      stars(284);
    }
    if (place === 'grove') forest();
    else if (place === 'summit' || place === 'snow') mountains();
    else if (place === 'ruins') platform();
    else if (place === 'beacon' || place === 'harbor' || place === 'diorama') {
      headland(119, 86);
      for (let x = 145; x <= 197; x += 9) pine(x, 84, 19 + rand(20));
      cottage(132, 86, 22);
      cottage(78, 99, 24);
      tower(115, 86);
      sail(47, 111, 9);
      gulls(64, 33);
    } else if (place === 'voyage' || place === 'islands') {
      sail(27, 99, 7);
      sail(152, 108, 9);
      sail(87, 118, 32);
      gulls(118, 34);
    } else if (place === 'bay') village();
    else if (place === 'sky' || place === 'cloud') {
      balloon(100, 50, 23);
      balloon(25, 28, 9);
      gulls(143, 45);
      for (let x = 0; x < 237; x += 30) cloud(x, 128 + rand(21), 34);
      if (place === 'cloud') {
        bush(164, 104, 23);
        cottage(148, 91, 22);
      }
    } else if (place === 'stars' || place === 'orbit') nightSky();
    else if (place === 'radio' || place === 'music' || place === 'room') {
      sail(128, 96, 10);
      gulls(96, 43);
      station();
    } else if (place === 'train') express();
    else if (place === 'reef') deep();
    else if (place === 'neon' || place === 'arcade') {
      city();
      if (place === 'arcade') terminal(93);
      else if (v > 0) {
        box(ink, 34, 45, 5, 68);
        box(ink, 13, 33, 48, 48);
        box('#fd53b3', 15, 35, 44, 44);
        box('#321d4f', 17, 37, 40, 40);
        g.drawImage(token(item, place), 19, 39, 36, 36);
      }
    } else if (place === 'forge') smithy();
    else if (place === 'coast') {
      sail(122, 103, 13);
      gulls(54, 36);
      if (v === 0) {
        for (const x of [14, 94]) {
          box(ink, x, 42, 5, 58);
          box('#b53532', x, 42, 3, 58);
          box(ink, x - 1, 42, 7, 3);
        }
        for (let u = 0; u < 120; u++) {
          const y = u < 14 ? 64 - 1.5 * u : u > 94 ? 43 + (u - 94) * 1.35 : 72 - 29 * ((u - 54) / 40) ** 2;
          box('#ad2d33', u, y, 1, 2);
          if (u % 6 === 0) box('#c44735', u, y, 1, max(0, 78 - y));
        }
        box(ink, 0, 77, 124, 3);
        box('#d34739', 0, 77, 123, 2);
      }
      oval('#ffefc9', 18, 147, 112, 38);
      oval('#ffcb74', 21, 152, 107, 40);
      box(ink, 67, 73, 3, 59);
      for (let i = 0; i < 24; i++) {
        const dx = round(sqrt(i / 24) * 36);
        box(ink, 66 - dx, 63 + i, dx * 2 + 3);
        box('#ed5a35', 67 - dx, 63 + i, dx * 2);
        box('#ffeeb9', 67 - dx * 0.5, 63 + i, dx);
      }
      box(ink, 30, 87, 74, 2);
    } else if (place === 'courier') {
      headland(109, 87);
      cottage(92, 96, 41);
      gulls(77, 46);
      box(ink, 48, 76, 9, 69);
      box('#e34735', 50, 76, 5, 65);
      box(ink, 33, 66, 41, 30);
      box('#e34d31', 35, 68, 37, 26);
      box('#ffe0a0', 36, 69, 35, 3);
      box(ink, 40, 75, 27, 4);
      box('#ffb248', 42, 84, 22, 6);
      box(ink, 61, 56, 3, 18);
      box('#fc4d39', 64, 56, 13, 8);
    } else if (place === 'fish') {
      gulls(115, 48);
      sail(140, 99, 9);
      for (let i = 0; i < 4; i++) {
        const y = i * 8;
        box(ink, 0, 108 + y, 85, 8);
        box('#eea35d', 0, 109 + y, 84, 6);
        box('#94483d', 0, 113 + y, 84, 2);
      }
      for (const x of [18, 70]) {
        box(ink, x, 96, 7, 21);
        box('#ab5a33', x + 1, 98, 4, 18);
        box('#ffcd88', x, 97, 7);
      }
      line(ink, 43, 115, 108, 45, 3);
      line('#d49346', 43, 114, 108, 44);
      line(ivory, 108, 45, 116, 108);
      oval(ink, 116, 111, 4);
      oval('#f24d3d', 116, 111, 3);
      box(ivory, 112, 110, 9, 2);
    }
    if (
      [
        'harbor',
        'diorama',
        'beacon',
        'grove',
        'coast',
        'courier',
        'ruins',
        'train',
        'voyage',
        'islands',
      ].includes(place)
    ) {
      for (const x of [0, 17, 39, 65, 137, 165, 195])
        bush(x, 147 - max(0, 24 - min(x, 198 - x) * 0.48), rand(7) + 13, warm);
      for (const x of [-6, 26, 131, 166]) flowers(x, 121 + min(x, 195 - x) * 0.23);
    }
    return canvas;
  }

  const variants = {
    arcade: ['car', 'ball', 'snake', 'crate', 'note', 'rocket', 'disk'],
    stars: ['globe', 'rock', 'planet'],
    room: ['key', 'sun', 'cube'],
    sky: ['sun', 'cloud', 'moon'],
    coast: ['bell', 'moon', 'star'],
    cloud: ['stamp', 'compass', 'mail'],
    snow: ['pine', 'spring', 'aurora'],
    neon: ['film', 'ticket', 'meal'],
    ascii: ['salt', 'bell', 'whale'],
    valley: ['constellation', 'crystal', 'rune', 'feather'],
    eclipse: ['rune', 'eclipse', 'dawn'],
    magic: ['wand', 'spellbook', 'sigil'],
    orbit: ['lamp', 'pulse', 'chord'],
    diorama: ['tower', 'moon', 'compass'],
    harbor: ['boat', 'mail', 'compass', 'bell'],
    bay: ['shell', 'lamp', 'flower', 'fish', 'gem', 'crate'],
    voyage: ['star', 'boat', 'compass'],
    fish: ['fish', 'shell', 'coral'],
    radio: ['radio', 'disc', 'note'],
    grove: ['bell', 'pine', 'leaf'],
    ruins: ['lens', 'crate', 'gem'],
    summit: ['feather', 'snow', 'flag'],
    beacon: ['lamp', 'flame', 'tower'],
    courier: ['mail', 'pouch', 'stamp'],
    train: ['ticket', 'train', 'clock'],
    reef: ['coral', 'fish', 'pearl'],
    music: ['note', 'disc', 'chord'],
    forge: ['gem', 'flame', 'hammer'],
  };
  const tokenCache = new Map();
  // Existing catalogue entries can specify a motif without changing their
  // storage keys. Keep the set bounded for repeated visits to the album.
  const motifs = new Set([
    ...Object.values(variants).flat(),
    ...Object.values(profiles).map((p) => p[4]),
    'apple',
    'terminal',
    'heart',
    'book',
    'tea',
    'cat',
    'fox',
    'turtle',
    'owl',
    'boots',
    'chick',
    'crab',
    'letter',
    'tree',
    'piano',
    'bridge',
    'windmill',
    'fireworks',
    'otter',
    'gull',
    'sailfin',
    'puffer',
    'ray',
    'ribbon',
    'angler',
  ]);
  const edition = (item) => max(0, (Number(String(item.id).match(/-(\d+)$/)?.[1]) || 1) - 1);
  function token(item, place) {
    const variant = edition(item);
    const kind = motifs.has(item.motif) ? item.motif : variants[place]?.[variant] || profiles[place][4];
    const key = place + ':' + kind + ':' + (variant % 32);
    if (tokenCache.has(key)) return tokenCache.get(key);
    const { canvas, g, box, line, oval, shape, spark } = grid(24, 24);
    const red = '#f24e39',
      fire = '#fa9b23',
      mint = '#19d6aa',
      sea = '#248ac4',
      aqua = '#9ffff4',
      brown = '#963728';
    const theme = profiles[place][3];
    const hue = [red, sea, mint, '#c874ff'][(variant + ['voyage', 'music', 'reef'].includes(place)) % 4];
    switch (kind) {
      case 'otter':
        oval(brown, 6, 6, 3);
        oval(brown, 17, 6, 3);
        oval('#be7945', 12, 12, 9, 8);
        oval('#fff3bd', 12, 15, 7, 4);
        box(ink, 11, 13, 3, 2);
        box(ink, 12, 14, 1, 3);
        for (const x of [7, 15]) {
          box(ink, x, 9, 2, 3);
          box(ivory, x, 9);
        }
        break;
      case 'gull':
        oval('#9aabbf', 11, 15, 8, 5);
        oval(paper, 14, 9, 5, 6);
        oval(ivory, 10, 13, 6, 3);
        box(ink, 15, 7, 2, 2);
        box(fire, 17, 10, 5, 2);
        box(red, 9, 12, 9, 2);
        box('#617498', 4, 15, 6, 2);
        break;
      case 'sailfin':
        shape(sea, [
          [6, 12],
          [15, 2],
          [18, 11],
        ]);
        box(aqua, 12, 6, 1, 6);
        shape('#4ca3cc', [
          [2, 9],
          [8, 14],
          [2, 18],
        ]);
        oval(ivory, 13, 14, 7, 4);
        box(sea, 9, 15, 9);
        box(ink, 16, 12, 2, 2);
        break;
      case 'puffer':
        oval(fire, 13, 12, 8);
        shape(red, [
          [2, 9],
          [6, 12],
          [2, 16],
        ]);
        oval(gilt, 13, 14, 7, 5);
        oval(paper, 13, 16, 6, 3);
        box(ink, 16, 9, 2, 3);
        box(brown, 11, 7, 2, 2);
        box(brown, 8, 12, 2, 2);
        break;
      case 'ray':
        shape(mint, [
          [2, 9],
          [8, 9],
          [12, 4],
          [16, 8],
          [22, 10],
          [12, 17],
        ]);
        line('#0c8e91', 13, 15, 16, 21, 2);
        line(aqua, 11, 10, 11, 15);
        box(ink, 10, 8, 1, 2);
        box(ink, 14, 8, 1, 2);
        break;
      case 'ribbon':
        shape('#e6649f', [
          [2, 5],
          [9, 11],
          [3, 18],
          [5, 12],
        ]);
        oval('#f57574', 14, 12, 7, 5);
        oval('#ffb69e', 13, 14, 5, 2);
        box(ink, 17, 10, 2, 2);
        line(gilt, 8, 10, 4, 7);
        line(gilt, 11, 15, 6, 20);
        break;
      case 'angler':
        oval('#5558c0', 11, 15, 8, 5);
        shape('#7745af', [
          [2, 10],
          [6, 15],
          [2, 19],
        ]);
        box(aqua, 15, 14, 2, 2);
        line(mint, 9, 11, 12, 6);
        line(mint, 12, 6, 17, 6);
        spark(gilt, 18, 6, 3);
        break;
      case 'heart':
        oval(red, 7, 9, 5);
        oval(red, 16, 9, 5);
        shape(red, [
          [2, 10],
          [21, 10],
          [12, 21],
        ]);
        line('#b62839', 20, 11, 12, 19, 1);
        box(paper, 5, 6, 3, 2);
        box(paper, 4, 8, 2, 2);
        break;
      case 'book':
      case 'spellbook':
        box(brown, 4, 3, 16, 18);
        box(paper, 5, 15, 14, 5);
        box(kind === 'book' ? sea : '#7139ae', 4, 3, 16, 14);
        box(gilt, 5, 3, 2, 14);
        box(gilt, 8, 4, 10);
        box(gilt, 8, 15, 10);
        if (kind === 'spellbook') spark(gilt, 13, 9, 3);
        else {
          box(paper, 9, 7, 8, 5);
          box(brown, 10, 8, 6);
          box(brown, 10, 10, 4);
        }
        box(red, 14, 17, 3, 5);
        break;
      case 'tea':
        oval(brown, 12, 19, 9, 2);
        oval(gilt, 12, 18, 9, 2);
        oval(ivory, 18, 12, 4);
        oval(brown, 18, 12, 2);
        box('#f39968', 4, 8, 13, 9);
        box(paper, 5, 8, 10, 9);
        oval(fire, 10, 8, 6, 2);
        oval(brown, 10, 8, 5, 1);
        box(ivory, 8, 12, 4, 2);
        for (let y = 0; y < 5; y++) box(aqua, 11 + sin(y * 1.4), 2 + y, 2);
        break;
      case 'boots':
        for (const [x, y] of [
          [2, 3],
          [11, 6],
        ]) {
          box(brown, x, y, 7, 13);
          box(fire, x, y, 7, 3);
          box(gilt, x + 1, y, 5);
          box(brown, x + 4, y + 8, 5, 5);
          box('#ac4e2f', x + 1, y + 4, 5, 8);
          box(ink, x, y + 12, 9, 2);
          box(gilt, x + 3, y + 6, 4, 2);
          box(paper, x + 4, y + 6, 2);
        }
        break;
      case 'cat':
      case 'fox':
      case 'owl':
      case 'chick': {
        const fur = { cat: '#e09764', fox: '#f2622f', owl: '#905645', chick: '#ffc531' }[kind];
        if (kind === 'chick') box(fire, 10, 2, 4, 6);
        else {
          shape(fur, [
            [4, 3],
            [12, 11],
            [4, 12],
          ]);
          shape(fur, [
            [19, 3],
            [12, 11],
            [19, 12],
          ]);
        }
        oval(fur, 12, 13, 9, 7);
        if (kind === 'owl') {
          for (const x of [8, 16]) {
            oval(paper, x, 12, 4);
            oval(ink, x, 12, 2);
            box(ivory, x, 11);
          }
          box(fire, 11, 15, 3, 3);
        } else {
          oval(paper, 12, 16, 5, 3);
          for (const x of [7, 15]) {
            box(ink, x, 11, 2, 3);
            box(ivory, x, 11);
          }
          box(kind === 'chick' ? fire : ink, 11, 15, 3, 2);
          if (kind === 'cat') for (const x of [2, 17]) box(paper, x, 15, 5);
          if (kind === 'fox') {
            box(ivory, 4, 14, 4, 2);
            box(ivory, 16, 14, 4, 2);
          }
        }
        break;
      }
      case 'turtle':
        for (const x of [5, 14]) for (const y of [5, 16]) oval(mint, x, y, 2);
        oval('#196556', 10, 12, 8, 6);
        oval(mint, 10, 12, 6, 5);
        oval('#6ebc49', 10, 12, 4);
        oval(mint, 19, 11, 3);
        box(ink, 19, 10, 2, 2);
        box('#d5ff92', 6, 9, 5);
        break;
      case 'crab':
        for (const x of [4, 18]) {
          box(red, x, 7, 2, 9);
          oval(red, x, 7, 2);
          box(ink, x, 5);
        }
        for (const x of [5, 9, 13, 17]) box(red, x, 15, 2, 4);
        oval(red, 12, 13, 7, 4);
        for (const x of [8, 14]) {
          oval(paper, x, 10, 2);
          box(ink, x, 10, 2, 2);
        }
        box(fire, 10, 14, 5, 2);
        break;
      case 'tree':
        box(brown, 10, 12, 4, 9);
        for (const [x, y] of [
          [7, 11],
          [15, 11],
          [11, 7],
        ]) {
          oval('#16785a', x, y, 5);
          oval(mint, x, y - 1, 4);
        }
        box('#c4fd61', 9, 4, 4);
        box(red, 6, 11, 2, 2);
        box(red, 14, 7, 2, 2);
        break;
      case 'piano':
        box(ink, 2, 5, 20, 14);
        box('#a64145', 3, 6, 18, 3);
        box(gilt, 4, 7, 6);
        for (let x = 3; x < 20; x += 3) box(ivory, x, 10, 2, 8);
        for (const x of [5, 8, 14, 17]) box(ink, x, 10, 2, 4);
        break;
      case 'bridge':
        box(brown, 2, 14, 20, 3);
        box(gilt, 2, 14, 20);
        for (const x of [5, 17]) {
          box(red, x, 5, 2, 14);
          box(gilt, x, 5);
        }
        line(red, 6, 6, 12, 12);
        line(red, 12, 12, 18, 6);
        box(aqua, 2, 20, 20);
        break;
      case 'windmill':
        box(paper, 8, 10, 8, 11);
        box(red, 7, 10, 10, 3);
        box(brown, 11, 17, 3, 4);
        for (const dx of [-1, 1])
          for (const dy of [-1, 1]) line('#e69a52', 11, 10, 11 + dx * 7, 10 + dy * 7, 2);
        oval(gilt, 12, 11, 2);
        break;
      case 'fireworks':
        for (let i = 0; i < 10; i++) {
          const a = (i * tau) / 10;
          line(
            [gilt, mint, red][i % 3],
            11 + cos(a) * 3,
            10 + sin(a) * 3,
            11 + cos(a) * 8,
            10 + sin(a) * 8,
            2,
          );
        }
        spark(paper, 12, 11);
        break;
      case 'constellation':
        line(gilt, 5, 7, 10, 16);
        line(gilt, 10, 16, 17, 5);
        line(gilt, 5, 7, 17, 5);
        for (const [x, y] of [
          [5, 7],
          [10, 16],
          [17, 5],
        ])
          spark(aqua, x, y, 2);
        break;
      case 'crystal':
        shape('#6534a8', [
          [5, 10],
          [11, 2],
          [18, 9],
          [13, 21],
          [6, 18],
        ]);
        shape('#bb89fc', [
          [6, 10],
          [11, 2],
          [14, 9],
          [10, 18],
        ]);
        line(aqua, 11, 3, 8, 10, 2);
        spark(ivory, 14, 10, 2);
        break;
      case 'rune':
        box('#52638b', 4, 3, 16, 18);
        box('#94c5d8', 4, 3, 15, 2);
        box('#29264e', 6, 6, 12, 12);
        for (const i of [-1, 1]) {
          line(mint, 12, 6, 12 + i * 4, 11);
          line(aqua, 12 + i * 4, 11, 12, 16);
        }
        box(ivory, 11, 10, 2, 3);
        break;
      case 'eclipse':
        oval('#dd3b47', 11, 12, 9);
        oval(fire, 11, 12, 8);
        oval(ink, 11, 12, 6);
        spark(ivory, 17, 5);
        break;
      case 'dawn':
        oval(fire, 11, 11, 7);
        oval(gilt, 11, 11, 5);
        for (let i = 0; i < 4; i++) box([mint, sea, sea, aqua][i], 3 + i, 13 + i * 2, 18 - i * 2, 2);
        box(ivory, 11, 13, 3, 3);
        break;
      case 'wand':
        line(brown, 3, 19, 15, 7, 2);
        line(gilt, 3, 18, 15, 6);
        oval('#8e45df', 16, 7, 4);
        spark(paper, 16, 7);
        spark(aqua, 7, 6, 1);
        break;
      case 'sigil':
        oval('#68399e', 12, 12, 9);
        oval(ink, 12, 12, 7);
        for (let i = 0; i < 5; i++)
          line(
            gilt,
            12 + 7 * sin((i * tau) / 5),
            12 - 7 * cos((i * tau) / 5),
            12 + 7 * sin(((i + 2) * tau) / 5),
            12 - 7 * cos(((i + 2) * tau) / 5),
          );
        spark(aqua, 12, 12);
        break;
      case 'letter':
        box(gilt, 5, 4, 15, 17);
        box(paper, 4, 3, 15, 17);
        box('#ffc45e', 3, 3, 17, 2);
        for (let j = 0; j < 3; j++) box(brown, 6, 7 + j * 3, 9 - j, 1);
        oval(red, 16, 16, 3);
        box(ivory, 15, 14, 2);
        break;
      case 'train':
        box(brown, 4, 5, 16, 15);
        box(red, 5, 5, 14, 14);
        box('#cf8752', 5, 3, 14, 2);
        box(ink, 6, 7, 12, 7);
        box(aqua, 7, 8, 4, 5);
        box(aqua, 13, 8, 4, 5);
        box(gilt, 7, 16, 2, 2);
        box(gilt, 15, 16, 2, 2);
        box(ink, 6, 19, 3, 2);
        box(ink, 15, 19, 3, 2);
        break;
      case 'flag':
        box(brown, 5, 3, 2, 18);
        box(gilt, 5, 3, 1, 17);
        box(red, 7, 5, 7, 7);
        box(red, 14, 7, 6, 7);
        box(ivory, 9, 7, 2, 2);
        box('#b5303f', 14, 11, 2, 3);
        box(gilt, 4, 2, 4, 2);
        break;
      case 'clock':
        oval(fire, 12, 12, 9);
        oval(gilt, 12, 11, 8);
        oval(paper, 12, 11, 7);
        box(ink, 11, 5, 2, 7);
        line(ink, 11, 11, 16, 13, 2);
        oval(red, 12, 11, 1);
        break;
      case 'flame':
        shape(red, [
          [3, 16],
          [4, 8],
          [8, 12],
          [12, 2],
          [20, 13],
          [19, 19],
          [15, 21],
          [7, 21],
        ]);
        shape(fire, [
          [6, 18],
          [10, 13],
          [13, 7],
          [16, 15],
          [18, 18],
          [16, 20],
          [8, 21],
        ]);
        oval(gilt, 12, 17, 3, 4);
        box(ivory, 11, 16, 2, 4);
        break;
      case 'leaf':
        shape('#457849', [
          [3, 9],
          [10, 5],
          [20, 3],
          [19, 12],
          [14, 18],
          [7, 18],
        ]);
        shape(mint, [
          [3, 9],
          [10, 5],
          [20, 3],
          [6, 16],
        ]);
        line('#dbfd73', 4, 20, 16, 7);
        line('#dbfd73', 8, 16, 7, 9);
        line('#dbfd73', 10, 13, 16, 14);
        break;
      case 'pearl':
        oval('#9266ae', 12, 12, 9);
        oval('#e89dfd', 11, 11, 8);
        oval('#bbf3ff', 10, 10, 7);
        oval(ivory, 9, 8, 4);
        spark(ivory, 16, 5);
        break;
      case 'tower':
        box(paper, 8, 8, 8, 13);
        box(red, 8, 10, 8, 3);
        box(red, 8, 16, 8, 3);
        box(ink, 6, 5, 12, 4);
        box(gilt, 8, 5, 8, 3);
        shape(red, [
          [5, 5],
          [12, 2],
          [19, 5],
        ]);
        box(ink, 11, 19, 2, 2);
        break;
      case 'pouch':
        oval(brown, 12, 9, 6);
        oval(paper, 12, 9, 4);
        box(brown, 3, 8, 18, 12);
        box('#d0763e', 4, 9, 16, 10);
        box('#ffb456', 4, 9, 16, 5);
        box(brown, 10, 13, 4, 4);
        box(gilt, 11, 14, 2, 2);
        break;
      case 'hammer':
        line(brown, 4, 19, 15, 6, 3);
        line('#ea954e', 4, 18, 15, 6);
        shape(ink, [
          [8, 6],
          [13, 2],
          [21, 9],
          [17, 14],
        ]);
        shape('#678aa1', [
          [9, 6],
          [13, 3],
          [20, 9],
          [17, 12],
        ]);
        line(ivory, 10, 5, 16, 10);
        break;
      case 'boat':
        box(ink, 11, 3, 2, 14);
        shape(ivory, [
          [10, 4],
          [10, 16],
          [2, 16],
        ]);
        shape(hue, [
          [13, 6],
          [21, 16],
          [13, 16],
        ]);
        box('#b7d5de', 4, 15, 7);
        box(red, 12, 3, 6, 2);
        shape(brown, [
          [2, 17],
          [21, 17],
          [18, 21],
          [5, 21],
        ]);
        box(fire, 3, 17, 17);
        break;
      case 'ticket':
        box('#ac5626', 2, 5, 20, 14);
        box('#ffc750', 2, 5, 20, 12);
        box(paper, 4, 8, 11, 7);
        box('#d57c2c', 5, 9, 9, 2);
        for (let y = 5; y < 18; y += 3) box(brown, 16, y, 1, 2);
        box(ink, 18, 7, 2, 8);
        box(sea, 5, 12, 6, 2);
        break;
      case 'stamp':
        box(paper, 4, 3, 16, 18);
        for (let i = 4; i < 20; i += 4) {
          box(paper, 3, i, 18, 2);
          box(paper, i, 2, 2, 20);
        }
        box(sea, 6, 5, 12, 14);
        oval(gilt, 10, 9, 2);
        shape(mint, [
          [6, 18],
          [11, 11],
          [15, 16],
          [17, 12],
          [17, 18],
        ]);
        box(ivory, 7, 17, 9);
        break;
      case 'mail':
        box('#d98641', 2, 5, 20, 14);
        box(paper, 2, 5, 19, 12);
        line(brown, 2, 6, 12, 13);
        line(brown, 12, 13, 21, 6);
        line('#e2ac75', 2, 17, 8, 12);
        line('#e2ac75', 20, 17, 15, 12);
        oval(red, 12, 13, 3);
        box(ivory, 11, 11, 2);
        break;
      case 'bell':
      case 'lamp':
        oval(gilt, 11, 4, 2);
        oval(brown, 11, 4, 1);
        oval(fire, 11, 18, 3);
        oval(gilt, 11, 12, 7, 7);
        box(fire, 14, 8, 3, 9);
        box(ivory, 7, 8, 2, 6);
        box(brown, 3, 16, 17, 3);
        box(gilt, 3, 16, 17);
        if (kind === 'lamp') {
          box(ink, 4, 9, 15, 6);
          box(fire, 6, 9, 11, 5);
          box(ivory, 9, 10, 5, 4);
          box(red, 4, 7, 15, 2);
        }
        break;
      case 'lens':
      case 'key':
        line(brown, 10, 10, 19, 19, 3);
        line(gilt, 11, 10, 20, 19);
        box(gilt, 15, 17, 3, 4);
        oval('#c66424', 9, 9, 7);
        oval(gilt, 9, 8, 6);
        oval(ink, 9, 8, 5);
        if (kind === 'lens') {
          oval(sea, 9, 8, 4);
          oval(aqua, 8, 7, 3);
          line(ivory, 6, 7, 9, 4);
        } else oval(paper, 9, 8, 3);
        break;
      case 'feather':
        shape(mint, [
          [4, 18],
          [6, 10],
          [13, 4],
          [21, 2],
          [19, 11],
          [13, 16],
        ]);
        shape('#0b7e88', [
          [5, 18],
          [20, 3],
          [17, 12],
          [13, 16],
        ]);
        line(ivory, 5, 16, 11, 6);
        line(gilt, 3, 21, 17, 7, 1);
        break;
      case 'disc':
      case 'radio':
        if (kind === 'disc') {
          oval(ink, 12, 12, 9);
          oval('#595377', 12, 12, 7);
          oval(ink, 12, 12, 6);
          oval(hue, 12, 12, 4);
          oval(ivory, 12, 12, 1);
          box(ivory, 7, 6, 3);
        } else {
          line(gilt, 7, 7, 17, 2);
          box(brown, 2, 6, 20, 14);
          box('#d36c2b', 3, 7, 18, 11);
          box(gilt, 3, 7, 18);
          oval(ink, 8, 13, 4);
          oval('#875546', 8, 13, 3);
          box(gilt, 14, 10, 6, 3);
          box(ink, 15, 15, 2, 2);
          box(ink, 18, 15, 2, 2);
        }
        break;
      case 'note':
        box(mint, 7, 5, 2, 13);
        box(mint, 18, 3, 2, 13);
        line(mint, 7, 5, 17, 3, 3);
        line(aqua, 7, 5, 17, 3);
        oval(mint, 5, 18, 3, 2);
        oval(mint, 16, 16, 3, 2);
        break;
      case 'fish':
        shape(hue, [
          [8, 12],
          [2, 7],
          [2, 17],
        ]);
        oval(hue, 14, 12, 7, 6);
        box(paper, 11, 7, 2, 11);
        box(ink, 17, 10, 2, 2);
        box(gilt, 14, 16, 4);
        break;
      case 'shell':
      case 'coral':
      case 'flower':
      case 'apple':
        if (kind === 'apple') {
          oval(red, 9, 13, 6, 7);
          oval(red, 15, 13, 6, 7);
          line(brown, 11, 8, 13, 3, 2);
          oval(mint, 16, 5, 3, 2);
          box(ivory, 6, 10, 2, 3);
        } else if (kind === 'flower') {
          for (let i = 0; i < 8; i++) oval(ivory, 12 + 6 * cos((i * PI) / 4), 12 + 6 * sin((i * PI) / 4), 3);
          oval(fire, 12, 12, 4);
          oval(gilt, 11, 11, 3);
        } else {
          for (let i = -2; i <= 2; i++) {
            line('#f66e73', 11, 18, 11 + i * 4, 6 + abs(i), 2);
            oval('#ff9688', 11 + i * 4, 6 + abs(i), kind === 'shell' ? 3 : 1);
            line(gilt, 12, 18, 12 + i * 4, 7 + abs(i));
          }
          box(red, 8, 18, 8, 2);
        }
        break;
      case 'terminal':
      case 'game':
      case 'car':
        box('#d88840', 3, 5, 18, 13);
        box(paper, 3, 5, 17, 11);
        box(ink, 5, 7, 13, 7);
        if (kind === 'car') {
          box(red, 2, 12, 20, 6);
          box(ink, 4, 17, 4, 3);
          box(ink, 16, 17, 4, 3);
          box(gilt, 4, 13, 3, 2);
          box(gilt, 17, 13, 3, 2);
        } else {
          line(mint, 7, 8, 9, 10);
          line(mint, 9, 10, 7, 12);
          box(mint, 11, 12, 4);
          box('#d18432', 5, 18, 13, 2);
        }
        break;
      case 'cloud':
        oval('#8bd5fc', 12, 14, 9, 5);
        oval(ivory, 12, 10, 5);
        oval(ivory, 6, 13, 4);
        oval(ivory, 18, 13, 3);
        break;
      case 'ball':
        oval(sea, 12, 9, 7);
        oval(aqua, 11, 8, 5);
        oval(ivory, 10, 7, 2);
        box(red, 4, 18, 16, 3);
        box(gilt, 5, 18, 13);
        break;
      case 'snake':
        box(mint, 4, 4, 8, 7);
        box(mint, 8, 8, 4, 7);
        box(mint, 4, 12, 8, 6);
        box(mint, 4, 16, 15, 4);
        box(mint, 16, 13, 4, 7);
        box(ink, 5, 6, 2, 2);
        box('#f4ff9c', 5, 4, 5);
        box('#81fa99', 9, 12, 2, 2);
        box('#81fa99', 6, 16, 2, 2);
        oval(red, 17, 6, 3);
        box(ivory, 16, 5);
        break;
      case 'rocket':
        shape(red, [
          [4, 20],
          [6, 10],
          [12, 16],
        ]);
        shape(red, [
          [11, 17],
          [18, 13],
          [19, 20],
        ]);
        shape(ivory, [
          [6, 14],
          [9, 6],
          [19, 3],
          [18, 11],
          [11, 17],
        ]);
        shape(red, [
          [13, 5],
          [19, 3],
          [18, 10],
        ]);
        oval(ink, 12, 10, 3);
        oval(aqua, 12, 10, 2);
        line(fire, 4, 19, 7, 16, 2);
        box(gilt, 5, 19, 2);
        break;
      case 'disk':
        box('#534d95', 3, 3, 18, 18);
        box(aqua, 7, 3, 10, 6);
        box(ink, 12, 3, 3, 5);
        box(paper, 6, 11, 12, 10);
        box(red, 6, 11, 12, 2);
        box('#a6877b', 8, 15, 7);
        box('#a6877b', 8, 17, 6);
        break;
      case 'rock':
        oval('#963733', 12, 12, 9);
        oval('#d46537', 11, 11, 8);
        oval('#ffac59', 10, 10, 6);
        oval(brown, 8, 8, 2);
        oval('#d46b41', 13, 13, 3);
        oval('#a3311f', 16, 6, 1);
        box('#8d5236', 7, 15, 3);
        break;
      case 'cube':
        shape(mint, [
          [4, 8],
          [12, 3],
          [20, 8],
          [12, 13],
        ]);
        shape(sea, [
          [4, 9],
          [12, 13],
          [12, 21],
          [4, 17],
        ]);
        shape('#1d396e', [
          [12, 13],
          [20, 9],
          [20, 17],
          [12, 21],
        ]);
        line(ivory, 4, 8, 12, 12);
        line(ivory, 12, 12, 20, 8);
        box(aqua, 12, 12, 1, 9);
        spark(ivory, 11, 8);
        break;
      case 'pine':
        box(brown, 10, 15, 4, 6);
        for (let i = 2; i >= 0; i--) {
          const top = 2 + 4 * i,
            r = 4 + i * 2;
          shape('#16806c', [
            [12, top],
            [12 + r, top + 8],
            [12 - r, top + 8],
          ]);
          shape(ivory, [
            [12, top],
            [12 + r - 1, top + 6],
            [12, top + 4],
            [12 - r + 1, top + 6],
          ]);
        }
        break;
      case 'spring':
        oval('#613854', 12, 16, 10, 5);
        oval(sea, 12, 14, 9, 4);
        oval(aqua, 12, 13, 7, 2);
        for (let x = 6; x <= 16; x += 5) for (let i = 0; i < 8; i++) box(ivory, x + sin(i * 0.8), 4 + i, 2);
        break;
      case 'aurora':
        oval('#2e2d82', 12, 12, 9);
        for (let j = 0; j < 14; j++) {
          const v = 9 + round(3 * sin(j * 0.45));
          box('#247db5', 5 + j, v - 2, 1, 8);
          box(mint, 5 + j, v + 2, 1, 3);
          box(aqua, 5 + j, v + 4);
        }
        spark(ivory, 9, 7);
        break;
      case 'film':
        box('#383254', 2, 4, 20, 16);
        for (let x = 3; x < 21; x += 4) {
          box(paper, x, 5, 2, 2);
          box(paper, x, 17, 2, 2);
        }
        box('#ffa66c', 4, 8, 16, 8);
        oval(gilt, 12, 11, 3);
        shape('#653774', [
          [4, 15],
          [9, 11],
          [14, 14],
          [16, 11],
          [19, 15],
        ]);
        break;
      case 'meal':
        box(brown, 2, 5, 20, 15);
        box(ink, 3, 6, 18, 12);
        box(paper, 4, 7, 8, 10);
        oval(red, 8, 12, 2);
        box(mint, 13, 7, 6, 4);
        box(gilt, 13, 12, 6, 2);
        box('#ed7747', 13, 15, 6, 2);
        break;
      case 'salt':
        box(brown, 9, 2, 6, 6);
        box(gilt, 9, 2, 6, 2);
        box(aqua, 8, 5, 8, 5);
        oval(sea, 12, 14, 8, 7);
        oval(aqua, 11, 13, 6);
        shape(ivory, [
          [6, 17],
          [10, 12],
          [12, 15],
          [15, 11],
          [18, 17],
        ]);
        box(ivory, 9, 8, 2, 3);
        break;
      case 'whale':
        oval('#2073b9', 10, 14, 8, 6);
        oval('#71b9e6', 9, 12, 6, 4);
        oval(ivory, 9, 17, 5, 2);
        box(ink, 6, 12, 2, 2);
        shape(sea, [
          [14, 14],
          [18, 12],
          [17, 8],
          [20, 10],
          [22, 7],
          [21, 14],
          [15, 17],
        ]);
        box(aqua, 10, 5, 2, 4);
        box(aqua, 7, 4, 3, 2);
        box(aqua, 12, 3, 3, 2);
        break;
      case 'pulse':
        box(ink, 2, 5, 20, 14);
        box('#14476c', 3, 6, 18, 12);
        for (const [x, y, r, s] of [
          [4, 12, 7, 12],
          [7, 12, 9, 9],
          [9, 9, 12, 16],
          [12, 16, 15, 7],
          [15, 7, 17, 12],
          [17, 12, 20, 12],
        ])
          line(mint, x, y, r, s);
        box(ivory, 15, 7, 1, 2);
        break;
      case 'chord':
        for (let i = 0; i < 3; i++) {
          const x = 4 + i * 6,
            y = 18 - i * 3;
          box(gilt, x + 1, y - 9, 2, 9);
          oval([mint, gilt, red][i], x, y, 2, 2);
          box(ivory, x - 1, y - 1);
        }
        line(gilt, 5, 9, 18, 3, 2);
        break;
      case 'crate':
        box(brown, 4, 4, 16, 16);
        box('#bf6529', 6, 6, 12, 12);
        line(gilt, 4, 4, 18, 18, 2);
        line(gilt, 4, 18, 18, 4, 2);
        box(gilt, 4, 4, 15);
        break;
      case 'gem':
        shape(mint, [
          [2, 9],
          [7, 4],
          [17, 4],
          [22, 9],
          [12, 21],
        ]);
        shape(sea, [
          [2, 9],
          [22, 9],
          [12, 21],
        ]);
        shape(aqua, [
          [8, 9],
          [12, 4],
          [16, 9],
          [12, 20],
        ]);
        box(ivory, 4, 8, 14);
        break;
      case 'star': {
        const points = Array.from({ length: 10 }, (_, i) => [
          12 + sin((i * PI) / 5) * (i % 2 ? 5 : 10),
          12 - cos((i * PI) / 5) * (i % 2 ? 5 : 10),
        ]);
        shape(gilt, points);
        shape(fire, [
          [12, 13],
          [18, 19],
          [18, 12],
          [21, 10],
        ]);
        spark(ivory, 9, 10);
        break;
      }
      case 'sun':
      case 'snow':
        for (let i = 0; i < 8; i++)
          line(
            kind === 'sun' ? fire : aqua,
            12,
            12,
            12 + 9 * cos((i * PI) / 4),
            12 + 9 * sin((i * PI) / 4),
            2,
          );
        oval(kind === 'sun' ? gilt : ivory, 12, 12, 6);
        oval(ivory, 10, 10, 2);
        break;
      case 'globe':
      case 'planet':
      case 'moon':
        oval(kind === 'globe' ? sea : '#935fd4', 12, 12, 8);
        if (kind === 'globe') {
          oval(mint, 8, 10, 3, 4);
          oval(mint, 14, 14, 3, 2);
          oval(mint, 15, 7, 3, 2);
        } else if (kind === 'moon') {
          oval(gilt, 11, 11, 8);
          g.globalCompositeOperation = 'destination-out';
          oval(ink, 15, 8, 7);
          g.globalCompositeOperation = 'source-over';
          spark(ivory, 17, 7, 2);
        } else {
          line(fire, 2, 16, 21, 7, 2);
          line(gilt, 2, 16, 21, 7);
        }
        if (kind !== 'moon') box(ivory, 9, 5, 5);
        break;
      default:
        oval(fire, 12, 12, 9);
        oval(gilt, 12, 11, 8);
        oval(ink, 12, 11, 6);
        line(ivory, 8, 15, 15, 8, 2);
        line(red, 12, 11, 15, 8, 2);
    }
    // Keep a single, crisp silhouette around even the thinnest details.
    // Small enamel inlays distinguish related souvenirs from different ports.
    if (kind === 'bell' || kind === 'lamp') box(theme, 5, 17, 14);
    if (kind === 'compass') line(theme, 9, 11, 14, 6, 2);
    if (kind === 'mail') oval(theme, 12, 13, 2);
    if (kind === 'star' || kind === 'chord') box(theme, 11, 12, 3, 2);
    if (kind === 'sun' || kind === 'moon') box(theme, 11, 15, 3);
    if (kind === 'gem' || kind === 'snow') box(theme, 11, 10, 2, 3);
    if (kind === 'shell' || kind === 'coral') box(theme, 8, 18, 8, 2);
    if (kind === 'ticket') box(theme, 5, 12, 6, 2);
    if (kind === 'stamp') box(theme, 7, 17, 9);
    if (kind === 'note') box(theme, 3, 18, 4);
    if (kind === 'disc') box(theme, 11, 10, 2);
    if (kind === 'crate') box(theme, 11, 11, 2, 2);
    if (kind === 'pine') box(theme, 10, 6, 3);
    if (kind === 'flame') box(theme, 11, 16, 2);
    // A shared object acquires the trim of its island or the task it
    // commemorates. Use the catalogue motif, never the translated title.
    if (kind === 'mail' && place === 'harbor' && variant > 2) {
      box(ink, 2, 16, 20, 5);
      box(sea, 3, 17, 18, 3);
      box(ivory, 9, 17, 5);
    }
    if (kind === 'rune') {
      if (place === 'beacon') spark(gilt, 12, 11, 2);
      if (place === 'voyage') {
        box(sea, 6, 11, 12, 4);
        box(aqua, 8, 11, 5);
      }
    }
    if (place === 'bay') {
      if (kind === 'flower') {
        oval('#f192ac', 12, 12, 6);
        oval(gilt, 12, 12, 4);
      }
      if (kind === 'crystal') spark(gilt, 16, 6, 3);
      if (kind === 'gem' && variant > 10) {
        line(gilt, 4, 9, 12, 20);
        line(gilt, 12, 20, 19, 9);
        oval(gilt, 12, 10, 3);
      }
      if (kind === 'lamp' && variant > 10) {
        box(red, 4, 7, 15, 9);
        box(gilt, 7, 8, 9, 7);
        box(ivory, 11, 8, 2, 7);
      }
      if (kind === 'crate' && variant > 15) {
        box('#9f5033', 5, 5, 14, 13);
        box(gilt, 4, 10, 16, 2);
        box(ink, 10, 10, 4, 5);
        box(gilt, 11, 11, 2, 2);
      }
      if (kind === 'lens') spark(ivory, 11, 9, 2);
      if (kind === 'pouch' && variant > 20) {
        box(red, 4, 11, 16, 3);
        box(red, 11, 8, 3, 11);
        oval(gilt, 12, 12, 3);
      }
      if (kind === 'key') oval(mint, 9, 8, 3);
      if (kind === 'fireworks') spark(gilt, 18, 6, 2);
    }
    if (place === 'sky' && kind === 'leaf') {
      g.globalCompositeOperation = 'source-atop';
      box('#ffc427aa', 2, 2, 20, 20);
      g.globalCompositeOperation = 'source-over';
    }
    if (place === 'fish' && kind === 'spellbook') {
      box(sea, 7, 3, 13, 13);
      oval(aqua, 14, 10, 3, 2);
      box(aqua, 10, 9, 2, 3);
    }
    if (place === 'courier') {
      if (kind === 'crystal') {
        g.globalCompositeOperation = 'source-atop';
        box('#25bfff9d', 2, 2, 20, 20);
        g.globalCompositeOperation = 'source-over';
      }
      if (kind === 'shell' && variant > 5) oval(ivory, 12, 13, 3);
      if (kind === 'pine' && variant > 4) {
        box(brown, 8, 17, 8, 5);
        box(fire, 7, 16, 10, 2);
      }
      if (kind === 'boat') {
        box(gilt, 4, 17, 15, 2);
        box(mint, 13, 4, 5, 2);
      }
    }
    const mask = g.getImageData(0, 0, 24, 24).data;
    g.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 576; i++) if (mask[4 * i + 3]) box(ink, (i % 24) - 1, floor(i / 24) - 1, 3, 3);
    tokenCache.set(key, canvas);
    return canvas;
  }

  function icon(canvas, item) {
    canvas.width = canvas.height = 96;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(token(item, locationFor(item)), 0, 0, 96, 96);
  }

  function landscape(canvas, group) {
    const place = locationFor({ group });
    const item = { id: place + '-1', group: place };
    canvas.width = 198;
    canvas.height = 150;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.fillStyle = ink;
    g.fillRect(0, 0, 198, 150);
    const art = scene(place, hash(item.id), item);
    g.imageSmoothingEnabled = art.width > 198;
    g.drawImage(art, 0, 0, 198, 150);
    return canvas;
  }

  function draw(canvas, item) {
    const place = locationFor(item);
    const en = item.lang === 'en',
      [cn, name, , theme] = profiles[place];
    const id = String(item.id || place),
      seed = hash(id);
    canvas.width = 900;
    canvas.height = 1200;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const box = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const text = (s, x, y, c, size, width, align = 'center', family = 'Jersey, Fusion, monospace') => {
      g.fillStyle = c;
      g.font = size + 'px ' + family;
      g.textAlign = align;
      g.textBaseline = 'middle';
      g.fillText(s, x, y, width);
    };
    const game = 'Fusion, FusionFull, "Microsoft YaHei", sans-serif';
    const stamp = token(item, place);
    box(ink, 0, 0, 900, 1200);
    box(theme, 12, 12, 876, 1176);
    box(paper, 20, 20, 860, 1160);
    for (let i = 25; i <= 1175; i += 25) {
      for (const [x, y] of [
        [18, i],
        [882, i],
        [i, 18],
        [i, 1182],
      ]) {
        g.fillStyle = ink;
        g.beginPath();
        g.arc(x, y, 7, 0, tau);
        g.fill();
      }
    }
    box(theme, 38, 37, 824, 1126);
    box(paper, 42, 41, 816, 1118);
    for (const x of [45, 843])
      for (const y of [44, 1144]) {
        box(theme, x, y, 12, 12);
        box(gilt, x + 3, y + 3, 6, 6);
      }
    text('QUETZAL', 71, 89, ink, 62, 287, 'left');
    box(theme, 279, 70, 4, 32);
    text('ISLAND POST', 302, 87, theme, 39, 255, 'left');
    for (let n = 0; n < 3; n++)
      for (let x = 491; x < 622; x += 4) box('#bb8542', x, 72 + n * 11 + round(1.5 * sin(x / 14)) * 3, 4, 3);
    box(theme, 646, 58, 188, 55);
    text('NO. ' + String(max(1, Math.trunc(item.number) || 1)).padStart(3, '0'), 740, 88, paper, 50, 158);
    box(ink, 51, 125, 798, 609);
    g.drawImage(scene(place, seed, item), 54, 129, 792, 600);
    box(ink, 54, 651, 792, 78);
    box(gilt, 54, 651, 792, 4);
    box(gilt, 85, 689, 33, 5);
    box(gilt, 99, 675, 5, 33);
    box(gilt, 94, 684, 15, 15);
    box(ivory, 99, 689, 5, 5);
    const region = item.region || (en ? name : cn);
    const translation = item.regionEn || (!item.region || region === cn ? name : '');
    const showTranslation = !en && translation && region.length <= 6;
    text(
      en ? region.toUpperCase() : region,
      137,
      695,
      ivory,
      en ? 48 : 42,
      457,
      'left',
      en ? undefined : game,
    );
    if (showTranslation)
      text(
        translation.toUpperCase(),
        158 + region.length * 42,
        695,
        gilt,
        36,
        436 - region.length * 42,
        'left',
      );
    const seal = grid(52, 52);
    for (let j = 0; j < 24; j++)
      seal.oval(ink, 26 + cos((j * PI) / 12) * 21, 26 + sin((j * PI) / 12) * 21, 4);
    seal.oval(ink, 26, 26, 24);
    seal.oval(gilt, 26, 26, 23);
    seal.oval('#bf8141', 26, 26, 22);
    seal.oval(ink, 26, 26, 21);
    seal.oval(paper, 26, 26, 20);
    seal.oval('#ffde8e', 26, 26, 17);
    seal.g.drawImage(stamp, 8, 8, 36, 36);
    g.drawImage(seal.canvas, 611, 535, 208, 208);
    const title = String(item.title || (en ? name : cn));
    text(title, 450, 812, ink, en ? 79 : 65, 749, 'center', en ? undefined : game);
    for (const x of [124, 478]) box('#bc8951', x, 871, 299, 3);
    g.save();
    g.translate(450, 872);
    g.rotate(PI / 4);
    box(theme, -10, -10, 20, 20);
    box('#f4b843', -5, -5, 10, 10);
    g.restore();
    const body = String(item.desc || '')
      .trim()
      .replace(/\s+/g, ' ');
    let lines = [],
      size = 36;
    const chunks = en ? body.split(' ') : Array.from(body);
    function wrap(width) {
      const rows = [];
      let line = '';
      for (const part of chunks) {
        const add = line + (line && en ? ' ' : '') + part;
        if (line && g.measureText(add).width > width && !/^[，。！？；：、）》」]/u.test(part)) {
          rows.push(line);
          line = part;
        } else line = add;
      }
      if (line) rows.push(line);
      return rows;
    }
    for (; size >= 22; size -= 2) {
      g.font = size + 'px ' + game;
      lines = wrap(713);
      if (lines.length * size * 1.4 <= 162) break;
    }
    if (lines.length > 1) {
      let lo = round(g.measureText(body).width / lines.length),
        hi = 713;
      while (hi - lo > 4) {
        const mid = round((lo + hi) / 2),
          next = wrap(mid);
        if (next.length <= lines.length) {
          lines = next;
          hi = mid;
        } else lo = mid;
      }
    }
    lines
      .slice(0, 5)
      .forEach((s, i) =>
        text(
          i === 4 && lines.length > 5 ? s + '…' : s,
          450,
          970 + (i - (min(5, lines.length) - 1) / 2) * size * 1.4,
          ink,
          size,
          746,
          'center',
          game,
        ),
      );
    for (let x = 67; x < 825; x += 18) box(theme, x, 1069, 10, 3);
    box(theme, 80, 1100, 35, 33);
    for (let i = 0; i < 3; i++) box(paper, 86 + i * 4, 1115 + 4 * i, 6, 5);
    for (let i = 0; i < 4; i++) box(paper, 95 + i * 4, 1122 - 4 * i, 5, 5);
    text(en ? 'COLLECTED' : '已收藏', 134, 1119, theme, en ? 40 : 32, 185, 'left', en ? undefined : game);
    text(domain.toUpperCase(), 817, 1120, ink, 43, 500, 'right');
    return canvas;
  }
  window.IslandCardArt = { draw, icon, groupName, landscape };
})();
