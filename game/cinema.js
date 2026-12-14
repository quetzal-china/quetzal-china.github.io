// The film is an opt-in local stream. The game's two cinematics are real-time
// canvas scenes and do not fetch, seek or decode any part of the movie.
(() => {
  'use strict';
  const { t } = site;
  function element(tag, name, text) {
    const el = document.createElement(tag);
    el.className = name;
    if (text) el.textContent = text;
    return el;
  }
  function button(name, label, click) {
    const b = element('button', name, label);
    b.type = 'button';
    b.onclick = click;
    return b;
  }
  const scenes = {
    oracle: {
      name: ['缄海 · 睁眼', 'The Hushed Deep'],
      duration: 3.2,
      still: 1.62,
      engine: () => IslandIris,
    },
    eclipse: {
      name: ['晦歌 · 蚀日', 'Eclipse Rising'],
      duration: 4,
      still: 2.24,
      engine: () => IslandLeviathan,
    },
  };

  function vision(id, inStory = false) {
    if (!Object.hasOwn(scenes, id) || (inStory && !site.motion())) return;
    const spec = scenes[id];
    const label = t(...spec.name);
    const canvas = element('canvas', 'vision-canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', label);
    const d = site.open(label, 'spark', 'vision');
    d.el.dataset.vision = id;
    const bar = element('div', 'vision-bar');
    const close = button('vision-exit', inStory ? t('跳过 ›', 'Skip ›') : t('返回', 'Back'), d.close);
    const play = button('vision-toggle', '', toggle);
    const rail = element('input', 'vision-rail');
    rail.type = 'range';
    rail.min = '0';
    rail.max = String(spec.duration);
    rail.step = '0.01';
    rail.setAttribute('aria-label', t('演出进度', 'Scene position'));
    bar.append(play, rail, close);
    d.body.append(canvas, bar);
    let paused = false,
      playing = site.motion(),
      disposed = false,
      last = null,
      request;
    let clock = playing ? 0 : spec.still;
    let renderer;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();

    function controls() {
      const title = playing
        ? t('暂停', 'Pause')
        : clock >= spec.duration
          ? t('重播', 'Replay')
          : t('播放', 'Play');
      play.textContent = title;
      d.el.dataset.playing = String(playing);
    }
    function paint() {
      try {
        renderer.draw(Math.min(clock, spec.duration - 0.001));
        rail.value = clock;
        rail.style.setProperty('--time', ((clock / spec.duration) * 100).toFixed(2) + '%');
      } catch (error) {
        // Rendering is optional. A failed effect must never take a save or
        // an active battle with it.
        console.warn('Scene unavailable', error);
        d.close();
      }
    }
    function tick(now) {
      request = null;
      if (disposed || paused || !playing || document.hidden) return;
      const dt = last == null ? 0 : Math.max(0, Math.min(0.1, (now - last) / 1000));
      const before = clock;
      clock = Math.min(spec.duration, clock + dt);
      last = now;
      if (site.config.sfx) {
        const beats =
          id === 'oracle'
            ? [
                [0.18, 165],
                [0.92, 330],
                [1.65, 660],
                [2.45, 220],
              ]
            : [
                [0.22, 196],
                [0.85, 293],
                [1.65, 440],
                [2.25, 587],
                [3.04, 880],
              ];
        for (const [at, pitch] of beats) if (before < at && clock >= at) site.chime(pitch);
      }
      paint();
      if (disposed) return;
      if (clock >= spec.duration) {
        if (inStory) return d.close();
        playing = false;
        controls();
      } else request = requestAnimationFrame(tick);
    }
    function schedule() {
      cancelAnimationFrame(request);
      last = null;
      if (playing && !paused && !disposed && !document.hidden) request = requestAnimationFrame(tick);
    }
    function toggle() {
      if (clock >= spec.duration) clock = 0;
      playing = !playing;
      controls();
      schedule();
    }
    rail.oninput = () => {
      playing = false;
      clock = rail.valueAsNumber;
      controls();
      schedule();
      paint();
    };
    canvas.onclick = toggle;
    d.el.addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.code === 'Space' && e.target !== close) {
        e.preventDefault();
        toggle();
      }
    });
    reduce.addEventListener(
      'change',
      () => {
        if (reduce.matches && playing) {
          if (inStory) d.close();
          else toggle();
        }
      },
      { signal: events.signal },
    );
    d.pause = (value) => {
      paused = value;
      schedule();
    };
    d.destroy = () => {
      disposed = true;
      events.abort();
      cancelAnimationFrame(request);
      renderer?.destroy();
      canvas.width = canvas.height = 0;
    };
    try {
      renderer = spec.engine().create(canvas);
      controls();
      paint();
      if (disposed) return;
      play.focus({ preventScroll: true });
      schedule();
    } catch (error) {
      console.warn('Could not open scene', error);
      d.close();
    }
  }

  function open() {
    const title = t('第十三声船笛', 'The Thirteenth Foghorn');
    const d = site.open(title, 'play', 'pv-room');
    const cover = element('div', 'pv-screen');
    const video = element('video', 'pv-film');
    video.playsInline = true;
    video.preload = 'none';
    video.poster = 'assets/cinema/poster.jpg';
    video.setAttribute('aria-label', 'Quetzal Islands · ' + title);
    const play = button('pv-start', '', () => load(quality.value, position, true));
    const notice = element('div', 'pv-notice');
    notice.setAttribute('role', 'status');
    notice.hidden = true;
    const strip = element('div', 'pv-strip');
    const footer = element('div', 'pv-footer');
    const label = element('span', 'pv-label', t('实时演出', 'Live scenes'));
    const quality = element('select', 'pv-quality');
    quality.setAttribute('aria-label', t('清晰度', 'Video quality'));
    quality.append(new Option('1080p · 60', '1080'), new Option('720p · 30', '720'));
    const network = navigator.connection;
    quality.value =
      network?.saveData ||
      ['slow-2g', '2g', '3g'].includes(network?.effectiveType) ||
      (network?.downlink > 0 && network.downlink < 5) ||
      innerWidth < 760
        ? '720'
        : '1080';
    const duration = element('span', 'pv-duration', '01:04');
    const badge = element('span', 'pv-badge', 'PV');
    d.title.before(badge);
    d.el.querySelector('.ruler').after(duration, quality);
    const buttons = ['oracle', 'eclipse'].map((id, i) => {
      const b = button('pv-reel', t(...scenes[id].name), () => vision(id));
      b.dataset.reel = id;
      b.prepend(element('i', '', i ? 'II' : 'I'));
      return b;
    });
    const begin = button('pv-sail', t('去夜航 ›', 'Set sail ›'), () => {
      d.close();
      IslandTrips.go('ascii');
    });
    footer.append(label, ...buttons, begin);
    cover.append(video, play, notice);
    d.body.append(cover, strip, footer);
    let dead = false,
      revision = 0,
      position = 0,
      resumeTrack = -1,
      slowTimer;
    let request,
      pendingSeek = null,
      blocked = false,
      playingBeforeScene = false;
    const events = new AbortController();

    function message(text) {
      notice.hidden = !text;
      notice.textContent = text || '';
    }
    function prompt(text, info) {
      play.replaceChildren(element('span', 'pv-triangle', '▶'), element('span', '', text));
      play.hidden = false;
      message(info);
    }
    function slow() {
      clearTimeout(slowTimer);
      slowTimer = setTimeout(() => {
        if (dead || video.paused || video.ended) return;
        message(
          quality.value === '1080'
            ? t('正在缓冲，可切换至 720p。', 'Buffering. Try 720p.')
            : t('正在缓冲…', 'Buffering…'),
        );
      }, 1800);
    }
    function quiet() {
      if (airwaves.active && resumeTrack < 0) resumeTrack = airwaves.index;
      if (airwaves.active || airwaves.video) airwaves.stop(true);
    }
    function restore() {
      const track = resumeTrack;
      resumeTrack = -1;
      if (track >= 0 && !airwaves.active && !airwaves.video && airwaves.index === track) airwaves.play(track);
    }
    function fail() {
      if (dead || blocked) return;
      blocked = true;
      clearTimeout(slowTimer);
      video.pause();
      video.controls = false;
      restore();
      prompt(
        t('重试播放', 'Retry'),
        navigator.onLine === false
          ? t('网络已断开。重新联网后可继续。', 'Offline. Reconnect to continue.')
          : t('暂时无法播放，请重试或切换清晰度。', 'Try again or change the quality.'),
      );
    }
    function resume() {
      const serial = revision;
      quiet();
      video.play().catch((error) => {
        if (dead || revision !== serial || error.name === 'AbortError' || blocked) return;
        if (error.name === 'NotAllowedError') {
          restore();
          prompt(t('继续播放', 'Play'));
        } else fail();
      });
    }
    function load(resolution, time, autoplay) {
      if (dead) return;
      request?.abort();
      request = new AbortController();
      const on = (type, fn) => video.addEventListener(type, fn, { signal: request.signal });
      revision++;
      blocked = false;
      position = time;
      pendingSeek = time;
      clearTimeout(slowTimer);
      message('');
      play.hidden = true;
      video.pause();
      video.controls = true;
      on('loadedmetadata', () => {
        if (pendingSeek != null && pendingSeek > 0) video.currentTime = Math.min(pendingSeek, video.duration);
        pendingSeek = null;
      });
      on('timeupdate', () => {
        if (pendingSeek == null && !video.seeking && !blocked) position = video.currentTime;
      });
      on('waiting', slow);
      on('playing', () => {
        if (site.top() !== d || document.hidden) return video.pause();
        play.hidden = true;
        clearTimeout(slowTimer);
        message('');
      });
      on('play', quiet);
      on('canplay', () => {
        clearTimeout(slowTimer);
        message('');
      });
      on('error', fail);
      on('ended', () => {
        position = 0;
        restore();
        video.controls = false;
        prompt(t('再看一遍', 'Replay'));
      });
      video.src = resolution === '1080' ? 'assets/cinema/flight-1080.mp4' : 'assets/cinema/flight-720.mp4';
      if (autoplay) {
        slow();
        resume();
      } else video.load();
    }
    quality.onchange = () => {
      if (!video.hasAttribute('src') || video.ended || blocked) return;
      load(quality.value, pendingSeek ?? video.currentTime, !video.paused);
    };
    d.pause = (paused) => {
      if (paused) {
        playingBeforeScene = playingBeforeScene || (!video.paused && !document.hidden);
        video.pause();
      } else if (playingBeforeScene) {
        playingBeforeScene = false;
        resume();
      }
    };
    window.addEventListener(
      'offline',
      () => {
        if (video.hasAttribute('src') && !video.paused && video.readyState < 3) fail();
      },
      { signal: events.signal },
    );
    d.destroy = () => {
      dead = true;
      revision++;
      request?.abort();
      events.abort();
      clearTimeout(slowTimer);
      video.pause();
      video.removeAttribute('src');
      video.load();
      restore();
    };
    prompt(t('播放预告', 'Play trailer'));
    play.focus({ preventScroll: true });
  }
  window.IslandCinema = { open, vision };
})();
