// Relic vignettes use existing blocked scenery and require no extra progress flags.
(() => {
  'use strict';
  const sites = {
    grove: {
      id: 'coast-1',
      kind: 'coast',
      x: 16,
      y: 5,
      relic: 'bell',
      label: ['铃桥', 'Chimes'],
      title: ['桥下回声', 'Echo Under the Bridge'],
      need: [
        '桥下的空铃在等一阵风。点亮林中的火盆，带风铃回来吧。',
        'Bring the Wind Bell from the forest braziers. The empty chime is waiting.',
      ],
    },
    ruins: {
      id: 'coast-2',
      kind: 'coast',
      x: 5,
      y: 6,
      relic: 'lens',
      label: ['观潮台', 'Tide pool'],
      title: ['沙上的月牙', 'Crescent in the Sand'],
      need: [
        '石伯曾在这儿洗过镜子。把遗迹里的石块推到菱纹上，带潮镜来看看。',
        'Flint once cleaned his lens here. Push both stones onto the diamond seals and return with the Tide Lens.',
      ],
    },
    summit: {
      id: 'coast-3',
      kind: 'coast',
      x: 20,
      y: 2,
      relic: 'feather',
      label: ['观星台', 'Stars'],
      title: ['云隙北星', 'North Through the Clouds'],
      need: [
        '这座星盘少了一枚指针。点亮山顶的火盆，带星羽来试一试。',
        'The brass dial is missing its needle. Light the summit braziers and bring the Star Plume.',
      ],
    },
  };
  const ink = '#14233d',
    light = '#fffacd',
    gold = '#ffbe42',
    W = 320,
    H = 164;
  const rect = (g, c, x, y, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function oval(g, c, x, y, a, b = a) {
    for (let i = -b; i <= b; i++) {
      const w = Math.floor(a * Math.sqrt(1 - (i * i) / (b * b)));
      rect(g, c, x - w, y + i, w * 2 + 1);
    }
  }
  function shine(g, x, y, size = 3, c = light) {
    rect(g, c, x - size, y, size * 2 + 1);
    rect(g, c, x, y - size, 1, size * 2 + 1);
    rect(g, '#ffffff', x - 1, y - 1, 3, 3);
  }
  function mark(g, obj, x, y, t, active, focus) {
    const r = (...a) => rect(g, ...a);
    const top = obj.relic === 'bell' ? y - 4 : y - 8;
    r(ink, x - 7, y + 2, 15, 5);
    r('#c48b44', x - 6, y + 3, 13, 3);
    r('#edcf76', x - 5, y + 3, 11);
    r(ink, x - 4, y - 8, 9, 11);
    r('#345675', x - 3, y - 8, 7, 10);
    for (const s of [-1, 1]) {
      r('#edad52', x + s * 5, y - 6, 2, 9);
      r(light, x + s * 5, y - 6, 1, 7);
    }
    if (active || focus) oval(g, '#fddb5e87', x, top, 10);
    Sprites.draw(g, obj.relic, x, top + Math.round(Math.sin(t * 2)), { shadow: false });
    if (focus || !t || t % 3 < 1) shine(g, x + 7, top - 5, 2, gold);
  }

  // Paint the miniature landscape just once per visit.
  function landscape(relic) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const r = (...v) => rect(g, ...v),
      o = (...v) => oval(g, ...v);
    let seed = 3623;
    const rnd = (n) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    };
    const forest = relic === 'bell',
      sea = relic === 'lens';
    const sky = g.createLinearGradient(0, 0, 0, H);
    const colors = forest
      ? ['#4394f7', '#b1f7fa', '#168e93']
      : sea
        ? ['#484693', '#ff8a73', '#ffdf80']
        : ['#101e50', '#524c99', '#fa927c'];
    colors.forEach((v, i) => sky.addColorStop(i * 0.5, v));
    r(sky, 0, 0, W, H);
    if (!forest) {
      for (let n = 0; n < 125; n++) r('#fffeed', rnd(W), rnd(86));
      o('#ffe3a1', 25, 29, 13);
      o(sea ? '#7955a2' : '#283570', 30, 24, 12);
    }
    for (let j = 0; j < 3; j++) {
      for (let x = 0; x < W; x += 2) {
        const y =
          78 + j * 21 + Math.round(12 * Math.cos(x / 18 + j) + 16 * Math.sin(x / 48 + j * 4)) + rnd(3);
        const hue = (forest ? ['#629ec2', '#257791', '#1c5b75'] : ['#70619f', '#393a74', '#182c59'])[j];
        r(hue, x, y, 2, H - y);
        if (!forest && j === 1) r('#c2acf5', x, y, 2, 2 + rnd(6));
      }
    }
    if (forest || sea) {
      r(sea ? '#184379' : '#0f7994', 0, 83, W, 90);
      for (let n = 0; n < 550; n++) {
        const x = rnd(W),
          y = 83 + rnd(80);
        r(sea ? (n % 3 ? '#4685a9' : '#255575') : n % 2 ? '#23b5ae' : '#2486a8', x, y, 3 + rnd(20));
        if (Math.abs(40 - x) < 2 + rnd(28)) r(sea ? '#ffce70' : '#cfffff', x, y, rnd(11) + 1);
      }
    }
    function foliage(x, y, w) {
      for (let j = 0; j < 11; j++) {
        const a = x + rnd(w) - Math.floor(w / 2),
          b = y + rnd(19) - 9;
        const p = 12 + rnd(10);
        const colors = forest
          ? ['#173b47', '#117560', '#48af48', '#b4dd53']
          : ['#172145', '#2d396a', '#4b5289', '#ca779a'];
        for (let i = 0; i < 4; i++) o(colors[i], a + i, b - i * 3, p - i * 2, 13 - i * 2);
      }
    }
    if (forest) {
      for (const x of [18, 302]) {
        r('#41243c', x - 8, 0, 16, 140);
        r('#843d32', x - 6, 0, 8, 132);
        foliage(x, 8, 116);
        foliage(x, 32, 56);
      }
      for (let x = 0; x < W; x += 11) {
        const y = 90 + Math.round(9 * Math.cos((x - 160) / 102));
        r(ink, x, y, 11, 17);
        r('#a34b31', x, y + 1, 10, 11);
        r('#e29742', x, y + 2, 9, 6);
        r('#ffd07b', x, y + 1, 9);
        r('#aa5b37', x + 2, y + 4, 6);
      }
      for (const x of [55, 160, 265]) {
        r(ink, x - 6, 67, 13, 43);
        r('#89422c', x - 5, 68, 10, 39);
        r('#eb994c', x - 3, 70, 4, 35);
        r(ink, x - 8, 65, 17, 6);
        r('#ffd373', x - 7, 65, 15, 3);
        r('#fdca7a', x - 6, 81, 13, 3);
        r('#fffbca', x - 6, 80, 13);
      }
      for (let x = 0; x < W; x++) {
        const y = 74 + Math.round(12 * Math.abs(Math.sin(((x - 55) * Math.PI) / 105)));
        r(ink, x, y, 1, 4);
        r('#ffd488', x, y + 1, 1, 2);
      }
      foliage(6, 143, 70);
      foliage(307, 151, 64);
    } else if (sea) {
      // A curved spit of gold, matching the salt mark in Flint's letter.
      o(ink, 160, 83, 79);
      o('#fbb753', 160, 83, 76);
      o('#fff6ac', 157, 80, 73);
      o(ink, 160, 83, 72);
      o('#2a7d9e', 160, 83, 69);
      for (let dy = -67; dy <= 67; dy += 2) {
        const half = Math.floor(Math.sqrt(67 * 67 - dy * dy));
        r(dy < -22 ? '#2055a4' : dy < 22 ? '#017eb1' : '#19b8bc', 160 - half, 83 + dy, half * 2 + 1, 2);
      }
      for (let i = 0; i < 165; i++) {
        const x = 100 + rnd(117),
          y = 23 + rnd(117);
        if (Math.hypot(x - 160, y - 83) < 60) r('#87e7ed98', x, y, 2 + rnd(8));
      }
      for (const [color, edge] of [
        ['#acffeb', 4],
        ['#e69646', 2],
        ['#ffe990', 0],
      ]) {
        for (let i = 0; i <= 96; i++) {
          const a = -2.32 + i * 0.048;
          const x = 145 + 37 * Math.cos(a),
            y = 80 + 39 * Math.sin(a),
            w = 1 + Math.round(6 * Math.cos(a * 0.64));
          o(color, x, y, w + edge);
        }
      }
      for (let i = 0; i < 65; i++) {
        const a = -1.9 + i * 0.061;
        r(i % 2 ? '#ffbd4b' : '#fffece', 143 + 37 * Math.cos(a) + rnd(5), 79 + 39 * Math.sin(a) + rnd(4), 2);
      }
      for (let i = 0; i < 42; i++) {
        const a = -2.2 + i * 0.11;
        r(light, 145 + 53 * Math.cos(a), 80 + 53 * Math.sin(a), 2, 2);
      }
      for (const x of [79, 241]) {
        o(ink, x, 83, 7);
        o(gold, x, 83, 5);
        o('#d17e2d', x, 83, 2);
      }
    } else {
      for (let j = 0; j < 19; j++) {
        const x = rnd(W),
          y = 91 + rnd(39);
        for (let i = 0; i < 3; i++) o(['#c193ca', '#9d83c7', '#7979ba'][i], x, y + 4 * i, 15 + rnd(16), 8);
      }
      for (let n = 0; n < 8; n++) {
        const x = rnd(66);
        foliage(n % 2 ? x : W - x, 152 + rnd(22), 14);
      }
      o(ink, 160, 150, 50, 15);
      o('#de9153', 160, 149, 47, 13);
      o('#ffd68c', 160, 147, 46, 12);
      o('#29507c', 160, 146, 43, 10);
      o('#27a7bf', 160, 145, 32, 7);
      for (let x = 126; x < 195; x += 7) r(light, x, 145, 3, 1);
    }
    return c;
  }
  function open(o, ready) {
    if (!window.site) return;
    const { t, motion, chime } = site;
    const bell = o.relic === 'bell',
      lens = o.relic === 'lens';
    const d = site.open(t(...o.title), 'spark', 'small coast-view');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', t(...o.title));
    canvas.width = W;
    canvas.height = H;
    Object.assign(canvas.style, {
      width: '100%',
      display: 'block',
      imageRendering: 'pixelated',
      webkitTapHighlightColor: 'transparent',
      touchAction: 'none',
      cursor: 'pointer',
      border: '2px solid #14233d',
    });
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const hint = document.createElement('p');
    hint.setAttribute('role', 'status');
    Object.assign(hint.style, { fontWeight: 'bold', marginTop: '12px', lineHeight: '1.55' });
    const bar = document.createElement('div');
    bar.className = 'hint-nav';
    Object.assign(bar.style, { justifyContent: 'center', gap: '9px', flexWrap: 'wrap' });
    d.body.append(canvas, hint, bar);
    const art = landscape(o.relic);
    const target = Math.floor(Math.random() * (bell ? 3 : 5));
    const birds = [
      [55, 54],
      [160, 54],
      [265, 54],
    ];
    const stars = [
      [45, 65],
      [103, 29],
      [160, 18],
      [222, 32],
      [278, 64],
    ];
    const prompts = {
      bell: t(
        '桥下的风铃好久没响过了。轻敲一下，听听谁会回答。',
        'Ring the chime under the bridge. Who will answer?',
      ),
      lens: t(
        '潮镜蒙上了雾。用手指或鼠标轻擦镜面，找出那弯沙洲。',
        'Rub the mist off the Tide Lens to find the sandbar.',
      ),
      feather: t(
        '云把北星藏进了星群。星羽的红尖从不骗人，它指着哪颗星？',
        'Which star is north? Follow the red tip of the Star Plume.',
      ),
    };
    let won = false,
      rung = false,
      paused = false,
      frame = 0,
      started = performance.now(),
      hover = -1;
    const fog = [];
    for (let y = 19; y < 151; y += 8)
      for (let x = 96; x <= 224; x += 8) if (Math.hypot(x - 160, y - 83) < 68) fog.push({ x, y, wet: true });
    const r = (...a) => rect(g, ...a);
    const token = document.createElement('canvas');
    token.width = token.height = 24;
    Sprites.draw(token.getContext('2d'), o.relic, 12, 12, { shadow: false });
    function paint() {
      const phase = motion() ? (performance.now() - started) / 1000 : 0;
      g.drawImage(art, 0, 0);
      if (bell) {
        const shift = Math.round(Math.sin(phase * 2) * 3);
        r(ink, 160, 107, 2, 16);
        g.drawImage(token, 137 + shift, 107, 48, 48);
        birds.forEach(([x, base], i) => {
          const chosen = i === target && rung;
          const y = base + (chosen ? Math.round(Math.sin(phase * 5) * 3) : 0);
          oval(g, ink, x, y + 4, 10, 6);
          oval(g, ['#f48534', '#58babc', '#f96771'][i], x, y + 3, 8, 5);
          oval(g, ink, x + 4, y - 3, 7, 7);
          oval(g, ['#fad458', '#86efe1', '#f899a0'][i], x + 4, y - 3, 6);
          r(ink, x + 6, y - 5, 2, 3);
          r('#fff4c5', x + 6, y - 5);
          r(gold, x + 10, y - 2, 5, 2);
          r(ink, x - 11, y + 1, 6, 2);
          r(light, x - 2, y + 4, 7, 3);
          if (chosen) {
            for (let k = 0; k < 3; k++) r(k === 1 ? light : gold, x + 17 + 3 * k, y - 6 + k, 2, 2 + 2 * k);
            r(ink, x + 13, y - 22, 3, 12);
            r(ink, x + 15, y - 22, 5, 3);
            oval(g, ink, x + 10, y - 10, 4, 2);
            r(gold, x + 14, y - 21, 1, 10);
            r(gold, x + 15, y - 21, 4);
            oval(g, gold, x + 10, y - 10, 3, 1);
          }
          if (i === hover || (chosen && won)) shine(g, x - 13, y - 9, 4);
        });
      } else if (lens) {
        for (const q of fog)
          if (q.wet) {
            r('#afdfe8', q.x - 4, q.y - 4, 8, 8);
            if ((q.x + q.y) % 5 === 0) r('#ecffffbb', q.x - 2, q.y - 1, 3, 2);
          }
        if (won) shine(g, 196, 80, 4);
      } else {
        const [sx, sy] = stars[target];
        for (let j = 0; j < 5; j++) {
          const [x, y] = stars[j];
          oval(g, '#9cbffc67', x, y, 10);
          oval(g, '#14254a', x, y, 7);
          shine(
            g,
            x,
            y,
            5 + Math.round(1.3 * Math.sin(3 * phase + j)),
            j === hover || (won && j === target) ? gold : light,
          );
          if (won && j === target) shine(g, x + 10, y - 9, 2);
        }
        const angle = Math.atan2(sy - 145, sx - 160);
        for (let j = 0; j < 52; j++) {
          const x = 160 + Math.cos(angle) * j,
            y = 145 + Math.sin(angle) * j;
          const w = Math.round(7 * Math.sin((Math.PI * j) / 51));
          for (let i = -w - 1; i <= w + 1; i++) {
            const c =
              Math.abs(i) > w
                ? ink
                : j > 41
                  ? '#ff6148'
                  : i === 0
                    ? '#faaf44'
                    : i > 0
                      ? '#60d8da'
                      : '#fffacd';
            r(c, x + Math.sin(angle) * i, y - Math.cos(angle) * i, 2, 2);
          }
        }
        oval(g, ink, 160, 145, 4);
        oval(g, gold, 160, 145, 2);
      }
      if (won)
        for (let i = 0; i < 17; i++) {
          const y = 150 - ((i * 19 + phase * 23) % 136);
          shine(g, 21 + ((i * 89) % 279), y, 1 + (i % 2));
        }
    }
    function add(label, act, primary = false) {
      const b = document.createElement('button');
      b.className = 'mini' + (primary ? ' gold' : '');
      b.textContent = label;
      b.onclick = act;
      bar.append(b);
      return b;
    }
    function finish() {
      if (won) return;
      won = true;
      hint.textContent = bell
        ? t(
            '它只会唱短短两声。大船的回音落下，最小的船就听见了。',
            'Two little notes, just enough for the smallest boat to hear between the horns.',
          )
        : lens
          ? t(
              '看清了！白浪绕过月牙，和石伯信上那道盐痕一模一样。',
              'The wake curves around the crescent, just like the salt stain on Flint’s letter.',
            )
          : t(
              '羽尖和北星连成了一线。云底下的十三张帆，现在都有方向了。',
              'Feather and star form a line. Thirteen sails have a bearing again.',
            );
      bar.replaceChildren();
      add(t('回到岛上', 'Return'), d.close, true).focus({ preventScroll: true });
      paint();
      chime('win');
      window.IslandTrips?.award(o.id);
      sync();
    }
    function clearFog(x, y) {
      if (won || !ready) return;
      for (const q of fog) if (Math.hypot(x - q.x, y - q.y) < 34) q.wet = false;
      if (fog.filter((q) => q.wet).length < 0.22 * fog.length) {
        for (const q of fog) q.wet = false;
        finish();
      } else paint();
    }
    function wipe() {
      const next = fog.find((q) => q.wet);
      if (next) clearFog(next.x + 12, next.y + 10);
    }
    function choose(i) {
      if (!ready || won) return;
      if (bell && !rung) {
        rung = true;
        chime(555);
        controls();
        paint();
        return;
      }
      if (i === target) return finish();
      hint.textContent = bell
        ? t('再看看哪只鸟的喙边冒出了音符。', 'Look for a note beside the singing bird.')
        : t('看看红色的羽尖朝向哪里。', 'Check which way the red tip points.');
      chime(282);
    }
    function controls() {
      bar.replaceChildren();
      hint.textContent = ready ? prompts[o.relic] : t(...o.need);
      if (!ready) {
        add(t('下次再来', 'Come back later'), d.close, true);
        return;
      }
      if (lens) {
        add(t('擦拭镜面', 'Wipe lens'), wipe, true);
        return;
      }
      if (bell && !rung) {
        add(t('敲桥铃', 'Ring chime'), () => choose(-1), true);
        return;
      }
      if (bell)
        hint.textContent = t('是谁应了你的铃声？点一下那只林鸟。', 'Which bird answered your chime? Tap it.');
      const options = bell
        ? [t('左', 'Left'), t('中', 'Middle'), t('右', 'Right')]
        : ['1', '2', '3', '4', '5'];
      for (let i = 0; i < options.length; i++) {
        const b = add(options[i], () => choose(i));
        b.onfocus = () => {
          hover = i;
          paint();
        };
        b.onblur = () => {
          hover = -1;
          paint();
        };
        b.setAttribute('aria-label', options[i] + (i === target ? t('，有回应', ' · responding') : ''));
      }
    }
    function use(e) {
      if (!ready || won || paused || e.button > 0) return;
      const box = canvas.getBoundingClientRect(),
        x = ((e.clientX - box.left) * W) / box.width,
        y = ((e.clientY - box.top) * H) / box.height;
      if (lens) {
        clearFog(x, y);
        return;
      }
      if (bell && !rung) {
        if (Math.hypot(x - 160, y - 130) < 32) choose(-1);
        return;
      }
      const idx = (bell ? birds : stars).findIndex(([a, b]) => Math.hypot(x - a, y - b) < 24);
      if (idx >= 0) choose(idx);
    }
    canvas.onpointerdown = (e) => {
      if (lens) canvas.setPointerCapture(e.pointerId);
      use(e);
    };
    canvas.onpointermove = (e) => {
      if (lens && canvas.hasPointerCapture(e.pointerId)) use(e);
    };
    function loop() {
      if (paused || !motion()) return;
      paint();
      frame = requestAnimationFrame(loop);
    }
    d.pause = (flag) => {
      paused = flag;
      sync();
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      cancelAnimationFrame(frame);
      if (paused) return;
      paint();
      if (motion() && (!lens || won)) frame = requestAnimationFrame(loop);
    }
    d.destroy = () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', sync);
    };
    reduced.addEventListener('change', sync);
    controls();
    sync();
  }
  // Small signs of the voyage stay in Bellport after each return.
  function signs(g, bag, t) {
    if (bag.bell) {
      const dx = Math.round(Math.sin(t * 2.2) * 2);
      rect(g, ink, 211, 112, 1, 8);
      Sprites.draw(g, 'bell', 211 + dx, 121, { shadow: false });
      if (dx && Math.cos(t * 2.2) > 0) shine(g, 220, 119, 2, gold);
    }
    if (bag.lens) {
      for (let j = 0; j < 25; j++) {
        const a = -2 + j / 6;
        const x = 87 + 17 * Math.cos(a),
          y = 264 + 9 * Math.sin(a);
        rect(g, '#6cfcff', x - 2, y + 1, 5);
        rect(g, j % 3 ? light : gold, x - 1, y, 3);
        if (Math.floor(t * 9) % 25 === j) shine(g, x + 3, y, 2);
      }
    }
    if (bag.feather) {
      rect(g, ink, 370, 63, 17, 2);
      rect(g, ink, 383, 53, 2, 18);
      rect(g, gold, 383, 54, 1, 15);
      g.save();
      g.translate(384, 53);
      g.rotate(-Math.PI / 4);
      Sprites.draw(g, 'feather', 0, 0, { shadow: false });
      g.restore();
      shine(g, 384, 41, 2 + Math.round(Math.sin(t * 2)), gold);
    }
  }
  function lunchbox(g, x, y, t, progress) {
    g.save();
    g.translate(x, y);
    const r = (...args) => rect(g, ...args);
    const bob = Math.round(Math.sin(t * 3));
    for (let n = 0; n < 4; n++) {
      const shift = Math.round(2 * Math.sin(n + t * 2));
      r(n % 2 ? '#37c3f3' : '#b9fcff', -9 + shift + n, 5 + n * 2, 17 - 3 * n);
    }
    if (progress > 0 && progress < 1) {
      const side = progress < 0.5 ? -1 : 1;
      for (let k = 1; k <= 6; k++) r(light, side * (6 + 3 * k), 3 + bob + (k % 3), 2);
    }
    g.translate(0, bob);
    r(ink, -9, -2, 19, 5);
    r(ink, -7, 3, 15, 2);
    r('#e44a39', -8, -1, 17, 3);
    r('#ffd679', -7, -1, 14, 1);
    r('#9c302c', -6, 2, 13, 2);
    r(light, -2, 0, 4, 3);
    r(ink, -1, 1, 2);
    r(ink, -1, -14, 2, 13);
    for (let i = 0; i < 10; i++) {
      const w = 1 + Math.floor(i * 0.78);
      r(ink, 1, -13 + i, w + 1);
      r('#197fdb', 1, -13 + i, w);
      r('#53efff', 1, -13 + i, Math.ceil(w * 0.6));
    }
    shine(g, 4, -10, Math.round(2 + Math.sin(t * 4)), '#cffffc');
    g.restore();
  }
  window.Coast = { sites, mark, open, signs, lunchbox };
})();
