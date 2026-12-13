// Frostpine: a downhill run, a thermal pool, and a quiet night behind the telescope.
(() => {
  'use strict';
  window.IslandTrips.register('snow', (api) => {
    const { t, award, has, read, write } = api;
    const { Deck, draw, canvas, mix, clamp, seeded, ink, white, gold } = window.TripSkies;
    const ui = new Deck(
      api,
      t(
        '雪道，温泉与星空。方向键选择，空格确认。',
        'Snow trail, springs and stars. Arrows to move, Space to act.',
      ),
    );
    const data = read({}) || {};
    let night =
      typeof data.night === 'boolean' ? data.night : document.documentElement.dataset.sky === 'night';
    let best = Number.isFinite(data.best) ? clamp(Math.round(data.best), 0, 7) : 0;
    let landed = !!data.landed,
      rested = !!data.rested,
      taken = !!data.taken;
    let mode = landed ? 'village' : 'ready',
      paused = false;
    let world, grounds, profile;
    let meter = 0,
      lane = 0,
      aim = 0,
      score = 0,
      next = 0,
      missed = false;
    let dial = 0,
      angles = [4, 2, 3];
    const gates = [0, -1, 1, 0, 1, -1, 1];
    const progress = ui.stat(t('旗门', 'Gates'));
    const record = ui.stat(t('最好', 'Best'));
    const weather = ui.key(ui.menu, '', () => {
      night = !night;
      save();
      build();
      panel();
    });
    const switcher = ui.key(ui.menu, '', () => {
      if (mode === 'ski') {
        paused = !paused;
        panel();
        return;
      }
      if (mode === 'align' || mode === 'photo' || mode === 'bath') {
        set('village');
        return;
      }
      set(landed && mode === 'ready' ? 'village' : 'ready');
    });
    const left = ui.key(ui.actions, t('向左', 'Left'), () => move(-1), 'qh-steer');
    const right = ui.key(ui.actions, t('向右', 'Right'), () => move(1), 'qh-steer');
    const main = ui.key(ui.actions, '', primary, 'qh-primary');
    const extra = ui.key(ui.actions, '', secondary);
    const starKeys = [0, 1, 2].map((i) => ui.key(ui.actions, '', () => rotate(i), 'qh-star-key'));
    const pool = ui.spot('spring', t('雪中温泉', 'Springs'), bath);
    const dome = ui.spot('scope', t('观测台', 'Observatory'), observe);
    function save() {
      write({ night, best, landed, rested, taken });
    }
    function get(n) {
      if (!has('snow-' + n)) award('snow-' + n);
    }
    function set(to) {
      mode = to;
      paused = false;
      ui.flash('');
      if (to === 'ski') {
        meter = 0;
        lane = 0;
        aim = 0;
        score = 0;
        next = 0;
        missed = false;
      }
      panel();
      ui.canvas.focus({ preventScroll: true });
    }
    function bath() {
      if (!landed) return;
      rested = true;
      save();
      set('bath');
      get(2);
    }
    function observe() {
      if (!landed) return;
      if (!night) {
        night = true;
        build();
        save();
      }
      if (!taken) {
        angles = [4, 2, 3];
        dial = 0;
      }
      set(taken ? 'photo' : 'align');
    }
    const aligned = () => angles.every((x) => x === 0);
    function rotate(i) {
      if (mode !== 'align' || angles[i] === 0) return;
      dial = i;
      angles[i] = (angles[i] + 1) % 6;
      if (!angles[i]) dial = angles.findIndex((x) => x !== 0);
      panel();
    }
    function capture() {
      if (!aligned()) return;
      taken = true;
      save();
      set('photo');
      get(3);
    }
    function primary() {
      switch (mode) {
        case 'ready':
          set('ski');
          break;
        case 'ski':
          if (paused) {
            paused = false;
            panel();
          } else if (!ui.anim) gate();
          break;
        case 'village':
          bath();
          break;
        case 'bath':
          observe();
          break;
        case 'align':
          capture();
          break;
        case 'photo':
          postcard();
          break;
      }
    }
    function secondary() {
      if (mode === 'village') observe();
      else if (mode === 'photo' || mode === 'bath') set('village');
      else if (mode === 'align') {
        angles = [4, 2, 3];
        dial = 0;
        panel();
      } else if (mode === 'ski' && paused) set('ready');
      else set('ski');
    }
    function panel() {
      const running = mode === 'ski',
        puzzle = mode === 'align',
        village = mode === 'village';
      progress(score + '/7');
      record(best + '/7');
      pool.hidden = dome.hidden = !village;
      pool.classList.toggle('qh-lit', rested);
      dome.classList.toggle('qh-lit', taken);
      switcher.hidden = mode === 'ready' && !landed;
      switcher.textContent = running
        ? paused
          ? t('继续', 'Resume')
          : t('暂停', 'Pause')
        : village
          ? t('回雪道', 'Ski again')
          : t('回村', 'Village');
      weather.hidden = puzzle || mode === 'photo';
      weather.textContent = night ? t('看日出', 'Daylight') : t('看极光', 'Nightfall');
      left.hidden = right.hidden = !running || paused;
      main.hidden = running && !paused && ui.anim;
      main.disabled = puzzle && !aligned();
      extra.hidden = mode === 'ready' || (running && !paused);
      starKeys.forEach((button, i) => {
        button.hidden = !puzzle;
        button.textContent = ['I', 'II', 'III'][i] + ' · ' + ((6 - angles[i]) % 6);
        button.setAttribute('aria-pressed', String(!angles[i]));
        button.setAttribute(
          'aria-label',
          t(
            '第' + (i + 1) + '颗星，还差' + ((6 - angles[i]) % 6) + '格',
            'Star ' + (i + 1) + ', ' + ((6 - angles[i]) % 6) + ' steps left',
          ),
        );
      });
      if (mode === 'ready') {
        main.textContent = t('出发滑雪', 'Start run');
        ui.say(
          t('滑过三道旗门，就能带走雪松别针。', 'Pass three gates in one run for the Pine Pin.'),
          ui.anim
            ? t(
                '点击雪道选方向，或用左右键。山脚有温泉。',
                'Tap a lane or steer with arrows. A hot spring awaits below.',
              )
            : t(
                '逐门滑行。选好方向，按空格或滑行通过。',
                'One gate at a time. Choose a lane and press Glide or Space.',
              ),
        );
      } else if (running) {
        main.textContent = paused ? t('继续滑行', 'Resume') : t('滑行', 'Glide');
        extra.textContent = t('重新出发', 'Restart');
        const laneNames = [t('左', 'Left'), t('中', 'Center'), t('右', 'Right')];
        ui.say(
          paused
            ? t('雪道已暂停。', 'Run paused.')
            : t(
                '旗门在' + laneNames[gates[next] + 1] + '道 · 你在' + laneNames[aim + 1] + '道',
                'Next gate: ' + laneNames[gates[next] + 1] + ' · Your lane: ' + laneNames[aim + 1],
              ),
          paused
            ? t('按空格继续。', 'Space to resume.')
            : ui.anim
              ? t('左右换道，穿过两面红旗之间。', 'Steer between the two red flags.')
              : t('点雪道选道，再按滑行。', 'Tap a lane, then Glide.'),
        );
      } else if (village) {
        main.textContent = t('泡温泉', 'Hot spring');
        extra.textContent = t('观测极光', 'Observe');
        ui.say(
          next === 7
            ? t(
                '抵达雪谷！七座旗门穿过了 ' + score + ' 座。',
                'Snowvale! You cleared ' + score + ' of seven gates.',
              )
            : t('雪谷到了。木桥边的温泉正冒着热气。', 'Snowvale. Steam rises beside the old wooden bridge.'),
          t('点温泉休息，或去山上的观测台。', 'Visit the spring or climb to the observatory.'),
        );
      } else if (mode === 'bath') {
        main.textContent = t('去观测台', 'Observatory');
        extra.textContent = t('回村', 'Village');
        ui.say(
          t(
            '信使把冻僵的脚爪浸进热水，一颗温泉石滚到了脚边。',
            'Quetzal dips chilly toes in the pool. A smooth, warm pebble rolls over.',
          ),
          t('雪落到水里，连一声响也没有。', 'Snow falls on the water without a sound.'),
        );
      } else if (puzzle) {
        main.textContent = t('拍下极光', 'Take photo');
        extra.textContent = t('重置', 'Reset');
        ui.say(
          aligned()
            ? t('三颗星都对齐了。按下快门！', 'All three stars aligned. Take the shot!')
            : t(
                '把三颗星送进金框。按数字 1、2、3 或点星轨。',
                'Guide stars to the gold frames. Tap an orbit or press 1, 2, 3.',
              ),
          t('每次前进一格，按钮数字是剩余步数。', 'Each tap moves one step. Buttons show steps left.'),
        );
      } else {
        main.textContent = t('保存照片', 'Save photo');
        extra.textContent = t('回村', 'Village');
        ui.say(
          t('北方的天空给你寄了一封绿色的信。', 'A letter in green, sent by the northern sky.'),
          t('极光底片 · 雪谷观测台', 'Aurora Film · Snowvale Observatory'),
        );
      }
      ui.actions.classList.toggle('qh-align', puzzle);
      ui.request();
    }

    function mountain(w, h) {
      const c = canvas(w, h),
        a = draw(c),
        { rect, dot, line, oval } = a,
        r = seeded(797);
      const horizon = Math.round(h * 0.474);
      const shades = night
        ? ['#071437', '#142d68', '#356192', '#71c7cb']
        : ['#12559e', '#359ee0', '#b3eef9', '#fff0c3'];
      a.gradient(0, horizon, [
        [0, shades[0]],
        [0.42, shades[1]],
        [0.8, shades[2]],
        [1, shades[3]],
      ]);
      if (night) {
        for (let j = 0; j < 195; j++) {
          const x = r(w),
            y = r(horizon);
          if (j % 14) dot(x, y, white);
          else a.star(x, y, 1, '#bbefff');
        }
        // Three hanging curtains of light. Columns vary in height and tint.
        for (let n = 0; n < 3; n++) {
          for (let x = 0; x < w; x++) {
            const y = Math.floor(
              h * (0.135 + n * 0.053) + Math.sin(x * 0.028 + n) * 16 + Math.sin(x * 0.047) * 6,
            );
            const len = 44 + r(22) + Math.floor(12 * Math.sin(x * 0.17));
            const col = n === 0 ? '#99e6ff' : n === 1 ? '#42ffbd' : '#ad93ff';
            for (let j = 0; j < 10; j++) {
              a.g.globalAlpha = (1 - j * 0.1) * (0.48 + Math.sin(x * 0.27) * 0.13);
              rect(x, y - Math.floor((j * len) / 10), 1, Math.ceil(len / 10), col);
            }
            a.g.globalAlpha = 1;
          }
        }
      } else {
        for (let j = 0; j < 28; j++) {
          const x = r(w),
            y = r(horizon * 0.67);
          a.g.globalAlpha = 0.41;
          rect(x, y, r(32) + 14, 1, white);
          if (j % 3 === 0) oval(x + 8, y - 2, 16, 3, white);
        }
        a.g.globalAlpha = 1;
      }
      const sx = w * 0.76,
        sy = h * 0.13;
      a.shine(sx, sy, 28, night ? '#a9f5ff' : '#fffaab', 0.64);
      oval(sx, sy, 12, 12, night ? '#feffd7' : '#fff9da');
      if (night) oval(sx + 4, sy - 4, 10, 10, '#2a6e97');
      const peaks = night
        ? ['#0b214f', '#20396a', '#36588b', '#6a94c1', '#a2d5de']
        : ['#345499', '#5683bd', '#7cb2dc', '#bbddfa', '#fffdf6'];
      // Ridgelines emerge from behind one another. White spurs run down the lit face.
      for (let j = 0; j < 3; j++) {
        const base = horizon - j * 2,
          amp = h * (0.155 + j * 0.035);
        for (let x = 0; x < w; x++) {
          const k = x / w;
          const z = Math.sin(x * 0.21 + j) * 2 + Math.sin(x * 0.65) * 1.1 + r(2);
          const rise =
            j === 1
              ? 1.18 - Math.abs(k - 0.38) * 3.8
              : Math.abs(Math.sin(k * 8 + j * 0.8)) * (0.45 + j * 0.18);
          const tall = Math.max(0, Math.floor(amp * (rise + 0.22 * Math.sin(x * 0.042 + j)) + z));
          if (!tall) continue;
          const top = base - tall;
          rect(x, top, 1, horizon - top, peaks[Math.max(0, 2 - j)]);
          const light = Math.cos(x * 0.12) * 0.4 + Math.sin(x * 0.057 + j);
          const snow = Math.floor(tall * (0.27 + light * 0.12 + r(5) * 0.012));
          for (let v = 0; v < tall; v++) {
            const vein =
              Math.sin((x + v * 0.76) * 0.18 + j + top * 0.012) + Math.cos((x + v * 0.78) * 0.66) * 0.27;
            const tint = v < snow + vein * 5 ? (vein > 0.49 ? 3 : 4) : vein > 0.64 ? 1 : vein < -0.46 ? 3 : 2;
            dot(x, top + v, peaks[tint]);
          }
        }
      }
      const wood = night ? ['#274572', '#1b355c', '#0a2345'] : ['#649cbc', '#407fa0', '#2b617c'];
      for (let j = 0; j < 3; j++)
        for (let x = 0; x < w; x += 2) {
          const hh = Math.floor(
            4 + 5 * (1 + Math.sin(x * 0.037 + j)) + r(5) + Math.pow(Math.abs(x / w - 0.5), 2) * 55,
          );
          const y = horizon - hh + j * 3;
          rect(x, y, 2, hh, wood[j]);
          if (!r(3)) line(x, y - 4, x - 1, y + 2, wood[j]);
        }
      return { c, horizon };
    }
    function pine(a, x, y, h) {
      const { rect, oval } = a,
        tree = night
          ? ['#081632', '#0b2548', '#1e4763', '#4d86ad', '#bcddff']
          : ['#152b48', '#154460', '#19666d', '#9fcdef', '#f9ffff'];
      h = Math.round(h);
      oval(x + h * 0.09, y, Math.round(h * 0.23), Math.round(h * 0.045), '#1a3e713d');
      rect(x - h * 0.04, y - h, Math.max(1, h * 0.08), h, tree[0]);
      for (let i = 0; i < 5; i++) {
        const base = Math.floor(h * (0.32 + i * 0.14)),
          span = h * (0.095 + i * 0.04);
        for (let j = 0; j < h * 0.28; j++) {
          const w = Math.round((span * j) / (h * 0.28));
          const Y = y - h + base - h * 0.28 + j;
          rect(x - w, Y, 2 * w + 1, 1, tree[0]);
          rect(x - w, Y, Math.floor(1.36 * w) + 1, 1, tree[2]);
          if (j < h * 0.165) {
            rect(x - w, Y, w * 2 + 1, 1, tree[3]);
            rect(x - w, Y, w + 1, 1, tree[4]);
          }
        }
      }
    }
    function house(a, x, y, s) {
      const { rect, oval, dot, line, g } = a;
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.scale(s, s);
      oval(1, 2, 30, 5, '#16386656');
      rect(-23, -25, 50, 26, ink);
      rect(-22, -24, 46, 22, '#93462e');
      for (let j = -23; j < 0; j += 4) rect(-21, j, 45, 1, '#c06c3b');
      rect(11, -43, 7, 19, ink);
      rect(12, -42, 4, 18, '#bc7864');
      rect(9, -45, 10, 4, white);
      for (let j = 0; j < 21; j++) {
        const X = -6 - j;
        rect(X, -43 + j, 12 + j * 2, 1, '#672d3f');
        rect(X + 1, -43 + j, 2 * j, 1, '#b05d3a');
        rect(X, -43 + j, 5, 1, white);
        rect(-6 + j, -43 + j, 14, 1, night ? '#79a6d0' : '#c7effe');
        rect(-6 + j, -43 + j, 5, 1, white);
      }
      for (let i = -1; i <= 1; i++) {
        const X = i * 15;
        rect(X - 5, -17, 11, 10, ink);
        rect(X - 4, -16, 9, 8, '#ffab37');
        rect(X - 4, -16, 4, 7, white);
        rect(X, -16, 1, 8, '#81382f');
        rect(X - 4, -13, 9, 1, '#8f4d33');
        a.shine(X, -11, 10, '#ff8e20', night ? 0.62 : 0.2);
      }
      rect(-9, -33, 7, 7, ink);
      rect(-8, -32, 5, 5, gold);
      rect(-24, -2, 51, 3, white);
      rect(-22, -24, 47, 2, ink);
      rect(-23, -24, 49, 1, white);
      rect(8, -16, 10, 15, ink);
      rect(9, -15, 8, 13, '#4f333a');
      rect(10, -14, 6, 5, gold);
      for (const x of [-21, -8, 5]) rect(x, -5, 9, 2, '#ffc46b');
      g.restore();
    }
    function village(w, h) {
      const c = canvas(w, h),
        a = draw(c),
        { rect, oval, line } = a,
        r = seeded(228);
      a.g.drawImage(world.c, 0, 0);
      const top = world.horizon;
      const snow = night ? ['#4d73a3', '#6286bb', '#9bc6e2'] : ['#8abbe0', '#d7eeff', '#fffef9'];
      a.gradient(top, h, [
        [0, snow[0]],
        [0.39, snow[1]],
        [1, snow[2]],
      ]);
      for (let j = 0; j < 175; j++) rect(r(w), top + r(h - top), 3 + r(19), 1, snow[2]);
      for (let i = 0; i < 35; i++) pine(a, r(w), top + r(24), 22 + r(34));
      const ox = Math.round(w * 0.76),
        oy = Math.round(h * 0.62);
      const px = Math.round(w * 0.247),
        py = Math.round(h * 0.79);
      for (let x = 21; x < ox - 49; x += 39) house(a, x, top + r(8) + 16, 0.7);
      for (let x = 6; x < ox - 50; x += 52) {
        pine(a, x, top + 30, 28 + r(18));
        if (x > 17 && x < ox - 84) house(a, x + 10, top + 40, 0.97);
      }
      for (let x = 14; x < ox - 21; x += 11) {
        rect(x, top + 43, 3, 7, '#623542');
        rect(x, top + 42, 3, 2, white);
        rect(x, top + 45, 12, 2, '#8e6054');
        rect(x, top + 44, 12, 1, white);
      }
      house(a, ox - 40, oy, 0.88);
      rect(ox - 22, oy - 26, 45, 27, ink);
      rect(ox - 20, oy - 25, 41, 24, '#b68270');
      oval(ox, oy - 30, 24, 22, ink);
      oval(ox, oy - 31, 22, 20, '#3078a3');
      oval(ox - 6, oy - 36, 13, 13, '#6ccbd1');
      for (let j = 0; j < 20; j++) {
        rect(ox - 9 + j, oy - 41 - j * 0.61, 7, 8, ink);
        rect(ox - 9 + j, oy - 40 - j * 0.61, 6, 4, '#ffd67b');
      }
      line(ox + 11, oy - 56, ox + 17, oy - 47, ink, 5);
      line(ox + 12, oy - 56, ox + 18, oy - 48, '#caefff', 2);
      rect(ox - 25, oy - 28, 51, 5, ink);
      rect(ox - 25, oy - 27, 51, 2, white);
      rect(ox - 22, oy - 23, 45, 22, '#a28679');
      for (let j = 0; j < 5; j++) {
        rect(ox - 19 + j * 8, oy - 19, 6, 13, ink);
        rect(ox - 18 + j * 8, oy - 18, 4, 10, gold);
      }
      for (let j = 0; j < 24; j++) {
        const X = mix(px + 50, ox, j / 24),
          Y = mix(py + 8, oy + 3, j / 24);
        rect(X, Y - 4, Math.round(w * 0.031), 10, ink);
        rect(X, Y - 3, Math.round(w * 0.031) - 1, 8, '#be774f');
        rect(X, Y - 3, Math.round(w * 0.031), 1, '#ffcb89');
        if (j % 3 === 0) {
          rect(X, Y - 10, 2, 9, '#633142');
          rect(X - 1, Y - 11, 4, 2, '#ff863b');
        }
      }
      line(px + 49, py - 1, ox, oy - 7, '#733138', 2);
      for (let i = 0; i < 7; i++) pine(a, ox + 42 + r(64), oy + r(28), 36 + r(54));
      for (let j = 0; j < 2; j++) {
        const x = px + 58 + j * 27;
        rect(x, py - 23 - j * 7, 3, 27, ink);
        rect(x - 3, py - 28 - j * 7, 9, 10, ink);
        rect(x - 2, py - 27 - j * 7, 7, 7, gold);
        a.shine(x + 1, py - 24 - j * 7, 13, '#ff9225');
      }
      oval(px, py, 61, 22, ink);
      oval(px, py - 3, 59, 21, '#147492');
      oval(px, py - 4, 49, 17, '#18acb4');
      for (let j = 0; j < 35; j++) rect(px - 41 + r(79), py - 14 + r(21), r(12) + 1, 1, '#90eee3');
      for (let j = 0; j < 17; j++) {
        const X = px + Math.sin(j * 0.37) * 59,
          Y = py + Math.cos(j * 0.37) * 21;
        oval(X, Y, 8, 5, ink);
        oval(X, Y - 1, 7, 5, '#534c5c');
        oval(X, Y - 4, 6, 2, white);
      }
      for (let j = 0; j < 9; j++) pine(a, r(42), py + r(25), 51 + r(41));
      for (let j = 0; j < 12; j++) pine(a, w - r(82), h + r(30), 46 + r(67));
      for (let j = 0; j < 15; j++) pine(a, r(w * 0.42), h + 6, 21 + r(20));
      const sx = w * 0.634,
        sy = h * 0.882;
      for (let i = 0; i < 17; i++) oval(sx + i * 4, sy - i * 2 + (i % 2) * 2, 1, 1, snow[0]);
      oval(sx, sy, 13, 3, '#41629e79');
      for (const [dy, size] of [
        [-7, 9],
        [-18, 7],
      ]) {
        oval(sx, sy + dy, size + 1, size + 1, ink);
        oval(sx, sy + dy, size, size, '#c6deec');
        oval(sx - 2, sy + dy - 1, size - 2, size - 2, white);
      }
      rect(sx - 9, sy - 23, 18, 2, ink);
      rect(sx - 6, sy - 29, 11, 6, ink);
      rect(sx - 6, sy - 25, 11, 2, '#ce3540');
      rect(sx - 7, sy - 14, 14, 3, '#f32632');
      rect(sx + 4, sy - 12, 3, 6, '#b62349');
      rect(sx - 4, sy - 20, 2, 2, ink);
      rect(sx, sy - 20, 2, 2, ink);
      rect(sx - 8, sy - 17, 7, 2, '#ff7e27');
      line(sx - 7, sy - 9, sx - 14, sy - 17, '#562b34', 2);
      line(sx + 7, sy - 9, sx + 15, sy - 16, '#562b34', 2);
      return { c, px, py, ox, oy };
    }

    function build() {
      const { w, h } = ui;
      world = mountain(w, h);
      grounds = village(w, h);
      ui.locate(pool, grounds.px, grounds.py + 28);
      ui.locate(dome, grounds.ox, grounds.oy + 14);
      profile = [0.23, 0.5, 0.77].map((n, i) => [
        Math.round(n * w),
        Math.round((i === 1 ? 0.168 : 0.235) * h),
      ]);
    }
    function move(dir) {
      if (mode !== 'ski' || paused) return;
      aim = clamp(aim + dir, -1, 1);
      if (!ui.anim) lane = aim;
      panel();
    }
    function gate() {
      const hit = Math.abs(gates[next] - lane) < 0.59;
      if (hit) score++;
      missed = !hit;
      next++;
      if (next >= 7) {
        landed = true;
        best = Math.max(score, best);
        save();
        set('village');
        if (score >= 3) get(1);
      } else panel();
    }
    function tick(dt) {
      if (mode === 'ski' && !paused) {
        if (ui.anim) {
          lane += (aim - lane) * (1 - Math.exp(-dt * 12));
          meter += dt * (0.44 + 0.055 * (next / 7));
          if (meter >= 1) {
            meter -= 1;
            gate();
          }
          return true;
        }
        lane = aim;
        meter = 0.67;
      }
      return false;
    }
    const skier = `
      ......kk.kk...
      .....kgkgagk..
      ....kmaaggggk.
      ...kmggggggjkk
      ...kwkkkkkkkgk
      ...kkcckkcckkk
      ...kkuckkuckk.
      ....kwwooywk..
      .kkkkrrrrrrkk.
      kprrkjrrrrrpk.
      .kkkgjwwwwggk.
      ...kgggwwggkk.
      ....kkkkkkkk..`;
    function bird(a, x, y, size, bathing = false) {
      const { g, sprite, oval, rect, line } = a;
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.scale(size, size);
      if (!bathing) {
        oval(0, 2, 9, 2, '#18345c7a');
        for (const n of [-1, 1]) {
          rect(n * 4 - 1, -6, 3, 9, ink);
          rect(n * 4, -5, 1, 7, '#fc4634');
          line(n * 6, -7, n * 10, -2, ink);
        }
      } else oval(0, 0, 11, 2, '#adf7e2');
      sprite(-7, bathing ? -11 : -15, skier, {
        k: ink,
        m: '#8bffd2',
        g: '#13c888',
        a: '#36dfae',
        j: '#078170',
        w: white,
        r: '#d3293c',
        p: '#fa5638',
        o: '#ff8c27',
        y: gold,
        c: '#73ebff',
        u: '#1a84df',
      });
      if (bathing) {
        rect(-8, 0, 20, 2, '#28ada8');
        rect(-5, -12, 12, 2, white);
      }
      g.restore();
    }
    function slope(a, time) {
      const { w, h } = ui,
        { horizon } = world;
      const { g, rect, oval, line, dot } = a;
      g.drawImage(world.c, 0, 0);
      const snow = night
        ? ['#244b83', '#4373aa', '#6596c6', '#a0caed']
        : ['#548bbd', '#94c4e2', '#e1f5ff', white];
      const m = mode === 'ready' ? 0.18 : meter;
      const travel = next + m;
      const center = (f) => w * 0.5 + Math.sin((1 - f) * 3.5 + travel * 0.25) * w * 0.08 * (1 - f);
      const spread = (f) => w * (0.057 + 0.23 * f);
      const screen = (f) => horizon + f * (h * 0.391);
      const color = night ? '#142954' : '#3483ba';
      const len = h - horizon;
      for (let j = 0; j < len; j++) {
        const f = j / (h * 0.391),
          X = center(f),
          r = spread(f) * 1.39,
          Y = j + horizon;
        rect(0, Y, w, 1, snow[1]);
        rect(X - r, Y, 2 * r, 1, snow[2]);
        rect(X - r, Y, 3, 1, snow[0]);
        rect(X + r, Y, 3, 1, snow[3]);
        for (const n of [-1, 1]) {
          rect(X + n * spread(f) * 0.5, Y, 2, 1, snow[1]);
          rect(X + n * r + n * 5, Y, 3, 1, snow[2]);
        }
      }
      for (let j = 0; j < 54; j++) {
        const f = ((j * 0.163 + travel * 0.42) % 1) ** 2 * 1.38;
        const side = j % 2 ? 1 : -1;
        const offset = (1.55 + ((j * 71) % 10) * 0.24) * side;
        if (f < 1.4) pine(a, center(f) + spread(f) * offset, screen(f), 10 + f * (35 + ((j * 13) % 42)));
      }
      for (let j = 0; j < 60; j++) {
        const f = ((j * 0.15 + travel * 0.55) % 1) ** 2 * 1.4;
        const X = center(f) + Math.cos(j * 2.27) * spread(f) * 1.3;
        line(X, screen(f), X + Math.sign(X - w / 2) * 2, screen(f) + f * 3, j % 4 ? snow[3] : snow[1]);
      }
      if (next > 0 && m < 0.6) arch(gates[next - 1], 1 + m * 0.75, true);
      for (let n = 3; n >= 0; n--) {
        if (next + n > 6) continue;
        const f = 1 / (1 + (1 - m + n) * 2.2);
        arch(gates[next + n], f, false);
      }
      const X = center(1) + lane * spread(1),
        Y = screen(1);
      for (let i = 0; i < 2; i++) line(X - 7 + i * 15, Y, X - 9 + i * 19, h, snow[0], 2);
      for (let i = 0; i < 12; i++)
        rect(X + (i % 2 ? -1 : 1) * (8 + i * 0.8), Y + ((i + time * 17) % 15), 2, 2, white);
      bird(a, X, Y, ui.mobile ? 1.5 : 2);
      function arch(l, f, passed) {
        const S = spread(f),
          x = center(f) + S * l,
          y = screen(f),
          sz = Math.round(10 + f * 28);
        const flag = passed ? (missed ? '#496488' : '#009976') : '#e92737';
        for (let n of [-1, 1]) {
          const u = x + S * 0.48 * n;
          rect(u - 1, y - sz, 3, sz, ink);
          rect(u, y - sz, 1, sz, white);
          const width = sz * 0.45;
          rect(u - (n < 0 ? width : 0), y - sz, width, sz * 0.36, flag);
          rect(u - (n < 0 ? width : 0), y - sz + 2, width, 1, white);
        }
        rect(x - S * 0.48, y, S * 0.96, 1, passed ? flag : color);
        if (!passed) a.star(x, y - 3, Math.round(1 + 2 * f), '#fea718');
      }
    }
    function scene(a, time, photo = false) {
      const { w, h } = ui,
        { g, rect, dot, line, ring, star, oval } = a;
      g.drawImage(grounds.c, 0, 0);
      const { px, py, ox, oy } = grounds;
      for (let j = 0; j < 12; j++) {
        const lift = (j * 9 + time * 10) % 38;
        g.globalAlpha = 0.6 * (1 - lift / 38);
        oval(
          px - 41 + j * 7 + Math.sin(time * 2 + j) * 4,
          py - 6 - lift,
          3 + Math.floor(lift * 0.08),
          4,
          white,
        );
      }
      g.globalAlpha = 1;
      if (mode === 'bath') {
        bird(a, px, py, 2, true);
        star(px + 15, py - 12, 4, gold);
        for (let i = 0; i < 4; i++) rect(px - 30 + i * 14, py + 6 + Math.sin(time + i) * 2, 9, 1, white);
      } else bird(a, ox - 40, oy + 9, 1);
      if (night) {
        for (let i = 0; i < 34; i++) {
          const X = (i * 29 + 12) % w,
            Y = 4 + ((i * 13) % (h * 0.275));
          if (Math.sin(time * 1.4 + i) > 0.14) star(X, Y, i % 3 === 0 ? 2 : 1, white);
        }
      }
      if (mode === 'align' || photo) {
        if (!photo) rect(0, 0, w, h * 0.37, '#071d453f');
        const R = ui.mobile ? 29 : 31;
        const dests = profile.map(([x, y], i) => [
          x + Math.cos(-2.1 + i * 2.1) * R,
          y + Math.sin(-2.1 + i * 2.1) * R,
        ]);
        for (let i = 0; i < 2; i++) line(...dests[i], ...dests[i + 1], photo ? '#fcffdc' : '#ddfaffab');
        profile.forEach(([X, Y], i) => {
          const u = angles[i],
            alpha = (Math.PI * u) / 3 - 2.1 + i * 2.1;
          const [x, y] = dests[i];
          if (!photo) {
            ring(X, Y, R, R, i === dial ? '#ffefa2' : '#99e5fb');
            for (let j = 0; j < 6; j++)
              oval(
                X + Math.cos((j * Math.PI) / 3 - 2.1 + i * 2.1) * R,
                Y + Math.sin((j * Math.PI) / 3 - 2.1 + i * 2.1) * R,
                2,
                2,
                white,
              );
            ring(x, y, 7, 7, gold, 2);
            for (let n = 0; n <= i; n++) rect(X + 5 * n - i * 2.5, Y - 4, 3, 9, gold);
          }
          const sx = photo ? x : X + Math.cos(alpha) * R,
            sy = photo ? y : Y + Math.sin(alpha) * R;
          a.shine(sx, sy, 10, '#ffa328', 0.8);
          star(sx, sy, 5, gold);
          star(sx, sy, 3, white);
        });
      }
    }
    function postcard() {
      const pic = canvas(ui.w, ui.h);
      scene(draw(pic), 0, true);
      const output = canvas(ui.w * 3 + 48, ui.h * 3 + 88),
        { g, rect } = draw(output);
      rect(0, 0, output.width, output.height, '#fff7df');
      g.drawImage(pic, 24, 24, ui.w * 3, ui.h * 3);
      g.fillStyle = ink;
      g.font = '30px monospace';
      g.fillText('QUETZAL  /  AURORA FILM', 24, output.height - 21);
      const link = document.createElement('a');
      link.href = output.toDataURL('image/png');
      link.download = 'Quetzal-Aurora.png';
      link.click();
    }
    function paint(a, time) {
      if (mode === 'ski' || mode === 'ready') slope(a, time);
      else scene(a, time, mode === 'photo');
      if (ui.anim && mode !== 'align')
        for (let i = 0; i < 67; i++) {
          const x = (i * 117 + time * ((i % 3) + 2)) % ui.w,
            y = (i * 71 + time * (9 + (i % 7))) % ui.h;
          a.rect(x, y, i % 9 ? 1 : 2, 1, white);
        }
      if (paused) a.rect(0, 0, ui.w, ui.h, '#08153066');
    }
    ui.on(ui.canvas, 'pointerdown', (event) => {
      if (!ui.active() || !event.isPrimary) return;
      const [x, y] = ui.point(event);
      ui.canvas.focus({ preventScroll: true });
      if (mode === 'ski' && !paused) {
        const target = clamp(Math.round((x / ui.w - 0.5) * 3), -1, 1);
        move(target - aim);
      } else if (mode === 'align') {
        let j = profile.findIndex(([u, v]) => Math.hypot(x - u, y - v) < 46);
        if (j >= 0) rotate(j);
      } else if (mode === 'village') {
        if (Math.hypot(x - grounds.px, y - grounds.py) < 55) bath();
        else if (Math.hypot(x - grounds.ox, y - grounds.oy + 16) < 49) observe();
      } else if (mode === 'ready') primary();
    });
    function key(e) {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        if (mode === 'ski' && ui.anim) {
          paused = !paused;
          panel();
        } else primary();
        return true;
      }
      if (mode === 'align' && /^[123]$/.test(e.key)) {
        if (!e.repeat) rotate(Number(e.key) - 1);
        return true;
      }
      if (mode === 'ski') {
        if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) {
          if (!e.repeat) move(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1);
          return true;
        }
      }
      return false;
    }
    ui.start({ key, build, paint, tick, resume: panel });
    panel();
  });
})();
