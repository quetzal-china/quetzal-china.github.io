// No browser or package install required. Use the real maps, quest IDs and characters.
'use strict';
const assert = require('node:assert/strict');
global.window = {};
for (const name of ['maps', 'routes', 'story', 'save']) require('../game/' + name + '.js');
const { Isles, IslandSave, CourierRoutes } = window;
const { version } = IslandSave;
const fresh = () => ({
  version,
  area: 'harbor',
  x: Isles.harbor.spawn[0],
  y: Isles.harbor.spawn[1],
  dir: 'down',
  started: false,
  blocks: null,
  visited: {},
  done: {},
  challenges: {},
  bag: {},
  letters: {},
  seq: { grove: [], summit: [], beacon: [] },
  greeted: {},
  hints: {},
  rumor: 0,
  courier: { found: {}, delivered: {}, companion: '' },
});
const load = (input) => IslandSave.restore(input, fresh());
const complete = (ids) => Object.fromEntries(ids.map((id) => [id, true]));
const places = Object.keys(Isles),
  routes = CourierRoutes.map((route) => route.id);
const pads = Isles.ruins.objects.filter((o) => o.kind === 'pad').map((o) => [o.x, o.y]);
const boxes = Isles.ruins.objects.filter((o) => o.kind === 'block').map((o) => [o.x, o.y]);
const solved = { grove: true, ruins: true, summit: true, beacon: true };
const point = (s) => [s.x, s.y];

for (const bad of [null, 3, [], '{broken', '[]', new Date(), true, undefined])
  assert.deepEqual(load(bad), fresh());

// Original, unversioned file with no mail or Moonwake branches.
const legacy = load({
  started: true,
  area: 'grove',
  x: 10,
  y: 9,
  done: solved,
  dir: 'right',
  letters: { harbor: true },
  bag: { boots: true },
});
assert.equal(legacy.version, 1);
assert.deepEqual(legacy.done, solved);
assert.deepEqual(legacy.courier, fresh().courier);
assert.equal(legacy.bag.boots, true);
assert.deepEqual(point(legacy), [10, 9]);
assert.deepEqual(load(JSON.stringify(legacy)), legacy);

