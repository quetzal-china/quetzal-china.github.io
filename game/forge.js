// A wind-up lighthouse for the island workshop. Independent of Moonwake Bay's town repairs.
(() => {
  'use strict';
  const PI = Math.PI,
    TAU = 2 * PI,
    DEG = PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  const module = 0.11;
  const gears = [
    { x: -2.31, n: 12, spokes: 5, color: 0xe57946, name: ['手摇轮', 'Crank'] },
    { x: -0.66, n: 18, spokes: 6, color: 0x26b3ac, name: ['传动轮', 'Idler'] },
    { x: 1.65, n: 24, spokes: 8, color: 0xffc34d, name: ['灯塔轮', 'Beacon'] },
  ];
  const gold = 0xffbd4f,
    gilt = 0xffdf80,
    copper = 0xb66a32,
    oak = 0x683931,
    ink = 0x122b40,
    teal = 0x096266,
    cream = 0xffedc4,
    white = 0xfff7e2,
    red = 0xe24536,
    mint = 0x7cf3db,
    blue = 0x2269a0;
  const color = (c) => '#' + c.toString(16).padStart(6, '0');

  // One common module and a 20° pressure angle. Tooth flanks follow the involute of each base circle.
  function outline(n) {
    const r = (module * n) / 2,
      root = r - module * 1.21,
      outer = r + module,
      phi = 20 * DEG,
      base = r * Math.cos(phi);
    const inv = (a) => Math.tan(a) - a;
    const half = (rho) => PI / (2 * n) - 0.007 + inv(phi) - inv(Math.acos(Math.min(1, base / rho)));
    const path = [];
    const point = (a, rho) => path.push([Math.cos(a) * rho, Math.sin(a) * rho]);
    for (let k = 0; k < n; k++) {
      const center = (k * TAU) / n,
        side = half(base);
      point(center - PI / n, root);
      point(center - side - 0.035, root);
      point(center - side, root + 0.018);
      for (let i = 0; i <= 5; i++) {
        const rho = base + ((outer - base) * i) / 5;
        point(center - half(rho), rho);
      }
      for (let i = 5; i >= 0; i--) {
        const rho = base + ((outer - base) * i) / 5;
        point(center + half(rho), rho);
      }
      point(center + side, root + 0.018);
      point(center + side + 0.035, root);
    }
    return path;
  }
  for (const gear of gears) {
    gear.r = (module * gear.n) / 2;
    gear.profile = outline(gear.n);
    gear.holes = Array.from({ length: gear.spokes }, (_, i) => {
      const a = (TAU * i) / gear.spokes,
        rad = gear.r * 0.59;
      return [rad * Math.cos(a), rad * Math.sin(a), gear.r * 0.184];
    });
  }
  const positions = (state, i) => {
    // Angles are driven from a single output shaft. The middle wheel starts half a tooth out of phase.
    const { x, n } = gears[i],
      gap = state.gap / 100;
    const installed = !!(state.mask & (1 << i));
    const a = ((state.angle * 24) / n) * (i === 1 ? -1 : 1) + (i === 1 ? PI / n : 0);
    const lift = state.lifts?.[i] ?? (installed ? 0 : 1);
    const y = 0.38 + lift * 0.72 + gap * (0.61 + 0.28 * i);
    return { x, y, a, cap: y + gap * 0.57 + lift * 0.1, installed };
  };
  function bench() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 384;
    const g = c.getContext('2d');
    const light = g.createRadialGradient(348, 148, 4, 360, 180, 455);
    light.addColorStop(0, '#3f8b8e');
    light.addColorStop(1, '#0d2136');
    g.fillStyle = light;
    g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 98; i++) {
      g.fillStyle = i % 4 ? '#c5f8ff0a' : '#c5f8ff1c';
      g.fillRect(0, i * 8, c.width, 1);
      g.fillRect(i * 8, 0, 1, c.height);
    }
    // Faint wheel plans, measurements, and workbench corners.
    for (const [x, y, n] of [
      [57, 40, 2],
      [714, 313, 1],
      [679, 270, 0],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(51, 51);
      g.lineWidth = 0.016;
      g.strokeStyle = '#94e3dd54';
      const gear = gears[n];
      g.beginPath();
      for (const [a, b] of gear.profile) g.lineTo(a, b);
      g.closePath();
      g.stroke();
      for (const r of [gear.r * 0.69, gear.r * 0.29, 0.11]) {
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.stroke();
      }
      g.strokeRect(-1.7, 0, 3.4, 0.003);
      g.strokeRect(0, -1.75, 0.003, 3.5);
      g.restore();
    }
    return c;
  }
  // WebGL path. Each moving layer has its own rigid transform, independent of the camera.
  function engine(surface) {
    const T = window.THREE;
    if (!T || navigator.deviceMemory <= 1 || navigator.hardwareConcurrency <= 1) return null;
    const gl = surface.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const renderer = new T.WebGLRenderer({ canvas: surface, context: gl, antialias: true });
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 46);
    const back = new T.CanvasTexture(bench());
    back.colorSpace = T.SRGBColorSpace;
    scene.background = back;
    const brass = new T.MeshPhongMaterial({ specular: 0xffdeb5, shininess: 28 });
    const plain = new T.MeshLambertMaterial({ flatShading: true });
    const shine = new T.MeshBasicMaterial();
    const primitives = {
      box: new T.BoxGeometry(),
      cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 32),
      sphere: new T.SphereGeometry(0.5, 16, 10),
      ring: new T.TorusGeometry(0.48, 0.021, 7, 48),
      cone: new T.ConeGeometry(0.5, 1, 16),
      stone: new T.DodecahedronGeometry(0.5),
    };
    const batches = [];
    // Group by shape/material and shaft; a dial can have a hundred ticks but only one draw call.
    function batch(parent, idx = -1) {
      const groups = new Map(),
        xform = new T.Object3D();
      function put(kind, x, y, z, w, h, d, c, ax = 0, ay = 0, az = 0, mat = plain) {
        const key = kind + mat.id;
        if (!groups.has(key)) groups.set(key, { kind, mat, list: [] });
        xform.position.set(x, y, z);
        xform.rotation.set(ax, ay, az);
        xform.scale.set(w, h, d);
        xform.updateMatrix();
        groups.get(key).list.push([xform.matrix.clone(), c]);
      }
      const box = (...a) => put('box', ...a);
      const disk = (x, y, z, d, h, c, mat = brass) => put('cylinder', x, y, z, d, h, d, c, 0, 0, 0, mat);
      const ring = (x, y, z, d, h, c) => put('ring', x, y, z, d, d, h, c, PI / 2, 0, 0, brass);
      const ball = (x, y, z, d, c, mat = brass) => put('sphere', x, y, z, d, d, d, c, 0, 0, 0, mat);
      const ticks = (x, y, z, r, n, major, c) => {
        for (let i = 0; i < n; i++) {
          const a = (TAU * i) / n;
          box(
            x + r * Math.sin(a),
            y,
            z + r * Math.cos(a),
            i % major ? 0.012 : 0.026,
            0.014,
            i % major ? 0.046 : 0.093,
            c,
            0,
            a,
            0,
            brass,
          );
        }
      };
      const finish = () => {
        for (const { kind, mat, list } of groups.values()) {
          const mesh = new T.InstancedMesh(primitives[kind], mat, list.length);
          mesh.userData.gear = idx;
          mesh.castShadow = mesh.receiveShadow = mat !== shine;
          list.forEach(([m, c], i) => {
            mesh.setMatrixAt(i, m);
            mesh.setColorAt(i, new T.Color(c));
          });
          mesh.computeBoundingSphere();
          parent.add(mesh);
          batches.push(mesh);
        }
      };
      return { put, box, disk, ring, ball, ticks, finish };
    }
    const base = batch(scene);
    // Rounded corners are real solids rather than a projected texture.
    const rounded = (y, w, h, d, c) => {
      const edge = 0.21;
      base.box(0, y, 0, w - edge * 2, h, d, c);
      for (const sign of [-1, 1]) {
        const x = sign * (w / 2 - edge * 0.5);
        base.box(x, y, 0, edge, h, d - edge * 2, c);
        for (const z of [-1, 1])
          base.disk(sign * (w / 2 - edge), y, z * (d / 2 - edge), edge * 2, h, c, plain);
      }
    };
    rounded(-0.49, 7.09, 0.24, 3.61, oak);
    rounded(-0.361, 7.173, 0.062, 3.693, copper);
    rounded(-0.234, 7.1, 0.218, 3.622, 0x194157);
    rounded(-0.118, 7.13, 0.064, 3.657, gold);
    rounded(-0.047, 7.03, 0.1, 3.57, 0x09555e);
    rounded(0.007, 6.866, 0.03, 3.41, ink);
    for (const sign of [-1, 1]) {
      for (const s of [-1, 1]) {
        const x = 3.273 * sign,
          z = 1.489 * s;
        base.disk(x, -0.625, z, 0.33, 0.184, oak);
        base.disk(x, -0.715, z, 0.326, 0.052, gold);
        base.disk(x, 0.046, z, 0.218, 0.063, copper);
        base.disk(x, 0.086, z, 0.175, 0.047, gilt);
        base.box(x, 0.111, z, 0.129, 0.01, 0.028, oak, 0, -0.66 * sign * s);
      }
      for (let k = 0; k < 29; k++) {
        const x = (k - 14) * 0.216;
        base.box(x, 0.028, 1.632 * sign, 0.023, 0.014, k % 4 ? 0.049 : 0.108, 0xbb925b);
        if (!(k % 3)) base.put('sphere', x, -0.246, 1.815 * sign, 0.067, 0.067, 0.048, gold, 0, 0, 0, brass);
      }
      // Edge trim and brass handles.
      base.box(3.562 * sign, -0.22, 0, 0.07, 0.14, 1.96, teal);
      base.box(3.756 * sign, -0.201, 0, 0.105, 0.11, 0.977, gold, 0, 0, 0, brass);
      for (const s of [-1, 1]) {
        base.box(3.621 * sign, -0.204, 0.444 * s, 0.26, 0.119, 0.118, gold, 0, 0, 0, brass);
        base.disk(3.731 * sign, -0.139, 0.445 * s, 0.068, 0.056, gilt);
      }
    }
    // A nameplate with a compass rose on the empty corner.
    base.disk(-2.426, 0.061, 1.182, 0.644, 0.07, copper);
    base.disk(-2.426, 0.1, 1.182, 0.552, 0.035, cream);
    base.ticks(-2.426, 0.128, 1.182, 0.205, 12, 3, oak);
    base.put('cone', -2.48, 0.15, 1.111, 0.102, 0.206, 0.089, red, -Math.PI * 0.5, 0.61);
    base.put('cone', -2.371, 0.15, 1.25, 0.105, 0.206, 0.087, blue, Math.PI * 0.5, 0.61);
    base.ball(-2.426, 0.169, 1.182, 0.066, gold);
    for (let k = 0; k < 3; k++) {
      const x = -1.63 + 0.373 * k;
      base.disk(x, 0.061, 1.332, 0.236, 0.078, gold);
      base.disk(x, 0.09, 1.332, 0.181, 0.062, 0x083443);
    }
    base.finish();
    const wheels = [],
      caps = [],
      indicators = [];
    for (let j = 0; j < 3; j++) {
      const { x, n, r, profile, holes, color, spokes } = gears[j];
      const fixed = batch(scene, j);
      fixed.disk(x, 0.049, 0, r * 1.97, 0.045, 0x183f52, plain);
      fixed.ring(x, 0.079, 0, r * 1.89, 0.55, 0x528b84);
      fixed.ticks(x, 0.079, 0, r * 0.801, n * 2, 4, cream);
      fixed.disk(x, 0.098, 0, 0.501, 0.13, copper);
      fixed.disk(x, 0.173, 0, 0.404, 0.049, gold);
      fixed.disk(x, 0.206, 0, 0.28, 0.064, teal);
      fixed.finish();
      const spindle = new T.Mesh(
        new T.CylinderGeometry(0.106, 0.106, 1, 20),
        new T.MeshPhongMaterial({ color: gilt, shininess: 55 }),
      );
      spindle.userData.gear = j;
      spindle.position.x = x;
      spindle.castShadow = true;
      scene.add(spindle);
      const wheel = new T.Group(),
        cap = new T.Group();
      wheel.position.x = cap.position.x = x;
      scene.add(wheel, cap);
      const shape = new T.Shape(profile.map(([px, py]) => new T.Vector2(px, py)));
      shape.closePath();
      for (const [a, b, radius] of [...holes, [0, 0, 0.12]]) {
        const hole = new T.Path();
        hole.absarc(a, b, radius, 0, TAU, true);
        shape.holes.push(hole);
      }
      const geometry = new T.ExtrudeGeometry(shape, {
        steps: 1,
        depth: 0.174,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.004,
        bevelSegments: 1,
        curveSegments: 11,
      });
      const metal = new T.MeshPhongMaterial({ color, shininess: 32, specular: 0xffd7b4 });
      const body = new T.Mesh(geometry, metal);
      body.rotation.x = -PI / 2;
      body.position.y = -0.087;
      body.castShadow = body.receiveShadow = true;
      body.userData.gear = j;
      wheel.add(body);
      const trim = batch(wheel, j);
      trim.ring(0, 0.099, 0, r * 1.62, 0.39, j === 1 ? mint : gilt);
      trim.ring(0, 0.101, 0, r * 0.735, 0.52, j === 2 ? copper : gilt);
      for (let k = 0; k < spokes; k++) {
        const a = (TAU * (k + 0.5)) / spokes;
        const px = Math.cos(a) * r * 0.61,
          pz = -Math.sin(a) * r * 0.61;
        trim.disk(px, 0.106, pz, 0.074, 0.025, j === 2 ? copper : gold);
        trim.box(px, 0.121, pz, 0.045, 0.006, 0.009, oak, 0, a);
      }
      trim.finish();
      const hub = batch(cap, j);
      hub.disk(0, 0.165, 0, r * 0.445 + 0.088, 0.131, copper);
      hub.disk(0, 0.245, 0, r * 0.406 + 0.074, 0.062, gilt);
      hub.disk(0, 0.286, 0, 0.211, 0.059, ink);
      if (j === 0) {
        hub.box(0.172, 0.352, 0, 0.51, 0.091, 0.128, gilt, 0, 0, 0, brass);
        hub.disk(0.383, 0.451, 0, 0.117, 0.224, copper);
        hub.disk(0.383, 0.622, 0, 0.171, 0.232, 0x8b2e28);
        hub.ball(0.383, 0.726, 0, 0.175, red);
        hub.disk(0, 0.423, 0, 0.149, 0.084, teal);
      }
      if (j === 1) {
        hub.disk(0, 0.318, 0, 0.238, 0.095, teal);
        hub.ring(0, 0.377, 0, 0.229, 0.85, gilt);
        hub.ball(0, 0.391, 0, 0.149, mint);
        for (let i = 0; i < 3; i++) {
          const a = (TAU * i) / 3;
          hub.box(0.148 * Math.sin(a), 0.289, 0.148 * Math.cos(a), 0.07, 0.024, 0.091, teal, 0, a);
        }
      }
      if (j === 2) {
        // The last wheel carries a red-roofed lighthouse and a tiny circling sailboat.
        hub.disk(0, 0.272, 0, 1.113, 0.094, teal);
        hub.disk(0, 0.321, 0, 1.026, 0.052, 0x62c4b6);
        hub.disk(0, 0.35, 0, 0.761, 0.058, cream);
        for (let i = 0; i < 10; i++) {
          const a = (TAU * i) / 10;
          hub.put(
            'stone',
            Math.sin(a) * 0.297,
            0.421,
            Math.cos(a) * 0.297,
            0.201,
            0.21,
            0.222,
            i % 3 ? 0x47996c : 0xaad854,
          );
        }
        for (let i = 0; i < 4; i++)
          hub.disk(0, 0.493 + i * 0.175, 0, 0.481 - i * 0.044, 0.177, i % 2 ? red : white, plain);
        hub.disk(0, 1.14, 0, 0.504, 0.051, ink);
        hub.disk(0, 1.18, 0, 0.441, 0.052, gilt);
        hub.disk(0, 1.315, 0, 0.316, 0.23, 0xffde67, shine);
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8;
          hub.box(Math.cos(a) * 0.157, 1.315, Math.sin(a) * 0.157, 0.021, 0.235, 0.022, ink);
        }
        hub.put('cone', 0, 1.518, 0, 0.52, 0.229, 0.52, red);
        hub.ball(0, 1.667, 0, 0.085, gilt);
        hub.box(0.41, 0.934, 0, 0.505, 0.076, 0.081, gold, 0, 0, 0, brass);
        hub.box(0.734, 0.618, 0, 0.059, 0.687, 0.059, copper);
        hub.put('sphere', 0.769, 0.338, 0, 0.288, 0.162, 0.547, 0xbe262c);
        hub.put('sphere', 0.769, 0.391, 0, 0.254, 0.116, 0.465, cream);
        hub.box(0.826, 0.613, 0, 0.026, 0.442, 0.026, oak);
        hub.put('cone', 0.842, 0.621, 0.081, 0.083, 0.341, 0.242, white);
        hub.put('cone', 0.842, 0.563, -0.102, 0.052, 0.227, 0.188, cream);
        hub.box(0.826, 0.814, -0.042, 0.023, 0.053, 0.107, red);
      }
      hub.finish();
      const marker = new T.Mesh(new T.SphereGeometry(0.076, 12, 8), new T.MeshBasicMaterial());
      marker.position.set(-1.63 + 0.373 * j, 0.134, 1.332);
      marker.userData.gear = j;
      scene.add(marker);
      indicators.push(marker);
      wheels.push({ wheel, cap, body, spindle });
      caps.push(cap);
    }
    scene.add(new T.HemisphereLight(0xfff7eb, 0xb3d9ee, 1.55));
    const key = new T.DirectionalLight(0xffdfaf, 2.1);
    key.position.set(-3, 7, 2);
    key.castShadow = true;
    key.shadow.mapSize.set(768, 768);
    Object.assign(key.shadow.camera, { left: -4.8, right: 4.8, top: 4.3, bottom: -4.3, near: 0.1, far: 18 });
    key.shadow.normalBias = 0.005;
    key.shadow.bias = -0.00052;
    scene.add(key);
    const rim = new T.DirectionalLight(0xbbeeff, 1.49);
    rim.position.set(2, 3, -5);
    scene.add(rim);
    const lamp = new T.PointLight(0xffc547, 1.62, 2.3, 1.6);
    lamp.position.set(1.65, 1.9, 0.12);
    scene.add(lamp);
    const ray = new T.Raycaster();
    return {
      render(state, w, h) {
        if (surface.width !== w || surface.height !== h) renderer.setSize(w, h, false);
        for (let i = 0; i < 3; i++) {
          const { wheel, cap, spindle } = wheels[i],
            p = positions(state, i);
          wheel.position.y = p.y;
          cap.position.y = p.cap;
          wheel.rotation.y = cap.rotation.y = p.a;
          spindle.position.y = p.cap * 0.5 + 0.136;
          spindle.scale.y = p.cap + 0.069;
          indicators[i].material.color.set(p.installed ? 0x87ffad : 0xd86e42);
        }
        lamp.position.y = caps[2].position.y + 1.395;
        const { yaw, pitch, scale } = state,
          c = Math.cos(pitch),
          s = Math.sin(pitch),
          sx = Math.sin(yaw),
          sz = Math.cos(yaw);
        const right = new T.Vector3(sz, 0, -sx),
          up = new T.Vector3(-s * sx, c, -s * sz);
        const bounds = new T.Box2();
        const point = (x, y, z) => {
          const p = new T.Vector3(x, y, z);
          bounds.expandByPoint(new T.Vector2(right.dot(p), up.dot(p)));
        };
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            point(3.59 * a, -0.736, 1.86 * b);
            point(3.59 * a, 0.07, 1.86 * b);
            point(3.83 * a, -0.25, 0.53 * b);
          }
        gears.forEach(({ x, r }, i) => {
          const pos = positions(state, i);
          for (let j = 0; j < 12; j++) {
            const a = (TAU * j) / 12;
            point(x + (r + 0.115) * Math.cos(a), pos.y + 0.11, (r + 0.115) * Math.sin(a));
          }
          point(x, pos.cap + [0.864, 0.521, 1.75][i], 0);
          if (i !== 1) point(x, pos.cap + 1, 0.57);
        });
        const focus = up.multiplyScalar((bounds.max.y + bounds.min.y) / 2);
        const size =
          (0.557 * Math.max(bounds.max.y - bounds.min.y, ((bounds.max.x - bounds.min.x) * h) / w)) / scale;
        camera.position
          .set(c * sx, s, c * sz)
          .multiplyScalar(16)
          .add(focus);
        camera.lookAt(focus);
        camera.left = (-size * w) / h;
        camera.right = -camera.left;
        camera.bottom = -size;
        camera.top = size;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      },
      hit(u, v) {
        ray.setFromCamera({ x: u * 2 - 1, y: 1 - v * 2 }, camera);
        const hit = ray.intersectObjects(scene.children, true)[0];
        return hit?.object.userData.gear ?? -1;
      },
      dispose() {
        for (const mesh of batches) mesh.dispose();
        for (const geo of Object.values(primitives)) geo.dispose();
        for (const m of [plain, shine, brass]) m.dispose();
        for (const { body, spindle } of wheels)
          for (const m of [body, spindle]) {
            m.geometry.dispose();
            m.material.dispose();
          }
        for (const m of indicators) {
          m.geometry.dispose();
          m.material.dispose();
        }
        key.shadow.dispose();
        back.dispose();
        scene.clear();
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }

  // The same pitch geometry and axial offsets, projected onto a 2D drafting table.
  function blueprint(surface) {
    const g = surface.getContext('2d'),
      paper = bench(),
      centers = [];
    const contours = gears.map(({ profile, holes }) => {
      const path = new Path2D();
      for (const [x, y] of profile) path.lineTo(x, y);
      path.closePath();
      for (const [x, y, r] of holes) {
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, TAU);
      }
      return path;
    });
    const disc = (x, y, r, c, border) => {
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fillStyle = color(c);
      g.fill();
      if (border) {
        g.strokeStyle = color(border);
        g.lineWidth = 0.021;
        g.stroke();
      }
    };
    return {
      render(state, w, h) {
        if (surface.width !== w || surface.height !== h) {
          surface.width = w;
          surface.height = h;
        }
        g.drawImage(paper, 0, 0, w, h);
        const c = Math.cos(state.pitch),
          s = Math.sin(state.pitch),
          a = Math.cos(state.yaw),
          b = Math.sin(state.yaw);
        const depth = (state.gap / 100) * 1.8 + (state.mask === 7 ? 0 : 0.72);
        const dx = 7.33 * Math.abs(a) + 3.75 * Math.abs(b);
        const dy = (7.33 * Math.abs(b) + 3.75 * Math.abs(a)) * s + (2.25 + depth) * c;
        const scale = 0.874 * Math.min(w / dx, h / dy) * state.scale;
        const mx = w / 2,
          my = h / 2 + (0.46 + depth * 0.45) * c * scale;
        const p = (x, y, z = 0) => [mx + scale * (a * x - b * z), my + scale * (s * (b * x + a * z) - c * y)];
        const floor = (x, y, z, angle = 0) => {
          g.save();
          g.translate(...p(x, y, z));
          g.scale(scale, scale * s);
          g.rotate(state.yaw - angle);
        };
        for (const [y, shade] of [
          [-0.59, oak],
          [-0.456, copper],
          [-0.37, teal],
          [-0.113, gold],
          [0, ink],
        ]) {
          floor(0, y, 0);
          g.fillStyle = color(shade);
          g.beginPath();
          g.roundRect(-3.55, -1.8, 7.1, 3.6, 0.21);
          g.fill();
          g.strokeStyle = color(gilt);
          g.lineWidth = 0.031;
          g.stroke();
          g.restore();
        }
        floor(0, 0.015, 0);
        for (const side of [-1, 1])
          for (const z of [-1, 1]) {
            disc(3.26 * side, 1.48 * z, 0.119, gold, copper);
            g.fillStyle = color(ink);
            g.fillRect(3.2 * side - 0.064, 1.48 * z - 0.018, 0.128, 0.036);
          }
        for (let i = 0; i < 3; i++) {
          const gear = gears[i];
          disc(gear.x, 0, gear.r * 0.85, teal, blue);
          disc(-1.66 + i * 0.379, 1.381, 0.082, state.mask & (1 << i) ? mint : red, gold);
        }
        g.restore();
        for (const i of b < 0 ? [2, 1, 0] : [0, 1, 2]) {
          const { x, y, a: angle, cap } = positions(state, i);
          const tooth = gears[i];
          const line = (start, end, width, c) => {
            g.beginPath();
            g.moveTo(...start);
            g.lineTo(...end);
            g.lineWidth = width * scale;
            g.strokeStyle = color(c);
            g.stroke();
          };
          line(p(x, 0), p(x, cap + 0.15), 0.195, copper);
          line(p(x - 0.032, 0), p(x - 0.032, cap + 0.15), 0.066, gilt);
          for (const layer of [-0.1, 0, 0.1]) {
            floor(x, y + layer, 0, angle);
            g.fillStyle = color(layer === 0.1 ? tooth.color : oak);
            g.strokeStyle = color(layer === 0.1 ? gilt : ink);
            g.lineWidth = 0.013;
            g.fill(contours[i], 'evenodd');
            g.stroke(contours[i]);
            if (layer === 0.1) {
              g.beginPath();
              g.arc(0, 0, tooth.r * 0.792, 0, TAU);
              g.stroke();
              for (let k = 0; k < tooth.spokes; k++) {
                const an = (TAU * (k + 0.5)) / tooth.spokes;
                disc(tooth.r * 0.615 * Math.cos(an), tooth.r * 0.615 * Math.sin(an), 0.044, cream, oak);
              }
            }
            g.restore();
          }
          floor(x, cap + 0.21, 0, angle);
          disc(0, 0, tooth.r * 0.27 + 0.069, gilt, copper);
          disc(0, 0, 0.091, teal, ink);
          if (i === 0) {
            g.fillStyle = color(gold);
            g.fillRect(-0.05, -0.083, 0.452, 0.166);
            disc(0.35, 0, 0.138, red, gilt);
          }
          if (i === 2) {
            disc(0, 0, 0.578, teal, gilt);
            disc(0, 0, 0.434, mint, teal);
            disc(0.713, 0, 0.087, white, red);
          }
          g.restore();
          centers[i] = [...p(x, y), scale * (tooth.r + 0.09), s];
          if (i === 2) {
            const [left, top] = p(x, cap + 0.27);
            g.save();
            g.translate(left, top);
            g.scale(scale, scale);
            const h = Math.max(0.53, c * 1.14);
            for (let k = 0; k < 4; k++) {
              g.fillStyle = color(k % 2 ? red : white);
              g.fillRect(-0.211 + k * 0.018, (-h * (k + 1)) / 4, 0.422 - k * 0.036, h / 4 + 0.01);
            }
            g.fillStyle = color(ink);
            g.fillRect(-0.222, -h - 0.211, 0.444, 0.255);
            g.fillStyle = color(gilt);
            g.fillRect(-0.134, -h - 0.167, 0.267, 0.136);
            g.fillStyle = color(red);
            g.beginPath();
            g.moveTo(-0.29, -h - 0.208);
            g.lineTo(0, -h - 0.434);
            g.lineTo(0.29, -h - 0.208);
            g.fill();
            g.restore();
          }
        }
      },
      hit(u, v) {
        return centers.findIndex(
          ([x, y, r, s]) => Math.hypot(x - u * surface.width, (y - v * surface.height) / s) < r,
        );
      },
      dispose() {},
    };
  }

  window.IslandTrips.register('forge', ({ d, t, motion, award, has, read, write }) => {
    const initial = read({}) || {};
    const speeds = [0.5, 1, 2, 4];
    const state = {
      mask: Number.isInteger(initial.mask) ? initial.mask & 7 : 0,
      angle: Number.isFinite(initial.angle) ? initial.angle % (TAU * 3) : 0,
      gap: Number.isFinite(initial.gap) ? clamp(initial.gap, 0, 100) : 0,
      speed: speeds.includes(initial.speed) ? initial.speed : 1,
      direction: initial.direction === -1 ? -1 : 1,
      turns: Number.isFinite(initial.turns) ? clamp(initial.turns, 0, TAU) : 0,
      yaw: 0.196,
      pitch: 0.926,
      scale: 1,
    };
    const stash = () => {
      const { mask, angle, gap, speed, direction, turns } = state;
      write({ mask, angle, gap, speed, direction, turns });
    };
    let running = false,
      paused = false,
      disposed = false,
      moving = false,
      frame = 0,
      last = 0,
      drag = null;
    const events = new AbortController();
    const node = (kind, cls, label = '') => {
      const element = document.createElement(kind);
      element.className = cls;
      if (label) element.textContent = label;
      return element;
    };
    const on = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal });
    const root = node('section', 'forge-clock');
    const screen = node('div', 'fc-stage');
    const hint = node('div', 'fc-hint');
    const caption = node('div', 'fc-corner');
    const meter = node('span', 'fc-timing');
    const controls = node('div', 'fc-control');
    const tools = node('div', 'fc-parts');
    const info = node('p', 'fc-info');
    info.setAttribute('role', 'status');
    const knobs = node('div', 'fc-knobs');
    const view = node('div', 'fc-camera');
    root.lang = t('zh-CN', 'en');
    d.body.replaceChildren(root);
    root.append(screen, tools, controls, info);
    const selectNext = () => gears.findIndex((_, i) => !(state.mask & (1 << i)));
    const name = (i) => t(...gears[i].name);
    const installed = (i) => Boolean(state.mask & (1 << i));
    const action = (id, label, fn, aria = label) => {
      const b = node('button', 'fc-' + id, label);
      b.type = 'button';
      b.dataset.forge = id;
      b.title = aria;
      b.setAttribute('aria-label', aria);
      b.addEventListener('click', fn);
      return b;
    };
    const collect = (id) => {
      if (!has(id)) award(id);
    };
    const maskCount = () => gears.filter((_, i) => installed(i)).length;
    // Keep motion transient. Save only the target assembly, never in-between steps.
    const pose = { ...state, lifts: gears.map((_, i) => (installed(i) ? 0 : 1)) };
    let transition = null;
    function ease() {
      transition = motion() ? { gap: pose.gap, lifts: [...pose.lifts], since: performance.now() } : null;
    }
    function present(now) {
      const progress = transition && motion() ? clamp((now - transition.since) / 255, 0, 1) : 1;
      const remainder = (1 - progress) ** 3;
      Object.assign(pose, state);
      if (transition) pose.gap += (transition.gap - state.gap) * remainder;
      for (let i = 0; i < 3; i++) {
        const target = installed(i) ? 0 : 1;
        pose.lifts[i] = target + ((transition?.lifts[i] ?? target) - target) * remainder;
      }
      if (progress === 1) transition = null;
      return pose;
    }
    const stamp = (i, el) => {
      const art = node('canvas', 'fc-badge');
      art.width = art.height = 64;
      const g = art.getContext('2d'),
        gear = gears[i];
      g.translate(32, 32);
      g.scale(30 / (gear.r + module), 30 / (gear.r + module));
      g.beginPath();
      for (const [x, y] of gear.profile) g.lineTo(x, y);
      g.closePath();
      for (const [x, y, r] of gear.holes) {
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
      g.fillStyle = color(gear.color);
      g.fill('evenodd');
      g.strokeStyle = color(ink);
      g.lineWidth = gear.r * 0.064;
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 0.166, 0, TAU);
      g.fillStyle = color(gilt);
      g.fill();
      g.stroke();
      el.prepend(art);
    };
    const tabs = gears.map(({ n }, i) => {
      const b = action('gear-' + (i + 1), '', () => mount(i), name(i));
      stamp(i, b);
      b.append(node('span', '', name(i)), node('b', '', n + 'T'));
      tools.append(b);
      return b;
    });
    const direction = action('direction', '', () => {
      state.direction *= -1;
      refresh();
    });
    const play = action('play', '', () => {
      if (state.mask !== 7) return;
      if (!motion()) {
        step();
        return;
      }
      if (state.gap) ease();
      state.gap = 0;
      running = !running;
      last = 0;
      refresh();
    });
    const crank = action('step', t('手摇', 'Crank'), step);
    const slider = node('input', 'fc-gap');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '1';
    slider.setAttribute('aria-label', t('分层拆解', 'Exploded view'));
    const split = action('split', '', () => setGap(state.gap === 0 ? 100 : 0));
    const percent = node('output', 'fc-percent');
    const levels = node('select', 'fc-speed');
    levels.setAttribute('aria-label', t('转速', 'Speed'));
    for (const v of speeds) {
      const option = node('option', '', v + '×');
      option.value = v;
      option.selected = state.speed === v;
      levels.append(option);
    }
    levels.onchange = () => {
      state.speed = Number(levels.value);
      refresh();
    };
    slider.oninput = () => setGap(+slider.value, false);
    slider.onchange = stash;
    const reset = action(
      'reset',
      t('重装', 'Rebuild'),
      () => {
        ease();
        state.mask = 0;
        state.gap = 0;
        running = false;
        resetView();
        refresh();
      },
      t('重新装配，保留已获得的纪念卡', 'Rebuild. Keep your collected cards.'),
    );
    const slidable = node('div', 'fc-slide');
    slidable.append(split, slider, percent);
    knobs.append(play, crank, direction, levels, reset);
    controls.append(slidable, knobs);
    view.append(
      action('minus', '−', () => zoom(-0.12), t('缩小', 'Zoom out')),
      action('plus', '+', () => zoom(0.12), t('放大', 'Zoom in')),
      action('center', t('复位', 'Center'), resetView, t('镜头复位', 'Center camera')),
    );
    screen.append(caption, meter, hint, view);
    function zoom(step) {
      state.scale = clamp(state.scale + step, 0.75, 1.86);
      requestDraw();
    }
    function turn(dx, dy) {
      state.yaw += dx;
      state.pitch = clamp(state.pitch + dy, 0.24, 1.531);
      requestDraw();
    }
    function resetView() {
      state.yaw = 0.196;
      state.pitch = 0.926;
      state.scale = 1;
      requestDraw();
    }
    function mount(i) {
      if (i < 0 || i >= gears.length) return;
      running = false;
      ease();
      state.mask ^= 1 << i;
      if (state.mask === 7) {
        collect('forge-1');
        if (state.gap >= 90) collect('forge-2');
        window.site?.chime?.('win');
      }
      refresh();
    }
    function setGap(gap, save = true) {
      if (save) ease();
      else transition = null;
      state.gap = gap;
      running = false;
      if (state.mask === 7 && gap >= 90) collect('forge-2');
      refresh(save);
    }
    function step() {
      if (state.mask !== 7) return;
      if (state.gap) ease();
      running = false;
      state.gap = 0;
      advance(PI / 4);
      refresh();
    }
    function advance(delta) {
      state.angle = (state.angle + delta * state.direction) % (TAU * 3);
      if (state.turns < TAU) {
        state.turns = Math.min(TAU, state.turns + delta);
        if (state.turns >= TAU - 1e-6) {
          state.turns = TAU;
          collect('forge-3');
          refresh();
        }
      }
    }
    function describe(b, caption, tooltip = caption) {
      b.textContent = caption;
      b.title = tooltip;
      b.setAttribute('aria-label', tooltip);
    }
    function refresh(save = true) {
      if (disposed) return;
      for (let i = 0; i < 3; i++) {
        const b = tabs[i],
          seated = installed(i);
        b.setAttribute('aria-pressed', String(seated));
        b.classList.toggle('fc-next', i === selectNext());
        b.title = (seated ? t('取下', 'Remove ') : t('装入', 'Fit ')) + name(i);
        b.setAttribute('aria-label', b.title + ' · ' + gears[i].n + t(' 齿', ' teeth'));
      }
      const ready = state.mask === 7;
      play.disabled = crank.disabled = !ready;
      const playing = motion() && running;
      describe(play, playing ? t('暂停', 'Pause') : motion() ? t('启动', 'Start') : t('转一格', 'Step'));
      describe(
        direction,
        state.direction === 1 ? t('正转', 'Forward') : t('反转', 'Reverse'),
        t('切换旋转方向', 'Change direction'),
      );
      describe(split, state.gap ? t('合拢', 'Join') : t('拆解', 'Explode'));
      slider.value = state.gap;
      percent.textContent = state.gap + '%';
      caption.textContent = t('装配 ', 'Fitted ') + maskCount() + ' / 3';
      const next = selectNext();
      info.textContent = !ready
        ? t('点选齿轮，把它装上铜轴。下一只试试', 'Fit each wheel onto its shaft. Try ') +
          name(next) +
          t('。', ' next.')
        : !has('forge-2')
          ? t(
              '三轮合拍！拉开分层滑杆，看看每一枚垫圈。',
              'All meshed! Pull the slider apart to see the washers.',
            )
          : !has('forge-3')
            ? t(
                '启动或手摇八次，让一叶小舟绕灯塔一圈。',
                'Start the clock or crank eight times to send the boat around the lighthouse.',
              )
            : t(
                '小船靠岸了。手摇轮转两圈，灯塔轮正好转一圈。',
                'Home again. Two turns of the crank for every lap of the boat.',
              );
      hint.textContent = t('拖动旋转 · 点齿轮装卸', 'Drag to orbit · Tap wheels to fit');
      if (save) stash();
      requestDraw();
    }
    let surface, backend;
    function init(forceFlat = false) {
      surface = node('canvas', 'fc-model');
      surface.tabIndex = 0;
      surface.dataset.cursor = 'push';
      surface.setAttribute(
        'aria-label',
        t(
          '潮汐钟。方向键旋转，数字键 1 至 3 装卸。',
          'Tide clock. Arrows orbit. Keys 1 to 3 fit or remove gears.',
        ),
      );
      screen.prepend(surface);
      if (!forceFlat) {
        try {
          backend = engine(surface);
        } catch {
          surface.remove();
          init(true);
          return;
        }
      }
      if (!backend) backend = blueprint(surface);
      on(surface, 'webglcontextlost', (e) => {
        e.preventDefault();
        if (disposed) return;
        backend.dispose();
        backend = null;
        surface.remove();
        init(true);
        requestDraw();
      });
      on(surface, 'pointerdown', (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        surface.setPointerCapture(e.pointerId);
        surface.focus({ preventScroll: true });
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
        moving = false;
      });
      on(surface, 'pointermove', (e) => {
        if (e.pointerId !== drag?.id) return;
        moving ||= Math.hypot(drag.sx - e.clientX, drag.sy - e.clientY) > 4;
        if (!moving) return;
        turn(
          ((drag.x - e.clientX) * 4) / surface.clientWidth,
          ((e.clientY - drag.y) * 2) / surface.clientHeight,
        );
        drag.x = e.clientX;
        drag.y = e.clientY;
      });
      on(surface, 'pointerup', (e) => {
        if (e.pointerId !== drag?.id) return;
        if (!moving) {
          const r = surface.getBoundingClientRect();
          mount(backend.hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
        }
        drag = null;
      });
      on(surface, 'lostpointercapture', () => {
        drag = null;
      });
      on(surface, 'keydown', (e) => {
        if (paused || e.altKey || e.ctrlKey || e.metaKey) return;
        const n = Number(e.key);
        const delta = {
          ArrowLeft: [-0.15, 0],
          ArrowRight: [0.15, 0],
          ArrowUp: [0, 0.12],
          ArrowDown: [0, -0.12],
        }[e.key];
        if (delta) turn(...delta);
        else if (e.key === 'Home' || e.key === '0') resetView();
        else if (e.key === '+' || e.key === '=') zoom(0.11);
        else if (e.key === '-') zoom(-0.11);
        else if (n > 0 && n <= 3) {
          if (!e.repeat) mount(n - 1);
        } else if (e.key === ' ') {
          if (!e.repeat) play.click();
        } else if (e.key === 'Enter') {
          if (!e.repeat) crank.click();
        } else return;
        e.preventDefault();
        e.stopPropagation();
      });
    }
    function draw(now) {
      frame = 0;
      if (paused || disposed || document.hidden) return;
      const continuous = motion() && running && state.mask === 7 && state.gap === 0;
      if (continuous && last) advance(((Math.min((now - last) / 1000, 0.1) * TAU) / 4) * state.speed);
      last = now;
      const ratio = Math.min(1.75, devicePixelRatio || 1, 1450 / Math.max(1, screen.clientWidth));
      const w = Math.round(screen.clientWidth * ratio),
        h = Math.round(screen.clientHeight * ratio);
      if (w && h) backend.render(present(now), w, h);
      const caption =
        (continuous ? (15 * state.speed).toFixed(state.speed === 0.5 ? 1 : 0) : '0') +
        ' RPM · ' +
        Math.floor((state.turns / TAU) * 100) +
        '%';
      if (meter.textContent !== caption) meter.textContent = caption;
      if (continuous || transition) requestDraw();
    }
    function requestDraw() {
      if (!frame && !paused && !disposed && !document.hidden) frame = requestAnimationFrame(draw);
    }
    init();
    const size = new ResizeObserver(requestDraw);
    size.observe(screen);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    on(media, 'change', () => {
      running = false;
      refresh(false);
    });
    on(document, 'visibilitychange', () => {
      last = 0;
      requestDraw();
    });
    d.pause = (value) => {
      paused = value;
      drag = null;
      last = 0;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
        transition = null;
        stash();
      } else requestDraw();
    };
    d.resume = () => d.pause(false);
    d.destroy = () => {
      disposed = true;
      events.abort();
      cancelAnimationFrame(frame);
      size.disconnect();
      backend.dispose();
      stash();
    };
    refresh(false);
  });
})();
