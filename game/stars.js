// Starfall Peak. A compressed orrery with an independent, offline software renderer.
// Diameter (km) and orbital period (Earth days), rounded as in NASA's Planetary Fact Sheet.
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function random(seed) {
    return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  }
  function el(tag, cls, ...content) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...content);
    return node;
  }
  function button(label, key, onClick, title = '', cls = '') {
    const node = el('button', 'qs-btn ' + cls, label);
    node.type = 'button';
    node.dataset.cosmos = key;
    if (title) {
      node.title = title;
      node.setAttribute('aria-label', title);
    }
    node.addEventListener('click', onClick);
    return node;
  }
  function canvas(width, height, cls = '') {
    const c = el('canvas', cls);
    c.width = width;
    c.height = height;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function glow(g, x, y, radius, colors) {
    const gradient = g.createRadialGradient(x, y, 0, x, y, radius);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    g.fillStyle = gradient;
    g.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function spark(g, x, y, r, color) {
    g.fillStyle = color;
    g.fillRect(x - r, y, r * 2 + 1, 1);
    g.fillRect(x, y - r, 1, r * 2 + 1);
    g.fillStyle = '#fff';
    g.fillRect(x, y, 1, 1);
  }

  // Layered value noise gives both the cloud banks and each globe a repeatable surface.
  function noise(seed) {
    const rng = random(seed);
    const grid = Float32Array.from({ length: 128 * 128 }, rng);
    return (u, v) => {
      const x = Math.floor(u),
        y = Math.floor(v);
      let dx = u - x,
        dy = v - y;
      dx *= dx * (3 - 2 * dx);
      dy *= dy * (3 - 2 * dy);
      const a = (y & 127) << 7,
        b = ((y + 1) & 127) << 7,
        i = x & 127,
        j = (x + 1) & 127;
      return (
        ((1 - dx) * grid[a + i] + dx * grid[a + j]) * (1 - dy) +
        ((1 - dx) * grid[b + i] + dx * grid[b + j]) * dy
      );
    };
  }
  function nebula(image, variant) {
    const g = image.getContext('2d');
    const w = image.width,
      h = image.height;
    const n = noise(377 + variant * 101),
      rng = random(719 + variant);
    const small = canvas(256, 144),
      brush = small.getContext('2d');
    const pixels = brush.createImageData(256, 144);
    for (let y = 0; y < 144; y++)
      for (let x = 0; x < 256; x++) {
        const u = x / 42,
          v = y / 42;
        const haze =
          0.53 * n(u, v) + 0.27 * n(u * 2, v * 2) + 0.12 * n(u * 6, v * 6) + 0.08 * n(u * 11, v * 11);
        const d = (y - 99 + x * 0.26 + 29 * (n(u, v) - 0.5)) / 33;
        const bank = Math.exp(-d * d) * Math.max(0, haze - 0.27) * 1.7;
        const blue = Math.cos(0.7 * u + variant * 3) * 0.45 + 0.55;
        const j = (y * 256 + x) * 4;
        pixels.data[j] = 5 + bank * (12 + 65 * blue) + 7 * haze;
        pixels.data[j + 1] = 10 + bank * (66 - 42 * blue) + 13 * haze;
        pixels.data[j + 2] = 31 + bank * 106 + 24 * haze;
        pixels.data[j + 3] = 255;
      }
    brush.putImageData(pixels, 0, 0);
    g.drawImage(small, 0, 0, w, h);
    for (let i = 0; i < (w * h) / 225; i++) {
      const x = Math.floor(rng() * w),
        y = Math.floor(rng() * h),
        bright = rng();
      const tint = ['#87cdff', '#bba6f4', '#fff2ce', '#edf8ff'][i % 4];
      if (bright > 0.989) {
        glow(g, x, y, 14, [tint + 'aa', tint + '14', tint + '00']);
        spark(g, x, y, 2 + (i % 3), tint);
      } else {
        g.globalAlpha = bright * 0.8 + 0.18;
        g.fillStyle = tint;
        const side = bright > 0.94 ? 2 : 1;
        g.fillRect(x, y, side, side);
        g.globalAlpha = 1;
      }
    }
  }
  function disposeScene(scene) {
    if (!scene) return;
    const items = new Set();
    scene.traverse((node) => {
      if (node.geometry) items.add(node.geometry);
      for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
        if (!mat) continue;
        items.add(mat);
        for (const value of Object.values(mat)) if (value?.isTexture) items.add(value);
      }
    });
    for (const item of items) item.dispose();
  }

  // Both venues share one visible drawing surface at a time. No fetches or worker dependency.
  function mount({ d, motion, t }, label) {
    const root = el('div', 'qs-base');
    const stars = canvas(960, 540, 'qs-stars');
    const view = canvas(960, 540, 'qs-space');
    const screen = el('div', 'qs-screen', stars, view);
    screen.tabIndex = 0;
    screen.setAttribute('aria-label', label);
    screen.setAttribute('role', 'group');
    screen.dataset.cursor = 'inspect';
    root.append(screen);
    d.body.replaceChildren(root);
    const controller = new AbortController();
    const { signal } = controller;
    const on = (node, type, fn, options = {}) => node.addEventListener(type, fn, { ...options, signal });
    const api = {
      root,
      screen,
      stars,
      view,
      on,
      label,
      t,
      motion,
      alive: true,
      width: 960,
      height: 540,
      pause: false,
    };
    let torn = false,
      frame = 0,
      last = 0,
      variant = -1,
      resize;
    const T = window.THREE;
    let renderer;
    if (T) {
      try {
        const context =
          view.getContext('webgl2', {
            alpha: true,
            antialias: false,
            powerPreference: 'high-performance',
          }) || view.getContext('webgl', { alpha: true, antialias: false });
        if (context) renderer = new T.WebGLRenderer({ canvas: view, context, alpha: true, antialias: false });
      } catch {
        /* Software drawing remains fully interactive. */
      }
    }
    function software() {
      if (renderer || !api.view.getContext('2d')) {
        const replacement = canvas(api.width, api.height, 'qs-space');
        api.view.replaceWith(replacement);
        api.view = replacement;
      }
      api.gl = null;
      api.g = api.view.getContext('2d');
      api.root.dataset.renderer = 'canvas';
    }
    if (renderer) {
      api.gl = renderer;
      api.T = T;
      root.dataset.renderer = 'three';
      renderer.setClearColor(0x000000, 0);
      on(view, 'webglcontextlost', (e) => {
        if (torn) return;
        e.preventDefault();
        software();
        api.refresh();
      });
    } else software();
    api.backdrop = (n) => {
      if (n === variant) return;
      variant = n;
      nebula(stars, n);
    };
    function tick(now) {
      frame = 0;
      if (torn || api.pause || document.hidden) return;
      const dt = last ? clamp((now - last) * 0.001, 0, 0.08) : 0;
      last = now;
      if (api.draw(dt)) api.refresh();
      else last = 0;
    }
    api.refresh = () => {
      if (!frame && !torn && !api.pause && !document.hidden) frame = requestAnimationFrame(tick);
    };
    api.start = (draw) => {
      api.draw = draw;
      resize = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (width < 1 || height < 1) return;
        api.cssWidth = width;
        const factor = Math.min(window.devicePixelRatio || 1, 1.5, 1440 / width, 820 / height);
        api.width = Math.round(width * factor);
        api.height = Math.round(height * factor);
        if (api.gl) api.gl.setSize(api.width, api.height, false);
        else {
          api.view.width = api.width;
          api.view.height = api.height;
        }
        api.refresh();
      });
      resize.observe(screen);
      api.refresh();
    };
    d.pause = (paused) => {
      api.pause = paused;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        api.cancel?.();
      } else api.refresh();
    };
    d.resume = () => d.pause(false);
    on(document, 'visibilitychange', () => {
      last = 0;
      if (!document.hidden) api.refresh();
    });
    on(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => {
      if (!motion()) api.reduce?.();
      api.refresh();
    });
    d.destroy = () => {
      if (torn) return;
      torn = true;
      controller.abort();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      api.cleanup?.();
      disposeScene(api.scene);
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
      maps.clear();
      surfaces.length = 0;
      textures.length = 0;
      api.alive = false;
    };
    return api;
  }

  const bodies = [
    ['太阳', 'Sun', 0, 0, 0, 1.45, 0, '#ffb138'],
    [
      '水星',
      'Mercury',
      4879,
      88,
      2.65,
      0.34,
      2.99,
      '#bca590',
      '从一次日出等到下一次，水星已绕太阳走了约两圈。',
      'One sunrise to the next takes about two Mercury years.',
    ],
    [
      '金星',
      'Venus',
      12104,
      224.7,
      4.05,
      0.54,
      0.56,
      '#fab25e',
      '厚厚的云层下，地表比水星更热。',
      'Beneath its clouds, Venus is hotter than Mercury.',
    ],
    [
      '地球',
      'Earth',
      12756,
      365.2,
      5.55,
      0.61,
      4.24,
      '#48bde8',
      '蓝色海洋上方，白云绕着大陆流转。',
      'White clouds drift above continents and blue oceans.',
    ],
    [
      '火星',
      'Mars',
      6792,
      687,
      7.1,
      0.46,
      1.16,
      '#f86e43',
      '两颗小卫星陪着红色行星绕日而行。',
      'Two small moons accompany the red planet.',
    ],
    [
      '木星',
      'Jupiter',
      142984,
      4331,
      9.5,
      1.32,
      5.8,
      '#e8a569',
      '浅色云带间，找找那团椭圆的红色风暴。',
      'Look for an oval red storm between the cloud bands.',
    ],
    [
      '土星',
      'Saturn',
      120536,
      10747,
      12.05,
      1.03,
      2.48,
      '#ffe0a3',
      '转动视角，看一层层光环从球面前后穿过。',
      'Tilt your view to see the layers of rings cross the globe.',
    ],
    [
      '天王星',
      'Uranus',
      51118,
      30589,
      14.6,
      0.8,
      0.13,
      '#80e4ef',
      '自转轴倾斜近 98°，像躺着绕太阳滚动。',
      'With a tilt near 98°, it orbits the Sun almost on its side.',
    ],
    [
      '海王星',
      'Neptune',
      49528,
      59800,
      17,
      0.77,
      3.54,
      '#558bff',
      '这里的一年，要等上地球的约 164 年。',
      'A year here lasts about 164 Earth years.',
    ],
  ];
  const palettes = [
    ['#cc4220', '#f27020', '#ffae29', '#ffe663', '#fffee0'],
    ['#584d50', '#826f68', '#a98f81', '#d4bb9d', '#f1dbb6'],
    ['#a24322', '#cf652a', '#eca03f', '#ffc469', '#ffe89b'],
    ['#0c3879', '#1056b0', '#0878cd', '#18accc', '#47d1db'],
    ['#7f2922', '#a8442b', '#cc5933', '#ed864b', '#ffc27f'],
    ['#89382e', '#bc6547', '#dc996e', '#ffc794', '#ffedc9'],
    ['#ae7148', '#ce9263', '#e8b679', '#ffda95', '#fff6bd'],
    ['#2f97a7', '#4abac6', '#70d4df', '#9ce9e5', '#c8fff8'],
    ['#12248e', '#1738c4', '#2757e3', '#4082ef', '#83bcff'],
  ];
  const textures = [];
  // Hand-drawn, deliberately simplified coastlines, expressed in longitude / latitude.
  function continents() {
    const g = canvas(256, 128).getContext('2d');
    const land = [
      '-168,67 -153,71 -139,69 -126,72 -105,70 -97,75 -80,74 -82,65 -95,61 -94,52 -80,55 -78,63 -62,55 -57,49 -70,45 -76,37 -81,32 -80,25 -86,30 -96,28 -98,22 -91,18 -87,21 -85,15 -79,9 -81,7 -86,10 -95,16 -106,20 -117,31 -122,38 -124,48 -130,55 -141,60 -153,58 -156,63 -165,62',
      '-81,9 -72,12 -64,10 -54,6 -49,0 -35,-6 -39,-17 -46,-24 -52,-29 -58,-36 -65,-47 -65,-55 -73,-51 -74,-36 -71,-20 -79,-7 -81,-3 -76,3',
      '-73,78 -56,83 -23,82 -18,75 -25,67 -44,60 -52,66 -59,76',
      '-17,15 -17,26 -9,34 1,37 12,36 14,32 22,31 32,32 39,20 44,11 51,12 49,6 42,-2 40,-11 34,-20 34,-26 27,-33 18,-35 13,-26 12,-16 14,-7 9,0 9,5 -2,5 -10,4',
      '-9,36 -10,44 0,44 -4,49 10,54 19,55 28,61 22,65 18,60 11,56 5,59 12,67 29,72 45,68 60,73 69,68 83,74 107,77 123,72 146,73 165,70 179,67 179,60 164,62 161,52 155,50 159,60 145,57 140,48 134,43 129,35 125,39 122,33 122,24 109,20 109,11 104,8 100,14 103,2 98,5 98,15 93,21 87,22 83,17 78,8 73,17 69,23 61,25 55,27 48,30 57,22 44,12 39,19 34,31 36,36 26,37 23,34 17,41 13,46 16,40 12,42 8,44 2,42',
      '113,-22 122,-16 130,-13 137,-15 142,-10 146,-18 153,-24 153,-31 145,-38 138,-35 131,-31 117,-35 114,-30',
      '130,-1 141,-2 152,-6 149,-10 143,-8 136,-7',
      '95,6 106,-4 106,-8 100,-4',
      '109,1 116,7 119,-5 111,-4',
      '105,-6 115,-7 120,-9 108,-8',
      '130,32 137,37 142,43 144,40 138,34 133,31',
      '-7,50 -5,59 0,55 1,51',
      '-10,51 -10,55 -6,55 -6,52',
      '44,-16 50,-12 48,-24 45,-25',
      '166,-46 174,-40 177,-35 175,-42',
    ];
    for (const part of land) {
      g.beginPath();
      for (const point of part.split(' ')) {
        const [lon, lat] = point.split(',').map(Number);
        g.lineTo(((lon + 180) * 256) / 360, ((90 - lat) * 128) / 180);
      }
      g.closePath();
      g.fill();
    }
    return g.getImageData(0, 0, 256, 128).data;
  }
  const initialAngle = (id) => (id === 3 ? -1.83 : id === 5 ? -3.02 : 0);
  function surface(id) {
    if (textures[id]) return textures[id];
    const c = canvas(256, 128),
      g = c.getContext('2d'),
      n = noise(107 + id * 7),
      rng = random(331 + id);
    const colors = palettes[id],
      image = g.createImageData(256, 128);
    const coast = id === 3 ? continents() : null;
    const colorCache = {};
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 256; x++) {
        const u = x / 22,
          v = y / 22;
        const grain =
          0.54 * n(u, v) + 0.26 * n(2 * u, 2 * v) + 0.13 * n(4 * u, 4 * v) + 0.07 * n(8 * u, 8 * v);
        const wav = v * 7 + grain * 2 + Math.sin(u * 2) * 0.29;
        let shade = grain;
        if (id === 0) shade = 0.45 * grain + 0.35 * n(u * 5, v * 5) + 0.2 * rng() + 0.12;
        if (id === 2 || id >= 5)
          shade =
            0.24 +
            0.33 * grain +
            0.13 * Math.sin(wav) +
            0.11 * Math.cos(wav * 0.51) +
            0.13 * n(u * 0.25, wav);
        if (id === 7) shade = 0.35 + 0.45 * grain + 0.04 * Math.cos(wav);
        let color = colors[clamp(Math.floor(shade * 5), 0, 4)];
        if (id === 3) {
          const land = coast[(y * 256 + x) * 4 + 3] / 255;
          if (land > 0.45) {
            const dry = y > 40 && y < 57 && x > 114 && x < 167;
            color = dry
              ? grain > 0.55
                ? '#d4ab5d'
                : '#ffe28f'
              : grain > 0.62
                ? '#90bb57'
                : grain > 0.43
                  ? '#53ad5b'
                  : '#268d66';
          } else if (land > 0.025) color = '#4ce7ee';
          const cloud =
            0.5 * n(u * 4, v * 6 + Math.sin(u * 3) + 2 * grain) +
            0.35 * n(u * 1.7, v * 4 + grain) +
            0.15 * n(u * 9, v * 12);
          if (cloud > 0.704 || y < 4 + grain * 10 || y > 117 - grain * 6) color = '#f1ffff';
          else if (cloud > 0.674) color = '#bce5ff';
        }
        if (id === 4 && (y < grain * 12 || y > 126 - grain * 9)) color = '#ffe2bb';
        const rgb = (colorCache[color] ??= [1, 3, 5].map((a) => parseInt(color.slice(a, a + 2), 16)));
        const offset = (y * 256 + x) * 4;
        image.data[offset] = rgb[0];
        image.data[offset + 1] = rgb[1];
        image.data[offset + 2] = rgb[2];
        image.data[offset + 3] = 255;
      }
    g.putImageData(image, 0, 0);
    if (id === 1 || id === 4)
      for (let j = 0; j < 95; j++) {
        const x = rng() * 256,
          y = rng() * 128,
          r = rng() ** 3 * 6 + 1;
        g.fillStyle = '#ffeabe55';
        g.beginPath();
        g.arc(x, y + 1, r, 0, TAU);
        g.fill();
        g.fillStyle = '#462e296e';
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      }
    if (id === 5)
      for (const [r, col] of [
        [16, '#f6cb97'],
        [13, '#c65f3c'],
        [9, '#a03c31'],
        [6, '#f18756'],
      ]) {
        g.beginPath();
        g.ellipse(182, 78, r, r * 0.52, -0.1, 0, TAU);
        g.fillStyle = col;
        g.fill();
      }
    textures[id] = c;
    return c;
  }

  // Canvas uses an orthographic sphere projection of the very same equirectangular textures.
  const maps = new Map();
  const surfaces = [];
  function sphere(g, id, x, y, r, angle = 0, side = -1) {
    const d = clamp(Math.ceil(r * 2), 8, 256);
    const key = d + ',' + side + ',' + (id === 0);
    let map = maps.get(key);
    if (!map) {
      const pixels = canvas(d, d),
        brush = pixels.getContext('2d'),
        out = brush.createImageData(d, d);
      const uv = new Int32Array(d * d),
        lit = new Float32Array(d * d);
      for (let j = 0; j < d; j++)
        for (let i = 0; i < d; i++) {
          const a = ((i + 0.5) * 2) / d - 1,
            b = 1 - ((j + 0.5) * 2) / d;
          if (a * a + b * b > 1) continue;
          const z = Math.sqrt(1 - a * a - b * b),
            p = j * d + i;
          uv[p] =
            Math.min(127, Math.floor((0.5 - Math.asin(b) / Math.PI) * 128)) * 256 +
            (Math.floor((0.25 + Math.atan2(a, z) / TAU) * 256) & 255);
          out.data[4 * p + 3] = 255;
          lit[p] = id === 0 ? 1 : 0.24 + Math.max(0, side * a * 0.83 + b * 0.25 + z * 0.58) * 0.94;
        }
      map = { pixels, brush, out, uv, lit };
      if (maps.size >= 22) maps.delete(maps.keys().next().value);
      maps.set(key, map);
    }
    const { pixels, brush, out, uv, lit } = map;
    const tex = (surfaces[id] ??= surface(id).getContext('2d').getImageData(0, 0, 256, 128).data);
    const shift = Math.floor((-angle / TAU) * 256);
    for (let j = 0; j < uv.length; j++) {
      if (!lit[j]) continue;
      const source = ((uv[j] & ~255) + ((uv[j] + shift) & 255)) * 4,
        at = j * 4;
      out.data[at] = tex[source] * lit[j];
      out.data[at + 1] = tex[source + 1] * lit[j];
      out.data[at + 2] = tex[source + 2] * lit[j];
    }
    brush.putImageData(out, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(pixels, x - r, y - r, 2 * r, 2 * r);
  }

  function globe(T, id) {
    const map = new T.CanvasTexture(surface(id));
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = T.RepeatWrapping;
    map.magFilter = T.NearestFilter;
    const material =
      id === 0
        ? new T.MeshBasicMaterial({ map })
        : new T.MeshPhongMaterial({ map, shininess: id === 3 ? 27 : 3, specular: 0x242436 });
    return new T.Mesh(new T.SphereGeometry(1, 64, 40), material);
  }
  const ringBands = [
    [1.27, 1.46, 0xb08d73, 0.8],
    [1.48, 1.76, 0xffd899, 0.92],
    [1.81, 1.86, 0xffefd0, 0.9],
    [1.9, 2.05, 0xd6a270, 0.75],
    [2.1, 2.12, 0xffeaaf, 0.88],
  ];
  function rings(T, group) {
    for (const [inner, outer, color, opacity] of ringBands) {
      const band = new T.Mesh(
        new T.RingGeometry(inner, outer, 128),
        new T.MeshBasicMaterial({
          color,
          opacity,
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      band.rotation.x = Math.PI / 2;
      group.add(band);
    }
  }
  function flatRings(g, x, y, r, tilt, front, ratio = 0.32) {
    if (ratio < 0) front = !front;
    ratio = Math.max(0.012, Math.abs(ratio));
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    for (const [inner, outer, color, opacity] of ringBands) {
      const rad = (inner + outer) * 0.5 * r;
      g.beginPath();
      g.ellipse(0, 0, rad, rad * ratio, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
      g.lineWidth = Math.max(0.65, r * (outer - inner));
      g.globalAlpha = opacity;
      g.strokeStyle = '#' + color.toString(16);
      g.stroke();
    }
    g.restore();
  }
  function halo(T, color, diameter) {
    const c = canvas(128, 128);
    glow(c.getContext('2d'), 64, 64, 64, [color, color + 'a0', color + '3f', color + '0d', color + '00']);
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: new T.CanvasTexture(c),
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    sprite.scale.setScalar(diameter);
    return sprite;
  }

  window.QuetzalSky = {
    TAU,
    el,
    canvas,
    button,
    mount,
    glow,
    spark,
    clamp,
    random,
    globe,
    sphere,
    flatRings,
    rings,
    halo,
  };

  // Use a circular teaching model. The starting phases, radii and distances are illustrative.
  function makeSystem(stage) {
    const T = stage.T;
    const scene = (stage.scene = new T.Scene());
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
    camera.position.z = 65;
    const world = new T.Group(),
      paths = new T.Group();
    scene.add(world);
    world.add(paths);
    const lamps = new T.PointLight(0xffeccc, 2.45, 0, 0);
    const closeLight = new T.DirectionalLight(0xffefcc, 2.65);
    closeLight.position.set(-4, 2, 3.5);
    scene.add(lamps, closeLight, new T.HemisphereLight(0xcfe5ff, 0x815286, 0.82));
    const orbits = bodies.map((b, i) => {
      if (!i) return null;
      const points = Array.from(
        { length: 192 },
        (_, j) => new T.Vector3(b[4] * Math.cos((TAU * j) / 192), 0, b[4] * Math.sin((TAU * j) / 192)),
      );
      const orbit = new T.LineLoop(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineBasicMaterial({
          color: 0x86bae9,
          transparent: true,
          opacity: 0.37,
          depthWrite: false,
        }),
      );
      paths.add(orbit);
      return orbit;
    });
    const dust = new T.BufferGeometry().setFromPoints(asteroids.map(([x, z]) => new T.Vector3(x, 0, z)));
    paths.add(
      new T.Points(
        dust,
        new T.PointsMaterial({
          color: 0xc3c6db,
          opacity: 0.58,
          transparent: true,
          size: 1.5,
          sizeAttenuation: false,
        }),
      ),
    );
    const models = bodies.map((b, i) => {
      const body = new T.Group(),
        mesh = globe(T, i);
      body.add(mesh);
      world.add(body);
      body.rotation.z = [0, 0, 0.045, -0.41, -0.43, -0.05, -0.46, -1.4, -0.48][i];
      if (i === 6) rings(T, body);
      if (!i) body.add(halo(T, '#ff9724', 6.9));
      return { body, mesh };
    });
    const moon = globe(T, 1);
    moon.scale.setScalar(0.15);
    world.add(moon);
    return (bodies2D, view, close, moonPosition) => {
      camera.left = -stage.width / (2 * view.scale);
      camera.right = -camera.left;
      camera.top = stage.height / (2 * view.scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      world.rotation.set(view.tilt, close ? 0 : view.yaw, 0);
      paths.visible = !close;
      lamps.visible = !close;
      closeLight.visible = !!close;
      for (const point of bodies2D) {
        const { body, mesh } = models[point.id];
        body.visible = !close || point.id === close;
        body.position.set(point.x, 0, point.z);
        body.scale.setScalar(point.r);
        mesh.rotation.y = point.spin;
        if (orbits[point.id]) orbits[point.id].material.opacity = point.hovered ? 0.95 : 0.37;
      }
      moon.visible = !close || close === 3;
      moon.position.set(moonPosition.x, 0.08, moonPosition.z);
      stage.gl.render(scene, camera);
    };
  }
  const asteroidRng = random(722);
  const asteroids = Array.from({ length: 550 }, () => {
    const r = 8.22 + (asteroidRng() - 0.5) * 0.86,
      a = TAU * asteroidRng();
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  function softSystem(stage, points, view, close, moon) {
    const g = stage.g,
      w = stage.width,
      h = stage.height;
    g.clearRect(0, 0, w, h);
    const ratio = Math.sin(view.tilt);
    if (!close) {
      for (const p of points.slice(1)) {
        const rad = bodies[p.id][4] * view.scale;
        g.beginPath();
        g.ellipse(w / 2, h / 2, rad, ratio * rad, 0, 0, TAU);
        g.strokeStyle = p.hovered ? '#b4edf5' : '#7eb3f164';
        g.stroke();
      }
      g.fillStyle = '#c3c6db93';
      for (const [x, z] of asteroids) {
        const a = x * Math.cos(view.yaw) + z * Math.sin(view.yaw);
        const b = z * Math.cos(view.yaw) - x * Math.sin(view.yaw);
        g.fillRect(w / 2 + a * view.scale, h / 2 + b * view.scale * ratio, 1.5, 1.5);
      }
    }
    const visible = points.filter((p) => !close || p.id === close);
    if (!close || close === 3) visible.push(moon);
    for (const p of visible.sort((a, b) => a.depth - b.depth)) {
      const { cx, cy, id, screenR: r } = p;
      if (id === 0) glow(g, cx, cy, r * 3.45, ['#fff8ae', '#ff952597', '#ff761831', '#ff4a1000']);
      if (id === 6) flatRings(g, cx, cy, r, 0.39, false, ratio);
      sphere(g, id, cx, cy, r, p.spin, close || cx > w / 2 ? -1 : 1);
      if (id === 6) flatRings(g, cx, cy, r, 0.39, true, ratio);
    }
  }

  window.IslandTrips.register('stars', (context) => {
    const { t, award, has, read, write, go, motion } = context;
    const stage = mount(
      context,
      t('行星仪。左右旋转，上下俯仰，数字键 1 到 8 选星。', 'Orrery. Arrow keys rotate, 1–8 select planets.'),
    );
    stage.backdrop(0);
    const { root, screen, on } = stage;
    const saved = read({}) || {};
    const seen = new Set(
      Array.isArray(saved.seen) ? saved.seen.filter((v) => Number.isInteger(v) && v > 0 && v <= 8) : [],
    );
    const name = (id) => t(bodies[id][0], bodies[id][1]);
    let focus = 0,
      days = 0,
      spin = 0,
      speed = 7,
      running = motion(),
      yaw = 0,
      tilt = 0.44,
      zoom = 1,
      hovered = -1;
    let points = [];
    const renderer = stage.gl ? makeSystem(stage) : null;
    const status = el('span', 'qs-place');
    const elapsed = el('span', 'qs-elapsed');
    const overview = button(t('‹ 全景', '‹ Overview'), 'overview', () => select(0));
    const note = el('span', 'qs-drag', t('拖动旋转 · 点选行星', 'Drag to orbit · Pick a planet'));
    const zoomBy = (v) => {
      zoom = clamp(zoom * v, 0.68, focus ? 2.3 : 3.8);
      stage.refresh();
    };
    const zoomDock = el(
      'div',
      'qs-zoom',
      button('+', 'zoom-in', () => zoomBy(1.21), t('放大', 'Zoom in')),
      button('−', 'zoom-out', () => zoomBy(1 / 1.21), t('缩小', 'Zoom out')),
    );
    screen.append(el('div', 'qs-corners', status, elapsed), overview, note, zoomDock);
    const marks = bodies.map((b, i) => {
      const tag = el('span', 'qs-mark', name(i));
      tag.setAttribute('aria-hidden', 'true');
      screen.append(tag);
      return tag;
    });
    const fleet = el('div', 'qs-fleet');
    fleet.setAttribute('role', 'group');
    fleet.setAttribute('aria-label', t('太阳系行星', 'Planets'));
    const pills = bodies.map((b, i) => {
      if (!i) return null;
      const badge = canvas(54, 38, 'qs-badge'),
        pen = badge.getContext('2d');
      const size = i === 6 ? 12 : 16;
      if (i === 6) flatRings(pen, 27, 19, size, -0.34, false);
      sphere(pen, i, 27, 19, size, initialAngle(i));
      if (i === 6) flatRings(pen, 27, 19, size, -0.34, true);
      const pick = button(name(i), 'planet-' + i, () => select(i), name(i), 'qs-planet');
      pick.dataset.planet = i;
      pick.prepend(badge);
      pick.addEventListener('pointerenter', () => {
        hovered = i;
        stage.refresh();
      });
      pick.addEventListener('pointerleave', () => {
        hovered = -1;
        stage.refresh();
      });
      fleet.append(pick);
      return pick;
    });
    const title = el('strong', 'qs-title'),
      stats = el('span', 'qs-stats'),
      caption = el('p', 'qs-caption');
    const description = el('div', 'qs-description', el('div', 'qs-facts', title, stats), caption);
    description.setAttribute('aria-live', 'polite');
    const play = button(
      '',
      'play',
      () => {
        running = !running;
        showPlay();
        stage.refresh();
      },
      '',
      'qs-primary',
    );
    function showPlay() {
      play.textContent = running ? t('暂停', 'Pause') : t('播放', 'Play');
      play.setAttribute('aria-pressed', String(running));
    }
    stage.reduce = () => {
      running = false;
      showPlay();
    };
    const rate = el('select', 'qs-speed');
    rate.setAttribute('aria-label', t('模拟时间速度', 'Simulation speed'));
    for (const v of [-30, 1, 7, 30, 180]) {
      const option = el('option', '', v + t(' 天/秒', ' days/s'));
      option.value = v;
      option.selected = v === speed;
      rate.append(option);
    }
    rate.onchange = () => {
      speed = Number(rate.value);
      stage.refresh();
    };
    const jump = (n) => {
      days += n;
      spin += n * 0.018;
      stage.refresh();
    };
    const control = el(
      'div',
      'qs-controls',
      play,
      rate,
      button(t('−30 天', '−30 d'), 'past', () => jump(-30)),
      button(t('+30 天', '+30 d'), 'future', () => jump(30)),
      button(t('复位', 'Reset'), 'reset', () => {
        days = 0;
        spin = 0;
        select(0);
      }),
      button(t('深空观测站 ↗', 'Deep space ↗'), 'deep', () => go('orbit'), '', 'qs-travel'),
    );
    root.append(fleet, description, control);
    function select(id) {
      focus = id;
      yaw = 0;
      tilt = id ? 0.28 : 0.44;
      zoom = 1;
      hovered = -1;
      const b = bodies[id];
      if (id && !seen.has(id)) {
        seen.add(id);
        write({ seen: [...seen] });
      }
      if (id) {
        if (seen.has(3) && !has('stars-1')) award('stars-1');
        if ([1, 2, 3, 4].every((v) => seen.has(v)) && !has('stars-2')) award('stars-2');
        if (seen.size === 8 && !has('stars-3')) award('stars-3');
      }
      for (let j = 1; j < pills.length; j++) {
        pills[j].setAttribute('aria-pressed', String(id === j));
        pills[j].classList.toggle('qs-seen', seen.has(j));
      }
      overview.hidden = !id;
      note.hidden = !!id;
      status.textContent = (id ? name(id) : t('太阳系', 'Solar system')) + '   ·   ' + seen.size + '/8';
      title.textContent = id ? name(id) : t('八大行星', 'Eight planets');
      stats.textContent = id
        ? t('直径 ', 'Diameter ') +
          b[2].toLocaleString('en-US') +
          ' km  ·  ' +
          t('公转约 ', 'Orbit ~') +
          b[3].toLocaleString('en-US') +
          t(' 天', ' days')
        : t('示意模型 · 大小与距离不按比例', 'Illustration · Sizes and distances not to scale');
      caption.textContent = id
        ? t(b[8], b[9])
        : t(
            '从地球出发，逐一观察八颗行星。时间控制公转，初始位置仅作示意。',
            'Start with Earth and discover all eight planets. Time controls their orbits. Starting positions are illustrative.',
          );
      showPlay();
      stage.refresh();
    }

    const pointers = new Map();
    let pinch = 0;
    function locate(e) {
      const rect = screen.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
    }
    function nearest(e) {
      if (focus) return -1;
      const p = locate(e);
      let best = Infinity,
        found = -1;
      for (const body of points) {
        if (!body.id) continue;
        const distance = Math.hypot(p.x * stage.width - body.cx, p.y * stage.height - body.cy);
        if (
          distance < Math.max(body.screenR * 1.6, (20 * stage.width) / screen.clientWidth) &&
          distance < best
        ) {
          found = body.id;
          best = distance;
        }
      }
      return found;
    }
    function rotate(dx, dy) {
      yaw += dx;
      tilt = clamp(tilt + dy, focus ? -0.9 : 0.15, 1.42);
      stage.refresh();
    }
    on(screen, 'pointerdown', (e) => {
      if (e.target.closest('button') || e.button !== 0) return;
      screen.focus({ preventScroll: true });
      screen.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, distance: 0 });
      if (pointers.size > 1) {
        const [a, b] = [...pointers.values()];
        a.distance = b.distance = 99;
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });
    on(screen, 'pointermove', (e) => {
      const pointer = pointers.get(e.pointerId);
      if (!pointer) {
        const id = nearest(e);
        if (id !== hovered) {
          hovered = id;
          stage.refresh();
        }
        return;
      }
      const dx = e.clientX - pointer.x,
        dy = e.clientY - pointer.y;
      pointer.distance += Math.abs(dx) + Math.abs(dy);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const next = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 1) zoomBy(next / pinch);
        pinch = next;
      } else if (pointer.distance > 4) rotate(dx * 0.009, -dy * 0.007);
    });
    on(screen, 'pointerup', (e) => {
      const p = pointers.get(e.pointerId);
      pointers.delete(e.pointerId);
      if (p && p.distance < 7) {
        const id = nearest(e);
        if (id > 0) select(id);
      }
    });
    on(screen, 'lostpointercapture', (e) => pointers.delete(e.pointerId));
    on(screen, 'pointerleave', () => {
      hovered = -1;
      stage.refresh();
    });
    on(
      screen,
      'wheel',
      (e) => {
        e.preventDefault();
        zoomBy(Math.exp(-clamp(e.deltaY, -160, 160) * 0.002));
      },
      { passive: false },
    );
    stage.cancel = () => pointers.clear();
    on(context.d.el, 'keydown', (e) => {
      if (stage.pause || e.altKey || e.metaKey || e.ctrlKey || e.target.tagName === 'SELECT') return;
      const key = e.key;
      const move = {
        ArrowLeft: [-0.15, 0],
        ArrowRight: [0.15, 0],
        ArrowUp: [0, 0.09],
        ArrowDown: [0, -0.09],
      }[key];
      if (move) rotate(...move);
      else if (/^[0-8]$/.test(key)) select(Number(key));
      else if (key === '+' || key === '=') zoomBy(1.18);
      else if (key === '-') zoomBy(0.85);
      else if (key === ' ' && e.target === screen) play.click();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    select(0);
    stage.start((dt) => {
      if (running) {
        days += dt * speed;
        spin += dt * Math.sign(speed) * 0.155;
      }
      const w = stage.width,
        h = stage.height;
      const scale =
        zoom *
        (focus
          ? Math.min(w, h) / (focus === 6 ? 4.9 : 3.5)
          : Math.min(w / 38, h / (35 * Math.sin(tilt) + 4.4)));
      const view = { yaw, tilt, scale };
      const project = (id, x, z, r, spin, y = 0) => {
        const c = focus ? 1 : Math.cos(yaw),
          s = focus ? 0 : Math.sin(yaw);
        const depth = z * c - x * s;
        return {
          id,
          x,
          z,
          r,
          spin,
          depth,
          hovered: id === hovered,
          cx: w / 2 + scale * (x * c + z * s),
          cy: h / 2 + scale * (depth * Math.sin(tilt) - y * Math.cos(tilt)),
          screenR: r * scale,
        };
      };
      points = bodies.map((b, i) => {
        const angle = i ? b[6] - (TAU * days) / b[3] : 0;
        return project(
          i,
          focus ? 0 : b[4] * Math.cos(angle),
          focus ? 0 : b[4] * Math.sin(angle),
          focus ? 1 : b[5],
          initialAngle(i) + (focus ? yaw : 0) + spin * (i === 2 || i === 7 ? -1 : 1),
        );
      });
      const placed = [];
      const px = w / (stage.cssWidth || screen.clientWidth);
      for (const p of points) {
        const i = p.id;
        const marker = marks[i];
        const half = t(21, 32) * px;
        let labelY;
        if (!focus && i && (w / px >= 615 || i === hovered) && p.cx > half && p.cx < w - half) {
          for (const sign of [1, -1]) {
            const y = p.cy + sign * (p.screenR * 1.1 + 11 * px);
            if (y < 29 * px || y > h - 25 * px) continue;
            if (
              i !== hovered &&
              (placed.some((q) => Math.abs(q.y - y) < 17 * px && Math.abs(q.x - p.cx) < 2 * half) ||
                points.some(
                  (other) =>
                    other !== p &&
                    Math.hypot(Math.max(0, Math.abs(other.cx - p.cx) - half), other.cy - y) <
                      other.screenR + 7 * px,
                ))
            )
              continue;
            labelY = y;
            break;
          }
        }
        if (marker.hidden !== !labelY) marker.hidden = !labelY;
        if (labelY) {
          placed.push({ x: p.cx, y: labelY });
          marker.style.transform =
            'translate(-50%,-50%) translate(' + p.cx / px + 'px,' + labelY / px + 'px)';
          marker.classList.toggle('qs-lit', i === hovered);
        }
      }
      const earth = points[3],
        angle = (-days * TAU) / 27.3 + 0.38;
      const orbit = focus ? 1.52 : 0.94;
      const moon = project(
        1,
        earth.x + orbit * Math.cos(angle),
        earth.z + orbit * Math.sin(angle),
        0.15,
        spin,
        0.08,
      );
      if (stage.gl) renderer(points, view, focus, moon);
      else softSystem(stage, points, view, focus, moon);
      const clock = 'D ' + (days >= 0 ? '+' : '') + Math.trunc(days);
      if (clock !== elapsed.textContent) elapsed.textContent = clock;
      return running;
    });
  });
})();
