// A lantern score for Moonwake Bay. The score never times out. Art is drawn at 480 × 158.
(() => {
  'use strict';
  const W = 480,
    H = 158,
    TAU = Math.PI * 2;
  const ink = '#131637',
    cream = '#fff9ce';
  const paints = [
    ['#832147', '#ce3455', '#ff5f54', '#ff9967', '#ffe099'],
    ['#1a4575', '#137b96', '#11c2bc', '#58efce', '#c8ffde'],
    ['#972e3c', '#d8602c', '#ffad22', '#ffdb4c', '#fff8aa'],
    ['#422d87', '#7044ac', '#aa66ea', '#e594ff', '#ffd1ff'],
  ];
  const names = [
    ['花', 'Flower'],
    ['浪', 'Wave'],
    ['月', 'Moon'],
    ['星', 'Star'],
  ];
  const notes = [392, 493.88, 587.33, 739.99];
  const signs = [
    [
      '....ooo....',
      '...ooooo...',
      '...ooooo...',
      'ooo.ooo.ooo',
      'oooo...oooo',
      'oooo...oooo',
      'ooo.ooo.ooo',
      '...ooooo...',
      '..ooooooo..',
      '..ooo.ooo..',
      '...........',
    ],
    [
      '.....oooo..',
      '...ooooooo.',
      '..ooo....o.',
      '.ooo..oo...',
      '.ooo.ooo...',
      'oooo..oo...',
      'ooooo......',
      'ooo.ooo...o',
      '.oo..ooooo.',
      '...oooooo..',
      '...........',
    ],
    [
      '....ooo....',
      '..oooo.....',
      '.oooo......',
      '.ooo.......',
      'oooo.......',
      'oooo......o',
      'ooooo....oo',
      '.oooooooooo',
      '.ooooooooo.',
      '..ooooooo..',
      '....ooo....',
    ],
    [
      '.....o.....',
      '....ooo....',
      '....ooo....',
      'ooooooooooo',
      '.ooooooooo.',
      '..ooooooo..',
      '..ooooooo..',
      '..ooooooo..',
      '.ooo...ooo.',
      '.oo.....oo.',
      '...........',
    ],
  ];
  const verses = [
    {
      title: ['春汛', 'The spring tide'],
      hint: ['从左往右，依次点亮谱上的灯。', 'Light the lanterns in order from left to right.'],
      order: [0, 1, 2],
    },
    {
      title: ['回潮', 'The ebb'],
      hint: ['水往回走了！从最右边那盏倒着读。', 'The tide turns! Read from right to left.'],
      order: [3, 2, 1, 0],
    },
    {
      title: ['双翼', 'A pair of wings'],
      hint: [
        '先左端，再右端。两边交替，最后点亮正中。',
        'Start at the left edge, then the right. Alternate toward the center.',
      ],
      order: [0, 4, 1, 3, 2],
    },
  ];
  const node = (tag, cls, content) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (content !== undefined) el.textContent = content;
    return el;
  };
  function canvas(w, h) {
    const c = node('canvas', 'lf-drawing');
    c.width = w;
    c.height = h;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function brush(c) {
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const rect = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const dot = (x, y, color) => rect(x, y, 1, 1, color);
    const oval = (x, y, rx, ry, color) => {
      for (let j = -ry; j <= ry; j++) {
        const dx = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
        rect(x - dx, y + j, 2 * dx + 1, 1, color);
      }
    };
    const line = (x, y, u, v, col) => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))));
      for (let k = 0; k <= n; k++) dot(x + (k * (u - x)) / n, y + (k * (v - y)) / n, col);
    };
    const star = (x, y, col, r = 1) => {
      rect(x - r, y, 2 * r + 1, 1, col);
      rect(x, y - r, 1, 2 * r + 1, col);
      dot(x, y, cream);
    };
    const glow = (x, y, r, col) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, col + 'b0');
      grad.addColorStop(0.48, col + '36');
      grad.addColorStop(1, col + '00');
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    return { g, rect, dot, oval, line, star, glow };
  }
  function sigil(b, k, x, y) {
    signs[k].forEach((s, j) =>
      [...s].forEach((a, i) => {
        if (a === 'o') b.dot(x + i, y + j, ink);
      }),
    );
  }
  function paper(k, small) {
    const c = canvas(small ? 17 : 38, small ? 17 : 52);
    const b = brush(c),
      { rect, line, oval, dot } = b;
    const p = paints[k];
    if (small) {
      oval(8, 8, 8, 8, p[0]);
      oval(8, 8, 7, 7, p[3]);
      oval(8, 7, 6, 6, p[4]);
      sigil(b, k, 3, 3);
      return c;
    }
    // Bent bamboo handle, ribs, gilded caps, knotted silk tassel.
    for (const dx of [0, 1]) {
      line(11 + dx, 8, 17 + dx, 1, ink);
      line(21 + dx, 1, 27 + dx, 8, ink);
      rect(17, 1, 5, 1, ink);
    }
    rect(18, 0, 3, 2, cream);
    oval(19, 22, 17, 17, ink);
    oval(19, 22, 16, 16, p[0]);
    oval(19, 21, 15, 15, p[2]);
    oval(18, 20, 13, 13, p[3]);
    oval(18, 20, 10, 12, p[4]);
    for (const direction of [-1, 1]) {
      for (let j = -13; j <= 13; j++) {
        const q = Math.round(Math.sqrt(1 - (j * j) / 220) * 12);
        dot(19 + q * direction, 22 + j, p[1]);
      }
    }
    for (const y of [6, 35]) {
      rect(9, y - 1, 21, 5, ink);
      rect(10, y, 19, 3, '#995231');
      rect(11, y, 17, 1, '#ffcf52');
      rect(14, y, 6, 1, cream);
      for (const x of [12, 25]) rect(x, y, 2, 3, '#ffa63e');
    }
    for (const j of [11, 31]) rect(9, j, 21, 1, p[1]);
    rect(7, 14, 2, 4, cream);
    rect(10, 12, 2, 2, cream);
    sigil(b, k, 14, 17);
    rect(18, 39, 3, 6, ink);
    rect(17, 40, 5, 3, '#f89b24');
    rect(18, 40, 3, 2, cream);
    for (let i = -2; i <= 2; i++) {
      const h = 7 - Math.abs(i);
      rect(19 + i, 44, 1, h, ink);
      rect(19 + i, 44, 1, h - 1, i % 2 ? p[2] : '#ffb630');
    }
    return c;
  }

  // The distant skyline is fixed, including the reflection of each lit window.
  function harbor() {
    const c = canvas(W, H),
      b = brush(c),
      { rect, dot, oval, line, glow, star } = b;
    let seed = 578;
    const rnd = (n) => {
      seed = (seed * 16807) % 2147483647;
      return Math.floor((seed / 2147483647) * n);
    };
    const sky = [
      '#0d1443',
      '#131951',
      '#1d2266',
      '#242c7e',
      '#2c3591',
      '#3a429e',
      '#4a4ea9',
      '#6159ae',
      '#8165b0',
      '#9b6eb0',
      '#b377a5',
      '#cf829e',
    ];
    for (let i = 0; i < 12; i++) rect(0, i * 8, W, 8, sky[i]);
    for (let i = 0; i < 255; i++) {
      const x = rnd(W),
        y = rnd(80);
      if (i % 19) dot(x, y, i % 3 ? '#a8c6ff' : '#fffcb6');
      else star(x, y, '#98c2ff');
    }
    for (let i = 0; i < 22; i++) {
      const x = rnd(W),
        y = 40 + rnd(34),
        w = 14 + rnd(65);
      rect(x, y, w, 2, '#7449a6');
      rect(x + 8, y - 2, w - 12, 2, '#7449a6');
      rect(x - 2, y + 2, w + 5, 1, '#d789b1');
    }
    glow(108, 26, 31, '#91eafe');
    oval(108, 26, 13, 13, '#ffebb1');
    oval(108, 24, 13, 11, cream);
    oval(105, 21, 2, 1, '#ffe9b0');
    oval(115, 29, 3, 2, '#ffe9b0');
    rect(91, 34, 17, 1, '#ffe4cc');
    rect(77, 36, 36, 1, '#b7a5e7');
    for (let i = 0; i < 3; i++)
      for (let x = 0; x < W; x++) {
        const h =
          11 +
          Math.round(
            Math.sin(x * 0.05 + i) * 4 + Math.cos(x * 0.16 + i * 3) * 2 + Math.pow((x - 235) / 240, 2) * 28,
          ) -
          5 * i +
          rnd(3);
        rect(x, 93 - h, 1, h + 1, ['#62448c', '#383676', '#232859'][i]);
      }
    rect(0, 93, W, H - 93, '#15326a');
    rect(0, 103, W, 14, '#123571');
    rect(0, 117, W, H - 117, '#0b2350');
    for (let i = 0; i < 560; i++)
      rect(rnd(W), 93 + rnd(65), 1 + rnd(10), 1, ['#214881', '#105d85', '#232e63', '#32387b'][rnd(4)]);
    // Distant town, its quay and the restored footbridge.
    for (let x = 0; x < W; x += 2 + rnd(4)) {
      const h = 2 + rnd(8);
      rect(x, 94 - h, 6, h, '#191a44');
      dot(x, 96 - h, '#ffa453');
      rect(x, 95 + rnd(5), 2, 1, '#ed6670');
    }
    for (let x = 127; x <= 351; x++) {
      const y = Math.round(93 - 8 * Math.sin(((x - 127) * Math.PI) / 224));
      rect(x, y, 1, 4, '#261939');
      dot(x, y, '#ce5751');
      if (x % 12 === 0) {
        rect(x - 1, y + 3, 3, 99 - y - 2, '#171a43');
        rect(x, y - 5, 1, 5, ink);
        glow(x, y - 5, 6, '#ffa754');
        rect(x - 1, y - 6, 3, 3, '#ffb33d');
        rect(x, y - 6, 1, 2, cream);
        rect(x, 100 + rnd(6), 3, 1, '#ffab55');
      }
    }
    function home(x, y, w, h, tone) {
      rect(x, y - h, w, h, ink);
      rect(x + 1, y - h, w - 2, h - 2, tone);
      rect(x + 1, y - h, 3, h - 2, '#643159');
      const roof = rnd(3);
      for (let i = 0; i < 5; i++) {
        rect(x + i - 2, y - h - i, w + 4 - 2 * i, 1, ink);
        if (i > 0) rect(x + i - 1, y - h - i + 1, w + 2 - 2 * i, 1, ['#714396', '#8d3a49', '#234f72'][roof]);
      }
      rect(x + 2, y - h - 5, w - 4, 1, ['#bb719b', '#f67457', '#45a2b0'][roof]);
      for (let xx = x + 3; xx < x + w - 3; xx += 5)
        for (let yy = y - 5; yy > y - h + 1; yy -= 6) {
          rect(xx, yy, 3, 4, '#301e44');
          if (!rnd(6)) continue;
          rect(xx, yy, 2, 3, '#ff9446');
          rect(xx, yy + 1, 2, 1, '#fff09c');
        }
    }
    for (const side of [0, 1]) {
      for (let i = 0; i < 3; i++) {
        const end = 113 + i * 9;
        for (let x = 0; x < end; x += 14 + rnd(6)) {
          home(
            side ? W - x - 17 : x,
            78 + 12 * i,
            14 + rnd(8),
            10 + rnd(14),
            ['#414079', '#6c325a', '#29467e'][rnd(3)],
          );
        }
      }
      rect(side ? 335 : 0, 102, 145, 5, ink);
      for (let j = 0; j < 85; j++) {
        const x = side ? W - rnd(143) : rnd(143);
        const y = 108 + rnd(10);
        rect(x, y, 2 + rnd(5), 1, j % 3 ? '#ab506a' : '#ffa844');
      }
    }
    // Giant festival lantern hung from the old market arch.
    for (const x of [39, 67]) {
      rect(x, 64, 6, 43, ink);
      rect(x + 1, 66, 3, 39, '#bb4545');
      rect(x + 2, 66, 1, 39, '#ff9561');
      rect(x - 1, 84, 8, 3, '#ff882f');
    }
    rect(32, 65, 47, 6, ink);
    rect(32, 66, 46, 2, '#fa9e3e');
    for (let j = 0; j < 7; j++) {
      rect(29 + 2 * j, 65 - j, 54 - 4 * j, 1, j === 6 ? '#e99776' : '#29356a');
    }
    glow(56, 80, 23, '#ffa247');
    oval(56, 80, 9, 11, '#e54b35');
    oval(55, 80, 7, 10, '#ff8730');
    oval(54, 79, 4, 9, '#ffcf52');
    star(55, 80, cream, 3);
    rect(52, 69, 9, 2, ink);
    rect(52, 90, 9, 2, ink);
    rect(55, 92, 2, 5, '#ffbf62');
    // Windmill and lighthouse frame the four playable lanterns.
    for (let j = 0; j < 24; j++) {
      const q = 5 + Math.floor(j / 6);
      rect(84 - q, 48 + j, 2 * q + 1, 1, ink);
      rect(84 - q + 1, 48 + j, 2 * q - 2, 1, '#e89972');
      rect(85, 48 + j, q - 2, 1, '#8f5066');
    }
    for (let i = 0; i < 9; i++) rect(84 - i, 40 + i, 2 * i + 1, 1, i === 8 ? ink : '#cb544d');
    rect(81, 59, 4, 6, ink);
    rect(82, 60, 2, 3, '#ffd87c');
    for (let j = 0; j < 39; j++) {
      const q = 5 + Math.floor(j / 10);
      rect(396 - q, 39 + j, 2 * q + 1, 1, ink);
      rect(397 - q, 39 + j, 2 * q - 2, 1, (j >> 3) % 2 ? '#e05750' : '#ffdad3');
      rect(397, 39 + j, q - 2, 1, (j >> 3) % 2 ? '#96294c' : '#7e7399');
      if (j % 12 < 5) rect(394, 39 + j, 2, 1, '#393057');
    }
    rect(386, 35, 21, 6, ink);
    rect(389, 26, 15, 11, ink);
    rect(390, 28, 13, 7, '#ff983b');
    rect(394, 28, 5, 7, '#ffdf78');
    for (let j = 0; j < 10; j++) rect(396 - j, 16 + j, 2 * j + 1, 1, j === 9 ? ink : '#de4e4f');
    rect(396, 12, 1, 5, '#ffc055');
    glow(396, 31, 19, '#ffbd36');
    star(396, 31, cream, 3);
    for (let i = 0; i < 16; i++) {
      const x = 108 + rnd(25) - 12;
      rect(x, 103 + i * 3, 3 + rnd(6), 1, '#7bbecc');
      rect(340 + rnd(22), 104 + i * 3, 4 + rnd(3), 1, '#b76079');
    }
    // Foreground wharf, mooring posts and the lantern cord.
    for (const end of [48, 68]) {
      const left = end === 48 ? 0 : W - end;
      rect(left, 139, end, 19, ink);
      for (let y = 140; y < H; y += 4) {
        rect(left, y, end, 3, '#663456');
        for (let i = 0; i < 8; i++) rect(left + rnd(end - 6), y, 4, 1, '#a85358');
      }
      for (let j = 0; j < 3; j++) {
        const x = left + 3 + j * (end / 3);
        rect(x, 132, 6, 18, ink);
        rect(x, 132, 6, 2, '#d9946b');
        rect(x, 136, 6, 2, '#9f4c46');
      }
    }
    for (let x = 0; x < W; x++) {
      const h = Math.round(Math.sin((Math.PI * x) / W) * 13);
      dot(x, h, ink);
      dot(x, h + 1, '#673a5f');
      if (x % 17 === 2) {
        rect(x, h, 1, 5, ink);
        rect(x - 1, h + 4, 3, 4, x % 2 ? '#fa7975' : '#ffbf4b');
        dot(x, h + 5, cream);
        glow(x, h + 5, 6, x % 2 ? '#ff7788' : '#ffcb57');
      }
    }
    return c;
  }

  function wheel(b, t) {
    const { line, rect, oval } = b;
    for (let i = 0; i < 4; i++) {
      const angle = t * 0.53 + (i * TAU) / 4 + 0.35,
        x = Math.cos(angle),
        y = Math.sin(angle);
      const ray = (d, e) => [84 + d * x - y * e, 49 + d * y + x * e];
      for (let j = 0; j < 5; j++)
        line(...ray(5, j), ...ray(19, j), ['#341e41', '#ffbd64', '#ffda8e', '#bf6581', '#55365b'][j]);
      for (const d of [6, 11, 16]) line(...ray(d, 1), ...ray(d, 3), '#834c5f');
      line(84, 49, ...ray(21, 0), ink);
    }
    oval(84, 49, 2, 2, '#f0996b');
    rect(84, 49, 1, 1, cream);
  }
  function floatLight(b, x, y, k, size) {
    const { glow, rect } = b,
      p = paints[k];
    glow(x, y, size * 4, p[2]);
    rect(x - size, y - size, 2 * size + 1, 2 * size + 1, p[0]);
    rect(x - size + 1, y - size + 1, 2 * size - 1, 2 * size, p[2]);
    rect(x, y - size + 1, 1, 2 * size, cream);
    rect(x - 1, y + size, 3, 1, p[4]);
  }
  function bloom(b, x, y, k, age) {
    const { glow, rect, star } = b,
      p = paints[k],
      r = 34 * (1 - Math.exp(-3 * age));
    if (age < 0.2) glow(x, y, 16, p[3]);
    for (let j = 0; j < 24; j++) {
      const a = (j * TAU) / 24 + 0.4 * k,
        radius = j % 2 ? r * 0.64 : r;
      const dx = Math.cos(a) * radius,
        dy = Math.sin(a) * radius * 0.87;
      for (let step = 0; step < 3; step++) {
        const tx = x + dx * (1 - step * 0.08),
          ty = y + dy * (1 - step * 0.08) + age * age * 17;
        if (age > 0.77 && step > 0) continue;
        if (j % 4 === 0 && !step && age < 0.75) star(tx, ty, p[3]);
        else rect(tx, ty, 1, 1, p[Math.max(0, 4 - step - Math.floor(age * 3))]);
      }
    }
  }
  const choose = (length, prev = -1) =>
    Array.from({ length }, () => {
      const index = Math.floor(Math.random() * (prev < 0 ? 4 : 3));
      prev = index >= prev && prev >= 0 ? index + 1 : index;
      return prev;
    });

  window.BayFestival = class BayFestival {
    constructor(container, ctx) {
      this.ctx = ctx;
      this.festival = ctx.state.festival;
      this.events = new AbortController();
      this.elapsed = 0;
      this.bursts = [];
      this.fields = harbor();
      const t = ctx.t;
      const root = (this.root = node('section', 'lf-game'));
      root.setAttribute('aria-label', t('星灯节', 'Lantern Fair'));
      const sky = node('div', 'lf-panorama');
      this.scene = canvas(W, H);
      this.b = brush(this.scene);
      sky.append(this.scene);
      this.scene.onclick = (e) => {
        if (!this.won || !ctx.active()) return;
        window.IslandTrips?.award?.('bay-30');
        const r = this.scene.getBoundingClientRect();
        const scale = Math.max(r.width / W, r.height / H);
        const x = e.detail ? W / 2 + (e.clientX - r.x - r.width / 2) / scale : 150 + Math.random() * 180;
        const y = e.detail ? Math.max(22, Math.min(80, H / 2 + (e.clientY - r.y - r.height / 2) / scale)) : 44;
        const k = Math.floor(Math.random() * 4);
        ctx.chime(notes[k]);
        if (ctx.motion()) this.bursts.push({ x, y, k, time: this.elapsed });
        this.paint();
        if (!ctx.motion()) bloom(this.b, x, y, k, 0.5);
      };
      this.scene.onkeydown = (e) => {
        if (this.won && ['Enter', ' '].includes(e.key)) {
          e.preventDefault();
          this.scene.click();
        }
      };
      this.lamps = node('div', 'lf-lamps');
      this.keys = paints.map((_, i) => {
        const el = node('button', 'lf-key');
        el.type = 'button';
        el.dataset.lantern = i;
        el.dataset.cursor = 'hand';
        el.setAttribute('aria-label', i + 1 + ' · ' + t(...names[i]) + t('灯', ' lantern'));
        el.setAttribute('aria-keyshortcuts', String(i + 1));
        el.append(paper(i, false), node('span', 'lf-keycap', String(i + 1)));
        el.onclick = () => this.press(i);
        this.lamps.append(el);
        return el;
      });
      sky.append(this.lamps);
      this.title = node('h3', 'lf-title');
      this.scores = node('div', 'lf-scores');
      const heading = node('div', 'lf-head');
      heading.append(this.title, this.scores);
      this.note = node('p', 'lf-hint');
      this.note.setAttribute('aria-live', 'polite');
      this.status = node('p', 'lf-status');
      this.status.setAttribute('role', 'status');
      this.row = node('div', 'lf-row');
      this.row.setAttribute('role', 'group');
      this.row.setAttribute('aria-label', t('星灯谱', 'Lantern score'));
      this.guide = node('button', 'mini lf-guide', t('引路', 'Guide'));
      this.guide.onclick = () => {
        this.helper = !this.helper;
        this.status.textContent = t('已点亮 ', 'Lit ') + this.pos + ' / ' + this.beats.length;
        this.refresh();
      };
      this.footer = node('div', 'lf-footer');
      this.footer.append(this.status, this.guide);
      root.append(sky, heading, this.note, this.row, this.footer);
      container.append(root);
      window.addEventListener(
        'keydown',
        (e) => {
          if (
            e.defaultPrevented ||
            !ctx.active() ||
            this.won ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            e.repeat ||
            !/^[1-4]$/.test(e.key)
          )
            return;
          e.preventDefault();
          this.press(Number(e.key) - 1);
        },
        { signal: this.events.signal },
      );
      this.start();
      this.paint();
      this.frame = (time) => {
        const dt = this.last ? Math.min(110, time - this.last) / 1000 : 0;
        if (ctx.active() && (ctx.motion() || this.motion)) {
          if (ctx.motion() && this.last && dt < 0.032) return (this.raf = requestAnimationFrame(this.frame));
          this.elapsed += dt;
          this.paint();
        }
        this.last = time;
        this.raf = requestAnimationFrame(this.frame);
      };
      this.raf = requestAnimationFrame(this.frame);
    }
    start() {
      this.won = false;
      this.helper = false;
      this.score = 0;
      this.root.classList.remove('lf-finished');
      this.lamps.hidden = false;
      this.scene.setAttribute('aria-hidden', 'true');
      this.scene.removeAttribute('role');
      this.scene.removeAttribute('aria-label');
      this.scene.removeAttribute('tabindex');
      this.scene.removeAttribute('title');
      this.footer.replaceChildren(this.status, this.guide);
      this.verse(0);
    }
    verse(n) {
      this.round = n;
      this.pos = 0;
      this.missed = false;
      const { t } = this.ctx,
        v = verses[n];
      this.pitches = choose(v.order.length);
      this.title.textContent = t('星灯节', 'Lantern Fair') + '  ' + (n + 1) + '/3  ·  ' + t(...v.title);
      this.note.textContent = t(...v.hint);
      this.status.textContent = t('点天空的灯笼，或按 1 至 4 演奏。', 'Tap the lanterns or press 1–4 to play.');
      this.row.replaceChildren();
      this.beats = this.pitches.map((k, i) => {
        const el = node('div', 'lf-beat');
        el.dataset.note = k;
        el.dataset.order = v.order.indexOf(i) + 1;
        el.append(paper(k, true), node('span', 'lf-beatname', t(...names[k])));
        this.row.append(el);
        return el;
      });
      this.refresh();
    }
    refresh() {
      const t = this.ctx.t,
        v = verses[this.round],
        next = v.order[this.pos];
      const high = this.festival.highScore || 0;
      this.scores.replaceChildren(
        t('得分', 'Score'),
        node('b', '', this.score),
        t('最高', 'Best'),
        node('b', '', Math.max(this.score, high)),
      );
      this.guide.setAttribute('aria-pressed', String(this.helper));
      this.guide.textContent = this.helper ? t('关掉引路', 'Guide off') : t('开启引路', 'Guide me');
      this.beats.forEach((el, i) => {
        const lit = Number(el.dataset.order) <= this.pos;
        el.classList.toggle('lf-lit', lit);
        el.classList.toggle('lf-next', this.helper && i === next);
        el.setAttribute(
          'aria-label',
          t(...names[this.pitches[i]]) + (lit ? t('，已点亮', ', lit') : t('，未点亮', ', unlit')),
        );
        el.setAttribute('role', 'img');
      });
      this.keys.forEach((el, i) => el.classList.toggle('lf-ready', this.helper && i === this.pitches[next]));
      if (this.helper)
        this.status.textContent =
          t('下一盏', 'Next') + ' · ' + t(...names[this.pitches[next]]) + '  [' + (this.pitches[next] + 1) + ']';
    }
    press(i) {
      const { ctx } = this,
        t = ctx.t;
      if (this.won || !ctx.active()) return;
      const target = this.pitches[verses[this.round].order[this.pos]];
      const good = target === i;
      if (ctx.motion() && this.keys[i].animate) {
        this.keys[i].animate(
          good
            ? [{ transform: 'translateY(-7px)' }, { transform: 'none' }]
            : [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }],
          { duration: 220, easing: 'steps(6)' },
        );
      }
      if (!good) {
        ctx.chime('fail');
        this.missed = true;
        this.helper = true;
        this.refresh();
        this.status.textContent =
          t('走调啦，试试', 'Try') + ' ' + t(...names[target]) + '  [' + (target + 1) + ']';
        return;
      }
      this.score += this.missed ? 5 : 10;
      this.missed = false;
      this.pos++;
      ctx.chime(notes[i]);
      this.bursts.push({ x: 134 + 70 * i, y: 34 + Math.random() * 26, k: i, time: this.elapsed });
      this.status.textContent = t('已点亮 ', 'Lit ') + this.pos + ' / ' + this.beats.length;
      if (this.pos === this.pitches.length) {
        if (this.round === 2) this.finish();
        else this.verse(this.round + 1);
      } else this.refresh();
      this.paint();
    }
    finish() {
      if (this.won) return;
      this.won = true;
      const { ctx, festival } = this,
        t = ctx.t;
      const coins = 5 + Math.floor((this.score - 60) / 12);
      festival.won = true;
      festival.highScore = Math.max(this.score, festival.highScore || 0);
      const paid = ctx.trade({}, { coin: coins });
      ctx.save();
      ctx.chime('win');
      this.root.classList.add('lf-finished');
      this.lamps.hidden = true;
      this.scene.title = t('点击夜空，点亮烟花', 'Tap the sky for fireworks');
      this.scene.setAttribute('aria-label', this.scene.title);
      this.scene.setAttribute('role', 'button');
      this.scene.setAttribute('tabindex', '0');
      this.scene.removeAttribute('aria-hidden');
      this.title.textContent = t('星灯节 · 万灯归海', 'Lantern Fair · A sea of light');
      this.scores.replaceChildren(
        t('得分', 'Score'),
        node('b', '', this.score),
        t('最高', 'Best'),
        node('b', '', festival.highScore),
      );
      this.row.replaceChildren();
      this.note.textContent = t(
        '风暴后的第一场灯会，月栖湾把整条银河放回了天上。隔海的风铃港，也亮起了十三盏小灯。',
        'At the first fair since the storm, Moonwake Bay sets the Milky Way afloat. Across the water, thirteen lights answer from Bellport.',
      );
      const replay = node('button', 'mini gold lf-replay', t('再奏一曲', 'Play again'));
      replay.onclick = () => {
        this.bursts = [];
        this.start();
        this.paint();
        this.keys[0].focus({ preventScroll: true });
      };
      this.status.replaceChildren();
      if (paid) this.status.append(ctx.icon('coin', 22), t('贝币 +', 'Shells +') + coins);
      this.footer.replaceChildren(this.status, replay);
      replay.focus({ preventScroll: true });
    }
    paint() {
      const b = this.b,
        g = b.g;
      const t = (this.motion = this.ctx.motion()) ? this.elapsed : 0;
      g.drawImage(this.fields, 0, 0);
      wheel(b, t);
      for (let j = 0; j < 34; j++) {
        const x = 97 + ((j * 47) % 262),
          y = 99 + ((j * 29) % 55);
        const u = Math.sin(t * 2 + j * 11);
        b.rect(x + u * 4, y, 2 + (j % 5), 1, u > 0.4 ? '#5c9dbc' : '#126f98');
      }
      for (const [x, y] of [
        [28, 126],
        [372, 118],
        [425, 124],
        [100, 114],
      ]) {
        const a = x + Math.sin(t * 0.4 + x) * 8,
          h = y + Math.sin(t * 2 + y);
        b.rect(a - 10, h, 20, 1, '#b3746e');
        b.rect(a - 9, h + 1, 18, 2, ink);
        b.rect(a - 7, h + 3, 14, 2, ink);
        b.rect(a - 6, h - 3, 12, 3, '#874360');
        b.rect(a - 7, h - 4, 14, 1, ink);
        b.rect(a - 3, h - 2, 6, 2, '#ffb05a');
        floatLight(b, a - 8, h - 4, 2, 1);
      }
      for (let i = 0; i < (this.won ? 72 : 15); i++) {
        const x = ((i * 113 + 38) % W) + 4 * Math.sin(t * 0.61 + i);
        const y = 94 - ((i * 31 + t * (2 + (i % 5))) % 105);
        floatLight(b, x, y, i % 4, i % 9 === 1 ? 3 : 1 + (i % 2));
      }
      const bursts = this.won ? 4 : 0;
      for (let i = 0; i < bursts; i++) {
        const age = this.motion ? (t * 0.74 + i * 0.31 + 0.45) % 1.22 : [0.49, 0.32, 0.55, 0.4][i];
        if (age < 1) bloom(b, 116 + i * 83, 29 + (i % 2) * 24, i, age);
      }
      this.bursts = this.bursts.filter((e) => this.motion && t - e.time < 0.87);
      for (const e of this.bursts) bloom(b, e.x, e.y, e.k, t - e.time);
      if (window.Sprites) window.Sprites.draw(g, 'hero', 37, 137, { dir: 'up', t });
    }
    destroy() {
      cancelAnimationFrame(this.raf);
      this.events.abort();
      this.root.remove();
    }
  };
})();