// Invalid storage names, bad leaves, and arrays in place of dictionaries.
const hostile = load(
  '{"__proto__":{"hacked":true},"constructor":{"hacked":true},"area":"constructor","dir":"toString","x":6,"y":4,"greeted":{"owl":true,"__proto__":true,"constructor":true},"visited":["ruins"],"bag":{"key":true,"evil":true,"bell":"false"},"letters":{"beacon":true,"unknown":true},"started":true,"rumor":1e400,"hints":{"grove":1,"summit":-1,"harbor":"two"},"courier":{"companion":"__proto__","found":null,"delivered":{"missing":true,"grove":true}}}',
);
assert.deepEqual(hostile, {
  ...fresh(),
  started: true,
  greeted: { owl: true },
  bag: { key: true },
  letters: { beacon: true },
  hints: { grove: 1 },
  courier: { found: { grove: true }, delivered: { grove: true }, companion: '' },
});
assert.equal({}.hacked, undefined);
assert.deepEqual(load({ area: 'beacon', x: 16, y: 15 }).area, 'harbor');
for (const area of Object.values(Isles)) {
  const base = { area: area.id, done: solved };
  for (const [x, y] of [
    [NaN, 3],
    [1, Infinity],
    [5, 1.5],
    [0, 0],
    [9999, -1],
    ['0', 1],
    [-1, 3],
  ]) {
    assert.deepEqual(point(load({ ...base, x, y })), area.spawn);
  }
  for (const { kind, x, y, entry } of area.objects) {
    if (kind === 'block' || (kind === 'pad' && area.id === 'beacon')) continue;
    assert.deepEqual(point(load({ ...base, x, y })), area.spawn, area.id + ' ' + kind);
    if (kind === 'house' || kind === 'lighthouse')
      assert.deepEqual(point(load({ ...base, x: x - 1, y: y - 2 })), area.spawn);
    if (entry) assert.deepEqual(point(load({ ...base, x: entry[0], y: entry[1] })), entry);
  }
}
assert.deepEqual(point(load({ area: 'beacon', done: solved, x: 5, y: 8 })), [5, 8]);
assert.deepEqual(load({ seq: { grove: [2, 1, 99], summit: [2, 4], beacon: {} } }).seq, {
  grove: [2, 1],
  summit: [2],
  beacon: [],
});
assert.ok(load({ seq: { grove: [2, 1, 3] } }).done.grove);
assert.equal(load({ seq: { beacon: [1, 3, 2] } }).done.beacon, undefined);
const partial = {
  area: 'ruins',
  blocks: [
    [15, 6],
    [19, 10],
  ],
  x: 15,
  y: 7,
};
assert.deepEqual(load(partial).blocks, partial.blocks);
assert.deepEqual(point(load(partial)), [15, 7]);
for (const blocks of [
  [null, 7],
  ['wrong'],
  [
    [15, 6],
    [15, 6],
  ],
  [
    [null, 0],
    [1, 2],
  ],
  [
    [1, 8],
    [22, 7],
  ],
  [
    [15, 7],
    [10, 10],
  ],
]) {
  const reset = load({ ...partial, blocks });
  assert.deepEqual(reset.blocks, boxes);
  assert.deepEqual(point(reset), Isles.ruins.spawn);
  assert.deepEqual(load({ ...partial, blocks, done: { ruins: true } }).blocks, pads);
}
assert.deepEqual(load({ ...partial, blocks: [...pads].reverse(), done: solved }).blocks, [...pads].reverse());
assert.deepEqual(load({ ...partial, blocks: pads }).bag, { lens: true });
for (const [i, companion] of ['chick', 'crab', 'wisp'].entries()) {
  for (const n of [i * 2, i * 2 + 1]) {
    const restored = load({ courier: { delivered: complete(routes.slice(0, n)), companion } });
    assert.equal(restored.courier.companion, n % 2 ? companion : '');
  }
}

// A valid mid-run mine snapshot. Empty venues must stay empty until first opened.
const board = Array.from({ length: 117 }, (_, i) =>
  i % 13 && i % 13 < 12 && i >= 13 && i < 104 ? '.' : '#',
).join('');
const run = {
  board,
  pos: 49,
  start: 41,
  exit: 49,
  seed: 0xffffffff,
  steps: 8,
  fuel: 18,
  maxFuel: 20,
  level: 1,
  dir: 'right',
  offer: true,
  chart: false,
  richCache: false,
  pickups: { 34: 'oil', 49: 'ladder' },
  seen: Array.from({ length: 117 }, (_, i) => +(i >= 26 && i < 65)),
  bag: { coin: 4, ore: 2, gem: 1 },
};
const bay = {
  stock: { coin: 32, berry: 2, flax: 0, ore: 14, gem: 7 },
  built: { mill: true, bridge: true, arch: true, lantern: true },
  gifts: { welcome: true, stamps: true },
  cave: { runs: 2, completed: 1, deepest: 3, run },
  festival: { won: true, highScore: 120 },
  market: { selected: 2, swaps: 0, sold: 5, delivered: [2, 1, 0], orders: [3, 4, 1], talks: [0, 5, 1] },
  cottage: {
    sky: 'sunset',
    dye: 2,
    owned: { tree: true },
    placed: { cat: 17, tree: 3, mill: 1, festival: 0 },
  },
  farm: {
    day: 12,
    seed: 'flax',
    plots: [{ kind: 'berry', age: 2, wet: true }, ...Array(7).fill(null)],
    rare: true,
    milled: true,
    bonus: false,
    bouquets: 5,
  },
};
const full = {
  ...fresh(),
  area: 'beacon',
  x: 16,
  y: 12,
  started: true,
  dir: 'left',
  visited: complete([...places, 'voyage']),
  done: { ...solved, fish: true, voyage: true },
  letters: complete(places),
  challenges: complete([...places, 'voyage']),
  bag: complete(['bell', 'lens', 'feather', 'key', 'boots', 'flower', 'star']),
  blocks: pads,
  seq: { grove: [2, 1, 3], summit: [2, 3, 4, 1], beacon: [1, 3, 2] },
  greeted: complete(Object.keys(window.Legend.cast)),
  hints: { grove: 1, beacon: 2 },
  rumor: 93,
  courier: { found: complete(routes), delivered: complete(routes), companion: 'wisp' },
  bay,
};
const restored = load(JSON.stringify(full));
assert.deepEqual(restored, full);
assert.deepEqual(load(restored), restored);
const snapshot = JSON.stringify(full);
const copy = load(full);
copy.bay.farm.plots[0].wet = false;
copy.bay.cave.run.pickups[34] = 'ore';
copy.blocks[0][0] = 0;
copy.seq.grove.push(1);
assert.equal(JSON.stringify(full), snapshot, 'restore must never share nested mutable state');
const emptyBay = load({ bay: {} }).bay;
for (const venue of ['cottage', 'farm', 'market', 'festival', 'gifts', 'cave'])
  assert.deepEqual(emptyBay[venue], {});
