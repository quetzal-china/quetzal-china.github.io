// The two high-country expeditions use a common pixel grid and compass panel.
(() => {
  'use strict';
  const ink = '#162746',
    white = '#fffbe8',
    gold = '#ffdb60',
    lime = '#93ffce';
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const mix = (a, b, f) => a + (b - a) * f;
  const ease = (f) => f * f * (3 - 2 * f);
  function seeded(seed) {
    return (n) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((n * seed) / 4294967296);
    };
  }
  function node(type, cls, value) {
    const el = document.createElement(type);
    el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  }
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function blend(c, d, m) {
    const a = parseInt(c.slice(1), 16),
      b = parseInt(d.slice(1), 16);
    const n = [16, 8, 0].reduce((v, s) => v + (Math.round(mix((a >> s) & 255, (b >> s) & 255, m)) << s), 0);
    return '#' + n.toString(16).padStart(6, '0');
  }
  function draw(c) {
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const rect = (x, y, w, h, p) => {
      g.fillStyle = p;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const dot = (x, y, p) => rect(x, y, 1, 1, p);
    const line = (x, y, a, b, p, z = 1) => {
      const n = Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b), 1));
      for (let i = 0; i <= n; i++) rect(mix(x, a, i / n), mix(y, b, i / n), z, z, p);
    };
    const oval = (x, y, w, h, p) => {
      h = Math.max(0, Math.round(h));
      for (let j = -h; j <= h; j++) {
        const s = Math.round(w * Math.sqrt(1 - (j / (h + 0.38)) ** 2));
        rect(x - s, y + j, 2 * s + 1, 1, p);
      }
    };
    const ring = (x, y, w, h, p, size = 1) => {
      const n = Math.ceil(7 * Math.max(w, h));
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n;
        rect(x + Math.sin(a) * w, y + Math.cos(a) * h, size, size, p);
      }
    };
    const sprite = (x, y, src, palette, scale = 1) => {
      const rows = src.trim().split(/\s+/);
      for (let j = 0; j < rows.length; j++) {
        for (let i = 0; i < rows[j].length; i++) {
          const key = rows[j][i];
          if (key !== '.') rect(x + i * scale, y + j * scale, scale, scale, palette[key]);
        }
      }
    };
    const star = (x, y, r = 2, p = white) => {
      rect(x - r, y, r * 2 + 1, 1, p);
      rect(x, y - r, 1, r * 2 + 1, p);
      if (r > 2) rect(x - 1, y - 1, 3, 3, p);
      dot(x, y, white);
    };
    const shine = (x, y, r, p, alpha = 0.45) => {
      const old = g.globalAlpha;
      for (let i = 4; i > 0; i--) {
        g.globalAlpha = old * alpha * (0.64 - i * 0.09);
        oval(x, y, Math.round((r * i) / 4), Math.round((r * i) / 4), p);
      }
      g.globalAlpha = old;
    };
    const gradient = (top, bottom, stops) => {
      for (let j = 0; j < stops.length - 1; j++) {
        const [a, A] = stops[j],
          [b, B] = stops[j + 1];
        const start = Math.round(mix(top, bottom, a)),
          end = Math.round(mix(top, bottom, b));
        for (let y = start; y < end; y++)
          rect(0, y, c.width, 1, blend(A, B, Math.floor(((y - start) / (end - start)) * 40) / 40));
      }
    };
    return { c, g, rect, dot, line, oval, ring, sprite, star, shine, gradient };
  }

  class Deck {
    constructor(api, label) {
      this.api = api;
      this.root = node('section', 'q-height');
      this.live = true;
      this.time = 0;
      this.paused = false;
      this.visible = true;
      this.inView = true;
      this.ctrl = new AbortController();
      this.mq = matchMedia('(prefers-reduced-motion: reduce)');
      this.hud = node('div', 'qh-hud');
      this.values = node('div', 'qh-readout');
      this.menu = node('div', 'qh-controls');
      this.hud.append(this.values, this.menu);
      this.field = node('div', 'qh-scene');
      this.canvas = canvas(512, 260);
      this.canvas.tabIndex = 0;
      this.canvas.dataset.cursor = 'travel';
      this.canvas.setAttribute('aria-label', label);
      this.canvas.setAttribute('role', 'group');
      this.feedback = node('div', 'qh-feedback');
      this.feedback.role = 'status';
      this.field.append(this.canvas, this.feedback);
      this.footer = node('div', 'qh-foot');
      this.text = node('div', 'qh-copy');
      this.message = node('p', 'qh-message');
      this.message.setAttribute('aria-live', 'polite');
      this.hint = node('p', 'qh-hint');
      this.text.append(this.message, this.hint);
      this.actions = node('div', 'qh-actions qh-controls');
      this.footer.append(this.text, this.actions);
      this.root.append(this.hud, this.field, this.footer);
      api.d.body.replaceChildren(this.root);
    }
    on(el, event, action, options = {}) {
      el.addEventListener(event, action, { ...options, signal: this.ctrl.signal });
    }
    stat(label) {
      const line = node('span', '', label),
        n = node('b', '');
      line.append(n);
      this.values.append(line);
      return (value) => {
        if (n.textContent !== String(value)) n.textContent = value;
      };
    }
    key(holder, text, fn, cls = '') {
      const el = node('button', 'qh-key ' + cls, text);
      el.type = 'button';
      el.dataset.cursor = 'hand';
      this.on(el, 'click', () => {
        if (this.active()) fn(el);
      });
      holder.append(el);
      return el;
    }
    spot(name, label, fn) {
      const el = this.key(this.field, label, fn);
      el.className = 'qh-spot';
      el.dataset.stop = name;
      el.dataset.cursor = 'travel';
      return el;
    }
    locate(el, x, y) {
      el.style.left = (100 * x) / this.w + '%';
      el.style.top = (100 * y) / this.h + '%';
    }
    say(title, hint = '') {
      if (title !== this.message.textContent) this.message.textContent = title;
      this.hint.textContent = hint;
    }
    flash(text, duration = 2000) {
      clearTimeout(this.notice);
      this.feedback.textContent = text;
      if (text)
        this.notice = setTimeout(() => {
          this.feedback.textContent = '';
        }, duration);
    }
    point(e) {
      const b = this.canvas.getBoundingClientRect();
      return [
        clamp((e.clientX - b.left) / b.width, 0, 1) * this.w,
        clamp((e.clientY - b.top) / b.height, 0, 1) * this.h,
      ];
    }
    active() {
      return this.live && !this.paused && !document.hidden && this.api.d.el.open !== false;
    }
    start(callbacks) {
      this.fn = callbacks;
      const { d } = this.api;
      d.pause = (p) => {
        this.paused = p;
        this.sync();
      };
      d.resume = () => {
        this.paused = false;
        this.sync();
      };
      d.destroy = () => {
        if (!this.live) return;
        this.live = false;
        this.fn.exit?.();
        this.ctrl.abort();
        this.observer.disconnect();
        this.intersection.disconnect();
        clearTimeout(this.notice);
        cancelAnimationFrame(this.frame);
        this.root.remove();
      };
      this.on(document, 'visibilitychange', () => this.sync());
      this.on(window, 'blur', () => this.fn.cancel?.());
      this.on(this.mq, 'change', () => this.sync());
      this.on(d.el, 'keydown', (event) => {
        if (
          !this.active() ||
          event.isComposing ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.defaultPrevented
        )
          return;
        if ((event.code === 'Space' || event.code === 'Enter') && event.target.closest('button')) return;
        if (this.fn.key?.(event)) {
          event.preventDefault();
          event.stopPropagation();
        }
      });
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(this.field);
      this.intersection = new IntersectionObserver(([entry]) => {
        if (this.inView === entry.isIntersecting) return;
        this.inView = entry.isIntersecting;
        this.sync();
      });
      this.intersection.observe(this.field);
      this.sync();
      this.canvas.focus({ preventScroll: true });
    }
    resize() {
      const width = this.field.clientWidth;
      if (!this.live || !width) return false;
      const narrow = width < 540;
      const [w, h] = narrow ? [320, 332] : [512, 260];
      if (w === this.w) return false;
      this.w = this.canvas.width = w;
      this.h = this.canvas.height = h;
      this.mobile = narrow;
      this.art = draw(this.canvas);
      this.fn.build();
      this.request();
      return true;
    }
    sync() {
      cancelAnimationFrame(this.frame);
      this.frame = null;
      this.prev = null;
      this.anim = this.api.motion() && !this.mq.matches;
      if (!this.active() || !this.inView) {
        this.fn.cancel?.();
        return;
      }
      this.resize();
      this.fn.resume?.();
      this.request();
    }
    request() {
      if (this.frame != null || !this.w || !this.active() || !this.inView) return;
      this.frame = requestAnimationFrame((now) => {
        this.frame = null;
        if (!this.active() || !this.inView) return;
        const dt = Math.min(0.06, Math.max(0, (now - (this.prev ?? now)) / 1000));
        this.prev = now;
        if (this.anim) this.time += dt;
        const dynamic = this.fn.tick(dt);
        this.fn.paint(this.art, this.time);
        if (this.anim || dynamic) this.request();
        else this.prev = null;
      });
    }
  }
  window.TripSkies = { Deck, canvas, draw, seeded, mix, ease, clamp, blend, ink, white, gold, lime };

  const leaf = ['#143b41', '#095747', '#09834b', '#3fab37', '#7ed339', '#c0e540', '#f2fc8c'];
  const cliff = ['#243051', '#47395c', '#715066', '#a56b5c', '#d58e5c', '#ffc477', '#ffe390'];

  function cloudBank(w, h, seed, shades, scale = 1) {
    const c = canvas(w, h),
      a = draw(c),
      rnd = seeded(seed);
    // A seamless strip of overlapping lobes with shadowed bases.
    for (let row = 0; row < 4; row++) {
      const clouds = [];
      for (let x = 0; x < w; x += 10 + rnd(15)) {
        const y = 9 + row * (h * 0.25) + Math.sin(x * 0.033 + row) * 7 + rnd(14);
        const r = Math.round(scale * (9 + rnd(12)));
        clouds.push([x, y, r]);
      }
      for (const [x, y, r] of clouds) {
        for (const X of [x - w, x, x + w]) {
          if (X < -36 || X > w + 36) continue;
          a.oval(X, y + 8, r + 6, r, shades[0]);
          a.oval(X, y + 3, r + 4, r - 1, shades[1]);
          a.oval(X - 3, y, r, r - 2, shades[2]);
          a.oval(X - 5, y - 4, r - 4, Math.max(2, r - 7), shades[3]);
          a.rect(X - 9, y - 4, 7, 1, shades[2]);
          a.rect(X + 2, y + 6, 11, 1, shades[1]);
        }
      }
    }
    return c;
  }
  function skyScene(w, h, night) {
    const c = canvas(w, h),
      a = draw(c),
      rnd = seeded(95);
    const half = w < 400;
    a.gradient(
      0,
      h,
      night
        ? [
            [0, '#0e164c'],
            [0.36, '#383887'],
            [0.73, '#9272bd'],
            [1, '#ffbbb2'],
          ]
        : [
            [0, '#1285d4'],
            [0.28, '#47c4ef'],
            [0.56, '#a1eef1'],
            [0.74, '#ffe7ac'],
            [1, '#ce9ca4'],
          ],
    );
    if (night)
      for (let i = 0; i < 130; i++) {
        const x = rnd(w),
          y = rnd(h * 0.67);
        if (i % 17 === 0) a.star(x, y, 2, '#6baff8');
        else a.dot(x, y, i % 3 ? white : '#9daafb');
      }
    const sx = w * (half ? 0.41 : 0.449),
      sy = h * 0.093;
    a.shine(sx, sy, 34, night ? '#ffc7f5' : '#fff3b6', 0.49);
    a.oval(sx, sy, 15, 15, night ? '#ffe5ad' : '#fffadd');
    if (night) {
      a.oval(sx + 6, sy - 5, 13, 13, '#33337c');
      a.star(sx + 17, sy - 10, 2, white);
    }
    const haze = night
      ? ['#444884', '#535493', '#626098', '#a78fc0']
      : ['#72c9de', '#8ad9e2', '#a7e2e5', '#d9f4ed'];
    for (let i = 0; i < 24; i++) {
      const x = rnd(w),
        y = rnd(h * 0.55) + h * 0.04,
        rx = rnd(26) + 6;
      a.g.globalAlpha = 0.52;
      a.rect(x - rx, y, rx * 2, 1, haze[3]);
      a.rect(x - rx / 2, y - 2, rx, 1, haze[3]);
      if (i % 3 === 0) a.oval(x, y - 3, rx * 0.44, 4, haze[3]);
      a.g.globalAlpha = 1;
    }
    // Long sight lines. Distant crags carry the same lookout towers as the playable islands.
    for (let j = 0; j < 12; j++) {
      const x = rnd(w),
        y = h * (0.28 + rnd(37) / 100),
        r = 6 + rnd(12);
      for (let n = 0; n < r * 1.8; n++) {
        const span = r - n * 0.55;
        a.rect(x - span, y + n, Math.max(1, span * 1.8), 1, haze[0]);
        a.rect(x - span, y + n, Math.max(1, span * 0.75), 1, haze[1]);
      }
      a.oval(x, y - 1, r, 3, haze[1]);
      if (j % 2) {
        a.rect(x - 2, y - 17, 4, 17, haze[0]);
        a.rect(x - 2, y - 16, 2, 15, haze[2]);
        a.rect(x - 4, y - 19, 8, 3, haze[0]);
        a.rect(x, y - 24, 1, 6, haze[0]);
      }
      for (let k = 0; k < 4; k++) a.oval(x + rnd(r * 2) - r, y - 3, 3, 3, haze[1]);
      if (j % 3 === 0) a.rect(x + 2, y + 3, 2, r * 3, haze[3]);
    }
    const bands = night
      ? ['#3c3e8b', '#54539e', '#8273b5', '#d894c5']
      : ['#70b8e1', '#91d5ec', '#c9eedf', '#fff9d6'];
    a.g.drawImage(cloudBank(w, Math.round(h * 0.5), 517, bands), 0, Math.round(h * 0.61));
    const low = night
      ? ['#1a256b', '#303581', '#5a53a0', '#9673b1']
      : ['#347bc0', '#5ea9d8', '#99d2e6', '#e0f6e9'];
    return { c, front: cloudBank(w, Math.round(h * 0.33), 917, low, 1.4) };
  }

  function buildIsland(kind, night, scale) {
    const c = canvas(144, 152),
      a = draw(c),
      { g, rect, line, dot, oval, star } = a;
    g.translate(72, 84);
    const rnd = seeded(1073 + kind);
    const rw = Math.round((kind === 0 ? 58 : 52) * scale);
    const height = kind === 3 ? 55 : 48;
    // Hanging tails, moss and exposed strata, lit from the upper left.
    for (let z = 0; z < 3; z++) {
      const x = (z - 1) * rw * 0.46;
      for (let j = 0; j < height - (z === 1 ? 0 : 15); j++) {
        const r = (height - j) * (z === 1 ? 0.5 : 0.27);
        const X = x + Math.sin(j * 0.07) * 5;
        rect(X - r, j, Math.round(2 * r + 1), 1, cliff[0]);
        rect(X - r, j, r * 0.86, 1, cliff[3]);
      }
    }
    for (let i = -rw; i <= rw; i++) {
      const top = Math.round(-5 + Math.sin(i * 0.28) * 1.6 + Math.sin(i * 0.8));
      const bottom = Math.floor(9 + (rw - Math.abs(i)) * 0.58 + Math.cos(i * 0.29) * 4 + rnd(8));
      const stripe = Math.sin(0.59 * i) + Math.sin(0.2 * i) * 0.86;
      for (let j = top; j < bottom; j++) {
        const shade = clamp(Math.floor(3.2 + stripe - i / rw - j / 22), 0, 5);
        dot(i, j, cliff[j === bottom - 1 ? 0 : !rnd(10) ? Math.min(6, shade + 1) : shade]);
      }
      const fringe = Math.round(6 + Math.sin(0.21 * i) * 2 + rnd(4));
      rect(i, top, 1, fringe, leaf[1]);
      rect(i, top, 1, fringe - 3, leaf[3]);
      rect(i, top, 1, 3, leaf[5]);
      if (!rnd(8)) rect(i, top + 4, 1, 6 + rnd(11), leaf[2]);
    }
    for (let j = 0; j < 7; j++) {
      const x = rnd(rw * 2) - rw;
      rect(x, 6, 1, 7 + rnd(13), leaf[1]);
      rect(x + 1, 7, 1, 9, leaf[4]);
      for (let n = 0; n < 3; n++) rect(x - 2 + (n % 2), 7 + n * 4, 3, 2, leaf[3]);
    }
    oval(0, -6, rw, 8, leaf[3]);
    oval(0, -7, rw - 3, 7, leaf[4]);
    oval(-3, -7, rw - 8, 4, leaf[5]);
    for (let j = 0; j < 110; j++) dot(rnd(2 * rw - 6) - rw + 3, rnd(8) - 10, leaf[3 + rnd(3)]);

    function tree(x, y, r, p = leaf) {
      rect(x - 1, y - r * 2, 3, 2 * r + 1, cliff[1]);
      rect(x, y - r * 2, 1, 2 * r, cliff[4]);
      oval(x, y - r * 1.7, r + 1, r, p[0]);
      for (const [X, Y] of [
        [x - r * 0.6, y - r * 1.8],
        [x + r * 0.5, y - r * 2],
        [x, y - r * 2.6],
      ]) {
        oval(X, Y, r - 1, r - 1, p[1]);
        oval(X, Y - 1, r - 1, r - 2, p[3]);
        oval(X - 1, Y - 2, r - 2, r - 3, p[4]);
        rect(X - r * 0.5, Y - r + 1, 3, 1, p[6]);
        for (let n = 0; n < r * 2; n++) dot(X + rnd(r) - r * 0.5, Y + rnd(r) - r * 0.5 - 2, p[3 + rnd(3)]);
      }
    }
    function fir(x, y, h) {
      rect(x - 1, y - 8, 2, 8, cliff[1]);
      for (let j = 0; j < h; j++) {
        const n = Math.max(0, Math.floor(j * 0.25) - (j % 6 === 0 ? 1 : 0));
        rect(x - n, y + j - h - 4, 2 * n + 1, 1, leaf[j % 6 ? 1 : 0]);
        rect(x - n, y + j - h - 4, n + 1, 1, leaf[j % 6 > 1 ? 3 : 2]);
        if (j % 4 === 0) dot(x - n, y + j - h - 4, leaf[5]);
      }
    }
    const pink = ['#532949', '#81304d', '#ae3552', '#d83e63', '#fc7390', '#ffb4b0', '#ffe8c6'];
    for (let j = 0; j < 3; j++) {
      fir(-rw + 11 + j * 6, -11, 18 + rnd(16));
      fir(rw - 12 - j * 4, -11, 12 + rnd(13));
    }
    tree(-rw + 7, -6, 7, kind === 2 ? pink : leaf);
    tree(rw - 9, -9, 8, kind === 1 ? pink : leaf);
    function roof(x, y, r, p) {
      for (let i = 0; i <= r; i++) {
        rect(x - i, y + i, i * 2 + 1, 1, ink);
        rect(x - i + 1, y + i, i * 1.4, 1, p);
        dot(x - i + 1, y + i, '#ffbd55');
      }
      rect(x - r, y + r, 2 * r + 1, 2, '#592932');
    }
    function hut(x, y, p) {
      rect(x - 11, y - 13, 23, 14, cliff[0]);
      rect(x - 10, y - 12, 20, 12, '#dd9661');
      rect(x - 10, y - 12, 12, 12, white);
      rect(x - 5, y - 7, 4, 7, cliff[1]);
      rect(x + 4, y - 8, 4, 5, ink);
      rect(x + 5, y - 7, 2, 3, night ? gold : '#85ceff');
      rect(x + 4, y - 20, 3, 7, cliff[1]);
      roof(x - 4, y - 24, 11, p);
      for (let j = 0; j < 11; j++) rect(x - 3 + j, y - 24 + j, 9, 1, j % 3 ? p : '#ff8d33');
    }
    function flag(x, y) {
      rect(x, y - 11, 1, 12, ink);
      rect(x + 1, y - 11, 10, 3, '#fa3e24');
      rect(x + 1, y - 11, 5, 1, '#ffdd4e');
      rect(x + 6, y - 8, 6, 1, '#de2437');
    }
    function bridge(x, y, n) {
      for (let i = 0; i < n; i++) {
        const X = x + i * 4;
        rect(X, y, 5, 5, cliff[0]);
        rect(X, y, 3, 3, cliff[4]);
        rect(X, y, 3, 1, cliff[6]);
        if (i % 3 === 0) {
          rect(X, y - 4, 2, 10, cliff[1]);
          rect(X, y - 4, 2, 1, cliff[6]);
        }
      }
    }
    if (kind === 0) {
      hut(16, -6, '#d34628');
      hut(-22, -6, '#cb361f');
      for (let j = 0; j < 41; j++) {
        const w = 5 + Math.floor(j / 10),
          Y = j - 48;
        rect(-5 - w, Y, 2 * w + 1, 1, ink);
        rect(-4 - w, Y, 2 * w - 1, 1, j > 13 && j < 22 ? '#aa2e38' : '#b6ada2');
        rect(-4 - w, Y, w + 2, 1, j > 13 && j < 22 ? '#ff4b2c' : white);
      }
      for (let j = 0; j < 3; j++) rect(-8, -42 + j * 13, 3, 5, ink);
      rect(-13, -50, 17, 4, ink);
      rect(-10, -57, 11, 7, ink);
      rect(-9, -56, 9, 6, gold);
      rect(-8, -55, 3, 4, white);
      roof(-5, -66, 9, '#ec3c25');
      flag(-5, -65);
      bridge(7, 0, Math.round((rw + 5) / 4));
    } else if (kind === 1) {
      hut(18, -8, '#cb4027');
      for (let j = 0; j < 36; j++) {
        const w = 7 + Math.floor(j * 0.2);
        rect(-7 - w, j - 42, w * 2 + 1, 1, ink);
        rect(-6 - w, j - 42, w * 2 - 1, 1, '#dd935a');
        rect(-6 - w, j - 42, w + 3, 1, white);
      }
      rect(-20, -17, 28, 3, cliff[1]);
      rect(-10, -14, 6, 8, cliff[1]);
      roof(-7, -54, 12, '#cd421e');
      flag(-7, -54);
      for (let i = 0; i < 9; i++) {
        const x = 12 + i * 3;
        rect(x, -9, 2, 5, '#c67228');
        rect(x, -11, 1, 6, gold);
      }
    } else if (kind === 2) {
      for (let j = 0; j < 3; j++) {
        rect(-24 + j * 2, -10 - j * 3, 49 - j * 4, 4, ink);
        rect(-23 + j * 2, -10 - j * 3, 47 - j * 4, 2, '#ebc492');
      }
      for (let j = -2; j <= 2; j++) {
        const x = j * 8;
        rect(x - 3, -32, 7, 16, ink);
        rect(x - 2, -31, 4, 14, white);
        rect(x + 1, -31, 2, 14, '#ba997c');
      }
      oval(0, -33, 21, 19, ink);
      oval(-1, -34, 19, 17, '#345292');
      oval(-5, -37, 14, 13, '#168db1');
      oval(-9, -41, 8, 6, '#6ad5d6');
      for (let j = -1; j <= 1; j++)
        for (let i = 0; i < 19; i++) dot(j * 10 * Math.cos(i * 0.074), -33 - i, '#ffc455');
      line(1, -41, 23, -60, ink, 8);
      line(3, -41, 23, -58, '#ab673e', 6);
      line(3, -41, 23, -58, '#ffd16b', 3);
      line(22, -61, 30, -53, ink, 4);
      line(23, -61, 31, -53, '#73f6ff', 2);
      rect(-23, -33, 47, 6, ink);
      rect(-23, -32, 47, 3, gold);
      rect(-20, -26, 41, 11, '#dab47d');
      for (let i = -2; i <= 2; i++) {
        rect(i * 8 - 2, -25, 4, 8, ink);
        rect(i * 8 - 1, -24, 2, 5, night ? gold : '#258aae');
      }
    } else {
      for (const n of [-1, 1]) {
        rect(n * 18 - 4, -31, 9, 26, ink);
        rect(n * 18 - 3, -29, 6, 21, '#b3a9ad');
        rect(n * 18 - 3, -29, 3, 21, white);
        rect(n * 18 - 6, -34, 13, 5, ink);
        rect(n * 18 - 6, -34, 12, 3, gold);
        rect(n * 18 - 3, -36, 7, 2, leaf[3]);
      }
      for (let j = 0; j < 8; j++) {
        rect(-14 + j, -8 - j * 2, 29 - j * 2, 2, ['#6c7793', white][j % 2]);
      }
      for (let j = 0; j < 37; j++) {
        const w = Math.round(Math.min(9, j * 0.55, (36 - j) * 0.57));
        rect(-w, j - 62, 1 + w * 2, 1, ink);
        rect(-w + 1, j - 62, w, 1, '#40effd');
        rect(0, j - 62, w, 1, '#0c70c2');
        line(-Math.round(w * 0.45), j - 62, -Math.round(w * 0.45), j - 62, white);
        dot(w, j - 62, '#9effff');
      }
      star(-6, -54, 3, white);
    }
    for (let i = 0; i < 24; i++) {
      const x = rnd(rw - 11) * (i % 2 ? 1 : -1);
      const y = -3 + rnd(7);
      rect(x, y, 2, 2, leaf[1]);
      dot(x, y, [white, gold, '#ff483e'][i % 3]);
    }
    if (kind === 1 || kind === 3) {
      const x = kind === 1 ? -25 : 20;
      for (let j = 0; j < 5; j++)
        rect(x + j, -6, 1, 63 + (j % 3) * 3, ['#d5fcff', '#22c4f8', '#aafaff', '#0b9dd6', '#edffff'][j]);
    }
    if (night) {
      g.globalCompositeOperation = 'source-atop';
      rect(-72, -84, 144, 152, '#15175882');
      g.globalCompositeOperation = 'source-over';
      for (let i = -1; i <= 1; i++) {
        a.shine(i * 16, -13, 7, '#ff8819', 0.65);
        rect(i * 16 - 1, -15, 2, 4, '#fff3ab');
      }
    }
    return c;
  }

  function airship(a, x, y, dir, time) {
    const { g, oval, rect, line, dot } = a;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(dir, 1);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        rect(-25 + j, side * (j * 0.72 + 1) - 2, 1, 6, ink);
        rect(-25 + j, side * (j * 0.72 + 1) - 1, 1, 4, '#fa482c');
      }
      line(10 * side, 5, 6 * side, 13, ink);
    }
    oval(0, 0, 21, 10, ink);
    oval(0, 0, 20, 9, '#a53026');
    oval(0, -1, 20, 8, '#ff6526');
    oval(1, -3, 18, 5, '#ffb538');
    oval(-1, -5, 12, 2, '#ffe77d');
    for (let j = -7; j <= 7; j++) {
      const w = Math.sqrt(1 - (j * j) / 67);
      for (const n of [-1, 1]) rect(n * 13 * w - 1, j, 3, 1, j > 4 ? '#ffc353' : white);
    }
    oval(2, -1, 6, 6, ink);
    oval(2, -1, 5, 5, '#0193a5');
    a.star(2, -1, 3, white);
    rect(-10, 10, 20, 5, ink);
    rect(-8, 14, 16, 3, ink);
    rect(-8, 11, 16, 3, '#bc5128');
    for (let i = -6; i <= 6; i += 4) rect(i, 11, 2, 2, gold);
    rect(-13, 11, 4, 2, ink);
    rect(-14, 9, 2, 6, ink);
    line(-14, 11, -14 + Math.cos(time * 28) * 2, 11 + Math.sin(time * 28) * 5, white);
    g.restore();
  }

  function cloud(api) {
    const { t, award, has, read, write } = api;
    const page = new Deck(
      api,
      t('飞艇航线，方向键驾驶，空格点灯', 'Airship. Arrows steer, Space lights a beacon.'),
    );
    const old = read({}) || {};
    let signals = Number.isInteger(old.signals) ? old.signals & 7 : 0,
      stamps = Number.isInteger(old.stamps) ? old.stamps & 31 : 0;
    let delivered = !!old.delivered,
      night = typeof old.night === 'boolean' ? old.night : document.documentElement.dataset.sky === 'night';
    const names = [
      t('起航港', 'Port'),
      t('风车丘', 'Windmill'),
      t('摘星台', 'Star Dome'),
      t('晶泉岛', 'Crystal Isle'),
    ];
    const done = (i) => (i === 0 ? delivered : !!(signals & (1 << (i - 1))));
    const count = (m) => m.toString(2).split('1').length - 1;
    const signalCount = page.stat(t('信标', 'Beacons'));
    const stampCount = page.stat(t('风环', 'Rings'));
    const shift = page.key(page.menu, '', () => {
      night = !night;
      save();
      build();
      update();
      page.request();
    });
    const launch = page.key(page.actions, '', runPrimary, 'qh-primary');
    const second = page.key(page.actions, '', runSecond);
    const gauge = node('div', 'qh-gauge'),
      zone = node('div', 'qh-zone'),
      needle = node('div', 'qh-needle');
    gauge.append(zone, needle);
    page.text.prepend(gauge);
    const spots = names.map((text, i) => page.spot(i, text, () => navigate(i)));
    let world,
      points,
      rings,
      ship = { x: 0, y: 0, dir: 1 },
      auto = null,
      located = false;
    let moored = -1,
      speed = 0,
      phase = 0,
      misses = 0,
      left = 0.4,
      width = 0.3;
    const keys = new Set();
    function save() {
      write({ signals, stamps, delivered, night });
    }
    function badge(n) {
      if (!has('cloud-' + n)) award('cloud-' + n);
    }
    function build() {
      const { w, h, mobile } = page;
      const previous = world;
      world = {
        ...skyScene(w, h, night),
        w,
        h,
        tiles: [0, 1, 2, 3].map((i) => buildIsland(i, night, mobile ? 0.87 : 1)),
      };
      const pos = mobile
        ? [
            [0.213, 0.703],
            [0.236, 0.265],
            [0.756, 0.275],
            [0.782, 0.73],
          ]
        : [
            [0.143, 0.68],
            [0.25, 0.286],
            [0.69, 0.289],
            [0.823, 0.71],
          ];
      points = pos.map(([x, y], i) => {
        const X = Math.round(w * x),
          Y = Math.round(h * y),
          side = i < 2 ? 1 : -1;
        page.locate(spots[i], X, Y + (mobile ? 38 : 36));
        return { x: X, y: Y, tx: X + side * (mobile ? 38 : 50), ty: Y - 17 };
      });
      const mid = (i, j) => [(points[i].tx + points[j].tx) * 0.5, (points[i].ty + points[j].ty) * 0.5];
      rings = [mid(0, 1), mid(1, 2), mid(2, 3), mid(3, 0), [w * 0.5, h * 0.46]];
      if (!mobile) {
        rings[0][1] += 19;
        rings[0][0] -= 10;
        rings[2][1] += 18;
        rings[2][0] += 12;
      }
      if (!located) {
        ship.x = points[0].tx;
        ship.y = points[0].ty;
        located = true;
      } else if (previous.w !== w) {
        ship.x *= w / previous.w;
        ship.y *= h / previous.h;
        auto = null;
        moored = -1;
        update();
      }
    }
    function update() {
      shift.textContent = night ? t('换成白天', 'Daylight') : t('换成夜晚', 'Nightfall');
      signalCount(count(signals) + '/3');
      stampCount(count(stamps) + '/5');
      spots.forEach((el, i) => {
        el.classList.toggle('qh-lit', done(i));
        el.setAttribute('aria-pressed', String(moored === i || auto?.id === i));
        el.setAttribute('aria-label', names[i] + (done(i) ? t(' · 已完成', ' · Complete') : ''));
      });
      const tune = moored > 0 && !done(moored);
      gauge.hidden = !tune || !page.anim;
      if (tune) {
        page.say(
          names[moored] + t(' · 收到风讯！', ' · A signal!'),
          page.anim
            ? t(
                '指针进入绿带时点灯。点错可再试。',
                'Light it when the needle reaches green. Try as often as you like.',
              )
            : t('风讯稳定，可以点灯。', 'Steady signal. Light this beacon.'),
        );
        launch.textContent = t('点亮信标', 'Light beacon');
        second.textContent = t('离港', 'Leave');
      } else {
        const next = signals !== 7 ? names[[1, 2, 3].find((i) => !done(i))] : names[0];
        const message = delivered
          ? t('三封回信已投进港口的红邮筒。', 'Three letters delivered to the red postbox.')
          : signals === 7
            ? t('三盏信标齐亮。快回起航港送信！', 'All three lit. Bring the letters to Port!')
            : t('穿过金色风环，点亮三座浮岛。', 'Sail through golden rings and light three sky islands.');
        page.say(
          message,
          t(
            '点地图或用方向键驾驶，点击岛名可直达。',
            'Tap the sky or use arrows. Select an island to cruise there.',
          ),
        );
        launch.textContent = delivered ? t('再飞一趟', 'Fly again') : t('飞往', 'To ') + next;
        second.textContent = t('寻风环', 'Chase ring');
      }
      second.hidden = !tune && stamps === 31;
      page.request();
    }
    function runPrimary() {
      if (moored > 0 && !done(moored)) {
        const u = (Math.sin(phase) + 1) / 2;
        if (page.anim && (u < left || u > left + width)) {
          misses++;
          width = Math.min(1, width + 0.19);
          left = clamp(left - 0.095, 0, 1 - width);
          zone.style.left = left * 100 + '%';
          zone.style.width = width * 100 + '%';
          page.flash(t('差一点，绿带变宽了！', 'Close! The green band is wider.'), 950);
          return;
        }
        signals |= 1 << (moored - 1);
        save();
        page.flash(names[moored] + t('亮起来了！', ' shines!'));
        moored = -1;
        update();
        if (signals === 7) badge(2);
      } else if (delivered) {
        signals = 0;
        stamps = 0;
        delivered = false;
        auto = null;
        moored = -1;
        ship.x = points[0].tx;
        ship.y = points[0].ty;
        save();
        update();
      } else navigate([1, 2, 3].find((i) => !done(i)) || 0);
    }
    function runSecond() {
      if (moored > 0 && !done(moored)) {
        moored = -1;
        update();
        return;
      }
      const ring = rings.find((_, i) => !(stamps & (1 << i)));
      if (ring) target(ring[0], ring[1]);
    }
    function target(x, y, id = -1) {
      moored = -1;
      keys.clear();
      auto = { x: clamp(x, 18, page.w - 18), y: clamp(y, 14, page.h - 17), id };
      update();
    }
    function navigate(id) {
      const p = points[id];
      target(p.tx, p.ty, id);
    }
    function arrive(i) {
      moored = i;
      auto = null;
      keys.clear();
      if (i === 0 && signals === 7 && !delivered) {
        delivered = true;
        save();
        update();
        badge(3);
        page.flash(t('邮戳落下，云端航线开通！', 'Stamped and delivered!'));
        return;
      }
      if (i > 0 && !done(i)) {
        phase = -Math.PI / 2;
        misses = 0;
        width = 0.35;
        left = [0, 0.14, 0.52, 0.35][i];
        zone.style.left = left * 100 + '%';
        zone.style.width = width * 100 + '%';
      }
      update();
    }
    function tick(dt) {
      if (moored > 0 && !done(moored)) {
        if (page.anim) {
          phase += dt * 2.35;
          needle.style.left = 50 + Math.sin(phase) * 50 + '%';
        }
        return false;
      }
      speed = Math.max(0, speed - dt);
      let dx = 0,
        dy = 0;
      if (auto) {
        dx = auto.x - ship.x;
        dy = auto.y - ship.y;
      } else {
        dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
        dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
      }
      let dist = Math.hypot(dx, dy);
      if (!dist && !auto) return false;
      if (Math.abs(dx) > 0.1) ship.dir = Math.sign(dx);
      const step = dt * (page.mobile ? 97 : 127) * (speed > 0 ? 1.54 : 1);
      const f = auto ? Math.min(1, step / (dist || 1)) : step / (dist || 1);
      ship.x = clamp(ship.x + dx * f, 16, page.w - 16);
      ship.y = clamp(ship.y + dy * f, 12, page.h - 16);
      rings.forEach(([x, y], i) => {
        if (!(stamps & (1 << i)) && Math.hypot(x - ship.x, y - ship.y) < 15) {
          stamps |= 1 << i;
          speed = 1.42;
          save();
          update();
          badge(1);
          page.flash(
            stamps === 31
              ? t('五道顺风，全部捕获！', 'All five currents caught!')
              : t('顺风加速！', 'Tailwind!'),
            880,
          );
        }
      });
      if (auto && dist <= step + 0.001) {
        const id = auto.id;
        auto = null;
        if (id !== -1) arrive(id);
        else update();
      } else if (!auto) {
        const id = points.findIndex((p) => Math.hypot(p.tx - ship.x, p.ty - ship.y) < 13);
        if (id >= 0 && !done(id)) arrive(id);
      }
      return !!auto || keys.size > 0;
    }
    function paint(a, time) {
      const { w, h } = page;
      const { g, rect, dot, ring, oval, line } = a;
      g.drawImage(world.c, 0, 0);
      const drift = Math.round((time * 3) % w);
      for (const x of [-drift, w - drift]) g.drawImage(world.front, x, Math.round(h * 0.805));
      if (night)
        for (let i = 0; i < 17; i++)
          if (Math.sin(time * 2 + i) > 0.3) a.star((i * 91) % w, (i * 41) % Math.round(h * 0.67), 1);
      for (const [i, p] of points.entries()) {
        const { x, y, tx, ty } = p;
        const bob = Math.round(Math.sin(time * 1.1 + i * 2) * 1.5);
        g.drawImage(world.tiles[i], x - 72, y - 84 + bob);
        if (i === 1) {
          const X = x - 7,
            Y = y - 35 + bob;
          for (let n = 0; n < 4; n++) {
            const angle = n * Math.PI * 0.5 + time * (done(1) ? 1.2 : 0.38) + 0.34;
            const u = Math.cos(angle),
              v = Math.sin(angle);
            line(X, Y, X + u * 22, Y + v * 22, ink, 2);
            for (let j = 7; j < 22; j++)
              line(
                X + u * j,
                Y + v * j,
                X + u * j - v * 5,
                Y + v * j + u * 5,
                j % 5 === 0 ? '#a96633' : white,
              );
          }
          oval(X, Y, 3, 3, ink);
          oval(X, Y, 2, 2, gold);
        }
        if (i === 1 || i === 3) {
          const X = x + (i === 1 ? -25 : 20);
          for (let k = 0; k < 8; k++) rect(X + (k % 4), y + ((k * 13 + time * 21) % 58), 1, 4, white);
        }
        if (i === 0) {
          rect(x + 28, y - 13, 8, 13, ink);
          rect(x + 29, y - 12, 6, 11, '#f23b24');
          rect(x + 30, y - 10, 4, 2, ink);
        }
        const lit = done(i) || (!i && signals === 7);
        line(tx, ty + 2, tx, y + 2, ink, 2);
        oval(tx, ty, 6, 6, ink);
        oval(tx, ty, 5, 5, lit ? lime : gold);
        if (lit) {
          a.shine(tx, ty, 14, '#fff267', 0.5);
          a.star(tx, ty, 3);
          for (let k = 0; k < 5; k++)
            dot(tx + Math.sin(k * 4) * 6, ty - 5 - ((time * 9 + k * 5) % 19), white);
        } else {
          rect(tx - 1, ty - 4, 2, 5, ink);
          rect(tx - 1, ty + 2, 2, 2, ink);
        }
      }
      if (auto) {
        const dx = auto.x - ship.x,
          dy = auto.y - ship.y,
          n = Math.hypot(dx, dy) / 8;
        for (let i = 1; i < n; i++) oval(ship.x + (dx * i) / n, ship.y + (dy * i) / n, 1, 1, white);
        ring(auto.x, auto.y, 9, 9, white);
      }
      rings.forEach(([x, y], i) => {
        const used = stamps & (1 << i);
        if (used) {
          a.star(x, y, 2, lime);
          return;
        }
        const Y = y + Math.round(Math.sin(i + time * 2) * 2);
        ring(x, Y, 8, 13, '#9a511b', 3);
        ring(x, Y, 8, 13, gold, 2);
        ring(x, Y, 7, 12, white);
        a.star(x + 7, Y - 7, 3, gold);
        for (let j = 0; j < 3; j++) {
          const X = x + 10 + ((j * 6 + time * 13) % 17);
          rect(X, Y + j * 3 - 3, j + 2, 1, white);
        }
      });
      if (speed > 0 && page.anim)
        for (let j = 0; j < 6; j++) {
          rect(
            ship.x - ship.dir * (19 + ((j * 5 + time * 70) % 21)),
            ship.y - 6 + j * 3,
            3 + (j % 3),
            1,
            white,
          );
        }
      airship(a, ship.x, ship.y + Math.sin(time * 2) * 1.4, ship.dir, time);
    }
    const aliases = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };
    const code = (e) => aliases[e.code] || e.code;
    function key(e) {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (!e.repeat) runPrimary();
        return true;
      }
      const k = code(e);
      if (!k.startsWith('Arrow')) return false;
      if (moored > 0 && !done(moored)) return true;
      if (auto || moored !== -1) {
        auto = null;
        moored = -1;
        update();
      }
      keys.add(k);
      page.request();
      return true;
    }
    page.on(window, 'keyup', (e) => keys.delete(code(e)));
    page.on(page.canvas, 'pointerdown', (e) => {
      if (!page.active() || !e.isPrimary) return;
      page.canvas.focus({ preventScroll: true });
      const [x, y] = page.point(e);
      const id = points.findIndex(
        (p) => Math.hypot(p.x - x, p.y - y - 8) < 46 || Math.hypot(p.tx - x, p.ty - y) < 18,
      );
      if (id !== -1) navigate(id);
      else target(x, y);
    });
    page.start({ build, tick, paint, key, cancel: () => keys.clear(), resume: update });
    update();
  }
  window.IslandTrips.register('cloud', cloud);
})();
