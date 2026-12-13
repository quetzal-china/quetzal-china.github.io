// Grid simulation is independent of animation: only completed steps change the save.
(() => {
  'use strict';
  const W = 32,
    H = 18,
    SIZE = 16;
  const MAX_STEP_CARRY = 1000 / 60;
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
  const pickups = new Set(['parcel', 'shell', 'bottle', 'sprout', 'shard']);
  // The gangway is on an existing water tile. No saved position or land route is displaced.
  const ferry = { id: 'moonwake', kind: 'ferry', x: 23, y: 15, dx: 26, dy: 18 };
  const lunch = { id: 'lunch', kind: 'lunch', x: 12, y: 16 };
  const floor = (o) => o.kind === 'pad' || o.kind === 'exit' || pickups.has(o.kind);
  const building = (o) => o.kind === 'house' || o.kind === 'lighthouse';
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const cursorFor = (obj) => {
    if (obj.kind === 'block') return 'push';
    if (obj.kind === 'exit' || obj.kind === 'boat' || obj === ferry) return 'travel';
    if (['otter', 'owl', 'fox', 'tortoise', 'gull'].includes(obj.kind)) return 'talk';
    return obj.kind ? 'inspect' : 'walk';
  };
  const cues = {
    talk: ['交谈', 'Talk'],
    inspect: ['查看', 'Inspect'],
    travel: ['前往', 'Travel'],
    push: ['推石块', 'Push the stone'],
    collect: ['拾取', 'Pick up'],
    ferry: ['乘渡船前往月栖湾', 'Board the ferry to Moonwake Bay'],
    lunch: ['放出午餐号', 'Launch Little Lunch'],
  };

  // Bellport's little packet steamer. All distances here are in native canvas pixels.
  function drawFerry(g, t, repairs, focused) {
    const ink = '#132747',
      cream = '#fff6ce',
      amber = '#ffb135',
      teal = '#07aa8a';
    const lit = ['night', 'sunset'].includes(document.documentElement.dataset.sky);
    const rect = (color, x, y, w = 1, h = 1) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    g.save();
    g.translate(xy(ferry.x), xy(ferry.y));
    // Fixed timber jetty and brass mooring posts.
    rect('#075c7d99', -11, -3, 23, 19);
    rect(ink, -9, -9, 18, 24);
    for (let j = -8; j < 11; j += 4) {
      rect('#8b4529', -8, j, 16, 4);
      rect('#d88046', -8, j, 16, 3);
      rect('#ffc474', -7, j, 14);
      rect('#6f3c32', j % 8 ? -7 : 2, j + 2, 5);
    }
    for (const x of [-11, 7]) {
      for (const y of [-11, 4]) {
        rect(ink, x, y, 5, 8);
        rect('#914833', x + 1, y + 1, 3, 6);
        rect('#ffcd79', x + 1, y + 1, 3, 2);
        rect(cream, x + 1, y + 4, 3);
      }
    }

    // The waterline, reflected light and hull move independently of the pier.
    g.translate(ferry.dx, ferry.dy);
    const ripple = Math.round(Math.sin(t * 2.5) * 2);
    rect('#133b61a6', -23, 10, 44, 4);
    rect('#00698d99', -18, 14, 34, 2);
    for (const x of [-26, 19]) {
      rect('#b5fffd', x + ripple, 10, 9);
      rect('#7dece6', x - ripple, 13, 5);
      if (lit) rect('#ffda5e', x + ripple + 1, 15, 4);
    }
    g.translate(0, Math.round(Math.sin(t * 2.5)));
    // Tapered hull, white strake, gold rail and teal keel.
    const hull = [ink, amber, cream, cream, '#dfa054', ink, teal, teal, '#05646b', ink, ink];
    hull.forEach((color, i) => {
      const left = -27 + Math.floor(i * 0.7);
      rect(ink, left - 1, i, 30 - i - left);
      rect(color, left, i, 28 - i - left);
    });
    for (const x of [-8, 0, 8, 16]) {
      rect(ink, x, 2, 3, 2);
      rect('#488fa4', x + 1, 2);
    }
    // Chimney, mast and the pennant line. One extra pennant per repair.
    rect(ink, -15, -22, 7, 12);
    rect('#be3744', -14, -21, 5, 8);
    rect('#ffaf64', -14, -21, 2, 8);
    rect(ink, -16, -25, 9, 3);
    rect(cream, -15, -24, 7);
    for (let i = 0; i < 2; i++) {
      const phase = (i * 0.5 + t * 0.46) % 1;
      const x = -12 - Math.round(phase * 9);
      const y = -27 - Math.round(phase * 8);
      const r = 1 + Math.round(phase * 2);
      g.globalAlpha = 1 - phase;
      rect('#92cae8', x - r, y, r * 2 + 1, 2);
      rect('#fffef4', x - r, y - 1, r * 2 + 1, 2);
      rect('#fffef4', x - 1, y - 2, r + 1);
    }
    g.globalAlpha = 1;
    rect(ink, 11, -26, 2, 14);
    rect(amber, 11, -26);
    rect(ink, -23, -21, 2, 21);
    for (let i = 0; i <= 34; i++) rect(ink, i - 22, -21 - Math.floor((i * i) / 345));
    const flutter = Math.round(Math.sin(t * 5));
    rect(ink, 13, -24, 8, 5);
    rect('#ff5053', 13, -23, 7, 3);
    rect(cream, 14, -23, 2);
    rect(ink, 20, -23 + flutter, 3, 4);
    rect('#e4344c', 20, -22 + flutter, 2, 2);
    const flags = ['#ffd127', '#fa5560', '#68f3dc', '#ffbc49'];
    for (let n = 0; n < repairs; n++) {
      const x = n * 6 - 10;
      const y = -21 - Math.floor((x + 23) ** 2 / 345);
      rect(ink, x, y, 5, 4);
      rect(flags[n], x + 1, y + 1, 3, 2);
      rect(flags[n], x + 2, y + 3, 1, 2);
    }
    // Wheelhouse with a stepped jade roof and light in the panes at dusk.
    rect(ink, -17, -14, 34, 14);
    rect(cream, -16, -12, 32, 12);
    rect(ink, -20, -14, 40, 4);
    rect(ink, -17, -16, 34, 3);
    rect('#80f4bf', -16, -15, 32);
    rect(teal, -18, -14, 36, 2);
    rect('#096572', -19, -12, 38);
    for (let x = -14; x < 15; x += 6) {
      rect(ink, x, -9, 5, 7);
      rect(lit ? '#ff9146' : '#3a8cd4', x + 1, -8, 3, 5);
      rect(lit ? '#ffe765' : '#6de3ff', x + 1, -8, 3, 3);
      rect('#fff9d1', x + 1, -8, 1, 2);
    }
    // Life ring and twin lanterns.
    rect(ink, -20, -2, 9, 5);
    rect(ink, -18, -4, 5, 9);
    rect(ink, -19, -3, 7, 7);
    rect('#e73f47', -19, -2, 7, 5);
    rect('#e73f47', -18, -3, 5, 7);
    rect(cream, -17, -3, 3, 7);
    rect(cream, -19, -1, 7, 3);
    rect(ink, -17, -1, 3, 3);
    for (const x of [-24, 23]) {
      rect(ink, x, -8, 2, 9);
      rect(ink, x - 2, -10, 6, 6);
      rect(amber, x - 1, -9, 4, 4);
      if (lit || focused) {
        rect('#ffbe2536', x - 6, -13, 14, 12);
        rect('#ffdb5d5c', x - 4, -11, 10, 8);
      }
      rect(lit || focused ? '#ffffcd' : '#ffe170', x, -9, 2, 3);
    }
    g.restore();
  }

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
      this.labelWidths = new Map();
      this.pressed = new Set();
      this.clock = 0;
      this.paused = false;
      this.frame = (time) => {
        this.raf = null;
        if (!this.active()) return;
        const motion = this.hooks.motion?.() !== false;
        const moving = this.move;
        // Use the display clock continuously. A long browser stall must not jump
        // the hero across the screen. Reduced motion uses timed whole-tile steps.
        const elapsed = Math.max(0, time - (this.lastFrame ?? time));
        const dt = motion ? Math.min(60, elapsed) : elapsed;
        this.lastFrame = time;
        this.clock += dt;
        this.inFrame = true;
        if (moving || this.pending || this.route || this.held || this.pressed.size) this.advance(dt);
        this.inFrame = false;
        // A step can synchronously change the map, open a dialog or end the game.
        if (!this.active()) return;
        if (moving && this.move && this.move !== moving) {
          // Carry fractional frame time across tile boundaries, never a backlog after a stall.
          this.move.elapsed = Math.min(MAX_STEP_CARRY, Math.max(0, moving.elapsed - moving.duration));
        }
        if (motion || !moving || this.move !== moving || this.lastMotion !== motion) this.paint();
        this.schedule();
      };
    }
    active() {
      return !!this.events && !this.paused && !document.hidden;
    }
    stopFrames() {
      if (this.raf != null) cancelAnimationFrame(this.raf);
      clearTimeout(this.timer);
      this.raf = this.timer = this.lastFrame = null;
    }
    // Coalesce input into the next frame, interrupting any reduced-motion delay.
    queue(delay = 0) {
      if (!this.active() || this.inFrame || this.raf != null) return;
      clearTimeout(this.timer);
      this.timer = null;
      if (delay > 1) this.timer = setTimeout(() => this.queue(), delay);
      else this.raf = requestAnimationFrame(this.frame);
    }
    schedule() {
      if (!this.active()) return;
      // Use the same native rAF cadence for idle scenery, input and movement.
      // Only a player who opts out of motion can sleep between discrete updates.
      if (this.lastMotion) this.queue();
      else if (this.move) this.queue(this.move.duration - this.move.elapsed - 6);
      else if (this.pending || this.route || this.held || this.pressed.size) this.queue();
      else if (this.pulse && this.clock - this.pulse.time < 320) {
        this.queue(320 - (this.clock - this.pulse.time));
      }
    }
    start() {
      if (this.events) return;
      this.paused = false;
      this.events = new AbortController();
      const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: this.events.signal });
      listen(window, 'keydown', (e) => {
        if (
          !this.active() ||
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
      listen(document, 'visibilitychange', () => {
        this.clearInput();
        this.stopFrames();
        this.queue();
      });
      listen(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => this.queue());
      // A deferred sky can finish loading after the map has gone to sleep. Update the
      // ferry lamps and localized markers once, without polling for site changes.
      const appearance = new MutationObserver(() => this.queue());
      appearance.observe(document.documentElement, { attributeFilter: ['data-sky', 'lang', 'class'] });
      this.events.signal.addEventListener('abort', () => appearance.disconnect(), { once: true });
      listen(this.canvas, 'pointermove', (e) => this.hover(e));
      listen(this.canvas, 'pointerdown', () => this.clearHover());
      listen(this.canvas, 'pointerleave', () => this.clearHover());
      listen(this.canvas, 'pointercancel', () => this.clearHover());
      listen(this.canvas, 'click', (e) => this.tap(e));
      // Accessible equivalent of the contextual highlights. Keep it out of the canvas layout.
      const status = (this.status = document.createElement('span'));
      status.setAttribute('role', 'status');
      status.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      this.canvas.after(status);
      listen(this.canvas, 'focus', () => this.describe());
      this.refresh();
    }
    destroy() {
      this.events?.abort();
      this.events = null;
      this.stopFrames();
      this.clearInput();
      this.status?.remove();
      this.move = null;
      this.cache.clear();
      this.labelWidths.clear();
    }
    clearHover() {
      if (this.preview) this.queue();
      this.preview = null;
      if (this.canvas.hasAttribute('data-cursor')) delete this.canvas.dataset.cursor;
    }
    clearInput() {
      this.clearHover();
      this.pressed.clear();
      this.route = this.pending = this.held = null;
    }
    pause(value) {
      if (!this.events || value === this.paused) return;
      const hadTrail = this.preview || this.route;
      this.paused = value;
      this.clearInput();
      this.stopFrames();
      if (value && this.status) this.status.textContent = '';
      if (this.active()) {
        this.describe();
        this.queue();
      } else if (value && hadTrail && !document.hidden) this.paint();
    }
    refresh() {
      this.clearInput();
      // A portal can swap maps in the middle of advance(). Keep the current
      // clock there so the first frame in the new area isn't repeated.
      if (!this.inFrame) this.stopFrames();
      this.move = this.pulse = this.dust = this.pickupFlash = null;
      this.launchAt = null;
      this.lunchX = null;
      this.area = window.Isles[this.s.area];
      this.finds = this.hooks.secrets?.(this.area.id) || [];
      if (!this.cache.has(this.area.id)) this.cache.set(this.area.id, window.Terrain.build(this.area));
      this.base = this.cache.get(this.area.id);
      this.boxes = this.area.objects.filter((o) => o.kind === 'block');
      this.objects = this.area.objects.filter((o) => o.kind !== 'block');
      const landmark = window.Coast?.sites[this.area.id];
      if (landmark && !'.,:=+*_'.includes(this.area.rows[landmark.y][landmark.x])) this.objects.push(landmark);
      this.tiles = new Map();
      for (const obj of this.objects) {
        const size = building(obj) ? 1 : 0;
        for (let x = obj.x - size; x <= obj.x + size; x++) {
          for (let y = obj.y - size * 2; y <= obj.y; y++) this.tiles.set(key(x, y), obj);
        }
      }
      this.hasFerry = this.area.id === 'harbor' && typeof this.hooks.bay === 'function';
      if (this.hasFerry) this.tiles.set(key(ferry.x, ferry.y), ferry);
      if (this.boxes.length && !this.s.blocks) this.s.blocks = this.defaultBlocks();
      this.follower = null;
      this.describe();
      if (this.active() && !this.inFrame) {
        this.paint();
        this.schedule();
      }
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
    secretAt(x, y) {
      return this.finds.find((o) => o.x === x && o.y === y);
    }
    open(x, y) {
      if (x < 0 || x >= W || y < 0 || y >= H || !'.,:=+*_'.includes(this.area.rows[y][x])) return false;
      const obj = this.tiles.get(key(x, y));
      return (!obj || floor(obj)) && this.blockAt(x, y) < 0;
    }
    steer(dir) {
      if (!this.active() || (dir && !Object.hasOwn(directions, dir))) return;
      this.held = dir;
      if (dir) this.command(dir);
    }
    command(dir) {
      this.clearHover();
      this.route = null;
      // Preserve a short tap between frames, including when another step is in flight.
      this.pending = { dir };
      this.queue();
    }
    act() {
      if (!this.active()) return;
      this.clearHover();
      this.route = null;
      this.pending = { act: true };
      this.queue();
    }
    adjacentTarget(obj) {
      const s = this.s;
      // Query the occupied grid, not just the anchor tile of a large building.
      const adjacent = [];
      for (const [dir, [dx, dy]] of Object.entries(directions)) {
        const x = s.x + dx,
          y = s.y + dy;
        const neighbor =
          this.tiles.get(key(x, y)) ||
          this.secretAt(x, y) ||
          (this.lunchX && x === lunch.x && y === lunch.y ? lunch : null);
        if (!neighbor || neighbor.kind === 'lighthouse' || this.blockAt(x, y) !== -1) continue;
        if (!obj || obj === neighbor) adjacent.push({ dir, neighbor });
      }
      return (
        adjacent.find((a) => a.dir === s.dir) ||
        adjacent.find((a) => !floor(a.neighbor)) ||
        adjacent.find((a) => pickups.has(a.neighbor.kind)) ||
        adjacent[0]
      );
    }
    describe() {
      if (!this.area || !this.status || this.paused || document.activeElement !== this.canvas) return;
      const target = this.adjacentTarget();
      let text = '';
      if (target) {
        const { neighbor, dir } = target;
        const en = document.documentElement.lang.startsWith('en');
        const action =
          neighbor === ferry || neighbor === lunch
            ? neighbor.kind
            : pickups.has(neighbor.kind)
              ? 'collect'
              : cursorFor(neighbor);
        const dirName = en ? dir : { up: '上', down: '下', left: '左', right: '右' }[dir];
        text = dirName + ' · E · ' + cues[action][en ? 1 : 0];
      }
      if (this.status.textContent !== text) this.status.textContent = text;
    }
    interact(obj) {
      const s = this.s;
      const target = this.adjacentTarget(obj);
      if (!target) return this.bump(s);
      s.dir = target.dir;
      if (target.neighbor === ferry) return this.hooks.bay();
      if (target.neighbor === lunch) return this.castOff();
      if (target.neighbor.kind === 'coast')
        return window.Coast.open(target.neighbor, !!this.s.bag[target.neighbor.relic]);
      if (floor(target.neighbor)) this.walk(s.dir);
      else this.hooks.interact(target.neighbor);
    }
    castOff() {
      this.launchAt = this.clock;
      const ui = window.site;
      if (ui) {
        ui.chime('step');
        ui.toast(
          ui.t(
            '栗子：「午餐号，开船！小心别把芝麻饼打湿啦。」',
            'Pip: “Off you go, Little Lunch! Keep the sesame cake dry!”',
          ),
        );
      }
    }
    bump(point) {
      this.clearInput();
      this.describe();
      this.pulse = { x: point.x, y: point.y, time: this.clock, bad: true };
      this.hooks.blocked?.();
    }
    walk(dir) {
      const s = this.s,
        [dx, dy] = directions[dir];
      this.clearHover();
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
        this.dust = {
          x: xy(this.s.x),
          y: xy(this.s.y) + 5,
          time: this.clock,
          ground: this.area.rows[this.s.y][this.s.x],
        };
        this.follower = { x: this.s.x, y: this.s.y, dir: this.s.dir };
        this.s.x = m.x;
        this.s.y = m.y;
        const tile = this.tiles.get(key(m.x, m.y));
        const secret = !tile && this.secretAt(m.x, m.y);
        if (secret) {
          this.pickupFlash = { x: xy(m.x), y: xy(m.y), time: this.clock };
          this.hooks.discover?.(secret);
        } else this.hooks.step(tile || null);
        this.hooks.change();
        if (!this.events || this.paused) return;
        this.describe();
      }
      const pending = this.pending;
      this.pending = null;
      if (pending?.tap) this.plan(pending.tap);
      if (pending?.act) return this.interact();
      const dir = pending?.dir || this.held || (this.pressed.size && keys[Array.from(this.pressed).pop()]);
      if (dir) return this.walk(dir);
      if (!this.route) return;
      const { steps, interact } = this.route;
      if (steps.length) return this.walk(steps.shift());
      this.route = null;
      if (interact) this.interact(interact);
    }

    // Use identical hit testing and pathfinding for mouse previews and taps.
    targetAt(e) {
      const r = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) * this.canvas.width) / r.width;
      const py = ((e.clientY - r.top) * this.canvas.height) / r.height;
      const x = Math.floor(px / SIZE),
        y = Math.floor(py / SIZE);
      if (
        this.hasFerry &&
        px >= xy(ferry.x) - 11 &&
        px < xy(ferry.x) + ferry.dx + 30 &&
        py >= xy(ferry.y) - 8 &&
        py < xy(ferry.y) + ferry.dy + 15
      )
        return ferry;
      if (this.lunchX && px >= 192 && Math.abs(px - this.lunchX) <= 15 && py >= 255 && py <= 281) return lunch;
      if (this.blockAt(x, y) !== -1) return { x, y, kind: 'block' };
      const marker = this.markers.find((m) => px >= m.x && px < m.x + m.w && py >= m.y && py < m.y + m.h);
      let obj = marker?.obj || this.tiles.get(key(x, y)) || this.secretAt(x, y);
      if (obj?.kind === 'lighthouse') obj = this.objects.find((o) => o.to === 'beacon');
      if (!obj) {
        // Account for the part of an NPC sprite above the physical tile.
        const nearby = this.tiles.get(key(x, y + 1));
        if (nearby && !building(nearby) && !floor(nearby) && py % SIZE >= 10) obj = nearby;
        if (!obj) {
          const boat = this.objects.find((o) => o.kind === 'boat');
          if (boat && Math.abs(px - xy(boat.x)) <= 13 && py >= xy(boat.y) - 20 && py <= xy(boat.y) + 7)
            obj = boat;
          const tower = this.objects.find((o) => o.kind === 'lighthouse');
          if (tower && Math.abs(px - xy(tower.x)) <= 12 && py >= xy(tower.y) - 54 && py < xy(tower.y)) {
            obj = this.objects.find((o) => o.to === 'beacon');
          }
        }
      }
      return obj || { x, y };
    }
    hover(e) {
      if (!this.active() || e.pointerType === 'touch' || e.buttons || this.move || this.pending || this.route) {
        this.clearHover();
        return;
      }
      const target = this.targetAt(e);
      const last = this.preview?.target;
      if (last && same(last, target) && last.kind === target.kind) return;
      if (same(this.s, target) || (this.s.done.ruins && target.kind === 'block')) return this.clearHover();
      const route = this.routeTo(target);
      if (!route) return this.clearHover();
      this.preview = route;
      const cursor = cursorFor(target);
      if (this.canvas.dataset.cursor !== cursor) this.canvas.dataset.cursor = cursor;
      this.queue();
    }
    tap(e) {
      if (!this.active() || e.button !== 0) return;
      this.canvas.focus({ preventScroll: true });
      const target = this.targetAt(e);
      this.clearInput();
      // The pier is also a map shortcut. A direct tap needn't walk the hero across the port.
      if (target === ferry) return this.hooks.bay();
      if (target === lunch) return this.castOff();
      // Tapping the square already being entered stops there. Do not reinterpret it
      // as a tap on the hero and accidentally talk to a neighboring character.
      if (this.move && same(this.move, target)) return;
      this.pending = { tap: target.kind === 'block' ? { x: target.x, y: target.y } : target };
      this.queue();
    }
    plan(target) {
      const s = this.s;
      if (same(s, target)) {
        // A switch fires only on entering the tile, never on repeated taps.
        if (target.kind === 'pad' || pickups.has(target.kind)) return;
        if (target.kind === 'exit') this.hooks.step(target);
        else this.interact();
        return;
      }
      if (this.blockAt(target.x, target.y) !== -1 && distance(s, target) === 1) {
        this.walk(face(target.x - s.x, target.y - s.y));
        return;
      }
      this.route = this.routeTo(target);
      if (!this.route) return this.bump(target);
      this.pulse = { ...target, time: this.clock };
    }
    routeTo(target) {
      if (target === ferry || target === lunch) return { target, steps: [] };
      if (target.kind === 'house') {
        const door = { x: target.x, y: target.y + 1 };
        const steps = this.search(door, false, true) || this.search(target, true, true);
        return steps && { steps, target, interact: target };
      }
      const box = this.blockAt(target.x, target.y) !== -1;
      const approach = box || (target.kind && !floor(target));
      if (!approach && !this.open(target.x, target.y)) return null;
      // Prefer a route that won't accidentally step on another puzzle switch.
      const steps = this.search(target, approach, true) || this.search(target, approach, false);
      return steps && { steps, target, interact: approach && !box ? target : null };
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

    // Follow the last completed step, including corners, without blocking or activating a tile.
    drawFollower(t, motion) {
      const kind = this.hooks.companion?.();
      if (!kind || !window.FieldArt) return;
      const s = this.s;
      if (!this.follower) {
        const [dx, dy] = directions[s.dir] || directions.down;
        const options = [[-dx, -dy], ...Object.values(directions)];
        const spot = options.find(([a, b]) => {
          const x = s.x + a,
            y = s.y + b;
          return this.open(x, y) && !this.tiles.has(key(x, y)) && !this.secretAt(x, y);
        });
        if (!spot) return;
        this.follower = { x: s.x + spot[0], y: s.y + spot[1], dir: face(-spot[0], -spot[1]) };
      }
      const p = this.follower;
      const part = this.move && motion ? Math.max(0, (this.move.elapsed / this.move.duration - 0.2) / 0.8) : 0;
      const x = Math.round(xy(p.x) + (s.x - p.x) * SIZE * part);
      // Quill's crest reaches above the tile. Leave a little room behind it on southbound steps.
      const gap = p.dir === 'down' ? 7 : 0;
      const nextGap = this.move?.dy === 1 ? 7 : 0;
      const y = Math.max(8, Math.round(xy(p.y) - gap + ((s.y - p.y) * SIZE + gap - nextGap) * part));
      window.FieldArt.draw(this.ctx, kind, x, y, { t, dir: p.dir });
    }
    drawFinds(t, motion) {
      const g = this.ctx;
      if (window.FieldArt) {
        for (const item of this.finds) {
          if (!this.open(item.x, item.y)) continue;
          const x = xy(item.x),
            y = xy(item.y);
          window.FieldArt.draw(g, item.kind, x, y, { t, active: false });
        }
      }
      if (motion && this.pickupFlash) {
        const p = this.pickupFlash;
        const u = (this.clock - p.time) / 460;
        if (u >= 1) return;
        g.fillStyle = u < 0.6 ? '#fff8a3' : '#ffffff';
        for (let i = 0; i < 7; i++) {
          const a = (-Math.PI * i) / 6;
          const x = p.x + Math.round(Math.cos(a) * (10 + 10 * u));
          const y = p.y - 3 + Math.round(Math.sin(a) * (13 + 10 * u) - 8 * u);
          const r = u < 0.7 ? 1 : 0;
          g.fillRect(x - r, y, 2 * r + 1, 1);
          g.fillRect(x, y - r, 1, 2 * r + 1);
        }
      }
    }
    // The terrain is immutable. All interactive actors and trail hints are composited above it.
    paint() {
      const g = this.ctx,
        s = this.s,
        hooks = this.hooks;
      const motion = hooks.motion?.() !== false;
      this.lastMotion = motion;
      const t = motion ? this.clock / 1000 : 0;
      const m = this.move;
      const dx = m && motion ? Math.round((m.dx * SIZE * m.elapsed) / m.duration) : 0;
      const dy = m && motion ? Math.round((m.dy * SIZE * m.elapsed) / m.duration) : 0;
      const px = xy(s.x) + dx,
        py = xy(s.y) + dy;
      const weather = document.documentElement.dataset.sky || 'day';
      g.drawImage(window.Terrain.view(this.area, weather), 0, 0);
      window.Terrain.animate(g, this.area, t, motion, weather);
      this.markers = [];
      // One snapshot for artwork, hit-testing and label occlusion. Pickups never block paths.
      this.finds = hooks.secrets?.(this.area.id) || [];
      const actors = [],
        labels = [];
      if (this.hasFerry) {
        const repairs = this.hooks.repairs?.() ?? 0;
        drawFerry(g, t, repairs, this.preview?.target === ferry);
        labels.push({
          obj: ferry,
          text: document.documentElement.lang.startsWith('en') ? 'Moonwake' : '月栖湾',
          x: xy(ferry.x),
          y: xy(ferry.y) + ferry.dy,
          active: repairs === 4,
        });
      }
      for (const obj of this.objects) {
        const x = xy(obj.x),
          y = xy(obj.y);
        if (obj.kind === 'coast') {
          const ready = !!s.bag[obj.relic];
          window.Coast.mark(g, obj, x, y, t, ready, this.preview?.target === obj);
          labels.push({
            obj,
            text: obj.label[document.documentElement.lang.startsWith('en') ? 1 : 0],
            x,
            y,
            active: ready,
          });
          continue;
        }
        const active = !!hooks.active(obj);
        if (active && obj.kind === 'pad' && this.area.id === 'beacon') {
          // Inlaid rays carry each recovered signal from the seal back to the wick.
          const target = this.objects.find((o) => o.kind === 'beacon');
          const dx = xy(target.x) - x,
            dy = xy(target.y) - y;
          g.fillStyle = '#7bfdf1ac';
          g.fillRect(x, y, dx || 1, dy || 1);
          const f = (t * 0.55) % 1;
          g.fillStyle = '#fffbd3';
          g.fillRect(x + Math.round(dx * f) - 1, y + Math.round(dy * f) - 1, 3, 3);
        }
        if (obj.kind === 'exit') this.exit(x, y, obj.entry, active);
        else if (obj.kind === 'pad') window.Sprites.draw(g, obj.kind, x, y, { t, active });
        else
          actors.push({ kind: obj.kind, x, y, active: active || (obj.kind === 'house' && weather !== 'day') });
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
      const path = this.route || this.preview;
      if (path) {
        let x = m?.x ?? s.x,
          y = m?.y ?? s.y;
        const size = this.preview ? 2 : 3;
        for (const dir of path.steps) {
          const [a, b] = directions[dir];
          x += a;
          y += b;
          g.fillStyle = '#11345599';
          g.fillRect(xy(x) - 2, xy(y) - 2, size + 2, size + 2);
          g.fillStyle = this.preview ? '#c2ffff' : '#fffbd2';
          g.fillRect(xy(x) - 1, xy(y) - 1, size, size);
        }
      }
      this.drawFinds(t, motion);
      this.drawFollower(t, motion);
      actors.sort((a, b) => a.y - b.y);
      for (const actor of actors) {
        window.Sprites.draw(g, actor.kind, actor.x, actor.y, { t, active: actor.active });
      }
      if (this.area.id === 'harbor') {
        window.Sprites.harborLife(g, t, weather, !!s.done.beacon, px, py);
        window.Coast?.signs(g, s.bag, t);
        if (window.Coast && s.courier?.delivered?.beacon) {
          const progress =
            motion && this.launchAt !== null ? Math.min(1, (this.clock - this.launchAt) / 2500) : 0;
          const curve = Math.sin(progress * Math.PI);
          this.lunchX = 203 + Math.round(36 * curve);
          window.Coast.lunchbox(g, this.lunchX, 269 + Math.round(curve * 3), t, progress);
        }
      }
      if (path || (this.pulse && this.clock - this.pulse.time < 320)) {
        const target = path?.target || this.pulse;
        if (target === lunch) this.reticle(this.lunchX, 266, false, t, true);
        else if (target !== ferry) this.reticle(xy(target.x), xy(target.y), target.bad, t, !!this.preview);
      }
      if (motion && this.dust && this.clock - this.dust.time < 145) {
        const r = Math.floor((this.clock - this.dust.time) / 35);
        g.fillStyle = this.dust.ground === '*' ? '#fff57b' : '#fff4c3bd';
        g.fillRect(this.dust.x + r + 1, this.dust.y - r, 2, 1);
        g.fillRect(this.dust.x - r - 2, this.dust.y - r + 1, 1, 2);
        if (this.dust.ground === ',' || this.dust.ground === '=') {
          g.fillStyle = '#ffffe3c9';
          g.fillRect(this.dust.x - 5 - r, this.dust.y + 2, 3, 1);
          g.fillRect(this.dust.x + 3 + r, this.dust.y + 2, 3, 1);
        }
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
    reticle(x, y, bad, t, preview) {
      const g = this.ctx;
      const size = preview ? 8 : 9 + Math.round(Math.sin(t * 9));
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const a = x + i * size,
            b = y + j * size;
          g.fillStyle = '#102239';
          g.fillRect(a - (i > 0 ? 5 : 1), b - 1, 7, 4);
          g.fillRect(a - 1, b - (j > 0 ? 5 : 1), 4, 7);
          g.fillStyle = bad ? '#ff6c5c' : preview ? '#98ffff' : '#fff78d';
          g.fillRect(a - (i > 0 ? 4 : 0), b, 5, 2);
          g.fillRect(a, b - (j > 0 ? 4 : 0), 2, 5);
        }
    }
    badge({ obj, text, x, y, active }, t, px, py) {
      const g = this.ctx;
      const exit = obj.kind === 'exit';
      const focused = this.preview?.target === obj;
      const bob = exit || obj === ferry ? 0 : Math.round(Math.sin(t * 3 + obj.x) * 1.2);
      g.font = /[\u3400-\u9fff]/u.test(text)
        ? '12px SimSun,"Microsoft YaHei",sans-serif'
        : 'bold 11px system-ui,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      // Labels use a fixed font per script; their width only changes with the text.
      let w = this.labelWidths.get(text);
      if (w === undefined) {
        w = Math.max(15, Math.ceil(g.measureText(text).width) + 9);
        this.labelWidths.set(text, w);
      }
      const h = 17;
      const left =
        obj === ferry ? x - w - 20 : Math.max(2, Math.min(this.canvas.width - w - 2, x - Math.floor(w / 2)));
      const height = { exit: 11, pad: 11, beacon: 34, boat: 24, house: 38 }[obj.kind] || 21;
      let top = Math.max(1, y - height - h);
      if (obj === ferry) top = y - 8;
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
      if (
        this.finds.some(
          (o) => xy(o.x) > left - 8 && xy(o.x) < left + w + 8 && xy(o.y) > top - 8 && xy(o.y) < top + h + 11,
        )
      )
        return;
      // Keep a stable hitbox as the banner bobs by one pixel.
      this.markers.push({ x: left, y: top - 1, w, h: h + 2, obj });
      top = Math.max(1, top + bob);
      const ink = '#12223c';
      const color = focused
        ? '#9cfafa'
        : active
          ? '#8bffd7'
          : text === '!' || obj === ferry
            ? '#ffda48'
            : '#fff4ce';
      g.fillStyle = ink;
      g.fillRect(left + 2, top, w - 4, h);
      g.fillRect(left, top + 2, w, h - 4);
      g.fillRect(left + 1, top + 1, w - 2, h - 2);
      if (obj === ferry) {
        g.fillRect(left + w, y - 3, 1, 7);
        g.fillRect(left + w + 1, y - 2, 1, 5);
        g.fillRect(left + w + 2, y - 1, 1, 3);
      } else if (top < y) {
        g.fillRect(x - 3, top + h, 7, 1);
        g.fillRect(x - 2, top + h + 1, 5, 1);
        g.fillRect(x - 1, top + h + 2, 3, 1);
      }
      g.fillStyle = exit && !focused ? '#fff6ca' : color;
      g.fillRect(left + 2, top + 1, w - 4, h - 2);
      g.fillRect(left + 1, top + 2, w - 2, h - 4);
      if (exit && !focused) {
        g.fillStyle = ink;
        g.fillRect(left + 2, top + 2, w - 4, h - 4);
      }
      g.fillStyle = exit && !focused ? '#fff9da' : ink;
      g.fillText(text, left + Math.floor(w / 2), top + 9);
    }
  };
})();
