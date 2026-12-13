// Grid simulation is independent of animation: only completed steps change the save.
(() => {
  'use strict';
  const W = 32,
    H = 18,
    SIZE = 16;
  const xy = (n) => n * SIZE + SIZE / 2;
  const key = (x, y) => y * W + x;
  const directions = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const keys = {
    arrowup: 'up',
    w: 'up',
    arrowdown: 'down',
    s: 'down',
    arrowleft: 'left',
    a: 'left',
    arrowright: 'right',
    d: 'right',
  };
  const face = (dx, dy) => (dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
  const floor = (o) => o.kind === 'pad' || o.kind === 'exit';
  const building = (o) => o.kind === 'house' || o.kind === 'lighthouse';
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  window.Overworld = class Overworld {
    constructor(canvas, state, hooks) {
      this.canvas = canvas;
      canvas.width = W * SIZE;
      canvas.height = H * SIZE;
      if (!canvas.hasAttribute('tabindex')) canvas.tabIndex = 0;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.s = state;
      this.hooks = hooks;
      this.cache = new Map();
      this.pressed = new Set();
      this.clock = 0;
      this.paused = false;
      this.frame = (time) => {
        if (!this.events) return;
        const dt = Math.min(60, time - (this.lastFrame ?? time));
        this.lastFrame = time;
        if (!this.paused && !document.hidden) {
          this.clock += dt;
          this.advance(dt);
          if (this.events && !this.paused) this.paint();
        }
        if (this.events) this.raf = requestAnimationFrame(this.frame);
      };
    }
    start() {
      if (this.events) return;
      this.events = new AbortController();
      const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: this.events.signal });
      listen(window, 'keydown', (e) => {
        if (
          this.paused ||
          e.defaultPrevented ||
          e.metaKey ||
          e.altKey ||
          e.ctrlKey ||
          e.isComposing ||
          e.target.isContentEditable ||
          e.target.closest?.('input,textarea,select')
        )
          return;
        const k = e.key.toLowerCase();
        if (Object.hasOwn(keys, k)) {
          e.preventDefault();
          if (e.repeat) return;
          this.pressed.add(k);
          this.command(keys[k]);
        } else if (k === 'e' || k === ' ' || k === 'enter') {
          if (e.target.closest?.('button,a,[role=button]') && k !== 'e') return;
          e.preventDefault();
          if (!e.repeat) this.act();
        }
      });
      listen(window, 'keyup', (e) => this.pressed.delete(e.key.toLowerCase()));
      listen(window, 'blur', () => this.clearInput());
      listen(document, 'visibilitychange', () => this.clearInput());
      listen(this.canvas, 'click', (e) => this.tap(e));
      this.refresh();
      this.raf = requestAnimationFrame(this.frame);
    }
    destroy() {
      this.events?.abort();
      this.events = null;
      cancelAnimationFrame(this.raf);
      this.clearInput();
      this.move = null;
      this.cache.clear();
    }
    clearInput() {
      this.pressed.clear();
      this.route = this.pending = this.held = null;
    }
    pause(value) {
      this.paused = value;
      this.clearInput();
      this.lastFrame = null;
      if (!value) this.paint();
    }
    refresh() {
      this.clearInput();
      this.move = this.pulse = this.dust = null;
      this.area = window.Isles[this.s.area];
      if (!this.cache.has(this.area.id)) this.cache.set(this.area.id, window.Terrain.build(this.area));
      this.base = this.cache.get(this.area.id);
      this.boxes = this.area.objects.filter((o) => o.kind === 'block');
      this.objects = this.area.objects.filter((o) => o.kind !== 'block');
      this.tiles = new Map();
      for (const obj of this.objects) {
        const size = building(obj) ? 1 : 0;
        for (let x = obj.x - size; x <= obj.x + size; x++) {
          for (let y = obj.y - size * 2; y <= obj.y; y++) this.tiles.set(key(x, y), obj);
        }
      }
      if (this.boxes.length && !this.s.blocks) this.s.blocks = this.defaultBlocks();
      this.paint();
    }
    defaultBlocks() {
      const points = this.s.done.ruins ? this.objects.filter((o) => o.kind === 'pad') : this.boxes;
      return points.map(({ x, y }) => [x, y]);
    }
    resetBlocks() {
      if (!this.boxes.length || this.s.done.ruins) return;
      this.s.blocks = this.defaultBlocks();
      // Avoid resetting a block on top of the player or stranding them behind it.
      [this.s.x, this.s.y] = this.area.spawn;
      this.refresh();
      this.hooks.change();
    }
    blockAt(x, y) {
      return this.boxes.length ? this.s.blocks.findIndex(([a, b]) => x === a && y === b) : -1;
    }
    open(x, y) {
      if (x < 0 || x >= W || y < 0 || y >= H || !'.,:=+*_'.includes(this.area.rows[y][x])) return false;
      const obj = this.tiles.get(key(x, y));
      return (!obj || floor(obj)) && this.blockAt(x, y) < 0;
    }
    steer(dir) {
      if (this.paused) return;
      this.held = dir;
      if (dir) this.command(dir);
    }
    command(dir) {
      this.route = null;
      // Preserve a short tap between frames, including when another step is in flight.
      this.pending = { dir };
    }
    act() {
      if (this.paused) return;
      this.route = null;
      this.pending = { act: true };
    }
    interact(obj) {
      const s = this.s;
      // Query the occupied grid, not just the anchor tile of a large building.
      const adjacent = [];
      for (const [dir, [dx, dy]] of Object.entries(directions)) {
        const x = s.x + dx,
          y = s.y + dy;
        const neighbor = this.tiles.get(key(x, y));
        if (!neighbor || neighbor.kind === 'lighthouse' || this.blockAt(x, y) !== -1) continue;
        if (!obj || obj === neighbor) adjacent.push({ dir, neighbor });
      }
      const target =
        adjacent.find((a) => a.dir === s.dir) || adjacent.find((a) => !floor(a.neighbor)) || adjacent[0];
      if (!target) return this.bump(s);
      s.dir = target.dir;
      if (floor(target.neighbor)) this.walk(s.dir);
      else this.hooks.interact(target.neighbor);
    }
    bump(point) {
      this.clearInput();
      this.pulse = { x: point.x, y: point.y, time: this.clock, bad: true };
      this.hooks.blocked?.();
    }
    walk(dir) {
      const s = this.s,
        [dx, dy] = directions[dir];
      s.dir = dir;
      const x = s.x + dx,
        y = s.y + dy;
      const box = this.blockAt(x, y);
      const dest = this.tiles.get(key(x + dx, y + dy));
      if (box !== -1) {
        if (s.done.ruins || !this.open(x + dx, y + dy) || dest?.kind === 'exit') return this.bump({ x, y });
      } else if (!this.open(x, y)) return this.bump({ x, y });
      this.move = { x, y, box, dx, dy, elapsed: 0, duration: (s.bag.boots ? 91 : 118) + (box < 0 ? 0 : 50) };
    }
    advance(dt) {
      if (this.move) {
        const m = this.move;
        m.elapsed += dt;
        if (m.elapsed < m.duration) return;
        this.move = null;
        if (m.box !== -1) {
          const bx = m.x + m.dx,
            by = m.y + m.dy;
          this.s.blocks[m.box] = [bx, by];
          // A sustained press should not immediately push the stone off its target.
          if (this.tiles.get(key(bx, by))?.kind === 'pad') this.clearInput();
        }
        this.dust = { x: xy(this.s.x), y: xy(this.s.y) + 5, time: this.clock };
        this.s.x = m.x;
        this.s.y = m.y;
        this.hooks.step(this.tiles.get(key(m.x, m.y)) || null);
        this.hooks.change();
        if (!this.events || this.paused) return;
      }
      const pending = this.pending;
      this.pending = null;
      if (pending?.tap) this.plan(pending.tap);
      if (pending?.act) return this.interact();
      const dir = pending?.dir || this.held || keys[Array.from(this.pressed).pop()];
      if (dir) return this.walk(dir);
      if (!this.route) return;
      const { steps, interact } = this.route;
      if (steps.length) return this.walk(steps.shift());
      this.route = null;
      if (interact) this.interact(interact);
    }

    // A tap can target a sign, the object it points to, or a walkable square.
    tap(e) {
      if (this.paused || e.button !== 0) return;
      this.canvas.focus({ preventScroll: true });
      const r = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) * this.canvas.width) / r.width;
      const py = ((e.clientY - r.top) * this.canvas.height) / r.height;
      let x = Math.floor(px / SIZE),
        y = Math.floor(py / SIZE);
      const marker = this.markers.find((m) => px >= m.x && px < m.x + m.w && py >= m.y && py < m.y + m.h);
      const occupied = this.blockAt(x, y) !== -1;
      let obj = occupied ? null : marker?.obj || this.tiles.get(key(x, y));
      if (obj?.kind === 'lighthouse') obj = this.objects.find((o) => o.to === 'beacon');
      if (!obj && !occupied) {
        // Account for the part of an NPC sprite above the physical tile.
        const nearby = this.tiles.get(key(x, y + 1));
        if (nearby && !building(nearby) && !floor(nearby) && py % SIZE >= 10) obj = nearby;
        if (!obj) {
          const boat = this.objects.find((o) => o.kind === 'boat');
          if (boat && Math.abs(px - xy(boat.x)) <= 13 && py >= xy(boat.y) - 20 && py <= xy(boat.y) + 7) obj = boat;
          const tower = this.objects.find((o) => o.kind === 'lighthouse');
          if (tower && Math.abs(px - xy(tower.x)) <= 12 && py >= xy(tower.y) - 54 && py < xy(tower.y)) {
            obj = this.objects.find((o) => o.to === 'beacon');
          }
        }
      }
      this.clearInput();
      this.pending = { tap: obj || { x, y } };
    }
    plan(target) {
      const s = this.s;
      if (same(s, target)) {
        // A switch fires only on entering the tile, never on repeated taps.
        if (target.kind === 'pad') return;
        if (target.kind === 'exit') this.hooks.step(target);
        else this.interact();
        return;
      }
      if (target.kind === 'house') {
        const door = { x: target.x, y: target.y + 1 };
        const steps = this.search(door, false, true) || this.search(target, true, true);
        if (!steps) return this.bump(target);
        this.route = { steps, target, interact: target };
        return;
      }
      const box = this.blockAt(target.x, target.y) !== -1;
      if (box && distance(s, target) === 1) {
        this.walk(face(target.x - s.x, target.y - s.y));
        return;
      }
      const approach = box || (target.kind && !floor(target));
      if (!approach && !this.open(target.x, target.y)) return this.bump(target);
      // Prefer a route that won't accidentally step on another puzzle switch.
      const steps = this.search(target, approach, true) || this.search(target, approach, false);
      if (!steps) return this.bump(target);
      this.route = { steps, target, interact: approach && !box ? target : null };
      this.pulse = { ...target, time: this.clock };
    }
    search(target, approach, avoidPads) {
      const root = { x: this.s.x, y: this.s.y },
        queue = [root];
      const seen = new Set([key(root.x, root.y)]);
      for (let i = 0; i < queue.length; i++) {
        let point = queue[i];
        const reached =
          target.kind === 'house'
            ? Object.values(directions).some(
                ([dx, dy]) => this.tiles.get(key(point.x + dx, point.y + dy)) === target,
              )
            : distance(point, target) === (approach ? 1 : 0);
        if (reached) {
          const steps = [];
          while (point.prev) {
            steps.push(point.dir);
            point = point.prev;
          }
          return steps.reverse();
        }
        for (const [dir, [dx, dy]] of Object.entries(directions)) {
          const x = point.x + dx,
            y = point.y + dy,
            n = key(x, y);
          if (seen.has(n) || !this.open(x, y)) continue;
          const obj = this.tiles.get(n);
          if (obj && !same(obj, target) && (avoidPads || obj.kind === 'exit')) continue;
          queue.push({ x, y, dir, prev: point });
          seen.add(n);
        }
      }
      return null;
    }

    // The terrain is immutable. All interactive actors and trail hints are composited above it.
    paint() {
      const g = this.ctx,
        s = this.s,
        hooks = this.hooks;
      const motion = hooks.motion?.() !== false;
      const t = motion ? this.clock / 1000 : 0;
      const m = this.move;
      const dx = m && motion ? Math.round((m.dx * SIZE * m.elapsed) / m.duration) : 0;
      const dy = m && motion ? Math.round((m.dy * SIZE * m.elapsed) / m.duration) : 0;
      const px = xy(s.x) + dx,
        py = xy(s.y) + dy;
      g.drawImage(this.base, 0, 0);
      window.Terrain.animate(g, this.area, t, motion);
      this.markers = [];
      const actors = [],
        labels = [];
      for (const obj of this.objects) {
        const x = xy(obj.x),
          y = xy(obj.y);
        const active = !!hooks.active(obj);
        if (obj.kind === 'exit') this.exit(x, y, obj.entry, active);
        else if (obj.kind === 'pad') window.Sprites.draw(g, obj.kind, x, y, { t, active });
        else actors.push({ kind: obj.kind, x, y, active });
        const text = hooks.labels(obj);
        if (text) labels.push({ obj, text, active, x, y });
      }
      this.boxes.forEach((obj, index) => {
        const [x, y] = s.blocks[index];
        actors.push({
          kind: 'block',
          x: xy(x) + (m?.box === index ? dx : 0),
          y: xy(y) + (m?.box === index ? dy : 0),
          active: this.tiles.get(key(x, y))?.kind === 'pad',
        });
      });
      if (this.route) {
        let x = m?.x ?? s.x,
          y = m?.y ?? s.y;
        for (const dir of this.route.steps) {
          const [a, b] = directions[dir];
          x += a;
          y += b;
          g.fillStyle = '#11345599';
          g.fillRect(xy(x) - 2, xy(y) - 2, 5, 5);
          g.fillStyle = '#fffbd2';
          g.fillRect(xy(x) - 1, xy(y) - 1, 3, 3);
        }
      }
      actors.sort((a, b) => a.y - b.y);
      for (const actor of actors) {
        window.Sprites.draw(g, actor.kind, actor.x, actor.y, { t, active: actor.active });
      }
      if (this.route || (this.pulse && this.clock - this.pulse.time < 320)) {
        const target = this.route?.target || this.pulse;
        this.reticle(xy(target.x), xy(target.y), target.bad, t);
      }
      if (motion && this.dust && this.clock - this.dust.time < 145) {
        const r = Math.floor((this.clock - this.dust.time) / 35);
        g.fillStyle = '#fff4c3bd';
        g.fillRect(this.dust.x + r + 1, this.dust.y - r, 2, 1);
        g.fillRect(this.dust.x - r - 2, this.dust.y - r + 1, 1, 2);
      }
      window.Sprites.draw(g, 'hero', px, py, { t, dir: s.dir, walk: !!m && motion });
      for (const label of labels) this.badge(label, t, px, py);
    }
    exit(x, y, [ex, ey], active) {
      const g = this.ctx;
      g.save();
      g.translate(x, y);
      const angle = Math.atan2(y - xy(ey), x - xy(ex));
      g.rotate(angle);
      g.fillStyle = '#142a49';
      g.fillRect(-7, -4, 11, 9);
      g.fillRect(-1, -7, 4, 15);
      for (let k = 0; k < 5; k++) g.fillRect(3 + k, k - 6, 1, 13 - 2 * k);
      g.fillStyle = active ? '#65f9c4' : '#ffca43';
      g.fillRect(-5, -2, 7, 5);
      for (let k = 0; k < 5; k++) g.fillRect(1 + k, k - 4, 1, 9 - 2 * k);
      g.fillStyle = '#fff9d7';
      g.fillRect(-5, -2, 6, 1);
      g.restore();
    }
    reticle(x, y, bad, t) {
      const g = this.ctx;
      const size = 9 + Math.round(Math.sin(t * 9));
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const a = x + i * size,
            b = y + j * size;
          g.fillStyle = '#102239';
          g.fillRect(a - (i > 0 ? 5 : 1), b - 1, 7, 4);
          g.fillRect(a - 1, b - (j > 0 ? 5 : 1), 4, 7);
          g.fillStyle = bad ? '#ff6c5c' : '#fff78d';
          g.fillRect(a - (i > 0 ? 4 : 0), b, 5, 2);
          g.fillRect(a, b - (j > 0 ? 4 : 0), 2, 5);
        }
    }
    badge({ obj, text, x, y, active }, t, px, py) {
      const g = this.ctx;
      const exit = obj.kind === 'exit';
      const bob = exit ? 0 : Math.round(Math.sin(t * 3 + obj.x) * 1.2);
      g.font = /[\u3400-\u9fff]/u.test(text)
        ? '12px SimSun,"Microsoft YaHei",sans-serif'
        : 'bold 11px system-ui,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const w = Math.max(15, Math.ceil(g.measureText(text).width) + 9),
        h = 17;
      const left = Math.max(2, Math.min(this.canvas.width - w - 2, x - Math.floor(w / 2)));
      const height = { exit: 11, pad: 11, beacon: 34, boat: 24, house: 38 }[obj.kind] || 21;
      let top = Math.max(1, y - height - h + bob);
      if (obj.to === 'beacon') top = y - 89;
      const near = px > left - 6 && px < left + w + 6 && py > top - 6 && py < top + h + 13;
      if (
        this.boxes.length &&
        this.s.blocks.some(
          ([a, b]) => xy(a) > left - 8 && xy(a) < left + w + 8 && xy(b) > top - 8 && xy(b) < top + h + 12,
        )
      )
        return;
      // Never hide the player when they pass behind an NPC or destination marker.
      if (near) {
        if (obj.kind === 'house') return;
        top = y + 11;
        if (top + h >= this.canvas.height || (py > top - 6 && py < top + h + 13)) return;
      }
      this.markers.push({ x: left, y: top, w, h, obj });
      const ink = '#12223c';
      const color = exit ? ink : active ? '#8bffd7' : text === '!' ? '#ffda48' : '#fff4ce';
      g.fillStyle = ink;
      g.fillRect(left + 2, top, w - 4, h);
      g.fillRect(left, top + 2, w, h - 4);
      g.fillRect(left + 1, top + 1, w - 2, h - 2);
      if (top < y) {
        g.fillRect(x - 3, top + h, 7, 1);
        g.fillRect(x - 2, top + h + 1, 5, 1);
        g.fillRect(x - 1, top + h + 2, 3, 1);
      }
      g.fillStyle = exit ? '#fff6ca' : color;
      g.fillRect(left + 2, top + 1, w - 4, h - 2);
      g.fillRect(left + 1, top + 2, w - 2, h - 4);
      if (exit) {
        g.fillStyle = ink;
        g.fillRect(left + 2, top + 2, w - 4, h - 4);
      }
      g.fillStyle = exit ? '#fff9da' : ink;
      g.fillText(text, left + Math.floor(w / 2), top + 9);
    }
  };
})();
