// Seven independent machines. Scores and souvenirs use the active local player.
(() => {
  'use strict';
  const W = 320,
    H = 180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ink = '#110f31',
    sky = '#5eeaf7',
    gold = '#ffdd65',
    rose = '#ff6996',
    mint = '#64f3b2',
    cream = '#fff6dc';
  const hues = [rose, sky, mint, '#ffb754', '#e798ff', '#7cafff', '#85ef9b'];
  const arrows = ['←', '↑', '↓', '→'];
  const offsets = [
    [-1, 0],
    [0, -1],
    [0, 1],
    [1, 0],
  ];
  const ids = ['drive', 'bounce', 'snake', 'boxes', 'beat', 'space', 'terminal'];
  const goals = [12, 12, 5, 1, 10, 8, 1];
  const box = (g, c, x, y, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const txt = (g, text, x, y, size, color = cream, align = 'center') => {
    g.fillStyle = color;
    g.font = size + 'px Jersey,Fusion,monospace';
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(text, x, y);
  };
  function jewel(g, x, y, c = sky) {
    for (let j = -5; j <= 5; j++)
      box(
        g,
        Math.abs(j) < 4 ? c : cream,
        x - 4 + Math.floor(Math.abs(j) * 0.9),
        y + j,
        9 - 2 * Math.floor(Math.abs(j) * 0.9),
      );
    box(g, '#ffffff', x - 2, y - 2, 2, 3);
    box(g, '#ffffff99', x, y - 3, 2);
    box(g, '#16113155', x - 1, y + 3, 4);
  }
  function stars(g, n = 77) {
    for (let i = 1; i <= n; i++) {
      const x = (i * i * 37 + i * 81) % W,
        y = (i * i * 17 + i * 22) % H;
      box(g, i % 6 ? '#666cb2' : '#fff5ce', x, y, i % 3 ? 1 : 2, 1);
      if (i % 9 === 0) {
        box(g, sky, x - 1, y, 3);
        box(g, sky, x, y - 1, 1, 3);
      }
    }
  }
  function lives(g, n) {
    for (let i = 0; i < 3; i++) {
      const x = 9 + i * 11,
        c = i < n ? rose : '#5b477b';
      box(g, c, x, 7, 3, 2);
      box(g, c, x + 4, 7, 3, 2);
      box(g, c, x, 9, 7, 2);
      box(g, c, x + 1, 11, 5);
      box(g, c, x + 2, 12, 3);
      box(g, c, x + 3, 13);
    }
  }
  function scene() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    return canvas;
  }

  // 01 · A three-lane coastal drive. Lane changes are discrete, with generous spacing.
  function drive(api) {
    const bg = scene(),
      b = bg.getContext('2d');
    for (let i = 0; i < 14; i++)
      box(
        b,
        [
          '#231c54',
          '#26235f',
          '#312b71',
          '#443284',
          '#593992',
          '#714298',
          '#964899',
          '#ba5194',
          '#eb5b87',
          '#fa806c',
          '#fea16b',
          '#ffbf75',
          '#ffc670',
          '#ffda82',
        ][i],
        0,
        i * 5,
        W,
        5,
      );
    for (let y = -25; y <= 25; y++) {
      const w = Math.round(Math.sqrt(625 - y * y));
      if (y < 0 || y % 5) box(b, y < 1 ? '#ffe888' : '#ff9760', 160 - w, 38 + y, 2 * w);
    }
    for (let x = 0; x < W; x += 6) {
      if (Math.abs(x - 160) < 35) continue;
      const y = 26 + ((x * 13) % 24) + (Math.abs(x - 160) < 65 ? 12 : 0);
      box(b, '#482566', x, y, 7, 69 - y);
      box(b, '#272357', x + 1, y + 4, 5, 65 - y);
      for (let v = y + 6; v < 62; v += 5) box(b, (x + v) % 3 ? '#9a629e' : sky, x + 1, v, 2);
    }
    box(b, '#303584', 0, 69, W, 111);
    for (let i = 0; i < 125; i++)
      box(b, i % 3 ? '#5665b6' : '#fb80ac', (i * 73) % W, 69 + ((i * i) % 108), 2 + (i % 9));
    for (let y = 66; y < H; y++) {
      const f = (y - 66) / 114,
        h = Math.round(14 + 117 * f);
      box(b, ink, 156 - h, y, h * 2 + 8);
      box(b, '#4b4080', 160 - h, y, h * 2);
      box(b, '#2a2450', 163 - h, y, h * 2 - 6);
      box(b, '#7272ad', 164 - h, y, 1 + f * 2);
      box(b, '#7272ad', 155 + h, y, 1 + f * 2);
    }
    let lane = 1,
      elapsed = 0,
      next = 0.65,
      idx = 0,
      speed = 0.38,
      health = 3,
      blink = 0;
    const cars = [],
      lanes = [1, 0, 2, 0, 1, 2, 1, 1, 0, 2, 1, 2];
    const sx = (column, u) => 160 + (column - 1) * (10 + u * 76);
    function car(g, x, y, z, c, hero = false) {
      const w = Math.round(3 + z * 14),
        h = Math.round(w * 0.88);
      box(g, '#150e36', x - w - 1, y - h, w * 2 + 2, h + 3);
      box(g, '#150e36', x - w * 0.65 - 1, y - h - 4, Math.ceil(w * 1.3) + 2, 5);
      box(g, c, x - w, y - h, w * 2, h);
      box(g, c, x - w * 0.62, y - h - 3, Math.ceil(w * 1.24), 5);
      box(g, '#1e3065', x - w * 0.5, y - h - 2, w, Math.max(2, Math.round(h * 0.38)));
      box(g, '#b5ecff', x - w * 0.4, y - h - 2, Math.ceil(w * 0.54));
      box(g, '#55345c', x - w, y - 3, w * 2, 3);
      if (w > 5) {
        for (const side of [-1, 1]) {
          box(g, ink, x + side * (w - 2) - 2, y - 2, 4, 5);
          box(g, '#fff7c2', x + side * (w - 4) - 2, y - 5, 4, 2);
          if (hero) box(g, '#fa5780', x + side * (w - 4) - 2, y + 3, 3, 4);
        }
        box(g, cream, x - 2, y - 3, 4, 2);
      }
    }
    return {
      controls: [0, 3],
      act(k) {
        lane = clamp(lane + (k === 0 ? -1 : 1), 0, 2);
      },
      point(x) {
        lane = clamp(Math.floor((3 * x) / W), 0, 2);
      },
      tick(dt) {
        elapsed += dt;
        next -= dt;
        blink -= dt;
        if (next <= 0) {
          cars.push({ z: 0, lane: lanes[idx % lanes.length], c: [mint, rose, '#f88444', sky][idx % 4] });
          idx++;
          next = Math.max(0.63, 1.06 - idx * 0.013);
        }
        speed = Math.min(0.63, 0.38 + idx * 0.004);
        for (const c of cars) {
          c.z += dt * speed;
          if (c.checked || c.z < 0.856) continue;
          c.checked = true;
          if (c.lane === lane) {
            blink = 0.55;
            api.sfx('fail');
            if (--health === 0) return api.end(false);
          } else api.point();
        }
        while (cars[0]?.z > 1.11) cars.shift();
      },
      draw(g) {
        g.drawImage(bg, 0, 0);
        for (let i = 0; i < 10; i++) {
          const u = ((i / 10 + elapsed * speed) % 1) ** 2,
            y = 66 + 114 * u;
          for (const side of [-1, 1]) {
            box(g, cream, 160 + side * (5 + 39 * u), y, 1 + Math.floor(u * 2), Math.ceil(1 + 8 * u));
            const x = 160 + side * (16 + 120 * u),
              h = Math.floor(2 + u * 26);
            box(g, ink, x, y - h, 1 + Math.floor(2 * u), h);
            box(g, i % 2 ? rose : sky, x - 1, y - h, 2 + Math.floor(3 * u), 3);
          }
        }
        for (const c of cars) car(g, sx(c.lane, c.z), 66 + c.z * 109, c.z, c.c);
        car(g, sx(lane, 0.84), 162, 0.99, blink > 0 ? cream : gold, true);
        lives(g, health);
      },
    };
  }

  // 02 · Fixed substeps keep fast balls from tunneling across a thin brick.
  function bounce(api) {
    const bricks = [];
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 9; col++) bricks.push({ x: 16 + 32 * col, y: 23 + 12 * row, row });
    let paddle = 160,
      x = 162,
      y = 143,
      vx = 64,
      vy = -104,
      health = 3;
    return {
      controls: [0, 3],
      act(k) {
        paddle = clamp(paddle + (k === 0 ? -13 : 13), 35, 285);
      },
      point(px) {
        paddle = clamp(px, 35, 285);
      },
      tick(dt, held) {
        paddle = clamp(paddle + ((held.has(3) ? 1 : 0) - (held.has(0) ? 1 : 0)) * 212 * dt, 35, 285);
        const n = Math.ceil(dt * 110);
        for (let step = 0; step < n; step++) {
          const before = y;
          x += (vx * dt) / n;
          y += (vy * dt) / n;
          if (x <= 8 || x >= 312) {
            x = clamp(x, 8, 312);
            vx = -vx;
          }
          if (y < 9) {
            y = 9;
            vy = Math.abs(vy);
          }
          if (y >= 153 && before < 153 && Math.abs(x - paddle) <= 35) {
            vx = clamp((x - paddle) * 3.8, -116, 116);
            if (Math.abs(vx) < 22) vx = vx < 0 ? -22 : 22;
            vy = -Math.sqrt(151 * 151 - vx * vx);
            y = 152;
            api.sfx(392);
          }
          if (y > 183) {
            if (--health === 0) return api.end(false);
            api.sfx('fail');
            x = paddle;
            y = 140;
            vx = paddle > 160 ? -61 : 61;
            vy = -104;
          }
          const hit = bricks.findIndex((r) => x >= r.x - 3 && x <= r.x + 32 && y >= r.y - 3 && y <= r.y + 12);
          if (hit >= 0) {
            const r = bricks.splice(hit, 1)[0];
            if (before < r.y - 3 || before > r.y + 12) vy = -vy;
            else vx = -vx;
            api.point();
            if (!bricks.length) return api.end(true);
          }
        }
      },
      draw(g) {
        box(g, '#131541', 0, 0, W, H);
        stars(g);
        for (let j = 0; j < 4; j++)
          box(g, ['#684481', '#492565', '#57266a', '#662972'][j], 0, 135 + j * 12, W, 13);
        for (let i = 0; i < 18; i++) box(g, '#251744', i * 19, 136 + ((i * 5) % 34), 20, 44);
        for (const r of bricks) {
          box(g, hues[r.row], r.x, r.y, 29, 8);
          box(g, '#fffa', r.x + 1, r.y + 1, 27);
          box(g, '#31175388', r.x, r.y + 7, 29, 2);
          box(g, '#fff8', r.x + 3, r.y + 2, 2, 4);
        }
        for (const left of [3, 314]) box(g, '#a186e7', left, 3, 2, 175);
        box(g, '#efffff', x - 3, y - 3, 6, 6);
        box(g, '#92e1ff', x - 2, y + 2, 4, 2);
        box(g, sky, paddle - 32, 157, 64, 6);
        box(g, cream, paddle - 29, 157, 58, 2);
        box(g, rose, paddle - 31, 157, 6, 6);
        box(g, rose, paddle + 25, 157, 6, 6);
        lives(g, health);
      },
    };
  }

  function snake(api) {
    const cols = 22,
      rows = 12,
      body = [
        [6, 6],
        [5, 6],
        [4, 6],
        [3, 6],
      ];
    let apple = [12, 6],
      dir = 3,
      time = 0,
      fruit = 0;
    const turns = [];
    const contains = (x, y) => body.some(([a, b]) => x === a && y === b);
    function change(k) {
      const d = turns.at(-1) ?? dir;
      if (turns.length < 2 && k !== d && k + d !== 3) turns.push(k);
    }
    return {
      controls: [0, 1, 2, 3],
      act: change,
      point(x, y) {
        const dx = x - 13 - body[0][0] * 14,
          dy = y - 13 - body[0][1] * 14;
        change(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 0) : dy > 0 ? 2 : 1);
      },
      tick(dt) {
        time += dt;
        const step = Math.max(0.084, 0.184 - fruit * 0.006);
        if (time < step) return;
        time -= step;
        dir = turns.shift() ?? dir;
        const x = (body[0][0] + offsets[dir][0] + cols) % cols,
          y = (body[0][1] + offsets[dir][1] + rows) % rows;
        if (x === apple[0] && y === apple[1]) {
          fruit++;
          api.point();
          if (body.length + 1 === cols * rows) return api.end(true);
          for (let i = 0; i < cols * rows; i++) {
            const p = (fruit * 121 + 89 + i) % (cols * rows);
            const a = p % cols,
              b = Math.floor(p / cols);
            if (!contains(a, b)) {
              apple = [a, b];
              break;
            }
          }
        } else body.pop();
        if (contains(x, y)) return api.end(false);
        body.unshift([x, y]);
      },
      draw(g) {
        box(g, '#0e2834', 0, 0, W, H);
        for (let row = 0; row < rows; row++)
          for (let col = 0; col < cols; col++)
            box(g, (col + row) % 2 ? '#153b44' : '#16454a', 6 + col * 14, 6 + row * 14, 14, 14);
        for (let i = 0; i < body.length; i++) {
          const x = 7 + body[i][0] * 14,
            y = 7 + body[i][1] * 14;
          box(g, i ? (i % 2 ? mint : '#4ec775') : '#c3ff5f', x, y, 12, 12);
          box(g, '#fff9', x + 2, y + 1, 7, 2);
          if (!i)
            for (let j of [2, 8]) {
              box(
                g,
                ink,
                x + (dir === 0 ? 1 : dir === 3 ? 8 : j),
                y + (dir === 1 ? 1 : dir === 2 ? 8 : j),
                3,
                3,
              );
            }
        }
        const ax = 13 + apple[0] * 14,
          ay = 13 + apple[1] * 14;
        jewel(g, ax, ay, '#ff5260');
        box(g, '#b7ee4a', ax + 1, ay - 7, 4, 3);
      },
    };
  }

  // 04 · Boxes can always be rewound, even after pushing into a corner.
  function boxes(api) {
    const rooms = [
      [
        '###########',
        '#         #',
        '#   .     #',
        '#   $     #',
        '# * @ $ . #',
        '#         #',
        '###########',
      ],
      [
        '###########',
        '#    #    #',
        '# .  #  . #',
        '# $     $ #',
        '#  ## ##  #',
        '#    @    #',
        '###########',
      ],
      [
        '###########',
        '#     #   #',
        '# @  $# . #',
        '#  #  #   #',
        '# .#  $   #',
        '#         #',
        '###########',
      ],
    ];
    let stage = 0,
      room,
      player,
      crates,
      goals,
      history;
    function load() {
      room = rooms[stage].join('');
      player = room.indexOf('@');
      history = [];
      crates = [];
      goals = [];
      for (let i = 0; i < room.length; i++) {
        if ('$*'.includes(room[i])) crates.push(i);
        if ('.*'.includes(room[i])) goals.push(i);
      }
    }
    load();
    return {
      controls: [0, 1, 2, 3, 4],
      point(x, y) {
        const dx = x - (50 + (player % 11) * 22),
          dy = y - (24 + Math.floor(player / 11) * 22);
        if (Math.max(Math.abs(dx), Math.abs(dy)) > 10)
          this.act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 0) : dy > 0 ? 2 : 1);
      },
      act(k) {
        if (k === 4) {
          if (history.length) [player, crates] = history.pop();
          return;
        }
        const d = [-1, -11, 11, 1][k],
          next = player + d,
          ci = crates.indexOf(next);
        if (room[next] === '#' || (ci >= 0 && (room[next + d] === '#' || crates.includes(next + d)))) return;
        if (history.length === 500) history.shift();
        history.push([player, crates.slice()]);
        if (ci >= 0) crates[ci] = next + d;
        player = next;
        if (goals.every((i) => crates.includes(i))) {
          api.point();
          stage++;
          if (stage === rooms.length) api.end(true);
          else load();
        }
      },
      draw(g) {
        box(g, '#231639', 0, 0, W, H);
        stars(g, 45);
        const px = (i) => 39 + (i % 11) * 22,
          py = (i) => 13 + Math.floor(i / 11) * 22;
        for (let i = 0; i < room.length; i++) {
          const x = px(i),
            y = py(i);
          if (room[i] === '#') {
            box(g, '#5a618b', x, y, 21, 20);
            box(g, '#a0b7c4', x, y, 21, 4);
            box(g, '#373e63', x, y + 17, 21, 4);
            box(g, '#171c39', x + 9, y + 4, 2, 6);
            box(g, '#171c39', x, y + 10, 21);
          } else {
            box(g, '#845943', x, y, 22, 22);
            box(g, '#996c48', x + 1, y + 1, 20, 20);
            if (goals.includes(i)) {
              box(g, '#274a48', x + 2, y + 2, 18, 18);
              jewel(g, x + 11, y + 11, mint);
            }
          }
        }
        for (const i of crates) {
          const x = px(i),
            y = py(i),
            color = goals.includes(i) ? mint : '#ffb34a';
          box(g, ink, x + 1, y, 20, 21);
          box(g, color, x + 2, y + 1, 18, 18);
          box(g, '#8b4a38', x + 4, y + 3, 14, 14);
          for (let j = 0; j < 13; j++) {
            box(g, color, x + 4 + j, y + 3 + j, 2, 2);
            box(g, color, x + 16 - j, y + 3 + j, 2, 2);
          }
        }
        const x = px(player),
          y = py(player);
        box(g, '#182343', x + 4, y + 4, 15, 16);
        box(g, '#65ccdc', x + 5, y + 3, 13, 14);
        box(g, ink, x + 6, y + 6, 11, 7);
        box(g, cream, x + 7, y + 7, 3, 3);
        box(g, cream, x + 14, y + 7, 2, 3);
        box(g, gold, x + 7, y + 1, 9, 3);
        box(g, rose, x + 9, y + 14, 7, 3);
        txt(g, String(Math.min(3, stage + 1)) + '/3', 18, 21, 15, gold);
      },
    };
  }

  function beat(api) {
    const score = [0, 3, 1, 2, 0, 1, 3, 2, 2, 0, 3, 1, 0, 2, 1, 3, 3, 0, 2, 1, 0, 3, 1, 2];
    const notes = score.map((k, i) => ({ k, at: 1.85 + i * 0.6 }));
    let time = 0,
      last = -1,
      pressed = -1,
      streak = 0;
    function hit(k) {
      pressed = k;
      last = time;
      const n = notes.find((o) => !o.done && o.k === k && Math.abs(o.at - time) < 0.225);
      if (n) {
        n.done = true;
        streak++;
        api.point([261.63, 329.63, 392, 523.25][k]);
      } else streak = 0;
    }
    return {
      controls: [0, 1, 2, 3],
      act: hit,
      point(x) {
        hit(clamp(Math.floor((x - 56) / 52), 0, 3));
      },
      tick(dt) {
        time += dt;
        for (const n of notes)
          if (!n.done && time > n.at + 0.23) {
            n.done = true;
            streak = 0;
          }
        if (time > notes.at(-1).at + 0.4) api.end(api.points() >= 10);
      },
      draw(g) {
        box(g, '#151035', 0, 0, W, H);
        stars(g);
        for (let i = 0; i < 4; i++) {
          const x = 56 + 52 * i;
          box(g, ['#4a244a', '#183258', '#204851', '#4e3c3b'][i], x, 0, 50, H);
          box(g, hues[i], x, 0, 1, H);
          box(g, pressed === i && time - last < 0.15 ? cream : ink, x + 3, 130, 44, 20);
          box(g, hues[i], x + 4, 138, 42, 3);
          txt(g, 'DFJK'[i], x + 24, 164, 20, hues[i]);
        }
        for (const n of notes) {
          if (n.done) continue;
          const y = 140 - (n.at - time) * 88,
            x = 61 + 52 * n.k;
          if (y < -12) continue;
          box(g, hues[n.k], x, y - 5, 40, 11);
          box(g, '#fffd', x + 2, y - 4, 36, 2);
          box(g, ink, x + 15, y - 1, 10, 3);
        }
        txt(g, '×' + streak, 28, 64, 20, gold);
        txt(g, api.slow() ? '66' : '100', 292, 65, 18, rose);
        txt(g, 'BPM', 292, 80, 13, rose);
      },
    };
  }

  function space(api) {
    let x = 160,
      y = 93,
      angle = 0,
      goal = null,
      time = 45;
    const targets = [
      [221, 53],
      [267, 139],
      [74, 132],
      [37, 51],
      [156, 36],
      [249, 87],
      [110, 83],
      [170, 139],
    ];
    let target = 0;
    return {
      controls: [0, 1, 2, 3],
      act(k) {
        goal = null;
        x = clamp(x + 9 * offsets[k][0], 8, 312);
        y = clamp(y + 9 * offsets[k][1], 8, 172);
      },
      point(px, py) {
        goal = [px, py];
      },
      tick(dt, held) {
        time -= dt;
        if (time <= 0) return api.end(false);
        const dx = goal ? goal[0] - x : Number(held.has(3)) - Number(held.has(0));
        const dy = goal ? goal[1] - y : Number(held.has(2)) - Number(held.has(1));
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          angle = Math.atan2(dy, dx);
          const speed = goal ? Math.min(dist, dt * 102) : dt * 102;
          x = clamp(x + (dx / dist) * speed, 8, 312);
          y = clamp(y + (dy / dist) * speed, 8, 172);
          if (goal && dist <= speed + 0.01) goal = null;
        }
        if (Math.hypot(x - targets[target][0], y - targets[target][1]) < 14) {
          api.point();
          target++;
          if (target === targets.length) {
            target = 0;
            api.end(true);
          }
        }
      },
      draw(g) {
        box(g, '#161539', 0, 0, W, H);
        stars(g, 141);
        for (let i = 0; i < 50; i++) {
          const half = Math.round(Math.sqrt(625 - (25 - i) ** 2));
          box(
            g,
            ['#525eac', '#544999', '#925ca1', '#785ca2'][Math.floor(i / 9) % 4],
            69 - half,
            55 + i,
            half * 2,
          );
        }
        for (let i = 0; i < 100; i++) {
          const a = i * 0.061;
          if (Math.sin(a) > 0 || Math.abs(Math.cos(a)) > 0.64)
            box(g, '#d89ccc', 68 + 38 * Math.cos(a), 80 + 12 * Math.sin(a) - 10 * Math.cos(a), 2, 2);
        }
        g.save();
        g.translate(Math.round(x), Math.round(y));
        g.rotate(angle);
        box(g, '#ff785a', -10, -2, 6, 4);
        box(g, sky, -6, -7, 5, 14);
        box(g, cream, -6, -4, 11, 8);
        box(g, cream, 5, -2, 4, 4);
        box(g, '#2887b8', 1, -2, 3, 4);
        g.restore();
        const [a, b] = targets[target];
        jewel(g, a, b, gold);
        for (const side of [-1, 1]) {
          box(g, mint, a + side * 10 - 1, b, 3);
          box(g, mint, a, b + side * 10 - 1, 1, 3);
        }
        txt(g, Math.ceil(time) + ' s', 290, 15, 18, mint);
      },
    };
  }

  // 07 · An offline puzzle terminal. Symbols are data, never interpreted as code.
  function terminal(api) {
    const boot = [
        [1, 3, 2, 0],
        [0, 2, 3, 1, 2],
        [2, 0, 1, 3, 1, 0],
      ],
      cw = [1, 3, 0, 2];
    let level = 0,
      typed = [],
      error = false;
    function glyph(g, k, x, y, c) {
      const [a, b] = offsets[k];
      for (let i = -7; i <= 7; i++) box(g, c, x + i * a - 1, y + i * b - 1, 3, 3);
      for (let i = 0; i < 7; i++)
        for (const s of [-1, 1])
          box(g, c, x + (7 - i) * a + s * b * i - 1, y + (7 - i) * b + s * a * i - 1, 3, 3);
    }
    return {
      controls: [0, 1, 2, 3, 4],
      act(k) {
        if (k === 4) {
          typed.pop();
          error = false;
          return;
        }
        if (error) {
          error = false;
          typed = [];
        }
        const code = boot[level];
        typed.push(k);
        if (typed.length < code.length) return;
        if (
          typed.every((key, i) => {
            let answer = code[i];
            for (let j = 0; j < level + 1; j++) answer = cw[answer];
            return key === answer;
          })
        ) {
          api.point();
          typed = [];
          level++;
          if (level === boot.length) {
            level = 0;
            api.end(true);
          }
        } else {
          error = true;
          api.sfx('fail');
        }
      },
      draw(g) {
        box(g, '#252442', 0, 0, W, H);
        box(g, '#3c4261', 5, 5, 310, 170);
        box(g, '#06272a', 12, 12, 296, 146);
        box(g, '#064133', 20, 19, 280, 130);
        for (let i = 21; i < 150; i += 3) box(g, '#164936', 20, i, 280);
        txt(g, 'SYS ' + (level + 1) + '/3  >  CW ' + (level + 1) * 90 + '°', 30, 35, 17, mint, 'left');
        for (let i = 0; i < boot[level].length; i++) {
          const x = 160 + (i - (boot[level].length - 1) / 2) * 37;
          glyph(g, boot[level][i], x, 64, cream);
          box(g, mint, x - 12, 115, 25, 2);
          if (typed[i] != null) glyph(g, typed[i], x, 100, error ? rose : mint);
        }
        txt(g, error ? '! RETRY' : '_ INPUT', 30, 135, 15, error ? rose : mint, 'left');
        box(g, mint, 283, 164, 9, 4);
        box(g, '#151631', 25, 164, 42, 4);
      },
    };
  }

  function drawTitle(ctx, id) {
    // Seven original cartridge covers, drawn on a 128 × 72 pixel grid.
    const k = '#110f31',
      p = '#ff6996',
      y = '#ffdd65',
      c = '#5eeaf7',
      w = '#fffde5',
      m = '#9d70ff',
      v = '#5037a4',
      s = '#493b76',
      g = '#61f495';
    let seed = 5843 + id;
    const rng = (n) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
    function r(color, x, z, width = 1, height = 1) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(z), Math.round(width), Math.round(height));
    }
    function line(color, x, z, a, b, size = 1) {
      const steps = Math.max(1, Math.abs(a - x), Math.abs(b - z));
      for (let i = 0; i <= steps; i++)
        r(color, x + ((a - x) * i) / steps, z + ((b - z) * i) / steps, size, size);
    }
    function oval(color, x, z, width, height = width) {
      for (let i = -height; i <= height; i++) {
        const d = Math.floor((width + 0.4) * Math.sqrt(1 - (i / (height + 0.3)) ** 2));
        r(color, x - d, z + i, d * 2 + 1);
      }
    }
    function bevel(color, x, z, width, height, t = 2) {
      r(color, x + t, z, width - t * 2, height);
      r(color, x, z + t, width, height - t * 2);
    }
    function glitter(x, z, color = w, a = 3) {
      r(color, x - a, z, 2 * a + 1);
      r(color, x, z - a, 1, 2 * a + 1);
      if (a >= 3) {
        r(color, x - 1, z - 1, 3, 3);
        r(w, x, z);
      }
    }
    function sky(colors, height = 72) {
      colors.forEach((a, i) => r(a, 0, (i * height) / colors.length, 128, Math.ceil(height / colors.length)));
    }
    function stars(n = 60) {
      for (let i = 0; i < n; i++) r([v, m, c, w][rng(4)], rng(128), rng(72));
    }
    function city(z, color) {
      for (let x = 0; x < 130;) {
        const h = 3 + rng(14),
          a = 4 + rng(7);
        r(color, x, z - h, a, h);
        r(color, x + 2, z - h - 3, 1, 4);
        for (let j = 1; j < a - 1; j += 3)
          for (let i = 2; i < h; i += 4) if (rng(2)) r([p, y, m, c][rng(4)], x + j, z - i, 1 + rng(2), 1);
        x += a + 1;
      }
    }
    ctx.save();
    r(k, 0, 0, 128, 72);
    if (id === 0) {
      sky(['#422780', '#7034a2', '#ae489c', '#f4658c', '#ff877c', '#ffb870'], 35);
      oval(y, 68, 20, 16);
      oval('#fff6a1', 68, 17, 13, 12);
      for (let i = 0; i < 5; i++)
        r(['#f86c83', '#ff8972', '#ff7077', p, '#ff828c'][i], 50, 18 + i * 4, 36, 1 + Math.floor(i / 2));
      city(41, '#462873');
      r('#4d46a7', 0, 35, 128, 37);
      for (let i = 0; i < 80; i++) r([m, p, '#696aff', c][rng(4)], rng(128), 35 + rng(37), 2 + rng(10));
      // Fan palms on the quay.
      for (const [x, z, a] of [
        [12, 13, 8],
        [25, 21, 6],
        [114, 13, 8],
        [102, 21, 6],
      ]) {
        r(k, x, z, 2, 37 - z);
        for (const d of [-1, 1])
          for (let h = 0; h < 3; h++) {
            line(k, x, z, x + d * (a - 2 * h), z + h * 4 - 5, 2);
            line(k, x + d * (a - 2 * h), z + h * 4 - 5, x + d * (a - 2 * h + 3), z + h * 4 - 2, 2);
          }
      }
      for (let z = 0; z < 40; z++) {
        const b = 7 + z * 1.93;
        r('#201c45', 68 - b, 34 + z, b * 2);
        for (const d of [-1, 1]) {
          r(z % 9 < 5 ? p : w, 68 + d * b, 34 + z, 3);
          if (z % 15 < 8) r('#c59bdc', 68 + d * b * 0.4, 34 + z, 2);
        }
      }
      function race(x, z, t, main, light, low) {
        const q = (color, a, b, h, l = 1) => r(color, x + t * a, z + t * b, h * t, l * t);
        q(k, -2, 10, 33, 3);
        q(k, 0, 8, 5, 6);
        q(k, 22, 8, 5, 6);
        q(k, 5, 0, 17, 7);
        q(k, 3, 2, 21, 6);
        q(k, 1, 4, 25, 7);
        q(k, 0, 6, 27, 6);
        q(main, 5, 1, 17, 4);
        q(light, 6, 1, 15);
        q(main, 3, 3, 21, 6);
        q(main, 1, 5, 25, 6);
        q(k, 6, 2, 15, 3);
        q(k, 5, 4, 17);
        q('#5767af', 8, 2, 11);
        q(c, 7, 3, 4);
        q(c, 6, 4, 3);
        q(w, 11, 2, 3);
        q(light, 1, 5, 25);
        q(low, 1, 8, 25, 3);
        q(k, 1, 7, 25, 3);
        q('#ed4e60', 2, 7, 6, 2);
        q('#ed4e60', 19, 7, 6, 2);
        q(w, 2, 7, 4);
        q(w, 19, 7, 4);
        q(y, 11, 8, 5, 2);
        q(light, 3, 10, 4);
        q(light, 20, 10, 4);
        q('#8174a7', 6, 11, 3);
        q('#8174a7', 18, 11, 3);
      }
      race(74, 35, 1, y, '#fffba1', '#ca7245');
      race(20, 39, 2, '#ed3c5c', '#ff9782', '#a61b52');
      line(y, 3, 68, 27, 63, 2);
      line(p, 7, 71, 30, 65);
      line(c, 89, 67, 124, 70, 2);
      glitter(28, 50, w);
      glitter(49, 11);
      glitter(93, 5, c, 2);
    } else if (id === 1) {
      sky([k, '#1b1445', '#251858', '#39217a', '#502693']);
      stars();
      const colors = [p, y, c, m];
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 6; j++) {
          const x = 5 + j * 20,
            z = 5 + row * 9;
          if ((row === 3 && j > 0 && j < 5) || (row === 2 && (j === 3 || j === 4))) continue;
          bevel(k, x, z, 19, 9, 1);
          r(colors[row], x + 1, z + 1, 17, 6);
          r(w, x + 2, z + 1, 13);
          r('#ffffff88', x + 1, z + 2, 3, 4);
          r('#27246166', x + 5, z + 5, 13, 2);
        }
      for (let i = 0; i < 23; i++) {
        const x = 73 + rng(34) - 17,
          z = 27 + rng(20) - 10,
          a = 1 + rng(4);
        r(k, x, z, a + 1, a + 1);
        r([p, c, w, y][rng(4)], x, z, a, a);
      }
      for (let i = 0; i < 32; i++)
        oval(i < 14 ? '#622ccd' : i < 22 ? m : c, 34 + i, 56 - i * 0.69, Math.floor(i / 5));
      oval(k, 67, 33, 9);
      oval(c, 67, 33, 8);
      oval(w, 66, 32, 6);
      oval('#bdffee', 68, 35, 3);
      glitter(74, 27, w, 5);
      glitter(56, 34, y);
      glitter(89, 43, c);
      glitter(20, 51, m);
      glitter(104, 59, w, 2);
      bevel(k, 21, 55, 64, 14, 3);
      bevel(p, 23, 57, 60, 9);
      r('#b43a84', 25, 63, 56, 3);
      r(w, 26, 57, 14, 2);
      r(w, 70, 57, 9, 2);
      r(k, 35, 56, 34, 10);
      r('#5081eb', 37, 57, 30, 8);
      r(c, 37, 57, 30, 5);
      r(w, 39, 57, 26, 2);
      line(w, 50, 61, 54, 57, 2);
    } else if (id === 2) {
      sky(['#10304f', '#145165', '#13767a', '#12665e', '#0e4a5a']);
      for (let i = 0; i < 128; i += 8)
        for (let j = 0; j < 72; j += 8) if ((i + j) % 16) r('#73f8ca13', i, j, 8, 8);
      for (let i = 0; i < 33; i++) {
        const x = rng(128),
          z = rng(2) ? rng(6) : 70 - rng(7);
        oval('#0e3541', x, z, 5, 7);
        oval('#08775f', x - 1, z, 3, 5);
        line('#2dba72', x - 3, z - 3, x, z, 2);
      }
      const trail = [
        [13, 33],
        [15, 36],
        [18, 38],
        [22, 39],
        [26, 38],
        [29, 35],
        [32, 30],
        [35, 28],
        [39, 28],
        [43, 30],
        [45, 34],
        [46, 38],
        [47, 42],
        [49, 46],
        [52, 49],
        [56, 51],
        [60, 51],
        [64, 50],
        [67, 47],
        [69, 44],
        [70, 40],
        [70, 36],
        [70, 33],
      ];
      const fat = (i) => Math.min(9, 2 + Math.floor(i * 0.68));
      trail.forEach(([x, z], i) => oval(k, x, z, fat(i) + 2));
      trail.forEach(([x, z], i) => oval('#049a61', x, z, fat(i)));
      trail.forEach(([x, z], i) => oval(g, x, z - 2, fat(i) - 1));
      for (let i = 4; i < 21; i += 3) {
        const [x, z] = trail[i];
        oval('#169f67', x, z - 3, 2);
      }
      r('#d8ffb9', 35, 22, 6, 2);
      r('#d8ffb9', 64, 44, 3, 2);
      bevel(k, 50, 10, 39, 29, 5);
      bevel('#0cab61', 52, 12, 35, 25, 4);
      bevel(g, 53, 12, 32, 19, 3);
      r('#affc89', 56, 13, 24, 2);
      bevel('#fff19e', 58, 30, 27, 7, 2);
      for (const x of [59, 77]) {
        bevel(k, x, 19, 6, 8, 1);
        r(w, x + 1, 20, 2, 3);
      }
      r('#fd9890', 54, 26, 6, 3);
      r('#fd9890', 79, 27, 5, 2);
      r(k, 70, 30, 14, 2);
      r(k, 68, 28, 2, 3);
      r(p, 76, 32, 19, 2);
      r(p, 94, 30, 3, 2);
      r(p, 94, 34, 3, 2);
      oval(k, 108, 32, 11, 12);
      oval('#d72c58', 108, 32, 9, 10);
      oval('#ff4857', 106, 30, 7, 8);
      r('#ff99ab', 101, 27, 4, 6);
      r(w, 102, 27, 3, 3);
      r(k, 106, 17, 2, 6);
      oval(k, 111, 16, 5, 3);
      oval('#98ee59', 111, 16, 4, 2);
      glitter(97, 14, y);
      glitter(116, 45, w);
      glitter(40, 19, c);
      glitter(82, 54, y);
    } else if (id === 3) {
      sky([k, '#243761', '#264f80', '#37618a', '#a26ea3']);
      for (let x = 0; x < 130; x += 20) {
        r('#22456c', x, 0, 3, 44);
        r('#172646', x + 3, 0, 2, 44);
        r('#a8cff1', x + 4, 0, 1, 41);
        r('#3b3b71', x + 2, 4, 3, 1);
      }
      for (let x = -8; x < 133; x += 12) line(x % 24 === 4 ? y : '#ffab5e', x, 0, x + 5, 6, 5);
      r(k, 0, 8, 128, 2);
      for (let z = 44; z < 72; z += 9) {
        r('#373764', 0, z, 128, 2);
        r('#cb87a5', 0, z + 2, 128);
        for (let x = 0; x < 130; x += 25) r('#403564', x - (z % 2) * 12, z + 1, 2, 9);
      }
      function crate(x, z, b) {
        r('#311f44', x, z, b, b);
        r('#d7794e', x + 2, z + 2, b - 4, b - 4);
        r('#874047', x + 5, z + 5, b - 10, b - 10);
        line('#672e44', x + 4, z + 4, x + b - 8, z + b - 8, 4);
        for (let d of [1, -1])
          line('#ffb45c', x + (d === 1 ? 3 : b - 7), z + 3, x + (d === 1 ? b - 7 : 3), z + b - 7, 4);
        r(y, x + 2, z + 2, b - 4, 2);
        r('#ffcf73', x + 2, z + 2, 2, b - 4);
        for (let a of [3, b - 5]) for (let h of [3, b - 5]) r('#61334b', x + a, z + h, 2, 2);
      }
      crate(108, 11, 20);
      crate(108, 30, 20);
      crate(-4, 24, 25);
      r(k, 25, 57, 42, 5);
      r(k, 67, 57, 45, 5);
      crate(70, 23, 38);
      // Spring-loaded sorting robot and its two orange grippers.
      for (let x of [28, 45]) {
        oval(k, x + 4, 54, 7);
        oval('#53769b', x + 4, 54, 4);
        oval(c, x + 4, 54, 2);
      }
      bevel(k, 27, 36, 29, 17);
      r('#8c92ca', 30, 38, 23, 12);
      r(y, 34, 41, 16, 6);
      r(k, 35, 41, 3, 6);
      r(k, 41, 41, 3, 6);
      r(k, 35, 13, 2, 7);
      oval(k, 36, 13, 4);
      oval(p, 36, 13, 3);
      r(w, 35, 11, 2, 2);
      bevel(k, 20, 17, 41, 24, 4);
      bevel('#92cbea', 22, 19, 37, 20, 3);
      bevel(w, 24, 19, 31, 17);
      bevel('#131332', 30, 23, 28, 13);
      r(c, 37, 26, 4, 7);
      r(c, 49, 26, 4, 7);
      r(w, 37, 26, 3, 2);
      r(w, 49, 26, 3, 2);
      r('#e65766', 21, 28, 6, 7);
      r(p, 21, 28, 6, 2);
      bevel(k, 44, 39, 28, 10);
      r('#4d81b0', 46, 41, 18, 6);
      r(w, 46, 41, 16, 2);
      r(k, 60, 38, 9, 13);
      r(y, 62, 40, 5, 9);
      line(c, 8, 56, 19, 56, 2);
      line(w, 13, 51, 21, 51);
      glitter(63, 23, y);
      glitter(73, 16, w, 2);
      glitter(103, 47, w);
    } else if (id === 4) {
      sky(['#191044', '#402590', '#7644c2', '#b459c8', '#fa699f'], 48);
      stars(34);
      oval('#ffcaa5', 24, 17, 11);
      oval('#914cbc', 19, 13, 10);
      city(48, '#21174d');
      r('#201834', 0, 48, 128, 25);
      const colors = [p, c, m, y];
      for (let i = 0; i < 4; i++) {
        for (let z = 0; z < 60; z++) {
          const a = 5 + z * 0.31,
            x = 78 - z * 0.22 + (i - 2) * a;
          r(k, x, 13 + z, a + 1);
          r(colors[i] + '44', x + 1, 13 + z, a - 1);
          if (z % 11 === 0) r('#eee6ff55', x, 13 + z, a);
        }
        const a = 4 + i * 27;
        bevel(k, a, 55, 26, 15);
        bevel(colors[i], a + 2, 57, 22, 11);
        r(w, a + 4, 57, 18, 2);
        r(k, a + 5, 62, 16, 3);
        for (let z of [9 + i * 2, [28, 21, 35, 15][i]]) {
          const b = 5 + z * 0.31,
            x = 78 - z * 0.22 + (i - 2) * b;
          line(colors[i] + '66', x + b * 0.45 - 1, 4 + z, x + b * 0.5 - 1, 13 + z, 3);
          bevel(colors[i], x + 1, 13 + z, b - 1, 5, 1);
          r(w, x + 2, 13 + z, b - 3, 2);
        }
      }
      for (const [x, z, col] of [
        [32, 20, p],
        [101, 22, c],
        [46, 33, y],
      ]) {
        r(k, x, z - 11, 4, 16);
        r(col, x + 1, z - 10, 2, 13);
        oval(k, x - 2, z + 2, 5, 4);
        oval(col, x - 2, z + 2, 4, 3);
        r(col, x + 2, z - 10, 7, 3);
        r(w, x - 4, z, 3, 2);
      }
      glitter(112, 10, y);
      glitter(55, 59, w, 5);
      glitter(17, 44, c);
    } else if (id === 5) {
      stars(100);
      for (let i = 0; i < 10; i++) {
        const x = rng(140),
          z = rng(78);
        line(v, x, z, x + 15, z - 7);
      }
      // A candy-striped gas giant beyond the crystal belt.
      oval('#513091', 99, 21, 17);
      oval('#a254d8', 98, 19, 15);
      for (let i = -13; i < 15; i++) {
        const a = Math.round(Math.sqrt(225 - i * i));
        if ((i + 15) % 8 < 4) r(i < 1 ? '#e580ec' : '#7c39b4', 98 - a, 19 + i, 2 * a);
      }
      line(y, 70, 35, 104, 26, 2);
      line(y, 104, 26, 124, 15, 2);
      line(p, 70, 37, 99, 30);
      function gem(x, z, b, col) {
        for (let i = -b; i <= b; i++) {
          const a = Math.round((b - Math.abs(i)) * 0.7);
          r(k, x - a - 1, z + i, 2 * a + 3);
          r(col, x - a, z + i, a * 2 + 1);
          r('#fff8dd', x - a, z + i, Math.max(1, a * 0.65));
          r('#50257666', x + 1, z + i, a);
        }
        glitter(x, z - b, w, 2);
      }
      gem(110, 53, 9, c);
      gem(79, 9, 7, y);
      gem(22, 18, 6, m);
      gem(86, 44, 6, p);
      for (const [x, z] of [
        [26, 45],
        [36, 54],
      ]) {
        line('#a72f99', x - 23, z + 12, x, z, 6);
        line(p, x - 19, z + 11, x, z, 5);
        line(y, x - 14, z + 9, x, z, 3);
        line(w, x - 9, z + 6, x, z, 2);
      }
      // Each flat-colored polygon is rasterized on integer scanlines.
      function panel(color, ...pairs) {
        for (let z = 0; z < 72; z++) {
          const x = [];
          for (let i = 0, j = pairs.length - 2; i < pairs.length; j = i, i += 2) {
            if (z >= pairs[i + 1] !== z >= pairs[j + 1])
              x.push(
                Math.round(
                  pairs[i] + ((z - pairs[i + 1]) * (pairs[j] - pairs[i])) / (pairs[j + 1] - pairs[i + 1]),
                ),
              );
          }
          x.sort((u, v) => u - v);
          for (let i = 0; i < x.length; i += 2) r(color, x[i], z, x[i + 1] - x[i] + 1);
        }
      }
      panel('#758eda', 17, 20, 50, 28, 35, 44, 27, 43);
      panel(w, 17, 20, 50, 28, 37, 34, 21, 27);
      panel('#ff457a', 17, 20, 26, 22, 30, 30, 21, 27);
      panel('#6270b3', 38, 45, 61, 30, 53, 57, 39, 64);
      panel(w, 39, 47, 60, 31, 54, 52, 39, 64);
      panel('#ff457a', 39, 58, 54, 47, 53, 57, 39, 64);
      panel('#8876c4', 19, 41, 58, 24, 76, 21, 66, 32, 29, 56);
      panel('#bed4f7', 19, 41, 58, 24, 76, 21, 65, 30, 28, 53);
      panel(w, 19, 41, 58, 24, 76, 21, 29, 48);
      panel('#ff5277', 62, 23, 76, 21, 68, 29);
      panel('#104474', 39, 33, 48, 25, 55, 25, 59, 29, 44, 37);
      panel(c, 42, 32, 48, 26, 55, 26, 56, 29, 45, 35);
      r(w, 46, 29, 4, 2);
      r(w, 49, 27, 4, 2);
      line(p, 26, 42, 35, 38, 2);
      line('#404a88', 35, 46, 45, 41, 2);
      line(c, 34, 19, 43, 15, 2);
      glitter(82, 59, w, 3);
      glitter(15, 41, c, 2);
      glitter(66, 19, w);
    } else {
      sky(['#131336', '#23214c', '#32355d', '#414473']);
      stars(24);
      r('#453363', 0, 55, 128, 19);
      r('#b077a9', 0, 55, 128, 2);
      r('#241e4a', 0, 66, 128, 8);
      bevel(k, 20, 6, 79, 50, 4);
      bevel('#9d75ab', 22, 8, 75, 46, 3);
      bevel('#f4d9b8', 22, 8, 68, 46, 3);
      r(w, 26, 8, 61, 2);
      r('#cea18d', 23, 49, 66, 4);
      for (let i = 0; i < 4; i++) r('#633f75', 91, 17 + i * 3, 5);
      bevel('#865f72', 26, 12, 49, 35, 3);
      bevel('#163141', 28, 14, 45, 31, 3);
      bevel('#166157', 30, 16, 41, 26);
      for (let i = 17; i < 43; i += 3) r('#0f524d', 31, i, 39);
      line(g, 34, 21, 41, 27, 3);
      line(g, 41, 27, 34, 33, 3);
      r(g, 46, 33, 12, 3);
      r('#a7ffc7', 46, 33, 12);
      r('#24425d', 78, 19, 9, 4);
      r(k, 78, 26, 9, 4);
      r(g, 81, 35, 3, 3);
      bevel(k, 30, 53, 52, 8);
      r('#895874', 33, 55, 46, 3);
      bevel(k, 10, 57, 64, 13);
      r('#c197a0', 12, 59, 60, 9);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 11; i++) r(i === 10 ? p : w, 14 + i * 5 - j, 60 + j * 4, 4, 3);
      bevel(k, 79, 31, 33, 36, 2);
      r('#4857ae', 81, 33, 29, 32);
      r('#8199f5', 81, 33, 29, 2);
      r('#182042', 85, 33, 20, 12);
      r('#c4deed', 89, 33, 14, 10);
      r('#273b69', 96, 34, 4, 8);
      r('#fff3cf', 85, 49, 21, 16);
      r(p, 85, 49, 21, 4);
      for (let i = 0; i < 3; i++) r('#a68793', 87, 55 + i * 3, 16);
      glitter(111, 17, c, 4);
      glitter(10, 40, g);
      glitter(117, 28, y, 2);
    }
    ctx.restore();
  }
  const games = [drive, bounce, snake, boxes, beat, space, terminal];
  function tag(name, cls, label) {
    const el = document.createElement(name);
    if (cls) el.className = cls;
    if (label !== undefined) el.textContent = label;
    if (name === 'button') el.type = 'button';
    return el;
  }

  window.IslandTrips.register('arcade', ({ d, t, motion, award, has, read, write, go }) => {
    const labels = [
      t('沿湾飞驰', 'Coast Rush'),
      t('星灯弹珠', 'Star Bounce'),
      t('青柠小蛇', 'Lime Snake'),
      t('码头仓库', 'Dock Boxes'),
      t('夜车节拍', 'Night Beat'),
      t('月尘巡航', 'Moon Drift'),
      t('老式终端', 'Retro PC'),
    ];
    const tips = [
      t(
        '左右换道，超越 12 辆车。三颗心用完前，看看你能开多远。',
        'Switch lanes to pass 12 cars. How far can you go with three hearts?',
      ),
      t(
        '左右移动滑板，弹碎 12 块砖。用板的两端改变球路。',
        'Break 12 bricks. Slide the paddle, aiming with its edges.',
      ),
      t(
        '吃 5 颗红果，别碰到尾巴。从边缘出去会从另一边回来。',
        'Eat 5 red fruits. Cross an edge to wrap around. Avoid your tail.',
      ),
      t(
        '把木箱推到绿色菱形上，不可拉回。解开第一间即得卡，共有三间。',
        'Push boxes onto every green diamond. Clear one room for the card, then try two more.',
      ),
      t(
        '色块落在横线时按对应键，命中 10 拍。可用 D F J K。',
        'Hit 10 notes at the line. Use D F J K or tap each lane.',
      ),
      t(
        '在 45 秒内收集 8 枚晶体。点星空自动飞行，也可按住方向键。',
        'Collect 8 crystals in 45 seconds. Tap to fly, or hold the arrow keys.',
      ),
      t(
        '按顺序输入屏幕上每个箭头顺时针旋转后的方向。第一轮转 90°，然后 180°、270°。',
        'Rotate each arrow clockwise and enter them in order. Turn 90° in round one, then 180° and 270°.',
      ),
    ];
    const descriptions = [
      t('超车', 'Passed'),
      t('碎砖', 'Bricks'),
      t('红果', 'Fruit'),
      t('房间', 'Rooms'),
      t('节拍', 'Hits'),
      t('晶体', 'Crystals'),
      t('口令', 'Passwords'),
    ];
    const card = (i) => 'arcade-' + (i + 1);
    const saved = read({});
    const best = games.map((_, i) =>
      Number.isSafeInteger(saved?.best?.[i]) ? Math.max(0, saved.best[i]) : 0,
    );
    let slow = typeof saved?.slow === 'boolean' ? saved.slow : !motion();
    const persist = () => write({ best: [...best], slow });
    const root = tag('section', 'px-arcade');
    root.lang = t('zh-CN', 'en');
    d.body.replaceChildren(root);
    let active = -1,
      hidden = false,
      destroyed = false,
      raf = 0,
      last = 0,
      game,
      canvas,
      g,
      points,
      state;
    let controls, scoreLabel, bestLabel, button, veil, slowButton;
    const held = new Set();
    const sfx = (type) => window.site?.chime?.(type);
    const live = () => !destroyed && !hidden && !document.hidden;
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      held.clear();
    };
    function action(text, cls, fn) {
      const el = tag('button', 'px-btn ' + cls, text);
      el.onclick = fn;
      return el;
    }
    function lobby(focus = -1) {
      stop();
      active = -1;
      state = 'lobby';
      game = null;
      root.dataset.machine = 'hall';
      root.replaceChildren();
      const head = tag('div', 'px-bunting');
      head.append(
        tag('b', '', '★  PIXEL  ARCADE  ★'),
        tag('span', '', t('纪念卡', 'Cards') + '  ' + games.filter((_, i) => has(card(i))).length + ' / 7'),
      );
      const cabinets = tag('div', 'px-row');
      for (let i = 0; i < 7; i++) {
        const machine = tag('button', 'px-cab');
        machine.dataset.cabinet = ids[i];
        machine.style.setProperty('--phosphor', hues[i]);
        const img = document.createElement('canvas');
        img.width = 128;
        img.height = 72;
        img.setAttribute('aria-hidden', 'true');
        drawTitle(img.getContext('2d'), i);
        const monitor = tag('span', 'px-monitor');
        monitor.append(img);
        const pad = tag('span', 'px-pad');
        pad.setAttribute('aria-hidden', 'true');
        pad.append(tag('i', ''), tag('i', ''), tag('i', ''));
        const title = tag('span', 'px-legend');
        title.append(tag('span', '', String(i + 1).padStart(2, '0')), tag('strong', '', labels[i]));
        const record = tag(
          'span',
          'px-record',
          has(card(i)) ? t('★ 已收藏', '★ Collected') : t('目标 ', 'Goal ') + goals[i],
        );
        record.append(tag('b', '', 'HI ' + String(best[i]).padStart(2, '0')));
        machine.append(title, monitor, pad, record);
        machine.onclick = () => openGame(i);
        cabinets.append(machine);
      }
      const exit = tag('button', 'px-exit');
      exit.dataset.arcade = 'neon';
      exit.append(tag('b', '', '↗'), tag('span', '', t('逛霓虹雨巷', 'Neon district')));
      exit.onclick = () => go('neon');
      cabinets.append(exit);
      root.append(head, cabinets);
      d.body.scrollTop = 0;
      if (focus >= 0) cabinets.children[focus].focus();
    }

    function paint() {
      if (!game) return;
      g.imageSmoothingEnabled = false;
      game.draw(g);
      canvas.dataset.score = String(points);
    }
    function meter() {
      const done = has(card(active));
      scoreLabel.textContent = descriptions[active] + '  ' + points + ' / ' + goals[active];
      bestLabel.textContent = (done ? '★ ' : '') + 'HI ' + String(best[active]).padStart(2, '0');
      bestLabel.classList.toggle('px-clear', done);
    }
    function updateButtons() {
      const running = state === 'run';
      const paused = state === 'pause';
      button.textContent = running
        ? t('暂停', 'Pause')
        : state === 'ready'
          ? t('开始', 'Start')
          : paused
            ? t('继续', 'Resume')
            : t('再来一局', 'Play again');
      veil.hidden = ['ready', 'run'].includes(state);
      if (!veil.hidden)
        veil.textContent = paused
          ? t('已暂停', 'Paused')
          : state === 'win'
            ? t('挑战成功', 'Stage clear')
            : t('本局结束', 'Game over');
      root.dataset.run = state;
    }
    function point(freq = 659) {
      points++;
      if (points > best[active]) {
        best[active] = points;
        persist();
      }
      if (points === goals[active] && !has(card(active))) award(card(active));
      sfx(freq);
      meter();
    }
    function end(won) {
      stop();
      state = won || points >= goals[active] ? 'win' : 'over';
      updateButtons();
      paint();
      sfx(state === 'win' ? 'win' : 'fail');
    }
    function tick(now) {
      raf = 0;
      if (!live() || state !== 'run') return;
      const dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 0;
      last = now;
      game.tick?.(dt * (slow ? 0.66 : 1), held);
      paint();
      if (state === 'run' && game.tick) raf = requestAnimationFrame(tick);
    }
    function begin() {
      if (!live()) return;
      if (state === 'over' || state === 'win') reset();
      if (state === 'run') return;
      state = 'run';
      last = 0;
      updateButtons();
      if (game.tick && !raf) raf = requestAnimationFrame(tick);
    }
    function pause() {
      if (state !== 'run') return;
      stop();
      state = 'pause';
      updateButtons();
    }
    function reset() {
      stop();
      points = 0;
      state = 'ready';
      game = games[active]({ point, end, sfx, points: () => points, slow: () => slow });
      updateButtons();
      meter();
      paint();
    }
    function command(k) {
      if (!live() || active < 0 || !game.controls.includes(k) || state === 'over' || state === 'win') return;
      if (state !== 'run') begin();
      game.act(k);
      paint();
    }
    function openGame(index) {
      stop();
      active = index;
      root.dataset.machine = ids[index];
      root.style.setProperty('--phosphor', hues[index]);
      const back = action(t('‹ 大厅', '‹ Lobby'), 'px-back', () => lobby(index));
      back.dataset.arcade = 'lobby';
      const title = tag('header', 'px-head');
      scoreLabel = tag('span', 'px-score');
      scoreLabel.setAttribute('aria-live', 'polite');
      bestLabel = tag('span', 'px-best');
      title.append(back, tag('h3', '', labels[index]), scoreLabel, bestLabel);
      const stage = tag('div', 'px-stage');
      canvas = scene();
      g = canvas.getContext('2d');
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', labels[index] + ' · ' + tips[index]);
      veil = tag('div', 'px-veil');
      veil.setAttribute('role', 'status');
      stage.append(canvas, veil);
      const menu = tag('div', 'px-panel');
      const info = tag('p', 'px-tips', tips[index]);
      const nav = tag('div', 'px-keys');
      button = action('', 'px-start', () => (state === 'run' ? pause() : begin()));
      button.dataset.arcade = 'start';
      const replay = action(t('重置', 'Reset'), 'px-reset', () => reset());
      replay.dataset.arcade = 'reset';
      slowButton = action(t('慢速', 'Slow'), 'px-slow', () => {
        slow = !slow;
        persist();
        slowButton.setAttribute('aria-pressed', String(slow));
        paint();
      });
      slowButton.setAttribute('aria-pressed', String(slow));
      nav.append(button, replay);
      if (![3, 6].includes(index)) nav.append(slowButton);
      controls = tag('div', 'px-controls');
      menu.append(info, controls, nav);
      const screen = tag('div', 'px-screen');
      screen.append(stage, menu);
      root.replaceChildren(title, screen);
      reset();
      for (const k of game.controls) {
        const legend = index === 4 ? 'DFJK'[k] : k === 4 ? '↶' : arrows[k];
        const el = tag('button', 'px-key', legend);
        el.dataset.pad = String(k);
        el.style.setProperty('--key', hues[k]);
        const names = [t('左', 'Left'), t('上', 'Up'), t('下', 'Down'), t('右', 'Right'), t('撤销', 'Undo')];
        el.setAttribute('aria-label', index === 4 ? legend : names[k]);
        el.onpointerdown = (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          el.setPointerCapture(e.pointerId);
          held.add(k);
          command(k);
        };
        el.onlostpointercapture = () => held.delete(k);
        el.onclick = (e) => {
          if (!e.detail) command(k);
        };
        controls.append(el);
      }
      const aim = (e) => {
        if (!game.point || !live() || state === 'over' || state === 'win') return;
        if (e.type === 'pointerdown') {
          if (e.button !== 0) return;
          canvas.setPointerCapture(e.pointerId);
          begin();
        } else if (!canvas.hasPointerCapture(e.pointerId) || ![1, 5].includes(index)) return;
        const r = canvas.getBoundingClientRect();
        game.point(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
        paint();
      };
      if (game.point) {
        canvas.onpointerdown = aim;
        canvas.onpointermove = aim;
        canvas.dataset.cursor = 'hand';
      }
      d.body.scrollTop = 0;
      canvas.focus({ preventScroll: true });
    }

    function key(e) {
      if (!live() || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      if (active < 0) {
        if (e.type === 'keydown' && !e.repeat && /^[1-7]$/.test(e.key)) {
          e.preventDefault();
          openGame(Number(e.key) - 1);
        }
        return;
      }
      if (e.key === 'Escape' && e.type === 'keydown') {
        cancel(e);
        return;
      }
      const k = e.key.toLowerCase();
      if (e.type === 'keydown' && !e.repeat && k === 'p') {
        e.preventDefault();
        state === 'run' ? pause() : begin();
        return;
      }
      if (k === ' ' || k === 'enter') {
        if (e.type === 'keydown' && !e.repeat && e.target === canvas) {
          e.preventDefault();
          state === 'run' ? pause() : begin();
        }
        return;
      }
      const index = active === 4 ? 'dfjk'.indexOf(k) : -1;
      const direction =
        index >= 0
          ? index
          : {
              arrowleft: 0,
              a: 0,
              arrowup: 1,
              w: 1,
              arrowdown: 2,
              s: 2,
              arrowright: 3,
              d: 3,
              z: 4,
              backspace: 4,
            }[k];
      if (direction === undefined || !game.controls.includes(direction)) return;
      e.preventDefault();
      if (e.type === 'keyup') {
        held.delete(direction);
        return;
      }
      if (e.repeat) return;
      held.add(direction);
      command(direction);
    }
    function cancel(e) {
      if (active < 0) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      lobby(active);
    }
    document.addEventListener('keydown', key);
    document.addEventListener('keyup', key);
    window.addEventListener('blur', pause);
    d.el.addEventListener('cancel', cancel, true);
    d.pause = (value) => {
      hidden = value;
      if (value) pause();
    };
    d.resume = () => {
      hidden = false;
    };
    d.destroy = () => {
      destroyed = true;
      stop();
      document.removeEventListener('keydown', key);
      document.removeEventListener('keyup', key);
      window.removeEventListener('blur', pause);
      d.el.removeEventListener('cancel', cancel, true);
    };
    lobby();
  });
})();
