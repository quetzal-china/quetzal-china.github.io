// Bellport in miniature. Map coordinates are retained as world x,z, with one unit per tile.
(() => {
  'use strict';
  const PI = Math.PI,
    TAU = PI * 2,
    HALF = PI / 2;
  const { abs, floor, round, min, max, sin, cos, hypot, sqrt } = Math;
  const clamp = (x, a, b) => max(a, min(b, x));
  const ink = 0x183552,
    wood = 0x964e32,
    honey = 0xe79950,
    cream = 0xffdfac,
    white = 0xfff8e1,
    sky = 0x35c9e4,
    orange = 0xf3752f,
    red = 0xe54025,
    blue = 0x2165a8,
    yellow = 0xffcc39,
    green = 0x5cba49,
    pink = 0xff6c95;
  const themes = ['day', 'sunset', 'night'];
  const waterPalettes = [
    ['#1376c1', '#2fbfdb', '#70ece0', '#c8fff5'],
    ['#5c569e', '#b37fa3', '#f9aa86', '#ffe1a4'],
    ['#091d49', '#103b66', '#176282', '#72e8ed'],
  ];
  function seed() {
    let n = 8750;
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function landform() {
    const area = window.Isles?.harbor;
    const rand = seed();
    const anchor = (id, x, z, dz = 0) => {
      const o = area?.objects.find((item) => item.id === id);
      return o ? [o.x, o.y + dz] : [x, z];
    };
    const points = {
      play: anchor('otter', 15, 9),
      atlas: anchor('lighthouse', 22, 4, -1),
      inn: anchor('inn', 8, 5, -1),
      forge: anchor('home', 22, 11, -1),
      fish: anchor('harbor-ruins', 30, 9),
      sail: anchor('boat', 10, 16),
      bay: anchor('harbor-grove', 1, 9),
    };
    const tile = (x, z) => {
      if (area) return area.rows[z]?.[x] || '~';
      // The relief also works as a standalone stop in the travel guide.
      if ((z === 9 && (x < 4 || x > 27)) || (z >= 14 && z <= 16 && x === 10)) return '=';
      const d = hypot((x - 15) / 14, (z - 8) / 8);
      if (d > 1) return '~';
      if (z === 9 || x === 14) return ':';
      if (d > 0.84) return ',';
      if (z < 4 || x === 6) return 'T';
      return '.';
    };
    const value = (x, z) => {
      const a = tile(x, z);
      return '~-='.includes(a) ? -0.77 : a === ',' ? 0.27 : 0.97;
    };
    function height(x, z) {
      const i = floor(x),
        j = floor(z),
        dx = x - i,
        dz = z - j;
      const land =
        ((1 - dx) * value(i, j) + dx * value(i + 1, j)) * (1 - dz) +
        ((1 - dx) * value(i, j + 1) + dx * value(i + 1, j + 1)) * dz;
      const rise =
        1.93 * Math.exp(-(((x - 22) ** 2 + (z - 3.65) ** 2) / 15)) +
        0.854 * Math.exp(-(((x - 12) ** 2 + (z - 2) ** 2) / 23));
      return (
        0.08 + 0.69 * land + clamp(land * 1.35, 0, 1) * rise + 0.055 * sin(x * 3.15 + z * 0.65) * cos(z * 2.1)
      );
    }
    const facets = [],
      props = [];
    const fill = (x, z, h) => {
      const k = tile(round(x), round(z));
      if (h < 0.35 || k === ',') return [0xffdb94, 0xffe09b, 0xffe6a8][floor(rand() * 3)];
      if (k === '+') return [0xe4b880, 0xeebe86, 0xf1c991][floor(rand() * 3)];
      if (k === ':') return [0xffcc79, 0xffd68b, 0xffcd82][floor(rand() * 3)];
      return [0x92c94a, 0x94d34e, 0x9cda57, 0x9dd354][floor(rand() * 4)];
    };
    const step = 1 / 3;
    function vertex(i, j) {
      const x = i * step - 0.5 + (rand() - 0.5) * 0.2,
        z = j * step - 0.5 + (rand() - 0.5) * 0.2;
      return [x, height(x, z) + 0.032 * (rand() - 0.5), z];
    }
    function face(a, b, c) {
      if (max(a[1], b[1], c[1]) < -0.1) return;
      const h = (a[1] + b[1] + c[1]) / 3,
        x = (a[0] + b[0] + c[0]) / 3,
        z = (a[2] + b[2] + c[2]) / 3;
      facets.push([a, b, c, fill(x, z, h)]);
    }
    let prev;
    for (let j = -2; j <= 56; j++) {
      const row = [];
      for (let i = -2; i <= 98; i++) {
        const p = (row[i + 2] = vertex(i, j));
        if (!prev || i === -2) continue;
        const a = prev[i + 1],
          b = prev[i + 2],
          c = row[i + 1];
        face(a, c, p);
        face(a, p, b);
      }
      prev = row;
    }
    // Shared solid primitives also drive the lightweight drawing backend.
    let region = '',
      ox = 0,
      oy = 0,
      oz = 0;
    function shift(key, x = 0, z = 0, y = 0) {
      region = key;
      ox = x;
      oy = y;
      oz = z;
    }
    function object(kind, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) {
      props.push({ kind, x: ox + x, y: oy + y, z: oz + z, w, h, d, c, rx, ry, rz, lit, region });
    }
    const box = (...a) => object('box', ...a);
    const orb = (x, y, z, w, h, d, c) => object('rock', x, y, z, w, h, d, c);
    const tube = (x, y, z, w, h, c, rx = 0, rz = 0) => object('tube', x, y, z, w, h, w, c, rx, 0, rz);
    const lamp = (x, y, z, w, h, d) => object('glow', x, y, z, w, h, d, 0xffca53, 0, 0, 0, true);
    const top = (x, y, z, w, h, c) => object('cone', x, y, z, w, h, w, c);
    function cluster(x, y, z, s, fresh = green) {
      for (let n = 0; n < 5; n++) {
        const a = (TAU * n) / 5;
        orb(
          x + cos(a) * s * 0.312,
          y + rand() * 0.2 * s,
          z + sin(a) * s * 0.32,
          0.673 * s,
          0.68 * s,
          0.647 * s,
          n % 2 ? fresh : 0x3c9c57,
        );
      }
      orb(x, y + 0.33 * s, z, 0.86 * s, 0.76 * s, 0.8 * s, 0x81ca43);
    }
    function flowers(x, y, z, s, c) {
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        orb(
          x + cos(a) * s * 0.41,
          y + rand() * 0.09,
          z + sin(a) * s * 0.32,
          s * 0.193,
          s * 0.227,
          s * 0.187,
          i % 3 ? c : white,
        );
      }
    }
    function tree(x, z, s, pine = false) {
      const y = height(x, z);
      tube(x, y + 0.56 * s, z, 0.23 * s, 1.24 * s, wood);
      if (pine) {
        for (let i = 0; i < 3; i++)
          top(
            x,
            y + (1.11 + i * 0.462) * s,
            z,
            (1.38 - i * 0.263) * s,
            1.46 * s,
            [0x0e7053, 0x128254, 0x38a860][i],
          );
      } else {
        cluster(x, y + 1.245 * s, z, s * 1.34, rand() < 0.5 ? 0x2cab64 : 0x03896a);
        if (rand() < 0.5) flowers(x, y + 1.56 * s, z, s * 1.81, 0xff9e1a);
      }
    }
    for (let z = 0; z < 18; z++)
      for (let x = 0; x < 32; x++) {
        const k = tile(x, z),
          y = height(x, z);
        if (k === 'P' || k === 'T') tree(x, z, 0.84 + rand() * 0.61, k === 'P');
        if (k === '*' || k === '%') {
          cluster(x, y + 0.11, z, 0.65);
          flowers(x, y + 0.344, z, 0.87, rand() > 0.5 ? pink : yellow);
        }
        if (k === '.' && rand() < 0.45) {
          for (let m = 0; m < 3; m++) {
            const tx = x + rand() - 0.5,
              tz = z + rand() - 0.5;
            top(tx, height(tx, tz) + 0.054, tz, 0.097, 0.209, m === 0 ? cream : 0x6ebb33);
          }
        }
        if (k === ':') box(x, y + 0.027, z, 0.42, 0.047, 0.247, cream, 0, rand() * 0.66);
        if (k === '+') box(x, y + 0.024, z, 0.78, 0.064, 0.703, 0xe8c99a, 0, rand() * 0.125);
        if (k === '-' || k === '~') {
          if (
            height(x - 0.77, z) > 0.55 ||
            height(x + 0.77, z) > 0.55 ||
            height(x, z + 0.77) > 0.55 ||
            height(x, z - 0.77) > 0.55
          ) {
            for (let m = 0; m < 3; m++)
              orb(
                x + rand() - 0.5,
                0.04,
                z + rand() - 0.5,
                0.64 + rand() * 0.62,
                0.65 + rand() * 0.86,
                0.8 + rand() * 0.7,
                [0xc2987f, 0x967168, 0xd2ac8d][m],
              );
          }
        }
      }
    function rail(x, z, rows, side = false) {
      for (let i = 0; i < rows; i++) {
        const a = x + (side ? 0 : i * 0.84),
          b = z + (side ? i * 0.84 : 0),
          y = height(a, b);
        box(a, y + 0.371, b, 0.124, 0.79, 0.128, 0xd38a4d);
        box(a, y + 0.764, b, 0.161, 0.093, 0.169, cream);
        if (i < rows - 1) {
          for (const h of [0.31, 0.605])
            box(
              a + (side ? 0 : 0.42),
              y + h,
              b + (side ? 0.42 : 0),
              side ? 0.085 : 0.84,
              0.086,
              side ? 0.84 : 0.085,
              honey,
            );
        }
      }
    }
    rail(5.6, 7.45, 3);
    rail(9.22, 7.45, 3);
    rail(18.26, 13.3, 4);
    rail(23.52, 13.17, 3);
    rail(17.67, 4.2, 3, true);
    function cottage(key, angle, awning) {
      const [x, z] = points[key];
      const y = height(x, z) + 0.05;
      shift(key, x, z, y);
      // Ochre stone footing, lime plaster, blue shutters and a striped awning.
      box(0, -0.19, 0, 3.61, 0.71, 2.76, 0xb17b52);
      box(0, 1.048, 0, 3.443, 2.054, 2.655, white);
      box(0, 0.265, 0, 3.5, 0.245, 2.706, 0xe9b46b);
      for (const a of [-1, 1]) {
        for (const side of [-1, 1]) {
          box(a * 1.672, 1.064, side * 1.28, 0.161, 2.045, 0.153, cream);
          box(a * 1.06, 1.057, side * 1.351, 0.747, 0.879, 0.064, blue);
          lamp(a * 1.06, 1.057, side * 1.391, 0.513, 0.618, 0.048);
          box(a * 1.062, 1.057, side * 1.42, 0.06, 0.697, 0.031, cream);
          box(a * 1.062, 1.057, side * 1.42, 0.583, 0.058, 0.036, cream);
          box(a * 1.056, 0.583, side * 1.44, 0.862, 0.152, 0.265, wood);
          flowers(a * 1.06, 0.723, side * 1.48, 0.83, red);
        }
        for (const side of [-1, 1]) {
          box(a * 1.742, 1.135, side * 0.56, 0.069, 0.843, 0.643, blue);
          lamp(a * 1.783, 1.135, side * 0.56, 0.038, 0.663, 0.44);
          box(a * 1.802, 1.135, side * 0.56, 0.035, 0.666, 0.047, cream);
        }
        for (let i = 0; i < 10; i++)
          box(a * 1.692, 2.097 + i * 0.086, 0, 0.091, 0.105, 2.56 - i * 0.24, white);
        box(a * 1.752, 2.37, 0, 0.081, 0.4, 0.37, blue);
        box(0, 2.462, 0.774 * a, 3.968, 0.183, 1.926, 0xbe3b20, angle * a);
        for (let i = 0; i < 24; i++) {
          const px = (i - 11.5) * 0.166;
          tube(
            px,
            2.541,
            0.781 * a,
            0.173,
            1.889,
            [0xf75321, 0xe24621, 0xe65223, 0xff762f][(i + 2) % 4],
            HALF + angle * a,
          );
        }
      }
      object('tube', 0, 3.044, 0, 0.259, 4.047, 0.261, orange, 0, 0, HALF);
      box(-1.074, 2.914, -0.442, 0.449, 1.233, 0.412, cream);
      box(-1.074, 3.516, -0.442, 0.59, 0.174, 0.574, wood);
      box(0, 0.814, 1.36, 0.841, 1.538, 0.133, blue);
      box(0, 0.778, 1.437, 0.613, 1.212, 0.059, 0x144467);
      orb(0.224, 0.732, 1.529, 0.112, 0.114, 0.12, yellow);
      box(0, 0.157, 1.561, 1.12, 0.257, 0.512, cream);
      for (let i = 0; i < 7; i++) {
        const col = i % 2 ? white : awning;
        box((i - 3) * 0.427, 1.798, 1.725, 0.428, 0.086, 0.874, col, 0.227);
        box((i - 3) * 0.427, 1.621, 2.123, 0.426, 0.213, 0.091, col);
      }
      for (let i = 0; i < 3; i++) {
        const bx = 1.99 + i * 0.43,
          bz = 0.81 - i * 0.288;
        tube(bx, 0.23, bz, 0.51, 0.61, wood);
        for (const dy of [0.111, 0.413]) tube(bx, dy, bz, 0.534, 0.066, ink);
      }
    }
    cottage('inn', 0.51, red);
    cottage('forge', 0.51, blue);
    // Broad masonry steps lead up to the striped light.
    const [lx, lz] = points.atlas;
    shift('atlas', lx, lz, height(lx, lz) + 0.03);
    for (let i = 0; i < 15; i++) {
      const a = (i * TAU) / 15;
      orb(cos(a) * 1.376, -0.534, sin(a) * 1.34, 0.94, 1.34, 0.88, [0xc98f64, 0xe2b884, 0xb77d5f][i % 3]);
    }
    tube(0, -0.104, 0, 3.01, 0.396, cream);
    tube(0, 0.25, 0, 2.28, 0.43, 0x84675b);
    for (let i = 0; i < 7; i++) {
      object(
        'taper',
        0,
        0.804 + i * 0.749,
        0,
        1.987 - 0.127 * i,
        0.761,
        1.987 - 0.127 * i,
        i === 2 || i === 5 ? red : white,
      );
      if (i === 1 || i === 4)
        for (let j = 0; j < 4; j++) {
          const a = j * HALF,
            dx = sin(a),
            dz = cos(a),
            r = (1.98 - 0.127 * i) / 2;
          box(dx * r, 0.778 + i * 0.749, dz * r, 0.339, 0.555, 0.098, ink, 0, a);
          lamp(dx * (r + 0.046), 0.778 + i * 0.749, dz * (r + 0.046), 0.194, 0.41, 0.11);
        }
    }
    box(0, 0.871, 1.028, 0.578, 1.324, 0.167, blue);
    tube(0, 5.723, 0, 2.066, 0.231, ink);
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      tube(0.93 * sin(a), 6.04, 0.93 * cos(a), 0.045, 0.533, ink);
      box(0.926 * sin(a), 6.282, 0.926 * cos(a), 0.381, 0.061, 0.061, ink, 0, a);
      if (i % 2 === 0) tube(0.622 * cos(a), 6.548, 0.622 * sin(a), 0.08, 1.491, ink);
    }
    object('tube', 0, 6.586, 0, 1.228, 1.453, 1.228, 0xffdc69, 0, 0, 0, true);
    tube(0, 7.275, 0, 1.796, 0.117, ink);
    top(0, 7.817, 0, 2.025, 1.05, red);
    tube(0, 8.435, 0, 0.055, 0.435, ink);
    orb(0, 8.665, 0, 0.172, 0.171, 0.17, yellow);
    for (let k = 0; k < 7; k++) {
      const z = 1.44 + 0.353 * k;
      box(0, height(lx, lz + z) - oy + 0.048, z, 1.12, 0.215, 0.382, cream);
    }
    shift('');
    for (let i = 0; i < 6; i++)
      tree(19.63 + rand() * 1.26, 3.05 + rand() * 2.31, 0.57 + rand() * 0.329, true);
    function pier(id, x, z, vertical, len) {
      shift(id, x, z);
      for (let i = 0; i < len; i++) {
        const n = i * 0.288,
          xx = vertical ? 0 : n,
          zz = vertical ? n : 0;
        box(xx, 0.362, zz, vertical ? 1.64 : 0.273, 0.157, vertical ? 0.273 : 1.64, i % 2 ? honey : 0xc67a3f);
        if (i % 4 === 0)
          for (const s of [-1, 1]) {
            const a = xx + (vertical ? s * 0.76 : 0),
              b = zz + (vertical ? 0 : s * 0.76);
            tube(a, 0.169, b, 0.174, 1.194, wood);
            tube(a, 0.647, b, 0.195, 0.077, cream);
            if (i + 4 < len)
              box(
                a + (vertical ? 0 : 0.576),
                0.604,
                b + (vertical ? 0.576 : 0),
                vertical ? 0.043 : 1.154,
                0.048,
                vertical ? 1.154 : 0.043,
                cream,
              );
          }
      }
      box(vertical ? 0 : 0.231, 0.855, vertical ? len * 0.216 : 0, 0.59, 0.86, 0.54, wood);
      box(vertical ? 0 : 0.231, 1.263, vertical ? len * 0.216 : 0, 0.625, 0.092, 0.588, cream);
    }
    pier('bay', 0.72, 9, false, 15);
    pier('fish', 26.72, 9, false, 14);
    pier('sail', 10, 13.57, true, 10);
    // A pair of hand-sewn triangular sails, with contrasting cloth panels and gunwales.
    function boat(id, x, z, s, c) {
      shift(id, x, z);
      orb(0, 0.24, 0, 2.65 * s, 0.86 * s, 1.094 * s, c);
      orb(0, 0.423 * s, 0, 2.591 * s, 0.558 * s, 1.021 * s, white);
      orb(0, 0.619 * s, 0, 2.149 * s, 0.241 * s, 0.846 * s, honey);
      tube(0.064 * s, 2.076 * s, 0, 0.064 * s, 3.17 * s, wood);
      for (let i = 0; i < 13; i++) {
        const w = (13 - i) * 0.088 * s;
        box(-w / 2, 0.985 * s + i * 0.188 * s, 0.035, 0.001 + w, 0.204 * s, 0.065 * s, white);
        if (i < 9)
          box(
            w * 0.366 + 0.174 * s,
            1.04 * s + i * 0.188 * s,
            0.06,
            w * 0.643,
            0.196 * s,
            0.083 * s,
            i === 2 ? c : cream,
          );
      }
      box(0.381 * s, 3.487 * s, 0, 0.662 * s, 0.241 * s, 0.067, red);
      for (const i of [-1, 0, 1]) orb(0.62 * i * s, 0.45 * s, 0.492 * s, 0.127, 0.133, 0.122, ink);
    }
    boat('sail', 11.939, 16.293, 0.99, red);
    boat('bay', 1.241, 10.741, 0.721, 0x19739a);
    // A tiny resident and the courier share the cobblestone square.
    for (let i = 0; i < 2; i++) {
      const col = i ? 0xd88936 : 0x0b936a;
      shift('play', 14 + i * 1.045, 9, 0.838);
      if (i) for (const a of [-1, 1]) orb(a * 0.271, 1.245, 0, 0.257, 0.26, 0.27, wood);
      else {
        top(-0.106, 1.414, 0, 0.304, 0.396, green);
        box(-0.372, 0.716, 0.127, 0.634, 0.155, 0.165, red, 0, 0.37, 0.238);
      }
      orb(0, 0.414, 0, 0.64, 0.824, 0.623, col);
      orb(0, 0.374, 0.234, 0.434, 0.55, 0.26, white);
      tube(0, 0.737, 0, 0.675, 0.149, i ? blue : red);
      orb(0, 1.042, 0, 0.879, 0.806, 0.831, col);
      orb(0, 0.911, 0.278, 0.722, 0.405, 0.274, cream);
      for (const a of [-1, 1]) {
        orb(a * 0.18, 1.081, 0.379, 0.109, 0.13, 0.061, ink);
        orb(a * 0.196, 0.083, 0.056, 0.215, 0.162, 0.317, i ? wood : orange);
      }
      orb(0, 0.934, 0.446, 0.159, 0.102, 0.137, i ? ink : orange);
    }
    shift('forge', 28, 14, 0.436);
    box(0, 0.275, 0, 0.967, 0.631, 0.655, wood);
    box(0, 0.543, 0, 0.981, 0.118, 0.694, yellow);
    for (const s of [-1, 1]) box(s * 0.304, 0.317, 0, 0.121, 0.738, 0.687, yellow);
    shift('');
    // Street lights are deliberately separate from the houses, so restored light wraps the paths.
    const posts = [];
    for (const [x, z] of [
      [4, 8],
      [9, 13],
      [13, 8],
      [16, 10],
      [22.5, 7.7],
      [26, 9.8],
      [19, 11.6],
      [6, 6],
    ]) {
      const h = height(x, z);
      tube(x, h + 0.63, z, 0.084, 1.377, ink);
      top(x, h + 1.628, z, 0.47, 0.288, ink);
      lamp(x, h + 1.392, z, 0.242, 0.365, 0.248);
      posts.push([x, h + 1.39, z]);
    }
    const heights = {
      atlas: height(lx, lz) + 5.811,
      inn: 3.598,
      forge: 3.618,
      fish: 1.124,
      sail: 3.057,
      play: 2.376,
      bay: 2.19,
    };
    points.sail = [11.939, 16.293];
    points.bay = [1.241, 10.741];
    return { props, facets, points, heights, posts, height };
  }

  // Orbit around either the whole island or an individual point of interest.
  function cameraFor(layout, view, w, h) {
    const { yaw, pitch, zoom, key } = view;
    const c = cos(pitch),
      s = sin(pitch),
      a = cos(yaw),
      b = sin(yaw);
    const [x, z] = key ? layout.points[key] : [15.5, 8.15],
      y = key ? layout.heights[key] * 0.691 : 2.75;
    const width = key ? 11.6 : Math.max(21, 31 * abs(a) + 7 * abs(b));
    const depth = key ? 10 : Math.max(18, 30 * abs(b) + 9 * abs(a));
    const scale = min(w / (1.055 * width), h / (depth * s + 6.61 * c + 1.09)) * zoom * (key ? 1 : 0.911);
    const project = (xx, yy, zz) => [
      w * 0.5 + scale * ((xx - x) * a - (zz - z) * b),
      h * 0.5 + scale * (s * ((xx - x) * b + (zz - z) * a) - (yy - y) * c),
    ];
    return { x, y, z, c, s, a, b, scale, project };
  }
  function three(surface, layout) {
    const T = window.THREE;
    if (!T || navigator.deviceMemory <= 1 || navigator.hardwareConcurrency <= 1) return null;
    const gl = surface.getContext('webgl2', { antialias: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const renderer = new T.WebGLRenderer({ canvas: surface, context: gl, antialias: true });
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-17, 17, 10, -10, 0.1, 180);
    const ray = new T.Raycaster();
    const forms = {
      box: new T.BoxGeometry(),
      glow: new T.BoxGeometry(),
      rock: new T.DodecahedronGeometry(0.5),
      tube: new T.CylinderGeometry(0.5, 0.5, 1, 16),
      taper: new T.CylinderGeometry(0.47, 0.507, 1, 20),
      cone: new T.ConeGeometry(0.5, 1, 9),
    };
    const material = new T.MeshLambertMaterial({ flatShading: true }),
      on = new T.MeshBasicMaterial();
    const obstacle = [],
      tmp = new T.Object3D();
    function batch(group, parts) {
      const buckets = new Map();
      for (const p of parts) {
        const k = p.kind + (p.lit ? 'light' : '');
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(p);
      }
      for (const entries of buckets.values()) {
        const { kind, lit } = entries[0];
        const m = new T.InstancedMesh(forms[kind], lit ? on : material, entries.length);
        const tags = [];
        entries.forEach(({ x, y, z, w, h, d, c, rx, ry, rz, region }, i) => {
          tmp.position.set(x, y, z);
          tmp.scale.set(w, h, d);
          tmp.rotation.set(rx, ry, rz);
          tmp.updateMatrix();
          m.setMatrixAt(i, tmp.matrix);
          m.setColorAt(i, new T.Color(c));
          tags.push(region);
        });
        m.userData.tags = tags;
        m.castShadow = !lit && group === scene;
        m.receiveShadow = !lit;
        m.computeBoundingSphere();
        group.add(m);
        obstacle.push(m);
      }
    }
    const sail = new T.Group(),
      shuttle = new T.Group();
    scene.add(sail, shuttle);
    const vessel = (p) => (p.region === 'bay' && p.z > 9.88) || (p.region === 'sail' && p.x > 10.91);
    batch(
      scene,
      layout.props.filter((p) => !vessel(p)),
    );
    batch(
      sail,
      layout.props.filter((p) => vessel(p) && p.region === 'sail'),
    );
    batch(
      shuttle,
      layout.props.filter((p) => vessel(p) && p.region === 'bay'),
    );
    const xyz = [],
      colors = [];
    for (const [a, b, c, tint] of layout.facets) {
      const rgb = new T.Color(tint);
      xyz.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) colors.push(rgb.r, rgb.g, rgb.b);
    }
    const soil = new T.BufferGeometry();
    soil.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    soil.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    soil.computeVertexNormals();
    const ground = new T.Mesh(soil, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    ground.receiveShadow = true;
    ground.castShadow = true;
    scene.add(ground);
    // Real coast depth field sampled in the ocean shader for shallows and bands of foam.
    const samples = new Uint8Array(384 * 256);
    for (let j = 0; j < 256; j++)
      for (let i = 0; i < 384; i++) {
        const x = (i / 384) * 38 - 3,
          z = (j / 256) * 24 - 3;
        samples[j * 384 + i] = clamp(round((layout.height(x, z) + 0.55) * 215), 0, 255);
      }
    const bathy = new T.DataTexture(samples, 384, 256, T.RedFormat);
    bathy.magFilter = bathy.minFilter = T.LinearFilter;
    bathy.needsUpdate = true;
    const uniforms = {
      field: { value: bathy },
      clock: { value: 0 },
      shade: { value: waterPalettes[0].map((c) => new T.Color(c)) },
    };
    const oceanMat = new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 world;
      void main(){ vec4 p=modelMatrix*vec4(position,1.0); world=p.xz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: `varying vec2 world;
      uniform sampler2D field;
      uniform vec3 shade[4];
      uniform float clock;
      void main(){
        vec2 q=world-vec2(15.0,8.0);
        float edge=length(q*vec2(.072,.122));
        float h=texture2D(field,(world+vec2(3.0))/vec2(38.0,24.0)).r;
        float w=.5+.5*sin(q.x*.68+sin(q.y*1.21)+clock*.23);
        float reach=1.0-smoothstep(.81,1.41,edge+.039*w);
        float a=sin(q.y*5.72+clock*1.31+sin(q.x*.87+clock*.4));
        float b=sin(q.x*1.94-q.y*3.51+clock*.48);
        vec3 col=mix(shade[0],shade[1],.21*w+reach*.62+.035*a);
        float shore=smoothstep(.014,.418,h+.045*a);
        col=mix(col,shade[2],min(1.0,.82*shore+.39*reach));
        if(h>.36+.035*sin(q.x*2.1+clock*2.7)+.02*b)col=mix(col,shade[3],.88);
        else if(a>.945&&b>.796)col=mix(col,shade[3],.65);
        else if(a>.893&&b<-.5)col=mix(col,shade[2],.35);
        if(fract(q.y*2.932)>.84&&sin(q.x*2.42+q.y*16.0+clock*.7)>.85)col=mix(col,shade[3],.36);
        gl_FragColor=vec4(max(col,vec3(.001)),1.);
        #include <colorspace_fragment>
      }`,
    });
    const water = new T.Mesh(new T.PlaneGeometry(240, 240), oceanMat);
    water.rotation.x = -HALF;
    water.position.set(15, 0, 8);
    scene.add(water);
    const sun = new T.DirectionalLight(0xffe4bd, 2.43);
    sun.target.position.set(15, 0, 8);
    scene.add(sun, sun.target);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.normalBias = 0.024;
    sun.shadow.bias = -0.00056;
    Object.assign(sun.shadow.camera, { left: -21, right: 21, bottom: -18, top: 18, near: 1, far: 84 });
    const ambient = new T.HemisphereLight(0xfffbee, 0xffcdc6, 2.1);
    const fill = new T.DirectionalLight(0x96dfff, 0.59);
    fill.position.set(8, 10, 5);
    scene.add(ambient, fill);
    // Lantern pools and halo sprites are local canvas textures, not imported images.
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = 64;
    const g = sheet.getContext('2d'),
      fade = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(0.26, '#fff7');
    fade.addColorStop(0.58, '#fff2');
    fade.addColorStop(1, '#fff0');
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
    const glow = new T.CanvasTexture(sheet);
    const lampMat = new T.SpriteMaterial({
      map: glow,
      transparent: true,
      blending: T.AdditiveBlending,
      color: 0xffad33,
      depthWrite: false,
    });
    const poolMat = new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      blending: T.AdditiveBlending,
      color: 0xff902d,
      depthWrite: false,
    });
    const patch = new T.PlaneGeometry(1, 1);
    const beamHeight = layout.heights.atlas + 0.775;
    for (const [x, y, z, size] of [
      ...layout.posts,
      [22, beamHeight, 4, 4.32],
      [8, 1.914, 6.5, 1.692],
      [22, 1.84, 12.5, 1.81],
    ]) {
      const halo = new T.Sprite(lampMat);
      halo.position.set(x, y, z);
      halo.scale.setScalar(size || 1.89);
      scene.add(halo);
      if (!size) {
        const circle = new T.Mesh(patch, poolMat);
        circle.rotation.x = -HALF;
        circle.position.set(x, y - 1.281, z);
        circle.scale.setScalar(2.81);
        scene.add(circle);
      }
    }
    const beam = new T.Group();
    beam.position.set(22, beamHeight, 4);
    const cast = new T.Mesh(
      new T.ConeGeometry(1.664, 14, 16, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffdc72,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    cast.position.set(6.65, -1.325, 0);
    cast.rotation.z = 1.375;
    beam.add(cast);
    scene.add(beam);
    const birds = [],
      whitewash = new T.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 6; i++) {
      const pair = new T.Group();
      for (const side of [-1, 1]) {
        const wing = new T.Mesh(forms.rock, whitewash);
        wing.scale.set(0.56, 0.072, 0.168);
        wing.position.x = side * 0.233;
        pair.add(wing);
      }
      birds.push(pair);
      scene.add(pair);
    }
    const cloudLayer = new T.Group(),
      cloudInk = new T.MeshLambertMaterial({ color: 0xd7ebf8, flatShading: true });
    const rand = seed(),
      clouds = new T.InstancedMesh(forms.rock, cloudInk, 56);
    for (let i = 0; i < 56; i++) {
      const [x, y, z] = [
        [-3, 3, 1],
        [3, 3, -4],
        [25, 3, -5],
        [34, 2, 4],
        [29, 3, 21],
        [2, 3, 21],
        [16, 3, -9],
      ][floor(i / 8)];
      const s = rand() * 0.9 + 0.69;
      tmp.position.set(x + (rand() - 0.5) * 4.86, y + rand() * 0.76, z + (rand() - 0.5) * 1.85);
      tmp.rotation.set(0, rand(), 0);
      tmp.scale.set(2.55 * s, 1.056 * s, 1.82 * s);
      tmp.updateMatrix();
      clouds.setMatrixAt(i, tmp.matrix);
    }
    cloudLayer.add(clouds);
    scene.add(cloudLayer);
    let theme = '';
    function colorSky(key) {
      theme = key;
      const stage = themes.indexOf(key),
        night = stage === 2,
        late = stage === 1;
      sun.position.set(
        ...[
          [1, 28, 25],
          [-14, 14, 17],
          [1, 26, 2],
        ][stage],
      );
      sun.intensity = [2.41, 2.293, 1.038][stage];
      sun.color.set([0xffe3b7, 0xff8f47, 0x85afff][stage]);
      ambient.intensity = [2.11, 1.875, 1.162][stage];
      ambient.color.set([0xfffaff, 0xfdb394, 0x849dff][stage]);
      ambient.groundColor.set([0xf9d9c2, 0xe7887f, 0x735dcb][stage]);
      fill.intensity = night ? 0.39 : 0.52;
      lampMat.opacity = night ? 0.983 : late ? 0.62 : 0.15;
      poolMat.opacity = night ? 0.778 : late ? 0.31 : 0.035;
      cast.material.opacity = night ? 0.177 : late ? 0.071 : 0.016;
      uniforms.shade.value.forEach((c, i) => c.set(waterPalettes[stage][i]));
      renderer.shadowMap.needsUpdate = true;
    }
    return {
      render(view, w, h, time) {
        if (w !== surface.width || h !== surface.height) renderer.setSize(w, h, false);
        if (view.theme !== theme) colorSky(view.theme);
        const { x, y, z, c, s, a, b, scale } = cameraFor(layout, view, w, h);
        const y0 = y;
        camera.position.set(x + b * c * 66, y0 + s * 66, z + a * c * 66);
        camera.lookAt(x, y0, z);
        camera.right = w / scale / 2;
        camera.left = -camera.right;
        camera.top = h / scale / 2;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        uniforms.clock.value = time;
        sail.position.y = 0.043 * sin(time * 2.13);
        shuttle.position.y = 0.056 * cos(time * 1.92);
        beam.rotation.y = time * 0.41 - 2.54;
        cloudLayer.position.x = sin(time * 0.08) * 2.56;
        birds.forEach((bird, i) => {
          const f = i < 3 ? 0 : 1,
            t = time * 0.19 + f * 2.7 + i * 0.18;
          bird.position.set(
            14 + 11.5 * sin(t),
            5.3 + f + i * 0.139 + 0.26 * sin(t * 2.26),
            7.82 + 8.17 * cos(t),
          );
          bird.rotation.y = t + HALF;
          bird.children[0].rotation.z = -sin(4 * time + i) * 0.41;
          bird.children[1].rotation.z = sin(4 * time + i) * 0.41;
        });
        renderer.render(scene, camera);
      },
      pick(u, v) {
        ray.setFromCamera({ x: u * 2 - 1, y: 1 - v * 2 }, camera);
        const hit = ray.intersectObjects(obstacle, false)[0];
        return hit?.object.userData.tags[hit.instanceId];
      },
      dispose() {
        for (const m of obstacle) m.dispose();
        for (const m of Object.values(forms)) m.dispose();
        for (const m of [
          material,
          on,
          soil,
          ground.material,
          bathy,
          oceanMat,
          water.geometry,
          sun.shadow,
          glow,
          lampMat,
          poolMat,
          patch,
          cast.geometry,
          cast.material,
          whitewash,
          clouds,
          cloudInk,
        ])
          m.dispose();
        scene.clear();
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }

  function flat(surface, layout) {
    // Project the same low-poly scene without WebGL. Only redraw this path on input.
    const g = surface.getContext('2d'),
      colorCache = new Map();
    const tint = (n, f) => {
      const key = n + ':' + f;
      if (!colorCache.has(key)) {
        const col =
          '#' +
          [n >> 16, (n >> 8) & 255, n & 255]
            .map((c) =>
              clamp(round(c * f), 0, 255)
                .toString(16)
                .padStart(2, '0'),
            )
            .join('');
        colorCache.set(key, col);
      }
      return colorCache.get(key);
    };
    function poly(points, color, fillGap = false) {
      g.beginPath();
      for (const xy of points) g.lineTo(...xy);
      g.closePath();
      g.fillStyle = color;
      g.fill();
      if (fillGap) {
        g.lineWidth = 0.89;
        g.strokeStyle = color;
        g.stroke();
      }
    }
    const parts = layout.props.map((p) => {
      if (p.kind !== 'box' && p.kind !== 'glow') return p;
      const corners = [];
      for (const j of [-1, 1])
        for (const [x, z] of [
          [-1, -1],
          [-1, 1],
          [1, 1],
          [1, -1],
        ]) {
          const a = (x * p.w) / 2,
            b = (j * p.h) / 2,
            c = (z * p.d) / 2;
          const m = a * cos(p.rz) - b * sin(p.rz),
            n = a * sin(p.rz) + b * cos(p.rz);
          const l = m * cos(p.ry) + c * sin(p.ry),
            k = c * cos(p.ry) - m * sin(p.ry);
          corners.push([p.x + l, p.y + n * cos(p.rx) - k * sin(p.rx), p.z + n * sin(p.rx) + k * cos(p.rx)]);
        }
      return { ...p, corners };
    });
    return {
      render(view, w, h) {
        if (surface.width !== w || surface.height !== h) {
          surface.width = w;
          surface.height = h;
        }
        const { a, b, project, scale, s, c } = cameraFor(layout, view, w, h);
        const day = view.theme === 'day',
          night = view.theme === 'night',
          ambient = night ? 0.563 : day ? 1 : 0.96;
        const palette = waterPalettes[themes.indexOf(view.theme)];
        const spec = g.createLinearGradient(0, 0, 0, h);
        palette.slice(0, 3).forEach((color, n) => spec.addColorStop(n / 2, color));
        g.fillStyle = spec;
        g.fillRect(0, 0, w, h);
        const r = seed();
        for (let i = 0; i < 450; i++) {
          g.fillStyle = i % 2 ? '#fff9dd66' : '#fff9dd8a';
          g.fillRect(r() * w, r() * h, r() * scale * 0.86 + 2, 1.45);
        }
        for (const [u, v, k, col] of layout.facets) {
          const high = max(u[1], v[1], k[1]),
            low = min(u[1], v[1], k[1]);
          poly(
            [project(...u), project(...v), project(...k)],
            low < 0 ? palette[3] : tint(col, ambient),
            true,
          );
        }
        for (const p of parts) p.depth = p.x * b * c + p.z * a * c + p.y * s;
        parts.sort((p, q) => p.depth - q.depth);
        for (const p of parts) {
          const [x, y] = project(p.x, p.y, p.z),
            r = (scale * p.w) / 2;
          const f = p.lit ? 1 : ambient;
          if (x < -200 || x > w + 200 || y < -200 || y > h + 200) continue;
          if (p.corners) {
            const q = p.corners.map((v) => project(...v));
            for (const [order, weight] of [
              [[0, 3, 2, 1], 0.55],
              [[0, 1, 5, 4], 0.83],
              [[1, 2, 6, 5], 0.96],
              [[2, 3, 7, 6], 0.69],
              [[3, 0, 4, 7], 0.77],
              [[4, 5, 6, 7], 1],
            ]) {
              const [u, v, k, m] = order.map((i) => q[i]);
              if ((v[0] - u[0]) * (k[1] - v[1]) - (v[1] - u[1]) * (k[0] - v[0]) < 0)
                poly([u, v, k, m], tint(p.c, f * weight));
            }
          } else if (p.kind === 'rock') {
            g.beginPath();
            g.ellipse(x, y, r, p.h * scale * 0.51, 0, 0, TAU);
            g.fillStyle = tint(p.c, 0.79 * f);
            g.fill();
            g.beginPath();
            g.ellipse(x - r * 0.12, y - r * 0.19, r * 0.83, p.h * scale * 0.404, 0, 0, TAU);
            g.fillStyle = tint(p.c, f);
            g.fill();
          } else if (p.rx || p.rz) {
            const u = (sin(p.rz) * p.h) / 2,
              z = (sin(p.rx) * p.h) / 2,
              dy = (cos(p.rx) * cos(p.rz) * p.h) / 2;
            g.beginPath();
            g.moveTo(...project(p.x + u, p.y - dy, p.z - z));
            g.lineTo(...project(p.x - u, p.y + dy, p.z + z));
            g.lineWidth = 2 * r;
            g.strokeStyle = tint(p.c, f);
            g.stroke();
          } else {
            const height = p.h * scale * c,
              cone = p.kind === 'cone';
            g.fillStyle = tint(p.c, 0.89 * f);
            g.beginPath();
            g.ellipse(x, y + height / 2, r, r * s, 0, 0, TAU);
            g.fill();
            if (cone)
              poly(
                [
                  [x - r, y + height / 2],
                  [x, y - height / 2],
                  [x + r, y + height / 2],
                ],
                tint(p.c, f),
              );
            else {
              g.fillRect(x - r, y - height / 2, 2 * r, height);
              g.beginPath();
              g.ellipse(x, y - height / 2, r, r * s, 0, 0, TAU);
              g.fillStyle = tint(p.c, f);
              g.fill();
            }
          }
        }
        if (!day) {
          g.fillStyle = night ? '#0623432e' : '#ff5c231c';
          g.fillRect(0, 0, w, h);
          for (const [x, y, z] of [...layout.posts, [22, layout.heights.atlas + 0.8, 4]]) {
            const [u, v] = project(x, y, z),
              n = scale * 1.14;
            const fill = g.createRadialGradient(u, v, 0, u, v, n);
            fill.addColorStop(0, '#ffed88e0');
            fill.addColorStop(1, '#ffac2500');
            g.fillStyle = fill;
            g.fillRect(u - n, v - n, 2 * n, 2 * n);
          }
        }
      },
      pick() {
        return '';
      },
      dispose() {},
    };
  }
  function node(tag, cls, str) {
    const el = document.createElement(tag);
    el.className = cls;
    if (str) el.textContent = str;
    return el;
  }
  window.IslandTrips.register('diorama', ({ d, t, motion, award, has, read, write, go }) => {
    const layout = landform();
    const sites = [
      [
        'play',
        t('广场', 'Square'),
        t('信使和水獭栗子正在广场上等你。', 'Quetzal and Pip are waiting on the cobblestones.'),
      ],
      ['atlas', t('灯塔', 'Beacon'), t('登上塔顶，铺开群岛海图。', 'Climb up and unfold the island chart.')],
      [
        'inn',
        t('旅店', 'Inn'),
        t('顺着苹果派的香味，去找掌柜杏仁。', 'Follow the scent of apple pie to Almond’s inn.'),
      ],
      [
        'forge',
        t('工坊', 'Workshop'),
        t('蓝白遮阳棚下藏着一台微缩潮汐钟。', 'A tiny mechanical tide clock sits under the striped awning.'),
      ],
      [
        'sail',
        t('南码头', 'South'),
        t('南风已起，白帆船要去逐星海了。', 'A southerly breeze is filling the sails for Starwake Sea.'),
      ],
      [
        'bay',
        t('西码头', 'West'),
        t('青色小船运来满筐灯莓。搭它去月栖湾吧。', 'Sail to Moonwake Bay on the little blue ferry.'),
      ],
      [
        'fish',
        t('东码头', 'East'),
        t('这里的鱼偏爱安静。拿起鱼竿，等一阵浪。', 'Cast a line off the quiet eastern pier.'),
      ],
    ];
    const keys = sites.map(([key]) => key);
    const saved = read({}) || {};
    const visited = new Set(
      Array.isArray(saved.visited) ? saved.visited.filter((id) => keys.includes(id)) : [],
    );
    const currentSky = document.documentElement.dataset.sky;
    const view = {
      yaw: 0.263,
      pitch: 0.644,
      zoom: 1,
      key: '',
      theme: themes.includes(saved.theme) ? saved.theme : themes.includes(currentSky) ? currentSky : 'day',
    };
    const store = () => write({ theme: view.theme, visited: [...visited] });
    const root = node('section', 'bp-scape');
    root.lang = t('zh-CN', 'en');
    const stage = node('div', 'bp-stage'),
      timeBar = node('div', 'bp-skies'),
      tools = node('div', 'bp-zoom');
    const menu = node('div', 'bp-towns'),
      foot = node('div', 'bp-foot'),
      detail = node('p', 'bp-note');
    const help = node('div', 'bp-help'),
      status = node('span', 'bp-status');
    const event = new AbortController(),
      on = (el, kind, fn, opts = {}) => el.addEventListener(kind, fn, { ...opts, signal: event.signal });
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const animate = () => !reduced.matches && motion();
    let canvas,
      backend,
      paused = false,
      dead = false,
      frame = 0,
      time = 0,
      last = 0,
      grab = null,
      lightweight = false;
    const active = () => !paused && !dead && !document.hidden;
    function button(id, text, fn, title = text) {
      const b = node('button', '', text);
      b.type = 'button';
      b.dataset.diorama = id;
      b.title = title;
      b.setAttribute('aria-label', title);
      b.onclick = fn;
      return b;
    }
    const visit = button('visit', t('前往', 'Visit'), () => go(view.key || 'play'));
    visit.classList.add('bp-visit');
    visit.dataset.cursor = 'travel';
    detail.setAttribute('aria-live', 'polite');
    stage.append(timeBar, tools, help);
    foot.append(status, detail, visit);
    root.append(stage, menu, foot);
    d.body.replaceChildren(root);
    const tabs = sites.map(([id, title]) => {
      const b = button(id, title, () => focus(id));
      b.dataset.landmark = id;
      menu.append(b);
      return b;
    });
    const skies = themes.map((id, i) => {
      const b = button(id, [t('晴空', 'Day'), t('落日', 'Dusk'), t('星夜', 'Night')][i], () => {
        view.theme = id;
        store();
        update();
        if (i === 2 && !has('diorama-2')) award('diorama-2');
      });
      timeBar.append(b);
      return b;
    });
    function update() {
      const item = sites.find((s) => s[0] === view.key);
      tabs.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(view.key === keys[i]));
        b.classList.toggle('bp-seen', visited.has(keys[i]));
      });
      skies.forEach((b, i) => b.setAttribute('aria-pressed', String(themes[i] === view.theme)));
      detail.textContent = item
        ? item[2]
        : t(
            '点选地标近看，或拖动港口寻找你熟悉的地方。',
            'Select a landmark to take a closer look, or drag to orbit the port.',
          );
      status.textContent = t('探访 ', 'Tour ') + visited.size + ' / ' + keys.length;
      help.textContent = item ? item[1] : t('风铃港 · 全景', 'Bellport · Panorama');
      visit.textContent = view.key ? t('前往 →', 'Visit →') : t('进港 →', 'Play →');
      request();
    }
    function focus(key) {
      view.key = key;
      view.zoom = 1;
      view.yaw = 0.263;
      view.pitch = key === '' ? 0.644 : key === 'atlas' ? 0.431 : 0.493;
      if (key) {
        visited.add(key);
        store();
        if (visited.size >= 3 && !has('diorama-3')) award('diorama-3');
      }
      update();
    }
    function zoom(value) {
      view.zoom = clamp(view.zoom * value, 0.74, 2.8);
      request();
    }
    function turn(x, y) {
      view.yaw += x;
      view.pitch = clamp(view.pitch + y, 0.264, 1.414);
      request();
    }
    tools.append(
      button('minus', '−', () => zoom(0.84), t('缩小', 'Zoom out')),
      button('plus', '+', () => zoom(1.19), t('放大', 'Zoom in')),
      button('reset', t('全景', 'Reset'), () => focus(''), t('恢复港口全景', 'Reset panorama')),
    );
    function hit(e) {
      const rect = canvas.getBoundingClientRect(),
        u = (e.clientX - rect.left) / rect.width,
        v = (e.clientY - rect.top) / rect.height;
      let id = backend.pick(u, v);
      if (!id) {
        const { project, scale } = cameraFor(layout, view, rect.width, rect.height);
        let best = Infinity;
        for (const key of keys) {
          const [x, z] = layout.points[key],
            y = layout.heights[key];
          const dist = min(
            ...[0.3, 0.66, 1].map((f) => {
              const [px, py] = project(x, y * f, z);
              return hypot(px - u * rect.width, py - v * rect.height);
            }),
          );
          if (dist < max(21, scale * 1.71) && dist < best) {
            best = dist;
            id = key;
          }
        }
      }
      if (id) focus(view.key === id ? '' : id);
    }
    function start(force = false) {
      canvas = node('canvas', 'bp-model');
      canvas.tabIndex = 0;
      canvas.dataset.cursor = 'push';
      canvas.setAttribute(
        'aria-label',
        t(
          '风铃港。拖动或用方向键旋转，数字键 1 到 7 探访地标。',
          'Bellport. Drag or use arrows to orbit, and keys 1 to 7 to tour the landmarks.',
        ),
      );
      stage.prepend(canvas);
      if (!force) {
        try {
          backend = three(canvas, layout);
        } catch {
          canvas.remove();
          start(true);
          return;
        }
      }
      if (!backend) {
        lightweight = true;
        backend = flat(canvas, layout);
      }
      on(canvas, 'webglcontextlost', (e) => {
        e.preventDefault();
        if (dead) return;
        backend.dispose();
        backend = null;
        canvas.remove();
        start(true);
        request();
      });
      on(canvas, 'pointerdown', (e) => {
        if (e.button || !e.isPrimary) return;
        canvas.setPointerCapture(e.pointerId);
        canvas.focus({ preventScroll: true });
        grab = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          yaw: view.yaw,
          pitch: view.pitch,
          moved: false,
        };
      });
      on(canvas, 'pointermove', (e) => {
        if (grab?.id !== e.pointerId) return;
        const x = e.clientX - grab.x,
          y = e.clientY - grab.y;
        grab.moved ||= hypot(x, y) > 4;
        if (!grab.moved) return;
        view.yaw = grab.yaw;
        view.pitch = grab.pitch;
        turn((-x * 4) / canvas.clientWidth, (y * 1.63) / canvas.clientHeight);
      });
      on(canvas, 'pointerup', (e) => {
        if (grab?.id === e.pointerId && !grab.moved) hit(e);
        grab = null;
      });
      on(canvas, 'lostpointercapture', () => {
        grab = null;
      });
      on(
        canvas,
        'wheel',
        (e) => {
          if (!e.ctrlKey && document.activeElement === canvas) {
            e.preventDefault();
            zoom(e.deltaY < 0 ? 1.105 : 0.905);
          }
        },
        { passive: false },
      );
      on(canvas, 'keydown', (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        const k = Number(e.key) - 1;
        const change = {
          ArrowLeft: [-0.13, 0],
          ArrowRight: [0.13, 0],
          ArrowUp: [0, 0.097],
          ArrowDown: [0, -0.097],
        }[e.key];
        if (change) turn(...change);
        else if (e.key === '=' || e.key === '+') zoom(1.12);
        else if (e.key === '-') zoom(0.895);
        else if (e.key === 'Home' || e.key === '0') focus('');
        else if (e.key === 'Enter') visit.click();
        else if (k >= 0 && k < keys.length && !e.repeat) focus(keys[k]);
        else return;
        e.preventDefault();
        e.stopPropagation();
      });
    }
    function render(now) {
      frame = 0;
      if (!active()) return;
      const live = !lightweight && animate();
      if (!last || grab || !live || now - last >= 48) {
        if (last && live) time += min(0.1, (now - last) / 1000);
        last = now;
        const ratio = min(devicePixelRatio || 1, 1.55, 1430 / max(1, stage.clientWidth));
        const w = round(canvas.clientWidth * ratio),
          h = round(canvas.clientHeight * ratio);
        if (w && h) backend.render(view, w, h, time);
      }
      if (live) request();
    }
    function request() {
      if (!frame && active()) frame = requestAnimationFrame(render);
    }
    start();
    const size = new ResizeObserver(request);
    size.observe(stage);
    on(reduced, 'change', request);
    on(document, 'visibilitychange', () => {
      last = 0;
      request();
    });
    d.pause = (value) => {
      paused = value;
      last = 0;
      grab = null;
      cancelAnimationFrame(frame);
      frame = 0;
      if (!paused) request();
    };
    d.resume = () => d.pause(false);
    d.destroy = () => {
      dead = true;
      event.abort();
      size.disconnect();
      cancelAnimationFrame(frame);
      backend.dispose();
    };
    update();
    if (!has('diorama-1')) award('diorama-1');
  });
})();
