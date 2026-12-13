// A cutaway of the same 6 × 3 cottage. One unit is one tile on the editing board.
// No imported models, image files or controls. Geometry and textures are local to the view.
(() => {
  'use strict';
  const TAU = Math.PI * 2,
    half = TAU / 4,
    DEG = TAU / 360;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const pine = 0x995033,
    bark = 0x673330,
    brass = 0xf7b442,
    cream = 0xffe8ab,
    white = 0xfff9dc,
    ink = 0x22223c,
    cherry = 0xe7423c,
    coral = 0xff8867,
    leaf = 0x47a960,
    mint = 0x8bedce,
    blue = 0x327ca9;
  const dyes = [
    [0x117e81, 0x59d0ba, 0x14555e],
    [0xc43f49, 0xffa279, 0x802731],
    [0x6d55b2, 0xc994eb, 0x44357c],
  ];

  function rng() {
    let state = 208;
    return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  // A low-resolution painted horizon beyond the pier, visible through the physical cut-outs.
  function coast(T, sky) {
    const surface = document.createElement('canvas');
    surface.width = 560;
    surface.height = 320;
    const g = surface.getContext('2d'),
      r = rng(),
      dark = sky === 'night',
      late = sky === 'sunset';
    const band = (y, h, colors) => {
      const gradient = g.createLinearGradient(0, y, 0, y + h);
      colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
      g.fillStyle = gradient;
      g.fillRect(0, y, 560, h);
    };
    const disk = (x, y, size, c) => {
      g.fillStyle = c;
      for (let i = -size; i <= size; i++) {
        const w = Math.round(Math.sqrt(size * size - i * i));
        g.fillRect(x - w, y + i, 2 * w + 1, 1);
      }
    };
    band(
      0,
      121,
      dark
        ? ['#101536', '#293f84', '#7088bd']
        : late
          ? ['#905480', '#ff937b', '#ffe6a2']
          : ['#197fd3', '#65d7ff', '#fffee1'],
    );
    if (dark)
      for (let i = 0; i < 120; i++) {
        g.fillStyle = r() < 0.6 ? '#fff9e1' : '#8bc6ff';
        g.fillRect(Math.floor(r() * 560), Math.floor(r() * 103), 1, 1);
      }
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(r() * 580),
        y = Math.floor(38 + r() * 63);
      for (let j = 0; j < 7; j++) {
        const n = 4 + Math.floor(r() * 14);
        disk(x + Math.floor(r() * 65) - 32, y - n, n, dark ? '#405891' : late ? '#ffc094' : '#cbf6ff');
        disk(
          x + Math.floor(r() * 58) - 29,
          y - n - 3,
          n - 2,
          dark ? '#384e8b' : late ? '#ffe2ab' : '#f6ffff',
        );
      }
    }
    const sunX = 449,
      sunY = late ? 88 : 48;
    const bloom = g.createRadialGradient(sunX, sunY, 5, sunX, sunY, 60);
    bloom.addColorStop(0, dark ? '#a8d9ffbb' : '#fff9cddd');
    bloom.addColorStop(1, dark ? '#a8d9ff00' : '#fff9cd00');
    g.fillStyle = bloom;
    g.fillRect(375, 0, 149, 121);
    disk(sunX, sunY, 16, dark ? '#f8edbf' : '#fffce2');
    if (dark) disk(sunX - 6, sunY - 5, 14, '#2a427e');
    for (let i = 0; i < 560; i++) {
      const n = Math.round(8 + 7 * Math.sin(i / 20) + 4 * Math.sin(i / 9) + 2 * Math.cos(i / 3) + r() * 3);
      g.fillStyle = dark ? '#213458' : late ? '#955774' : '#438faa';
      g.fillRect(i, 121 - n, 1, n);
    }
    band(
      121,
      199,
      dark
        ? ['#5264a2', '#18285a', '#0d1636']
        : late
          ? ['#ffac86', '#b55c77', '#36486b']
          : ['#279ddc', '#32bbc7', '#027c95'],
    );
    for (let i = 0; i < 1500; i++) {
      const x = Math.floor(r() * 560),
        y = Math.floor(122 + r() * 195);
      const glint = Math.abs(x - sunX) < (y - 108) * 0.34 * r() + 8;
      g.fillStyle = glint ? (dark ? '#75c7fb' : '#ffefa8') : i % 3 ? '#ffffff44' : '#11274a2a';
      g.fillRect(x, y, Math.floor(1 + (y - 78) * r() * 0.07), 1);
    }
    const texture = new T.CanvasTexture(surface);
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = T.NearestFilter;
    return texture;
  }

  // Geometry is batched by primitive so an entirely furnished room still needs few draw calls.
  function build(T, data) {
    const scene = new T.Scene(),
      r = rng(),
      dark = data.sky === 'night',
      late = data.sky === 'sunset';
    // Painted contact occlusion softens the hard shadow of the little wooden model.
    const overlays = [];
    function wash(w, d, y, paint) {
      const map = document.createElement('canvas');
      map.width = 640;
      map.height = Math.round((640 * d) / w);
      const g = map.getContext('2d');
      g.translate(map.width / 2, map.height / 2);
      g.scale(map.width / w, map.height / d);
      paint(g);
      const texture = new T.CanvasTexture(map);
      texture.colorSpace = T.SRGBColorSpace;
      const mesh = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
      );
      mesh.rotation.x = -half;
      mesh.position.y = y;
      scene.add(mesh);
      overlays.push(mesh);
    }
    function pool(g, x, z, width, depth, color) {
      g.save();
      g.translate(x, z);
      g.scale(width, depth);
      const gradient = g.createRadialGradient(0, 0, 0.12, 0, 0, 1);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color.slice(0, 7) + '00');
      g.fillStyle = gradient;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    wash(10.2, 7.4, -0.716, (g) => {
      pool(g, 0, 0.0, 5.07, 3.64, '#14203deb');
      for (let i = 0; i < 110; i++) {
        const a = TAU * r(),
          x = (3.67 + r() * 0.71) * Math.sin(a),
          z = (2.2 + r() * 0.57) * Math.cos(a);
        g.fillStyle = dark ? '#75deff60' : '#fffdccaa';
        g.fillRect(x, z, 0.064 + r() * 0.32, 0.019 + r() * 0.015);
      }
    });
    wash(6.51, 3.77, 0.076, (g) => {
      g.save();
      g.transform(1, 0, -0.42, 1, -0.59, -1.53);
      const rays = g.createLinearGradient(0, 0, 0, 3.7);
      rays.addColorStop(0, '#ffbe4900');
      rays.addColorStop(0.34, dark ? '#84bbf125' : late ? '#ffab3f78' : '#ffffad65');
      rays.addColorStop(1, '#ffac5300');
      g.fillStyle = rays;
      for (const x of [-0.998, -0.33, 0.367]) {
        g.fillRect(x, 0.62, 0.56, 1.22);
        g.fillRect(x, 1.96, 0.56, 1.52);
      }
      g.restore();
      for (const side of [-1, 1]) pool(g, 3.25 * side, 0, 0.56, 3.68, '#33112d97');
      pool(g, 0, -1.71, 5.45, 0.66, '#2c1730aa');
      for (const i of Object.values(data.placed)) {
        const x = (i % 6) - 2.5,
          z = (Math.floor(i / 6) - 1) * 1.065;
        pool(g, x, z, 0.68, 0.5, '#291832cd');
      }
    });
    scene.background = coast(T, data.sky);
    const [fabric, trim, deep] = dyes[data.dye];
    const batches = new Map(),
      transform = new T.Object3D();
    let ox = 0,
      oz = 0,
      field = '';
    function shape(kind, x, y, z, w, h, d, color, ax = 0, ay = 0, az = 0) {
      if (!batches.has(kind)) batches.set(kind, []);
      transform.position.set(ox + x, y, oz + z);
      transform.scale.set(w, h, d);
      transform.rotation.set(ax, ay, az);
      transform.updateMatrix();
      batches.get(kind).push([transform.matrix.clone(), color, field]);
    }
    const box = (...args) => shape('box', ...args);
    const glow = (...args) => shape('glow', ...args);
    const ball = (...args) => shape('ball', ...args);
    const orb = (x, y, z, s, col) => ball(x, y, z, s, s, s, col);
    const cyl = (x, y, z, size, h, color, ax = 0, az = 0) =>
      shape('cyl', x, y, z, size, h, size, color, ax, 0, az);
    const ring = (x, y, z, size, color, ax = 0) => shape('ring', x, y, z, size, size, size, color, ax);
    const bar = (a, b, w, color) => {
      const start = new T.Vector3(...a),
        end = new T.Vector3(...b),
        middle = start.clone().lerp(end, 0.5);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize());
      const rot = new T.Euler().setFromQuaternion(q);
      box(middle.x, middle.y, middle.z, w, start.distanceTo(middle) * 2, w, color, rot.x, rot.y, rot.z);
    };
    const light = (x, y, z, value, distance, color = 0xffb15d) => {
      const lamp = new T.PointLight(color, value, distance, 1.6);
      lamp.position.set(x, y, z);
      scene.add(lamp);
    };
    const bloom = (x, y, z, s = 1, color = coral) => {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        ball(
          x + Math.sin(a) * 0.105 * s,
          y + (i % 3) * 0.032 * s,
          z + Math.cos(a) * 0.105 * s,
          0.16 * s,
          0.11 * s,
          0.14 * s,
          [leaf, 0x83c651, 0x1b7955][i % 3],
        );
      }
      for (let i = 0; i < 5; i++)
        orb(
          x + Math.sin(i * 2.4) * 0.105 * s,
          y + 0.135 * s,
          z + Math.cos(i * 2.4) * 0.105 * s,
          0.08 * s,
          i % 2 ? cream : color,
        );
    };
    const pot = (x, y, z, s = 1, color) => {
      cyl(x, y + 0.095 * s, z, 0.26 * s, 0.19 * s, 0xc45c36);
      cyl(x, y + 0.2 * s, z, 0.31 * s, 0.055 * s, 0xff9e55);
      bloom(x, y + 0.28 * s, z, s, color);
    };
    const book = (x, y, z, w, h, d, c) => {
      box(x, y, z, w, h, d, c);
      box(x, y + h * 0.26, z + d / 2 + 0.003, w * 0.81, 0.016, 0.008, cream);
    };
    const books = (x, y, z, count) => {
      for (let i = 0; i < count; i++) {
        const h = 0.13 + 0.11 * r();
        book(x + i * 0.068, y + h * 0.5, z, 0.063, h, 0.19, [cherry, blue, brass, leaf, cream, deep][i % 6]);
      }
    };
    // The underside, copper corner caps and individual tongue-and-groove boards.
    box(0, -0.29, 0, 6.73, 0.43, 3.95, 0x552d34);
    box(0, -0.44, 0, 6.85, 0.075, 4.04, pine);
    box(0, -0.19, 0, 6.87, 0.12, 4.02, 0xe39755);
    for (let k = 0; k < 12; k++) {
      const z = (k - 5.5) * 0.32;
      let x = -3.33;
      while (x < 3.329) {
        const width = Math.min(3.33 - x, (x === -3.33 ? 0.44 : 1.25) + r() * 1.6);
        box(
          x + width / 2,
          -0.055,
          z,
          width - 0.012,
          0.11,
          0.31,
          [0xe1934b, 0xe8a15c, 0xeead68, 0xd6864c][Math.floor(r() * 4)],
        );
        if (width > 0.5) {
          box(x + 0.22, 0.002, z - 0.036, 0.29, 0.005, 0.014, 0xc77943);
          box(x + 0.33, 0.002, z + 0.09, 0.14, 0.005, 0.01, 0xffca83);
        }
        x += width;
      }
    }
    for (const side of [-1, 1]) {
      const x = side * 3.21;
      for (const z of [-1.78, 1.78]) {
        box(x, -0.26, z, 0.26, 0.9, 0.26, bark);
        box(x, -0.18, z, 0.31, 0.09, 0.31, brass);
      }
      // Low side rails taper towards the open front of the dollhouse.
      box(x, 0.11, 0, 0.18, 0.24, 3.82, deep);
      box(x, 0.275, 0, 0.2, 0.09, 3.88, pine);
      for (const z of [-1.71, -1.26, -0.8]) {
        const h = (0.1 - z) * 1.32;
        box(x, h / 2, z, 0.125, h, 0.435, 0xffd593);
        box(x, h, z, 0.18, 0.09, 0.445, pine);
      }
      for (const z of [-1.45, 1.78]) {
        box(x, 0.24, z, 0.21, 0.51, 0.21, pine);
        box(x, 0.49, z, 0.24, 0.06, 0.24, brass);
      }
      // Flower baskets under the front eaves.
      box(side * 2.84, -0.06, 2.04, 0.88, 0.25, 0.35, 0xb66639);
      box(side * 2.84, 0.067, 2.04, 0.94, 0.07, 0.39, 0xffae5c);
      for (let n = -1; n <= 1; n++) bloom(side * 2.84 + n * 0.29, 0.135, 2.04, 1.01, n ? cherry : brass);
    }
    // Tiny crests on the plinth.
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.535;
      box(x, -0.297, 1.991, 0.45, 0.26, 0.06, deep);
      box(x, -0.297, 2.024, 0.085, 0.085, 0.012, brass, 0, 0, Math.PI / 4);
    }
    // A painted life ring, climbing ladder and taut dock line along the deck.
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24;
      box(
        -1.94 + 0.283 * Math.sin(a),
        -0.18 + 0.283 * Math.cos(a),
        2.119,
        0.093,
        0.119,
        0.084,
        i % 6 < 3 ? white : cherry,
        0,
        0,
        -a,
      );
    }
    for (const x of [1.62, 2.01]) {
      box(x, -0.313, 2.09, 0.057, 0.85, 0.066, brass);
      box(x, 0.09, 2.024, 0.058, 0.062, 0.183, brass);
    }
    for (let i = 0; i < 3; i++) box(1.815, -0.139 - 0.224 * i, 2.113, 0.417, 0.05, 0.056, pine);
    // Rear wall is open in the middle. The sea is visible through the sash.
    for (let i = -15; i <= 15; i++) {
      const top = Math.abs(i) > 5 ? 2.77 : 0.83;
      box(i * 0.212, top / 2, -1.8, 0.207, top, 0.145, i % 2 ? 0xffd298 : 0xffd89e);
      box(i * 0.212, 0.315, -1.71, 0.207, 0.63, 0.065, i % 2 ? deep : fabric);
    }
    for (const x of [-3.24, -1.232, 1.232, 3.24]) {
      box(x, 1.39, -1.66, 0.17, 2.86, 0.29, pine);
      box(x + 0.016, 1.39, -1.505, 0.04, 2.71, 0.025, 0xdc884c);
      for (const y of [0.21, 2.58]) {
        box(x, y, -1.66, 0.195, 0.085, 0.32, ink);
        orb(x, y, -1.49, 0.052, brass);
      }
    }
    box(0, 0.65, -1.58, 6.58, 0.084, 0.145, pine);
    box(0, 0.095, -1.61, 6.58, 0.17, 0.17, pine);
    box(0, 2.76, -1.69, 6.78, 0.21, 0.32, bark);
    box(0, 2.83, -1.69, 6.85, 0.08, 0.39, 0xe69656);
    box(0, 0.82, -1.62, 2.61, 0.12, 0.42, pine);
    box(0, 0.897, -1.62, 2.66, 0.045, 0.44, 0xe5a25b);
    field = 'light';
    for (const x of [-0.4, 0.4]) box(x, 1.77, -1.72, 0.053, 1.8, 0.08, 0xedaf69);
    box(0, 1.77, -1.72, 2.45, 0.055, 0.076, 0xe8a65c);
    field = 'fabric';
    for (const s of [-1, 1]) {
      // Pleated drapes with brass ties.
      for (let i = 0; i < 6; i++) {
        const x = s * (1.17 - i * 0.064),
          z = -1.525 + (i % 2) * 0.058;
        const color = [deep, fabric, trim, fabric][i % 4];
        bar([x, 2.64, z], [s * (1.075 - i * 0.036), 1.42, z], 0.08, color);
        bar([s * (1.075 - i * 0.036), 1.42, z], [x, 0.92 + (i % 2) * 0.04, z], 0.08, color);
      }
      box(s * 1, 1.42, -1.46, 0.32, 0.073, 0.23, brass);
      pot(s * 1.047, 0.918, -1.295, 0.71, cherry);
      box(s * 2.22, 1.045, -1.5, 1.58, 0.105, 0.38, pine);
      box(s * 2.22, 1.104, -1.5, 1.61, 0.04, 0.397, 0xffba69);
      pot(s * 2.82, 1.13, -1.48, 0.86, brass);
      books(s * 2.03 - 0.135, 1.13, -1.443, 5);
      // Hanging lamps.
      const lx = s * 1.32;
      bar([lx, 2.48, -1.49], [lx, 2.48, -1.23], 0.033, ink);
      cyl(lx, 2.33, -1.22, 0.03, 0.31, ink);
      cyl(lx, 2.17, -1.22, 0.214, 0.075, brass);
      glow(lx, 2.015, -1.22, 0.165, 0.258, 0.165, dark ? 0xffcd5c : 0xffed9d);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) box(lx + 0.084 * a, 2.015, -1.22 + 0.084 * b, 0.019, 0.27, 0.019, bark);
      cyl(lx, 1.866, -1.22, 0.217, 0.067, pine);
      orb(lx, 1.798, -1.22, 0.061, brass);
      light(lx, 2.01, -0.975, dark ? 2.9 : late ? 1.14 : 0.22, 2.75);
    }
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.175,
        y = 2.54 + Math.pow(i / 6, 2) * 0.127;
      box(x, y, -1.408, 0.18, 0.019, 0.021, pine);
      shape(
        'cone',
        x,
        y - 0.092,
        -1.41,
        0.164,
        0.194,
        0.026,
        [cherry, cream, trim, brass][(i + 6) % 4],
        Math.PI,
        0,
        0,
      );
    }
    // Framed sailing print.
    box(-2.245, 1.945, -1.637, 1.21, 0.87, 0.23, bark);
    box(-2.245, 1.945, -1.515, 1.1, 0.76, 0.03, brass);
    box(-2.245, 1.945, -1.49, 1.036, 0.705, 0.03, 0x378dbc);
    box(-2.245, 1.711, -1.462, 1.036, 0.24, 0.021, 0x23b5be);
    cyl(-2.49, 2.128, -1.462, 0.176, 0.034, cream, half);
    box(-2.214, 1.973, -1.43, 0.033, 0.48, 0.02, cream);
    shape('cone', -2.264, 1.985, -1.421, 0.321, 0.352, 0.026, white);
    box(-2.222, 1.812, -1.406, 0.469, 0.078, 0.031, cherry);
    field = 'light';
    cyl(2.23, 1.95, -1.61, 0.92, 0.205, bark, half);
    cyl(2.23, 1.95, -1.485, 0.808, 0.06, cream, half);
    ring(2.23, 1.95, -1.445, 0.82, brass);
    for (let i = 0; i < 12; i++)
      box(
        2.23 + 0.327 * Math.sin((TAU * i) / 12),
        1.95 + 0.327 * Math.cos((TAU * i) / 12),
        -1.439,
        0.037,
        0.037,
        0.014,
        bark,
      );
    bar([2.23, 1.95, -1.403], [2.23, 2.23, -1.403], 0.027, ink);
    bar([2.23, 1.95, -1.392], [dark ? 2.05 : 2.41, late ? 1.848 : 2.034, -1.392], 0.031, ink);
    orb(2.23, 1.95, -1.39, 0.08, cherry);
    field = 'fabric';
    for (const [y, w, d, col] of [
      [0.014, 3.35, 1.964, deep],
      [0.021, 3.28, 1.88, cream],
      [0.028, 3.18, 1.81, fabric],
      [0.036, 2.93, 1.628, deep],
      [0.043, 2.87, 1.57, fabric],
    ]) {
      box(0, y, 0.573, w, 0.016, d, col);
    }
    for (let j = -15; j <= 15; j++)
      for (const s of [-1, 1]) box(j * 0.105, 0.022, 0.573 + s * 1.008, 0.042, 0.023, 0.123, cream);
    for (let j = 0; j < 4; j++)
      box(0, 0.053 + j * 0.001, 0.573, 0.067, 0.008, j % 2 ? 0.62 : 0.912, trim, 0, (j * Math.PI) / 4);
    for (const x of [-1.24, 0, 1.24]) box(x, 0.061, 0.573, 0.149, 0.01, 0.149, cream, 0, Math.PI / 4);

    function legs(width, depth, h, c = pine) {
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(width * a, h / 2, depth * b, 0.067, h, 0.067, c);
    }
    function model(id) {
      switch (id) {
        case 'chair':
          legs(0.31, 0.255, 0.21);
          box(0, 0.225, 0, 0.813, 0.205, 0.683, deep);
          box(0, 0.36, 0.052, 0.6, 0.12, 0.51, trim);
          box(0, 0.557, -0.282, 0.81, 0.535, 0.148, fabric);
          box(0, 0.585, -0.182, 0.61, 0.393, 0.067, trim);
          for (const side of [-1, 1]) {
            box(side * 0.368, 0.416, 0.016, 0.144, 0.288, 0.681, fabric);
            box(side * 0.368, 0.57, 0.016, 0.153, 0.033, 0.682, trim);
            orb(side * 0.141, 0.622, -0.137, 0.048, deep);
          }
          box(-0.115, 0.576, 0.014, 0.321, 0.292, 0.14, brass, -0.22, 0, 0.2);
          box(-0.11, 0.593, 0.096, 0.126, 0.126, 0.019, white, -0.22, 0, Math.PI / 4);
          break;
        case 'bed':
          legs(0.35, 0.41, 0.3);
          box(0, 0.238, 0, 0.803, 0.15, 0.97, pine);
          box(0, 0.51, -0.47, 0.844, 0.64, 0.076, bark);
          box(0, 0.787, -0.47, 0.851, 0.079, 0.084, brass);
          box(0, 0.378, 0, 0.771, 0.172, 0.956, cream);
          for (const x of [-0.18, 0.18]) ball(x, 0.518, -0.294, 0.39, 0.176, 0.26, white);
          for (let i = 0; i < 6; i++)
            for (let j = 0; j < 4; j++)
              box(
                (i - 2.5) * 0.133,
                0.506,
                0.021 + j * 0.135,
                0.1335,
                0.153,
                0.1355,
                [white, coral, cherry][(i % 2) + (j % 2)],
              );
          box(0, 0.575, -0.107, 0.813, 0.076, 0.17, mint);
          for (const x of [-0.387, 0.387]) {
            box(x, 0.375, 0.451, 0.059, 0.516, 0.059, pine);
            orb(x, 0.644, 0.452, 0.088, brass);
          }
          break;
        case 'shelf':
          box(0, 0.55, -0.235, 0.845, 1.065, 0.086, bark);
          for (const x of [-0.403, 0.403]) box(x, 0.576, -0.056, 0.064, 1.115, 0.442, pine);
          for (let i = 0; i < 4; i++) {
            const y = 0.157 + i * 0.325;
            box(0, y, -0.053, 0.845, 0.059, 0.424, pine);
            if (i < 3) books(-0.305, y + 0.03, 0.046, [9, 7, 10][i]);
          }
          box(0, 1.167, -0.053, 0.912, 0.068, 0.457, 0xe6a95e);
          pot(0.217, 1.203, -0.053, 0.77);
          for (const x of [-0.241, -0.106]) cyl(x, 1.295, -0.05, 0.115, 0.178, x < -0.15 ? blue : brass);
          break;
        case 'table':
          legs(0.272, 0.197, 0.39);
          cyl(0, 0.4, 0, 0.901, 0.1, pine);
          cyl(0, 0.455, 0, 0.904, 0.059, 0xf9bb75);
          cyl(0, 0.487, 0, 0.759, 0.018, cream);
          for (const x of [-0.205, 0.205]) {
            cyl(x, 0.555, -0.056, 0.147, 0.14, white);
            ring(x + 0.081, 0.559, -0.056, 0.094, white);
            cyl(x, 0.628, -0.056, 0.121, 0.012, 0xbe6422);
          }
          cyl(0, 0.516, 0.163, 0.25, 0.04, blue);
          for (const x of [-0.042, 0.036]) orb(x, 0.566, 0.166, 0.104, 0xffd31c);
          break;
        case 'cat':
          ball(0, 0.115, 0, 0.876, 0.176, 0.67, 0xd9484d);
          ring(0, 0.14, 0, 0.619, cream, half);
          ball(-0.041, 0.255, 0, 0.576, 0.26, 0.34, 0xf8a04d);
          ball(-0.085, 0.222, 0.143, 0.595, 0.145, 0.156, cream);
          ball(-0.24, 0.222, 0.186, 0.24, 0.126, 0.108, 0xcc532d);
          ball(0.184, 0.34, 0.035, 0.305, 0.274, 0.269, 0xf79742);
          ball(0.183, 0.31, 0.109, 0.295, 0.19, 0.169, white);
          for (const x of [0.08, 0.28]) {
            shape('cone', x, 0.475, 0.024, 0.133, 0.18, 0.133, 0xf79742);
            box(x, 0.369, 0.17, 0.069, 0.018, 0.018, ink);
          }
          orb(0.176, 0.329, 0.196, 0.044, cherry);
          break;
        case 'tree':
          cyl(0, 0.184, 0, 0.443, 0.331, 0xd46748);
          cyl(0, 0.327, 0, 0.504, 0.092, brass);
          cyl(0, 0.612, 0, 0.112, 0.545, pine);
          for (let j = 0; j < 10; j++) {
            const a = j * 2.4,
              rad = j < 7 ? 0.22 : 0.088,
              y = 0.888 + 0.062 * (j % 3) + (j > 6 ? 0.203 : 0);
            ball(
              Math.sin(a) * rad,
              y,
              Math.cos(a) * rad,
              0.443,
              0.476,
              0.448,
              [0x267e57, 0x76b33d, leaf][j % 3],
            );
            orb(
              Math.sin(a) * (rad + 0.202),
              y - 0.016,
              Math.cos(a) * (rad + 0.202),
              0.137,
              j % 2 ? 0xff7c18 : brass,
            );
          }
          break;
        case 'chest':
          box(0, 0.237, 0, 0.832, 0.411, 0.61, pine);
          box(0, 0.503, 0, 0.858, 0.167, 0.626, bark);
          for (const s of [-1, 1]) {
            box(s * 0.267, 0.315, 0, 0.071, 0.582, 0.657, brass);
            box(0, 0.187, s * 0.31, 0.785, 0.052, 0.021, bark);
          }
          box(0, 0.457, 0.336, 0.178, 0.146, 0.033, brass);
          box(0, 0.454, 0.357, 0.048, 0.069, 0.02, ink);
          box(0, 0.635, 0, 0.379, 0.035, 0.205, white, 0, 0.24);
          cyl(0.106, 0.657, -0.035, 0.081, 0.022, cherry);
          break;
        case 'radio':
          box(0, 0.19, 0, 0.705, 0.301, 0.522, bark);
          box(0, 0.332, 0, 0.767, 0.073, 0.569, brass);
          cyl(0.065, 0.375, 0.04, 0.448, 0.047, ink);
          cyl(0.065, 0.402, 0.04, 0.129, 0.014, cherry);
          bar([-0.25, 0.355, -0.18], [-0.25, 0.715, -0.18], 0.061, brass);
          shape('cone', -0.08, 0.744, -0.067, 0.508, 0.443, 0.508, brass, -half, -0.61);
          ring(0.036, 0.786, 0.096, 0.447, cream, 0);
          for (const x of [-0.153, 0.153]) cyl(x, 0.213, 0.273, 0.093, 0.03, brass, half);
          break;
        case 'scope':
          for (let j = 0; j < 3; j++)
            bar(
              [0.364 * Math.sin((j * TAU) / 3), 0.024, 0.362 * Math.cos((j * TAU) / 3)],
              [0, 0.701, 0],
              0.055,
              pine,
            );
          orb(0, 0.713, 0, 0.176, brass);
          cyl(0, 0.807, 0, 0.168, 0.762, blue, 0, -1.105);
          for (const s of [-1, 1]) cyl(s * 0.306, 0.807 + s * 0.155, 0, 0.219, 0.09, brass, 0, -1.105);
          cyl(0.36, 0.989, 0, 0.156, 0.068, 0x283354, 0, -1.105);
          break;
        case 'piano':
          legs(0.373, 0.255, 0.424, bark);
          box(0, 0.634, -0.156, 0.861, 0.952, 0.318, bark);
          box(0, 1.119, -0.153, 0.926, 0.06, 0.393, pine);
          box(0, 0.506, 0.161, 0.885, 0.166, 0.323, 0x412735);
          for (let i = 0; i < 16; i++) {
            const x = (i - 7.5) * 0.05;
            box(x, 0.605, 0.176, 0.047, 0.048, 0.252, white);
            if (i % 7 !== 2 && i % 7 !== 6) box(x + 0.015, 0.641, 0.126, 0.023, 0.047, 0.123, ink);
          }
          box(0, 0.851, 0.017, 0.306, 0.26, 0.033, cream);
          for (let i = 0; i < 4; i++) box(0, 0.797 + 0.037 * i, 0.039, 0.241, 0.01, 0.012, ink);
          break;
        case 'aquarium':
          legs(0.337, 0.17, 0.238);
          box(0, 0.246, 0, 0.883, 0.14, 0.498, bark);
          box(0, 0.604, -0.155, 0.81, 0.64, 0.16, 0x1991aa);
          for (const y of [0.345, 0.93]) box(0, y, 0, 0.904, 0.082, 0.535, 0x25435f);
          for (const x of [-0.413, 0.413]) box(x, 0.64, 0.194, 0.037, 0.54, 0.074, 0x38c6c7);
          for (let i = 0; i < 10; i++)
            orb(i * 0.078 - 0.349, 0.413, 0.075, 0.108 + r() * 0.064, i % 3 ? leaf : coral);
          ball(0.124, 0.634, 0.11, 0.327, 0.166, 0.114, 0xff7b28);
          shape('cone', -0.055, 0.634, 0.114, 0.152, 0.15, 0.04, brass, 0, 0, -half);
          orb(0.207, 0.653, 0.173, 0.038, ink);
          break;
        case 'mill':
          box(0, 0.385, 0, 0.48, 0.732, 0.456, white);
          shape('cone', 0, 0.846, 0, 0.85, 0.366, 0.811, cherry);
          box(0, 0.197, 0.232, 0.138, 0.298, 0.035, bark);
          for (let i = 0; i < 4; i++) {
            const x = Math.sin(i * half + 0.69),
              y = Math.cos(i * half + 0.69);
            bar([0, 0.749, 0.276], [x * 0.486, 0.749 + y * 0.486, 0.276], 0.039, pine);
            bar([x * 0.196, 0.749 + y * 0.196, 0.277], [x * 0.476, 0.749 + y * 0.476, 0.277], 0.101, brass);
          }
          orb(0, 0.749, 0.361, 0.122, cherry);
          break;
        case 'bridge':
          cyl(0, 0.071, 0, 0.907, 0.13, leaf);
          cyl(0, 0.148, 0, 0.749, 0.039, 0x3dbce1);
          for (let k = -4; k <= 4; k++) {
            const y = 0.328 - k * k * 0.008;
            box(k * 0.101, y, -0.04, 0.095, 0.044, 0.315, pine);
            for (const z of [-0.19, 0.11]) {
              if (k % 2 === 0) box(k * 0.101, y + 0.07, z, 0.031, 0.145, 0.031, cherry);
              box(k * 0.101, y + 0.14, z, 0.103, 0.031, 0.031, cherry);
            }
          }
          for (const x of [-0.217, 0.23]) bloom(x, 0.17, 0.26, 0.68, cherry);
          break;
        case 'arch':
          box(0, 0.324, 0, 0.798, 0.228, 0.483, pine);
          for (const x of [-0.29, 0.29]) {
            ring(x, 0.154, 0.207, 0.292, ink);
            box(x, 0.653, 0, 0.038, 0.576, 0.044, pine);
          }
          for (let i = 0; i < 7; i++)
            box((i - 3) * 0.123, 0.951, 0, 0.127, 0.087, 0.573, i % 2 ? cherry : white);
          for (const x of [-0.25, 0, 0.25]) bloom(x, 0.515, 0.081, 0.92, x === 0 ? cherry : brass);
          break;
        case 'lantern':
          cyl(0, 0.115, 0, 0.507, 0.189, pine);
          ball(0, 0.62, 0, 0.548, 0.699, 0.545, 0xff8920);
          for (const y of [0.278, 0.962]) cyl(0, y, 0, 0.393, 0.095, brass);
          for (let i = 0; i < 10; i++)
            glow(
              0.258 * Math.sin((i * TAU) / 10),
              0.62,
              0.258 * Math.cos((i * TAU) / 10),
              0.021,
              0.411,
              0.021,
              0xffe589,
            );
          light(ox, 0.83, oz + 0.25, 0.991, 1.62);
          break;
        case 'festival':
          cyl(0, 0.173, 0, 0.683, 0.28, bark);
          cyl(0, 0.278, 0, 0.739, 0.126, brass);
          orb(0, 0.669, 0, 0.756, 0x5964d1);
          ring(0, 0.67, 0, 0.769, brass, 0.43);
          for (let i = 0; i < 13; i++) {
            const a = (TAU * i) / 13;
            glow(
              Math.sin(a) * 0.358,
              0.67 + Math.sin(a * 2) * 0.11,
              Math.cos(a) * 0.358,
              0.047,
              0.051,
              0.047,
              cream,
            );
          }
          break;
      }
    }
    for (const [id, index] of Object.entries(data.placed)) {
      field = id;
      ox = (index % 6) - 2.5;
      oz = (Math.floor(index / 6) - 1) * 1.065;
      model(id);
    }
    const geometries = {
      box: () => new T.BoxGeometry(),
      glow: () => new T.BoxGeometry(),
      ball: () => new T.SphereGeometry(0.5, 10, 7),
      cone: () => new T.ConeGeometry(0.5, 1, 10),
      cyl: () => new T.CylinderGeometry(0.5, 0.5, 1, 18),
      ring: () => new T.TorusGeometry(0.46, 0.047, 6, 20),
    };
    const lit = new T.MeshLambertMaterial({ flatShading: true });
    const unlit = new T.MeshBasicMaterial();
    const meshes = [];
    for (const [kind, entries] of batches) {
      const group = new T.InstancedMesh(geometries[kind](), kind === 'glow' ? unlit : lit, entries.length);
      group.userData.targets = entries.map((a) => a[2]);
      for (let i = 0; i < entries.length; i++) {
        group.setMatrixAt(i, entries[i][0]);
        group.setColorAt(i, new T.Color(entries[i][1]));
      }
      group.castShadow = kind !== 'glow';
      group.receiveShadow = true;
      group.computeBoundingSphere();
      scene.add(group);
      meshes.push(group);
    }
    scene.add(
      new T.HemisphereLight(
        dark ? 0xa3c0ff : late ? 0xffe3df : 0xfff9e8,
        dark ? 0x6a5e8d : 0xffc3a3,
        dark ? 1.1 : 1.81,
      ),
    );
    const fill = new T.DirectionalLight(dark ? 0xb3c9ff : 0xfff6e4, dark ? 0.62 : 1.34);
    fill.position.set(-3, 4, 4);
    scene.add(fill);
    const sun = new T.DirectionalLight(
      dark ? 0x8ecfff : late ? 0xffad65 : 0xffedc2,
      dark ? 1.5 : late ? 3.46 : 2.2,
    );
    sun.position.set(late ? 1.85 : 2.1, late ? 4.2 : 5.8, -5.5);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -4.65,
      right: 4.65,
      top: 4.25,
      bottom: -4.25,
      near: 0.1,
      far: 18,
    });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.00045;
    sun.shadow.normalBias = 0.007;
    scene.add(sun);
    return {
      scene,
      meshes,
      dispose() {
        for (const mesh of meshes) {
          mesh.geometry.dispose();
          mesh.dispose();
        }
        for (const mesh of overlays) {
          mesh.geometry.dispose();
          mesh.material.map.dispose();
          mesh.material.dispose();
        }
        lit.dispose();
        unlit.dispose();
        sun.shadow.dispose();
        scene.background.dispose();
        scene.clear();
      },
    };
  }

  const initialAngle = 20 * DEG;
  // An on-demand renderer, not a second game loop. A stationary camera uses no frames.
  window.BayRoom = class BayRoom {
    constructor(field, { data, source, action, award, lost }) {
      this.canvas = field;
      this.source = source;
      this.action = action;
      this.award = award;
      this.events = new AbortController();
      const listen = (type, fn) => field.addEventListener(type, fn, { signal: this.events.signal });
      const T = window.THREE;
      const weak = navigator.deviceMemory <= 1 || navigator.hardwareConcurrency <= 1;
      const gl =
        T &&
        !weak &&
        field.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
      this.flat = !gl;
      if (gl) {
        listen('webglcontextlost', (e) => {
          e.preventDefault();
          lost();
        });
        try {
          this.renderer = new T.WebGLRenderer({ canvas: field, context: gl, antialias: true });
          this.renderer.outputColorSpace = T.SRGBColorSpace;
          this.renderer.shadowMap.enabled = true;
          this.renderer.shadowMap.type = T.PCFSoftShadowMap;
          this.renderer.shadowMap.autoUpdate = false;
          this.camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
          this.ray = new T.Raycaster();
          this.model = build(T, data);
          this.renderer.shadowMap.needsUpdate = true;
        } catch (err) {
          this.destroy();
          throw err;
        }
      } else {
        this.ink = field.getContext('2d');
      }
      this.reset();
      this.resize = new ResizeObserver(() => this.schedule());
      this.resize.observe(field);
      listen('pointerdown', (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        field.focus({ preventScroll: true });
        field.setPointerCapture(e.pointerId);
        this.grab = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          yaw: this.yaw,
          pitch: this.pitch,
          moved: false,
        };
      });
      listen('pointermove', (e) => {
        const p = this.grab;
        if (!p || p.id !== e.pointerId) return;
        const dx = e.clientX - p.x,
          dy = e.clientY - p.y;
        if (!p.moved && Math.hypot(dx, dy) < 4) return;
        p.moved = true;
        this.turn(p.yaw - (dx * 3) / field.clientWidth, p.pitch + (dy * 1.7) / field.clientHeight);
      });
      listen('pointerup', (e) => {
        if (this.grab?.id === e.pointerId && !this.grab.moved) this.inspect(e.clientX, e.clientY);
        this.grab = null;
      });
      listen('lostpointercapture', () => {
        this.grab = null;
      });
      listen('keydown', (e) => {
        const change = {
          ArrowLeft: [-0.14, 0],
          ArrowRight: [0.14, 0],
          ArrowUp: [0, 0.11],
          ArrowDown: [0, -0.11],
        }[e.key];
        if (change) this.turn(this.yaw + change[0], this.pitch + change[1]);
        else if (e.key === '+' || e.key === '=') this.zoomBy(0.15);
        else if (e.key === '-') this.zoomBy(-0.15);
        else if (e.key === '0' || e.key === 'Home') this.reset();
        else return;
        e.preventDefault();
        e.stopPropagation();
      });
      this.render();
    }
    reset() {
      this.zoom = this.flat ? 1.15 : 1;
      this.yaw = initialAngle;
      this.pitch = 26 * DEG;
      this.schedule();
    }
    update(data) {
      if (this.model) {
        const next = build(window.THREE, data);
        this.model.dispose();
        this.model = next;
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.schedule();
    }
    turn(yaw, pitch) {
      this.yaw = clamp(yaw, -63 * DEG, 63 * DEG);
      this.pitch = clamp(pitch, 12 * DEG, 67 * DEG);
      if (Math.abs(this.yaw - initialAngle) >= 25 * DEG) this.award('room-3');
      this.schedule();
    }
    zoomBy(step) {
      this.zoom = clamp(this.zoom + step, 1, 2.35);
      this.schedule();
    }
    schedule() {
      if (this.pending || this.paused || this.events.signal.aborted) return;
      this.pending = requestAnimationFrame(() => {
        this.pending = null;
        this.render();
      });
    }
    render() {
      if (this.paused || this.events.signal.aborted) return;
      const { canvas, model, camera, renderer, zoom, yaw, pitch } = this;
      const res = Math.min(window.devicePixelRatio || 1, 1.8, 1380 / Math.max(1, canvas.clientWidth));
      const w = Math.round(canvas.clientWidth * res),
        h = Math.round(canvas.clientHeight * res);
      if (!w || !h) return;
      if (this.flat) {
        canvas.width = w;
        canvas.height = h;
        this.ink.imageSmoothingEnabled = false;
        const size = Math.max(w / this.source.width, h / this.source.height) * zoom;
        const px = clamp(0.5 + (yaw - initialAngle) * 0.65, 0, 1),
          py = clamp(0.5 + (pitch - 26 * DEG) * 0.87, 0, 1);
        this.crop = [(w - this.source.width * size) * px, (h - this.source.height * size) * py, size];
        this.ink.drawImage(
          this.source,
          this.crop[0],
          this.crop[1],
          this.source.width * size,
          this.source.height * size,
        );
        return;
      }
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
      const T = window.THREE;
      const c = Math.cos(pitch),
        s = Math.sin(pitch),
        sy = Math.sin(yaw),
        cy = Math.cos(yaw);
      const cameraDirection = new T.Vector3(sy * c, s, cy * c);
      const right = new T.Vector3(cy, 0, -sy),
        up = new T.Vector3(-s * sy, c, -s * cy);
      // Fit the open, stepped silhouette rather than an opaque bounding box.
      const bounds = new T.Box2();
      for (const side of [-1, 1])
        for (const [z, y] of [
          [-1.99, 2.93],
          [-1.99, -0.53],
          [2.26, 0.57],
          [2.26, -0.52],
          [-0.54, 1.33],
        ]) {
          const corner = new T.Vector3(side * 3.5, y, z);
          bounds.expandByPoint(new T.Vector2(right.dot(corner), up.dot(corner)));
        }
      const focus = up.multiplyScalar((bounds.max.y + bounds.min.y) / 2);
      camera.position.copy(cameraDirection).multiplyScalar(16).add(focus);
      camera.lookAt(focus);
      const halfHeight =
        (0.538 * Math.max(bounds.max.y - bounds.min.y, ((bounds.max.x - bounds.min.x) * h) / w)) / zoom;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.right = (halfHeight * w) / h;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      renderer.render(model.scene, camera);
    }
    inspect(x, y) {
      const r = this.canvas.getBoundingClientRect();
      const u = (x - r.left) / r.width,
        v = (y - r.top) / r.height;
      if (this.flat) {
        const px = (u * this.canvas.width - this.crop[0]) / this.crop[2],
          py = (v * this.canvas.height - this.crop[1]) / this.crop[2];
        if (py < 80 && px < 90) {
          this.award('room-3');
          this.action('fabric');
        } else if (py < 82) this.action('light');
        return;
      }
      this.ray.setFromCamera({ x: u * 2 - 1, y: 1 - v * 2 }, this.camera);
      const hit = this.ray.intersectObjects(this.model.meshes, false)[0];
      if (hit) {
        const id = hit.object.userData.targets[hit.instanceId];
        if (id) this.action(id);
      } else {
        const point = new window.THREE.Vector3();
        if (
          this.ray.ray.intersectPlane(
            new window.THREE.Plane(new window.THREE.Vector3(0, 0, 1), 1.7),
            point,
          ) &&
          Math.abs(point.x) < 1.21 &&
          point.y > 0.89 &&
          point.y < 2.68
        )
          this.action('light');
      }
    }
    pause(value) {
      this.paused = value;
      this.grab = null;
      if (value) {
        cancelAnimationFrame(this.pending);
        this.pending = null;
      } else this.schedule();
    }
    destroy() {
      this.pause(true);
      this.events.abort();
      this.resize?.disconnect();
      this.model?.dispose();
      this.renderer?.dispose();
      this.renderer?.forceContextLoss();
    }
  };
})();
