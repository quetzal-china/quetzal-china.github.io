// Shared navigation, presentation, and opt-in sound. Runs from file:// as well as Pages.
(() => {
  'use strict';
  const $ = (s, node = document) => node.querySelector(s);
  const $$ = (s, node = document) => [...node.querySelectorAll(s)];
  const root = document.documentElement;
  const { read, write } = window.IslandProfiles;
  const stored = read('options', {});
  const config = {
    lang: stored.lang === 'en' ? 'en' : 'zh',
    sfx: stored.sfx === true,
    motion: stored.motion !== false,
    autoSky: stored.autoSky !== false,
    manualSky: ['day', 'sunset', 'night'].includes(stored.manualSky) ? stored.manualSky : 'day',
    pointer: stored.pointer !== false,
  };
  const t = (zh, en) => (config.lang === 'zh' ? zh : en);
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const motion = () => !reduce.matches && config.motion;
  let id = 0;
  const stack = [];
  const top = () => stack.at(-1);
  function sync() {
    for (const d of stack) d.pause?.(d !== top() || document.hidden);
  }
  function open(title, glyph, size = 'small') {
    const before = top();
    before?.pause?.(true);
    const el = document.createElement('dialog');
    const heading = 'panel-' + ++id;
    el.className = 'window ' + size;
    el.setAttribute('aria-labelledby', heading);
    el.innerHTML =
      '<div class="win-head">' +
      icon(glyph) +
      '<h2 id="' +
      heading +
      '"></h2><span class="ruler"></span><button class="win-close" aria-label="' +
      t('关闭', 'Close') +
      '">' +
      icon('close') +
      '</button></div><div class="win-body"></div>';
    document.body.append(el);
    const d = {
      el,
      body: $('.win-body', el),
      title: $('h2', el),
      close() {
        if (top() !== d) return;
        d.destroy?.();
        stack.pop();
        el.close();
        el.remove();
        sync();
        top()?.resume?.();
      },
    };
    d.title.textContent = title;
    $('.win-close', el).onclick = d.close;
    let outside = false;
    const out = (e) =>
      e.target === el &&
      ![...el.getClientRects()].some(
        (r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom,
      );
    el.addEventListener('pointerdown', (e) => (outside = out(e)));
    el.addEventListener('click', (e) => {
      if (outside && out(e)) d.close();
    });
    el.addEventListener('cancel', (e) => {
      e.preventDefault();
      d.close();
    });
    stack.push(d);
    el.showModal();
    return d;
  }
  function toast(msg) {
    const host = top()?.el || document.body;
    $('.toast', host)?.remove();
    const note = document.createElement('div');
    note.role = 'status';
    note.className = 'toast';
    note.textContent = msg;
    host.append(note);
    setTimeout(() => note.remove(), 2200);
  }
  let context;
  function chime(type = 'tap') {
    if (!config.sfx || !window.AudioContext) return;
    context ??= new AudioContext();
    if (context.state !== 'running') context.resume().catch(() => {});
    const scale = { win: [523, 659, 784, 1047], tap: [659], fail: [330, 247], step: [523, 659] }[type] || [
      Number(type) || 660,
    ];
    scale.forEach((pitch, i) => {
      const at = context.currentTime + i * 0.096;
      const osc = context.createOscillator(),
        vol = context.createGain();
      osc.frequency.value = pitch;
      osc.type = 'triangle';
      vol.gain.setValueAtTime(0.0001, at);
      vol.gain.exponentialRampToValueAtTime(0.063, at + 0.012);
      vol.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
      osc.connect(vol).connect(context.destination);
      osc.start(at);
      osc.stop(at + 0.26);
    });
  }
  const skies = ['day', 'sunset', 'night'];
  const tracks = airwaves.records;
  let music = false,
    cycleTimer;
  function syncMusic() {
    const remote = airwaves.video;
    music = airwaves.active || !!remote;
    const title = remote ? remote.artist + ' · MV' : tracks[airwaves.index].title;
    const song = $('.song');
    song.textContent = title;
    song.style.maxWidth = title.length > 11 ? 'min(9em, 25vw)' : '';
    song.style.whiteSpace = 'nowrap';
    song.style.overflow = 'hidden';
    song.style.textOverflow = 'ellipsis';
    $('.sound').classList.toggle('playing', airwaves.phase === 'playing');
    $('.play-toggle').innerHTML = icon(remote ? 'close' : music ? 'pause' : 'play');
    $('.listen').setAttribute('aria-pressed', music);
    const caption = remote
      ? t('关闭 B 站播放器', 'Stop Bilibili')
      : music
        ? t('暂停音乐', 'Pause music')
        : t('播放音乐', 'Play music');
    label($('.listen'), caption + ' · ' + title);
  }
  airwaves.subscribe(() => {
    syncMusic();
    if (airwaves.phase === 'error')
      toast(t('无法播放，请换一首或检查音频格式。', 'Audio unavailable. Try another track or file format.'));
  });
  async function sound(on, immediate = false, index = airwaves.index) {
    if (on) return airwaves.play(index);
    airwaves.stop(immediate);
    return false;
  }
  function localSky() {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 17) return 'day';
    return hour >= 17 && hour < 19 ? 'sunset' : 'night';
  }
  function cycle() {
    clearTimeout(cycleTimer);
    if (document.hidden || !config.autoSky) return;
    cycleTimer = setTimeout(followClock, 60000 - (Date.now() % 60000));
  }
  function followClock() {
    if (config.autoSky && !document.hidden && localSky() !== root.dataset.sky) sky(localSky(), false);
    else cycle();
  }
  let skyRequest = 0;
  async function sky(key, manual = true) {
    if (!skies.includes(key)) return false;
    const request = ++skyRequest;
    const image = $('.sky-' + key);
    if (root.dataset.sky !== key) {
      try {
        if (image.complete && !image.naturalWidth) image.src = image.getAttribute('src') || image.dataset.src;
        if (!image.complete || !image.naturalWidth) await image.decode();
      } catch {
        if (request !== skyRequest) return false;
        toast(t('天色载入失败，请重试。', 'Sky unavailable. Try again.'));
        cycle();
        return false;
      }
    }
    if (request !== skyRequest) return false;
    root.dataset.sky = key;
    for (const btn of $$('button[data-sky]')) btn.setAttribute('aria-pressed', btn.dataset.sky === key);
    if (manual) {
      config.manualSky = key;
      config.autoSky = false;
      write('options', config);
    }
    cycle();
    return true;
  }
  function label(el, value) {
    el.title = value;
    el.setAttribute('aria-label', value);
  }
  const symbols = {
    profile: 'book',
    projects: 'chest',
    contributions: 'branch',
    atlas: 'map',
    journal: 'book',
    sail: 'spark',
    fish: 'sun',
  };
  const fallbackDescription = $('meta[name="description"]').content;
  function landing() {
    const { lang } = config;
    const data = Content.landing(lang);
    const page = Content.visible('profile') ? 'profile' : 'bird';
    const text = (value) => Content.text(value, lang);
    const nav = $('.nav');
    const shortcuts = {
      journal: t('手账', 'Journal'),
      sail: t('航海', 'Sail'),
      fish: t('钓鱼', 'Fish'),
    };
    nav.replaceChildren($('.selected', nav));
    const pages = [...Content.modules, ...Object.keys(shortcuts)].slice(0, 3);
    for (const key of [...pages, 'atlas']) {
      const b = document.createElement('button');
      b.dataset.action = key;
      const span = document.createElement('span');
      span.textContent = shortcuts[key] || Content.label(key, lang);
      b.innerHTML = icon(symbols[key]);
      b.append(span);
      nav.append(b);
    }

    document.title = data.title;
    $('meta[property="og:title"]').content = data.title;
    const description =
      data.description ||
      t(
        fallbackDescription,
        'Explore the islands, solve puzzles and light the beacon on a pixel-art adventure from Bellport.',
      );
    $('meta[name="description"]').content = description;
    $('meta[property="og:description"]').content = description;
    if (data.image) $('meta[property="og:image"]').content = data.image;
    $('.brand span').textContent = data.brand;
    const player = $('.player');
    player.textContent = IslandProfiles.nickname() || data.kicker;
    player.dataset.action = 'profiles';
    label(player, t('切换玩家', 'Switch player') + ' · ' + IslandProfiles.name());
    $('.player').hidden = $('.eyebrow .divider').hidden = !data.kicker;
    $('h1 span').textContent = data.headline;
    $('h1 span').classList.toggle('cjk', /[\u3400-\u9fff]/u.test(data.headline));
    $('h1 button').dataset.action = page;
    $('h1 button').title = page === 'profile' ? Content.label(page, lang) : t('认识信使', 'Meet Quetzal');
    const workshop = $('.place.cottage');
    const showWork = Content.connectGame && Content.visible('projects');
    workshop.dataset.action = showWork ? 'projects' : 'journal';
    label(workshop, showWork ? Content.label('projects', lang) : t('冒险手账', 'Adventure log'));

    const row = $('.intro');
    row.replaceChildren();
    row.hidden = !data.tags.length;
    for (const tag of data.tags) {
      const item = document.createElement(tag.page ? 'button' : 'span');
      if (tag.page) item.dataset.action = tag.page;
      item.textContent = tag.label;
      if (row.childElementCount) row.append(document.createElement('b'));
      row.append(item);
    }
    const action = document.createElement(data.primary ? 'a' : 'button');
    action.className = 'frame cta secondary';
    if (data.primary) {
      action.classList.add('github-link');
      action.href = data.primary.url;
      if (!action.href.startsWith('mailto:')) {
        action.target = '_blank';
        action.rel = 'noopener noreferrer';
      }
      action.innerHTML = icon(data.primary.icon);
      action.append(text(data.primary.label));
      action.insertAdjacentHTML('beforeend', icon('arrow'));
    } else {
      action.dataset.action = 'atlas';
      action.innerHTML = icon('map');
      action.append(t('群岛海图', 'Islands'));
    }
    $('.secondary').replaceWith(action);
    fitHeading();
  }
  function fitHeading() {
    const title = $('h1 span');
    title.style.removeProperty('font-size');
    const width = parseFloat(getComputedStyle($('.identity')).fontSize) * 36;
    if (title.offsetWidth > width) {
      title.style.fontSize =
        (parseFloat(getComputedStyle(title).fontSize) * width) / title.offsetWidth + 'px';
    }
  }
  // Measure after the pixel fonts arrive, including on a cache-cold first visit.
  function reveal() {
    fitHeading();
    root.classList.add('ready');
  }
  document.fonts.load('16px Manrope').catch(() => {});
  window.addEventListener('resize', fitHeading);
  function translate() {
    root.lang = t('zh-CN', 'en');
    $('nav').setAttribute('aria-label', t('主菜单', 'Main menu'));
    $('.lang').textContent = t('EN', '中');
    $$('[data-en]').forEach((el) => {
      el.dataset.zh ??= el.textContent;
      el.textContent = t(el.dataset.zh, el.dataset.en);
    });
    $$('[data-title]').forEach((el) => label(el, t(...el.dataset.title.split('|'))));
    landing();
    syncMusic();
    window.adventure?.sync();
  }
  // A clean view of the coast; the three light states share the same camera.
  let looking = false;
  function postcard(show) {
    const page = $('.island-page');
    looking = show;
    page.classList.toggle('postcard', show);
    for (const element of $$('.bar,.identity,.place,.sound', page)) element.inert = show;
    const back = $('.return-home');
    back.hidden = !show;
    if (show) {
      back.textContent = t('返回首页', 'Back to menu');
      back.focus({ preventScroll: true });
    } else $('.nav .selected').focus({ preventScroll: true });
  }
  function settings() {
    const d = open(t('游戏设置', 'Settings'), 'gear');
    const row = (title, click, disabled = false) => {
      const r = document.createElement('div');
      r.className = 'setrow';
      r.textContent = title;
      const b = document.createElement('button');
      b.className = 'mini';
      b.disabled = disabled;
      b.onclick = click;
      r.append(b);
      d.body.append(r);
      return b;
    };
    function toggle(name, title, get, update, locked = false) {
      const b = row(
        title,
        () => {
          update(!get());
          paint();
          write('options', config);
        },
        locked,
      );
      function paint() {
        b.textContent = get() ? t('开', 'On') : t('关', 'Off');
        b.classList.toggle('gold', get());
        b.setAttribute('aria-pressed', get());
        b.setAttribute('aria-label', title);
      }
      paint();
    }
    const players = row(t('玩家档案', 'Player profiles'), () => IslandProfiles.open());
    players.dataset.action = 'profiles';
    players.textContent = t('切换', 'Switch');
    players.setAttribute('aria-label', t('玩家档案', 'Player profiles'));
    if (window.PointerArt && matchMedia('(pointer:fine)').matches) {
      toggle(
        'pointer',
        t('像素指针', 'Pixel cursor'),
        () => config.pointer !== false,
        (v) => {
          config.pointer = v;
          PointerArt.enable(v);
        },
      );
    }
    toggle('music', t('背景音乐', 'Music'), () => music, sound);
    toggle(
      'sfx',
      t('互动音效', 'Sound effects'),
      () => config.sfx,
      (v) => {
        config.sfx = v;
        chime('step');
      },
    );
    toggle(
      'motion',
      t('环境动效', 'Ambient motion'),
      motion,
      (v) => {
        config.motion = v;
        root.classList.toggle('still', !v);
        cycle();
      },
      reduce.matches,
    );
    toggle(
      'autoSky',
      t('跟随本地时间切换天色', 'Sky follows local time'),
      () => config.autoSky,
      (v) => {
        config.autoSky = v;
        if (!v) config.manualSky = root.dataset.sky;
        followClock();
      },
    );
    if (document.fullscreenEnabled) {
      const b = row(t('屏幕显示', 'Display'), async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await root.requestFullscreen();
          d.close();
        } catch {
          toast(t('浏览器拒绝了全屏模式', 'Fullscreen unavailable'));
        }
      });
      b.textContent = document.fullscreenElement ? t('退出全屏', 'Windowed') : t('全屏', 'Fullscreen');
    }
    row(t('欣赏海景', 'Postcard view'), () => {
      d.close();
      postcard(true);
    }).textContent = t('隐藏菜单', 'Hide menu');
    row(t('本地存档', 'Local save'), () => adventure.manage()).textContent = t('管理', 'Manage');
  }
  function portfolio(page) {
    if (!Content.modules.includes(page)) return;
    const d = open(Content.label(page, config.lang), symbols[page], 'folio folio-' + page);
    renderPortfolio(d.body, page, config.lang, {
      story: (title, story) => {
        const letter = open(title, 'book', 'small story');
        letter.body.append(story);
      },
      trial: (key) => adventure.trial(key),
      goto: (key) => {
        d.close();
        portfolio(key);
      },
      atlas: () => adventure.atlas(),
    });
  }
  function ambient() {
    const page = $('.island-page');
    const back = document.createElement('button');
    back.className = 'return-home frame';
    back.hidden = true;
    back.onclick = () => postcard(false);
    page.append(back);
    document.addEventListener('keydown', (e) => {
      if (top() || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'h' || (looking && key === 'escape')) postcard(!looking);
      if (looking && ['arrowleft', 'arrowright'].includes(key)) {
        e.preventDefault();
        sky(skies[(skies.indexOf(root.dataset.sky) + (key === 'arrowright' ? 1 : 2)) % 3]);
      }
    });
    // A small spray of glints follows taps on the sky and waves.
    page.addEventListener('pointerdown', (e) => {
      if (!motion() || e.target.closest('button,a,nav') || e.button !== 0) return;
      for (let i = 0; i < 9; i++) {
        const angle = (2 * Math.PI * i) / 9,
          length = 20 + Math.random() * 27;
        const glint = document.createElement('i');
        glint.className = 'spray';
        glint.style.cssText =
          'left:' + e.clientX + 'px;top:' + e.clientY + 'px;background:' + (i % 3 ? '#fff' : '#ffe271');
        page.append(glint);
        glint.animate(
          [
            { opacity: 1, transform: 'translate(0,0)' },
            {
              opacity: 0,
              transform:
                'translate(' +
                Math.round(Math.cos(angle) * length) +
                'px,' +
                Math.round(Math.sin(angle) * length + 15) +
                'px)',
            },
          ],
          { duration: 540, easing: 'steps(9)' },
        ).onfinish = () => glint.remove();
      }
      chime(500 + Math.round((1 - e.clientY / innerHeight) * 380));
    });
    const layer = $('.breeze');
    for (const [x, y, delay] of [
      [50, 19, 0],
      [53, 16, 2],
      [55, 19, 4],
    ]) {
      const bird = document.createElement('i');
      bird.className = 'gull';
      bird.style.cssText = 'left:' + x + '%;top:' + y + '%;animation-delay:-' + delay + 's';
      layer.append(bird);
    }
    for (let i = 0; i < 19; i++) {
      const star = document.createElement('i');
      star.className = 'twinkle';
      star.style.cssText =
        'left:' +
        (3 + ((i * 29) % 39)) +
        '%;top:' +
        (72 + ((i * 5) % 12)) +
        '%;animation-delay:-' +
        i * 0.37 +
        's';
      layer.append(star);
    }
  }
  const actions = {
    profiles: () => IslandProfiles.open(),
    pv: () => IslandCinema.open(),
    trips: () => IslandTrips.open(),
    album: () => IslandAlbum.open(),
    records: () => IslandTrips.go('music'),
    profile: () => portfolio('profile'),
    projects: () => portfolio('projects'),
    contributions: () => portfolio('contributions'),
    settings,
    language() {
      config.lang = t('en', 'zh');
      write('options', config);
      translate();
    },
    radio: () => {
      if (airwaves.video) airwaves.stop(true);
      const prior = airwaves.index;
      const local = tracks[prior].src && !tracks[prior].local ? 0 : prior;
      let restoring = false;
      openIslandRadio({
        set: (on) => sound(on, true, restoring ? prior : local),
        playing: () => music,
        title: () => tracks[local].title,
        prepare: () => airwaves.prepare(),
      });
      const room = top();
      const release = room.destroy;
      room.destroy = () => {
        restoring = true;
        release();
      };
    },
    music: () => sound(!music),
    next: () => airwaves.next(),
    home: () => postcard(true),
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button,a');
    if (!btn) return;
    if (!btn.closest('.sound,.setrow,.dpad')) chime();
    if (btn.dataset.sky) sky(btn.dataset.sky);
    const action = btn.dataset.action;
    if (action && btn.closest('.island-page')) (actions[action] || window.adventure?.[action])?.();
  });
  document.addEventListener('visibilitychange', () => {
    sync();
    followClock();
  });
  reduce.addEventListener('change', cycle);
  window.site = {
    t,
    open,
    top,
    read,
    write,
    config,
    toast,
    chime,
    motion,
    portfolio,
    sky,
    radio: actions.radio,
  };
  window.addEventListener('profile-updated', landing);
  window.PointerArt?.enable(config.pointer !== false);
  root.classList.toggle('still', !config.motion);
  translate();
  // Never expose an empty title or a partially built menu. A failed font
  // request must not prevent access to the controls.
  const fallback = setTimeout(reveal, 500);
  Promise.allSettled([document.fonts.load('24px Jersey'), document.fonts.load('18px Fusion')]).then(() => {
    clearTimeout(fallback);
    reveal();
  });
  ambient();
  sky(config.autoSky ? localSky() : config.manualSky, false);
})();
