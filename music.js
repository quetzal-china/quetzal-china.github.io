// Original sketches for felt keys, harp and strings. No audio engine is opened until play().
(() => {
  'use strict';

  // Each row pairs a bass note and four chord tones (MIDI) with the melody.
  // The melody uses scale degrees, one character per eighth note. Dots let notes ring.
  const major = [0, 2, 4, 5, 7, 9, 11, 12, 14];
  const minor = [0, 2, 3, 5, 7, 8, 10, 12, 14];
  const pieces = [
    {
      // Sea Breeze, G major, 4/4
      bpm: 84,
      root: 67,
      scale: major,
      harp: '.1.32..4',
      bars: [
        [[48, 55, 59, 62, 64], '3..56.5.'],
        [[50, 57, 62, 64, 66], '2...1.2.'],
        [[47, 54, 57, 62, 66], '3..25..3'],
        [[40, 52, 55, 59, 62], '2.1.....'],
        [[45, 52, 55, 59, 60], '1.3.4..3'],
        [[50, 57, 62, 64, 66], '2..56.5.'],
        [[43, 50, 54, 57, 59], '3...2.1.'],
        [[47, 50, 55, 59, 62], '2.3.....'],
        [[48, 55, 59, 62, 64], '3..56.8.'],
        [[50, 57, 62, 64, 66], '7..56.5.'],
        [[47, 54, 57, 62, 66], '3...2.3.'],
        [[40, 52, 55, 59, 62], '6..5..3.'],
        [[45, 52, 55, 59, 60], '4..31..3'],
        [[50, 57, 60, 62, 66], '2...5..2'],
        [[43, 50, 54, 57, 59], '1.......'],
        [[43, 50, 55, 59, 64], '....1.2.'],
      ],
    },
    {
      // Afterglow, F major, 3/4
      bpm: 66,
      root: 65,
      scale: major,
      harp: '..2.3.',
      bars: [
        [[46, 53, 57, 60, 62], '6..5..'],
        [[48, 55, 60, 62, 64], '2...35'],
        [[45, 52, 55, 60, 64], '3..2..'],
        [[50, 57, 60, 64, 65], '1.....'],
        [[43, 50, 53, 57, 58], '2.3.4.'],
        [[48, 55, 58, 62, 64], '5..42.'],
        [[41, 48, 52, 57, 60], '3.....'],
        [[45, 53, 57, 60, 65], '....35'],
        [[46, 53, 57, 60, 62], '6...58'],
        [[48, 55, 60, 62, 64], '7...5.'],
        [[45, 52, 55, 60, 64], '3..25.'],
        [[50, 57, 60, 64, 65], '1...2.'],
        [[43, 50, 53, 57, 58], '4..3..'],
        [[48, 55, 58, 62, 64], '2...32'],
        [[41, 48, 52, 57, 60], '1.....'],
        [[41, 48, 53, 57, 62], '....5.'],
      ],
    },
    {
      // Star Trails, E minor, 6/8
      bpm: 75,
      root: 64,
      scale: minor,
      harp: '1.342.',
      bars: [
        [[40, 52, 55, 59, 66], '8....5'],
        [[48, 55, 59, 62, 64], '3..1..'],
        [[43, 50, 54, 57, 59], '2...35'],
        [[50, 57, 62, 64, 66], '4.....'],
        [[40, 52, 55, 59, 66], '5..78.'],
        [[48, 55, 59, 62, 64], '7..53.'],
        [[45, 52, 55, 59, 60], '1...23'],
        [[50, 57, 62, 64, 66], '2.....'],
        [[48, 55, 59, 62, 64], '3..78.'],
        [[43, 50, 54, 57, 59], '9..75.'],
        [[50, 57, 62, 64, 66], '4..2..'],
        [[40, 52, 55, 59, 66], '3....5'],
        [[45, 52, 55, 59, 60], '6..53.'],
        [[48, 55, 59, 62, 64], '1..3..'],
        [[50, 57, 62, 64, 66], '2...47'],
        [[50, 57, 62, 64, 66], '5.....'],
      ],
    },
  ];

  // Build a small sample bank once. The upper partials of a struck
  // string fade faster than its fundamental. Slight mistuning softens the sustain.
  const rate = 24000;
  function instruments() {
    function sample(root, seconds, waveform) {
      const data = new Float32Array(rate * seconds);
      const omega = Math.PI * 2 * 440 * 2 ** ((root - 69) / 12);
      for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        data[i] = waveform(omega * t, t) * Math.min(1, (seconds - t) * 12);
      }
      return { root, data };
    }
    const { sin, exp } = Math;
    const key = sample(
      72,
      5,
      (x, t) =>
        (1 - exp(-145 * t)) *
        ((0.68 * sin(x) + 0.26 * sin(1.0014 * x)) * exp(-1.32 * t) +
          (0.22 * sin(2.001 * x) + 0.14 * sin(3.005 * x)) * exp(-3.6 * t) +
          0.09 * sin(5.018 * x) * exp(-11 * t)),
    );
    const harp = sample(
      60,
      3,
      (x, t) =>
        (1 - exp(-200 * t)) *
        (sin(x) + 0.35 * sin(2 * x) * exp(-4 * t) + 0.16 * sin(4.004 * x) * exp(-6 * t)) *
        exp(-2.45 * t),
    );
    const strings = sample(
      63,
      7,
      (x, t) =>
        (1 - exp(-2.2 * t)) *
        (0.54 * sin(0.998 * x) + 0.42 * sin(1.002 * x) + 0.13 * sin(2 * x)) *
        exp(-0.36 * t),
    );
    const bass = sample(
      45,
      6,
      (x, t) => (1 - exp(-14 * t)) * (sin(x) + 0.25 * sin(2 * x) + 0.08 * sin(3 * x)) * exp(-0.74 * t),
    );
    return { key, harp, strings, bass };
  }

  function ambience(ctx) {
    const impulse = ctx.createBuffer(2, ctx.sampleRate * 1.75, ctx.sampleRate);
    for (let side = 0; side < 2; side++) {
      const samples = impulse.getChannelData(side);
      let smooth = 0;
      for (let i = Math.floor(ctx.sampleRate * 0.024); i < samples.length; i++) {
        smooth = 0.72 * smooth + 0.28 * (Math.random() * 2 - 1);
        samples[i] = smooth * Math.exp((-3.75 * i) / ctx.sampleRate);
      }
    }
    return impulse;
  }

  // Mix the score once. Wrap each note's decaying tail onto the opening beat.
  // Native looping keeps the tempo even if background tab timers are throttled.
  async function render(index, id) {
    const { bpm, root, scale, harp, bars } = pieces[index];
    const eighth = 30 / bpm;
    const bar = eighth * harp.length;
    const length = Math.round(bar * bars.length * rate);
    const loop = context.createBuffer(2, length, rate);
    const left = loop.getChannelData(0);
    const right = loop.getChannelData(1);

    function note(voice, midi, start, level, pan, duration) {
      const step = 2 ** ((midi - voice.root) / 12);
      const angle = ((1 + pan) * Math.PI) / 4;
      const l = level * Math.cos(angle),
        r = level * Math.sin(angle);
      const data = voice.data;
      const frames = Math.min(Math.round(duration * rate), Math.floor((data.length - 1) / step));
      let dest = Math.round(start * rate);
      for (let frame = 0; frame < frames; frame++) {
        if (dest === length) dest = 0;
        const pos = frame * step;
        const j = Math.floor(pos);
        const envelope = Math.min(1, (frames - frame) / (frames * 0.43));
        const value = (data[j] + (pos - j) * (data[j + 1] - data[j])) * envelope;
        left[dest] += l * value;
        right[dest] += r * value;
        dest++;
      }
    }

    let lastYield = performance.now();
    for (const [i, [chord, line]] of bars.entries()) {
      const start = i * bar;
      note(voices.bass, chord[0], start, 0.107, 0, bar + 0.25);
      for (let j = 1; j <= 4; j++) {
        note(voices.strings, chord[j], start + j * 0.029, 0.043, j % 2 ? -0.54 : 0.54, bar + 0.9);
      }
      for (let k = 0; k < line.length; k++) {
        const time = start + eighth * k;
        if (harp[k] !== '.') {
          const pitch = chord[harp[k]] + (index === 2 && k === 3 ? 12 : 0);
          note(voices.harp, pitch, time + 0.018, k % 2 ? 0.059 : 0.071, k % 3 ? -0.28 : 0.3, 1.85);
        }
        if (line[k] !== '.') {
          const pitch = root + scale[Number(line[k]) - 1];
          note(voices.key, pitch, time, k ? 0.139 : 0.162, 0.07, 3.6);
          if (index === 2 && !k && i % 2 === 0) {
            note(voices.harp, pitch + 12, time + eighth * 1.5, 0.025, -0.44, 1.25);
          }
        }
      }
      // Leave room for animation frames and cancel superseded selections.
      if (performance.now() - lastYield > 8) {
        await (window.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0)));
        if (id !== request) return;
        lastYield = performance.now();
      }
    }

    return loop;
  }

  // Add a licensed recording here with a stable id and a same-origin audio
  // file, e.g. { id: 'harbor', title: 'Harbor', src: 'assets/audio/harbor.mp3',
  // listen: 'https://…' }. A blank source is an invitation to pick a local file.
  const records = [
    { id: 'sea', title: 'Sea Breeze', score: 0 },
    { id: 'glow', title: 'Afterglow', score: 1 },
    { id: 'stars', title: 'Star Trails', score: 2 },
    { id: 'home', title: 'All The Way Home', artist: 'WIM', bvid: 'BV149LDzVELy' },
    { id: 'phone', title: 'Dancing With My Phone', artist: 'HYBS', bvid: 'BV1Br4y1S7fP' },
  ];
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn());
  let selection = 0,
    phase = 'idle',
    volume = 0.8,
    offset = 0,
    serial = 0;
  let player, input, meter, stream;
  const bands = new Uint8Array(128);
  let context,
    voices,
    impulse,
    current,
    suspendTimer,
    request = 0;
  const buffers = new Map();

  function fade(immediate = false) {
    if (!current) return;
    const { source, gain } = current;
    const now = context.currentTime;
    if (immediate) {
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
      source.stop(now);
    } else {
      gain.setTargetAtTime(0, now, 0.046);
      source.stop(now + 0.36);
    }
    current = null;
  }

  // Unlock the fallback audio from the listener's gesture, before any network wait.
  async function prepare() {
    clearTimeout(suspendTimer);
    if (!context || context.state === 'closed') {
      context = new AudioContext();
      meter = context.createAnalyser();
      meter.fftSize = 256;
      meter.connect(context.destination);
    }
    await context.resume();
  }

  async function score(trackIndex, id) {
    await prepare();
    if (id !== request) return;
    voices ??= instruments();
    impulse ??= ambience(context);
    if (!buffers.has(trackIndex)) {
      const audio = await render(trackIndex, id);
      if (id !== request) return;
      buffers.set(trackIndex, audio);
    }
    fade();
    const source = context.createBufferSource();
    const room = context.createConvolver();
    const wet = context.createGain();
    const output = context.createGain();
    source.buffer = buffers.get(trackIndex);
    source.loop = true;
    room.buffer = impulse;
    wet.gain.value = 0.72;
    source.connect(room).connect(wet).connect(output);
    source.connect(output).connect(meter);
    output.gain.value = 0;
    output.gain.setTargetAtTime(volume, context.currentTime, 0.055);
    source.onended = () => {
      source.disconnect();
      room.disconnect();
      output.disconnect();
    };
    source.start(0, offset);
    current = { source, gain: output.gain, start: context.currentTime - offset };
  }

  function progress() {
    const duration =
      current?.source.buffer.duration || player?.duration || buffers.get(records[selection]?.score)?.duration;
    const time = current ? (context.currentTime - current.start) % duration : player?.currentTime || offset;
    return { time, duration: Number.isFinite(duration) ? duration : 0 };
  }

  function halt(immediate) {
    offset = progress().time;
    fade(immediate);
    player?.pause();
    clearTimeout(suspendTimer);
    suspendTimer = setTimeout(() => {
      if (context?.state === 'running') context.suspend().catch(() => {});
    }, 420);
  }

  function detach() {
    if (!player) return;
    const old = player;
    player = null;
    input?.disconnect();
    input = null;
    old.removeAttribute('src');
    old.load();
  }

  function stop(immediate = false) {
    ++request;
    phase = stream ? 'idle' : 'paused';
    halt(immediate);
    stream?.remove();
    stream = null;
    notify();
  }

  // The page owns this frame. Opening or dismissing a game dialog never
  // reparents it. An embed is not a direct audio source: its cross-origin
  // timeline and gain cannot be read or controlled by our Web Audio graph.
  function listen(item) {
    const frame = document.createElement('iframe');
    frame.className = 'rc-stream';
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.title = item.artist + ' · ' + item.title;
    frame.allow = 'autoplay';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const url = new URL('https://player.bilibili.com/player.html');
    url.search = new URLSearchParams({
      bvid: item.bvid,
      autoplay: '1',
      muted: '0',
      danmaku: '0',
      playsinline: '1',
    });
    frame.src = url.href;
    stream = frame;
    frame.addEventListener(
      'load',
      () => {
        if (stream !== frame) return;
        // The frame loaded. Only the provider knows whether sound was allowed.
        phase = 'stream';
        notify();
      },
      { once: true },
    );
    document.body.append(frame);
  }

  window.addEventListener('offline', () => {
    if (stream) {
      stop(true);
      site.toast(
        site.t('网络中断，可改听海岛原声或本机音乐。', 'Offline. Choose an island score or local track.'),
      );
    }
  });

  function fail() {
    ++request;
    phase = 'error';
    halt(true);
    detach();
    offset = 0;
    notify();
  }

  async function recording(item, id) {
    const src = new URL(item.local || item.src, document.baseURI);
    if (
      !item.local &&
      (src.origin !== location.origin || !['https:', 'http:', 'file:'].includes(src.protocol))
    ) {
      throw new Error('Recordings must be self-hosted');
    }
    const ready = prepare();
    if (!player) {
      const audio = (player = new Audio());
      audio.loop = true;
      audio.src = src.href;
      audio.addEventListener('error', () => {
        if (audio === player) fail();
      });
      audio.addEventListener('waiting', () => {
        if (audio === player && phase === 'playing') {
          phase = 'loading';
          notify();
        }
      });
      audio.addEventListener('playing', () => {
        if (audio === player && phase === 'loading' && context?.state === 'running') {
          phase = 'playing';
          notify();
        }
      });
      audio.addEventListener('pause', () => {
        if (audio === player && audio.paused && phase === 'playing') stop(true);
      });
      if (context && (item.local || location.protocol !== 'file:')) {
        input = context.createMediaElementSource(audio);
        input.connect(meter);
      }
    }
    player.volume = volume;
    if (request === id) await Promise.all([ready, player.play()]);
  }

  const available = (item) => !!item && (Number.isInteger(item.score) || !!item.local || !!item.src);
  async function play(index = selection) {
    const item = records[index];
    if (!item) return false;
    const online = item.bvid && !available(item);
    if (online && navigator.onLine === false) {
      site.toast(
        site.t('当前离线，可改听海岛原声或本机音乐。', 'Offline. Choose an island score or local track.'),
      );
      return false;
    }
    if (stream) stop(true);
    if (!available(item) && !online) return false;
    if (index === selection && phase === 'playing') return true;
    const id = ++request;
    if (index !== selection) {
      halt(!!online);
      detach();
      offset = 0;
      selection = index;
    }
    phase = 'loading';
    if (online) {
      listen(item);
      notify();
      return true;
    }
    notify();
    try {
      if (Number.isInteger(item.score)) await score(item.score, id);
      else await recording(item, id);
      if (id !== request) return false;
      phase = 'playing';
      notify();
      return true;
    } catch {
      if (id === request) fail();
      return false;
    }
  }
  function next(direction = 1) {
    for (let k = 1; k <= records.length; k++) {
      const i = (selection + k * direction + records.length) % records.length;
      if (available(records[i]) || (records[i].bvid && navigator.onLine !== false)) return play(i);
    }
  }
  function add(file, index = -1) {
    if (
      !(file instanceof File) ||
      !file.size ||
      !(file.type.startsWith('audio/') || /\.(mp3|wav|ogg|opus|m4a|flac|aac|webm)$/i.test(file.name))
    )
      return false;
    // Match a file selected in the OS picker entirely in memory. No filenames
    // or audio bytes are sent to any third party, or written to the save.
    if (index < 0) {
      const name = file.name
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^a-z]/g, '');
      index = records.findIndex((item) => {
        if (item.local || item.src) return false;
        if (item.id === 'home') return name.includes('allthewayhome');
        if (item.id === 'phone') return /danc(?:ing|e)withmyphone/.test(name);
        return false;
      });
    }
    if (!records[index] || available(records[index])) {
      const title = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[\p{Cc}\p{Bidi_Control}]/gu, '')
        .trim()
        .slice(0, 100);
      index = records.push({ id: 'local-' + ++serial, title: title || '♫', temporary: true }) - 1;
    }
    if (index === selection && stream) stop(true);
    records[index].local = URL.createObjectURL(file);
    notify();
    return true;
  }
  function remove(index) {
    const item = records[index];
    if (!item?.local) return;
    if (index === selection) {
      stop(true);
      detach();
      selection = 0;
      offset = 0;
    } else if (index < selection && item.temporary) selection--;
    URL.revokeObjectURL(item.local);
    delete item.local;
    if (item.temporary) records.splice(index, 1);
    notify();
  }
  window.airwaves = {
    play,
    stop,
    get streaming() {
      return !!stream;
    },
    prepare,
    next,
    add,
    remove,
    records,
    available,
    progress,
    get index() {
      return selection;
    },
    get phase() {
      return phase;
    },
    get active() {
      return !!stream || phase === 'playing' || phase === 'loading';
    },
    get volume() {
      return volume;
    },
    set volume(value) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      if (current) current.gain.setTargetAtTime(volume, context.currentTime, 0.03);
      if (player) player.volume = volume;
    },
    levels() {
      if (meter && phase === 'playing' && (!player || input)) meter.getByteFrequencyData(bands);
      else bands.fill(0);
      return bands;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
})();