assert.deepEqual(load({ bay: emptyBay }).bay, emptyBay);

const broken = load({
  ...full,
  bay: {
    ...bay,
    extra: 9,
    stock: { ...bay.stock, coin: NaN, ore: 2.7, gem: -1, hacked: 13 },
    gifts: { ...bay.gifts, hacked: true },
    farm: {
      ...bay.farm,
      plots: [
        ...bay.farm.plots.slice(0, 1),
        { kind: 'constructor' },
        null,
        { kind: 'flax', age: 99, wet: 2 },
      ],
    },
    market: { ...bay.market, talks: [null, 9, '3'], orders: [-1, 2, 100] },
    cottage: { ...bay.cottage, placed: { cat: 1, bed: 1, radio: 9, tree: 18, constructor: 2 } },
    cave: { ...bay.cave, run: { ...run, board: '.'.repeat(117) } },
  },
}).bay;
assert.deepEqual(broken.stock, { coin: 0, berry: 2, flax: 0, ore: 0, gem: 0 });
assert.equal(broken.extra, undefined);
assert.deepEqual(broken.gifts, bay.gifts);
assert.equal(broken.cave.run, null);
assert.equal(broken.cave.completed, 1);
assert.deepEqual(broken.farm.plots[0], bay.farm.plots[0]);
assert.equal(broken.farm.plots[1], null);
assert.deepEqual(broken.farm.plots[3], { kind: 'flax', age: 0, wet: false });
assert.deepEqual(broken.market.talks, [0, 9, 0]);
assert.deepEqual(broken.market.orders, [0, 2, 0]);
assert.equal(Object.keys(broken.cottage.placed).length, 1);
assert.deepEqual(broken.festival, bay.festival);
assert.deepEqual(load({ bay: broken }).bay, broken);
const mine = (run) => load({ bay: { cave: { run } } }).bay.cave.run;
assert.equal(mine({ ...run, board: '#'.repeat(41) + '.#######.' + '#'.repeat(67) }), null);
assert.equal(mine({ ...run, level: Infinity }), null);
const recovered = mine({
  ...run,
  seen: null,
  offer: 1,
  bag: { ore: 2, coin: Infinity },
  pickups: { malicious: 'ore', 34: 'oil', 41: 'prototype', 50: 'ladder' },
});
assert.deepEqual(recovered.bag, { ore: 2, coin: 0, gem: 0 });
assert.deepEqual(recovered.pickups, { 34: 'oil', 49: 'ladder' });
assert.equal(recovered.offer, false);
assert.equal(recovered.seen[49], 1);
const finished = mine({ ...run, level: 3, offer: false, relic: true, chart: true, richCache: true });
assert.equal(finished.pickups[49], undefined);
assert(finished.seen.every((n) => n === 1));
assert.deepEqual(mine(finished), finished);
assert.equal(load({ bay: { built: { lantern: true } } }).bay.built.lantern, false);
console.log(
  'Island saves OK: legacy progress, clean reloads, geometry, quests, mail, all Moonwake venues and malformed input.',
);
