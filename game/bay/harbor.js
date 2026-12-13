// Moonwake Bay. The coastline, paths and skyline are laid out independently
// on wide and narrow charts. Decor repeats from a fixed seed after every visit.
(() => {
  'use strict';

  const places = {
    farm: ['星灯田', 'Lamp Farm', [0.165, 0.294], [0.224, 0.224]],
    cave: ['月晶矿洞', 'Moon Mine', [0.473, 0.279], [0.746, 0.218]],
    market: ['潮汐集市', 'Tide Market', [0.185, 0.74], [0.235, 0.525]],
    forge: ['修造铺', 'Workshop', [0.49, 0.714], [0.742, 0.532]],
    cottage: ['海边小屋', 'Cottage', [0.794, 0.291], [0.227, 0.836]],
    festival: ['星灯节', 'Lantern Fair', [0.813, 0.789], [0.746, 0.845]],
  };
  const outline = '#152942',
    cream = '#fff9d7',
    white = '#fffdf3';
  const rock = ['#263953', '#5d515f', '#905850', '#b77042', '#d99245', '#ffca64', '#ffed92'];
  const granite = ['#183451', '#38485f', '#5c637a', '#808698', '#a0adad', '#c8cfb9', '#eee7ba'];
  const wood = ['#2b2234', '#633334', '#954830', '#bf6735', '#e79240', '#ffc860', '#fff293'];
  const grass = ['#10393d', '#08644e', '#10864a', '#40a837', '#84c837', '#b9e43e', '#f1ee66'];
  const oak = ['#103140', '#084b40', '#046546', '#099240', '#5ec42d', '#a9dd29', '#e7f45a'];
  const fir = ['#132e43', '#0c464b', '#106256', '#188955', '#2baa59', '#74d358', '#c0ed5a'];
  const blossom = ['#522e50', '#972c56', '#c94166', '#f4587c', '#ff8697', '#ffbcc2', '#ffe0d9'];
  const red = ['#502435', '#702534', '#aa302d', '#e44827', '#ff632a', '#ff9e45', '#ffd268'];
  const blue = ['#14334a', '#1a4365', '#1c5f89', '#197dad', '#27acca', '#62dfec', '#b2fff4'];
  const water = [
    '#084d9b',
    '#025eb0',
    '#067ac2',
    '#008bd0',
    '#00a3d9',
    '#07bdcf',
    '#28dacf',
    '#89eee0',
    '#dcfdf0',
  ];

  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  function brush(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const box = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const dot = (x, y, color) => box(x, y, 1, 1, color);
    const line = (x, y, a, b, color, n = 1) => {
      const count = Math.max(1, Math.abs(x - a), Math.abs(y - b));
      for (let i = 0; i <= count; i++) box(x + ((a - x) * i) / count, y + ((b - y) * i) / count, n, n, color);
    };
    const oval = (x, y, w, h, color) => {
      for (let i = -h; i <= h; i++) {
        const r = Math.round(Math.sqrt(Math.max(0, 1 - (i / (h + 0.2)) ** 2)) * w);
        box(x - r, y + i, 2 * r + 1, 1, color);
      }
    };
    const stamp = (x, y, pic, colors) => {
      pic
        .trim()
        .split(/\s+/)
        .forEach((row, j) => {
          for (let i = 0; i < row.length; i++) if (row[i] !== '.') dot(x + i, y + j, colors[row[i]]);
        });
    };
    return { ctx, box, line, dot, oval, stamp };
  }

  function town(W, H, compact, built) {
    const canvas = surface(W, H);
    const { ctx, box, line, dot, oval, stamp } = brush(canvas);
    const lights = [],
      smoke = [],
      glints = [],
      paths = [];
    const anchors = {};
    for (const [id, data] of Object.entries(places)) {
      const [x, y] = data[compact ? 3 : 2];
      anchors[id] = [Math.round(x * W), Math.round(y * H)];
    }
    const { farm, cave, market, forge, cottage, festival: fair } = anchors;
    let seed = 203;
    const rnd = (n) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    };
    const choose = (list) => list[rnd(list.length)];
    const glow = (x, y, r, intensity = 1) => lights.push([x, y, r, intensity]);

    // A little trigonometric noise carves inlets on the sea side. The stream
    // ends in the bay, opening from a deep cut between the houses.
    function coast(y) {
      const f = y / H;
      let width = compact
        ? 0.956 - 0.42 * Math.min(1, Math.max(0, (f - 0.542) * 6.8))
        : 0.965 - 0.33 * Math.min(1, Math.max(0, (f - 0.303) * 4.8));
      if (f > 0.78) width -= Math.pow((f - 0.78) / 0.22, 3) * 0.62;
      return (width + 0.023 * Math.sin(f * 17) + 0.016 * Math.sin(f * 33)) * W + Math.sin(y * 0.7) * 1.3;
    }
    function stream(y) {
      const f = y / H;
      return Math.round(
        W * ((compact ? 0.485 : 0.326) + 0.025 * Math.sin(f * 11) + 0.013 * Math.cos(f * 22)) +
          1.7 * Math.sin(y * 0.4),
      );
    }
    function depth(x, y) {
      const distance = x - coast(y);
      if (distance > 0) return distance;
      return 8 + Math.sin(y * 0.26) * 1.7 - Math.abs(x - stream(y));
    }
    const ground = (x, y) => depth(x, y) < -2;
    // Batch the opaque ground instead of sending a draw call for every pixel.
    const base = ctx.createImageData(W, H);
    const rgba = Object.fromEntries(
      [...water, ...grass, ...rock].map((hex) => {
        const rgb = parseInt(hex.slice(1), 16);
        return [hex, new Uint8ClampedArray([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255])];
      }),
    );
    for (let y = 0; y < H; y++) {
      const shore = coast(y),
        river = stream(y),
        wet = 8 + Math.sin(y * 0.26) * 1.7;
      for (let x = 0; x < W; x++) {
        const dist = Math.max(x - shore, wet - Math.abs(x - river));
        let color;
        if (dist > 0) {
          const wave =
            Math.sin(y * 0.24 + x * 0.042) * 0.8 +
            Math.sin(0.18 * x - 0.1 * y) * 0.7 +
            Math.sin(1.91 * y) * 0.5;
          const shade =
            dist < 2 ? 8 : Math.floor(6.9 - Math.min(4.3, dist * 0.1) + wave * 0.86 + rnd(8) * 0.07);
          color = water[shade];
        } else if (dist > -5) {
          color = rnd(7) === 0 ? rock[5] : rock[6];
        } else if (dist > -11) {
          const dark = dist < -9 || dist > -6;
          color = rock[dark ? 2 : 3 + rnd(3)];
        } else {
          const grain = Math.sin(x * 0.012 + y * 0.18) * 0.4 + Math.sin(x * 0.12 + y * 0.04) * 0.32;
          const shade = dist > -13 ? 2 : Math.round(4.2 + grain + rnd(10) * 0.042);
          color = grass[shade];
        }
        base.data.set(rgba[color], 4 * (y * W + x));
      }
    }
    ctx.putImageData(base, 0, 0);
    for (let i = 0; i < (W * H) / 15; i++) {
      const x = rnd(W),
        y = rnd(H),
        d = depth(x, y);
      if (d > 4) {
        box(x, y, 1 + rnd(6), 1, choose(['#06649e6e', '#20dfecaa', '#98f9fa88']));
        if (!rnd(24)) glints.push([x, y, rnd(30)]);
      } else if (d < -12) {
        const color = choose([grass[5], grass[3], grass[5], grass[4]]);
        box(x, y, rnd(3) + 1, 1, color);
        if (!rnd(5)) dot(x - 1, y - 1, color);
      }
    }

    function flowers(x, y, n, r = 5) {
      const petals = choose(['#ffc334', '#ff5140', '#ff6e9e', white, '#dbe8ff']);
      for (let j = 0; j < n; j++) {
        const X = x + rnd(2 * r) - r,
          Y = y + rnd(4) - 2;
        box(X, Y, 2, 2, grass[2]);
        box(X, Y - 1, 2, 1, petals);
        dot(X, Y - 2, white);
      }
    }
    function tuft(x, y, r, p) {
      oval(x, y, r, r, p[0]);
      oval(x, y - 1, r - 1, r - 1, p[2]);
      oval(x, y - 2, r - 1, r - 2, p[3]);
      oval(x - 1, y - 3, Math.max(1, r - 2), Math.max(1, r - 3), p[4]);
      box(x - 1, y - r, 2, 1, p[6]);
      for (let i = 0; i < r * r * 0.85; i++) {
        const a = rnd(2 * r - 1) - r + 1,
          b = rnd(2 * r - 1) - r + 1;
        if (a * a + b * b < r * r - 2) {
          const tone = Math.max(1, Math.min(6, Math.floor(3.6 + ((a + b) * -1.6) / r + rnd(3) - 1)));
          box(x + a, y + b, rnd(2) + 1, 1, p[tone]);
        }
      }
    }
    function tree(x, y, r, p = oak) {
      oval(x + 3, y, Math.round(1.45 * r), Math.round(0.55 * r), '#10384160');
      box(x - 2, y - r, 5, r + 2, wood[1]);
      box(x - 1, y - r, 2, r + 1, wood[3]);
      line(x, y - 3, x - r, y - r, wood[1], 2);
      line(x + 1, y - 4, x + r, y - r - 1, wood[1], 2);
      tuft(x, y - r - 3, r + 1, p);
      tuft(x - r + 1, y - r - 1, r - 2, p);
      tuft(x + r - 2, y - r - 1, r - 2, p);
      tuft(x - 2, y - 2 * r - 1, r - 1, p);
      if (p !== blossom && !rnd(3)) {
        for (let j = 0; j < 5; j++) {
          const X = x + rnd(2 * r) - r,
            Y = y - r - rnd(r);
          box(X, Y, 2, 2, '#fa493b');
          dot(X, Y, '#ffe04c');
        }
      }
    }
    function pine(x, y, h) {
      oval(x + 2, y, 7, 2, '#12314170');
      box(x - 1, y - 8, 3, 9, wood[1]);
      for (let i = 0; i < h - 3; i++) {
        const half = Math.round(i * 0.26) - (i % 7 === 0 ? 2 : 0);
        if (half < 0) continue;
        box(x - half, y - h + i, 1 + 2 * half, 1, fir[0]);
        box(x - half, y - h + i, half + Math.floor(half * 0.42), 1, fir[i % 7 < 2 ? 2 : 3]);
        box(x - half, y - h + i, Math.floor(half * 0.85), 1, fir[i % 7 < 2 ? 3 : 4]);
        if (i % 7 === 1 || !rnd(4)) dot(x - half, y - h + i, fir[5]);
      }
    }
    function boulder(x, y, r, p = granite) {
      const h = Math.max(2, Math.round(r * 0.73));
      oval(x, y, r, h, p[0]);
      oval(x, y - 1, r - 1, h - 1, p[2]);
      oval(x - 1, y - 2, Math.max(1, r - 2), Math.max(1, h - 2), p[3]);
      box(x - r + 2, y - h + 1, r + 1, 2, p[4]);
      box(x - r + 3, y - h, r, 1, p[5]);
      dot(x + 1, y, p[2]);
      dot(x - 1, y + 1, p[2]);
    }
    function fence(x, y, n) {
      box(x, y - 2, n * 7 + 1, 2, wood[1]);
      box(x, y - 2, n * 7 + 1, 1, wood[5]);
      for (let j = 0; j <= n; j++) {
        const X = x + j * 7;
        box(X - 1, y - 4, 3, 7, wood[1]);
        box(X, y - 4, 1, 6, wood[4]);
        box(X - 1, y - 4, 2, 1, cream);
      }
    }
    function light(x, y, lit = true) {
      box(x - 1, y - 11, 2, 12, wood[0]);
      box(x - 2, y - 15, 5, 6, outline);
      box(x - 1, y - 14, 3, 4, lit ? '#ffa83d' : rock[4]);
      if (lit) {
        box(x - 1, y - 13, 2, 2, cream);
        glow(x, y - 12, 9);
      }
      box(x - 3, y - 16, 7, 2, red[1]);
      box(x - 2, y - 17, 5, 1, red[4]);
      dot(x, y - 18, wood[6]);
    }
    function path(points, radius) {
      const trail = [];
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1],
          [X, Y] = points[i];
        const len = Math.ceil(Math.hypot(X - x, Y - y));
        for (let j = 0; j < len; j++) {
          const t = j / len,
            wave = Math.sin(t * Math.PI) * 1.8;
          trail.push([Math.round(x + (X - x) * t + wave), Math.round(y + (Y - y) * t + wave)]);
        }
      }
      for (const r of [radius + 2, radius + 1, radius]) {
        for (const [x, y] of trail) {
          if (!ground(x, y)) continue;
          oval(x, y, r, Math.max(2, r - 2), r === radius ? rock[5] : r === radius + 1 ? rock[4] : grass[3]);
        }
      }
      for (const [x, y] of trail) {
        if (!ground(x, y)) continue;
        const a = x + rnd(radius * 2) - radius,
          b = y + rnd(radius + 1) - radius * 0.5;
        box(a, b, 1 + rnd(3), 1, choose([rock[4], rock[6], rock[6]]));
      }
      paths.push(trail);
    }

    // The old hillside forest. Clumps leave a clear strip at the water's edge.
    for (let i = 0; i < 32; i++) {
      const x = rnd(W),
        y = rnd(H);
      if (depth(x, y) < -16) flowers(x, y, 4);
    }
    const top = cave[1] - 40;
    for (let y = -7; y <= top + 4; y += 10) {
      for (let x = -5; x < W; x += 11) {
        if (depth(x, y) > -8) continue;
        const [X, Y] = [x + rnd(6), y + rnd(6)];
        if (!rnd(3)) pine(X, Y, 18 + rnd(20));
        else tree(X, Y, 6 + rnd(5), !rnd(9) ? blossom : oak);
      }
    }
    for (let y = 25; y <= H; y += 11) {
      for (const x of [0, 8 + rnd(6)]) {
        if (depth(x, y) < -12) tree(x, y, 7 + rnd(6), !rnd(4) ? blossom : oak);
      }
    }

    const bridgeY = farm[1] + 8,
      bridgeX = stream(bridgeY);
    const fordY = market[1] + 6,
      fordX = stream(fordY);
    const roadY = Math.round((farm[1] + market[1]) * 0.5);
    const cross = [Math.max(stream(roadY) + 20, Math.round((forge[0] + market[0]) * 0.55)), roadY];
    const south = [compact ? Math.round(W * 0.44) : Math.round(W * 0.572), fair[1] - 4];
    path(
      [
        [farm[0], farm[1]],
        [farm[0] + 11, bridgeY - 5],
        [bridgeX - 10, bridgeY],
        [bridgeX + 10, bridgeY],
        [cave[0], cave[1] + 6],
      ],
      5,
    );
    path(
      [
        [cave[0], cave[1] + 5],
        [cave[0] + 7, roadY - 7],
        cross,
        [forge[0] - 17, roadY + 11],
        [forge[0], forge[1] + 7],
      ],
      6,
    );
    path(
      [
        [market[0], market[1] + 9],
        [fordX - 11, fordY],
        [fordX + 11, fordY],
        [forge[0], forge[1] + 7],
      ],
      5,
    );
    path(
      [
        [farm[0] - 4, farm[1] + 1],
        [farm[0] - 23, roadY - 3],
        [market[0] + 5, roadY + 11],
        [market[0], market[1] + 8],
      ],
      5,
    );
    if (compact) {
      path(
        [
          [market[0], market[1] + 5],
          [market[0] + 15, market[1] + 36],
          [cottage[0] - 12, cottage[1] - 16],
          cottage,
          south,
        ],
        5,
      );
    } else {
      path(
        [[cave[0], cave[1] + 7], [cave[0] + 55, cave[1] + 21], [cottage[0] - 36, cottage[1] + 6], cottage],
        4,
      );
      path([[forge[0], forge[1] + 6], south], 5);
      path([[cottage[0] - 33, cottage[1] + 5], [W * 0.612, roadY], [W * 0.56, roadY + 16], south], 4);
    }
    for (let i = 0; i < 11; i++) {
      boulder(fordX - 15 + i * 3, fordY + Math.sin(i * 0.63) * 2, 3);
    }
    for (let i = 0; i < 23; i++) {
      const x = stream(15 + i * 9) + (i % 2 ? -11 : 11),
        y = 15 + i * 9;
      if (Math.abs(y - bridgeY) > 12 && Math.abs(y - fordY) > 12) boulder(x, y, 2 + rnd(4));
    }
    function bridge(x, y, fixed) {
      for (let j = 0; j < 2; j++) {
        const Y = y - 6 + j * 10;
        line(x - 19, Y + 2, x + 19, Y + 2, wood[1], 2);
      }
      for (let i = -6; i <= 6; i++) {
        if (!fixed && [-2, 1, 2].includes(i)) continue;
        const X = x + i * 3,
          Y = y - (6 - Math.abs(i)) * 0.53 + (fixed ? 0 : rnd(4));
        box(X - 1, Y - 4, 4, 12, wood[1]);
        box(X, Y - 4, 2, 10, fixed ? wood[4] : rock[4]);
        box(X, Y - 3, 1, 7, wood[5]);
      }
      for (const Y of [y - 6, y + 6]) {
        for (let i = -3; i <= 3; i++) {
          if (!fixed && Math.abs(i) < 2) continue;
          const X = x + i * 6;
          box(X - 1, Y - 8, 3, 9, wood[0]);
          box(X, Y - 7, 1, 7, wood[3]);
          box(X - 1, Y - 8, 3, 2, wood[5]);
        }
        if (fixed) box(x - 18, Y - 6, 38, 2, red[3]);
      }
      if (fixed) {
        light(x - 17, y + 6);
        light(x + 17, y + 6);
      } else {
        line(x - 10, y - 10, x - 4, y + 3, wood[1], 2);
        line(x + 12, y - 11, x + 5, y + 3, wood[1], 2);
      }
    }
    bridge(bridgeX, bridgeY, built.bridge);
    // A little well above the bend of the road.
    const [wx, wy] = cross;
    oval(wx, wy, 10, 4, granite[1]);
    oval(wx, wy - 3, 10, 4, granite[3]);
    oval(wx, wy - 5, 10, 4, granite[5]);
    oval(wx, wy - 5, 7, 3, blue[0]);
    oval(wx, wy - 4, 6, 2, blue[3]);
    box(wx - 3, wy - 5, 4, 1, blue[5]);
    for (const side of [-1, 1]) {
      box(wx + side * 7 - 1, wy - 17, 3, 13, wood[1]);
      box(wx + side * 7 - 1, wy - 17, 1, 11, wood[5]);
    }
    box(wx - 8, wy - 13, 17, 2, wood[0]);
    box(wx + 2, wy - 11, 1, 7, wood[4]);
    for (let j = 0; j < 6; j++) {
      box(wx - 6 - j, wy - 21 + j, 13 + 2 * j, 1, blue[(j % 3) + 2]);
    }
    box(wx - 11, wy - 15, 23, 1, outline);

    function windowPane(x, y, w = 6, h = 7) {
      box(x - 1, y - 1, w + 2, h + 2, wood[1]);
      box(x, y, w, h, '#f9a82c');
      box(x + 1, y + 1, w - 2, h - 2, '#fff391');
      box(x + Math.floor(w * 0.5), y, 1, h, wood[2]);
      box(x, y + Math.floor(h * 0.5), w, 1, wood[2]);
      box(x - 2, y + h, w + 4, 1, wood[5]);
      glow(x + w * 0.5, y + h * 0.5, 8);
    }
    function chimney(x, y, on) {
      box(x, y - 13, 7, 14, outline);
      box(x + 1, y - 13, 4, 14, granite[3]);
      box(x + 1, y - 13, 2, 14, granite[5]);
      for (let j = -11; j < 0; j += 3) box(x + 1, y + j, 5, 1, granite[2]);
      box(x - 1, y - 14, 9, 4, outline);
      box(x, y - 14, 7, 2, red[4]);
      if (on) smoke.push([x + 3, y - 14]);
    }
    function roof(x, y, w, h, p) {
      // Ridge at y. Glazed tiles are laid one row at a time.
      const left = Math.round(w * 0.26);
      for (let j = 0; j <= h; j++) {
        const shift = Math.round((j / h) * left);
        const X = x + left - shift;
        const side = w - 2 * left;
        box(X - 1, y + j, side + shift * 2 + 2, 1, wood[0]);
        if (j === h) continue;
        box(X, y + j, shift * 2, 1, cream);
        box(X, y + j, 3, 1, red[3]);
        dot(X, y + j, p[6]);
        const to = x + left + shift;
        box(to, y + j, side, 1, p[j % 4 === 0 ? 1 : j % 4 === 1 ? 5 : 3]);
        for (let i = 0; i < side - 2; i += 5) {
          box(to + i, y + j, 2, 1, p[j % 4 === 0 ? 2 : j % 4 === 1 ? 6 : 4]);
          if (j % 4 === 2) dot(to + i + 2, y + j, p[5]);
        }
        dot(to + side, y + j, p[0]);
        box(to - 1, y + j, 2, 1, p[5]);
      }
      box(x + left - 2, y - 1, w - left * 2 + 4, 2, p[1]);
      box(x + left - 2, y - 1, w - left * 2 + 4, 1, p[6]);
      box(x - 1, y + h, w + 2, 2, p[1]);
      box(x, y + h, w, 1, p[4]);
      if (w >= 25) windowPane(x + left - 2, y + h - 7, 4, 5);
    }
    function home(x, y, w = 43, h = 19, tile = red, active = false) {
      const X = x - Math.floor(w / 2),
        Y = y - h;
      oval(x + 2, y, w * 0.58, 5, '#18334353');
      box(X, Y, w, h, wood[0]);
      box(X + 1, Y + 1, w - 2, h - 3, '#d29a68');
      box(X + 1, Y + 1, w * 0.54, h - 3, cream);
      for (let i = 0; i < w; i += 4) {
        box(X + i, y - 3, 3, 2, granite[4]);
        dot(X + i, y - 2, granite[2]);
      }
      for (const u of [1, Math.floor(w * 0.54), w - 3]) box(X + u, Y, 2, h - 3, wood[2]);
      box(X + 1, Y, w - 2, 3, wood[2]);
      const doorX = X + Math.round(w * 0.26);
      box(doorX - 4, y - 13, 9, 12, wood[0]);
      box(doorX - 3, y - 12, 7, 10, '#2b656d');
      box(doorX - 3, y - 12, 2, 10, '#48a799');
      box(doorX + 1, y - 7, 2, 2, wood[5]);
      box(doorX - 6, y - 1, 13, 2, granite[1]);
      box(doorX - 6, y - 1, 13, 1, granite[5]);
      if (w >= 34) {
        windowPane(X + w - 14, y - 12);
        box(X + w - 16, y - 5, 10, 3, wood[2]);
        flowers(X + w - 11, y - 6, 6);
      }
      if (w >= 28) chimney(X + w - 12, Y - 5, active);
      roof(X - 3, Y - Math.round(w * 0.36), w + 6, Math.round(w * 0.36), tile);
    }

    function crystals(x, y, r) {
      for (let j = 0; j < r * 4; j++) {
        const w = Math.min(r, Math.round(Math.min(j * 0.65, (r * 4 - j) * 0.65)));
        box(x - w, y + j, w * 2 + 1, 1, '#0d548e');
        box(x - w, y + j, w + 1, 1, '#0ddbef');
        dot(x - w, y + j, '#b9fff6');
        dot(x, y + j, '#78ffff');
        if (j < r * 1.65) dot(x + w, y + j, white);
      }
      glints.push([x - 1, y + 2, rnd(7)]);
      glow(x, y + r * 2, 8, 0.62);
    }
    function oreMine(x, y) {
      const climb = compact ? 55 : 59;
      for (let i = 0; i < climb; i++) {
        const w = Math.round(12 + i * 0.7);
        box(x - w, y - climb + i, w * 2, 1, granite[1]);
        box(x - w, y - climb + i, w, 1, granite[3]);
      }
      for (let i = 0; i < 6; i++) {
        const width = 14 + i * 7;
        for (let j = -width; j < width; j += 10) {
          boulder(x + j, y - climb + i * 10 + rnd(5), 8 + rnd(7), granite);
          if (!rnd(2)) tuft(x + j - 2, y - climb + i * 10 - 6, rnd(4) + 3, fir);
        }
      }
      for (const n of [-1, 1]) {
        for (let j = 0; j < 3; j++) pine(x + n * (40 + j * 5), y - 7 - rnd(7), 18 + rnd(17));
        boulder(x + n * 30, y, 11, granite);
        tuft(x + n * 36, y + 2, 6, oak);
        crystals(x + n * 27, y - 16, 4);
        crystals(x + n * 33, y - 11, 3);
      }
      oval(x, y - 12, 21, 20, granite[1]);
      oval(x, y - 12, 18, 18, granite[0]);
      box(x - 18, y - 12, 37, 13, granite[0]);
      oval(x, y - 11, 14, 14, '#0a1934');
      box(x - 13, y - 11, 27, 11, '#0a1934');
      for (let i = 0; i < 6; i++) {
        const w = 5 + i;
        box(x - w, y - 6 + i * 3, 2 * w + 1, 2, wood[2]);
        box(x - w, y - 6 + i * 3, 2 * w + 1, 1, wood[4]);
      }
      for (const n of [-1, 1]) {
        line(x + 4 * n, y - 8, x + 9 * n, y + 12, granite[1], 3);
        line(x + 4 * n, y - 8, x + 9 * n, y + 12, granite[5]);
        const px = x + n * 17;
        box(px - 3, y - 25, 7, 28, wood[0]);
        box(px - 2, y - 25, 5, 27, wood[2]);
        box(px - 2, y - 25, 2, 27, wood[4]);
        for (const j of [-21, -5]) box(px - 3, y + j, 7, 2, granite[1]);
        line(px, y - 15, x + n * 8, y - 24, wood[1], 3);
        light(x + 11 * n, y - 2);
      }
      box(x - 23, y - 28, 47, 6, wood[1]);
      box(x - 22, y - 27, 45, 3, wood[3]);
      box(x - 22, y - 27, 45, 1, wood[5]);
      box(x - 9, y - 33, 19, 13, wood[0]);
      box(x - 8, y - 32, 17, 11, wood[2]);
      crystals(x, y - 33, 3);
      crystals(x + 9, y - 52, 3);
      crystals(x + 14, y - 48, 2);
      // A trolley stands by the track.
      const X = x + 20;
      for (let j = 0; j < 6; j++) boulder(X + rnd(12) - 6, y - 5 - rnd(3), 3);
      box(X - 8, y - 5, 17, 7, outline);
      box(X - 7, y - 5, 15, 5, granite[3]);
      box(X - 8, y - 5, 17, 1, granite[5]);
      for (const n of [-1, 1]) {
        oval(X + n * 5, y + 2, 2, 2, outline);
        dot(X + n * 5, y + 2, white);
      }
    }

    function cropPlot(x, y) {
      for (let j = 0; j < 3; j++) {
        box(x, y + j * 6, 31, 6, wood[2]);
        box(x, y + j * 6, 31, 3, wood[3]);
        for (let i = 0; i < 5; i++) {
          const X = x + 4 + i * 6,
            Y = y + j * 6 + 1;
          if (j === 1) {
            box(X, Y - 6, 1, 8, grass[1]);
            for (let k = 0; k < 3; k++) box(X - 1 + (k % 2), Y - 6 + k * 2, 2, 2, '#ffda40');
          } else {
            box(X - 2, Y - 1, 5, 3, grass[1]);
            box(X - 1, Y - 3, 3, 3, grass[3]);
            box(X - 3, Y - 2, 2, 2, grass[5]);
            box(X, Y - 2, 2, 2, '#fb335b');
            dot(X, Y - 2, '#ffb285');
          }
        }
      }
    }
    function farmstead(x, y) {
      const X = x - 7;
      tree(x - 37, y - 14, 10);
      home(x + 24, y - 5, 29, 16, red, true);
      fence(x - 48, y + 3, 4);
      fence(x + 9, y - 1, 5);
      cropPlot(x + 14, y + 1);
      cropPlot(x - 43, y + 7);
      oval(X + 5, y, 21, 5, '#23344266');
      for (let j = 0; j < 37; j++) {
        const w = 9 + Math.floor(j * 0.18);
        box(X - w, y - 37 + j, 2 * w + 1, 1, wood[0]);
        box(X - w + 1, y - 37 + j, 2 * w - 1, 1, built.mill ? '#c48651' : '#a68169');
        box(X - w + 1, y - 37 + j, w + 4, 1, built.mill ? cream : '#eac38b');
        if (j % 5 === 0) box(X - w + 2 + rnd(w), y - 37 + j, 3, 1, rock[4]);
      }
      for (let j = 0; j < 13; j++) {
        box(X - j, y - 50 + j, j * 2 + 1, 1, outline);
        if (j > 0) {
          box(X - j + 1, y - 50 + j, j * 2 - 1, 1, red[2]);
          box(X - j + 1, y - 50 + j, j + 1, 1, red[4]);
          dot(X - j + 1, y - 50 + j, red[5]);
        }
      }
      box(X - 13, y - 37, 27, 3, wood[1]);
      box(X - 12, y - 37, 24, 1, wood[5]);
      box(X - 16, y - 12, 33, 4, wood[0]);
      box(X - 16, y - 12, 33, 1, wood[4]);
      for (let i = -3; i <= 3; i++) box(X + 5 * i, y - 17, 1, 5, wood[1]);
      box(X - 16, y - 17, 33, 2, wood[2]);
      box(X - 16, y - 17, 33, 1, wood[5]);
      windowPane(X - 3, y - 25, 5, 6);
      box(X - 4, y - 8, 8, 8, wood[1]);
      box(X - 3, y - 8, 5, 8, wood[3]);
      dot(X + 1, y - 4, cream);
      if (built.mill) {
        box(X, y - 57, 1, 7, wood[1]);
        box(X + 1, y - 57, 9, 4, '#e33535');
        box(X + 1, y - 57, 5, 1, wood[6]);
      } else {
        line(X + 7, y - 26, X + 4, y - 22, wood[2]);
        line(X + 4, y - 22, X + 7, y - 19, wood[2]);
      }
    }

    function workshop(x, y) {
      tree(x + 39, y - 10, 8, oak);
      home(x - 13, y - 2, 41, 21, blue, false);
      chimney(x + 17, y - 35, true);
      box(x + 13, y - 36, 15, 23, granite[1]);
      for (let j = 0; j < 6; j++) {
        box(x + 15, y - 37 + 4 * j, 11, 3, granite[3]);
        box(x + 15, y - 37 + 4 * j, 4, 3, granite[4]);
        box(x + 19 + (j % 2) * 3, y - 37 + 4 * j, 1, 3, granite[1]);
      }
      oval(x + 20, y - 10, 16, 17, outline);
      box(x + 4, y - 10, 33, 11, outline);
      oval(x + 20, y - 10, 15, 16, granite[3]);
      box(x + 5, y - 10, 31, 10, granite[3]);
      for (let j = 0; j < 10; j++) {
        const a = Math.PI + (j * Math.PI) / 9;
        line(
          x + 20 + 9 * Math.cos(a),
          y - 7 + 11 * Math.sin(a),
          x + 20 + 14 * Math.cos(a),
          y - 7 + 17 * Math.sin(a),
          granite[1],
        );
      }
      oval(x + 20, y - 8, 10, 11, wood[0]);
      oval(x + 20, y - 7, 8, 8, red[1]);
      box(x + 6, y - 3, 29, 4, outline);
      box(x + 7, y - 3, 27, 2, rock[5]);
      for (let j = 0; j < 18; j++) {
        const width = rnd(3) + 1;
        const h = 2 + rnd(8);
        box(x + 12 + rnd(14), y - 4 - h, width, h, choose(['#ed381e', '#ff8128', '#ffd228']));
      }
      box(x + 16, y - 8, 9, 4, '#fff462');
      glow(x + 20, y - 9, 19, 1.7);
      // The smith's brass hammer on an enamel sign.
      box(x - 38, y - 22, 23, 2, wood[0]);
      box(x - 37, y - 20, 16, 12, outline);
      box(x - 36, y - 19, 14, 10, blue[1]);
      line(x - 32, y - 11, x - 26, y - 17, wood[5], 2);
      line(x - 29, y - 18, x - 25, y - 14, white, 3);
      box(x - 5, y - 6, 12, 10, wood[1]);
      box(x - 4, y - 5, 8, 8, wood[3]);
      box(x - 8, y - 10, 20, 3, outline);
      box(x - 8, y - 10, 20, 1, granite[5]);
      box(x - 5, y - 7, 13, 2, granite[1]);
      for (let i = 0; i < 4; i++) boulder(x + 27 + rnd(11), y + 3, 4);
      light(x - 35, y + 7);
    }
    function bySea(x, y) {
      for (const n of [-1, 1]) tree(x + 34 * n, y - 9, 8, n < 0 ? blossom : oak);
      home(x + 9, y - 10, 32, 20, red, true);
      home(x - 8, y, 37, 18, red, true);
      for (const n of [-1, 1]) {
        fence(x + (n < 0 ? -44 : 10), y + 5, 4);
        flowers(x + 28 * n, y + 3, 8, 9);
      }
      light(x - 11, y + 7);
      // Blue-and-white bathing hut with stripe awning.
      box(x + 14, y - 14, 19, 16, wood[1]);
      box(x + 15, y - 13, 17, 14, cream);
      for (let i = 0; i < 6; i++) box(x + 14 + i * 3, y - 17, 3, 8, i % 2 ? blue[3] : white);
      box(x + 21, y - 9, 6, 10, blue[1]);
      box(x + 22, y - 8, 4, 4, blue[4]);
      dot(x + 25, y - 3, white);
      box(x + 13, y - 18, 20, 1, blue[0]);
      box(x + 13, y - 9, 20, 1, blue[0]);
      for (let j = 0; j < 2; j++) {
        const X = x + 15 + j * 14;
        box(X, y - 2, 4, 5, wood[2]);
        box(X - 1, y - 2, 6, 1, red[4]);
        flowers(X + 2, y - 4, 4, 3);
      }
    }

    function pennants(x, y, to, dy = 0) {
      const gap = to - x;
      for (let i = 0; i < gap; i++) {
        const Y = y + Math.sin((i / gap) * Math.PI) * 6 + (dy * i) / gap;
        dot(x + i, Y, wood[0]);
        if (i > 0 && i % 7 === 0) {
          const color = [red[4], blue[5], '#fff451', '#fe86a9'][(i / 7) % 4];
          box(x + i - 2, Y + 1, 5, 2, color);
          box(x + i - 1, Y + 3, 3, 2, color);
          dot(x + i, Y + 5, color);
        }
      }
    }
    function square(x, y) {
      oval(x, y - 10, 43, 20, rock[4]);
      oval(x, y - 12, 42, 20, rock[5]);
      for (let i = 0; i < 12; i++) box(x + rnd(66) - 33, y - rnd(18), 3, 1, rock[6]);
      const stall = (X, Y, p, goods) => {
        oval(X + 1, Y, 15, 3, '#3e2e4850');
        box(X - 12, Y - 19, 25, 19, wood[1]);
        box(X - 10, Y - 16, 21, 13, wood[2]);
        for (let i = 0; i < 7; i++) {
          const cloth = i % 2 ? cream : p[4];
          for (let j = 0; j < 11; j++)
            box(X - 13 + i * 4 - j * 0.19, Y - 22 + j, 4, 1, j < 4 ? (i % 2 ? white : p[5]) : cloth);
          box(X - 15 + i * 4, Y - 11, 4, 2, i % 2 ? rock[5] : p[2]);
        }
        box(X - 13, Y - 6, 26, 6, wood[1]);
        box(X - 12, Y - 5, 24, 3, wood[4]);
        for (let i = 0; i < 6; i++) {
          box(X - 11 + i * 4, Y - 9, 3, 3, goods[i % 2]);
          dot(X - 11 + i * 4, Y - 9, white);
          box(X - 10 + i * 4, Y - 3, 1, 2, wood[2]);
        }
      };
      tree(x - 38, y - 9, 7);
      tree(x + 34, y - 8, 8, blossom);
      home(x, y - 21, 28, 12, red);
      stall(x - 23, y - 11, red, ['#ff523f', '#77d545']);
      stall(x + 21, y - 14, blue, ['#eea43a', '#c6fffc']);
      stall(x - 29, y + 6, blue, ['#ffef38', '#f87385']);
      stall(x + 27, y + 6, red, ['#82ff77', '#dcadff']);
      for (const side of [-1, 1]) {
        const X = x + side * 13;
        const tall = built.arch ? 29 : side < 0 ? 17 : 11;
        box(X - 2, y + 8 - tall, 5, tall, wood[0]);
        box(X - 1, y + 8 - tall, 3, tall, wood[2]);
        box(X - 1, y + 8 - tall, 1, tall, wood[5]);
        box(X - 3, y + 5, 7, 4, granite[0]);
        box(X - 3, y + 5, 6, 2, granite[4]);
      }
      if (built.arch) {
        box(x - 17, y - 21, 35, 4, red[1]);
        box(x - 17, y - 20, 35, 1, wood[5]);
        box(x - 19, y - 26, 39, 6, red[0]);
        box(x - 18, y - 25, 37, 3, red[4]);
        for (const n of [-1, 1]) {
          line(x + 17 * n, y - 25, x + 21 * n, y - 29, red[0], 3);
          line(x + 17 * n, y - 26, x + 21 * n, y - 30, red[5], 2);
          oval(x + 9 * n, y - 13, 3, 4, red[3]);
          box(x + 9 * n - 1, y - 16, 2, 5, '#ffca4e');
          glow(x + 9 * n, y - 13, 7);
        }
        oval(x, y - 24, 6, 6, wood[1]);
        oval(x, y - 24, 5, 5, wood[5]);
        oval(x, y - 24, 3, 3, red[2]);
        box(x - 1, y - 27, 3, 6, wood[6]);
        box(x - 3, y - 25, 7, 2, wood[6]);
        pennants(x - 37, y - 33, x - 8, 4);
        pennants(x + 6, y - 29, x + 38, -5);
      } else {
        line(x - 16, y - 11, x - 3, y - 8, wood[1], 3);
        line(x - 16, y - 11, x - 3, y - 8, wood[4]);
        line(x + 14, y - 2, x + 5, y + 1, wood[2], 2);
        box(x - 4, y + 3, 9, 3, wood[1]);
        box(x - 4, y + 3, 9, 1, wood[5]);
      }
    }

    function jetty(x, y, w, h) {
      box(x, y + 3, w, h + 3, '#06396b88');
      box(x, y, w, h + 3, wood[0]);
      for (let j = 0; j < h; j += 3) {
        box(x + 1, y + j, w - 2, 2, wood[3]);
        box(x + 1, y + j, w - 2, 1, wood[4]);
        for (let q = 0; q < w / 9; q++) box(x + 1 + rnd(w - 4), y + j, 3, 1, choose([wood[5], wood[2]]));
      }
      for (let j = 3; j < w; j += 11) {
        for (const Y of [y, y + h]) {
          box(x + j - 1, Y - 4, 3, 8, wood[1]);
          box(x + j - 1, Y - 4, 2, 6, wood[3]);
          box(x + j - 2, Y - 5, 5, 2, wood[5]);
          dot(x + j, Y - 5, wood[0]);
        }
      }
    }
    function fairground(x, y) {
      jetty(south[0] - 5, south[1] - 1, x - south[0] + 10, 11);
      jetty(x - 35, y - 15, 72, 28);
      jetty(x - 24, y - 20, 47, 37);
      for (const n of [-1, 1]) {
        const X = x + 31 * n;
        box(X - 1, y - 39, 3, 32, wood[1]);
        box(X - 1, y - 39, 1, 27, wood[5]);
        box(X - 3, y - 41, 6, 3, red[3]);
        box(X - 2, y - 42, 4, 2, wood[6]);
        light(X, y + 9);
      }
      pennants(x - 31, y - 36, x + 31);
      for (let i = 0; i < 4; i++) {
        const X = x - 15 + i * 10;
        box(X - 2, y - 4, 5, 11, wood[0]);
        box(X - 1, y - 4, 2, 10, wood[5]);
      }
      box(x - 20, y - 7, 41, 6, wood[0]);
      box(x - 19, y - 6, 39, 3, red[2]);
      if (built.lantern) {
        oval(x, y - 27, 18, 22, wood[0]);
        oval(x, y - 27, 17, 21, red[2]);
        oval(x, y - 27, 14, 21, red[4]);
        oval(x, y - 27, 10, 21, wood[5]);
        oval(x, y - 27, 6, 20, '#fff696');
        for (const n of [-1, 1]) {
          for (let j = 0; j < 39; j++) {
            const s = Math.sin((j / 38) * Math.PI);
            dot(x + n * (5 + 8 * s), y - 46 + j, red[2]);
            dot(x + n * (3 + 3 * s), y - 46 + j, wood[4]);
          }
        }
        oval(x, y - 26, 7, 7, red[3]);
        oval(x, y - 26, 6, 6, wood[5]);
        for (let i = -4; i <= 4; i++) box(x - (4 - Math.abs(i)), y - 26 + i, 9 - 2 * Math.abs(i), 1, cream);
        box(x - 11, y - 49, 23, 4, red[1]);
        box(x - 10, y - 49, 21, 2, wood[5]);
        box(x - 11, y - 11, 23, 4, red[1]);
        box(x - 10, y - 11, 21, 2, wood[5]);
        box(x - 2, y - 51, 5, 2, wood[6]);
        glow(x, y - 26, 27, 1.3);
        for (const n of [-1, 1]) {
          box(x + 13 * n, y - 12, 2, 12, red[1]);
          box(x + 13 * n, y - 9, 2, 3, wood[5]);
          box(x + 13 * n - 1, y - 5, 4, 2, red[4]);
          box(x + 13 * n, y - 1, 2, 4, wood[5]);
        }
      } else {
        for (let j = 0; j < 30; j++) {
          const w = 7 + Math.round(8 * Math.sin((j / 29) * Math.PI));
          box(x - w, y - 37 + j, w * 2, 1, '#57333d60');
          for (const n of [-1, 1]) {
            box(x + w * n, y - 37 + j, 2, 1, wood[1]);
            dot(x + w * n, y - 37 + j, wood[5]);
            dot(x + w * 0.45 * n, y - 37 + j, wood[5]);
          }
          if (j < 7 || (j < 14 && j % 3 === 0)) box(x - w + 2, y - 37 + j, w * 0.5, 1, red[3]);
          if (j > 17) box(x + 2, y - 37 + j, w - 3, 1, j % 5 === 1 ? rock[4] : red[2]);
        }
        box(x - 8, y - 39, 18, 3, wood[1]);
        box(x - 7, y - 39, 16, 1, wood[5]);
        line(x + 7, y - 36, x + 4, y - 26, wood[1], 2);
        line(x - 16, y - 23, x + 2, y - 29, wood[1], 2);
        line(x - 14, y - 14, x + 9, y - 13, wood[5], 2);
        box(x - 7, y - 6, 15, 4, wood[5]);
        box(x - 3, y - 6, 7, 4, red[3]);
      }
    }
    // Low cottages, fallow gardens and trees tie the six venues together.
    if (compact) {
      for (let i = 0; i < 7; i++) {
        const x = 20 + rnd(W - 40);
        if (depth(x, market[1] + 43) < -23) tree(x, market[1] + 44, 6 + rnd(5), choose([oak, oak, blossom]));
      }
      for (let i = 0; i < 5; i++) pine(cottage[0] + 32 + i * 5, cottage[1] - 28, 20 + rnd(14));
    } else {
      for (let i = 0; i < 6; i++) pine(cottage[0] - 56 - i * 6, cottage[1] - 2, 16 + rnd(17));
      home(cottage[0] - 56, cottage[1] - 3, 25, 14, red);
      for (let i = 0; i < 6; i++) pine(market[0] - 58 + i * 4, roadY + 21, 15 + rnd(15));
      tree(forge[0] + 40, roadY + 5, 9, blossom);
      home(forge[0] + 38, roadY + 20, 27, 15, red);
      tree(forge[0] - 37, roadY + 26, 8);
    }
    for (let i = 0; i < 20; i++) {
      const x = rnd(W),
        y = H - 25 + rnd(26);
      if (depth(x, y) < -16) tree(x, y, 6 + rnd(6), choose([oak, fir, blossom]));
    }
    farmstead(...farm);
    oreMine(...cave);
    bySea(...cottage);
    square(...market);
    workshop(...forge);
    fairground(...fair);
    const sailboat = compact ? [W * 0.92, H * 0.695] : [W * 0.9, H * 0.563];
    return { canvas, W, H, anchors, paths, glints, smoke, lights, sailboat, depth, compact };
  }

  function sails(art, x, y, t, fixed) {
    const { box, dot, oval, line } = art;
    for (let i = 0; i < 4; i++) {
      const theta = (i * 0.5 + 0.13) * Math.PI + (fixed ? t * 0.58 : 0);
      const u = Math.cos(theta),
        v = Math.sin(theta);
      const at = (length, width) => [x + u * length - v * width, y + v * length + u * width];
      const len = fixed ? 24 : [24, 13, 24, 17][i];
      line(...at(0, 0), ...at(len, 0), wood[0], 2);
      line(...at(0, 0), ...at(len, 0), wood[4]);
      for (let r = 8; r <= len; r++) {
        if (!fixed && ((i === 0 && r > 15) || (i === 3 && r < 14))) continue;
        const span = !fixed && r % 3 === 0 ? 3 : 5;
        for (let s = 1; s <= span; s++) {
          const color = s === span || r === len ? wood[1] : r % 5 === 0 ? wood[4] : fixed ? white : '#ecbd78';
          box(...at(r, s), 2, 2, color);
        }
        if (r === len) dot(...at(r, 0), wood[0]);
      }
    }
    oval(x, y, 4, 4, wood[0]);
    oval(x, y, 3, 3, wood[5]);
    oval(x, y, 2, 2, red[3]);
    dot(x, y, cream);
  }

  function traveler(art, x, y, type, t, left) {
    const { ctx, stamp, oval, box } = art;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (left) ctx.scale(-1, 1);
    oval(0, 1, 5, 1, '#14244375');
    const step = Math.floor(t * 6) % 2;
    box(-2, -1 + step, 2, 2, outline);
    box(1, -step, 2, 2, outline);
    const coat = ['#dc502b', '#2679ba', '#814ebc', '#0e9976'][type];
    const hat = ['#ffbd3f', '#be6e39', '#ffa2bf', '#70de86'][type];
    stamp(
      -5,
      -11 + step,
      `
       ...kkkkk...
       ..kyhhhok..
       .kyyyyyyok.
       kkkkkkkkkkk
       .kwwkwwkwk.
       .kwwwwrrwk.
       ..kooowok..
       ..kccchck..
       .kwkcccwkk.
       ..kccchck..
       ...kkkkk...`,
      { k: outline, y: hat, h: cream, c: coat, r: red[3], o: wood[3], w: white },
    );
    ctx.restore();
  }

  function boat(art, x, y) {
    art.stamp(
      x - 10,
      y - 19,
      `
      ..........krrrrr....
      ..........krrr......
      .........wk.........
      ........wwk.w.......
      ........whk.hw......
      .......wwhk.hww.....
      ......wwwhk.hww.....
      .....wwwwhk.hwww....
      .....rrrrok.hrrrw...
      ....wwwwwhk.hwwww...
      ...wwwwwwhk.hwwwww..
      ..........k.........
      ..kkkkkkkkkkkkkkkk..
      ...kroooooooorrrk...
      ....krroooooorrk....
      .....kkkkkkkkkk.....
      .cc..wwwwwwwww..cc..
      .....ccc....ccc.....`,
      { k: outline, r: red[3], w: white, h: rock[6], o: wood[4], c: water[7] },
    );
  }

  function glow(art, x, y, r, power) {
    const { ctx, oval } = art;
    for (const n of [1, 0.73, 0.48, 0.22]) {
      ctx.globalAlpha = power * (n === 1 ? 0.11 : 0.16);
      oval(x, y, Math.round(r * n), Math.round(r * n), n === 1 ? '#ff5420' : '#ffe054');
    }
    ctx.globalAlpha = 1;
  }

  function paint(hub) {
    const { ctx, box, dot, line, oval } = hub.art;
    const { W, H, canvas, anchors, lights, glints, smoke, paths, sailboat } = hub.town;
    const t = hub.time,
      { built } = hub.game.state;
    const mode = hub.game.sky();
    ctx.drawImage(canvas, 0, 0);
    for (const [x, y, phase] of glints) {
      if (Math.sin(phase + t * 1.77) > 0.42) {
        box(x - 1, y, 3, 1, white);
        if (Math.sin(phase + t * 1.77) > 0.88) box(x, y - 1, 1, 3, white);
      }
    }
    for (const [x, y] of smoke) {
      for (let i = 0; i < 5; i++) {
        const k = (t * 9 + 5 * i) % 25;
        ctx.globalAlpha = (1 - k / 25) * 0.65;
        oval(
          x - k * 0.46 + Math.sin(k * 0.42) * 2,
          y - k,
          2 + Math.floor(k * 0.22),
          2 + Math.floor(k * 0.15),
          '#fffcea',
        );
      }
      ctx.globalAlpha = 1;
    }
    const [mx, my] = anchors.farm;
    sails(hub.art, mx - 7, my - 34, t, built.mill);
    for (const [i, trail] of paths.entries()) {
      const k = (i * 57 + t * (8 + i)) % (2 * trail.length);
      const j = Math.min(trail.length - 1, Math.floor(Math.min(k, trail.length * 2 - k)));
      const [x, y] = trail[j];
      const prev = trail[Math.max(0, j - 4)];
      const left = x < prev[0] !== k >= trail.length;
      if (hub.town.depth(x, y) > 0) continue;
      // Roofs, terraces and the edge of the mill mask the footpaths behind them.
      if (Math.abs(x - anchors.market[0]) < 43 && y < anchors.market[1] + 5 && y > anchors.market[1] - 42)
        continue;
      if (Math.abs(x - anchors.cottage[0]) < 36 && y < anchors.cottage[1] + 2 && y > anchors.cottage[1] - 41)
        continue;
      if (Math.abs(x - anchors.forge[0]) < 36 && y < anchors.forge[1] + 4 && y > anchors.forge[1] - 37)
        continue;
      if (i === 0 && !built.bridge && Math.abs(x - (mx + anchors.cave[0]) * 0.5) < 24) continue;
      traveler(hub.art, x, y, i % 4, t + i, left);
    }
    boat(hub.art, sailboat[0] + Math.sin(t * 0.35) * 3, sailboat[1] + Math.sin(t * 2));
    const [fx, fy] = anchors.forge;
    for (let n = 0; n < 7; n++) {
      const jump = (t * 10 + n * 4) % 18;
      dot(fx + 20 + Math.cos(jump * 0.36 + n) * 7, fy - 6 - jump, n % 2 ? '#fff354' : '#ff7932');
    }
    const [lx, ly] = anchors.festival;
    if (mode === 'night') box(0, 0, W, H, '#12175896');
    else if (mode === 'sunset') box(0, 0, W, H, '#c23b343b');
    const power = mode === 'night' ? 1 : mode === 'sunset' ? 0.65 : 0.25;
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r, a] of lights) glow(hub.art, x, y, r, (a + 0.1 * Math.sin(x + t * 4)) * power);
    ctx.globalCompositeOperation = 'source-over';

    if (hub.game.state.festival.won || built.lantern) {
      const count = hub.game.state.festival.won ? 11 : 4;
      for (let i = 0; i < count; i++) {
        const lift = (i * 54 + t * 7.5) % (H - 25);
        const x = lx + Math.cos(0.03 * lift + i * 5) * W * 0.18;
        const y = ly - 35 - lift;
        if (y < 0) continue;
        glow(hub.art, x, y, 7, 0.8);
        box(x - 2, y - 3, 5, 6, red[2]);
        box(x - 1, y - 3, 3, 5, wood[5]);
        box(x, y - 2, 1, 3, cream);
        dot(x, y + 3, wood[4]);
      }
    }
    if (mode === 'night') {
      for (let i = 0; i < 45; i++) {
        const x = ((i * 137) % W) + Math.sin(t + i) * 5,
          y = ((i * 31) % H) + Math.sin(t * 0.51 - i) * 5;
        if (Math.sin(t * 2 + i * 3) > 0.3) box(x, y, 2, 1, '#ffee7e');
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const x = W - ((t * 12 + i * 13 + 20) % (W + 55)),
          y = H * 0.52 + Math.sin(t * 0.8 + i) * 7;
        const up = Math.floor(t * 3 + i) % 2 === 0;
        line(x - 4, y + (up ? 0 : 2), x, y + 1, white);
        line(x, y + 1, x + 4, y + (up ? 0 : 2), white);
      }
    }
    for (const [x, y, start] of hub.splashes) {
      const age = t - start;
      for (let n = 0; n < 14; n++) {
        const X = x + Math.cos(n * 0.45) * age * 26,
          Y = y + Math.sin(n * 0.45) * age * 12;
        dot(X, Y, white);
      }
    }
    hub.splashes = hub.splashes.filter(([, , start]) => t - start < 0.7);
    const hero = hub.hero;
    if (hero) {
      const float = hero.hovering ? Math.sin(t * 7) * 1.5 : 0;
      const x = Math.round(hero.x),
        y = Math.round(hero.y - float);
      oval(x, y + 3, 7, 2, '#17274c62');
      hub.art.stamp(
        x - 7,
        y - 12,
        `
        ......kk.kk....
        .....kmkmgjk...
        ....kmgggggjk..
        ...kmgggggggjk.
        ...kggkkggkkgk.
        ...kggkwggkwgk.
        ...kgwwoyowwgk.
        ....kjwwowwjk..
        .kkkrrrrrrrrk..
        krorkjjwwwgjk..
        .kkkgggwwwjgk..
        ....kjjwwwjk...
        .....kkkkkk....
        .....ko..ok....`,
        {
          k: outline,
          m: '#66ffd9',
          g: '#14d49d',
          j: '#058d7f',
          w: white,
          r: '#f33336',
          o: '#ec8430',
          y: '#ffcb48',
        },
      );
    }
  }

  // Returning from a shop usually changes only stock. Keep a single static
  // painting, separate from the resident animation and the live save.
  let cachedTown;
  const desktopRows = ['farm', 'cave', 'cottage', 'market', 'forge', 'festival'];
  const mobileRows = ['farm', 'cave', 'market', 'forge', 'cottage', 'festival'];
  class BayHarbor {
    constructor(container, game) {
      this.game = game;
      this.time = 0;
      this.splashes = [];
      this.visible = true;
      this.paused = false;
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.listeners = new AbortController();
      this.root = document.createElement('div');
      this.root.className = 'bay-harbor';
      this.root.lang = game.lang === 'zh' ? 'zh-CN' : 'en';
      this.root.setAttribute('role', 'group');
      this.root.setAttribute('aria-label', game.t('月栖湾', 'Moonwake Bay'));
      this.image = surface(500, 244);
      this.image.setAttribute('aria-hidden', 'true');
      this.image.dataset.cursor = 'walk';
      this.root.append(this.image);
      this.image.addEventListener('click', (event) => {
        if (!this.hero || this.paused || !game.active()) return;
        const bounds = this.image.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = ((event.clientX - bounds.left) / bounds.width) * this.image.width;
        const y = ((event.clientY - bounds.top) / bounds.height) * this.image.height;
        this.fly(x, y);
        game.chime('step');
        if (this.moving) {
          if (this.splashes.length >= 5) this.splashes.shift();
          this.splashes.push([x, y, this.time]);
        }
      });
      this.buttons = {};
      this.root.addEventListener('keydown', (event) => this.navigate(event));
      for (const [id, [zh, en]] of Object.entries(places)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.venue = id;
        button.dataset.cursor = 'travel';
        button.className = 'bh-venue';
        const sign = document.createElement('span');
        sign.textContent = game.t(zh, en);
        button.append(sign);
        const status = { farm: 'mill', cave: 'bridge', market: 'arch', festival: 'lantern' }[id];
        if (status && game.state.built[status]) {
          button.classList.add('bh-repaired');
          button.setAttribute('aria-label', sign.textContent + game.t(' · 已修复', ' · Restored'));
        } else if (id === 'festival') {
          button.classList.add('bh-locked');
          button.setAttribute(
            'aria-label',
            sign.textContent + game.t(' · 查看点灯所需材料', ' · View requirements'),
          );
        }
        button.addEventListener('click', () => {
          if (this.paused || !game.active()) return;
          game.chime('tap');
          game.go(id);
        });
        const signal = (event) => {
          if (this.paused || !game.active()) return;
          if (event.type === 'focus' && button.matches(':focus-visible')) {
            button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
          if (!this.town) return;
          const [x, y] = this.town.anchors[id];
          this.fly(x + 25, y + 6);
        };
        button.addEventListener('focus', signal);
        button.addEventListener('pointerenter', signal);
        this.buttons[id] = button;
        this.root.append(button);
      }
      container.append(this.root);
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(this.root);
      const refresh = () => this.syncAnimation();
      const { signal } = this.listeners;
      this.viewport = new IntersectionObserver(([entry]) => {
        if (this.visible === entry.isIntersecting) return;
        this.visible = entry.isIntersecting;
        refresh();
      });
      this.viewport.observe(this.root);
      this.theme = new MutationObserver(refresh);
      this.theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-sky', 'class'],
      });
      document.addEventListener('visibilitychange', refresh, { signal });
      this.reduced.addEventListener('change', refresh, { signal });
      refresh();
    }
    navigate(event) {
      if (
        this.paused ||
        !this.town ||
        !this.game.active() ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        return;
      }
      const compact = this.town.compact;
      const cells = compact ? mobileRows : desktopRows;
      const cols = compact ? 2 : 3;
      const index = cells.indexOf(event.target.dataset.venue);
      if (index < 0) return;
      let next = index;
      switch (event.key) {
        case 'ArrowUp':
          next -= cols;
          break;
        case 'ArrowDown':
          next += cols;
          break;
        case 'ArrowLeft':
          if (index % cols) next--;
          break;
        case 'ArrowRight':
          if (index % cols < cols - 1) next++;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = cells.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      event.stopPropagation();
      this.buttons[cells[next]]?.focus();
    }
    pause(flag) {
      this.paused = flag;
      this.syncAnimation();
    }
    syncAnimation() {
      clearTimeout(this.delay);
      cancelAnimationFrame(this.frame);
      this.frame = null;
      this.suspended =
        this.disposed || this.paused || !this.visible || document.hidden || !this.game.active();
      this.moving = !this.suspended && !this.reduced.matches && this.game.motion();
      this.root.classList.toggle('bh-still', !this.moving);
      if (this.suspended) return;
      this.previous = performance.now();
      this.wake = this.previous + 4000;
      this.resize();
      if (!this.hero) return;
      if (!this.moving) {
        this.splashes.length = 0;
        this.hero.x = this.hero.tx;
        this.hero.y = this.hero.ty;
        this.hero.hovering = false;
      }
      paint(this);
      this.requestPaint();
    }
    requestPaint() {
      if (!this.moving || this.frame != null) return;
      clearTimeout(this.delay);
      this.frame = requestAnimationFrame((now) => {
        this.frame = null;
        if (!this.game.active() || document.hidden || !this.game.motion()) return this.syncAnimation();
        // A newly mounted scene can be constructed after the frame timestamp.
        const dt = Math.max(0, Math.min(0.16, (now - this.previous) * 0.001));
        this.previous = now;
        this.time += dt;
        const hero = this.hero;
        const dx = hero.tx - hero.x,
          dy = hero.ty - hero.y;
        hero.hovering = Math.hypot(dx, dy) > 1;
        const alpha = Math.min(1, dt * 8);
        hero.x += dx * alpha;
        hero.y += dy * alpha;
        paint(this);
        const active = hero.hovering || this.splashes.length || now < this.wake;
        this.delay = setTimeout(() => this.requestPaint(), active ? 40 : 105);
      });
    }
    fly(x, y) {
      const hero = this.hero;
      hero.tx = Math.max(8, Math.min(this.town.W - 8, x));
      hero.ty = Math.max(13, Math.min(this.town.H - 3, y));
      if (this.suspended) return;
      if (!this.moving) {
        hero.x = hero.tx;
        hero.y = hero.ty;
        hero.hovering = false;
        paint(this);
      } else {
        this.wake = performance.now() + 3000;
        this.requestPaint();
      }
    }
    resize() {
      if (this.suspended || this.disposed) return;
      const width = this.root.clientWidth;
      if (!width || width === this.lastWidth) return;
      this.lastWidth = width;
      const compact = width < 590;
      const height = Math.round(
        compact ? Math.max(350, Math.min(440, width * 1.13)) : Math.max(326, width * 0.482),
      );
      const H = compact ? 326 : 244,
        W = Math.round((width / height) * H);
      this.root.style.height = height + 'px';
      this.root.classList.toggle('bh-portrait', compact);
      const { built } = this.game.state;
      const key = [W, H, compact, built.mill, built.arch, built.lantern, built.bridge].join(',');
      if (cachedTown?.key !== key) cachedTown = { key, art: town(W, H, compact, { ...built }) };
      this.town = cachedTown.art;
      this.image.width = W;
      this.image.height = H;
      this.art = brush(this.image);
      const focused = this.root.contains(document.activeElement) && document.activeElement.dataset.venue;
      const [x, y] = this.town.anchors[focused || 'forge'];
      const X = x + (focused ? 25 : -12),
        Y = y + (focused ? 6 : 10);
      this.hero = { x: X, y: Y, tx: X, ty: Y };
      this.splashes.length = 0;
      this.root.style.setProperty('--bh-unit', height / H + 'px');
      for (const [id, button] of Object.entries(this.buttons)) {
        const [X, Y] = this.town.anchors[id];
        button.style.left = (X / W) * 100 + '%';
        button.style.top = (Y / H) * 100 + '%';
      }
      paint(this);
      this.requestPaint();
    }
    destroy() {
      this.disposed = true;
      this.syncAnimation();
      this.listeners.abort();
      this.observer.disconnect();
      this.viewport.disconnect();
      this.theme.disconnect();
      this.root.remove();
    }
  }
  window.BayHarbor = BayHarbor;
})();
