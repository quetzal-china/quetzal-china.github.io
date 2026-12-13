// A short, self-contained sailing time trial. All coordinates are in chart pixels.
(() => {
  'use strict';
  const W = 480,
    H = 270,
    bestKey = 'quetzal.voyage.best.v1';
  const { sin, cos, hypot, round, floor, max, min, abs } = Math;
  const clamp = (n, lo, hi) => max(lo, min(n, hi));
  const islands = [
    [21, 35, 56, 40],
    [71, 23, 34, 23],
    [9, 73, 25, 17],
    [431, 61, 39, 21],
    [470, 79, 36, 23],
    [35, 244, 61, 42],
    [92, 261, 45, 25],
    [4, 209, 24, 24],
    [440, 248, 64, 39],
    [478, 212, 32, 32],
    [154, 121, 27, 15],
    [311, 175, 27, 15],
  ];
  const reefs = [
    [281, 34, 12, 7],
    [50, 162, 12, 7],
    [371, 117, 10, 6],
    [173, 239, 11, 6],
  ];
  const obstacles = islands.concat(reefs);
  const stars = [
    [75, 113],
    [188, 49],
    [342, 72],
    [408, 164],
    [225, 217],
  ];
  const keys = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
  };

  function box(g, color, x, y, w = 1, h = 1) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), w, h);
  }

  function oval(g, color, x, y, w, h) {
    for (let i = -h; i <= h; i++) {
      const r = round(w * Math.sqrt(1 - (i / (h + 0.4)) ** 2));
      box(g, color, x - r, y + i, 2 * r + 1);
    }
  }

  const ink = {
    n: '#13395d',
    b: '#285588',
    a: '#63c7ed',
    i: '#b1eeff',
    w: '#fffef5',
    d: '#ab3247',
    r: '#ff5445',
    p: '#ff9681',
    t: '#713e3a',
    c: '#d47444',
    k: '#894328',
    o: '#ff8924',
    y: '#ffcd2e',
    l: '#fff976',
    q: '#185953',
    h: '#087355',
    s: '#0b9e53',
    m: '#54cc4c',
    g: '#abe84c',
  };
  function sprite(g, art, x, y) {
    art.forEach((line, i) => {
      for (let j = 0; j < line.length; j++) {
        const color = ink[line[j]];
        if (color) box(g, color, x + j, y + i);
      }
    });
  }

  const sail = [
    '............n',
    '......rrrrrdn',
    '....drrrpppdn',
    '......dd...dn',
    '...........bn',
    '..........bwn',
    '..........bwn.b',
    '.........bwwn.wb',
    '........bwwwn.wwb',
    '.......bwwwwn.iwwb',
    '......biwwwwn.iwwb',
    '.....biwwwwwn.iwwwb',
    '....biwwwwwwn.aiwwwb',
    '...biiwwwwwwn.aiwwwb',
    '..baiiwwwwwwn.aiwwwwb',
    '.baaiiwwwwwwn.aiwwwwwb',
    '..bbbbbbbbbbn.aaaaaaaab',
    '....n....nn.n...n..n',
    '.nnnnnnnnnnnnnnnnnnnnnnnn',
    '.nwwwwiwwwwwwwwwwwwwwwwn',
    '..brrrrrrrrrrrrrrrrrrrn',
    '...bddddddddddddddddnb',
    '....nbbbaaaaaabbbbbb',
    '.....nnnnnnnnnnnnn',
  ];
  const star = [
    '......kkk......',
    '......kyk......',
    '.....kylok.....',
    '.....kllyk.....',
    '.kkkklllyykkkk.',
    'kyllwwwllllyyyk',
    '.oyllwlllllyyo.',
    '..oyllllllyyo..',
    '...oyllllyyo...',
    '...kyllyyyok...',
    '...olyyoyyyo...',
    '..klyyo.oyyyk..',
    '..oyoo...ooyo..',
    '..oo.......oo..',
  ];
  const leaves = [
    '......hsssh..........',
    '.....sgggmmsh....hmsh',
    '....sgm..hgmmh.hsggmsh',
    '....m.....hgmshmgm...s',
    '...........hmssms....h',
    '...hsmgggmmhhshhssmh',
    '..smgmmmmmssshsmgggmsh',
    '.smms.hshhsmshhssmmmgms',
    '.ssh....hmgmh.hshh.s.gms',
    'mh.....hmgms..hsmmh.h.ms',
    'h.....hm.msh...hsmms...h',
    '.....hs.hmh.....hs.ms',
    '.....hh.hh.......hh.hs',
    '.....h...............h',
  ];
  function palm(g, x, y, lean, height) {
    oval(g, '#756a4850', x + 4, y + 1, 9, 2);
    for (let h = 0; h < height; h++) {
      const xx = x + lean * (1 - cos((h / height) * 1.57));
      box(g, '#6f4336', xx - 2, y - h, 5);
      box(g, h % 4 ? '#c9763e' : '#945031', xx - 1, y - h, 3);
      if (h % 4) box(g, '#ffcb75', xx - 1, y - h);
    }
    const tx = x + lean;
    sprite(g, leaves, tx - 12, y - height - 5);
    oval(g, '#7e4429', tx - 2, y - height + 3, 2, 2);
    oval(g, '#934226', tx + 2, y - height + 4, 2, 2);
    box(g, '#efa441', tx - 3, y - height + 2, 2);
    box(g, '#efa441', tx + 1, y - height + 3, 2);
  }

  function stone(g, x, y, r) {
    oval(g, '#33566a', x, y, r, round(r * 0.54));
    oval(g, '#618699', x, y - 2, r - 1, round(r * 0.51));
    oval(g, '#96adab', x - 1, y - 3, r - 2, round(r * 0.42));
    box(g, '#e1e5c9', x - floor(r / 2), y - 3 - floor(r * 0.38), r - 1, 2);
  }

  function beacon(g, x, y) {
    oval(g, '#94806077', x + 4, y, 14, 4);
    for (let i = 0; i < 29; i++) {
      const r = 9 - floor(i / 7),
        red = floor(i / 7) % 2 === 1;
      box(g, '#334061', x - r, y - i, r * 2 + 1);
      box(g, red ? '#b33046' : '#90bcce', x - r + 1, y - i, 2 * r - 1);
      box(g, red ? '#f34939' : '#fffcec', x - r + 1, y - i, 2 * r - 5);
    }
    box(g, '#233552', x - 3, y - 7, 5, 8);
    box(g, '#ffd445', x + 1, y - 4);
    box(g, '#233552', x - 2, y - 19, 3, 5);
    box(g, '#233552', x - 9, y - 30, 19, 3);
    box(g, '#495975', x - 9, y - 33, 19);
    box(g, '#283755', x - 5, y - 38, 11, 8);
    box(g, '#ffb934', x - 4, y - 37, 9, 6);
    box(g, '#fff89e', x - 3, y - 37, 5, 5);
    box(g, '#fffef7', x - 3, y - 37, 2, 4);
    for (const n of [-8, -5, 0, 5, 8]) box(g, '#283755', x + n, y - 33, 1, 4);
    for (let r = 7; r; r--) {
      box(g, '#903451', x - r, y - 45 + r, 2 * r + 1);
      if (r > 1) box(g, '#ff4c3c', x - r + 1, y - 45 + r, r + 1);
    }
    box(g, '#233552', x, y - 49, 1, 5);
    box(g, '#ffde56', x - 1, y - 49, 3, 2);
  }

  // The same ellipses define both the shoreline and the navigable channels.
  function chart() {
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    const g = layer.getContext('2d');
    let seed = 1337;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const waves = [];
    const fields = islands.map(([x, y, w, h]) => [x, y, 1 / (w * w), 1 / (h * h), h]);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let d = 70;
        for (const [cx, cy, xx, yy, h] of fields) {
          const dx = cx - x,
            dy = cy - y;
          d = min(d, (Math.sqrt(dx * dx * xx + dy * dy * yy) - 1) * h);
        }
        const swell = sin(x * 0.052 + y * 0.074) + cos(x * 0.029 - y * 0.126) + sin(y * 0.23 + sin(x * 0.07) * 2);
        const rough = sin(x * 0.3 + y * 0.2) + sin(x * 0.12 - y * 0.51) + random() * 0.65;
        const edge = d + rough * 0.64 + swell * min(4, abs(d) * 0.12);
        const depth = edge + 2 * sin(x * 0.09 + y * 0.2);
        let color =
          depth > 47
            ? '#097cce'
            : depth > 34
              ? '#088edb'
              : depth > 23
                ? '#08a5e6'
                : depth > 15
                  ? '#0cb9eb'
                  : depth > 8
                    ? '#1dcfe6'
                    : depth > 4
                      ? '#46e2db'
                      : '#89f5df';
        if (edge < 1.9) color = '#effff1';
        if (edge < 0.2) color = '#efb663';
        if (edge < -1.3) color = '#ffd885';
        if (edge < -3) color = '#fff0aa';
        if (edge < -6) color = '#ffe699';
        if (edge < -10) color = '#b1dd4f';
        if (edge < -12) color = '#77cc46';
        if (edge < -14) color = '#43b952';
        if (edge < -18) color = '#38a955';
        if (edge < -6 && random() < 0.045) color = edge < -11 ? '#a1e550' : '#f5bc70';
        box(g, color, x, y);
        if (edge > 4 && random() < 0.006) {
          waves.push([x, y, random() * 6.28, 2 + floor(random() * 6), random() < 0.06]);
        }
      }
    }
    for (const [x, y, w] of reefs) {
      oval(g, '#2dd4df', x, y + 1, w + 5, 9);
      oval(g, '#a6f6ef', x, y, w + 3, 7);
      oval(g, '#3eacbf', x, y + 2, w, 4);
      stone(g, x - 3, y - 1, w - 4);
      stone(g, x + 5, y + 2, 5);
      box(g, '#edffff', x - 4, y + 5, 5);
      box(g, '#edffff', x + 4, y + 5, 5);
    }
    for (const [x, y, w, h] of islands) {
      for (let i = 0; i < round(w * 0.46); i++) {
        const bx = x + (random() - 0.5) * w * 1.12,
          by = y + (random() - 0.5) * h * 0.74;
        const r = 3 + floor(random() * 5);
        oval(g, '#157949', bx, by, r, 4);
        oval(g, '#3dae45', bx - 1, by - 2, r - 1, 3);
        oval(g, '#88d83d', bx - 2, by - 4, r - 2, 2);
        if (i % 4 === 0) {
          box(g, '#ff6049', bx, by - 3, 2, 2);
          box(g, '#fff882', bx + 3, by - 1, 2, 2);
        }
      }
    }
    for (const [x, y, r] of [
      [71, 42, 5],
      [12, 80, 4],
      [139, 127, 4],
      [329, 179, 4],
      [407, 70, 5],
      [451, 76, 7],
      [460, 78, 4],
      [88, 234, 6],
      [109, 260, 4],
      [402, 254, 5],
      [443, 226, 6],
    ])
      stone(g, x, y, r);
    for (const tree of [
      [22, 49, -7, 24],
      [44, 42, 5, 19],
      [30, 63, 7, 30],
      [82, 26, 6, 16],
      [156, 122, -5, 20],
      [169, 125, 4, 14],
      [308, 178, 7, 20],
      [296, 177, -3, 14],
      [470, 85, 4, 21],
      [55, 228, 6, 19],
      [24, 241, -6, 24],
      [68, 251, -7, 28],
      [96, 263, 7, 16],
      [458, 212, 7, 18],
      [435, 247, -7, 25],
      [414, 243, -6, 18],
      [466, 252, 5, 30],
    ])
      palm(g, ...tree);
    beacon(g, 429, 62);
    return { layer, waves };
  }

  function clearance(x, y) {
    if (x < 13 || y < 23 || x > W - 13 || y > H - 8) return false;
    return !obstacles.some(([a, b, w, h]) => ((x - a) / (w + 9)) ** 2 + ((y - b) / (h + 6)) ** 2 < 1);
  }

  // Tap navigation uses a small breadth-first search. Trim unnecessary turns
  // whenever a straight course is clear. Keyboard steering is always manual.
  function clearLine(x, y, a, b) {
    if (!clearance(a, b)) return false;
    // A coarse sampling of the segment misses glancing collisions. Transform
    // each ellipse into a unit circle and test the segment's closest point.
    return !obstacles.some(([cx, cy, w, h]) => {
      const px = (x - cx) / (w + 9),
        py = (y - cy) / (h + 6);
      const dx = (a - x) / (w + 9),
        dy = (b - y) / (h + 6);
      const t = clamp(-(px * dx + py * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return (px + t * dx) ** 2 + (py + t * dy) ** 2 < 1;
    });
  }
  function route(x, y, a, b) {
    if (clearLine(x, y, a, b)) return [[a, b]];
    const queue = [[x, y, null]];
    const visited = new Set([round(x) + W * round(y)]);
    let near = queue[0],
      dist = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const [px, py] = queue[i];
      const d = (a - px) ** 2 + (b - py) ** 2;
      if (d < dist) {
        near = queue[i];
        dist = d;
      }
      if (d < 49 && clearLine(px, py, a, b)) {
        near = [a, b, queue[i]];
        break;
      }
      for (const [dx, dy] of [
        [6, 0],
        [-6, 0],
        [0, 6],
        [0, -6],
      ]) {
        const nx = px + dx,
          ny = py + dy,
          id = round(nx) + W * round(ny);
        if (visited.has(id) || !clearLine(px, py, nx, ny)) continue;
        queue.push([nx, ny, queue[i]]);
        visited.add(id);
      }
    }
    const points = [];
    while (near[2]) {
      points.push([near[0], near[1]]);
      let last = near[2];
      while (last[2] && clearLine(near[0], near[1], last[2][0], last[2][1])) last = last[2];
      near = last;
    }
    return points.reverse();
  }

  function sparkle(g, x, y, size, color) {
    box(g, color, x - size, y, 2 * size + 1);
    box(g, color, x, y - size, 1, 2 * size + 1);
  }

  let bay;
  window.Voyage = class Voyage {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      canvas.width = W;
      canvas.height = H;
      canvas.style.touchAction = 'none';
      canvas.style.imageRendering = 'pixelated';
      this.g = canvas.getContext('2d');
      this.g.imageSmoothingEnabled = false;
      this.callbacks = callbacks;
      this.map = bay ??= chart();
      this.best = 0;
      try {
        const saved = Number(localStorage.getItem(bestKey));
        if (Number.isFinite(saved) && saved > 0) this.best = saved;
      } catch {}
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.held = new Set();
      this.events = new AbortController();
      const listen = (node, type, handler) => node.addEventListener(type, handler, { signal: this.events.signal });
      listen(window, 'keydown', (e) => {
        if (!this.active || this.paused || !keys[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        e.preventDefault();
        this.held.add(e.code);
        this.path = [];
      });
      listen(window, 'keyup', (e) => this.held.delete(e.code));
      listen(window, 'blur', () => this.release());
      listen(document, 'visibilitychange', () => {
        this.last = 0;
        this.release();
      });
      listen(canvas, 'pointerdown', (e) => {
        if (!this.active || this.paused || e.button !== 0 || !e.isPrimary) return;
        e.preventDefault();
        this.pointer = e.pointerId;
        canvas.setPointerCapture(e.pointerId);
        this.aim(e);
      });
      listen(canvas, 'pointermove', (e) => {
        if (this.pointer === e.pointerId && this.active && !this.paused) this.aim(e);
      });
      listen(canvas, 'lostpointercapture', () => {
        this.pointer = null;
      });
      listen(canvas, 'pointercancel', () => this.release());
      this.tick = (now) => {
        if (!this.active || this.paused) return;
        this.frame = requestAnimationFrame(this.tick);
        const dt = this.last ? max(0, (now - this.last) / 1000) : 0;
        this.last = now;
        if (this.motion.matches && !this.started && !this.held.size && !this.path.length && !this.dx && !this.dy)
          return;
        this.move(dt);
        this.draw();
      };
    }

    start() {
      if (this.events.signal.aborted) return;
      cancelAnimationFrame(this.frame);
      this.release();
      this.active = true;
      this.paused = false;
      this.started = false;
      this.x = 240;
      this.y = 137;
      this.direction = 1;
      this.seconds = this.last = this.time = 0;
      this.particles = [];
      this.got = new Set();
      this.draw();
      this.frame = requestAnimationFrame(this.tick);
      this.callbacks.onReady?.();
    }

    release() {
      this.held.clear();
      this.vx = this.vy = this.dx = this.dy = 0;
      this.pointer = null;
      this.path = [];
    }

    pause(value) {
      if (!this.active || this.paused === !!value) return;
      this.paused = !!value;
      cancelAnimationFrame(this.frame);
      this.last = 0;
      this.release();
      if (!this.paused) this.frame = requestAnimationFrame(this.tick);
    }

    destroy() {
      this.active = false;
      this.release();
      this.events.abort();
      cancelAnimationFrame(this.frame);
    }

    setLang() {} // All labels live in the surrounding interface.

    steer(x, y) {
      if (!this.active || this.paused) return;
      this.dx = x;
      this.dy = y;
      if (x || y) this.path = [];
    }

    aim(e) {
      const rect = this.canvas.getBoundingClientRect();
      let x = clamp(((e.clientX - rect.left) * W) / rect.width, 13, W - 13);
      let y = clamp(((e.clientY - rect.top) * H) / rect.height, 23, H - 8);
      for (const [i, [sx, sy]] of stars.entries()) {
        if (!this.got.has(i) && hypot(x - sx, y - sy) < 18) {
          x = sx;
          y = sy;
        }
      }
      const target = this.path.at(-1);
      if (target && hypot(target[0] - x, target[1] - y) < 3) return;
      this.path = route(this.x, this.y, x, y);
      // Redirect momentum along the new route so a sharp tap turn does not
      // carry the hull inside the clearance margin of a nearby reef.
      if (this.path.length) {
        const dx = this.path[0][0] - this.x,
          dy = this.path[0][1] - this.y;
        const speed = max(0, (this.vx * dx + this.vy * dy) / (dx * dx + dy * dy || 1));
        this.vx = dx * speed;
        this.vy = dy * speed;
      }
    }

    move(dt) {
      const step = min(0.06, dt);
      this.time += step;
      let dx = this.dx,
        dy = this.dy;
      for (const code of this.held) {
        dx += keys[code][0];
        dy += keys[code][1];
      }
      let speed = 92;
      if (this.path.length) {
        dx = this.path[0][0] - this.x;
        dy = this.path[0][1] - this.y;
        const dist = hypot(dx, dy);
        if (dist < 2) {
          [this.x, this.y] = this.path.shift();
          dx = dy = 0;
          this.vx = this.vy = 0;
        } else speed = min(speed, dist * 10);
      }
      const len = hypot(dx, dy) || 1;
      const ease = 1 - Math.exp(-step * (this.path.length ? 25 : 15));
      this.vx += ((speed * dx) / len - this.vx) * ease;
      this.vy += ((speed * dy) / len - this.vy) * ease;
      const nx = this.x + this.vx * step,
        ny = this.y + this.vy * step;
      const oldX = this.x,
        oldY = this.y;
      if (clearance(nx, ny)) {
        this.x = nx;
        this.y = ny;
      } else if (clearance(nx, this.y)) this.x = nx;
      else if (clearance(this.x, ny)) this.y = ny;
      const distance = hypot(this.x - oldX, this.y - oldY);
      if (distance > 0.001) this.started = true;
      if (this.started) this.seconds += dt;
      if (abs(this.vx) > 8) this.direction = Math.sign(this.vx);
      if (!this.motion.matches && distance > Math.random() * 1.8) {
        const a = Math.atan2(this.vy, this.vx);
        for (const side of [-1, 1])
          this.particles.push({
            x: this.x - 7 * cos(a) - side * 4 * sin(a),
            y: this.y - 6 * sin(a) + side * 3 * cos(a),
            dx: -side * 14 * sin(a),
            dy: side * 13 * cos(a),
            life: 0.5,
            foam: true,
          });
      }
      for (const p of this.particles) {
        p.x += p.dx * step;
        p.y += p.dy * step;
        p.life -= step;
      }
      this.particles = this.particles.filter((p) => p.life > 0);
      for (const [i, [x, y]] of stars.entries()) {
        if (this.got.has(i) || hypot(this.x - x, this.y - y) > 15) continue;
        this.got.add(i);
        if (!this.motion.matches) {
          for (let j = 0; j < 12; j++) {
            const angle = (j * Math.PI) / 6,
              v = 30 + Math.random() * 30;
            this.particles.push({ x, y, dx: cos(angle) * v, dy: sin(angle) * v - 12, life: 0.45 });
          }
        }
        this.callbacks.onCollect?.(this.got.size, stars.length);
        if (this.got.size === stars.length) {
          this.active = false;
          this.seconds = round(this.seconds * 100) / 100;
          this.best = this.best ? min(this.best, this.seconds) : this.seconds;
          try {
            localStorage.setItem(bestKey, String(this.best));
          } catch {}
          this.callbacks.onWin?.(this.seconds, this.best);
        }
      }
    }

    draw() {
      const g = this.g,
        t = this.motion.matches ? 0 : this.time;
      g.drawImage(this.map.layer, 0, 0);
      for (const [x, y, ph, w, shine] of this.map.waves) {
        const s = sin(t * 2 + ph),
          xx = x + 2 * s;
        box(g, s > 0 ? '#acffff59' : '#1356a029', xx, y, w);
        if (w > 5) box(g, '#dbfff94d', xx + w, y - 1, 3);
        if (shine && s > 0.65) sparkle(g, xx, y, s > 0.9 ? 2 : 1, '#eaffff');
      }
      for (const [i, [x, y]] of stars.entries()) {
        if (this.got.has(i)) continue;
        const sy = y + round(2 * sin(3 * t + i));
        oval(g, '#07549675', x, y + 10, 7, 2);
        oval(g, '#fff86922', x, sy, 13, 13);
        oval(g, '#ffff8270', x, sy, 9, 9);
        sprite(g, star, x - 7, sy - 7);
        sparkle(g, x - 9, sy - 6, sin(5 * t + i) > 0 ? 2 : 1, '#fffbea');
        sparkle(g, x + 8, sy + 5, sin(5 * t + i) < 0 ? 2 : 1, '#fffb91');
      }
      for (const p of this.particles) {
        if (p.foam) box(g, p.life > 0.23 ? '#e5ffff' : '#9df3f59c', p.x, p.y, 2);
        else sparkle(g, p.x, p.y, p.life > 0.25 ? 2 : 1, p.life > 0.2 ? '#fffca7' : '#ffcf26');
      }
      if (this.path.length) {
        let x = this.x,
          y = this.y;
        for (const [tx, ty] of this.path) {
          const d = hypot(tx - x, ty - y);
          for (let i = 7; i < d; i += 7) box(g, '#eafffbbd', x + ((tx - x) * i) / d, y + ((ty - y) * i) / d, 2, 2);
          x = tx;
          y = ty;
        }
        for (let i = 0; i < 12; i++) box(g, '#fffedd', x + 9 * cos(i * 0.524), y + 8 * sin(i * 0.524), 2, 2);
      }
      g.save();
      g.translate(round(this.x), round(this.y));
      g.scale(this.direction, 1);
      oval(g, '#0458999e', 0, 2, 12, 3);
      box(g, '#a6ffff', -11, 2, 5);
      box(g, '#eaffff', 4, 2, 8);
      box(g, '#c2ffff', 10, 1, 4);
      sprite(g, sail, -12, -22 + round(sin(3 * t)));
      g.restore();
    }
  };
})();
