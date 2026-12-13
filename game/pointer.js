// Bellport cursors. Each cell is a two-pixel square. The first pair in each
// pattern is the hotspot in these cells, on the tip or the center of the tool.
(() => {
  'use strict';

  const paint = {
    k: '#111c36',
    b: '#304865',
    w: '#fffefa',
    h: '#fff0be',
    d: '#ebb475',
    y: '#ffda43',
    o: '#e38427',
    r: '#ee493e',
    c: '#b0fff0',
    j: '#14d9ae',
    g: '#007b77',
  };
  const patterns = {
    normal: [
      0,
      0,
      'default',
      `
      kk............
      kwk...........
      kwwk..........
      kwwhk.........
      kwwwhk........
      kwwwhhk.......
      kwwwyyhk......
      kwwycjyhk.....
      kwhyjgyhhk....
      kwhhyooyyyk...
      kwhkkhkkkkkk..
      khk.kwhk......
      kk...kwhk.....
      .....koyk.....
      ......kk......`,
    ],
    hand: [
      5,
      0,
      'pointer',
      `
      ....kkk........
      ...kwwwk.......
      ...kwhhk.......
      ...kwhhkkkk....
      ...kwhhkwhkkk..
      ...kwhhkhhkwhk.
      .kkkwhhhhhkhhkk
      kwwkwwhhhhhhhdk
      kwhwwwwhhhhhhdk
      .khhwwwhhhhhdk.
      ..khhhhhhhdddk.
      ...kddddddddk..
      ....kkkkkkkkk..
      ....kjjgkyygk..
      ....kkkkkkkkk..`,
    ],
    walk: [
      7,
      7,
      'crosshair',
      `
      .......k.......
      ......khk......
      ......kwk......
      .....khwyk.....
      .....khwyk.....
      ...kkhhkyykk...
      .kkwhhk.khhwwk.
      kwwyyk...kyyywk
      .kkyyok.kyyokk.
      ...kkookookk...
      .....kwhok.....
      .....kwhok.....
      ......kyk......
      ......kok......
      .......k.......`,
    ],
    travel: [
      7,
      7,
      'crosshair',
      `
      .....kkkkk.....
      ...kkhyyyokk...
      ..khykkkkkyok..
      .khkkbbbcckyok.
      .kykbkbcrrkbok.
      kykkbbcrrbbbkyk
      khkbbcrrbbkbkyk
      kykbbbk.kbbbkyk
      kykbkbwwcbbbkok
      kykbbwwcbbkbkok
      .kokwwcbbkbkok.
      .kykkccbbbkkok.
      ..koykkkkkyok..
      ...kkoyyookk...
      .....kkkkk.....`,
    ],
    talk: [
      2,
      13,
      'pointer',
      `
      ..kkkkkkkkkkk..
      .kwwwwwwwwwwwk.
      kwwhhhhhhhhhhwk
      kwhhhhhhhhhhhhk
      kwhgghhgghhgghk
      kwhkkhhkkhhkkhk
      kwhhhhhhhhhhhhk
      kwhhhhhhhhhhhyk
      khhyyyyyyyyyyok
      .kyhhykkkkkkkk.
      ..khyk.........
      ..kyk..........
      ..kk...........
      ..k............`,
    ],
    inspect: [
      5,
      5,
      'zoom-in',
      `
      ...kkkkk.......
      ..khhyyyk......
      .khkkkkkyk.....
      khkwcc..kyk....
      khkc....kyk....
      kyk.....kyk....
      kyk....ckok....
      kok...cckok....
      .kokkkkkoykk...
      ..kooyoookhyk..
      ...kkkkkkkjgk..
      .........kgjjk.
      ..........kgjjk
      ...........kyok
      ............kk.`,
    ],
    push: [
      7,
      6,
      'grab',
      `
      ......kkk......
      ...kkkwhhkkk...
      ..kwhkwhhkwhk..
      ..kwhkwhhkwhkk.
      ..kwhkwhhkwhkhk
      ..kwhhhhhhhhhhk
      kkkwwwhhhhhhhhk
      kwhkwwwwhhhhhdk
      khhwwwwhhhhhhdk
      .khhwwhhhhhhdk.
      ..khhhhhhhdddk.
      ...kddddddddk..
      ....kkkkkkkkk..
      ....kjjgkyygk..
      ....kkkkkkkkk..`,
    ],
    fish: [
      7,
      10,
      'crosshair',
      `
      ..........kkk..
      .......kkk.....
      ......kdk......
      ......kyk......
      .....kkykk.....
      ....kwwrrrk....
      ...kwrrrrrrk...
      ...krrrrrrrk...
      ...kwwwwwwhk...
      ...kwwwwhhhk...
      ..kkkhhhhdkkk..
      .kcjkkkkkkkjck.
      kjkkcckjkcckkjk
      .kkkjjjjjjjkkk.
      ....kkkkkkk....`,
    ],
    link: [
      13,
      0,
      'alias',
      `
      .......kkkkkkk.
      .......khwwwwk.
      .......kkkywwk.
      .........khwwk.
      .kkkkk..khwhwk.
      kwhhhkkkhwhkyk.
      khykk.khwhk.kk.
      khk..khwhk.....
      khk.kjgyk..kk..
      khk..kkk...khk.
      khk........khk.
      khykkkkkkkkkyk.
      khhyyyyyyyyyok.
      .kkkkkkkkkkkk..`,
    ],
  };

  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)');
  const contrast = matchMedia('(forced-colors: active), (prefers-contrast: more)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = true;
  let ready = false;

  // Hand the PNGs to the browser once. All subsequent movement and hover
  // changes use the platform's native cursor, with no tracking loop.
  function prepare() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 30;
    const pen = canvas.getContext('2d');
    if (!pen) return;
    for (const [name, [x, y, fallback, cells]] of Object.entries(patterns)) {
      pen.clearRect(0, 0, 30, 30);
      const rows = cells.trim().split('\n');
      rows.forEach((row, j) => {
        [...row.trim()].forEach((cell, i) => {
          if (cell === '.') return;
          pen.fillStyle = paint[cell];
          pen.fillRect(i * 2, j * 2, 2, 2);
        });
      });
      const png = canvas.toDataURL();
      root.style.setProperty(
        '--quill-' + name,
        'url("' + png + '") ' + (2 * x + 1) + ' ' + (2 * y + 1) + ', ' + fallback,
      );
    }
    ready = true;
  }

  const effects = new Set();
  function clearEffects() {
    for (const node of effects) node.remove();
    effects.clear();
  }
  function sync() {
    const show = enabled && fine.matches && !contrast.matches;
    if (show && !ready) prepare();
    root.classList.toggle('quill-pointer', show && ready);
    if (!show || reduced.matches) clearEffects();
  }
  const interactive = [
    'button',
    'a[href]',
    '[role=button]',
    '[role=link]',
    'summary',
    '.playfield',
    '.epilogue canvas',
    '.qt-atlas',
    '[data-cursor]:not([data-cursor=normal])',
  ].join(',');

  // The effect stays in its own dialog layer, outside the scrolling content.
  function feedback(event) {
    if (!root.classList.contains('quill-pointer') || event.pointerType !== 'mouse' || event.button !== 0) return;
    if (reduced.matches || root.classList.contains('still') || window.site?.motion?.() === false) return;
    if (
      !event.target.closest(interactive) ||
      event.target.closest('input, textarea, select, [contenteditable], :disabled, [aria-disabled=true]')
    )
      return;

    const host = event.target.closest('dialog[open]') || document.body;
    const layer = document.createElement('div');
    layer.className = 'quill-burst';
    layer.setAttribute('aria-hidden', 'true');
    let { clientX: x, clientY: y } = event;
    if (host !== document.body) {
      const rect = host.getBoundingClientRect();
      x -= rect.left + host.clientLeft;
      y -= rect.top + host.clientTop;
    }
    layer.style.setProperty('--tap-x', Math.round(x) + 'px');
    layer.style.setProperty('--tap-y', Math.round(y) + 'px');
    for (let i = 0; i < 4; i++) layer.append(document.createElement('i'));
    host.append(layer);
    effects.add(layer);
    const clear = () => {
      effects.delete(layer);
      layer.remove();
    };
    layer.addEventListener('animationend', clear, { once: true });
    layer.addEventListener('animationcancel', clear, { once: true });
    // A click may synchronously close its host before CSS can start.
    setTimeout(clear, 260);
  }
  for (const device of [fine, contrast, reduced]) device.addEventListener('change', sync);
  document.addEventListener('pointerdown', feedback, { capture: true, passive: true });
  window.PointerArt = {
    enable(value) {
      enabled = !!value;
      sync();
    },
  };
  sync();
})();
