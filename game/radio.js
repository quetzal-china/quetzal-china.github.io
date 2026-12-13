// Only a direct listening request connects to YouTube. The tuner art is local.
(() => {
  'use strict';
  const official = 'https://clau.de/radio';
  const station = 'https://www.youtube-nocookie.com/embed/tRsQsTMvPNg?autoplay=1&playsinline=1&rel=0';
  window.openIslandRadio = (muteLocal) => {
    const { t, open, motion, top } = site;
    const dialog = open('Claude FM', 'music', 'radio-room');
    const web = ['http:', 'https:'].includes(location.protocol);
    const add = (where, tag, cls, caption) => {
      const el = document.createElement(tag);
      el.className = cls;
      if (caption) el.textContent = caption;
      where.append(el);
      return el;
    };
    const stage = add(dialog.body, 'div', 'radio-stage');
    const canvas = add(stage, 'canvas', 'radio-drawing');
    canvas.width = 320;
    canvas.height = 180;
    canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d');
    RadioArt.draw(g, 0);
    const strip = add(dialog.body, 'div', 'radio-band');
    add(strip, 'span', 'radio-call', 'CLAUDE FM');
    add(strip, 'i', 'radio-scale').setAttribute('aria-hidden', 'true');
    add(strip, 'span', 'radio-mode', 'LO-FI');
    const panel = add(dialog.body, 'div', 'radio-panel');
    const copy = add(
      panel,
      'p',
      'radio-copy',
      web
        ? t(
            '接通 Claude 的 YouTube 直播。想边玩边听，可以在新标签页打开。',
            'Tune in to Claude on YouTube, or open a new tab to listen while playing.',
          )
        : t(
            '离线版通过新标签页打开 Claude 的 YouTube 直播，需要联网。',
            'This local copy opens Claude’s YouTube broadcast in a new tab. An internet connection is needed.',
          ),
    );
    const controls = add(panel, 'div', 'radio-buttons');
    const external = add(
      controls,
      'a',
      web ? 'mini radio-open' : 'mini gold radio-open',
      t('新标签页收听', 'Open live stream'),
    );
    external.href = official;
    external.target = '_blank';
    external.rel = 'noopener noreferrer';
    external.insertAdjacentHTML('beforeend', icon('arrow'));
    external.onclick = () => {
      muteLocal();
      dialog.close();
    };
    let player = null;
    function stop() {
      player?.remove();
      player = null;
      canvas.hidden = false;
      RadioArt.draw(g, 0);
    }
    if (web) {
      const toggle = add(controls, 'button', 'mini gold radio-tune');
      const render = () => {
        toggle.innerHTML = icon(player ? 'pause' : 'play');
        toggle.append(player ? t('断开电台', 'Disconnect') : t('站内收听', 'Tune in'));
      };
      const welcome = copy.textContent;
      toggle.onclick = () => {
        if (player) {
          stop();
          copy.textContent = welcome;
        } else {
          muteLocal();
          canvas.hidden = true;
          player = document.createElement('iframe');
          player.title = 'Claude FM · YouTube';
          player.referrerPolicy = 'strict-origin-when-cross-origin';
          player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
          player.allowFullscreen = true;
          player.src = station;
          stage.append(player);
          copy.textContent = t(
            '关掉窗口即停止收听。若播放器不可用，请用新标签页打开官方直播。',
            'Closing this window stops playback. If the player is unavailable, open the live stream in a new tab.',
          );
        }
        render();
      };
      render();
    }
    let wasMoving = false;
    const timer = setInterval(() => {
      if (player || document.hidden || top() !== dialog) return;
      if (motion() || wasMoving) {
        wasMoving = motion();
        RadioArt.draw(g, wasMoving ? performance.now() / 1000 : 0);
      }
    }, 100);
    dialog.destroy = () => {
      clearInterval(timer);
      player?.remove();
    };
  };
})();
