// The archive is read-only. Each event links straight to its original conversation.
(() => {
  'use strict';

  const palette = {
    x: '#14243e',
    n: '#334b69',
    b: '#146ccb',
    c: '#68cafa',
    a: '#c2f5ff',
    w: '#fffef2',
    p: '#ffe4a4',
    y: '#ffd451',
    o: '#ed9d31',
    f: '#ffb5a3',
    r: '#ff5650',
    k: '#ad3642',
    d: '#782d40',
    g: '#008874',
    l: '#30dba3',
    t: '#96f0cf',
    v: '#9663dd',
    u: '#dac0fd',
    m: '#674493',
    h: '#b2bfc9',
    i: '#718096',
    s: '#965d37',
    e: '#db9652',
  };

  // Drawn on a whole-pixel grid. Dot cells are transparent.
  const tiles = {
    post: `
...............xxxx...................
..............xltllxxx................
...............xllltllx...............
..............xtlllllllx..............
.............xllglglxxxgx.............
............xllggllgxwxxox............
...........xgttgggggxxxyyyx...........
..........xglggggxggggxxxx............
.........xggggggxwwwwrx...............
........xggggggxrrrrrkx...............
.......xggggggxrrrkkkx................
.......xgggxnnxkkkkxx.................
......xggxx.xxxxxx....................
.....xggx.....xo..xo..................
.....xgx...xxxxxxxxxxxxxxxxxxxxx......
.....xx..xxrrrrrrrrrrrrrrrkkrrrrxx....
........xrfwwfffffffffffkrkrfffrrrx...
.......xrfrrrrrrrrrrrrrkrkrxxxxxxrrx..
......xrfrrrrrrrrrrrrrkrkrxxxxxxxkrx..
......xrfrrrrrrrrrrrrrkrkrxxxwwxxkrx..
......xrfrrrrrrrrrrrrrkrkrxwxaawxkrx..
......xrfrrrrrrrrrrrrrkrkrxxwwwwxkrx..
......xrfrrxxxxxxrrrrrkrkrxxxxxxxkrx..
......xrfrrxoyyyxxxxxxkrkrrrrrrrrkrx..
......xrfrrxoyyyyyyyxxkrkrrxxxxxxxxx..
......xrfrrxoyyyxxxxxrkrkrxxwaaaaawx..
......xrfrrxxxxxxrrrrrkrkxwwxxxxxxx...
......xrfrrrrrrrrrrrrrkrxwppwwwwwwx...
......xrrrrrrrrrrrrrrrkxwppppppppwx...
......xkkkkkkkkkkkkkkkxxxxxxxxxxxxx...
......xxxxxxxxxxxxxxxxxxxxxxxxxxxx....
............xxeeeeesxx................
.............xsesesex.................
.............xsesesex.................
.............xsesesex.................
.............xsesesex.................
............xxsssssxx.................
`,
    stamp: `
bbbbbbbbbbbbbbbbbbbbbbbb
bcccccccccccccccyyyyyccb
bccwwwwcccccccccypppyccb
bcwwwwwwwcccxcccyyyyyccb
bcccccccccxxxccccccccccb
bccccccccxrrrxcccwwwcccb
bcccccwwxxxxxxxccwwwwwcb
bcccwwwwwxypyxcccccccccb
baaaaaaaxxxxxxxaaaaaaaab
baaaaaaaaxwwwxaaaaaaaaab
baaaaaaaaxwphxaaaaaawaab
baaaaaaaaxrrkxaaaaawwwab
baaaaaaaaxrrkxaaaawwwwab
baaaaaaaxwwwwhxaaaaaaaab
bcccccccxwwnwhxccccccccb
bbbccbbbxrrrrkxbbbccbbbb
bbbbbbbbxrrrrkxbbbbbbbcb
bcbbbbbxwwwwwhhxccccbbbb
bbbbbbbxwwxxwwhxbbbbbbcb
bbbcbbbxwwxxwwhxlllglllb
bcccccllllllllllgllllggb
bbbcgggglgggggggggggbbbb
bbbbbbbbbbbbbbbbbbbbbbbb
`,
    sent: `
...............y....
..............yyy...
...............y....
.xxxxxxxxxxxxxxxx...
xwwwwwwwwwwwwwwwwx..
xcxaaaaaaaaaaaaxcx..
xwcxaaaaaaaaaaxcwx..
xwccxaaaaaaaaxccwx..
xwcccxaaaaaaxcccwx..
xwccccxxxxxxccccwx..
xwcccxbyyyybxcccwx..
xwccxbboooobbxccwx..
xwcxbbbbbbbbbbxcwx..
xwbbbbbbbbbbbbbbwx..
.xxxxxxxxxxxxxxxx...
`,
    reply: `
.......xxxx.........
.....xxllllxx.......
...xxxxxxxxxxxx.....
..xxwwwwwwwwwwxx....
.xgxwhhhhhhhwwxgx...
xggxwwwwwwwwwwxggx..
xggxwhhhhhwwwwxggx..
xtgxwwwwwwwwwwxgtx..
xttxwwwwwwwwwwxttx..
xttlxxwwwwwwxxlttx..
xttlllxxxxxxlllttx..
xttllggggggggllttx..
xtlggllllllllggltx..
xtlllllllllllllltx..
.xxxxxxxxxxxxxxxx...
`,
    merged: `
....................
....................
....................
.xxxxxxxxxxxxxxxx...
xwwwwwwwwwwwwwwwwx..
xpxuuuuuuuuuuuuxpx..
xwpxuuuuuuuuuuxpwx..
xwppxuuuuuuuuxppwx..
xwpppxuuuuxxxxxxwx..
xwppppxxxxvvvvvvxx..
xwpppxppxvuuvvvwvx..
xwppxpppxvvvvvwwvx..
xwpxppppxvwwvwwvvx..
xwooooooxvvwwwvvmx..
.xxxxxxxxmvvwvvmx...
.........xmmmmmx....
..........xxxxx.....
`,
    closed: `
....................
....................
....................
.xxxxxxxxxxxxxxxx...
xwwwwwwwwwwwwwwwwx..
xhxwwwwwwwwwwwwxhx..
xwhxwwwwwwwwwwxhwx..
xwhhxwwwwwwwwxhhwx..
xwhhhxwwwwwwxhhhwx..
xwhhhhxxxxxxhhhhwx..
xwhhhxhhhhhhxhhhxx..
xwhhxhhhhhhxxxxxxx..
xwhxhhhhhhhxnnnnnx..
xwiiiiiiiiixnwwwnx..
.xxxxxxxxxxxnnnnnx..
...........xxxxxxx..
`,
  };

  const sprites = new Map();
  function sprite(key) {
    if (!sprites.has(key)) {
      const ns = 'http://www.w3.org/2000/svg';
      const rows = tiles[key].trim().split('\n');
      const drawing = document.createElementNS(ns, 'svg');
      drawing.setAttribute('viewBox', '0 0 ' + Math.max(...rows.map((row) => row.length)) + ' ' + rows.length);
      drawing.setAttribute('class', 'mail-art mail-art-' + key);
      drawing.setAttribute('aria-hidden', 'true');
      drawing.setAttribute('shape-rendering', 'crispEdges');
      const strokes = {};
      rows.forEach((row, y) => {
        for (const run of row.matchAll(/([^.])\1*/g)) {
          const color = palette[run[1]];
          const size = run[0].length;
          strokes[color] = (strokes[color] || '') + 'M' + run.index + ' ' + y + 'h' + size + 'v1h-' + size + 'z';
        }
      });
      for (const [color, path] of Object.entries(strokes)) {
        const pixels = document.createElementNS(ns, 'path');
        pixels.setAttribute('fill', color);
        pixels.setAttribute('d', path);
        drawing.append(pixels);
      }
      sprites.set(key, drawing);
    }
    return sprites.get(key).cloneNode(true);
  }

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    node.className = className;
    node.append(...children);
    return node;
  }

  function header(t) {
    const note = el(
      'div',
      'mail-note',
      el(
        'p',
        '',
        t(
          '每次提交改动，就寄出一封信。这里只记下对方的第一封回信。',
          'Each letter is a change I proposed. I log the first reply from another person.',
        ),
      ),
      el('p', '', t('点开信件，读完整对话。', 'Open a letter for the full conversation.')),
    );
    const stamp = el('div', 'mail-stamp', sprite('stamp'));
    return el('header', 'mail-head', sprite('post'), note, stamp);
  }

  function record(event, date, clock, label, t) {
    const when = el('time', 'mail-hour', clock.format(date));
    when.dateTime = event.at;
    const [owner, repo] = event.repo.split('/');
    const subject = el('span', 'mail-subject');
    if (repo) subject.append(el('span', 'mail-owner', owner + '/'));
    subject.append(repo || owner);
    const thread = el('span', 'mail-thread', subject, el('span', 'mail-ref', '#' + event.number));
    const flag = el('span', 'mail-flag', sprite(event.kind), el('span', 'mail-type', label));
    const open = el('span', 'mail-open', el('span', '', t('读原文', 'Read')), el('i', 'mail-arrow'));
    open.lastChild.setAttribute('aria-hidden', 'true');
    const link = el('a', 'mail-letter', when, flag, thread, open);
    link.href = event.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const row = el('li', 'mail-row', link);
    row.dataset.kind = event.kind;
    return row;
  }

  window.renderMailbox = ({ data, lang, t, url }) => {
    const kinds = {
      sent: t('寄信', 'Sent'),
      reply: t('回信', 'Replies'),
      merged: t('合并', 'Merged'),
      closed: t('关闭', 'Closed'),
    };
    const names = { ...kinds, reply: t('回信', 'Reply') };
    const zone = { timeZone: 'Asia/Shanghai' };
    const day = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
      ...zone,
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const weekday = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
      ...zone,
      weekday: 'long',
    });
    const clock = new Intl.DateTimeFormat('en-GB', {
      ...zone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const archive = el('section', 'mail-station');
    const log = el('div', 'mail-log');
    const days = new Map();
    const counts = { all: 0 };
    for (const event of data.mail) {
      const href = url(event.url);
      const date = new Date(event.at);
      if (
        !Object.hasOwn(kinds, event.kind) ||
        !href ||
        typeof event.repo !== 'string' ||
        !event.repo.trim() ||
        !event.number ||
        !event.at ||
        Number.isNaN(date.valueOf())
      )
        continue;
      const dateLabel = day.format(date);
      if (!days.has(dateLabel)) {
        const heading = el(
          'h3',
          'mail-day-title',
          dateLabel,
          el('span', 'mail-weekday', weekday.format(date)),
          el('span', 'mail-mobile-zone', 'UTC+8'),
        );
        const list = el('ol', 'mail-rows');
        const section = el('section', 'mail-day', heading, list);
        days.set(dateLabel, { section, list });
        log.append(section);
      }
      days.get(dateLabel).list.append(record({ ...event, url: href }, date, clock, names[event.kind], t));
      counts[event.kind] = (counts[event.kind] || 0) + 1;
      counts.all++;
    }

    if (!counts.all) return archive;
    const controls = el('div', 'mail-controls');
    const filters = el('div', 'mail-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', t('按信件类型筛选', 'Filter mail'));
    const status = el('span', 'mail-status');
    status.setAttribute('role', 'status');
    const options = { all: t('全部', 'All'), ...kinds };
    function select(key) {
      // The controls stay visible on long lists. Start a new filter at its newest letter.
      const scrolled =
        archive.getBoundingClientRect().top <
        controls.getBoundingClientRect().top - archive.firstElementChild.offsetHeight - 2;
      for (const button of filters.children) {
        button.setAttribute('aria-pressed', String(button.dataset.mailFilter === key));
      }
      for (const { section, list } of days.values()) {
        let visible = false;
        for (const row of list.children) {
          row.hidden = key !== 'all' && key !== row.dataset.kind;
          if (!row.hidden) visible = true;
        }
        section.hidden = !visible;
      }
      status.textContent = options[key] + ' · ' + counts[key];
      if (scrolled) archive.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    for (const [kind, label] of Object.entries(options)) {
      if (!counts[kind]) continue;
      const button = el('button', 'mail-filter', label, el('span', 'mail-count', String(counts[kind])));
      button.type = 'button';
      button.dataset.mailFilter = kind;
      button.setAttribute('aria-pressed', String(kind === 'all'));
      button.addEventListener('click', () => select(kind));
      filters.append(button);
    }
    controls.append(filters, el('span', 'mail-zone', t('北京时间', 'UTC+8')), status);
    archive.append(header(t), controls, log);
    return archive;
  };
})();
