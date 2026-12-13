// The scene clock has no dependency on the live player's lifetime or audio source.
(() => {
  'use strict';
  const frameMs = 1000 / 24;

  window.mountRadioScenes = (dialog, stage, band, signal) => {
    const { t, motion, read, write } = site;
    const variants = {
      studio: {
        label: t('录音室', 'Studio'),
        art: RadioArt,
        desc: t(
          'Clawd 戴着耳机，在夕阳下的海边录音室打碟。',
          'Clawd spins records in a seaside studio at sunset.',
        ),
      },
      ascii: {
        label: 'ASCII',
        art: RadioNight,
        desc: t('Clawd 在月下的码头听广播。', 'Clawd listens on a moonlit pier.'),
      },
    };
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    canvas.className = 'radio-drawing';
    const g = canvas.getContext('2d', { alpha: false });
    g.imageSmoothingEnabled = false;
    stage.append(canvas);
    const picker = document.createElement('div');
    picker.className = 'radio-choices';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', t('电台画风', 'Radio scene'));
    band.prepend(picker);
    const choices = {};
    const preferred = read('radio.scene', 'studio');
    let selected = preferred === 'ascii' ? 'ascii' : 'studio';
    let paused = false,
      animation = 0,
      lastStamp = null,
      elapsed = 0,
      previousFrame = -1,
      encore = null;
    const reduce = matchMedia('(prefers-reduced-motion:reduce)');
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'radio-motion';
    const pauseLabel = t('暂停画面', 'Pause animation'),
      resumeLabel = t('继续画面', 'Resume animation');

    function draw() {
      const tick = Math.floor(elapsed / frameMs);
      if (tick === previousFrame) return;
      previousFrame = tick;
      variants[selected].art.draw(g, tick / 24, encore);
    }
    function animate(now) {
      if (signal.aborted || document.hidden || paused || !motion() || site.top() !== dialog) {
        animation = 0;
        return;
      }
      if (lastStamp !== null) elapsed += Math.min(100, now - lastStamp);
      lastStamp = now;
      draw();
      animation = requestAnimationFrame(animate);
    }
    function update() {
      if (animation) cancelAnimationFrame(animation);
      lastStamp = null;
      previousFrame = -1;
      if (!motion()) {
        elapsed = 0;
        encore = null;
      }
      const interactive = !paused && selected === 'ascii';
      const hint = interactive ? t('点亮流星，唤起浪花', 'Send a shooting star and call the whale') : '';
      canvas.tabIndex = interactive ? 0 : -1;
      canvas.setAttribute('role', interactive ? 'button' : 'img');
      canvas.setAttribute('aria-label', variants[selected].desc + ' ' + hint);
      canvas.title = hint;
      canvas.dataset.cursor = interactive ? 'inspect' : 'normal';
      play.hidden = !motion();
      play.innerHTML = icon(paused ? 'play' : 'pause');
      play.title = paused ? resumeLabel : pauseLabel;
      play.setAttribute('aria-label', play.title);
      draw();
      if (!paused && motion() && !document.hidden && site.top() === dialog)
        animation = requestAnimationFrame(animate);
    }
    function select(key, remember = true) {
      selected = key;
      dialog.el.dataset.scene = key;
      for (const [k, button] of Object.entries(choices)) button.setAttribute('aria-pressed', String(k === key));
      if (remember) write('radio.scene', key);
      if (key === 'ascii') window.IslandTrips?.award?.('radio-2');
      elapsed = 0;
      encore = null;
      update();
    }

    for (const [id, variant] of Object.entries(variants)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.sceneChoice = id;
      b.textContent = variant.label;
      b.addEventListener('click', () => {
        if (selected !== id) select(id);
      });
      b.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const other = id === 'studio' ? 'ascii' : 'studio';
        choices[other].focus({ preventScroll: true });
        select(other);
      });
      choices[id] = b;
      picker.append(b);
    }
    picker.append(play);
    play.onclick = () => {
      paused = !paused;
      update();
    };
    function cue(x, y) {
      if (selected !== 'ascii' || paused) return;
      encore = { at: elapsed / 1000, x: Math.min(298, Math.max(18, x)), y: Math.max(18, y) };
      if (!motion()) RadioNight.draw(g, 0, { ...encore, at: -1 });
      window.IslandTrips?.award?.('radio-3');
      site.chime('step');
    }
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      if (e.detail === 0) cue(168, 64);
      else cue(((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 180) / r.height);
    });
    canvas.addEventListener('keydown', (e) => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        cue(168, 64);
      }
    });
    reduce.addEventListener('change', update, { signal });
    dialog.pause = update;
    signal.addEventListener('abort', () => cancelAnimationFrame(animation), { once: true });
    select(selected, false);
  };
})();
