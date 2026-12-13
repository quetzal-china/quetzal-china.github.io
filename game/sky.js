// Three keepsakes live on the title screen. Changing the sky never changes a quest.
(() => {
  'use strict';
  const pages = [
    {
      sky: 'day',
      label: ['晴空', 'Daylight'],
      title: ['漂流瓶', 'Sea glass'],
      hint: [
        '晴天，往首页左边的海面看。若是海鸥先捡到瓶子，抬头找找它的脚爪。',
        'On a clear day, look to the left over the bay. If a gull got there first, check what it’s carrying.',
      ],
      note: [
        '「日落以前，把最后一片夏天留给我。」瓶里的纸条只写了这么一句，落款是一枚湿漉漉的爪印。',
        'The note in the bottle has just one line. “Before sunset, save me the last leaf of summer.” A wet paw print signs it.',
      ],
    },
    {
      sky: 'sunset',
      label: ['落日', 'Sunset'],
      title: ['留夏叶', 'Summer’s last leaf'],
      hint: [
        '傍晚，风从灯塔往海上吹。树梢上方有一片叶子，怎么也不肯落地。',
        'At dusk, a breeze runs from the lighthouse out to sea. One leaf hovers above the treetops.',
      ],
      note: [
        '信使把叶子举到眼前。阳光从叶脉间的五个小孔穿过，在他羽毛上画了一条鱼。',
        'Quetzal holds the leaf to the sun. Light peeks through five tiny holes, drawing a fish on his feathers.',
      ],
    },
    {
      sky: 'night',
      label: ['星夜', 'Starlight'],
      title: ['小鱼座', 'The little fish'],
      hint: [
        '星夜，沿着云朵上方找五颗金星。它们用细细的银线牵着彼此。',
        'Look above the clouds at night. Five golden stars are strung together on a silver thread.',
      ],
      note: [
        '天黑了，五点光游回夜空。水獭栗子从码头上挥爪大喊「快看呀，夏天还在那儿！」',
        'Five flecks of light swim back into the night. Pip waves a paw from the pier. “Look! Summer’s still up there!”',
      ],
    },
  ];
  const ink = '#102546';
  const count = () => pages.filter((p) => found[p.sky] === true).length;
  const pick = (pair) => site.t(...pair);
  const node = (tag, name, caption) => {
    const el = document.createElement(tag);
    el.className = name;
    if (caption) el.textContent = caption;
    return el;
  };
  function canvas(w, h) {
    const el = node('canvas', 'sky-pixels');
    el.width = w;
    el.height = h;
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function paint(c) {
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const box = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const line = (x, y, u, v, color) => {
      const n = Math.max(Math.abs(u - x), Math.abs(v - y));
      for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 1, 1, color);
    };
    function disc(x, y, r, col) {
      for (let j = -r; j <= r; j++) {
        const dx = Math.round(Math.sqrt(r * r - j * j));
        box(x - dx, y + j, 2 * dx + 1, 1, col);
      }
    }
    const star = (x, y, r, col) => {
      box(x, y - r, 1, r * 2 + 1, col);
      box(x - r, y, r * 2 + 1, 1, col);
      if (r > 1) box(x, y, 1, 1, '#fffce4');
    };
    return { g, box, line, disc, star };
  }

  // The same 24px motifs are used both outside and on the three stamps.
  function motif(index, lifted = false) {
    const c = canvas(24, lifted ? 34 : 24);
    const { g, box, line, disc, star } = paint(c);
    if (index === 0) {
      if (lifted) {
        for (const [x, y, w] of [
          [1, 2, 5],
          [5, 3, 3],
          [8, 4, 3],
          [11, 5, 3],
          [14, 4, 3],
          [17, 3, 2],
          [19, 1, 4],
        ]) {
          box(x - 1, y - 1, w + 2, 4, ink);
        }
        for (const [x, y, w] of [
          [1, 2, 5],
          [5, 3, 3],
          [8, 4, 3],
          [10, 5, 5],
          [14, 4, 3],
          [17, 3, 2],
          [19, 1, 4],
        ]) {
          box(x, y, w, 2, '#fffdf3');
        }
        box(13, 7, 2, 1, '#ffb73e');
        line(13, 8, 17, 14, ink);
        g.translate(0, 10);
      } else {
        box(1, 19, 20, 1, '#0077b4');
        box(2, 18, 19, 1, '#fffdf7');
        box(5, 20, 8, 1, '#78ebff');
        box(14, 21, 4, 1, '#d2f8ff');
      }
      const colors = {
        X: ink,
        W: '#fffdf3',
        G: '#3ddbd8',
        T: '#057f9e',
        B: '#205293',
        A: '#ffdf84',
        O: '#df6a39',
        L: '#b9fff4',
      };
      const bottle = [
        '.............XX...',
        '............XAOX..',
        '...........XXAOOX.',
        '..........XWLXOX..',
        '..........XWGGX...',
        '.....XXXXXWLGTX...',
        '....XWWLLWLGTX....',
        '...XWWLGGXXGTX....',
        '..XWWGGGXWAXTX....',
        '.XWLGGGXWAOXX.....',
        '.XWGLGXWAOXTX.....',
        '.XGGGXWAOXGTX.....',
        '..XGTXAOXGTX......',
        '...XGGXXGTX.......',
        '....XGTTTX........',
        '.....XBBX.........',
        '......XX..........',
      ];
      bottle.forEach((row, y) =>
        [...row].forEach((v, x) => {
          if (colors[v]) box(x + 2, y + 2, 1, 1, colors[v]);
        }),
      );
      star(6, 4, 2, '#ffe66e');
      star(19, 14, 1, '#fffaeb');
    } else if (index === 1) {
      const rows = [
        [19, 20],
        [16, 20],
        [13, 20],
        [10, 19],
        [8, 19],
        [7, 20],
        [6, 19],
        [5, 18],
        [7, 18],
        [5, 17],
        [5, 16],
        [4, 16],
        [4, 15],
        [5, 13],
        [5, 11],
        [6, 9],
      ];
      rows.forEach(([a, b], i) => box(a - 1, i + 2, b - a + 3, 3, ink));
      rows.forEach(([a, b], i) => {
        box(a, i + 3, b - a + 1, 1, '#df5529');
        box(a, i + 3, Math.min(b - a + 1, Math.max(1, 21 - i - a)), 1, '#ffd02c');
        box(a, i + 3, Math.min(2, b - a + 1), 1, '#fff69c');
      });
      line(2, 21, 17, 6, '#71352b');
      line(3, 21, 17, 7, '#a0441e');
      line(9, 14, 10, 9, '#bf5522');
      line(12, 12, 17, 11, '#ffd64b');
      line(9, 15, 13, 15, '#ffc52b');
      line(13, 9, 14, 6, '#d86921');
      star(3, 6, 2, '#fff59b');
      star(19, 18, 1, '#fff3ba');
    } else {
      const points = [
        [3, 11],
        [10, 6],
        [17, 11],
        [10, 16],
        [3, 11],
      ];
      for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], '#8edcfc');
      line(17, 11, 21, 7, '#8edcfc');
      line(21, 7, 21, 15, '#8edcfc');
      line(21, 15, 17, 11, '#8edcfc');
      for (const [x, y] of [...points.slice(0, -1), [21, 7]]) {
        disc(x, y, 2, '#8271c6');
        star(x, y, 2, '#ffdf56');
      }
      box(7, 11, 1, 1, '#fffdf6');
      star(14, 3, 1, '#fffdf6');
      star(5, 18, 1, '#fffdf6');
    }
    return c;
  }

  const palettes = [
    ['#1769c6', '#2384ed', '#2b99f1', '#36aff0', '#63d5ff', '#a6efff', '#0569bb', '#20b9dc', '#00a6ca', '#fffce4'],
    ['#894985', '#c46882', '#e67c7e', '#f88355', '#ffac56', '#ffda75', '#7a5195', '#e56a7f', '#b3497e', '#ffe790'],
    ['#0b1647', '#202664', '#223177', '#234996', '#2a59a5', '#3586c8', '#0d306e', '#14518c', '#1878a0', '#a0ebfb'],
  ];
  function scenery(gfx, index, x, w) {
    const { g, box, line, disc, star } = gfx;
    const p = palettes[index];
    g.save();
    g.translate(x, 8);
    g.beginPath();
    g.rect(0, 0, w, 95);
    g.clip();
    for (let k = 0; k < 6; k++) box(0, 10 * k, w, 10, p[k]);
    if (index === 2) {
      for (let i = 0; i < 26; i++) box((i * 59) % w, ((i * 13) % 47) + 1, 1, 1, i % 3 ? '#989fe2' : '#fff6b5');
      disc(22, 20, 10, '#fff9bc');
      disc(18, 16, 9, p[1]);
      g.drawImage(motif(2), 43, 7);
    } else {
      const cloud = index === 1 ? '#ffd389' : '#fff9ec';
      const shade = index === 1 ? '#e27970' : '#8ed7fd';
      if (index === 1) disc(44, 46, 12, '#fff398');
      for (const [cx, cy, r] of [
        [7, 28, 14],
        [19, 25, 12],
        [33, 31, 6],
        [70, 40, 9],
        [85, 36, 11],
        [91, 30, 12],
        [3, 44, 9],
        [12, 45, 6],
        [4, 33, 7],
        [40, 35, 3],
      ]) {
        disc(cx, cy, r, shade);
        disc(cx, cy - 3, r - 1, cloud);
        box(cx - r, cy + r - 3, r * 2, 3, shade);
      }
      box(49, 25, 17, 2, cloud);
      box(66, 24, 6, 1, cloud);
      for (const xx of [49, 59, 68]) {
        const y = (xx % 11) + 7;
        line(xx - 3, y, xx, y + 2, ink);
        line(xx, y + 2, xx + 3, y, ink);
      }
    }
    for (let j = 0; j < w; j++) {
      const h = 5 + Math.round(3 * Math.sin(0.11 * j + index) + 2 * Math.cos(0.35 * j));
      box(j, 61 - h, 1, h, index === 0 ? '#408fbc' : index === 1 ? '#995187' : '#143674');
    }
    box(0, 60, w, 35, p[6]);
    for (let i = 0; i < 120; i++) box((i * 17) % w, 61 + ((i * 13) % 34), 3 + (i % 5), 1, p[7 + (i % 2)]);
    for (let j = 0; j < 15; j++)
      box([32, 44, 22][index] - 4 + ((j * 7) % 4), 61 + j * 2, 3 + ((j * 7) % 8), 1, p[9]);
    if (index === 0) {
      for (const [xx, y, z] of [
        [29, 69, 11],
        [54, 81, 18],
        [76, 65, 8],
      ]) {
        for (let j = 0; j < z; j++)
          box(xx - Math.floor(j * 0.53), y - z + j, Math.max(1, Math.floor(j * 0.85)), 1, '#fffce5');
        box(xx, y - z, 1, z, ink);
        box(xx - 11, y + 1, 19, 2, '#ac3a3f');
        box(xx - 8, y + 3, 14, 1, ink);
        box(xx - 12, y + 4, 24, 1, p[9]);
      }
      g.drawImage(motif(0), 3, 67);
    } else if (index === 1) {
      for (let i = 0; i < w; i++) {
        const h = Math.max(0, Math.round((i - 59) * 0.69 + Math.sin(i * 0.34) * 2));
        box(i, 94 - h, 1, h + 1, '#493264');
        box(i, 94 - h, 1, 3, '#964050');
      }
      g.drawImage(motif(1), 60, 51);
    } else {
      for (let i = 0; i < w; i++) {
        const h = Math.max(0, Math.round((i - 43) * 0.86 + Math.sin(i * 0.34) * 2));
        box(i, 94 - h, 1, h + 1, '#101f4a');
        box(i, 94 - h, 1, 3, '#11747a');
      }
      for (let i = 0; i < 32; i++) {
        const dx = Math.floor(i / 9);
        box(67 - dx, 36 + i, 11 + 2 * dx, 1, ink);
        box(68 - dx, 36 + i, 9 + 2 * dx, 1, (i >> 3) % 2 ? '#d35455' : '#fce4b4');
        box(74, 36 + i, 3 + dx, 1, (i >> 3) % 2 ? '#96344b' : '#9899bd');
      }
      box(65, 31, 15, 9, ink);
      box(67, 32, 11, 6, '#ffbb43');
      box(70, 32, 5, 6, '#fffdca');
      for (let i = 0; i <= 6; i++) box(72 - i, 24 + i, 2 * i + 1, 1, '#ff6b46');
      line(72, 20, 72, 24, ink);
      for (let i = 0; i < 5; i++) {
        const left = 54 + i * 8,
          y = 75 - i * 6;
        box(left, y, 11, 8, ink);
        box(left - 1, y, 13, 2, '#a64a59');
        box(left + 2, y + 4, 2, 2, '#ffdd58');
        box(left + 7, y + 4, 2, 2, '#ffdd58');
      }
      star(52, 25, 2, '#fff3ad');
    }
    g.restore();
  }

  // Airmail perforations and the three skies are all drawn on the card, including in the saved PNG.
  function postcard() {
    const c = canvas(292, 112);
    const gfx = paint(c);
    gfx.box(0, 0, 292, 112, '#fff8dc');
    for (let k = 0; k < 292; k += 10) {
      const color = (k / 10) % 2 ? '#d55346' : '#236599';
      gfx.box(k, 1, 6, 3, color);
      gfx.box(k, 108, 6, 3, color);
    }
    for (let j = 0; j < 3; j++) {
      const xx = 8 + j * 93;
      gfx.box(xx - 1, 7, 92, 97, ink);
      scenery(gfx, j, xx, 90);
      gfx.box(xx, 103, 90, 1, ink);
    }
    return c;
  }
  function savePostcard(c) {
    const large = canvas(c.width * 5, c.height * 5);
    const { g } = paint(large);
    g.drawImage(c, 0, 0, large.width, large.height);
    const a = document.createElement('a');
    a.download = 'Bellport.png';
    a.href = large.toDataURL();
    a.click();
  }

  let found = {},
    mounted = false;
  const targets = [];
  function refresh() {
    pages.forEach((page, i) => {
      const el = targets[i];
      if (!el) return;
      const label = pick(page.title) + (found[page.sky] === true ? site.t(' · 重读', ' · Revisit') : '');
      el.setAttribute('aria-label', label);
      el.classList.toggle('sky-saved', found[page.sky] === true);
    });
  }
  function reset() {
    found = {};
    site.write('sky1', found);
    refresh();
  }
  function album(chosen) {
    const { t } = site;
    let current =
      Number.isInteger(chosen) && pages[chosen]
        ? chosen
        : Math.max(
            0,
            pages.findIndex((p) => found[p.sky] !== true),
          );
    const d = site.open(t('一日三景', 'Three skies'), 'spark', 'skybook');
    const tabs = node('div', 'ks-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', t('选择邮票', 'Select stamp'));
    const reading = node('div', 'ks-note');
    reading.setAttribute('aria-live', 'polite');
    const actions = node('div', 'ks-actions');
    const counter = node('div', 'ks-counter');
    counter.append(
      node('span', '', t('风铃港 · 天色邮票', 'Bellport · Sky stamps')),
      node('b', '', count() + ' / 3'),
    );
    d.body.append(counter, tabs, reading);
    let picture;
    if (count() === 3) {
      picture = postcard();
      const print = node('div', 'ks-postcard');
      print.setAttribute('role', 'img');
      print.setAttribute(
        'aria-label',
        t(
          '风铃港明信片。晴空的白帆、黄昏的晚霞与夜里的灯塔。',
          'Bellport postcard. Daylight sails, a sunset and a lighthouse after dark.',
        ),
      );
      print.append(picture);
      d.body.append(print);
    }
    d.body.append(actions);
    function render() {
      const p = pages[current],
        known = found[p.sky] === true;
      for (const [i, b] of [...tabs.children].entries()) {
        b.setAttribute('aria-pressed', String(i === current));
        b.tabIndex = i === current ? 0 : -1;
      }
      reading.replaceChildren(
        node('h3', '', known ? pick(p.title) : t('寻物线索', 'A clue')),
        node('p', '', pick(known ? p.note : p.hint)),
      );
      const others = pages.findIndex((q) => found[q.sky] !== true);
      actions.replaceChildren();
      const go = node('button', 'mini', t('收起', 'Close'));
      go.onclick = d.close;
      actions.append(go);
      if (picture) {
        const save = node('button', 'mini gold', t('保存明信片', 'Save postcard'));
        save.onclick = () => savePostcard(picture);
        actions.append(save);
      } else if (known) {
        const next = node('button', 'mini gold', t('下一条线索', 'Next clue'));
        next.onclick = () => select(others);
        actions.append(next);
      } else {
        const visit = node('button', 'mini gold', t('回首页寻找', 'Find on title screen'));
        visit.onclick = async () => {
          d.close();
          while (site.top()) site.top().close();
          if (document.querySelector('.postcard')) document.querySelector('.return-home')?.click();
          // A newer sky or user action takes priority while the requested scene loads.
          const anchor = document.activeElement;
          const ready = await site.sky(p.sky, false);
          if (
            ready === false ||
            site.top() ||
            document.documentElement.dataset.sky !== p.sky ||
            document.activeElement !== anchor ||
            document.hidden
          )
            return;
          targets[current]?.focus({ preventScroll: true });
        };
        actions.append(visit);
      }
    }
    function select(i) {
      current = i;
      render();
      tabs.children[i].focus({ preventScroll: true });
    }
    tabs.onkeydown = (e) => {
      const n = pages.length;
      const dest = { ArrowLeft: (current + n - 1) % n, ArrowRight: (current + 1) % n, Home: 0, End: n - 1 };
      if (e.altKey || e.ctrlKey || e.metaKey || !Object.hasOwn(dest, e.key)) return;
      e.preventDefault();
      select(dest[e.key]);
    };
    pages.forEach((p, i) => {
      const b = node('button', 'ks-stamp');
      b.dataset.time = p.sky;
      const got = found[p.sky] === true;
      b.setAttribute(
        'aria-label',
        pick(p.label) + (got ? t(' · 已收集', ' · Collected') : t(' · 未收集', ' · Not found')),
      );
      const frame = node('span', 'ks-tile');
      if (got) frame.append(motif(i));
      else frame.append(node('b', 'ks-question', '?'));
      b.append(frame, node('span', 'ks-label', pick(p.label)));
      b.onclick = () => select(i);
      tabs.append(b);
    });
    select(current);
  }
  function mount() {
    if (mounted) return;
    const host = document.querySelector('.island-page');
    if (!host) return;
    mounted = true;
    const loaded = site.read('sky1', {});
    pages.forEach(({ sky }, index) => {
      if (loaded?.[sky] === true) found[sky] = true;
      const target = node('button', 'ks-find ks-' + sky);
      target.dataset.cursor = 'inspect';
      target.append(motif(index));
      if (index === 0) target.append(motif(0, true));
      target.onclick = () => {
        if (document.documentElement.dataset.sky !== sky || host.classList.contains('postcard') || site.top())
          return;
        if (found[sky] !== true) {
          found[sky] = true;
          site.write('sky1', found);
          site.chime('win');
          refresh();
        }
        album(index);
      };
      targets.push(target);
      host.append(target);
    });
    refresh();
    new MutationObserver((records) => {
      if (records.some((r) => r.attributeName === 'lang')) refresh();
      if (targets.includes(document.activeElement) && !site.top()) {
        const next = pages.findIndex((p) => p.sky === document.documentElement.dataset.sky);
        targets[next]?.focus({ preventScroll: true });
      }
    }).observe(document.documentElement, { attributeFilter: ['lang', 'data-sky'] });
  }
  window.SkyKeepsakes = { mount, album, count, reset };
})();
