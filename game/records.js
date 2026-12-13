// Bellport's hi-fi room. Every album jacket and the turntable are drawn at native pixel scale.
(() => {
  'use strict';
  const { round, floor, min, max, cos, sin, abs } = Math;
  const ink = '#1b1830',
    cream = '#fff2cf';
  const themes = [
    ['#087fca', '#53dbf5', '#fff4b9', '#0c76ad', '#77edda'],
    ['#a04177', '#ff8d67', '#fff195', '#652855', '#fd9159'],
    ['#171457', '#565cc4', '#ffde94', '#17285a', '#888aff'],
    ['#449b9c', '#a3dcaf', '#ffe587', '#166069', '#71b284'],
    ['#562989', '#dd67bc', '#ffbb77', '#3b2860', '#ff84c9'],
  ];
  const B = (g, c, x, y, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), w, h);
  };
  function oval(g, c, x, y, rx, ry = rx) {
    for (let i = -ry; i <= ry; i++) {
      const w = round(rx * Math.sqrt(1 - (i / (ry + 0.24)) ** 2));
      B(g, c, x - w, y + i, w * 2 + 1);
    }
  }
  function line(g, c, x, y, a, b, r = 1) {
    const n = max(1, round(max(abs(a - x), abs(b - y))));
    for (let i = 0; i <= n; i++) B(g, c, x + ((a - x) * i) / n, y + ((b - y) * i) / n, r, r);
  }
  function layer(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }
  function jacket(i) {
    const g = layer(32, 32),
      [sky, haze, sun, sea, wave] = themes[i];
    for (let y = 0; y < 32; y++) B(g, y < 10 ? sky : y < 20 ? haze : sea, 0, y, 32);
    oval(g, sun, i === 2 ? 10 : 22, 12, i === 2 ? 4 : 6);
    if (i === 2) oval(g, sky, 12, 10, 3);
    for (let x = 0; x < 32; x++) {
      const h = i > 2 ? 2 + ((x * x + 3 * x + i) % 12) : 2 + round(2 * sin(i + x * 0.34));
      B(g, sea, x, 20 - h, 1, h);
      if (i > 2 && x % 3 === 1) B(g, x % 2 ? sun : wave, x, 21 - h, 1, 2);
      if (x % 3 === 1) B(g, wave, x, 22 + ((x * 23) % 10), 5);
      if (x % 5 === 1) B(g, cream, x, 1 + ((x * 13) % 11));
    }
    if (!i) {
      B(g, ink, 13, 10, 1, 16);
      for (let y = 1; y < 13; y++) {
        B(g, cream, 13 - floor(y * 0.6), 11 + y, floor(y * 0.6));
        B(g, '#baeff7', 14, 11 + y, round(y * 0.46));
      }
      B(g, '#f55434', 5, 25, 17, 2);
      B(g, '#a82a33', 7, 27, 13);
    }
    if (i === 1) {
      B(g, '#633354', 5, 13, 3, 11);
      for (const d of [-1, 1])
        for (let j = 0; j < 9; j++) B(g, '#54315b', 6 + j * d, 12 + round(j * j * 0.07), 1, 3);
    }
    if (i === 2)
      for (let j = 0; j < 6; j++) line(g, '#ffeda4', 20 + j * 3, 7 - j * 2, 15 + j * 3, 11 - j * 2);
    B(g, cream, 2, 2, 9, 2);
    B(g, cream, 2, 5, 5);
    return g.canvas;
  }
  const covers = themes.map((_, i) => jacket(i));

  function studio(index) {
    const g = layer(320, 174),
      [sky, haze, sun, sea, wave] = themes[index];
    const rect = (...args) => B(g, ...args);
    // Window, miniature lighthouse, glints on the water.
    rect(ink, 0, 0, 320, 174);
    const grad = g.createLinearGradient(0, 0, 0, 57);
    grad.addColorStop(0, sky);
    grad.addColorStop(1, haze);
    rect(grad, 15, 0, 290, 69);
    oval(g, sun, 222, 30, 13);
    if (index === 2) oval(g, sky, 226, 27, 10);
    for (const [x, y] of [
      [38, 23],
      [123, 11],
      [174, 29],
      [261, 14],
    ]) {
      for (let i = 0; i < 7; i++)
        oval(g, index === 2 ? '#8283ce88' : '#fff9e9c7', x + i * 5, y, 7, 2 + floor((i * 7) % 8));
      rect(index === 2 ? '#8789ce' : '#fff8ea', x - 12, y + 3, 55, 2);
    }
    for (let x = 14; x < 306; x++) {
      const h = round(4 + 2 * sin(x * 0.24) + 3 * cos(x * 0.07));
      rect(sea, x, 54 - h, 1, h + 18);
      if (x % 3 === 0) rect(wave, x, 55 + ((x * 17) % 14), 5);
      if (index === 2 && x % 7 === 1) rect(sun, x, 5 + ((x * 3) % 40));
    }
    for (let i = 0; i < 24; i++) rect(sun, 209 + ((i * 13) % 25), 54 + ((i * 11) % 16), 5);
    rect('#814635', 64, 50, 34, 5);
    rect('#6eac54', 66, 49, 30, 3);
    rect(cream, 76, 27, 9, 23);
    rect('#eb4e36', 76, 34, 9, 7);
    rect(ink, 74, 25, 13, 3);
    rect(ink, 76, 19, 9, 6);
    rect(sun, 77, 20, 7, 4);
    for (let i = 0; i < 6; i++) rect('#df4933', 80 - i, 13 + i, i * 2 + 1);
    for (const x of [12, 105, 259, 300]) {
      rect('#6a3442', x, 0, 9, 71);
      rect('#f3af64', x + 6, 0, 2, 71);
    }
    for (let x = 0; x < 320; x++) rect(ink, x, 5 + sin(x * 0.057) * 4, 1, 2);
    for (let x = 8; x < 320; x += 20) {
      const y = round(6 + sin(x * 0.057) * 4);
      oval(g, '#ffd76944', x, y + 4, 6);
      rect('#704047', x - 1, y, 3, 3);
      oval(g, '#ffcf55', x, y + 4, 2, 3);
      rect(cream, x - 1, y + 3, 2, 3);
    }
    rect('#8a4040', 0, 68, 320, 14);
    rect('#f8c276', 0, 69, 320, 4);
    for (let y = 80; y < 174; y += 11) {
      rect('#9d5043', 0, y, 320, 11);
      rect('#d87a4b', 0, y + 1, 320, 9);
      rect('#f8ad5e', 0, y + 1, 320);
      for (let k = 0; k < 17; k++)
        rect(k % 2 ? '#ec9050' : '#b96248', (k * 47 + y * 5) % 318, y + 3 + ((k * 19) % 6), 6 + (k % 7));
    }
    // Two walnut speakers and a stack of records.
    for (const x of [0, 269]) {
      rect(ink, x, 29, 51, 87);
      rect('#72353a', x + 2, 31, 47, 82);
      rect('#dd8750', x + 2, 31, 47, 3);
      rect('#c35e3d', x + 2, 32, 4, 80);
      rect('#241d33', x + 6, 35, 39, 74);
      for (const [cy, r] of [
        [51, 12],
        [88, 18],
      ]) {
        for (const [dr, c] of [
          [0, '#cc8850'],
          [1, ink],
          [3, '#4f4657'],
          [5, '#29253d'],
          [8, '#514659'],
        ])
          oval(g, c, x + 25, cy, r - dr);
        oval(g, '#c6844e', x + 25, cy, floor(r / 3));
        rect('#ffd894', x + 22, cy - 3, 4);
      }
    }
    for (let k = 0; k < 4; k++) {
      const x = 5 + k * 6,
        y = 86 - k * 2;
      rect(ink, x, y, 51, 53);
      rect(['#ffc951', '#d64847', '#53bcaa', '#f8dea7'][k], x + 2, y + 2, 47, 49);
      if (k === 3) g.drawImage(covers[index], x + 4, y + 4, 43, 44);
    }
    for (let k = 0; k < 5; k++) {
      rect(ink, 7 + k * 2, 134 + k * 6, 60, 7);
      rect([sun, '#fc8171', wave, '#7f83b7', '#ffca5d'][k], 9 + k * 2, 136 + k * 6, 55, 4);
      rect('#402439', 19 + k * 4, 137 + k * 6, 12, 2);
    }
    // Potted vines spill over the edge of the sill.
    for (let x of [8, 302]) {
      rect('#883944', x - 4, 13, 19, 16);
      rect('#c75d38', x - 3, 15, 14, 13);
      rect('#ffaf54', x - 6, 13, 22, 4);
      for (let j = -4; j <= 4; j++)
        for (let i = 0; i < 3; i++) {
          const u = x + 3 + j * 4,
            v = 14 - i * 6 + j * j;
          oval(g, '#144857', u, v, 4, 5);
          oval(g, '#218366', u, v - 2, 4);
          rect('#91d54c', u - 2, v - 4, 4, 2);
        }
    }
    // Turntable plinth and tape amplifier.
    rect(ink, 77, 67, 173, 99);
    rect('#733747', 79, 69, 169, 95);
    rect('#e9a04e', 79, 70, 169, 81);
    rect('#ffda80', 79, 70, 169, 3);
    rect(ink, 83, 74, 161, 74);
    rect('#506174', 85, 76, 157, 69);
    rect('#8da0a2', 86, 77, 154, 65);
    rect('#c2d2c5', 86, 77, 154, 3);
    rect('#3c2a3a', 81, 152, 165, 10);
    for (let x = 88; x < 240; x += 9) rect('#715053', x, 155, 6, 2);
    rect(ink, 195, 113, 42, 23);
    rect('#325568', 197, 115, 38, 19);
    rect('#221c31', 254, 116, 60, 43);
    rect('#62415a', 256, 118, 56, 39);
    rect('#38263a', 259, 122, 50, 23);
    rect('#eeac64', 260, 123, 48, 20);
    rect('#5f3243', 264, 128, 40, 10);
    for (const x of [272, 296]) {
      oval(g, cream, x, 133, 5);
      oval(g, ink, x, 133, 3);
    }
    rect('#fccd76', 262, 149, 27, 4);
    rect('#ec6959', 297, 149, 8, 4);
    return g.canvas;
  }

  function deck(g, room, theme, angle, needle, levels, on) {
    g.drawImage(room, 0, 0);
    const x = 140,
      y = 109;
    for (let i = 48; i > 0; i--) {
      const tone = i > 45 ? '#202133' : i > 43 ? '#d5c798' : i % 3 ? '#151726' : '#29293f';
      oval(g, tone, x, y, i, round(i * 0.71));
    }
    for (let i = 16; i < 43; i++)
      for (const a of [angle, angle + Math.PI]) {
        const r = a + sin(i * 0.07) * 0.07;
        B(g, i % 3 ? '#42425b' : '#5a5677', x + cos(r) * i, y + sin(r) * i * 0.71, 3);
        B(g, '#474057', x + cos(r + 0.18) * i, y + sin(r + 0.18) * i * 0.71, 2);
      }
    oval(g, cream, x, y, 16, 11);
    oval(g, themes[theme][1], x, y, 14, 10);
    oval(g, themes[theme][3], x + 7 * cos(angle), y + 4 * sin(angle), 4, 3);
    oval(g, ink, x, y, 3, 2);
    B(g, cream, x - 1, y - 1, 2);
    const ux = 220,
      uy = 89,
      tipX = 217 - 46 * needle,
      tipY = 130 - 17 * needle;
    oval(g, ink, ux, uy, 11, 9);
    oval(g, '#5e535d', ux, uy, 8, 6);
    line(g, '#342b41', ux, uy, tipX, tipY, 5);
    line(g, '#edd6ac', ux, uy, tipX, tipY, 3);
    line(g, '#fff9db', ux, uy, tipX, tipY);
    oval(g, cream, ux + 1, uy, 4, 3);
    B(g, ink, tipX - 4, tipY - 2, 10, 8);
    B(g, '#ed493b', tipX - 3, tipY - 1, 8, 5);
    for (let i = 0; i < 10; i++) {
      const level = round(levels[i + 1] / 30);
      for (let j = 0; j < level; j++)
        B(g, j > 6 ? '#ff715a' : j > 4 ? '#ffde66' : '#77fbb3', 198 + i * 4, 132 - j * 2, 3);
    }
    B(g, on ? '#a6fe83' : '#f97860', 88, 131, 6, 4);
  }
  // A native Bilibili frame stays attached until the listener stops it.
  // Modern browsers can move the live frame without reloading it. Older
  // browsers keep it in one dedicated dialog and toggle that dialog instead.
  let remote;
  const videoLink = (item) => 'https://www.bilibili.com/video/' + item.bvid + '/';
  function watchMV(index, room) {
    const audio = window.airwaves,
      item = audio.records[index],
      t = site.t;
    if (!item?.bvid) return;
    if (remote && audio.video === item) {
      remote.show(room);
      return;
    }
    if (navigator.onLine === false) {
      room.message(t('目前离线，可用「＋ 本机」选择音频。', 'Offline. Pick a local track with ＋ Files.'));
      return;
    }
    if (audio.video) audio.stop(true);
    const nativeMove = typeof Element.prototype.moveBefore === 'function';
    const holder = document.createElement(nativeMove ? 'div' : 'dialog');
    holder.className = nativeMove ? 'rc-park' : 'window rc-pop';
    if (nativeMove) holder.hidden = true;
    const frame = document.createElement('iframe');
    frame.title = item.artist + ' · ' + item.title + ' · Bilibili';
    frame.className = 'rc-video';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const url = new URL('https://player.bilibili.com/player.html');
    url.search = new URLSearchParams({
      bvid: item.bvid,
      autoplay: '1',
      muted: '0',
      danmaku: '0',
      playsinline: '1',
    });
    const bar = document.createElement('div');
    bar.className = 'rc-remote';
    const button = (handler) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.onclick = handler;
      return b;
    };
    const restore = button(() => window.IslandTrips.go('music'));
    const stop = button(() => audio.stop(true));
    bar.append(restore, stop);
    const update = () => {
      const dialog = site.top()?.el;
      if (dialog?.contains(frame) || holder.open) {
        bar.remove();
        return;
      }
      const container = dialog || document.querySelector('.island-page > .dock') || document.body;
      restore.textContent = item.artist + ' · ' + t('展开 MV', 'Show MV');
      restore.title = frame.title;
      stop.textContent = t('停止', 'Stop');
      if (bar.parentElement !== container) {
        if (dialog) dialog.insertBefore(bar, dialog.querySelector(':scope > .win-body'));
        else container.append(bar);
      }
    };
    const observer = new MutationObserver(update);
    document.body.append(holder);
    const controller = new AbortController();
    const signal = controller.signal;
    const leave = () => {
      if (holder.open) holder.close();
      const top = site.top();
      if (top?.el.classList.contains('trip-music')) top.close();
      update();
    };
    if (!nativeMove) {
      const heading = document.createElement('div');
      heading.className = 'win-head';
      const name = document.createElement('strong');
      name.textContent = item.artist + ' · ' + item.title;
      const minimize = button(leave);
      minimize.textContent = t('收起', 'Hide');
      const end = button(() => audio.stop(true));
      end.textContent = t('停止', 'Stop');
      const other = document.createElement('a');
      other.href = videoLink(item);
      other.target = '_blank';
      other.rel = 'noopener noreferrer';
      other.textContent = t('去 B 站 ↗', 'Bilibili ↗');
      other.onclick = () => audio.stop(true);
      const local = button(() => {
        const current = site.top()?.el.querySelector('.rc-mv-tools button:last-child');
        if (current) current.click();
      });
      local.textContent = t('本机音频', 'Local file');
      const links = document.createElement('div');
      links.className = 'rc-popup-links';
      links.append(other, local);
      heading.append(name, minimize, end);
      holder.setAttribute('aria-label', frame.title);
      holder.append(heading, links);
      holder.addEventListener(
        'cancel',
        (event) => {
          event.preventDefault();
          leave();
        },
        { signal },
      );
    }
    function show(owner) {
      if (!nativeMove) {
        if (!holder.open) holder.showModal();
      } else if (frame.parentElement !== owner.slot) {
        owner.slot.moveBefore(frame, null);
      }
      update();
    }
    function park(slot) {
      if (nativeMove && slot.contains(frame)) holder.moveBefore(frame, null);
      if (holder.open) holder.close();
    }
    function release() {
      observer.disconnect();
      controller.abort();
      bar.remove();
      frame.remove();
      if (holder.open) holder.close();
      holder.remove();
      remote = null;
    }
    remote = { show, park };
    audio.openVideo(index, release);
    frame.src = url.href;
    (nativeMove ? room.slot : holder).append(frame);
    show(room);
    observer.observe(document.body, { childList: true });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    window.addEventListener(
      'offline',
      () => {
        site.toast(
          t('网络中断。可使用本机音频或海岛原声。', 'Offline. Local files and island scores are available.'),
        );
      },
      { signal },
    );
  }
  window.IslandTrips.register('music', ({ d, t, motion, award, has, read, write }) => {
    const audio = window.airwaves;
    const library = audio.records;
    const saved = read({}) || {};
    const favorites = new Set(
      library
        .filter((r) => !r.temporary && Array.isArray(saved.favorites) && saved.favorites.includes(r.id))
        .map((r) => r.id),
    );
    let mask = Number.isInteger(saved.mask) && saved.mask >= 0 && saved.mask <= 7 ? saved.mask : 0;
    const controller = new AbortController();
    const node = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text) el.textContent = text;
      return el;
    };
    const button = (cls, label, action) => {
      const btn = node('button', cls, label);
      btn.type = 'button';
      btn.onclick = action;
      return btn;
    };
    const root = node('section', 'records');
    const consoleBox = node('div', 'rc-left');
    const toggle = () => (audio.video || audio.active ? audio.stop() : audio.play());
    const art = button('rc-art', '', toggle);
    const canvas = node('canvas');
    canvas.width = 320;
    canvas.height = 174;
    canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d', { alpha: false });
    g.imageSmoothingEnabled = false;
    art.append(canvas);
    const lcd = node('div', 'rc-lcd');
    const title = node('strong'),
      state = node('span'),
      clock = node('time');
    state.setAttribute('role', 'status');
    lcd.append(state, title, clock);
    const controls = node('div', 'rc-transport');
    const prev = button('mini rc-skip', '◀◀', () => audio.next(-1));
    const play = button('mini gold rc-play', '', toggle);
    const next = button('mini rc-skip', '▶▶', () => audio.next());
    prev.setAttribute('aria-label', t('上一首', 'Previous track'));
    next.setAttribute('aria-label', t('下一首', 'Next track'));
    prev.setAttribute('aria-keyshortcuts', 'ArrowLeft');
    next.setAttribute('aria-keyshortcuts', 'ArrowRight');
    prev.title = t('上一首 · ←', 'Previous · ←');
    next.title = t('下一首 · →', 'Next · →');
    const volume = node('input');
    volume.type = 'range';
    volume.min = 0;
    volume.max = 100;
    volume.value = round(audio.volume * 100);
    const level = node('label', 'rc-volume', t('音量', 'Vol'));
    level.append(volume);
    volume.oninput = () => {
      audio.volume = Number(volume.value) / 100;
    };
    controls.append(prev, play, next, level);
    const slot = node('div', 'rc-slot');
    const mvTools = node('div', 'rc-mv-tools');
    const fold = button('mini gold rc-minimize', t('收起 MV', 'Hide MV'), () => d.close());
    const stopMV = button('mini rc-stop-mv', t('停止', 'Stop'), () => audio.stop(true));
    const original = node('a', 'mini rc-source', t('去 B 站 ↗', 'Bilibili ↗'));
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    original.onclick = () => audio.stop(true);
    const file = button('mini', t('本机音频', 'Local file'), () => {
      const i = library.indexOf(audio.video);
      if (library[i]?.local) audio.play(i);
      else choose(i);
    });
    mvTools.append(fold, stopMV, original, file);
    const instruction = node(
      'p',
      'rc-help',
      t(
        '播放和音量请在视频内控制。收起后能否续播取决于浏览器和 B 站。加载受限时，可去 B 站或选择本机音频。',
        'Use the video controls. Background playback depends on your browser and Bilibili. If blocked, open Bilibili or choose a file.',
      ),
    );
    consoleBox.append(art, slot, lcd, controls, mvTools, instruction);

    const shelf = node('div', 'rc-shelf'),
      tabs = node('div', 'rc-tabs'),
      list = node('div', 'rc-list');
    const note = node('p', 'rc-note');
    const room = {
      slot,
      message: (text) => {
        note.textContent = text;
      },
    };
    const picker = node('input');
    picker.type = 'file';
    picker.accept = 'audio/*,.mp3,.wav,.m4a,.flac,.ogg,.aac,.opus';
    picker.hidden = true;
    let target = -1,
      filtered = false,
      closed = false,
      paused = false;
    const persist = () =>
      write({
        mask,
        favorites: [...favorites].filter((id) => library.some((r) => r.id === id && !r.temporary)),
      });
    const all = button('', '', () => {
      filtered = false;
      rebuild();
    });
    const stars = button('', '', () => {
      filtered = true;
      rebuild();
    });
    const choose = (index = -1) => {
      target = index;
      picker.multiple = index < 0;
      picker.value = '';
      picker.click();
    };
    const add = button('mini rc-add', t('＋ 本机', '＋ Files'), () => choose());
    add.setAttribute('aria-label', t('添加本机音频', 'Add local audio files'));
    const tip = t(
      '点 MV 才连接 B 站。本机音频不上传，刷新后移除。',
      'Only a tap on an MV loads Bilibili. Files stay on this page until reload.',
    );
    note.textContent = tip;
    note.setAttribute('aria-live', 'polite');
    picker.onchange = () => {
      if (closed) return;
      const files = Array.from(picker.files);
      if (!files.length) return;
      let count = 0;
      for (const file of files) if (audio.add(file, target)) count++;
      if (count && target >= 0 && library[target]?.local) audio.play(target);
      filtered = false;
      rebuild();
      note.textContent = count
        ? t('已加入 ' + count + ' 首。', 'Added ' + count + '. ') + tip
        : t('请选择音频文件。', 'Select an audio file.');
      picker.value = '';
    };
    tabs.append(all, stars, add);
    shelf.append(tabs, list, note, picker);
    root.append(consoleBox, shelf);
    d.body.replaceChildren(root);
    function rebuild() {
      const focus = document.activeElement?.dataset?.rcFocus;
      all.textContent = t('唱片', 'All') + ' ' + library.length;
      stars.textContent = t('收藏', 'Stars') + ' ' + favorites.size;
      all.setAttribute('aria-pressed', String(!filtered));
      stars.setAttribute('aria-pressed', String(filtered));
      list.replaceChildren();
      for (const [i, record] of library.entries()) {
        const liked = favorites.has(record.id);
        if (filtered && !liked) continue;
        const ready = audio.available(record);
        const row = node('div', 'rc-row');
        row.dataset.record = record.id;
        const chooseTrack = button('rc-track', '', () => {
          if (record.bvid && !ready) watchMV(i, room);
          else if (!ready) choose(i);
          else if (i === audio.index && !audio.video) toggle();
          else audio.play(i);
        });
        chooseTrack.dataset.rcFocus = record.id + '-play';
        const cover = node('canvas');
        cover.width = cover.height = 32;
        cover.getContext('2d').drawImage(covers[i % covers.length], 0, 0);
        cover.setAttribute('aria-hidden', 'true');
        const details = node('span');
        const subtitle = record.bvid
          ? record.artist + ' · ' + (record.local ? t('本机', 'File') : t('B 站 MV', 'Bilibili MV'))
          : record.local
            ? t('本页音频', 'Session file')
            : Number.isInteger(record.score)
              ? t('海岛原声', 'Island score')
              : ready
                ? record.artist || t('收藏曲目', 'Recording')
                : t('＋ 选择本机音频', '＋ Choose local file');
        details.append(node('strong', '', record.title), node('small', '', subtitle));
        chooseTrack.append(cover, details);
        chooseTrack.title = record.title + ' · ' + subtitle;
        row.append(chooseTrack);
        if (record.bvid && record.local) {
          const mv = button('rc-alt', 'MV', () => watchMV(i, room));
          mv.title = t('打开 B 站 MV', 'Open Bilibili MV') + ' · ' + record.artist;
          mv.setAttribute('aria-label', mv.title);
          row.append(mv);
        }
        if (!Number.isInteger(record.score) && !record.temporary) {
          const link = node('a', 'rc-open', '↗');
          link.href = record.bvid
            ? videoLink(record)
            : /^https:\/\//.test(record.listen)
              ? record.listen
              : 'https://music.apple.com/us/search?term=' + encodeURIComponent(record.title);
          link.title = record.bvid
            ? t('在 B 站打开', 'Open on Bilibili')
            : record.listen
              ? t('前往正版收听', 'Official listening page')
              : t('在 Apple Music 搜索', 'Search Apple Music');
          link.onclick = () => audio.stop(true);
          link.setAttribute('aria-label', link.title + ' · ' + record.title);
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          row.append(link);
        }
        if (record.local) {
          const del = button('rc-remove', '×', () => {
            if (record.temporary) favorites.delete(record.id);
            audio.remove(i);
            rebuild();
            add.focus({ preventScroll: true });
          });
          del.setAttribute('aria-label', t('移除本机音频', 'Remove local audio') + ' · ' + record.title);
          row.append(del);
        } else if (record.bvid) {
          const local = button('rc-bind', '＋', () => choose(i));
          local.title = t('选择本机音频', 'Choose a local file') + ' · ' + record.title;
          local.setAttribute('aria-label', local.title);
          row.append(local);
        }
        const favorite = button('rc-fav', liked ? '★' : '☆', () => {
          if (liked) favorites.delete(record.id);
          else {
            favorites.add(record.id);
            if (!has('music-2')) award('music-2');
          }
          persist();
          rebuild();
        });
        favorite.dataset.rcFocus = record.id + '-star';
        favorite.setAttribute('aria-pressed', String(liked));
        favorite.setAttribute('aria-label', t('收藏', 'Favorite') + ' · ' + record.title);
        row.append(favorite);
        list.append(row);
      }
      if (!list.childElementCount)
        list.append(
          node('p', 'rc-empty', t('点唱片旁的星号，把喜欢的歌收进来。', 'Star a track to keep it here.')),
        );
      if (focus) {
        const nextFocus = [...list.querySelectorAll('[data-rc-focus]')].find(
          (el) => el.dataset.rcFocus === focus,
        );
        (nextFocus || stars).focus({ preventScroll: true });
      }
      sync();
    }

    const quiet = new Uint8Array(12);
    let backdrop,
      theme = -1,
      angle = 0,
      needle = 0,
      frame = 0,
      last = 0;
    function sync() {
      const video = audio.video;
      const item = video || library[audio.index],
        on = audio.active,
        playing = audio.phase === 'playing';
      const n = audio.index % covers.length;
      if (n !== theme) {
        theme = n;
        backdrop = studio(n);
      }
      root.dataset.phase = video ? 'video' : audio.phase;
      if (video) {
        original.href = videoLink(video);
        file.textContent = video.local ? t('播放本机', 'Play file') : t('本机音频', 'Local file');
      }
      title.textContent = item.title;
      title.title = item.title;
      state.textContent = video
        ? video.artist + ' · MV'
        : playing
          ? t('播放中', 'PLAY')
          : audio.phase === 'loading'
            ? t('准备中', 'LOAD')
            : audio.phase === 'error'
              ? t('无法播放', 'ERROR')
              : audio.phase === 'paused'
                ? t('暂停', 'PAUSE')
                : t('待机', 'IDLE');
      play.textContent = on ? t('暂停', 'Pause') : t('播放', 'Play');
      art.setAttribute('aria-label', play.textContent + ' · ' + item.title);
      for (const row of list.querySelectorAll('.rc-row')) {
        row.querySelector('.rc-track').setAttribute('aria-current', String(row.dataset.record === item.id));
      }
      if (playing && !paused && !closed) {
        if (!has('music-1')) award('music-1');
        if (Number.isInteger(item.score)) {
          const current = mask;
          mask |= 1 << item.score;
          if (current !== mask) persist();
          if (mask === 7 && !has('music-3')) award('music-3');
        }
      }
      draw(0);
    }
    function draw(dt) {
      const playing = audio.phase === 'playing',
        animate = motion();
      if (animate && playing) angle += dt * 2.7;
      const dest = playing ? 1 : 0;
      needle = animate ? needle + Math.sign(dest - needle) * min(abs(dest - needle), dt * 3.5) : dest;
      const seconds = floor(audio.progress().time);
      clock.textContent = floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      deck(g, backdrop, theme, angle, needle, animate ? audio.levels() : quiet, playing);
    }
    function tick(now) {
      if (closed || paused) return;
      if (now - last > (motion() ? 40 : 500)) {
        if (audio.active || needle > 0) draw(min(0.08, (now - last) / 1000));
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    rebuild();
    if (audio.video) remote?.show(room);
    if (d.el?.querySelector('.win-close') === document.activeElement) play.focus({ preventScroll: true });
    const off = audio.subscribe(sync);
    d.pause = (value) => {
      paused = value;
      cancelAnimationFrame(frame);
      if (!paused) {
        if (audio.video && site.top() === d) remote?.show(room);
        sync();
        frame = requestAnimationFrame(tick);
      }
    };
    d.destroy = () => {
      closed = true;
      remote?.park(slot);
      cancelAnimationFrame(frame);
      controller.abort();
      off();
    };
    window.addEventListener(
      'keydown',
      (event) => {
        if (
          closed ||
          paused ||
          event.repeat ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey ||
          event.target.matches?.('input')
        )
          return;
        if (event.code === 'ArrowRight' || event.code === 'ArrowLeft')
          audio.next(event.code === 'ArrowRight' ? 1 : -1);
        else if (event.code === 'Space' && !event.target.closest?.('button,a')) toggle();
        else return;
        event.preventDefault();
      },
      { signal: controller.signal },
    );
    frame = requestAnimationFrame(tick);
  });
})();
