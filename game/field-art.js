// Post, tide-pool treasures and little travelling companions. One dot is a clear pixel.
(() => {
  'use strict';

  const colors = {
    k: '#132039',
    K: '#213353',
    x: '#365173',
    s: '#62839c',
    a: '#9ec0ce',
    z: '#d5e8e7',
    w: '#fffef0',
    h: '#fff0bd',
    d: '#f3ca89',
    t: '#bd8157',
    b: '#5e3534',
    B: '#914a32',
    O: '#bc6737',
    o: '#ec8e3d',
    y: '#ffdf47',
    Y: '#f3ac22',
    P: '#ffa474',
    r: '#f3493f',
    R: '#b42939',
    f: '#ff8890',
    p: '#ff7137',
    v: '#824977',
    V: '#ba85ff',
    L: '#e6c1ff',
    X: '#2f4392',
    U: '#2666b6',
    u: '#449ae8',
    i: '#28dbf4',
    c: '#affffa',
    E: '#155675',
    e: '#00877d',
    j: '#04c59b',
    m: '#83fac7',
    G: '#29794b',
    g: '#63bc40',
    l: '#bcf14b',
  };

  function bitmap(data) {
    const lines = data.trim().split(/\s+/);
    const image = document.createElement('canvas');
    image.width = Math.max(...lines.map((row) => row.length));
    image.height = lines.length;
    const brush = image.getContext('2d');
    lines.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '.') continue;
        brush.fillStyle = colors[row[x]];
        brush.fillRect(x, y, 1, 1);
      }
    });
    return image;
  }

  const items = {
    parcel: bitmap(`
      .kkkkkkkkkkkkkk.
      kwwrwwUwwrwwUwzk
      kUwbhwwwwhhbzwsk
      kwwhbbhhhbbhhwwk
      krhhhdbrRbdhhhrk
      kwhhhbprrRbhhhwk
      kwhhtbrrrRbthhwk
      kUhtthbRRbhtthUk
      kwtwhhhdddhhhtdk
      kdUddrddUddrdddk
      .kkkkkkkkkkkkkk.`),
    shell: bitmap(`
      .....kkkkk.....
      ..kkkwwwhhkkk..
      .kwwfwwvwwfhLk.
      .kwLfLwfwLfLhk.
      kwwLfLLfLLfLwhk
      khwfLfLfLfLfwLk
      kLwhLLfLfLLhLVk
      .kLhfLfLfLfhVk.
      ..kLLVfffVLVk..
      ...kvVfffVvk...
      ....kVLLLVk....
      ...kLwhhhLLk...
      ....kkkkkkk....`),
    bottle: bitmap(`
      ....kkkkk....
      ....kdOOk....
      ...kccccck...
      ...kEcccEk...
      ....kwcik....
      ...kwccmik...
      ..kwmcchdjk..
      .kwcchwdtejK.
      .kwwhwdtYmiK.
      .kwhwdtrmmiK.
      .kcwdrmmjieK.
      .kchmjieeeEK.
      ..kecmmmiek..
      ...kkkkkkk...`),
    sprout: bitmap(`
      .......k.......
      ......kwk......
      .....khylk.....
      ....klglggk....
      ...klglgjGGk...
      ....kkjGekk....
      ....kllggjGk...
      ...klglgggjGk..
      ..kggkkgkkGGGk.
      .klgjglggjjkk..
      klgggGkOkGjGGk.
      .kkGkkkRkhhhkk.
      ...k..kOkhdhk..
      .....kOBkkhk...
      ......kk..k....`),
    shard: bitmap(`
      ..........kk..
      .........kck..
      ........kcik..
      .......kcwik..
      ......kcwiuk..
      .....kcwwiuk..
      ....kcwiwiuk..
      ...kciiwciuk..
      ..kciiwciUUk..
      .kciiwuiiUXk..
      kciiwuuiUUXk..
      .kiwuuuUXXXk..
      ..kUUUXXkkk...
      ...kkkkk......`),
    medal: bitmap(`
      .kkkkk.kkkkk.
      krprrRkUiUUXk
      .krprRUiuUXk.
      ..krrRiuUXk..
      ...krrrrUk...
      ...kkkkkkk...
      ..kyhhhhhyk..
      .kyhYYhYYYyk.
      .khYYhwhYYOk.
      .khYhwwwhYOk.
      .kyYYhwhYYOk.
      .kyYYYhYYyOk.
      ..kOyyyyyOk..
      ...kkkkkkk...`),
    satchel: bitmap(`
      .....kkkkkk.....
      ....kdoOOOOk....
      ....kbkkkkbk....
      ..kkkkkkkkkkkk..
      .kdyyyyyYyYddOk.
      kyoOOOOOOOOOoObk
      kypooooooooooObk
      kyooooooooooOObk
      kObOkkkyykkkObbk
      ktbbkkYhhYkkbbbk
      kBokobYkkYboOkkk
      kBoOobYYYYboObbk
      kBOOobOOOOboObbk
      .kBbbbbbbbbbbbk.
      ..kkkkkkkkkkkk..`),
    compass: bitmap(`
      ......kkk......
      .....kykyk.....
      ....kkkkkkk....
      ..kkyhhhhhykk..
      .kyhcwKwcwrhyk.
      .khcwzzwrrrchK.
      kyhwzzwrrRwzhyk
      khwzzprRRwzzwOk
      khKzzzkwwzzzKOk
      khwzzUKzzzzzwOk
      kyhzUUUzzzzzhOk
      .kyuUUzzzzzhOk.
      .kYiuwhKwhhyOk.
      ..kkYyyyyyOkk..
      ....kkkkkkk....`),
  };

  const chick = {
    down: bitmap(`
      .....kk.kk....
      ....khykyyk...
      ...khhhyyyYk..
      ..khwhyyyyyYk.
      ..kyykwyykwyk.
      ..kyykkyykkyk.
      ..kyfyyppyyfk.
      ...kYhhOhhYk..
      .kkkejjmmjek..
      kmjekeeeeeEkk.
      .kkkYhwwwhYyk.
      ...kYhwwwdYOk.
      ....kkkkkkk...`),
    right: bitmap(`
      ....kk..k.....
      ...khykkyk....
      ...khhyyyykk..
      ..khwhyyyyyYk.
      ..kyyyyyykwyk.
      ..kyyyyyykkykk
      ..kyyyyfyyyopk
      ...kYYhhhhhkk.
      kkkkejjmmjek..
      kmjekeeeeeEk..
      .kkkYyyhwddk..
      ...kOYywhdOk..
      ....kkkkkkk...`),
    up: bitmap(`
      ....kk.kk.....
      ...kyykyhk....
      ..kYyyyhhhk...
      .kYyyyyyhwhk..
      .kyyyyyyyyyk..
      .kyyyyyyyyyk..
      .kYyyyyyyyYk..
      ..kYYYYYYYk...
      ..kejmmjjekkk.
      .kkEeeeeeEejmk
      .kyYyYYyyYkdk.
      .kOYYyyYYOk...
      ..kkkkkkkk....`),
  };
  const crab = bitmap(`
    .......kkkkk....
    .....kkhwwhdkk..
    ....khdOBYYdhdk.
    ....kYOkhhkYodk.
    ....kdbkYOkYobk.
    ...kkkkbYYOkkkk.
    ...kwkkrrrkkwkb.
    ...kkkprrrpkkk..
    ...kppppppppk...
    ..kprfhkkhfrpk..
    ...krrhhhhrrk...
    ....kRRppRRk....
    .....kkkkkk.....`);
  const claw = bitmap(`
    k..k
    kpkp
    kprk
    kRrk
    .kk.`);
  const wisp = bitmap(`
    ........kk..
    .......kmk..
    .....kkck...
    ....kcmjk...
    ...kcccmjkk.
    ..kwccmjjjek
    .kwccccmmiik
    .kcKccKcmjik
    .kiKccKcmjek
    .kimmmcmjjEk
    ..keijjjjeEk
    ...kEeeEEkk.
    ....kkjkk...
    ......k.....`);

  function box(ctx, color, x, y, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function sparkle(ctx, x, y) {
    box(ctx, '#ffb92a', x - 1, y, 3);
    box(ctx, '#ffed68', x, y - 2, 1, 5);
    box(ctx, '#ffffef', x - 1, y, 3);
  }
  function aura(color) {
    const layer = document.createElement('canvas');
    layer.width = layer.height = 16;
    const brush = layer.getContext('2d');
    const light = brush.createRadialGradient(8, 8, 1, 8, 8, 8);
    light.addColorStop(0, color + 'bf');
    light.addColorStop(0.65, color + '77');
    light.addColorStop(1, color + '00');
    box(brush, light, 0, 0, 16, 16);
    return layer;
  }
  const teal = aura('#5dfcf0'),
    gold = aura('#fff065');
  const ink = colors.k;

  function draw(ctx, kind, px, py, opts = {}) {
    const { t = 0, dir = 'down', active = false, shadow = true } = opts;
    const item = items[kind];
    const phase = Math.floor(t * 6);
    ctx.save();
    ctx.translate(Math.round(px), Math.round(py));
    ctx.imageSmoothingEnabled = false;
    if (shadow) {
      box(ctx, '#13153744', -6, 5, 12, 2);
      box(ctx, '#13203966', -4, 4, 8, 3);
    }
    if (item) {
      const delay = t ? ((px + py * 3) % 47) / 9 : 0;
      const bob = t && shadow ? Math.round(Math.sin(t * 3 + delay)) : 0;
      const frame = Math.floor(t * 10 + delay * 3) % 24;
      if (active) ctx.drawImage(gold, -8, -8);
      const top = Math.min(8 - item.height, bob - Math.floor(item.height / 2));
      ctx.drawImage(item, -Math.floor(item.width / 2), top);
      if (shadow || active) {
        if (frame < 4 || active) sparkle(ctx, 6, -5 + bob);
        if (frame >= 10 && frame <= 12) sparkle(ctx, -6, 3 + bob);
      }
    } else if (kind === 'chick') {
      if (dir === 'left') ctx.scale(-1, 1);
      const image = dir === 'up' ? chick.up : dir === 'down' ? chick.down : chick.right;
      const step = t ? phase % 2 : 0;
      const x = dir === 'up' ? -1 : 0;
      box(ctx, ink, x - 3, 5 - step, 2, 2);
      box(ctx, ink, x + 1, 5 + step, 2, 2);
      box(ctx, colors.o, x - 3, 5 - step, 2);
      box(ctx, colors.o, x + 1, 5 + step, 2);
      ctx.drawImage(image, -7, -8 + step);
    } else if (kind === 'crab') {
      if (dir === 'left') ctx.scale(-1, 1);
      const step = phase % 2;
      for (let i = 0; i < 2; i++) {
        const length = (i + step) % 2;
        box(ctx, colors.R, -5 + i * 2, 4 + length, 2, 2);
        box(ctx, colors.R, 2 + i * 2, 4 + length, 2, 2);
        box(ctx, ink, -5 + i * 2, 6 + length, 2);
        box(ctx, ink, 2 + i * 2, 6 + length, 2);
      }
      ctx.drawImage(crab, -8, -8);
      const wave = t ? Math.round(Math.sin(t * 4)) : 0;
      ctx.drawImage(claw, -8, -2 + wave);
      ctx.drawImage(claw, 4, -2 - wave);
    } else if (kind === 'wisp') {
      if (dir === 'right') ctx.scale(-1, 1);
      const bob = Math.round(Math.sin(t * 3.8) * 1.2);
      ctx.drawImage(teal, -8, -8);
      ctx.translate(0, bob);
      ctx.drawImage(wisp, -6, -7);
      if (phase % 10 < 4) box(ctx, colors.c, -7, -4 + (phase % 10));
      if (phase % 10 > 4) box(ctx, colors.m, 6, (phase % 10) - 5);
    }
    ctx.restore();
  }

  window.FieldArt = { draw };
})();
