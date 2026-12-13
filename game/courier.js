// The dispatch board is a view of the existing save. Only the game controller
// moves Quill or changes the active companion.
(() => {
  'use strict';

  const homes = { otter: 'harbor', owl: 'grove', tortoise: 'ruins', fox: 'summit', gull: 'beacon' };
  const friends = [
    { kind: 'chick', need: 1, name: ['雏鸟', 'Chick'] },
    { kind: 'crab', need: 3, name: ['寄居蟹', 'Crab'] },
    { kind: 'wisp', need: 5, name: ['灯灵', 'Wisp'] },
  ];
  const ranks = [
    ['见习信使', 'Rookie Courier'],
    ['沿岸信使', 'Coast Courier'],
    ['远航信使', 'Ocean Courier'],
    ['灯塔邮长', 'Postmaster'],
  ];

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text !== undefined) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    if (tag === 'canvas') el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function sprite(kind, npc = false) {
    const canvas = element('canvas', 'cg-sprite');
    canvas.width = canvas.height = npc ? 24 : 20;
    const ctx = canvas.getContext('2d');
    if (npc) Sprites.draw(ctx, kind, 12, 15, { t: 0, shadow: false });
    else FieldArt.draw(ctx, kind, 10, 10, { t: 0, shadow: false });
    return canvas;
  }

  // A tiny harbor frieze. The pennant boat gets closer to the pier with every delivery.
  function harbor(deliveries) {
    const view = element('div', 'cg-panorama');
    const art = element('canvas', 'cg-coast');
    const boat = element('canvas', 'cg-mailboat');
    art.width = 176;
    art.height = 40;
    boat.width = 25;
    boat.height = 21;
    let ctx = art.getContext('2d');
    const navy = '#183453',
      sea = '#0e79b9',
      foam = '#e4ffff',
      coral = '#fd5442',
      gold = '#ffd952';
    const rect = (color, x, y, w, h = 1) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    function cloud(x, y, w) {
      rect('#8fddff', x, y, w, 2);
      rect(foam, x + 2, y - 2, w - 5, 3);
      rect(foam, x + 5, y - 4, w - 11, 3);
      rect(foam, x + 8, y - 6, w - 19, 3);
    }
    cloud(7, 20, 27);
    cloud(79, 14, 33);
    cloud(147, 8, 28);
    for (const [x, y] of [
      [41, 9],
      [52, 6],
      [60, 11],
    ]) {
      rect(navy, x, y, 3);
      rect(navy, x + 3, y + 1, 2);
      rect(navy, x + 5, y, 3);
    }
    for (let i = 0; i < 8; i++) {
      rect('#48b0d4', 55 + i * 3, 23 - i, 88 - i * 6, i + 5);
      rect('#188cba', 86 + i * 4, 27 - i, 80 - i * 7, i + 1);
    }
    for (let x = 0; x < 176; x += 7) {
      rect(x % 2 ? '#b4f9ff' : sea, x, 30 + (x % 9), 1 + (x % 5));
    }
    // Harbor wall and landing.
    rect(navy, 99, 30, 77, 3);
    rect('#d19355', 99, 30, 77, 1);
    for (let x = 101; x < 129; x += 8) {
      rect(navy, x, 29, 3, 7);
      rect('#db9345', x + 1, 29, 1, 6);
      rect('#fff2bc', x, 29, 3);
    }
    for (let i = 0; i < 6; i++) {
      rect('#526582', 121 + i * 3, 29 - i, 55 - i * 3, 8 + i);
      rect(i > 2 ? '#7ecc45' : '#279764', 121 + i * 3, 28 - i, 55 - i * 3, 2);
    }
    for (let x = 124; x < 174; x += 6) {
      rect('#8b989b', x, 30 + (x % 5), 4, 2);
      rect('#2e5367', x + 2, 32 + (x % 5), 4);
    }
    for (let x = 132; x < 176; x += 7) {
      const y = 12 + ((x * 11) % 9);
      rect('#107361', x, y, 10, 6);
      rect('#28aa59', x + 1, y - 2, 8, 7);
      rect('#85d54a', x + 2, y - 3, 5, 4);
    }
    const roof = (x, y, h) => {
      for (let i = 0; i <= h; i++) {
        rect(navy, x - i - 1, y + i, i * 2 + 3);
        rect(i < 2 ? '#ff9f3e' : coral, x - i, y + i, i * 2 + 1);
      }
      rect(navy, x - h - 1, y + h + 1, h * 2 + 3);
    };
    // The red and white lighthouse is the same landmark as on the home screen.
    rect(navy, 145, 8, 10, 17);
    rect('#fffdd8', 146, 8, 6, 17);
    rect('#cad3cb', 152, 8, 2, 17);
    rect(coral, 146, 13, 8, 5);
    rect('#9c3744', 152, 13, 2, 5);
    rect(navy, 149, 19, 2, 4);
    rect(navy, 144, 10, 12, 1);
    rect(gold, 146, 6, 8, 4);
    rect(foam, 148, 7, 3, 2);
    roof(149, 1, 4);
    for (const [x, y] of [
      [164, 16],
      [136, 19],
    ]) {
      rect(navy, x - 5, y, 11, 9);
      rect('#ffefd2', x - 4, y, 9, 9);
      rect('#3777aa', x - 2, y + 4, 2, 2);
      rect('#914139', x + 2, y + 4, 2, 5);
      roof(x, y - 4, 5);
    }
    rect(foam, 113, 37, 55);
    ctx = boat.getContext('2d');
    rect(navy, 12, 0, 1, 18);
    rect(coral, 7, 1, 5, 2);
    for (let y = 0; y < 11; y++) {
      rect('#fffce6', 11 - Math.floor(y / 1.3), 4 + y, Math.floor(y / 1.3) + 1);
      rect(y > 8 ? '#ffb648' : '#ff6b41', 13, y + 4, Math.floor(y / 1.4) + 1);
    }
    rect(navy, 1, 16, 23, 1);
    rect(navy, 3, 17, 19, 2);
    rect(coral, 4, 17, 16);
    rect(foam, 0, 19, 24);
    boat.style.setProperty('--cg-deliveries', deliveries);
    view.append(art, boat);
    return view;
  }

  window.renderCourier = function renderCourier(container, options) {
    const { lang = 'zh', state, canEnterBeacon, travel, equip, motion = () => true } = options;
    const t = (zh, en) => (lang === 'en' ? en : zh);
    const read = (pair) => t(...pair);
    const place = (id) => window.Content?.name?.(id, lang) || IslandAtlas.nameOf(id, lang);
    const routes = window.CourierRoutes;
    const stage = (route) => (state.delivered[route.id] ? 2 : state.found[route.id] ? 1 : 0);
    const target = (route) => (stage(route) === 0 ? route.id : homes[route.recipient]);
    const locked = (route) => target(route) === 'beacon' && !canEnterBeacon;
    const count = routes.filter((r) => stage(r) === 2).length;
    const rank = friends.filter((f) => count >= f.need).length;
    const statuses = [t('待寻', 'Missing'), t('待送', 'Carrying'), t('签收', 'Delivered')];
    const board = element('div', 'cg-board');
    board.lang = t('zh-CN', 'en');
    board.classList.toggle('cg-motion', motion());
    const banner = element('div', 'cg-banner');
    const nameplate = element('div', 'cg-rank');
    const progress = element('div', 'cg-count');
    progress.append(
      element('span', '', t('已送达', 'Delivered')),
      element('b', '', count + ' / ' + routes.length),
    );
    const meter = element('span', 'cg-meter');
    meter.setAttribute('aria-hidden', 'true');
    for (let n = 0; n < routes.length; n++) meter.append(element('i', n < count ? 'cg-filled' : ''));
    progress.append(meter);
    nameplate.append(element('strong', '', read(ranks[rank])), progress);
    banner.append(harbor(count), sprite(count ? 'medal' : 'satchel'), nameplate);
    const mail = element('div', 'cg-mail');
    const list = element('div', 'cg-list');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', t('投递清单', 'Dispatches'));
    const slip = element('article', 'cg-slip');
    slip.setAttribute('aria-live', 'polite');
    const tabs = [];

    function choose(route) {
      const step = stage(route);
      const destination = target(route);
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.route === route.id));
      slip.dataset.step = String(step);
      const header = element('div', 'cg-slip-head');
      const topic = element('div', 'cg-topic');
      topic.append(
        element(
          'span',
          'cg-kind',
          step === 2 ? t('回信', 'Reply') : step ? t('邮袋里', 'In the bag') : t('寻物启事', 'Lost item'),
        ),
        element('h3', '', read(route.title)),
      );
      const stamp = element('div', 'cg-stamp');
      stamp.append(sprite(route.recipient, true));
      header.append(topic, stamp);
      const line = element('div', 'cg-address');
      const address = read(Legend.cast[route.recipient].name);
      line.append(
        element('span', '', read(route.item)),
        element('span', 'cg-arrow', '→'),
        element('span', '', address),
      );
      const message = element('p', 'cg-note', read([route.clue, route.found, route.thanks][step]));
      const footer = element('div', 'cg-foot');
      if (step === 2) {
        footer.append(element('span', 'cg-signed', '✓ ' + place(destination) + t(' · 已签收', ' · Delivered')));
      } else if (locked(route)) {
        const warning = element(
          'span',
          'cg-blocked',
          t('集齐三件信物，才能前往灯塔之心。', 'Find all three relics to enter the Beacon Core.'),
        );
        footer.append(warning);
      } else {
        const go = element('button', 'mini gold cg-go', t('前往', 'Go to ') + place(destination) + '  ›');
        go.dataset.destination = destination;
        go.onclick = () => travel(destination);
        footer.append(go);
      }
      slip.replaceChildren(header, line, message, footer);
      if (motion() && slip.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        slip.animate(
          [
            { opacity: 0.55, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 145, easing: 'ease-out' },
        );
      }
    }

    for (const [i, route] of routes.entries()) {
      const button = element('button', 'cg-route');
      const step = stage(route);
      button.dataset.route = route.id;
      button.dataset.step = String(step);
      const label = element('span', 'cg-label');
      label.append(element('strong', '', read(route.item)), element('span', '', place(route.id)));
      const status = element('span', 'cg-status', step === 2 ? '✓' : statuses[step]);
      button.setAttribute('aria-label', [read(route.item), place(route.id), statuses[step]].join(' · '));
      button.append(sprite(route.kind), label, status);
      button.onclick = () => choose(route);
      button.onkeydown = (event) => {
        const next = {
          ArrowLeft: i - 1,
          ArrowUp: i - 1,
          ArrowRight: i + 1,
          ArrowDown: i + 1,
          Home: 0,
          End: routes.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[(next + routes.length) % routes.length].focus();
        choose(routes[(next + routes.length) % routes.length]);
      };
      list.append(button);
      tabs.push(button);
    }
    mail.append(list, slip);
    const stable = element('div', 'cg-stable');
    const friendsTitle = element('h3', 'cg-friends-title', t('同行伙伴', 'Travel companions'));
    const active = element('span', 'cg-active');
    active.setAttribute('aria-live', 'polite');
    friendsTitle.append(active);
    const crew = element('div', 'cg-crew');
    const choices = [];
    function updateCompanions() {
      for (const [i, { kind, name, need }] of friends.entries()) {
        const chosen = state.companion === kind;
        const button = choices[i];
        const unavailable = count < need;
        button.setAttribute('aria-pressed', String(chosen));
        button.disabled = unavailable;
        const label = unavailable
          ? t('送达 ' + need + ' 件解锁', 'Unlock at ' + need)
          : chosen
            ? t('结束同行', 'Dismiss')
            : t('邀请同行', 'Invite');
        button.querySelector('small').textContent = label;
        button.setAttribute('aria-label', read(name) + ' · ' + label);
      }
      const friend = friends.find((f) => f.kind === state.companion);
      active.textContent = friend ? t(read(friend.name) + '正在跟随你', read(friend.name) + ' is following') : '';
    }
    for (const { name, kind } of friends) {
      const invite = element('button', 'cg-friend');
      invite.dataset.friend = kind;
      const desc = element('span', 'cg-label');
      desc.append(element('strong', '', read(name)), element('small', ''));
      invite.append(sprite(kind), desc);
      invite.onclick = () => {
        equip(state.companion === kind ? '' : kind);
        updateCompanions();
      };
      choices.push(invite);
      crew.append(invite);
    }
    updateCompanions();
    stable.append(friendsTitle, crew);
    board.append(banner, mail, stable);
    container.replaceChildren(board);
    choose(
      routes.find((r) => stage(r) === 1 && !locked(r)) ||
        routes.find((r) => stage(r) === 0 && !locked(r)) ||
        routes.find((r) => stage(r) < 2) ||
        routes[0],
    );
  };
})();
