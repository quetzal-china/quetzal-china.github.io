// Only a listener action loads the official player. The illustrated studio stays local.
(() => {
  'use strict';
  const official = 'https://clau.de/radio';
  const embed = 'https://www.youtube-nocookie.com/embed/tRsQsTMvPNg';
  const delays = [4000, 12000, 30000];
  const startup = 14000,
    stall = 10000;

  // Share the in-flight API load; failures must not poison later retries.
  let loading;
  function getAPI() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      const previous = window.onYouTubeIframeAPIReady;
      const ready = () => {
        finish();
        previous?.();
      };
      const timer = setTimeout(finish, 8000);
      function finish() {
        clearTimeout(timer);
        if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous;
        script.onerror = null;
        if (window.YT?.Player) resolve(window.YT);
        else {
          script.remove();
          loading = null;
          reject(new Error('YouTube player unavailable'));
        }
      }
      window.onYouTubeIframeAPIReady = ready;
      script.onerror = finish;
      document.head.append(script);
    });
    return loading;
  }

  window.openIslandRadio = (audio) => {
    const { t, open, motion, top } = site;
    const dialog = open('Claude FM', 'music', 'radio-room');
    dialog.el.querySelector('.win-head .ico').replaceWith(RadioArt.badge());
    const web = ['http:', 'https:'].includes(location.protocol);
    const add = (where, tag, cls, caption) => {
      const node = document.createElement(tag);
      node.className = cls;
      if (caption) node.textContent = caption;
      where.append(node);
      return node;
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
    const mode = add(strip, 'span', 'radio-mode');
    mode.setAttribute('role', 'status');
    const panel = add(dialog.body, 'div', 'radio-panel');
    const copy = add(panel, 'p', 'radio-copy');
    const controls = add(panel, 'div', 'radio-buttons');
    const external = add(controls, 'a', 'mini radio-open', t('新标签页', 'Open in tab'));
    external.href = official;
    external.target = '_blank';
    external.rel = 'noopener noreferrer';
    external.insertAdjacentHTML('beforeend', icon('arrow'));
    const local = add(controls, 'button', 'mini radio-local');
    const retry = add(controls, 'button', 'mini radio-retry');
    const toggle = add(controls, 'button', 'mini gold radio-tune');
    const labels = {
      idle: ['待机', 'STANDBY'],
      connecting: ['连接中', 'TUNING'],
      buffering: ['缓冲中', 'BUFFERING'],
      live: ['直播中', 'LIVE'],
      paused: ['已暂停', 'PAUSED'],
      blocked: ['等待播放', 'PRESS PLAY'],
      retry: ['正在重连', 'RETRYING'],
      local: ['本地配乐', 'LOCAL'],
      silent: ['等待收听', 'OFF AIR'],
      switching: ['切换中', 'SWITCHING'],
    };
    const idle = web
      ? t(
          '接收 Claude 的 YouTube 直播。信号中断时，海岛配乐会接上。',
          'Tune in to Claude on YouTube. Island music takes over if the signal drops.',
        )
      : t(
          '本地版可离线听海岛配乐，或在新标签页收听直播。',
          'Play island music offline or open the live stream in a new tab.',
        );
    const wasPlaying = audio.playing();
    let wanted = false,
      disposed = false,
      leaving = false,
      fallback = false,
      touched = false;
    let allowOnline = false;
    let phase = 'idle',
      player = null,
      frame = null,
      epoch = 0,
      failures = 0,
      reconnectTimer;
    let since = 0,
      lastTime = null,
      lastProgress = 0,
      started = 0,
      timerPending = false;
    const events = new AbortController();

    function status(key, message) {
      if (disposed) return;
      phase = key;
      dialog.el.dataset.state = key;
      mode.textContent = t(...labels[key]);
      copy.textContent = message;
      const waiting = key === 'paused' || key === 'blocked';
      retry.hidden = !web || (!['local', 'silent', 'retry'].includes(key) && !waiting);
      retry.textContent = waiting ? t('回到直播', 'Go live') : t('重试直播', 'Retry live');
      local.hidden =
        !['idle', 'live', 'silent', 'connecting', 'buffering'].includes(key) || (!web && key === 'idle');
      local.textContent = key === 'silent' ? t('播放本地配乐', 'Play local') : t('本地配乐', 'Local music');
      toggle.innerHTML = key === 'idle' ? icon('play') : '<i class="radio-stop" aria-hidden="true"></i>';
      toggle.append(
        key === 'idle' ? (web ? t('站内收听', 'Tune in') : t('听本地配乐', 'Play local')) : t('停止', 'Stop'),
      );
    }
    function release() {
      ++epoch;
      clearTimeout(reconnectTimer);
      timerPending = false;
      const obsolete = player;
      player = null;
      try {
        obsolete?.destroy();
      } catch {
        /* A failed iframe may have already detached. */
      }
      frame?.remove();
      frame = null;
      canvas.hidden = false;
      RadioArt.draw(g, 0);
    }
    function stop() {
      wanted = false;
      fallback = false;
      failures = 0;
      release();
      if (touched) audio.set(false);
      status('idle', idle);
    }
    function recovered() {
      if (!wanted || disposed || !fallback || navigator.onLine === false || !allowOnline) return;
      if (document.hidden) {
        timerPending = true;
        return;
      }
      tune();
    }
    function switchToLocal(reason, auto = true) {
      const keep = audio.playing() && fallback && phase !== 'silent' && phase !== 'switching';
      release();
      fallback = true;
      allowOnline = auto && wanted;
      const token = epoch;
      if (auto && navigator.onLine !== false && failures < delays.length) {
        timerPending = true;
        reconnectTimer = setTimeout(recovered, delays[failures++]);
      }
      const tail = !wanted
        ? ''
        : navigator.onLine === false
          ? t(' 联网后重试。', ' Retrying when online.')
          : timerPending
            ? t(' 稍后自动重试。', ' Retrying soon.')
            : t(' 可手动重试。', ' Retry when ready.');
      const description = (
        reason +
        t(' 正在播放《' + audio.title() + '》。', ' Playing ' + audio.title() + ' locally.') +
        tail
      ).trim();
      if (keep) {
        status('local', description);
        return;
      }
      status('switching', t('正在接入本地配乐…', 'Starting local music…'));
      audio.set(true).then((ok) => {
        if (disposed || token !== epoch) return;
        status(
          ok ? 'local' : 'silent',
          ok
            ? description
            : t(
                '本地音乐无法播放，可重试或打开官方直播。',
                'Local audio unavailable. Retry or open the official stream.',
              ),
        );
      });
    }
    function failure(permanent = false) {
      if (!wanted || disposed || phase === 'paused' || phase === 'blocked') return;
      switchToLocal(
        permanent ? t('直播暂时不可用。', 'Stream unavailable.') : t('直播信号中断。', 'Signal lost.'),
        !permanent,
      );
    }
    function offline() {
      if (!wanted || disposed || phase === 'paused' || phase === 'blocked') return;
      switchToLocal(t('当前离线。', 'Offline.'));
    }
    function freeze(key) {
      if (phase === key) return;
      if (fallback) audio.set(false);
      fallback = false;
      status(
        key,
        key === 'paused'
          ? t('已暂停。点播放器继续，或重新接收最新直播。', 'Paused. Resume in the player or jump back to live.')
          : t('浏览器未自动播放，请点视频中的播放键。', 'Press play in the video to start listening.'),
      );
    }
    function onState(value) {
      const now = performance.now();
      if (value === 1) {
        if (phase === 'live') return;
        if (fallback) {
          audio.set(false);
          player?.unMute?.();
        }
        fallback = false;
        lastTime = null;
        lastProgress = started = now;
        status(
          'live',
          t(
            '已接通官方直播。关闭窗口会停止收听。',
            'Listening to Claude FM. Closing this window disconnects the player.',
          ),
        );
      } else if (value === 2) {
        freeze('paused');
      } else if (value === 3) {
        if (phase !== 'buffering') since = now;
        status(
          'buffering',
          fallback
            ? t('本地配乐继续播放，正在恢复直播。', 'Local music continues while the stream buffers.')
            : t(
                '正在缓冲。长时间没有信号会切到本地配乐。',
                'Buffering. Island music will take over if the stream stalls.',
              ),
        );
      } else if (value === 0) {
        failure(true);
      }
    }
    async function tune() {
      if (!web || disposed) return;
      release();
      const token = epoch;
      const valid = () => !disposed && wanted && token === epoch;
      if (navigator.onLine === false) {
        offline();
        return;
      }
      allowOnline = false;
      since = performance.now();
      started = 0;
      lastTime = null;
      status(
        fallback ? 'retry' : 'connecting',
        fallback
          ? t('本地配乐继续播放，正在重连直播。', 'Local music continues while reconnecting.')
          : t('正在连接 Claude FM…', 'Connecting to Claude FM…'),
      );
      try {
        const api = await getAPI();
        if (!valid()) return;
        const url = new URL(embed);
        // Reconnect muted, then let the local track yield when playback actually starts.
        url.search = new URLSearchParams({
          autoplay: fallback ? '0' : '1',
          enablejsapi: '1',
          origin: location.origin,
          playsinline: '1',
          rel: '0',
        });
        frame = document.createElement('iframe');
        frame.title = 'Claude FM · YouTube';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.src = url.href;
        canvas.hidden = true;
        stage.append(frame);
        player = new api.Player(frame, {
          events: {
            onReady(event) {
              if (!valid()) return;
              if (fallback) {
                event.target.mute?.();
                event.target.playVideo();
              } else if (event.target.getPlayerState() === 1) onState(1);
            },
            onStateChange(event) {
              if (valid()) onState(event.data);
            },
            onAutoplayBlocked() {
              if (valid()) freeze('blocked');
            },
            onError(event) {
              if (valid()) failure([2, 100, 101, 150, 153].includes(event.data));
            },
          },
        });
      } catch {
        if (valid()) failure();
      }
    }
    function request() {
      wanted = touched = true;
      failures = 0;
      if (!fallback) audio.set(false);
      audio.prepare().catch(() => {});
      tune();
    }
    function localOnly() {
      touched = true;
      wanted = false;
      switchToLocal('', false);
    }
    function watch() {
      if (!wanted || document.hidden || disposed) return;
      const now = performance.now();
      if (phase === 'connecting' || phase === 'retry') {
        if (now - since >= startup) failure();
      } else if (phase === 'buffering') {
        if (now - since >= stall) failure();
      } else if (phase === 'live') {
        try {
          if (player?.getPlayerState() === 2) {
            freeze('paused');
            return;
          }
          const time = player?.getCurrentTime();
          if (Number.isFinite(time) && (lastTime === null || Math.abs(time - lastTime) > 0.1)) {
            lastProgress = now;
            lastTime = time;
          }
          if (now - lastProgress >= stall) failure();
          else if (now - started > 20000) failures = 0;
        } catch {
          failure();
        }
      }
    }
    toggle.onclick = () => (phase === 'idle' ? (web ? request() : localOnly()) : stop());
    local.onclick = localOnly;
    retry.onclick = request;
    external.onclick = () => {
      leaving = true;
      audio.set(false);
      dialog.close();
    };
    status('idle', idle);
    const listen = { signal: events.signal };
    window.addEventListener('offline', offline, listen);
    window.addEventListener('online', recovered, listen);
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) return;
        since = lastProgress = performance.now();
        if (timerPending && wanted && fallback && navigator.onLine !== false) recovered();
      },
      listen,
    );
    const watchdog = setInterval(watch, 750);
    let moving = false;
    const redraw = setInterval(() => {
      if (frame || document.hidden || top() !== dialog) return;
      if (motion() || moving) {
        moving = motion();
        RadioArt.draw(g, moving ? performance.now() / 1000 : 0);
      }
    }, 100);
    dialog.destroy = () => {
      disposed = true;
      wanted = false;
      events.abort();
      clearInterval(redraw);
      clearInterval(watchdog);
      release();
      if (touched && !leaving) audio.set(wasPlaying);
    };
  };
})();
