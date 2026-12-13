// Local player records are separate from the site's public identity. Each page
// captures one save prefix for its entire lifetime, including delayed callbacks.
(() => {
  'use strict';
  const registry = 'quetzal.players.v1.';
  const last = registry + 'last';
  const pin = registry + 'tab';
  const base = 'default';
  const validID = (id) => typeof id === 'string' && /^(?:default|[a-f0-9]{24})$/.test(id);
  const prefix = (id) => (id === base ? 'quetzal.' : 'quetzal.player.' + id + '.');
  const portraits = {
    hero: ['信使', 'Quetzal'],
    otter: ['栗子', 'Pip'],
    owl: ['墨点', 'Inky'],
    tortoise: ['石伯', 'Flint'],
    fox: ['柚枝', 'Yuzu'],
    gull: ['芦白', 'Reed'],
  };

  function get(key, tab = false) {
    try {
      return JSON.parse((tab ? sessionStorage : localStorage).getItem(key));
    } catch {
      return null;
    }
  }
  function put(key, value, tab = false) {
    try {
      const encoded = JSON.stringify(value);
      if (encoded === undefined) return false;
      (tab ? sessionStorage : localStorage).setItem(key, encoded);
      return true;
    } catch {
      return false;
    }
  }
  const clean = (value) => {
    if (typeof value !== 'string' || value.length > 64) return '';
    const text = value.trim().normalize('NFC');
    // Reject control characters and direction overrides. A name is only a
    // display label and is never used as a storage key, markup, or a URL.
    if (
      !text ||
      Array.from(text).length > 16 ||
      /[\p{Cc}\p{Bidi_Control}]/u.test(text) ||
      !/[^\p{White_Space}\p{Cf}\p{M}]/u.test(text)
    )
      return '';
    return text;
  };
  function player(id) {
    const raw = get(registry + id);
    const label = clean(raw?.name);
    const avatar =
      typeof raw?.avatar === 'string' && Object.hasOwn(portraits, raw.avatar) ? raw.avatar : 'hero';
    const created = Number.isSafeInteger(raw?.created) && raw.created > 0 ? raw.created : 0;
    return { id, label, avatar, created };
  }
  // One key per person avoids lost registrations when two tabs create players
  // at once. A damaged name can be repaired without touching the save itself.
  function list() {
    const ids = new Set([base]);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(registry)) {
          const id = key.slice(registry.length);
          if (validID(id)) ids.add(id);
        } else {
          const match = /^quetzal\.player\.([a-f0-9]{24})\./.exec(key);
          if (match) ids.add(match[1]);
        }
      }
    } catch {
      return null;
    }
    return [...ids]
      .map(player)
      .sort((a, b) => (a.id === base ? -1 : b.id === base ? 1 : a.created - b.created));
  }
  const available = list();
  const current = [get(pin, true), get(last)].find((id) => available?.some((p) => p.id === id)) || base;
  if (available) put(pin, current, true);
  const scope = prefix(current);
  const safe = (key) => typeof key === 'string' && key.length > 0 && !/^players?\./.test(key);
  // Keep the snapshot that the current page's writer started from. The album
  // and other read-only views can re-read newer data without adopting it for
  // an older game that is still running in this tab.
  const snapshots = new Map();
  const stale = new Set();
  const ignoredFields = new Set(['__proto__', 'prototype', 'constructor', 'toString', 'valueOf']);
  let lastWarning = -Infinity;
  function conflict(key) {
    stale.add(key);
    const now = performance.now();
    if (now - lastWarning >= 4000) {
      lastWarning = now;
      // Replace any generic storage warning the caller shows on a false result.
      queueMicrotask(() => {
        const ui = window.site;
        if (!ui?.toast || !ui.t) return;
        ui.toast(
          ui.t(
            '另一标签页已更新这份存档。本页未覆盖它，请刷新后继续。',
            'Another tab updated this save. Your changes here were not saved. Reload to continue.',
          ),
        );
      });
    }
    return false;
  }
  function read(key, fallback) {
    if (!safe(key)) return fallback;
    try {
      const raw = localStorage.getItem(scope + key);
      if (!snapshots.has(key)) snapshots.set(key, raw);
      if (raw === null) return fallback;
      return JSON.parse(raw, (field, value) => (ignoredFields.has(field) ? undefined : value)) ?? fallback;
    } catch {
      // If storage becomes available later, never overwrite an existing slot
      // with a blank game that was started while the first read was blocked.
      if (!snapshots.has(key)) snapshots.set(key, null);
      return fallback;
    }
  }
  function write(key, value) {
    if (!safe(key)) return false;
    if (stale.has(key)) return conflict(key);
    try {
      const encoded = JSON.stringify(value);
      if (encoded === undefined) return false;
      const slot = scope + key;
      if (snapshots.has(key) && localStorage.getItem(slot) !== snapshots.get(key)) return conflict(key);
      localStorage.setItem(slot, encoded);
      snapshots.set(key, encoded);
      return true;
    } catch {
      return false;
    }
  }
  function display(p) {
    if (p.label) return p.label;
    const en = window.site?.config.lang === 'en';
    return p.id === base ? (en ? 'Default player' : '默认玩家') : (en ? 'Player ' : '玩家 ') + p.id.slice(-6);
  }
  const name = () => display(player(current));

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  function avatar(id) {
    const c = node('canvas', 'ip-avatar');
    c.width = c.height = 28;
    c.dataset.portrait = id;
    c.setAttribute('aria-hidden', 'true');
    Sprites.draw(c.getContext('2d'), id, 14, 16, { shadow: false });
    return c;
  }
  const unavailable = () =>
    site.t(
      '无法保存档案，请检查浏览器的本地存储设置或剩余空间。',
      'Cannot save profiles. Check browser storage permissions and free space.',
    );
  function switchTo(id) {
    if (!list()?.some((p) => p.id === id)) return false;
    // sessionStorage remembers the player in this tab across reloads. New tabs
    // without a selection start with the last player chosen in the browser.
    const pinned = put(pin, id, true);
    if (!pinned && get(pin, true) != null) return false;
    if (!put(last, id) && !pinned) return false;
    location.reload();
    return true;
  }
  function newID() {
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    return Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('');
  }
  function edit(existing) {
    const { t } = site;
    const d = site.open(
      existing ? t('编辑档案', 'Edit profile') : t('新建档案', 'New profile'),
      'bird',
      'ip-editor',
    );
    const label = node('label', 'ip-name-label', t('玩家名', 'Player name'));
    const input = node('input', 'ip-input');
    input.type = 'text';
    input.maxLength = 32;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.value = existing ? display(existing) : '';
    input.placeholder = t('1 至 16 个字符', '1 to 16 characters');
    label.append(input);
    const portraitsLabel = node('span', 'ip-portrait-label', t('选择头像', 'Choose a portrait'));
    const group = node('div', 'ip-choices');
    group.role = 'group';
    group.setAttribute('aria-label', portraitsLabel.textContent);
    let selected =
      existing?.avatar || Object.keys(portraits)[(list()?.length || 0) % Object.keys(portraits).length];
    function choose(id) {
      selected = id;
      for (const b of group.children) b.setAttribute('aria-pressed', b.dataset.avatar === id);
    }
    for (const [id, names] of Object.entries(portraits)) {
      const b = node('button', 'ip-choice');
      b.title = t(...names);
      b.setAttribute('aria-label', b.title);
      b.dataset.avatar = id;
      b.append(avatar(id));
      b.onclick = () => choose(id);
      group.append(b);
    }
    choose(selected);
    const hint = node(
      'p',
      'ip-feedback',
      existing
        ? t('更换名字或头像会保留现有进度。', 'Changing the name or portrait keeps your progress.')
        : t('新玩家从头开始，切换时会刷新此页。', 'Start a fresh adventure. This tab will reload.'),
    );
    hint.role = 'status';
    const buttons = node('div', 'ip-tools');
    const cancel = node('button', 'mini', t('取消', 'Cancel'));
    cancel.onclick = d.close;
    const save = node(
      'button',
      'mini gold ip-confirm',
      existing ? t('保存', 'Save') : t('创建并切换', 'Create & switch'),
    );
    buttons.append(cancel, save);
    function error(text, focus = false) {
      hint.classList.add('ip-error');
      hint.textContent = text;
      if (focus) input.focus();
    }
    save.onclick = () => {
      const label = clean(input.value);
      if (!label)
        return error(t('请输入 1 至 16 个可见字符。', 'Enter a name with 1 to 16 visible characters.'), true);
      const all = list();
      if (!all) return error(unavailable());
      const normalized = (s) => s.normalize('NFKC').toLowerCase();
      const duplicate = (p) =>
        p.id !== existing?.id &&
        (normalized(display(p)) === normalized(label) ||
          (p.id === base && !p.label && ['默认玩家', 'default player'].includes(normalized(label))));
      if (all.some(duplicate)) {
        return error(t('这个名字已有人使用，请换一个。', 'That name is in use. Try another.'), true);
      }
      const id = existing?.id || newID();
      const latest = all.find((p) => p.id === id);
      if (
        existing ? !latest || latest.label !== existing.label || latest.avatar !== existing.avatar : latest
      ) {
        return error(
          t('档案已在别处更新，请重新打开。', 'Profile changed in another tab. Reopen this panel.'),
        );
      }
      if (!put(registry + id, { name: label, avatar: selected, created: existing?.created || Date.now() }))
        return error(unavailable());
      if (existing) {
        d.close();
        window.dispatchEvent(new Event('profile-updated'));
      } else if (!switchTo(id)) {
        d.close();
        site.toast(unavailable());
      }
    };
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && !e.repeat) {
        e.preventDefault();
        save.click();
      }
    };
    d.body.append(label, portraitsLabel, group, hint, buttons);
    input.focus();
    input.select();
  }

  function open() {
    const { t } = site;
    const d = site.open(t('玩家档案', 'Player profiles'), 'book', 'ip-window');
    const info = node(
      'p',
      'ip-info',
      t(
        '进度和设置仅保存在此浏览器。共用设备的人都能切换档案，切换会刷新当前页。',
        'Progress and settings stay in this browser. Anyone using it can switch profiles. Switching reloads this tab.',
      ),
    );
    const active = node('div', 'ip-current');
    const others = node('div', 'ip-list');
    const make = node('button', 'mini gold ip-create', t('＋ 新建档案', '＋ New profile'));
    make.onclick = () => edit();
    d.body.append(active, others, make, info);
    function render() {
      const players = list();
      if (!players) {
        make.disabled = true;
        info.textContent = unavailable();
        info.classList.add('ip-error');
      }
      const self = players?.find((p) => p.id === current) || player(current);
      function card(p, isActive) {
        const row = node('div', 'ip-card');
        const text = node('div', 'ip-caption');
        const nick = node('bdi', 'ip-nickname', display(p));
        const detail = node('span', 'ip-detail');
        const save = get(prefix(p.id) + 'save1');
        const count = ['grove', 'ruins', 'summit'].filter((id) => save?.done?.[id] === true).length;
        const status =
          save?.done?.beacon === true
            ? t('灯塔已点亮', 'Beacon lit')
            : save?.started === true
              ? t('信物 ' + count + '/3', count + '/3 relics')
              : t('新旅程', 'New journey');
        detail.textContent = (p.id === base && p.label ? t('默认档案 · ', 'Default · ') : '') + status;
        if (isActive) text.append(node('span', 'ip-tag', t('当前玩家', 'Now playing')));
        text.append(nick, detail);
        const action = node(
          'button',
          isActive ? 'mini ip-edit' : 'mini ip-switch',
          isActive ? t('编辑', 'Edit') : t('切换', 'Switch'),
        );
        action.setAttribute('aria-label', action.textContent + ' · ' + display(p));
        action.disabled = !players;
        action.onclick = () => {
          if (isActive) edit(self);
          else if (!switchTo(p.id)) site.toast(unavailable());
        };
        row.append(avatar(p.avatar), text, action);
        return row;
      }
      active.replaceChildren(card(self, true));
      others.replaceChildren(...(players || []).filter((p) => p.id !== current).map((p) => card(p, false)));
      others.hidden = !others.childElementCount;
    }
    d.resume = render;
    render();
    const changed = (e) => {
      if (e.key === null || e.key?.startsWith(registry)) render();
    };
    window.addEventListener('storage', changed);
    d.destroy = () => window.removeEventListener('storage', changed);
    return d;
  }
  const nickname = () => player(current).label;
  window.IslandProfiles = { read, write, name, nickname, open };
})();
