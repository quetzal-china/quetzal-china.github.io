// Bellport keepsakes. The book is read-only. Only pixels on an earned card
// can leave the browser, and only in response to a download or share gesture.
(() => {
  'use strict';

  const get = (value) => (typeof value === 'string' ? value : '');
  const serial = (n) => String(n).padStart(3, '0');
  function element(tag, cls, ...parts) {
    const node = document.createElement(tag);
    node.className = cls;
    for (const part of parts) if (part !== null) node.append(part);
    return node;
  }
  function button(kind, label, callback) {
    const b = element('button', kind, label);
    b.type = 'button';
    b.onclick = callback;
    return b;
  }
  function symbol(name) {
    const tile = element('span', 'ia-symbol');
    tile.setAttribute('aria-hidden', 'true');
    tile.innerHTML = window.icon(name);
    return tile;
  }

  // Pass only the public catalogue fields to the illustration renderer.
  function readBook() {
    return window.IslandTrips.items().map(
      ({ id, group, title, desc, number, lang, unlocked, category, region, regionEn, motif }) => ({
        id,
        group,
        title: get(title),
        desc: get(desc),
        number,
        lang,
        unlocked: !!unlocked,
        category: get(category),
        region: get(region) || window.IslandCardArt.groupName?.(group, lang) || '',
        regionEn: get(regionEn),
        motif: get(motif),
      }),
    );
  }
  function shelf(item) {
    return [...new Set([item.category, item.region].filter(Boolean))].join(' · ');
  }
  function image(item) {
    const icon = element('canvas', 'ia-icon');
    icon.setAttribute('aria-hidden', 'true');
    window.IslandCardArt.icon(icon, item);
    return icon;
  }
  function lock() {
    const shape = element('span', 'ia-lock');
    shape.setAttribute('aria-hidden', 'true');
    return shape;
  }

  // Prepare once per open page. On phones the actual share() must run in the
  // original click handler, before a promise can consume transient activation.
  function preparePrint(canvas, item, actions, status) {
    const { t } = window.site;
    const fileName = 'islands-' + serial(item.number) + '.png';
    let alive = true,
      printFrame = 0,
      png = null,
      file = null;
    const save = button('mini gold ia-download', t('保存 PNG', 'Save PNG'), () => {
      if (!png || !alive) return;
      const objectURL = URL.createObjectURL(png);
      try {
        const a = element('a', '');
        a.href = objectURL;
        a.download = fileName;
        a.hidden = true;
        actions.append(a);
        a.click();
        a.remove();
      } finally {
        // Give the navigation task a chance to take ownership before revoking.
        setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
      }
    });
    const native = t('分享', 'Share');
    const help = t('如何分享', 'How to share');
    const manual = t(
      '此浏览器无法直接分享图片。保存 PNG 后，就能把它发给朋友。',
      'Direct sharing is unavailable. Save the PNG and send it from your files.',
    );
    const share = button('mini ia-share', native, async () => {
      if (!alive || !png) return;
      if (!file) {
        status.textContent = manual;
        save.focus({ preventScroll: true });
        return;
      }
      share.disabled = true;
      try {
        await navigator.share({ files: [file] });
        if (alive) status.textContent = t('纪念卡已交给分享面板。', 'Card sent to the share sheet.');
      } catch (error) {
        if (!alive) return;
        if (error?.name === 'AbortError') {
          status.textContent = t('已取消分享。', 'Sharing cancelled.');
        } else {
          status.textContent = manual;
          file = null;
          share.textContent = help;
        }
      } finally {
        if (alive) share.disabled = false;
      }
    });
    save.disabled = share.disabled = true;
    actions.append(save, share);
    status.textContent = t('正在冲印…', 'Preparing PNG…');
    function finish(blob) {
      cancelAnimationFrame(printFrame);
      if (!alive) return;
      if (!blob) {
        actions.hidden = true;
        status.textContent = t(
          '冲印失败，关掉这张卡再试一次。',
          'Could not prepare the image. Reopen this card to retry.',
        );
        return;
      }
      png = blob;
      try {
        if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
          const art = new File([png], fileName, { type: 'image/png', lastModified: 0 });
          if (navigator.canShare({ files: [art] })) file = art;
        }
      } catch {
        /* Browser or document policy disabled file transfer. */
      }
      share.textContent = file ? native : help;
      save.disabled = share.disabled = false;
      status.textContent = t(
        '图片仅含卡面，无昵称或存档。',
        'Only the artwork is included. No player name or save data.',
      );
    }
    const encode = () => {
      if (!alive) return;
      try {
        window.IslandCardArt.draw(canvas, item);
        // Chromium schedules PNG encoding between frames. A completely still
        // page can otherwise wait for the idle-task timeout. No pixels move.
        const until = performance.now() + 250;
        const tick = (now) => {
          if (alive && now < until) printFrame = requestAnimationFrame(tick);
        };
        printFrame = requestAnimationFrame(tick);
        canvas.toBlob(finish, 'image/png');
      } catch {
        finish(null);
      }
    };
    // Let the real heading and description request just the glyphs they use.
    // Closing the view during font loading or encoding invalidates the task.
    if (document.fonts) {
      canvas.getBoundingClientRect();
      document.fonts.ready.then(encode, encode);
    } else encode();
    return () => {
      alive = false;
      cancelAnimationFrame(printFrame);
      file = null;
      png = null;
    };
  }

  function preview(items, initial, origin) {
    const { t, open } = window.site;
    const dialog = open(t('纪念卡', 'Keepsake'), 'spark', 'island-card-view');
    const plate = element('div', 'ia-plate');
    const text = element('div', 'ia-caption');
    const prev = button('mini ia-prev', symbol('back'), () => turn(-1));
    const next = button('mini ia-next', symbol('back'), () => turn(1));
    prev.setAttribute('aria-label', t('上一张', 'Previous card'));
    next.setAttribute('aria-label', t('下一张', 'Next card'));
    const counter = element('span', 'ia-position');
    const nav = element('div', 'ia-flip', prev, counter, next);
    nav.hidden = items.length === 1;
    const panel = element('div', 'ia-info', text, nav);
    const frame = element('div', 'ia-page', plate, panel);
    text.setAttribute('aria-live', 'polite');
    text.setAttribute('aria-atomic', 'true');
    dialog.body.append(frame);
    let index = initial,
      dispose;
    function draw() {
      dispose?.();
      dispose = null;
      const item = items[index];
      const earned = item.unlocked;
      counter.textContent = index + 1 + ' / ' + items.length;
      frame.classList.toggle('ia-earned', earned);
      const code = element('b', '', 'No. ' + serial(item.number));
      const group = element('div', 'ia-heading', code, shelf(item));
      const title = element('h3', 'ia-title', item.title);
      const detail = element('p', 'ia-desc', item.desc);
      text.replaceChildren(group, title, detail);
      plate.replaceChildren();
      plate.classList.toggle('ia-dark', !earned);
      if (earned) {
        const canvas = element('canvas', 'ia-art');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', item.title);
        plate.append(canvas);
        const actions = element('div', 'ia-actions');
        const status = element('p', 'ia-notice');
        status.setAttribute('role', 'status');
        text.append(actions, status);
        dispose = preparePrint(canvas, item, actions, status);
      } else {
        const back = element('div', 'ia-back', image(item), lock());
        const clue = element('div', 'ia-clue', lock(), t('收集线索', 'How to unlock'));
        plate.append(back);
        detail.before(clue);
      }
      dialog.body.scrollTop = 0;
    }
    function turn(by) {
      index = (items.length + index + by) % items.length;
      draw();
    }
    dialog.el.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || items.length < 2) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const left = event.key === 'ArrowLeft';
      turn(left ? -1 : 1);
      (left ? prev : next).focus({ preventScroll: true });
    });
    dialog.destroy = () => {
      dispose?.();
      origin(index);
    };
    draw();
    return dialog;
  }

  function open(id) {
    const { t } = window.site;
    const items = readBook();
    const all = items.length;
    const found = items.reduce((sum, item) => sum + Number(item.unlocked), 0);
    const groups = new Map(items.map((item) => [item.group, item.region || item.category]));
    const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];
    const dialog = window.site.open(t('纪念卡册', 'Card album'), 'book', 'island-album');
    const root = element('div', 'ia-book');
    const label = t('已获得', 'Collected');
    const count = element('strong', 'ia-count', found + ' / ' + all);
    const progress = element('div', 'ia-progress');
    progress.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 12; i++)
      progress.append(element('i', all && (i + 1) * all <= found * 12 ? 'ia-gold' : ''));
    const badge = element('div', 'ia-badge', symbol('chest'), element('div', '', label, count, progress));
    const chooser = element('select', 'ia-group');
    chooser.setAttribute('aria-label', t('按分组浏览', 'Browse by group'));
    chooser.add(new Option(t('全部分组', 'All groups'), ''));
    if (categories.length > 1 && categories.length < groups.size) {
      const chapters = element('optgroup', '');
      chapters.label = t('类别', 'Collections');
      categories.forEach((name, i) => chapters.append(new Option(name, 'category:' + i)));
      chooser.append(chapters);
    }
    const places = element('optgroup', '');
    places.label = t('地点', 'Places');
    for (const [group, location] of groups) places.append(new Option(location, group));
    chooser.append(places);
    const choices = element('div', 'ia-filters');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', t('收集状态', 'Collection status'));
    const bar = element('div', 'ia-bar', badge, choices, element('div', 'ia-select', chooser));
    const grid = element('div', 'ia-grid');
    const results = element('div', 'ia-total');
    results.setAttribute('role', 'status');
    const region = element('div', 'ia-scroller', grid);
    const note = element(
      'div',
      'ia-bottom',
      results,
      element('span', '', t('点选卡片查看详情', 'Select a card to inspect')),
    );
    root.append(bar, region, note);
    dialog.body.append(root);
    let filter = 'all',
      filtered = [],
      selected = 0,
      returnIndex;
    function focus(index) {
      const choice = grid.children[index];
      if (!choice) return;
      if (grid.children[selected]) grid.children[selected].tabIndex = -1;
      selected = index;
      choice.tabIndex = 0;
      choice.focus({ preventScroll: true });
      choice.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function inspect(index) {
      preview(filtered, index, (i) => {
        returnIndex = i;
      });
    }
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                const tile = entry.target;
                if (!entry.isIntersecting || !grid.contains(tile)) continue;
                const item = filtered[Number(tile.dataset.index)];
                if (item && !tile.querySelector('canvas')) tile.prepend(image(item));
                observer.unobserve(tile);
              }
            },
            { root: region, rootMargin: '180px' },
          )
        : null;
    function render() {
      observer?.disconnect();
      grid.replaceChildren();
      selected = 0;
      for (const option of choices.children)
        option.setAttribute('aria-pressed', String(option.dataset.filter === filter));
      const group = chooser.value;
      const category = group.startsWith('category:') ? categories[Number(group.split(':')[1])] : null;
      filtered = items.filter((item) => {
        if (category ? item.category !== category : group && item.group !== group) return false;
        return filter === 'all' || item.unlocked === (filter === 'found');
      });
      results.textContent = t(
        '共 ' + filtered.length + ' 张',
        filtered.length + (filtered.length === 1 ? ' card' : ' cards'),
      );
      region.scrollTop = 0;
      if (!filtered.length) {
        const empty = element(
          'div',
          'ia-empty',
          symbol('book'),
          element('p', '', t('这一页还没有纪念卡。', 'No cards in this selection.')),
        );
        if (all)
          empty.append(
            button('mini', t('查看全部', 'Show all'), () => {
              chooser.value = '';
              filter = 'all';
              render();
              choices.firstElementChild.focus({ preventScroll: true });
            }),
          );
        grid.append(empty);
        return;
      }
      const fragment = document.createDocumentFragment();
      filtered.forEach((item, i) => {
        const tile = element('span', 'ia-tile');
        tile.dataset.index = String(i);
        const cell = button('ia-item', tile, () => inspect(i));
        cell.dataset.cardId = item.id;
        cell.dataset.tone = String((item.number - 1) % 5);
        cell.dataset.cursor = 'inspect';
        cell.dataset.locked = String(!item.unlocked);
        cell.tabIndex = i ? -1 : 0;
        cell.setAttribute('aria-haspopup', 'dialog');
        const state = item.unlocked ? label : t('未获得', 'Not collected');
        cell.setAttribute('aria-label', [serial(item.number), item.title, shelf(item), state].join(' · '));
        cell.title = cell.getAttribute('aria-label');
        const num = element('span', 'ia-no', serial(item.number));
        tile.append(num, item.unlocked ? symbol('spark') : lock());
        if (observer) observer.observe(tile);
        else tile.prepend(image(item));
        cell.append(element('span', 'ia-name', item.title));
        fragment.append(cell);
      });
      grid.append(fragment);
    }

    for (const [key, caption] of [
      ['all', t('全部', 'All')],
      ['found', label],
      ['locked', t('未获得', 'Missing')],
    ]) {
      const option = button('ia-filter', caption, () => {
        filter = key;
        render();
      });
      option.dataset.filter = key;
      choices.append(option);
    }
    chooser.onchange = render;
    grid.addEventListener('keydown', (event) => {
      const cell = event.target.closest('.ia-item');
      if (!cell || event.ctrlKey || event.altKey || event.metaKey) return;
      const index = Array.from(grid.children).indexOf(cell);
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const moves = {
        Home: 0,
        End: filtered.length - 1,
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        ArrowUp: index - cols,
        ArrowDown: index + cols,
      };
      if (Object.hasOwn(moves, event.key)) {
        event.preventDefault();
        focus(Math.max(0, Math.min(filtered.length - 1, moves[event.key])));
      }
    });
    dialog.destroy = () => observer?.disconnect();
    dialog.resume = () => {
      if (returnIndex != null) {
        focus(returnIndex);
        returnIndex = null;
      }
    };
    render();
    const initial = id == null ? -1 : items.findIndex((item) => item.id === id);
    if (initial >= 0) inspect(initial);
    return dialog;
  }
  window.IslandAlbum = { open };
})();
