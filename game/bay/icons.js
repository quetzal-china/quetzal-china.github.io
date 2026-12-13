// Moonwake Bay. All tiles use the same 16-pixel grid, top-left light and ink contour.
(() => {
  'use strict';

  const palette = {
    k: '#14243e',
    K: '#25355a',
    x: '#385675',
    s: '#7091aa',
    a: '#aac8dd',
    z: '#d6eafa',
    w: '#fffef1',
    h: '#fff1b7',
    d: '#fac97c',
    t: '#c48952',
    b: '#643337',
    T: '#994a2f',
    y: '#ffdf39',
    Y: '#ffa921',
    o: '#fb8034',
    O: '#c25c2a',
    p: '#ffac73',
    f: '#ff8186',
    r: '#fb443d',
    R: '#b32443',
    P: '#ff6960',
    v: '#674395',
    V: '#ab7deb',
    L: '#e4ccff',
    B: '#234995',
    U: '#3470ce',
    u: '#51a8ff',
    c: '#a7ffff',
    i: '#16d7ec',
    E: '#176377',
    e: '#039b8f',
    m: '#5ff7d4',
    J: '#196042',
    G: '#26964e',
    g: '#58c83c',
    j: '#95e84b',
    l: '#e0fa60',
  };

  const tiles = {
    // A scallop-shaped shell stamped in gold.
    coin: `
      ......kkkk......
      ....kkhyyykk....
      ..kkhyyYyhhkk...
      .khhyhYyhyhyykk.
      .khyyhYyhyYYyYk.
      khyYyyYyhyYyYhYk
      kyhyYyYyhyYyYyYk
      kYyhYOyYhYyOyYOk
      .kYyhYOyYYOyyOk.
      ..kYyyOYyOyYOk..
      ...kYYyYyYyOk...
      ....kOOYyOOk....
      ...kyyhhyyyYk...
      ....kYYYYOOk....
      .....kkkkkk.....`,
    berry: `
      ........kk......
      ...kkkk.kGk.kkk.
      ..kljggkgjkgjgk.
      ...kjlgGgGgjGk..
      ....kGGjlgGkk...
      ...kPrkgjGkPrk..
      ..kPhhRkGkrPrRk.
      .kPwwpprrroorrk.
      .krhprrrPrrrRRk.
      .kroorryrryrRRk.
      .krPYrrrrrrRRRk.
      ..kroorryrRRRk..
      ..kRrryrrRRRbk..
      ...kRrrrRRRbk...
      ....kkRRbbkk....
      ......kkkk......`,
    flax: `
      ....kk....kk....
      ...kcck..kzuk...
      ..kwwcukkkccuk..
      ..kcccUkuucuUk..
      .kuuycckuyyuck..
      .kccUyukcuukkk..
      ..kkccukUkJk.k..
      ...kzukkGkGkgjk.
      ....kk.kGkgglGk.
      .kkk...kjkjjGk..
      kljgkk.kggjkk...
      .kglggkkgGk.....
      ..kkGJkjGk......
      ....kkkgJk......
      ......kGk.......
      .......k........`,
    ore: `
      .....kkkkk......
      ....khhdoOk.....
      ...khPpYoOTk....
      ...kpoooOObkkk..
      ..kOPooTbbbpPOk.
      .ksxTTbkhpoyOTk.
      khdOkxkhdooOOObk
      kppOokpodOoTTbxk
      kpoOTbpOOOkKxssk
      kOTTbbbTTxzzsxKk
      .kxxsaaKxsssKKk.
      .kxxssKKKxxKKkk.
      ..kkkkkkkkkkk...`,
    gem: `
      .......kkk......
      ......kcLzk.....
      .....kcwwwLk....
      ....kczwwLzVk...
      ...kccwwLLzUVk..
      ...kciwLLzzuVk..
      ..kcicuLLzzuUVk.
      ..kiiuVLzcuUUVk.
      ..kiuuVLcuUUVvk.
      ..kuUUVwuuUVVvk.
      ..kUuVucVLUVvvk.
      ...kVVciUUVvvk..
      ....kviuUVvvk...
      .....kvUVvvk....
      ......kvvkk.....
      .......kk.......`,

    // The four restoration projects.
    mill: `
      ..kk........kk..
      .kwhk......kwwk.
      .kdhhk....kwhdk.
      ..kdhk.kk.kwdk..
      ...kktkrrktkk...
      ....krkyykrk....
      ...krRkyykRrk...
      ..kRRktbbtkRRk..
      ...kkdkkkKdkK...
      ..khdkwzzzkdk...
      .khhdkwwzakhwk..
      .khdkwkzzazkwhk.
      ..kkhwBwwUzzkk..
      ....khwbbhzK....
      ...ktdbOObtdtk..
      ...kkkkkkkkkkk..`,
    bridge: `
      .....kkkkkk.....
      ...kkhdttdhkk...
      ..kdtOOkkOOtdk..
      .khOkktkktkkOhk.
      kdOk.kkkkkk.kOdk
      ktkkkhddddhkkktk
      kkhyttOOOOtthykk
      kdtoObkkkkbOotdk
      kOoObk....kbOoOk
      kbObk......kbObk
      kbbkk..cc..kkbbk
      kkcckkcwcckkcckk
      kUuicwiUuiwciUuk
      .kBUuuUUUUuuuUk.
      ..kkkkkkkkkkkk..`,
    arch: `
      ......kkkk......
      .....kymmyk.....
      ....kYmeemyk....
      ..kkykkhhkkykk..
      kkyYYyyyyyyYYykk
      krRrrrrrrrrrrRrk
      .kbbTTTTTTTTbbk.
      .krokkoyyokkork.
      .kYyk.kYYk.kyYk.
      .kPrk..kk..krPk.
      .krRk......kPrk.
      .krRk......krRk.
      .kYOk......kOYk.
      kxzzsk....kszzxk
      .kkkk......kkkk.`,
    lantern: `
      .....kkkkkk.....
      ....kyhhhyyk....
      ...kRrrrrrrRk...
      ..kRrPPooPPrRk..
      .kRrYoyhhyYoRRk.
      .krYoyhwwhyoYrk.
      .krrohhwwhhorrk.
      .krYoyhwwhyoYrk.
      .kRrYoyhhyYoRRk.
      ..kRrPPooPPrRk..
      ...kkRRrrRRkk...
      .....kyyyyk.....
      ......kYYk......
      ......krrk......
      .....kRrrRk.....
      ......kkkk......`,

    // Places and activities.
    farm: `
      .........kk.....
      ........klgk....
      ....kk..kjgk.kk.
      ...kljkkkgGkkjgk
      ...kglggkjGggGk.
      ....kkjGGgGGkk..
      ...kkkkyykkk....
      ..khpoyoYoOk....
      ..kpyYOOooOk....
      .kdoYyYyoOTk....
      .koyooyOOkK.....
      .kyyOyoTk.......
      kopYyOTk........
      kYooTkk.........
      koOkk...........
      .kk.............`,
    cave: `
      .....kkkkk......
      ....kazzzskk....
      ...kzassssxsk...
      .kkassxkkkxaxk..
      .kzxxKkkkkkxxk..
      kaskKkkkkkkkKxk.
      kxxKkkkkkkkkKxk.
      ksxKkkkkkkkkKxxk
      kakKkkkkkikkkxak
      kxKkkkkkcukkkKxk
      kKKkkkcuUukkkKxk
      kkKkkkuUuVkKKKkk
      kxssxkVvvkxsxxKk
      .kkkkkkkkkkkkkk.`,
    market: `
      ..kkkkkkkkkkkk..
      .krrwwrrwwrrwwk.
      .kPrwwPrwwPrwwk.
      krPwwrrwwrrwwPrk
      krRzzRRzzRRzzRrk
      .kkbbkkbbkkbbkk.
      .ktk........ktk.
      .ktk.gg.kk..ktk.
      .ktkkrrkyykjktk.
      .ktkRRrrYYggktk.
      kdhhddddddddhdtk
      kttttTTtttttTTTk
      .kOoobooobooOTk.
      .kTTTbbTTbbTTTk.
      .kkkkkkkkkkkkkk.`,
    forge: `
      ......kkk.......
      .....kwzak......
      ....kzzaskk.....
      ...kzasxkook....
      ...kxaxk.kYok...
      .k..kkk...kYok..
      kyk..kyk...kOok.
      .k...kkkkkkkktk.
      kkkkkkkkassssxk.
      kazzzzzasxxxKKk.
      .kssssxxxxxKKk..
      ..kkkkxKKKKkk...
      .....kKxxKk.....
      ....kaxxKKKk....
      ...kasxxKKKKk...
      ....kkkkkkkk....`,
    cottage: `
      .......kk.......
      ......kprk..kkk.
      .....kPrrrk.kotk
      ....kPrrRRrkktk.
      ...kPrrrRRRrkkk.
      ..kPrrRRbbRrrkk.
      .kPrrRbhwhbrRrk.
      kPrRrbhwUwhbRrrk
      kkkbbhhwUwhhbbkk
      ..ktdhhwwwhhdtk.
      ..kkkkkwkwkkkkk.
      ..kyOyktttkyOyk.
      ..khhhkTObkhhhk.
      .kjjdhkTObkhljgk
      .kGgkkkbbbkkGGk.
      ..kk........kk..`,
    festival: `
      .......k........
      ......kyk...kk..
      .kk...khk..krk..
      .kPk..kYk.krk...
      ..krk..k..kk..k.
      ...kk.kkk....kck
      ......kyk...kik.
      .kkkkkyhykkkkk..
      kyiiyhwwwhyyrok.
      .kkkkkyhykkkkk..
      ...k..kyk..kk...
      ..kck.kkk.kyk...
      .kik...k...kyk..
      .kk...kPk...kk..
      ......krk.......
      .......k........`,
    home: `
      ........kk......
      .......kYyk.....
      ......krRrRk....
      ......khyyhk....
      ......khyYhk....
      .....kkttttkk...
      ......kwzzzk....
      ...kk.krRRRk....
      ..kggkkwwzzk....
      .kjjgkkwwkzk.k..
      kjgGljkrRkRkkjgk
      kGgkkgkwzzzkGgGk
      .kaasxssssssssxk
      kcciiiuwcciiiick
      .kuUuuUiUuUuuUk.
      ..kkkkkkkkkkkk..`,

    // Village menus and awards.
    map: `
      ....kk.....kk...
      ..kkwhkk.kkdhkk.
      kkwhghtdkwrhhRdk
      kwlglgtddwhrrhdk
      khgjgthhhwhRRhdk
      khgjhtdhkwRhhRdk
      khghhtdhwhhhhddk
      khhhhtdwwbhhiick
      khbbhtdwbwhciUuk
      khhbhtdhhwhiuUUk
      khhhbtbhhwiuUUik
      khhhhtkkdwcuukk.
      kdhhkk..kdikk...
      .kkk.....kk.....`,
    book: `
      ..kkk......kkk..
      .kwwhkk..kkhwwk.
      kkhhwwhkkhwwhhkk
      krkhdwhkkhwthkrk
      kRkwhwwzzwwhwkRk
      kRkhttwzzwttwkRk
      kRkwhwwzzwwhwkRk
      kRkhttwzzwttwkRk
      kRkwhwwzzwwhwkRk
      kRkwwwimmwwwzkRk
      kRkzzcimmiwzzkRk
      kRkkkkjmmjkkkkRk
      krrrrkjmmjkrrrrk
      .kkkkkjkkjkkkkk.
      ......k..k......`,
    back: `
      ......kk........
      .....khk........
      ....khyk........
      ...khyykkkkk....
      ..khyyhhhhhykk..
      .khyyyyyyyyyyyk.
      khyyyyyyyyYYyoYk
      kYyyyyYyyyyYtYYk
      .kYyYyYkkkkYYoOk
      ..kYyYYk...kYoOk
      ...kYYYk...kYoOk
      ....kYYk....kOok
      .....kOk.....kk.
      ......k.........`,
    check: `
      ............kk..
      ...........kmjk.
      ..........kmjjGk
      .........kmjjGek
      ........kmjjGek.
      .kk....kmjjGek..
      kmjk..kmjjGek...
      kmjjkkmjjGek....
      .kGjjmjjGek.....
      ..kGjjjGek......
      ...kGjGek.......
      ....kGek........
      .....kk.........`,
    star: `
      .......kk.......
      ......khyk......
      ......khyk......
      .....khyyyK.....
      .kkkkkhyyykkkkk.
      khhwhhyyyyyyyYYk
      kyhyyyyyyyyyyYOk
      .kYyyyyyyyyYYOk.
      ..kYyyyyyyyYOk..
      ...kyyyyyyYOk...
      ...khyyyYyyOk...
      ..khyyYkkYyYOk..
      ..kyYyk..kYYOk..
      ..kyOk....kYOk..
      ...kk......kk...`,
    basket: `
      .....kkkkkk.....
      ....kdttttOk....
      ...ktkk..kkOk...
      ..ktk..kk..kOk..
      ..ktk.klgkkktk..
      ..ktkkgGgkrktk..
      .krrkYYokrrRRrk.
      kdhhhdhhhdhhhdhk
      kttttttttttttttk
      .kdOodOodOodOOk.
      .kottdttdttdtOk.
      .kOdOodOodOodOk.
      ..ktttttttttOk..
      ..kydOOydOOyOk..
      ...kkkkkkkkkk...`,
    ticket: `
      .kkkkkkkkkkkkkk.
      kyyyhhyyyoYhhyyk
      kYrrrrrrrorrroYk
      kYrrryrrroPrPoYk
      .krhyyyororrrok.
      ..kryyyrrrPrpk..
      .krhyyyhrorrrok.
      kYrrrrrrroPrPoYk
      kYrrrrrrroPrPoYk
      kyYYYYYYYoYYYYYk
      .kkkkkkkkkkkkkk.`,
    blueprint: `
      .kkkkkkkkkkkk...
      kwccccccccccik..
      kiUkuuUuuUuuUik.
      .kkUUUUUwUUUUk..
      ..kUUUuwcwUuUk..
      ..kUuUwUBUwUUk..
      ..kUUwUUUUUwUk..
      ..kUwwwwwwwwwk..
      ..kUUwUBUBUwUk..
      ..kUuwUwUwUwUkk.
      ..kUUwUwUwUwUkik
      ..kUUwwwwwwwUkck
      ..kUUUUBUUUUUkik
      ..kBBBBBBBBBBkUk
      ...kkkkkkkkkkkk.`,
  };

  // Copy from a private atlas so every DOM insertion gets its own element.
  const atlas = new Map();
  function stamp(kind) {
    if (atlas.has(kind)) return atlas.get(kind);
    if (!Object.hasOwn(tiles, kind)) return null;
    const rows = tiles[kind].trim().split(/\s+/);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 16;
    const brush = canvas.getContext('2d');
    const offset = Math.floor((16 - rows.length) / 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '.') continue;
        brush.fillStyle = palette[row[x]];
        brush.fillRect(x, y + offset, 1, 1);
      }
    });
    atlas.set(kind, canvas);
    return canvas;
  }

  function draw(ctx, kind, x, y, { size = 16 } = {}) {
    const image = stamp(kind);
    if (!image) return;
    const side = Math.max(1, Math.round(size));
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, Math.round(x - side / 2), Math.round(y - side / 2), side, side);
    ctx.restore();
  }

  function icon(kind, size = 22) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 16;
    canvas.className = 'bay-icon';
    canvas.style.imageRendering = 'pixelated';
    canvas.style.width = canvas.style.height = size + 'px';
    canvas.setAttribute('aria-hidden', 'true');
    draw(canvas.getContext('2d'), kind, 8, 8);
    return canvas;
  }

  window.BayArt = { draw, icon };
})();
