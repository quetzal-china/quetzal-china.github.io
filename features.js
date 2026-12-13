// All optional UI assets are local and explicitly enumerated. Each item is a
// classic script or stylesheet, so opening index.html from disk still works.
(() => {
  'use strict';
  const portfolio = ['portfolio.css', 'portfolio.js'];
  const features = {
    profile: portfolio,
    projects: [...portfolio, 'collection.css', 'collection.js'],
    contributions: [...portfolio, 'mail.css', 'mail.js'],
    atlas: ['game/atlas.css', 'game/atlas.js'],
    trial: ['game/puzzles.css', 'game/puzzles.js'],
    courier: ['game/courier.css', 'game/courier.js'],
    inn: ['game/inn.css', 'game/inn.js'],
    fish: ['game/fishing.css', 'game/fishing.js'],
    sail: ['voyage.js'],
    ending: ['game/ending.js'],
    radio: ['game/radio.css', 'game/radio-art.js', 'game/radio-night.js', 'game/radio-scenes.js', 'game/radio.js'],
    bay: [
      'game/bay/main.css',
      'game/bay/icons.js',
      'game/bay/story.js',
      'game/bay/harbor.css',
      'game/bay/harbor.js',
      'game/bay/main.js',
    ],
    forge: ['game/bay/workshop-art.js', 'game/bay/forge.js'],
  };
  for (const name of ['cottage', 'market', 'farm', 'cave', 'festival'])
    features[name] = ['game/bay/' + name + '.css', 'game/bay/' + name + '.js'];

  if (typeof document === 'undefined') {
    module.exports = features;
    return;
  }
  const revision = typeof assetVersions === 'undefined' ? {} : assetVersions;

  // Cache successful files, not failed requests. Changing panels while a request
  // is in flight must not cause a late dialog to open over a different activity.
  const ready = new Set(),
    requests = new Map();
  function request(path) {
    if (requests.has(path)) return requests.get(path);
    const css = path.endsWith('.css');
    const node = document.createElement(css ? 'link' : 'script');
    const src = revision[path] ? path + '?v=' + revision[path] : path;
    if (css) {
      node.rel = 'stylesheet';
      node.href = src;
    } else {
      node.async = false;
      node.src = src;
    }
    const task = new Promise((resolve, reject) => {
      const fail = () => {
        clearTimeout(timer);
        node.onerror = node.onload = null;
        node.remove();
        requests.delete(path);
        reject(new Error('Cannot load ' + path));
      };
      const timer = setTimeout(fail, 15000);
      node.onload = () => {
        clearTimeout(timer);
        ready.add(path);
        resolve();
      };
      node.onerror = fail;
    });
    requests.set(path, task);
    document.head.append(node);
    return task;
  }
  function prepare(key) {
    if (!Object.hasOwn(features, key)) return Promise.reject(new Error('Unknown feature'));
    return Promise.all(features[key].map(request));
  }
  let pending;
  function cancel() {
    if (!pending) return;
    clearTimeout(pending.delay);
    pending.message?.remove();
    pending.button?.removeAttribute('aria-busy');
    pending = null;
  }
  function ensure(key, open) {
    cancel();
    if (features[key].every((path) => ready.has(path))) return true;
    const parent = site.top();
    const button = document.activeElement?.closest('button');
    const job = (pending = { button });
    const valid = () => pending === job && site.top() === parent;
    const failed = () => {
      if (!valid()) return;
      cancel();
      site.toast(site.t('暂时没能载入，请再点一次。', 'Could not load. Select it again to retry.'));
    };
    button?.setAttribute('aria-busy', 'true');
    job.delay = setTimeout(() => {
      if (!valid()) return;
      const message = (job.message = document.createElement('div'));
      message.className = 'toast';
      message.role = 'status';
      message.textContent = site.t('正在载入…', 'Loading…');
      (parent?.el || document.body).append(message);
    }, 160);
    prepare(key).then(() => {
      if (!valid()) return;
      cancel();
      open();
    }, failed);
    return false;
  }

  // Start loading on expressed intent, never opening a venue or starting media.
  const preload = (e) => {
    if (navigator.connection?.saveData) return;
    const item = e.target.closest?.('button');
    if (!item) return;
    const key = item.dataset.action || item.dataset.venue || item.dataset.feature;
    if (Object.hasOwn(features, key)) prepare(key).catch(() => {});
  };
  document.addEventListener('pointerover', preload, { passive: true });
  document.addEventListener('focusin', preload);
  document.addEventListener('click', cancel, true);
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') cancel();
    },
    true,
  );
  window.IslandFeatures = { ensure, cancel };
})();
