// Moonwake Bay: one shared inventory, one save slot, one active venue.
(() => {
  'use strict';
  const materials = {
    coin: ['贝币', 'Shells', 'market'],
    berry: ['灯莓', 'Lampberry', 'farm'],
    flax: ['海麻', 'Sea flax', 'farm'],
    ore: ['铜矿', 'Copper', 'cave'],
    gem: ['月晶', 'Moonstone', 'cave'],
  };
  const venues = {
    home: ['月栖湾', 'Moonwake Bay', 'BayHarbor'],
    farm: ['星灯田', 'Lamp Farm', 'BayFarm'],
    cave: ['月晶矿洞', 'Moon Mine', 'BayCave'],
    market: ['潮汐集市', 'Tide Market', 'BayMarket'],
    forge: ['修造铺', 'Workshop', 'BayForge'],
    cottage: ['海边小屋', 'Cottage', 'BayCottage'],
    festival: ['星灯节', 'Lantern Fair', 'BayFestival'],
  };
  const plans = ['mill', 'bridge', 'arch', 'lantern'];
  const costs = {
    mill: { coin: 5, berry: 3, flax: 3 },
    bridge: { coin: 8, flax: 4, ore: 4 },
    arch: { coin: 8, berry: 5, ore: 2, gem: 1 },
    lantern: { coin: 16, flax: 5, ore: 4, gem: 3 },
  };
  const keys = Object.keys(materials);
  const natural = (n) => Number.isSafeInteger(n) && n >= 0;
  const record = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  function setup(game) {
    const bay = (game.bay = record(game.bay));
    for (const key of ['stock', 'built', 'farm', 'cave', 'market', 'cottage', 'festival', 'gifts'])
      bay[key] = record(bay[key]);
    for (const key of keys) if (!natural(bay.stock[key])) bay.stock[key] = 0;
    for (const key of plans) bay.built[key] = bay.built[key] === true;
    if (!plans.slice(0, 3).every((k) => bay.built[k])) bay.built.lantern = false;
    return bay;
  }
  function exchange(stock, cost, gain) {
    if (
      ![cost, gain].every((delta) =>
        Object.entries(delta).every(([key, n]) => Object.hasOwn(materials, key) && natural(n)),
      )
    )
      return false;
    const next = {};
    for (const key of keys) {
      const price = cost[key] ?? 0;
      next[key] = stock[key] - price + (gain[key] ?? 0);
      if (price > stock[key] || !natural(next[key])) return false;
    }
    Object.assign(stock, next);
    return true;
  }
  const progress = (game) => plans.filter((k) => game.bay?.built?.[k]).length;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const button = (title, cls, click) => {
    const btn = el('button', cls, title);
    btn.type = 'button';
    btn.onclick = click;
    return btn;
  };
  function openBay(game, persist, start) {
    const { t, config, motion, toast, chime } = site;
    const state = setup(game);
    const item = (key) => t(...materials[key]);
    const title = (key) => t(...venues[key]);
    const glyph = (key, size) => BayArt.icon(key, size);
    const dialog = site.open(title('home'), 'house', 'bay-window');
    const head = dialog.el.querySelector('.win-head');
    const back = button(t('回镇', 'Town'), 'bay-back', () => go('home'));
    back.prepend(glyph('back', 16));
    head.insertBefore(back, dialog.title);
    head.firstElementChild.classList.add('bay-home-icon');
    const hud = el('nav', 'bay-hud');
    hud.setAttribute('aria-label', t('物资与产地', 'Supplies and sources'));
    const screen = el('div', 'bay-stage');
    const content = el('div', 'bay-place');
    const footer = el('div', 'bay-guide');
    screen.append(content, footer);
    dialog.body.before(hud);
    dialog.body.append(screen);
    const numbers = {};
    const stockLabels = {};
    const growth = button('', 'bay-progress', () => go('forge'));
    const destinations = Object.fromEntries(keys.map((key) => [key, materials[key][2]]));
    const tally = () => progress(game);
    let venue,
      view,
      arrival,
      harborTime = 0,
      revision = 0,
      closed = false;
    for (const key of keys) {
      const b = button('', 'bay-supply', () => go(destinations[key]));
      b.dataset.stock = key;
      b.dataset.cursor = 'travel';
      const total = (numbers[key] = el('span', 'bay-amount'));
      const caption = el('span', 'bay-unit', item(key));
      b.append(glyph(key, 23), caption, total);
      stockLabels[key] = b;
      hud.append(b);
    }
    hud.append(growth);
    function hudUpdate() {
      for (const key of keys) {
        const n = state.stock[key],
          node = numbers[key];
        if (node.dataset.amount !== String(n)) {
          if (motion() && node.dataset.amount)
            node.animate([{ transform: 'translateY(-3px)', color: '#ffd451' }, { transform: 'none' }], {
              duration: 270,
            });
          node.dataset.amount = n;
          node.textContent = n < 10000 ? String(n) : Math.floor(n / 1000) + 'k';
          const label = item(key) + ' ' + n + ' · ' + title(destinations[key]);
          stockLabels[key].title = label;
          stockLabels[key].setAttribute('aria-label', label);
        }
      }
      if (growth.dataset.done !== String(tally())) {
        growth.dataset.done = tally();
        growth.replaceChildren(
          glyph('blueprint', 20),
          el('span', 'bay-unit', t('修复', 'Repairs')),
          el('span', 'bay-amount', tally() + '/4'),
        );
        growth.title = title('forge');
        growth.setAttribute('aria-label', title('forge') + ' ' + tally() + '/4');
      }
    }
    function save() {
      hudUpdate();
      persist();
    }
    // Earned in the original islands. Collected once, independent of visit order.
    const gifts = [
      ['welcome', true, { coin: 3 }, t('搬家礼', 'Housewarming')],
      [
        'courier',
        Object.values(game.courier?.delivered || {}).some(Boolean),
        { flax: 2 },
        t('信使邮袋', 'Courier parcel'),
      ],
      ['voyage', game.done.voyage, { gem: 1 }, t('逐星海', 'Starwake')],
      ['fishing', game.done.fish, { coin: 8 }, t('鱼类图鉴', 'Fish album')],
      ['lamp', game.done.beacon, { ore: 3 }, t('灯塔', 'Lighthouse')],
      ['puzzle', game.bag.key, { berry: 3, gem: 1 }, t('金钥匙', 'Gold Key')],
      ['stamps', window.SkyKeepsakes?.count() === 3, { coin: 5 }, t('天色印记', 'Sky stamps')],
    ];
    const collected = [];
    for (const [key, eligible, gain, caption] of gifts) {
      if (eligible && !state.gifts[key] && exchange(state.stock, {}, gain)) {
        state.gifts[key] = true;
        collected.push(
          caption +
            ' +' +
            Object.entries(gain)
              .map(([k, n]) => n + ' ' + item(k))
              .join(' · '),
        );
      }
    }
    function hub() {
      const goal = state.built.lantern ? 'festival' : 'forge';
      const group = el('div', 'bay-prompt');
      const text = el(
        'p',
        '',
        t(
          ...(state.festival.won
            ? BayStory.ending
            : state.built.lantern
              ? BayStory.festival
              : BayStory.intro),
        ),
      );
      const visits = [...BayStory.visits];
      let i = 0;
      const stories = button('', 'bay-rumor', () => {
        text.textContent = t(...visits[i++ % visits.length]);
        chime('step');
      });
      stories.title = t('听镇上的故事', 'Tales of the bay');
      stories.setAttribute('aria-label', stories.title);
      stories.append(glyph('book', 28));
      group.append(stories, text);
      const goLabel = state.built.lantern ? t('去灯会', 'Join fair') : t('修复计划', 'Repair plans');
      const action = button(goLabel, 'mini gold bay-next', () => go(goal));
      action.prepend(glyph(state.built.lantern ? 'lantern' : 'forge', 22));
      footer.append(group, action);
      if (collected.length) {
        const gift = el('p', 'bay-gift', collected.join('　'));
        gift.prepend(glyph('basket', 21));
        footer.append(gift);
        collected.length = 0;
      }
    }
    function go(next, opts = {}) {
      if (closed || !Object.hasOwn(venues, next)) return;
      if (next === 'festival' && !state.built.lantern) {
        next = 'forge';
        opts = { plan: 'lantern' };
      }
      if (next === venue) {
        if (next === 'forge') view?.select?.(opts.plan || view.plan);
        else if (next !== 'home') toast(title(next));
        return;
      }
      const was = venue;
      const cycle = ++revision;
      // Keep the walkers and mill at their last phase when returning to town.
      if (was === 'home') harborTime = view.time;
      arrival?.cancel();
      view?.destroy?.();
      venue = next;
      view = null;
      dialog.el.dataset.venue = venue;
      dialog.title.textContent = title(venue);
      dialog.body.scrollTop = 0;
      back.hidden = venue === 'home';
      content.replaceChildren();
      footer.replaceChildren();
      footer.hidden = venue !== 'home';
      const ctx = {
        state,
        t,
        lang: config.lang,
        motion,
        chime,
        toast,
        item,
        icon: glyph,
        costs,
        plans,
        options: venue === 'home' ? { harborTime } : opts,
        sky: () => document.documentElement.dataset.sky || 'day',
        active: () => cycle === revision && !closed && site.top() === dialog && !document.hidden,
        save: () => {
          if (cycle === revision && !closed) save();
        },
        trade(cost = {}, gain = {}) {
          if (closed || cycle !== revision || !exchange(state.stock, cost, gain)) return false;
          save();
          return true;
        },
        go: (id, parameters) => {
          if (cycle === revision) go(id, parameters);
        },
      };
      const View = window[venues[venue][2]];
      view = new View(content, ctx);
      if (venue === 'home') hub();
      for (const b of hud.children)
        b.classList.toggle(
          'bay-current',
          b === growth ? venue === 'forge' : destinations[b.dataset.stock] === venue,
        );
      save();
      if (was) {
        const focus = venue === 'home' ? content.querySelector('[data-venue="' + was + '"]') : back;
        focus?.focus({ preventScroll: true });
        if (motion())
          arrival = screen.animate(
            [
              { opacity: 0.5, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 170 },
          );
      }
    }
    // Repeated native dialog cancellation can be non-cancelable in Chromium.
    // Handle Escape before close requests so the browser and our modal stack agree.
    dialog.el.addEventListener(
      'keydown',
      (e) => {
        // Holding Enter after the focus change must not immediately press Back.
        if (e.repeat && e.key === 'Enter' && e.target === back) {
          e.preventDefault();
          return;
        }
        if (e.key !== 'Escape' || e.isComposing || site.top() !== dialog) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (venue !== 'home') go('home');
        else dialog.close();
      },
      true,
    );
    dialog.el.addEventListener(
      'cancel',
      (e) => {
        if (venue !== 'home' && e.cancelable) {
          e.preventDefault();
          e.stopImmediatePropagation();
          go('home');
        }
      },
      true,
    );
    dialog.pause = (paused) => {
      if (paused && arrival?.playState === 'running') arrival.pause();
      else if (!paused && arrival?.playState === 'paused') arrival.play();
      view?.pause?.(paused);
    };
    dialog.destroy = () => {
      closed = true;
      revision++;
      arrival?.cancel();
      view?.destroy?.();
      persist();
    };
    go('home');
    if (start === 'cottage') go('cottage');
  }
  window.Moonwake = { open: openBay, progress };
})();
