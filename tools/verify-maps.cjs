const assert = require('node:assert/strict');

global.window = {};
require('../game/maps.js');
const maps = window.Isles;
const ids = new Set();
const pass = '.,:=+*_',
  dir = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
for (const a of Object.values(maps)) {
  assert.equal(a.rows.length, 18);
  for (const r of a.rows) assert.equal(r.length, 32);
  const blocked = new Set();
  const add = (x, y) => {
    const p = [x, y].join();
    assert(!blocked.has(p));
    blocked.add(p);
  };
  const open = (x, y) => pass.includes(a.rows[y]?.[x]) && !blocked.has([x, y].join());
  const boxes = a.objects.filter((o) => o.kind === 'block').map((o) => [o.x, o.y]);
  for (const o of a.objects) {
    assert(!ids.has(o.id));
    ids.add(o.id);
    assert(open(o.x, o.y));
    if (o.to) {
      assert(maps[o.to].objects.some((u) => u.to === a.id));
      assert.equal(Math.abs(o.x - o.entry[0]) + Math.abs(o.y - o.entry[1]), 1);
    }
    if (['house', 'lighthouse'].includes(o.kind)) {
      for (let x = o.x - 1; x <= o.x + 1; x++) for (let y = o.y - 2; y <= o.y; y++) add(x, y);
    } else if (!['pad', 'block'].includes(o.kind)) add(o.x, o.y);
  }
  let start = a.spawn;
  const free = (x, y) => open(x, y) && !boxes.some(([X, Y]) => X === x && Y === y);
  function reachable(avoidPads = false) {
    const seen = new Set(),
      q = [start];
    for (const [x, y] of q) {
      const k = [x, y].join();
      if (seen.has(k) || !free(x, y)) continue;
      if (avoidPads && a.objects.some((o) => o.kind === 'pad' && o.x === x && o.y === y)) continue;
      seen.add(k);
      for (const [dx, dy] of dir) q.push([x + dx, y + dy]);
    }
    return seen;
  }
  function validate(solved) {
    const seen = reachable();
    for (let y = 0; y < 18; y++)
      for (let x = 0; x < 32; x++)
        if (free(x, y)) assert(seen.has([x, y].join()), a.id + ': ' + x + ',' + y + ' unreachable');
    const seenWithSafety = reachable(true);
    for (const o of a.objects) {
      if (o.kind === 'lighthouse') continue;
      if (o.to) assert(seen.has(o.entry.join()));
      if (solved && o.kind === 'block') continue;
      if (o.kind === 'pad' && !solved) assert(seen.has([o.x, o.y].join()));
      assert(
        dir.some(([dx, dy]) => seenWithSafety.has([o.x + dx, o.y + dy].join())),
        o.id + ' unreachable',
      );
    }
    console.log(a.id, 'reachable', seen.size, solved ? 'after solving' : 'from spawn');
  }
  validate(false);
  if (a.id === 'ruins') {
    for (const [i, dx, dy] of [
      [0, 0, -1],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 1],
    ]) {
      for (let step = 0; step < 2; step++) {
        const [x, y] = boxes[i];
        assert(reachable().has([x - dx, y - dy].join()), 'unreachable push position at ' + [x - dx, y - dy]);
        assert(free(x + dx, y + dy));
        boxes[i] = [x + dx, y + dy];
        start = [x, y];
      }
    }
    console.log('boxes pushed to', boxes);
    for (const o of a.objects.filter((o) => o.kind === 'pad'))
      assert(boxes.some(([x, y]) => x === o.x && y === o.y));
    validate(true);
  }
}
console.log('unique objects', ids.size);
