// Starfall Peak · Deep space receiver. Three fictional signals from the story islands.
(() => {
  'use strict';

  const stations = [
    {
      title: ['归航信标', 'Homing Beacon'],
      position: [0.65, 0.44],
      target: [32],
      tint: '#ffcc73',
      received: [
        '「风铃港，听得见吗？第十三艘船也进港啦！」',
        '“Bellport, do you copy? The thirteenth boat is home!”',
      ],
    },
    {
      title: ['脉冲回声', 'Pulsar Echo'],
      position: [0.44, 0.51],
      target: [73, 36],
      tint: '#64e7ff',
      received: [
        '滴，滴，滴。星光的节拍，恰好合上了灯塔的钟声。',
        'Three pulses of starlight, keeping time with the lighthouse bell.',
      ],
    },
    {
      title: ['星海和弦', 'Cosmic Chord'],
      position: [0.59, 0.47],
      target: [18, 82],
      tint: '#f5a1ff',
      received: [
        '三道星光合成一句晚安。信使把它录进了窗边的唱片。',
        'Three stars hum a lullaby. Quetzal saves it for the gramophone by the window.',
      ],
    },
  ];

  function models(stage, kit) {
    const { T } = stage;
    const { TAU, globe, rings, halo } = kit;
    const scene = (stage.scene = new T.Scene());
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
    camera.position.z = 40;
    scene.add(new T.HemisphereLight(0xccefff, 0x8f5181, 1.2));
    const sun = new T.DirectionalLight(0xffeabc, 3.35);
    sun.position.set(4, 3, 1);
    scene.add(sun);
    const side = new T.DirectionalLight(0x75c8ff, 1.1);
    side.position.set(-4, -2, -2);
    scene.add(side);
    function make(parent, geometry, color, x = 0, y = 0, z = 0, emit = false) {
      const material = emit
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshPhongMaterial({ color, shininess: 48, flatShading: true, specular: 0x414861 });
      const obj = new T.Mesh(geometry, material);
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }
    function plate(parent, x, y, z, w, h, depth, color, lit = false) {
      return make(parent, new T.BoxGeometry(w, h, depth), color, x, y, z, lit);
    }
    function circle(parent, r, color, tube = 0.016) {
      return make(parent, new T.TorusGeometry(r, tube, 6, 84), color, 0, 0, 0, true);
    }
    const giant = new T.Group(),
      surface = globe(T, 6);
    giant.add(surface);
    rings(T, giant);
    scene.add(giant);
    giant.rotation.set(0.33, -0.12, 0.32);
    const distant = globe(T, 1);
    scene.add(distant);
    const targets = stations.map((s) => {
      const group = new T.Group();
      group.add(halo(T, s.tint, 3.3));
      scene.add(group);
      return group;
    });
    // An articulated pair of solar wings and a hollow parabolic receiver.
    const [craft, pulsar, chord] = targets;
    const wings = [];
    plate(craft, 0, 0, 0, 0.7, 0.73, 0.72, 0xe89728);
    for (let i = 0; i < 5; i++) plate(craft, 0, -0.27 + i * 0.13, 0, 0.735, 0.036, 0.74, 0xffce57);
    for (const dir of [-1, 1]) {
      plate(craft, dir * 0.44, 0, 0, 0.24, 0.1, 0.12, 0x7e94bb);
      const wing = new T.Group();
      wing.position.x = dir * 0.54;
      craft.add(wing);
      wings.push(wing);
      plate(wing, dir * 0.58, 0, 0, 1.16, 0.68, 0.052, 0xcedfed);
      plate(wing, dir * 0.58, 0, 0.04, 1.11, 0.62, 0.038, 0x172858);
      // A single pixel texture on each panel keeps the grid crisp without 48 separate cells.
      const panel = kit.canvas(96, 48),
        g = panel.getContext('2d');
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 3; j++) {
          g.fillStyle = i % 3 === j ? '#416edc' : '#2448ae';
          g.fillRect(1 + i * 16, j * 16 + 1, 14, 14);
          g.fillStyle = '#789efe';
          g.fillRect(1 + i * 16, j * 16 + 1, 14, 1);
        }
      const tex = new T.CanvasTexture(panel);
      tex.colorSpace = T.SRGBColorSpace;
      tex.magFilter = T.NearestFilter;
      const grid = make(wing, new T.PlaneGeometry(1.08, 0.6), 0xffffff, dir * 0.58, 0, 0.065);
      grid.material.map = tex;
      const nav = make(wing, new T.SphereGeometry(0.044, 9, 7), 0x69ffed, dir * 1.15, 0.32, 0, true);
      nav.add(halo(T, '#78fff7', 0.34));
    }
    const lens = make(craft, new T.CylinderGeometry(0.22, 0.23, 0.21, 14), 0x243c61, 0, 0, 0.43);
    lens.rotation.x = Math.PI / 2;
    make(craft, new T.SphereGeometry(0.145, 16, 10), 0x8deefa, 0, 0, 0.5, true);
    const dish = new T.Group();
    dish.position.y = 0.37;
    dish.rotation.z = -0.42;
    craft.add(dish);
    make(dish, new T.CylinderGeometry(0.042, 0.048, 0.4, 10), 0xbacade, 0, 0.14, 0);
    const arc = Array.from({ length: 10 }, (_, i) => new T.Vector2(i * 0.054, 0.25 + i * i * 0.0022));
    const bowl = make(dish, new T.LatheGeometry(arc, 30), 0xfff3cf);
    bowl.material.side = T.DoubleSide;
    make(dish, new T.CylinderGeometry(0.018, 0.018, 0.32, 6), 0x383d5b, 0, 0.41, 0);
    make(dish, new T.SphereGeometry(0.055, 9, 7), 0xff8236, 0, 0.58, 0, true);
    for (const dir of [-1, 1]) {
      const engine = make(
        craft,
        new T.CylinderGeometry(0.115, 0.19, 0.18, 10),
        0x485483,
        dir * 0.2,
        -0.43,
        0,
      );
      engine.add(halo(T, '#7ddaff', 0.66));
    }
    // A luminous spinning core with two magnetic jets and angled field lines.
    make(pulsar, new T.IcosahedronGeometry(0.52, 2), 0xdefeff, 0, 0, 0, true);
    pulsar.add(halo(T, '#86ffff', 4.1));
    for (const dir of [-1, 1]) {
      for (const scale of [0.052, 0.19, 0.32]) {
        const beam = make(
          pulsar,
          new T.CylinderGeometry(dir > 0 ? scale : 0.046, dir > 0 ? 0.046 : scale, 2.6, 16),
          0x56eaff,
          0,
          dir * 1.35,
          0,
          true,
        );
        Object.assign(beam.material, {
          transparent: true,
          opacity: scale < 0.1 ? 0.97 : 0.22,
          depthWrite: false,
          blending: T.AdditiveBlending,
        });
      }
    }
    const loops = [];
    for (let j = 0; j < 7; j++) {
      const orbit = circle(pulsar, 0.78 + j * 0.14, j % 2 ? 0x2085d5 : 0x7df9fb, 0.012 + j * 0.001);
      orbit.rotation.x = 1.05 + j * 0.112;
      orbit.rotation.z = 0.23 * j;
      loops.push(orbit);
    }
    for (let i = 0; i < 4; i++) {
      const lines = circle(pulsar, 0.49, 0x75bafc, 0.014);
      lines.rotation.y = (i * TAU) / 8;
      lines.scale.set(0.85, 2.1, 1);
    }
    // Counter-rotating crystal fragments surround the last signal.
    const fragments = [];
    for (let j = 0; j < 9; j++) {
      const gem = make(chord, new T.OctahedronGeometry(1), [0x9e63ec, 0xff89c5, 0x6eeaff][j % 3]);
      gem.material.emissive.setHex([0x3a1262, 0x5c0b52, 0x095570][j % 3]);
      gem.add(halo(T, ['#ca73ff', '#f668cb', '#70e8ff'][j % 3], 3));
      fragments.push(gem);
    }
    const bands = [];
    for (let i = 0; i < 3; i++) {
      const orb = circle(chord, 1.25 + i * 0.24, [0xbd82e4, 0xe494d5, 0x7cdaf3][i], 0.011);
      bands.push(orb);
    }
    const nucleus = make(chord, new T.IcosahedronGeometry(0.175, 1), 0xffefca, 0, 0, 0, true);
    nucleus.add(halo(T, '#ffb6ed', 1.78));

    return (id, clock, px, py) => {
      const aspect = stage.width / stage.height;
      const scale = Math.min(1, aspect * 0.78);
      camera.left = -aspect * 5;
      camera.right = aspect * 5;
      camera.top = 5;
      camera.bottom = -5;
      camera.updateProjectionMatrix();
      giant.position.set(-aspect * 4.62, -5.92, -14);
      giant.scale.setScalar(3.18 * scale);
      surface.rotation.y = clock * 0.025;
      distant.position.set(aspect * 4.12, 2.04, -11);
      distant.scale.setScalar(0.52 * scale);
      targets.forEach((group, i) => {
        group.visible = i === id;
        group.position.set((px - 0.5) * 10 * aspect, (0.5 - py) * 10, 0);
        group.scale.setScalar(scale);
      });
      if (id === 0) {
        craft.rotation.set(
          0.29 + 0.08 * Math.cos(clock * 0.8),
          Math.sin(clock * 0.48) * 0.39,
          -0.2 + 0.12 * Math.sin(clock * 0.26),
        );
        wings[0].rotation.x = 0.12 * Math.sin(clock * 0.82);
        wings[1].rotation.x = -wings[0].rotation.x;
        dish.rotation.y = 0.52 * Math.sin(clock * 0.61);
      } else if (id === 1) {
        pulsar.rotation.set(0.19, 0.21 * Math.cos(clock * 0.7), -0.48 + 0.18 * Math.sin(clock * 0.74));
        loops.forEach((ring, i) => {
          ring.rotation.y = 0.16 * Math.sin(clock * 1.3 + i * 0.4);
        });
      } else {
        fragments.forEach((gem, i) => {
          const a = (TAU * i) / 3 + clock * (i < 3 ? 0.29 : -0.18) + (i >= 6 ? 0.83 : 0);
          const r = i < 3 ? 1.02 : i < 6 ? 1.47 : 1.86;
          gem.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.47 * Math.sin(a * 2 + clock));
          const s = i < 3 ? 0.36 : 0.095;
          gem.scale.set(s, s * 1.85, s);
          gem.rotation.set(0.25, clock * 0.8 + i, a);
        });
        bands.forEach((ring, i) => ring.rotation.set(0.7 + 0.4 * i, 0.55, clock * 0.17 + i));
      }
      stage.gl.render(scene, camera);
    };
  }

  function drawOffline(stage, kit, id, clock, px, py) {
    const { width: w, height: h, g } = stage,
      { TAU, sphere, glow, flatRings } = kit;
    g.clearRect(0, 0, w, h);
    const unit = Math.min(h, w * 0.78) / 10;
    const gx = w * 0.038,
      gy = h * 1.092,
      r = unit * 3.18;
    flatRings(g, gx, gy, r, -0.32, false, 0.32);
    sphere(g, 6, gx, gy, r, clock * 0.025, 1);
    flatRings(g, gx, gy, r, -0.32, true, 0.32);
    sphere(g, 1, w * 0.912, h * 0.296, unit * 0.52, clock * 0.03, 1);
    g.save();
    g.translate(w * px, h * py);
    g.scale(unit / 100, unit / 100);
    const color = stations[id].tint;
    glow(g, 0, 0, 175, [color + 'be', color + '46', color + '1c', color + '00']);
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const ellipse = (x, y, a, b, rot, c, fill = false) => {
      g.beginPath();
      g.ellipse(x, y, a, b, rot, 0, TAU);
      if (fill) {
        g.fillStyle = c;
        g.fill();
      } else {
        g.strokeStyle = c;
        g.lineWidth = 2;
        g.stroke();
      }
    };
    if (id === 0) {
      g.rotate(0.23 + Math.sin(clock * 0.4) * 0.12);
      rect(-74, -5, 148, 10, '#a8bccf');
      for (const x of [-168, 56]) {
        rect(x, -34, 112, 68, '#b8d7ef');
        rect(x + 3, -31, 106, 62, '#192b5d');
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 3; j++) {
            rect(x + 4 + 17.5 * i, -30 + 20 * j, 15, 18, j === i % 3 ? '#526bdf' : '#2949a4');
            rect(x + 4 + 17.5 * i, -30 + 20 * j, 15, 2, '#8eaafd');
          }
      }
      rect(-34, -37, 68, 78, '#bd6628');
      rect(-34, -37, 58, 66, '#ffd052');
      for (let j = 0; j < 5; j++) rect(-34, -31 + j * 11, 60, 3, '#de802d');
      ellipse(0, 3, 21, 21, 0, '#243962', true);
      ellipse(0, 3, 14, 14, 0, '#a9ffff', true);
      rect(-5, -65, 10, 30, '#c7c9da');
      ellipse(1, -65, 45, 18, 0.34, '#b4b6bd', true);
      ellipse(4, -73, 46, 11, 0.34, '#fffbe3', true);
      rect(7, -91, 3, 21, '#552c55');
      rect(4, -96, 9, 7, '#ff7452');
    } else if (id === 1) {
      g.rotate(0.53 - 0.18 * Math.sin(clock * 0.74));
      for (const side of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-26, 264 * side);
        g.lineTo(26, 264 * side);
        g.fillStyle = '#66dfff44';
        g.fill();
      }
      rect(-3, -267, 6, 534, '#a0f5ff');
      for (let i = 0; i < 7; i++)
        ellipse(
          0,
          0,
          75 + i * 14,
          15 + i * 4,
          Math.sin(clock * 0.84 + i) * 0.13,
          i % 2 ? '#3386cf' : '#8cf4ff',
        );
      glow(g, 0, 0, 128, ['#ffffff', '#7efffdbb', '#55c6ff33', '#1eeaff00']);
      ellipse(0, 0, 51, 51, 0, '#eeffff', true);
    } else {
      for (let i = 0; i < 3; i++)
        ellipse(0, 0, 122 + i * 20, 50 + i * 11, i + clock * 0.17, ['#bb89ff', '#fe97d6', '#80c8ff'][i]);
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 3 + (i < 3 ? 0.29 : -0.18) * clock + (i >= 6 ? 0.83 : 0),
          r = i < 3 ? 96 : i < 6 ? 147 : 186;
        g.save();
        g.translate(Math.cos(a) * r, Math.sin(a) * r);
        g.rotate(-a);
        if (i >= 3) g.scale(0.36, 0.36);
        glow(g, 0, 0, 78, [color + 'db', color + '00']);
        for (const j of [-1, 1]) {
          g.beginPath();
          g.moveTo(0, -62);
          g.lineTo(j * 34, 0);
          g.lineTo(0, 62);
          g.fillStyle = j < 0 ? '#ffe5ff' : ['#8947e7', '#eb50a5', '#37c4f8'][i % 3];
          g.fill();
        }
        g.restore();
      }
      ellipse(0, 0, 16, 16, 0, '#ffebaa', true);
    }
    g.restore();
  }

  function waveform(image, clock, station, settings, aligned) {
    const g = image.getContext('2d');
    const w = image.width,
      h = image.height;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#91d5dd2b';
    for (let x = 0; x < w; x += 28) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 14) g.fillRect(0, y, w, 1);
    for (const [sequence, color] of [
      [station.target, station.tint],
      [settings, '#f9ecaf'],
    ]) {
      g.beginPath();
      for (let x = 0; x < w; x += 2) {
        const u = x / w;
        const wave =
          6.283185 * (u - 0.5) * (2 + sequence[0] * 0.068) + clock * 0.96 + (sequence[1] || 0) * 0.048;
        let y = Math.sin(wave) * 0.28 + Math.cos(2 * wave) * 0.08;
        if (sequence === settings && !aligned)
          y = 0.12 * Math.sin(wave * 5) + 0.07 * Math.cos(x * 23 + clock * 1.3);
        g.lineTo(x, h * (0.5 + y));
      }
      g.lineWidth = sequence === settings ? 2 : 4;
      g.strokeStyle = color;
      g.stroke();
    }
  }

  window.IslandTrips.register('orbit', (context) => {
    const { d, t, motion, go, read, write, award, has } = context;
    const kit = window.QuetzalSky;
    const { el, button, mount, canvas, clamp } = kit;
    const stage = mount(
      context,
      t('移动望远镜寻找信号，方向键微调。', 'Point at a signal. Arrow keys move the telescope.'),
    );
    const { screen, root, on } = stage;
    root.classList.add('qo-base');
    const history = read({}) || {};
    const completed = (i) => has('orbit-' + (i + 1));
    let current = 0,
      clock = 0,
      locked = false,
      decoded = false,
      px = 0.5,
      py = 0.5,
      settings = [],
      source,
      drag = null;
    const render3 = stage.gl ? models(stage, kit) : null;
    const name = el('span', 'qs-place'),
      strength = el('span', 'qs-elapsed');
    const line = el('div', 'qo-line');
    const sight = el('div', 'qo-sight', el('span', ''));
    sight.setAttribute('aria-hidden', 'true');
    const auto = button(
      t('对准', 'Align'),
      'align',
      () => {
        move(...source.position);
        knobs[0].track.focus({ preventScroll: true });
      },
      t('望远镜对准信号源', 'Center the signal'),
      'qo-align',
    );
    const wave = canvas(540, 70, 'qo-wave');
    screen.append(el('div', 'qs-corners', name, strength), line, sight, auto, wave);
    const tracks = el('div', 'qo-tracks');
    const labels = stations.map((s, i) => {
      const b = button(t(...s.title), 'signal-' + (i + 1), () => choose(i));
      b.dataset.station = i + 1;
      tracks.append(b);
      return b;
    });
    const feedback = el('p', 'qo-feedback');
    feedback.setAttribute('role', 'status');
    const panel = el('div', 'qo-dials');
    const actions = el('div', 'qo-actions');
    const decode = button(t('解码', 'Decode'), 'decode', decodeOrAdvance, '', 'qs-primary');
    const heading = el(
      'div',
      'qo-buttons',
      decode,
      button(t('天文馆 ↗', 'Planets ↗'), 'planets', () => go('stars'), '', 'qs-travel'),
    );
    const replay = button(t('再收听', 'Replay'), 'replay', () => choose(current, true));
    actions.append(feedback, heading);
    root.append(tracks, el('div', 'qo-lower', panel, actions));
    const knobs = [t('频率', 'Frequency'), t('相位', 'Phase')].map((caption, i) => {
      const value = el('output', '');
      const badge = el('span', 'qo-delta');
      const track = el('input', '');
      track.type = 'range';
      track.min = '0';
      track.max = '100';
      track.step = '1';
      track.dataset.band = i;
      track.setAttribute('aria-label', caption);
      const row = el('label', 'qo-tuner', el('span', 'qo-knob', caption, value, badge), track);
      on(track, 'input', () => {
        settings[i] = Number(track.value);
        update();
      });
      panel.append(row);
      return { row, track, value, badge };
    });
    const near = () =>
      Math.hypot((px - source.position[0]) * stage.width, (py - source.position[1]) * stage.height) <
      Math.min(stage.width, stage.height) * 0.119;
    const matched = () => source.target.every((v, i) => Math.abs(v - settings[i]) <= 3);
    const available = (i) => i === 0 || completed(i - 1) || completed(i);
    function tabs() {
      labels.forEach((node, i) => {
        node.disabled = !available(i);
        node.setAttribute('aria-pressed', String(i === current));
        node.textContent = (completed(i) ? '✓ ' : '0' + (i + 1) + ' ') + t(...stations[i].title);
      });
    }
    function choose(i, force = false) {
      current = i;
      source = stations[i];
      decoded = !force && completed(i);
      clock = 0;
      drag = null;
      px = decoded ? source.position[0] : 0.28;
      py = decoded ? source.position[1] : 0.44;
      settings = decoded ? [...source.target] : source.target.map(() => 50);
      name.textContent = '0' + (i + 1) + '  ·  ' + t(...source.title);
      stage.backdrop(i + 1);
      tabs();
      update();
    }
    function move(x, y) {
      if (decoded) return;
      px = clamp(x, 0.04, 0.96);
      py = clamp(y, 0.1, 0.78);
      if (near()) [px, py] = source.position;
      update();
    }
    function update() {
      locked = near();
      const stable = locked && matched();
      const distance = Math.hypot(px - source.position[0], py - source.position[1]);
      const delta =
        source.target.reduce((sum, n, i) => sum + Math.abs(n - settings[i]), 0) / source.target.length;
      const level = stable
        ? 100
        : Math.round(locked ? Math.max(42, 98 - delta * 1.5) : Math.max(1, 38 - distance * 55));
      strength.textContent = t('信号 ', 'Signal ') + level + '%';
      auto.hidden = locked;
      sight.style.left = px * 100 + '%';
      sight.style.top = py * 100 + '%';
      sight.classList.toggle('qo-lock', locked);
      root.classList.toggle('qo-match', stable);
      line.hidden = locked;
      const x = (source.position[0] - px) * stage.width,
        y = (source.position[1] - py) * stage.height;
      line.style.left = px * 100 + '%';
      line.style.top = py * 100 + '%';
      line.style.width = (Math.hypot(x, y) / stage.width) * 100 + '%';
      line.style.transform = 'rotate(' + Math.atan2(y, x) + 'rad)';
      knobs.forEach(({ row, track, value, badge }, i) => {
        row.hidden = i >= source.target.length;
        if (row.hidden) return;
        track.value = settings[i];
        track.disabled = decoded;
        value.textContent = settings[i];
        const gap = source.target[i] - settings[i];
        badge.textContent = !locked
          ? t('待对准', 'Align')
          : Math.abs(gap) <= 3
            ? t('吻合', 'Match')
            : gap > 0
              ? t('往右 ›', 'Right ›')
              : t('‹ 往左', '‹ Left');
        badge.classList.toggle('qo-found', locked && Math.abs(gap) <= 3);
        track.setAttribute('aria-valuetext', value.textContent + ' · ' + badge.textContent);
      });
      feedback.textContent = decoded
        ? t(...source.received)
        : !locked
          ? t(
              '点选发光的目标，或把十字移到它中央。',
              'Tap the glowing object or move the crosshair to its center.',
            )
          : stable
            ? t('两条波形重合了，试着解码这段来信。', 'The waves line up. Decode the transmission.')
            : t(
                '顺着提示调节滑杆，让两条波形重合。',
                'Follow the hints on the sliders to match the two waves.',
              );
      if (decoded && current < 2) {
        decode.textContent = t('下一站', 'Next');
        if (!replay.isConnected) heading.insertBefore(replay, decode);
      } else {
        replay.remove();
        decode.textContent = decoded ? t('再收听', 'Replay') : t('解码', 'Decode');
      }
      decode.disabled = !decoded && !stable;
      stage.refresh();
    }
    function decodeOrAdvance() {
      if (decoded) return current < 2 ? choose(current + 1) : choose(current, true);
      if (!locked || !matched()) return;
      decoded = true;
      if (!completed(current)) award('orbit-' + (current + 1));
      write({ last: current });
      tabs();
      update();
    }
    const place = (e) => {
      const area = screen.getBoundingClientRect();
      move((e.clientX - area.left) / area.width, (e.clientY - area.top) / area.height);
    };
    on(screen, 'pointerdown', (e) => {
      if (decoded || e.target.closest('button') || e.button !== 0) return;
      screen.focus({ preventScroll: true });
      drag = e.pointerId;
      screen.setPointerCapture(e.pointerId);
      place(e);
    });
    on(screen, 'pointermove', (e) => {
      if (e.pointerId === drag) place(e);
    });
    on(screen, 'lostpointercapture', () => {
      drag = null;
    });
    stage.cancel = () => {
      drag = null;
    };
    on(d.el, 'keydown', (e) => {
      if (stage.pause || e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'INPUT') return;
      const key = e.key.toLowerCase();
      const step = {
        arrowleft: [-0.035, 0],
        arrowright: [0.035, 0],
        arrowup: [0, -0.035],
        arrowdown: [0, 0.035],
      }[key];
      if (step) move(px + step[0], py + step[1]);
      else if (['1', '2', '3'].includes(key) && available(+key - 1)) choose(+key - 1);
      else if (key === 'enter' && e.target === screen) {
        if (!locked) auto.click();
        else if (!decode.disabled) decodeOrAdvance();
        else knobs[0].track.focus();
      } else return;
      e.preventDefault();
      e.stopPropagation();
    });
    const index = stations.findIndex((_, i) => !completed(i));
    choose(index < 0 ? (Number.isInteger(history.last) && stations[history.last] ? history.last : 0) : index);
    let oldWidth = 0,
      oldHeight = 0;
    stage.start((dt) => {
      if (oldWidth !== stage.width || oldHeight !== stage.height) {
        oldWidth = stage.width;
        oldHeight = stage.height;
        update();
      }
      if (motion()) clock += dt;
      if (stage.gl) render3(current, clock, ...source.position);
      else drawOffline(stage, kit, current, clock, ...source.position);
      waveform(wave, clock, source, locked && matched() ? source.target : settings, locked);
      return motion();
    });
  });
})();
