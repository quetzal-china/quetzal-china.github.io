// Version 1 also reads the original unversioned save1 slot. Only known fields
// cross the storage boundary. The caller supplies a fresh game, never a live save.
(() => {
  'use strict';
  const version = 1;
  const orders = { grove: [2, 1, 3], summit: [2, 3, 4, 1], beacon: [1, 3, 2] };
  const directions = ['up', 'down', 'left', 'right'];
  const record = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const has = (v, key) => Object.hasOwn(v, key);
  const valid = (n, min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(n) && n >= min && n <= max;
  const count = (n, max) => (valid(n, 0, max) ? n : 0);
  const list = (n, get) => Array.from({ length: n }, (_, i) => get(i));
  const flags = (raw, keys) => {
    const src = record(raw),
      result = {};
    for (const key of keys) if (has(src, key) && src[key] === true) result[key] = true;
    return result;
  };

  // A saved step is already complete: standing on an exit would retrigger travel.
  function floor(area, x, y) {
    if (!valid(y, 0, area.rows.length - 1) || !valid(x, 0, area.rows[y].length - 1)) return false;
    if (!'.,:=+*_'.includes(area.rows[y][x])) return false;
    return !area.objects.some((o) => {
      if (o.kind === 'block' || o.kind === 'pad') return false;
      if (o.kind === 'house' || o.kind === 'lighthouse') {
        return Math.abs(x - o.x) <= 1 && y <= o.y && y >= o.y - 2;
      }
      return x === o.x && y === o.y;
    });
  }

  function positions(state, src) {
    const { harbor, ruins } = window.Isles;
    const points = (kind) => ruins.objects.filter((o) => o.kind === kind).map((o) => [o.x, o.y]);
    const boxes = points('block'),
      pads = points('pad'),
      raw = src.blocks;
    const saved = [];
    if (Array.isArray(raw) && raw.length === boxes.length) {
      for (const point of raw) {
        if (!Array.isArray(point) || point.length !== 2 || !floor(ruins, point[0], point[1])) break;
        const [x, y] = point;
        if (saved.some(([a, b]) => x === a && y === b)) break;
        saved.push([x, y]);
      }
    }
    const intact = saved.length === boxes.length;
    const solved = intact && pads.every(([x, y]) => saved.some(([a, b]) => x === a && y === b));
    if (solved && !state.done.ruins) state.done.ruins = state.bag.lens = true;
    if (intact && (solved || !state.done.ruins)) state.blocks = saved;
    else if (src.area === 'ruins' || raw != null) state.blocks = state.done.ruins ? pads : boxes;

    const allowed =
      typeof src.area === 'string' &&
      has(window.Isles, src.area) &&
      (src.area !== 'beacon' || (state.done.grove && state.done.ruins && state.done.summit));
    const area = allowed ? window.Isles[src.area] : harbor;
    state.area = area.id;
    const occupied = (x, y) => area === ruins && state.blocks.some(([a, b]) => x === a && y === b);
    if (allowed && floor(area, src.x, src.y) && !occupied(src.x, src.y)) {
      state.x = src.x;
      state.y = src.y;
    } else {
      if (occupied(...area.spawn)) state.blocks = boxes;
      [state.x, state.y] = area.spawn;
    }
  }

  function progress(state, src) {
    const maps = Object.keys(window.Isles),
      islands = [...maps, 'voyage'];
    state.visited = flags(src.visited, islands);
    state.challenges = flags(src.challenges, islands);
    state.done = flags(src.done, ['grove', 'ruins', 'summit', 'beacon', 'voyage', 'fish']);
    state.bag = flags(src.bag, ['bell', 'lens', 'feather', 'boots', 'star', 'key', 'flower']);
    state.letters = flags(src.letters, maps);
    state.greeted = flags(src.greeted, Object.keys(window.Legend.cast));
    state.rumor = count(src.rumor);
    const hints = record(src.hints);
    for (const id of maps) {
      if (valid(hints[id], 0, window.Legend.hints[id].length - 1)) state.hints[id] = hints[id];
    }
    // Preserve only an uninterrupted correct prefix. A complete seal sequence
    // still requires touching the final lamp, unlike the two brazier puzzles.
    for (const [id, answer] of Object.entries(orders)) {
      const saved = record(src.seq)[id],
        seq = [];
      if (Array.isArray(saved)) {
        for (const n of answer) {
          if (saved[seq.length] !== n) break;
          seq.push(n);
        }
      }
      state.seq[id] = seq;
      if (id !== 'beacon' && !state.done[id] && seq.length === answer.length) {
        state.done[id] = true;
        state.bag[id === 'grove' ? 'bell' : 'feather'] = true;
      }
    }
    if (state.done.beacon) state.done.grove = state.done.summit = state.done.ruins = true;
    const mail = record(src.courier),
      routes = window.CourierRoutes.map((r) => r.id);
    const delivered = flags(mail.delivered, routes);
    const found = { ...flags(mail.found, routes), ...delivered };
    const unlocked = ['chick', 'crab', 'wisp'].slice(0, Math.ceil(Object.keys(delivered).length / 2));
    state.courier = { found, delivered, companion: unlocked.includes(mail.companion) ? mail.companion : '' };
  }

  function farmData(farm) {
    if (!Array.isArray(farm.plots) && !has(farm, 'day')) return {};
    let water = 4;
    const plots = list(8, (i) => {
      const bed = Array.isArray(farm.plots) && farm.plots[i];
      if (!bed || !['berry', 'flax'].includes(bed.kind)) return null;
      const age = count(bed.age, 3);
      const wet = bed.wet === true && age < 3 && water > 0;
      if (wet) water--;
      return { kind: bed.kind, age, wet };
    });
    return {
      day: count(farm.day) || 1,
      plots,
      seed: farm.seed === 'flax' ? 'flax' : 'berry',
      bonus: farm.bonus === true,
      milled: farm.milled === true,
      rare: farm.rare === true,
      bouquets: count(farm.bouquets),
    };
  }

  function marketData(market) {
    const fields = ['orders', 'talks', 'delivered'];
    if (![...fields, 'selected', 'sold', 'swaps'].some((key) => has(market, key))) return {};
    const out = { selected: count(market.selected, 2), sold: count(market.sold), swaps: count(market.swaps) };
    for (const key of fields) {
      const values = Array.isArray(market[key]) ? market[key] : [];
      out[key] = list(3, (i) => count(values[i], key === 'orders' ? 4 : undefined));
    }
    return out;
  }

  function cottageData(c, built, won) {
    const out = {};
    if (['day', 'sunset', 'night'].includes(c.sky)) out.sky = c.sky;
    if (valid(c.dye, 0, 2)) out.dye = c.dye;
    if (c.owned) out.owned = flags(c.owned, ['tree', 'chest', 'radio', 'scope', 'piano', 'aquarium']);
    if (c.placed && typeof c.placed === 'object' && !Array.isArray(c.placed)) {
      const usable = ['chair', 'bed', 'shelf', 'table', 'cat', ...Object.keys(out.owned || {})];
      for (const key of Object.keys(built)) if (built[key]) usable.push(key);
      if (won) usable.push('festival');
      out.placed = {};
      for (const id of usable) {
        const slot = c.placed[id];
        if (valid(slot, 0, 17) && !Object.values(out.placed).includes(slot)) out.placed[id] = slot;
      }
    }
    return out;
  }

  // The cave's walls, tile offsets and visibility bits form one snapshot. A
  // broken board invalidates only this run, never banked goods or other venues.
  function caveRun(raw) {
    const r = record(raw),
      width = 13,
      size = width * 9;
    const { board, start, exit, level, maxFuel, fuel } = r;
    if (
      typeof board !== 'string' ||
      board.length !== size ||
      /[^.#~]/.test(board) ||
      !valid(level, 1, 3) ||
      ![20, 28].includes(maxFuel) ||
      !valid(fuel, 1, maxFuel)
    )
      return null;
    const ground = (i) => valid(i, 0, size - 1) && board[i] === '.';
    if (!ground(start) || !ground(exit) || start === exit) return null;
    const pos = ground(r.pos) ? r.pos : start;
    const pickups = {},
      rawItems = record(r.pickups);
    for (let i = 0; i < size; i++) {
      if (!ground(i)) continue;
      if (i < width || i >= size - width || i % width === 0 || i % width === width - 1) return null;
      const kind = rawItems[i];
      if (i !== exit && i !== pos && ['oil', 'ore', 'gem', 'cache'].includes(kind)) pickups[i] = kind;
    }
    // All sound mine boards are enclosed by walls, with a connected route
    // back to the landing. Avoid stranding the player behind a corrupted tile.
    const reachable = new Set([start]);
    for (const cell of reachable) {
      for (const other of [cell - 1, cell + 1, cell - width, cell + width])
        if (ground(other)) reachable.add(other);
    }
    if (!reachable.has(pos) || !reachable.has(exit)) return null;
    const relic = level === 3 && r.relic === true;
    if (!relic) pickups[exit] = level === 3 ? 'relic' : 'ladder';
    const seen = list(
      size,
      (i) => +(r.chart === true || i === pos || (Array.isArray(r.seen) && r.seen[i] === 1)),
    );
    const bag = record(r.bag);
    const run = {
      board,
      start,
      exit,
      level,
      pos,
      maxFuel,
      fuel,
      seen,
      pickups,
      seed: count(r.seed, 0xffffffff),
      dir: directions.includes(r.dir) ? r.dir : 'right',
      chart: r.chart === true,
      richCache: r.richCache === true,
      offer: r.offer === true && level < 3 && pos === exit,
      bag: { ore: count(bag.ore, 12), gem: count(bag.gem, 4), coin: count(bag.coin, 30) },
    };
    if (relic) run.relic = true;
    if (valid(r.steps)) run.steps = r.steps;
    return run;
  }

  function bayData(src) {
    const stock = {},
      built = {};
    for (const key of ['coin', 'berry', 'flax', 'ore', 'gem']) stock[key] = count(record(src.stock)[key]);
    for (const key of ['mill', 'bridge', 'arch', 'lantern']) built[key] = record(src.built)[key] === true;
    if (!built.mill || !built.bridge || !built.arch) built.lantern = false;
    const festival = {},
      fair = record(src.festival);
    if (built.lantern && fair.won === true) festival.won = true;
    if (valid(fair.highScore, 0, 120)) festival.highScore = fair.highScore;
    const cave = {},
      mine = record(src.cave);
    if (has(mine, 'run')) cave.run = caveRun(mine.run);
    for (const key of ['runs', 'deepest', 'completed']) {
      if (valid(mine[key], 0, key === 'deepest' ? 3 : undefined)) cave[key] = mine[key];
    }
    return {
      stock,
      built,
      cave,
      festival,
      gifts: flags(src.gifts, ['welcome', 'courier', 'voyage', 'fishing', 'lamp', 'puzzle', 'stamps']),
      farm: farmData(record(src.farm)),
      market: marketData(record(src.market)),
      cottage: cottageData(record(src.cottage), built, festival.won),
    };
  }

  function restore(raw, fresh) {
    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw);
      } catch {
        raw = null;
      }
    }
    const src = record(raw);
    const state = { ...fresh, version, started: src.started === true, seq: {}, hints: {} };
    state.dir = directions.includes(src.dir) ? src.dir : 'down';
    progress(state, src);
    positions(state, src);
    if (src.bay && typeof src.bay === 'object' && !Array.isArray(src.bay)) state.bay = bayData(src.bay);
    return state;
  }

  window.IslandSave = { version, restore };
})();
