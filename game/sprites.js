// Original pixel art for the island. Coordinates are in the 512 × 288 game space.
(() => {
  'use strict';
  const ink = {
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

  // Paint each block of pixel data once, even when many actors share it.
  function tile(source) {
    const rows = source.trim().split(/\s+/);
    const image = document.createElement('canvas');
    image.width = Math.max(...rows.map((row) => row.length));
    image.height = rows.length;
    const brush = image.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '.') continue;
        brush.fillStyle = ink[row[x]];
        brush.fillRect(x, y, 1, 1);
      }
    });
    return image;
  }
  const head = tile(`
    ....kkk.kk......
    ...kmmlkmlkk....
    ....kjmjmjjkk...
    ...kmmjjjjjjjk..
    ..kmjjjjeejjjjk.
    ..kjjjjmmmjeejk.
    .kjjjmmjjjjjjek.
    .kjewkkjjjkkwek.
    .kewwkwjjjkwwek.
    .kzwwkkkykkkwwk.
    .kzwwhkyyykhwzk.
    ..kzzwhkokhwzk..
    ...kzzzhhhzzk...`);
  const back = tile(`
    ......kk.kkk....
    ....kkmmkmmmk...
    ...kjjjmjjek....
    ..kmmjjjjjjjk...
    .kmjjjjjmjjjjk..
    .kjjjjjjjjjjjk..
    .kjjejjjjjejjjk.
    .kjjeejjjeejjek.
    .keejjeeejjeeek.
    .keeejjeejjeEEk.
    .kEeeejeejeeEEk.
    ..kEEeeeeeeEEk..
    ...kkEEEEEEkk...`);
  const profile = tile(`
    ..kkk.kk........
    .kmmmkmmkk......
    ..kejjjmjjkk....
    ...kmmjjjjjjk...
    ..kmjjjjjjjjjk..
    ..kjjjjjjjjmjk..
    .kjjjeejjmmeek..
    .kjeeeejjkkjek..
    .keeeejjwkwhwkk.
    .kEeeeewwkkkyyyk
    .kEEeeewwwhkyok.
    ..kEEezzwwwhkk..
    ...kkEEEzzzzk...`);
  const bodice = tile(`
    ...kRRrrrrrpk...
    ..kekrppprRkek..
    .kjjerrRRRwejek.
    .kejmkeewwekjek.
    .kEeeKewhwkEeek.
    ..kEkzhhdzzkEk..
    ...kKEEEEEEKk...`);
  const coat = tile(`
    ...kRRrrrrrpk...
    ..kekrppprRkek..
    .kjjeRRRRReejek.
    .kejmkeeeekjjek.
    .kEeeKejjekEeek.
    ..kEkEeeEEEkEk..
    ...kKEEEEEEKk...`);
  const sidecoat = tile(`
    ...kRRrrrppk....
    ...keekrrrRRk...
    ..kjjmjeehwwk...
    ..keejjjkehwzk..
    .kEeeeekewwhzk..
    kEeeEEkezzhzk...
    kEEkkKEEEEkk....`);
  const scarf = tile(`
    ...kkk
    kkkrppk
    kppprRRk
    .kRRRkk
    kkkkk`);
  const tail = tile(`
    ..kk...
    .kjek..
    .kejkk.
    kEjekjk
    kjjekek
    kejEkk.
    kEkk...
    kk.....`);

  const friends = {
    otter: tile(`
      ..kkk......kkk..
      .koookkkkkkoook.
      .koBboddoodbBok.
      ..kObdoooooobk..
      ..kdoooooooooBk.
      .koookkoookkoBk.
      .koodkwdodkwdBk.
      .koddkkdhdkkdok.
      .kodhwhkkkhwhdk.
      .kohwwwhkhwwwhk.
      ..kdhhhbdbhhdk..
      ...koohdddoBk...
      ..kooBByyykBBk..
      ..kBBkhyYwhkOk..
      .koBokdyyhdoBk..
      koBOOkdhhhdOBk..
      kOBkOBttttOBk...
      .kkkbbkkkkbbk...`),
    owl: tile(`
      .kk.........kk..
      .kOkk.....kkOk..
      .kotdkkkkkdtOk..
      .koydooboodtok..
      .kodhhhOhhhook..
      .khhhddOddhhhk..
      khwkkwhdhwkkwhk.
      kdwkwkhyhwkwkdk.
      kdhkkhkykhkkhdk.
      kOdhhhyoyhhhdOk.
      .kOddhhOhhddOk..
      kOOBtdhhhdtoOOk.
      kboOkhhthhkOobk.
      kboOkhththkOobk.
      kbbBkdhthdkBbbk.
      .kkbkdddddkkbk..
      ...kkkkkkkkkk...
      ...koyk..kyok...`),
    fox: tile(`
      ..kk........kk..
      .kpok......kopk.
      .kodoK....Kodok.
      .kodhkkkkkkhdok.
      .kpodoooooodopk.
      .kpooddoooooopk.
      .koopooddoooopk.
      kppokkoooookkppk
      khwwkwowhhokwook
      .khwkkdwwhdkkwk.
      .kzhwwwkkwwwhzk.
      .kkopdhhhhhdpk..
      kwzkBiiuuyyuuk..
      khzkkpoyiyohpk..
      kodoBpodhhhdpk..
      .kpobBpdwhdBpk..
      .kpbbkBdddtBBk..
      ..kkkkkkkkkkk...
      ....kbbk.kbbk...`),
    gull: tile(`
      .......kk.......
      .....kkwhkk.....
      ....kwwwwwwk....
      ...kwwwwwwwwk...
      ...kwwkkwwkkk...
      ...kwwkwywkwk...
      ...kzwwkyyyyk...
      ...kzzwwkook....
      ..krrpprrrrk....
      ..kazkRRkwwzk...
      .ksazzkwwwhzk...
      .kxaakzzwwzzk...
      kxskkkazzzzak...
      kkk..kkkkkkk....
      .....ko..ko.....
      .....kookkook...`),
    tortoise: tile(`
      ....kkkkkk......
      ...kllggglk.....
      ..klggggglgk....
      ..klgggggggk....
      ..kggggggggGk...
      ..klkkggggkklk..
      ..kgkwggggkwgk..
      .kGhhdhllhdhk...
      .kGhdhdhhhdhk...
      kGBkkhhhhhhkgk..
      kbgGlkdddkkGgk..
      kgGggkdhdklgGkk.
      kGkkGkdydkgGkkOk
      kbgGkdhyydkkGkOk
      .kGkkdhhddkgkkOk
      .klgkbdttbglkkOk
      ..kkGkkkkGgk.kk.
      ...kkk..kkk.....`),
  };

  const eyelids = {
    // y, left eye, right eye, eyelid shade
    otter: [-6, -3, 2, 'o'],
    owl: [-5, -5, 2, 'h'],
    fox: [-5, -4, 3, 'o'],
    gull: [-5, -2, 2, 'w'],
    tortoise: [-6, -4, 2, 'g'],
  };

  function box(ctx, color, x, y, width, height) {
    ctx.fillStyle = ink[color] || color;
    ctx.fillRect(x, y, width, height);
  }
  function shadow(ctx, radius) {
    const s = '#071e4558';
    box(ctx, s, -radius, 5, radius * 2, 3);
    box(ctx, s, -radius + 3, 4, radius * 2 - 6, 1);
    box(ctx, s, -radius + 3, 8, radius * 2 - 6, 1);
  }
  function bird(ctx, t, dir, walk) {
    const side = dir === 'right' || dir === 'left';
    if (dir === 'left') ctx.scale(-1, 1);
    const step = walk ? (Math.floor(t * 10) & 1 ? 1 : -1) : 0;
    const bounce = step === 1 ? -1 : 0;
    const blink = (t + 0.18) % 4.26 < 0.095;
    for (let i of [-1, 1]) {
      const x = side ? -2 + (2 + step) * i : -2 + 3 * i;
      const y = step * i > 0 ? 2 : 4;
      box(ctx, 'k', x + 1, 1, 3, 4);
      box(ctx, 'k', x, y, 5, 3);
      box(ctx, 'o', x + 1, y + 1, 3, 1);
    }
    ctx.translate(0, bounce);
    if (!side && dir !== 'up') ctx.drawImage(tail, -9, -2);
    if (side) {
      ctx.translate(-1, 0);
      ctx.drawImage(tail, -10, -3);
      ctx.drawImage(scarf, -12, -4 + step);
    }
    ctx.drawImage(side ? profile : dir === 'up' ? back : head, -8, -16);
    if (blink) {
      const eyes = side ? [1] : dir === 'up' ? [] : [-3, 2];
      for (const x of eyes) {
        box(ctx, 'j', x, -9, 2, 1);
        box(ctx, 'w', x, -8, 2, 2);
        box(ctx, 'k', x, -8, 2, 1);
      }
    }
    ctx.drawImage(side ? sidecoat : dir === 'up' ? coat : bodice, -8, -4);
    if (!side) ctx.drawImage(scarf, -10, -5 + step);
    if (dir === 'up') ctx.drawImage(tail, -3, 0);
  }

  const loot = {
    bell: tile(`
      ......kkkk......
      .....kywyyk.....
      .....kykkyk.....
      ....kkoyYokk....
      ...kywhyyyyok...
      ...kywhyyyYok...
      ..kywhyyyyyYok..
      ..kywyyyyyYoOk..
      ..kyhyyyyyYoOk..
      .kyhyyyyyYooOok.
      .kwwhyyyYyyyYOk.
      kYYooooooOOOOBBk
      .kkkkkyyykkkkkk.
      ......kok.......
      .......k........`),
    boots: tile(`
      .kkkkkkk........
      .khhyyok........
      .kdoOOOk........
      .kBOytykkkkkkk..
      .kBOOOkkwyyyok..
      .kBytykkOdOOOk..
      .kBOookkBytyOk..
      .kOodokkBOOOOk..
      .kOOOOkkytyyOk..
      .kBBBBkkBOOOOkk.
      .kkkkkkkOodoOook
      .......koooooOOk
      .......kBBBBBBbk
      .......kkkkkkkkk`),
    lens: tile(`
      ....kkkkkk......
      ..kkhyyYYokk....
      .khyykkkkYook...
      .kykccwiukYok...
      kykiwwciUukYok..
      kykcwciiuukYok..
      kykcciiuuUkYok..
      kykciiuuUUkYok..
      .kykiuuUXkook...
      .kYokkkkkoOOkk..
      ..kkoYyooOkkok..
      ....kkkkkkkOook.
      ..........kkoOok
      ...........kOOOk
      ............kOk.
      .............k..`),
    feather: tile(`
      ...........kkkk.
      .........kkmcjk.
      .......kkccmmek.
      ......kmmmcmmjk.
      .....kmmmcmeejk.
      ....kmmmcmejjk..
      ...kmmmcmejjk...
      ...kmmcmeekk....
      ..kmmcmeejk.....
      ..kjcmeejk......
      ..kcmjjkk.......
      .khmkkk.........
      .kyk............
      kyk.............
      kk..............`),
    star: tile(`
      .......k.......
      ......kyk......
      ......khk......
      .....kyhyk.....
      .....khyyk.....
      .kkkkhhyyykkkk.
      khhhwwyyyyyyyYk
      .kyhwhhyyyyYok.
      ..kYhyhyyYoOk..
      ...kyyyyyyok...
      ...kyyyyyyok...
      ..khyyYOyYYok..
      ..kyYOk.kYYok..
      ..kOkk...kkOk..
      ..kk.......kk..`),
    map: tile(`
      ....kk....kkkk..
      ..kkwhkkkkdhwk..
      kkwwhdthhhthwk..
      kwhhydtdhhthhk..
      kwhgldhtdhthyk..
      khggldhhdtthyk..
      khhGhdwhththhk..
      khhihdwhhttRhk..
      khiihdhdhtRrRk..
      khcihddhhtRthk..
      khihydhhhdthdk..
      khihhdhhdttkk...
      khhdkktttkk.....
      kkkk..kkk.......`),
    key: tile(`
      .........kkkk...
      ........khhyyk..
      .......khyyYyok.
      .......kyykkyok.
      .......khykkyok.
      .......khyyYYok.
      ......khoyYYok..
      .....khokkkkk...
      ....kyok........
      ...kyyok........
      ..kyoyyok.......
      .kyokkyok.......
      .koyk.kk........
      ..kyok..........
      ...kk...........`),
  };

  const objects = {
    chest: tile(`
      ..kkkkkkkkkkkk..
      .khyhpppppphyhk.
      kyYyOooooooOyYyk
      kyYyOooooooOyYyk
      kyYyBOOOOOOByYyk
      kboobbbbbbbboobk
      kyyyyykkkkyyyyyk
      kOBBBkyhhykBBBOk
      khYhOkykkykOhYhk
      koyoBkyyyykBoyok
      koyoBokkkkoBoyok
      koyoBOOOOOOBoyok
      kooobbbbbbbboook
      kkkkkkkkkkkkkkkk`),
    open: tile(`
      ..kkkkkkkkkkkk..
      .khyhpppppphyhk.
      kyYyOooooooOyYyk
      koyoBOOOOOOByYyk
      kyykkkyyykkkkyyk
      kkOOObbbbbbbBOkk
      kOObbbbbbbbbbbOk
      kObKKKKkkkKKKbbk
      kObKKkkkkkkKKbbk
      khyyyhhhhhhyyyhk
      koYokkkkkkkkoYok
      koyoBokkkkoBoyok
      koyoBOOOOOOBoyok
      kooobbbbbbbboook
      kkkkkkkkkkkkkkkk`),
    tablet: tile(`
      .....kkkkkk.....
      ...kkzzzzaakk...
      ..kzzaxxxxsaxk..
      ..kzakkKKKkaxk..
      ..kaskKKiKKsxk..
      ..kaskKiciKsxk..
      ..kaxKiiKiiKxk..
      ..kzsKKKiKKsxk..
      ..kasKiKcKisxk..
      ..kaxKiiiiiKxk..
      ..kasKxKcKxsxk..
      ..kaxKKKKKKxxk..
      .kzzssaaaaasxxk.
      .kaxassssssxxKk.
      kzaassssxxsxxxKk
      kasxxsxxKxKKKKKk
      kkkkkkkkkkkkkkkk`),
    sign: tile(`
      ......kkkk......
      ......khok......
      .kkkkkkkkkkkk...
      kdhhhhhhdhhhdk..
      ktdooooooototdk.
      ktdoddobbbboddtk
      ktdooooooototdk.
      kdhhhhhdhhhdtk..
      .kkkkkkkkkkkk...
      ......kBbk......
      ......ktOk......
      ......koOk......
      ......ktOk......
      ......kBbk......
      ......kkkk......`),
    pad: tile(`
      ..kkkkkkkkkkkk..
      .kzaassazasssxk.
      kzaKxxxKxxxxxaxk
      kaxxKKKaaKKKxsxk
      ksxKKKaKKsKKxxKk
      ksxKKaKKKKsKxxKk
      kaxKazzssaasxxKk
      ksxKKaKKKKsKxxKk
      ksxKKKaKKsKKxxKk
      kaxxKKKaaKKKxsxk
      kzsKxKxxxxxKxsxk
      .kxxssxxssxxxKk.
      ..kkkkkkkkkkkk..`),
    block: tile(`
      .kkkkkkkkkkkkkk.
      kzaazaaazzzzaask
      kzaasasaaasaszsk
      kzasszasasasasxk
      kzzzaaaaaaaaasxk
      kaassxaaaaasaxxk
      kasxKKKaaKKKxsxk
      ksxKKKaKKsKKxxKk
      ksxKKaKKKKsKxxKk
      kaxKaKKaaKKsxxKk
      ksxKKaKKKKsKxxKk
      ksxKKKaKKsKKxxKk
      kaxxKKKaaKKKxsxk
      kzsKxKxxxxxKxsxk
      .kxxssxxssxxxKk.
      ..kkkkkkkkkkkk..`),
    brazier: tile(`
      kkkkkkkkkkkkkkkk
      kzzassssssssasxk
      kaxKKKKKKKKKxxKk
      .kyhyyyyyoYyYok.
      ..kxxsssssxxxk..
      ...kkxxxxxxkk...
      ....kysaxsok....
      ....kasaxsKk....
      ....kasaxsKk....
      ....khsaxsok....
      ...kKyYyyyoKk...
      ..kzzzaaassxxk..
      .kassxxxssxxKKk.
      .kkkkkkkkkkkkkk.`),
    crystal: tile(`
      .....kk.....
      ....kwck....
      ...kwccik...
      ..kwcciiuk..
      .kwcciwiuXk.
      kwcciwwiuUXk
      kccwiwiuuUXk
      kciiwciuUXXk
      kciiwiiuUXXk
      .kiiwiiuUXk.
      ..kiwiuUXk..
      ...kiiuXk...
      ....kiUk....
      .....kk.....`),
    boat: tile(`
      ...............kk...........
      .............kkhrkk.........
      ...........kkprrrrrkk.......
      .............kkRrkk.........
      ..............kok...........
      .............kwbk...........
      ............kwhbk.k.........
      ...........kwwhbk.kw........
      ..........kwwwhbk.kwk.......
      .........kwwwwhbk.khwk......
      ........kwwwwwdbk.khwwk.....
      .......kwwwwwhdbk.kdhwwk....
      ......kwwwwwhhdbk.kdhwwwk...
      .....kwwwwwwhhdbk.kdhwwwwk..
      ....kwwwwwwhhhdbk.kahhwwwwk.
      ...kwwwwhhhdddtbk.kahhwwwwk.
      ..kwwhhddtttkkkob.kkkkkkkk..
      ..kddtttkkkk.kObk...ktk.....
      ..kkkkkk.....kObk..kOk......
      .kkkkkkkkkkkkkkkkkkkkkkkkkk.
      kwyhhhhhhhyyhhdhhhhhhyhyyyhk
      .krprrrrrrrrRRrrrrrrrrrrRk..
      ..kROOOBBOOOOOOBBBOOOOBRk...
      ...kKXXKKKKKKKKKKKKKKKKk....
      ...ckkkkkkkkkkkkkkkkkkkcc...
      .cc...ci..ccic...ci.cc....c.`),
    gate: tile(`
      .kkkkkkkkkkkkkk.
      kzzzzzaazazassak
      kaxassaasssassxk
      kxxxxxxxxxxxxxxk
      kryyrKOyyOKryyrk
      kkkkkkkkkkkkkkkk
      .kxk..kxk...kxk.
      .kmk..kmk...kmk.
      .ksk..ksk...ksk.
      .kxk..kxk...kxk.
      .ksk..ksk...ksk.
      .kxkkkkxkkkkkxk.
      .kyyyydhddyhyyk.
      .kxkkkkxkkkkkxk.
      .ksk..ksk...ksk.
      .kxk..kxk...kxk.
      .ksk..ksk...ksk.
      .ksk..ksk...ksk.
      ..k....k.....k..`),
    portal: tile(`
      .......kkkkkk.......
      .....kkhzszaskk.....
      ....kzssxzzxxsxk....
      ...kazsKxzzxKxzxk...
      ..kzakKKKxxKKKxaxk..
      .kzskKkkkkkkkkKksxk.
      .kzsKk........kKsxk.
      .kzxk..........kxxk.
      kzasxk........ksasxk
      kxzzxk........kssxxk
      .kzsk..........ksxk.
      .kask..........ksxk.
      .kaxk..........ksxk.
      .kzxk..........kxxk.
      kzasxk........ksasxk
      kaxxxk........kxxxKk
      kxxxxxkkkkkkkkxxxxxk
      kzzzssaaazazasssssxk
      kaxassaasssassxsssxk
      .kkkkkkkkkkkkkkkkkk.`),
  };

  const flame = [
    tile(`
      .....p.....
      ....rp.....
      ....po.r...
      .r.ryyrp...
      .pryyyoopp.
      .ooyyhyoyp.
      poyhhhhhyy.
      pyyhwwhhyo.
      .ohwwwwhhp.
      ..yhhhhyp..`),
    tile(`
      ......p....
      .....p.r...
      ...r.po....
      ...popo....
      ..pyyoy..r.
      .poyyyyr.p.
      .oyyyhyppp.
      poyhhhyoyo.
      pyyhwwhyyp.
      .ohwwwhhyp.
      ..yhhhyp...`),
  ];
  function glint(ctx, x, y, color) {
    box(ctx, color, x - 1, y, 3, 1);
    box(ctx, color, x, y - 2, 1, 5);
    box(ctx, 'w', x, y, 1, 1);
  }
  function glow(ctx, x, y, color) {
    box(ctx, color + '14', x - 8, y - 10, 16, 20);
    box(ctx, color + '14', x - 11, y - 6, 22, 12);
    box(ctx, color + '2d', x - 6, y - 6, 12, 12);
  }

  // Roof rows run from ridge to eave. The tile motif is repeated on alternating rows.
  function roof(ctx, top, half, base, depth) {
    for (let row = 0; row < depth; row++) {
      const width = Math.round(half + ((base - half) * row) / (depth - 1));
      const line = top + row;
      box(ctx, 'k', -width - 1, line, 2 * width + 2, 2);
      box(ctx, 'R', -width, line, 2 * width, 1);
      box(ctx, 'r', -width, line, width + Math.round(width * 0.48), 1);
      const phase = row % 3;
      const offset = Math.floor(row / 3) % 2 ? 1 : 3;
      for (let dx = -width + offset; dx + 2 < width; dx += 4) {
        const sun = dx < width * 0.42;
        if (phase === 0) box(ctx, sun ? 'p' : 'r', dx - 1, line, 3, 1);
        if (phase === 2) box(ctx, sun ? 'R' : 'b', dx, line, 2, 1);
        if (phase === 1) box(ctx, sun ? 'P' : 'p', dx - 1, line, 1, 1);
      }
      box(ctx, 'P', -width, line, 1, 1);
      box(ctx, 'B', width - 1, line, 1, 1);
    }
    box(ctx, 'b', -base, top + depth - 1, base * 2, 1);
    box(ctx, 'k', -half, top - 1, half * 2, 1);
  }
  function windowPane(ctx, x, y, lit) {
    box(ctx, 'K', x - 1, y - 1, 6, 8);
    box(ctx, lit ? 'Y' : 'U', x, y, 4, 6);
    box(ctx, lit ? 'y' : 'u', x, y + 2, 4, 4);
    box(ctx, lit ? 'h' : 'i', x, y + 3, 2, 2);
    box(ctx, 'w', x + 1, y + 1, 1, 1);
    box(ctx, 'K', x, y + 3, 4, 1);
    box(ctx, 'O', x - 2, y + 6, 8, 1);
    box(ctx, 'b', x - 2, y + 7, 8, 1);
  }
  function doorway(ctx, x) {
    box(ctx, 'k', x - 4, -3, 8, 10);
    box(ctx, 'k', x - 3, -4, 6, 1);
    box(ctx, 'B', x - 3, -2, 6, 8);
    box(ctx, 'B', x - 2, -3, 4, 1);
    box(ctx, 'O', x - 3, -1, 5, 7);
    for (let offset of [-2, 0, 2]) box(ctx, 't', x + offset, -1, 1, 7);
    box(ctx, 'b', x - 3, 0, 6, 1);
    box(ctx, 'b', x - 3, 5, 6, 1);
    box(ctx, 'y', x + 1, 2, 1, 2);
  }

  function cottage(ctx, active) {
    box(ctx, 'k', -17, -16, 34, 23);
    box(ctx, 'h', -16, -15, 32, 20);
    box(ctx, 'w', -15, -9, 25, 14);
    box(ctx, 'd', 10, -13, 6, 18);
    box(ctx, 't', 14, -14, 2, 19);
    box(ctx, 'a', -16, 4, 32, 2);
    for (let x = -16; x < 16; x += 4) box(ctx, 's', x, 5, 3, 1);

    // Stone chimney, warm under-eave, timber braces.
    box(ctx, 'k', 8, -32, 6, 14);
    box(ctx, 't', 9, -31, 4, 12);
    box(ctx, 'd', 9, -30, 2, 8);
    box(ctx, 'k', 7, -33, 8, 4);
    box(ctx, 'O', 8, -32, 6, 2);
    box(ctx, 'h', 8, -32, 4, 1);
    box(ctx, 't', -16, -13, 32, 4);
    for (let x of [-16, -6, 5, 14]) {
      box(ctx, 'b', x, -14, 2, 18);
      box(ctx, 'O', x, -10, 1, 14);
      box(ctx, 'b', x - 1, -13, 4, 3);
    }
    roof(ctx, -27, 12, 19, 14);
    windowPane(ctx, -13, -7, active);
    windowPane(ctx, 8, -7, active);
    doorway(ctx, 0);

    // Small central gable, attic and flower boxes.
    box(ctx, 'k', -6, -20, 12, 11);
    box(ctx, 'h', -5, -20, 10, 10);
    box(ctx, 'd', 3, -20, 2, 10);
    roof(ctx, -28, 1, 7, 8);
    windowPane(ctx, -2, -18, active);
    for (const x of [-15, 6]) {
      box(ctx, 'b', x, 1, 8, 3);
      box(ctx, 'O', x + 1, 1, 6, 2);
      for (let i = 0; i < 7; i++) box(ctx, i % 2 ? 'G' : 'g', x + i, -i % 2, 2, 2);
      for (let i = 1; i < 7; i += 2) box(ctx, i === 3 ? 'y' : 'r', x + i, -i % 3, 1, 2);
    }
  }

  function lighthouse(ctx, lit) {
    // Tapered alternating bands on the whitewashed tower.
    for (let line = -31; line < 6; line++) {
      const width = line < -18 ? 8 : line < -6 ? 9 : 10;
      const stripe = line >= -21 && line < -11;
      box(ctx, 'k', -width - 1, line, width * 2 + 2, 1);
      box(ctx, stripe ? 'R' : 's', -width, line, width * 2, 1);
      box(ctx, stripe ? 'r' : 'z', -width, line, width * 2 - 3, 1);
      box(ctx, stripe ? 'p' : 'w', -width + 1, line, width + 1, 1);
    }
    box(ctx, 'k', -12, 3, 24, 4);
    box(ctx, 'a', -11, 4, 22, 2);
    for (let dx = -10; dx < 10; dx += 4) box(ctx, 's', dx, 5, 3, 1);
    for (const [dx, dy] of [
      [-8, -9],
      [2, -16],
      [-6, -15],
      [4, -26],
      [6, 0],
      [-8, 1],
    ]) {
      box(ctx, dy === -16 || dy === -15 ? 'R' : 'a', dx, dy, 2, 1);
    }
    doorway(ctx, 0);
    windowPane(ctx, -2, -26, lit);
    windowPane(ctx, -2, -14, lit);
    // Lighthouse gallery and lantern room.
    box(ctx, 'k', -10, -45, 20, 16);
    box(ctx, 'K', -9, -44, 18, 13);
    box(ctx, lit ? 'Y' : 'U', -8, -43, 16, 9);
    box(ctx, lit ? 'y' : 'u', -8, -41, 14, 6);
    box(ctx, lit ? 'w' : 'i', -6, -41, 10, 4);
    box(ctx, 'w', -7, -42, 1, 4);
    for (const x of [-4, 3]) box(ctx, 'k', x, -43, 1, 10);
    box(ctx, 'k', -13, -33, 26, 4);
    box(ctx, 'a', -12, -32, 24, 1);
    box(ctx, 's', -10, -31, 20, 1);
    for (let x = -12; x <= 12; x += 4) box(ctx, 'k', x, -36, 1, 4);
    box(ctx, 'k', -12, -36, 25, 1);
    box(ctx, 'k', -1, -53, 2, 4);
    box(ctx, 'y', -1, -53, 1, 1);
    roof(ctx, -50, 2, 11, 6);
    if (lit) glow(ctx, 0, -39, '#ffbd2c');
  }

  function beacon(ctx, lit, t) {
    box(ctx, 'k', -7, -13, 14, 17);
    box(ctx, 's', -6, -12, 12, 16);
    box(ctx, 'x', -5, -11, 10, 13);
    box(ctx, 'K', -4, -9, 8, 9);
    for (let x of [-6, 4]) {
      box(ctx, 'Y', x, -12, 2, 13);
      box(ctx, 'h', x, -9, 1, 5);
    }
    for (let line = 0; line < 4; line++) {
      const width = 8 + line * 2;
      box(ctx, 'k', -width, line * 2 - 1, width * 2, 3);
      box(ctx, 'a', -width + 1, line * 2, width * 2 - 2, 1);
    }
    ctx.drawImage(objects.brazier, 0, 2, 16, 9, -8, -13, 16, 9);
    box(ctx, 'k', -10, -15, 20, 4);
    box(ctx, 'o', -9, -14, 18, 2);
    box(ctx, 'y', -8, -14, 16, 1);
    for (const i of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const left = (9 + Math.floor(Math.sin(j * 0.4) * 3)) * i;
        box(ctx, 'k', left - 2, -15 - j, 5, 2);
      }
      for (let j = 0; j < 10; j++) {
        const left = (9 + Math.floor(Math.sin(j * 0.4) * 3)) * i;
        box(ctx, 'Y', left - 1, -15 - j, 3, 1);
        box(ctx, 'h', left - 1, -15 - j, 1, 1);
      }
      box(ctx, 'k', i * 8 - 1, -25, 3, 3);
      box(ctx, 'y', i * 8, -24, 1, 1);
    }
    if (lit) {
      glow(ctx, 0, -22, '#ffbd2c');
      const y = -22 + Math.round(Math.sin(t * 3));
      ctx.drawImage(loot.star, -7, y - 7);
      glint(ctx, 5, y - 9, 'y');
    } else {
      box(ctx, 'k', -2, -19, 4, 4);
      box(ctx, 's', -1, -18, 2, 3);
    }
  }

  // The two pieces of architecture need hundreds of brush strokes. Cache
  // those layers independently from the animated lights and chimney smoke.
  const buildings = new Map();
  // Twin cottages share their footprint, but not the lives behind their windows.
  function shopfront(g, inn) {
    const rect = (c, x, y, w, h) => box(g, c, x, y, w, h);
    const trim = inn ? 'r' : 'e',
      light = inn ? 'p' : 'j';
    // Draped eaves, little copper tacks and a shield over the front door.
    for (const side of [-1, 1]) {
      const left = side < 0 ? -17 : 6;
      rect('k', left - 1, -11, 13, 4);
      for (let i = 0; i < 11; i++) {
        const pale = i % 4 < 2;
        rect(pale ? 'w' : light, left + i, -11, 1, 2);
        rect(pale ? 'd' : trim, left + i, -9, 1, i % 2 ? 2 : 1);
      }
      rect('k', side * 18 - 1, -12, 3, 17);
      rect('O', side * 18, -11, 1, 15);
      rect('Y', side * 18, -10, 1, 1);
    }
    rect('k', -5, -10, 10, 6);
    rect('O', -4, -9, 8, 4);
    if (inn) {
      rect('w', -3, -8, 5, 2);
      rect('h', 1, -8, 2, 1);
      rect('d', -2, -6, 4, 1);
      // Hanging brass sign on the sea-facing side.
      rect('b', -24, -13, 9, 2);
      rect('y', -23, -13, 6, 1);
      rect('k', -23, -11, 6, 7);
      rect('Y', -22, -10, 4, 5);
      rect('h', -21, -9, 2, 3);
    } else {
      rect('w', -3, -9, 6, 4);
      rect('u', -3, -9, 1, 1);
      rect('u', 2, -9, 1, 1);
      rect('r', -1, -8, 2, 2);
      rect('k', 17, -4, 6, 10);
      rect('r', 18, -3, 4, 5);
      rect('b', 18, -1, 4, 1);
      rect('p', 18, -3, 4, 1);
      rect('O', 19, 2, 2, 4);
    }
  }
  function harborLife(ctx, t, sky, lit, hx, hy) {
    const r = (color, x, y, w = 1, h = 1) => box(ctx, color, Math.round(x), Math.round(y), w, h);
    const night = sky === 'night';
    // A slow-turning banner and a stream of chimney smoke above each eave.
    for (const [x, y] of [
      [157, 89],
      [330, 78],
      [192, 113],
      [268, 113],
      [453, 148],
      [56, 148],
    ]) {
      r('k', x, y - 11, 1, 12);
      r('Y', x - 1, y - 12, 3, 2);
      for (let j = 0; j < 9; j++) {
        const py = y - 10 + Math.round(Math.sin(t * 3 + j * 0.45 + x) * 1.1);
        r('k', x + j + 1, py, 1, 5);
        r(x === 330 || x === 453 ? 'i' : 'r', x + j + 1, py + 1, 1, 3);
        if (j === 1 || j === 2) r('w', x + j + 1, py + 1, 1, 2);
      }
    }
    // Each keeper peers over the counter, shuffles, then ducks out of sight.
    for (const [x, y, color] of [
      [25, 112, 'o'],
      [485, 198, 'a'],
    ]) {
      const n = t * 1.3 + x;
      const dx = x + Math.round(Math.cos(n * 0.43) * 5);
      const dy = y - 10 + (night ? 2 : Math.round(Math.sin(n) * 0.7));
      r('k', dx - 4, dy - 4, 9, 6);
      r(color, dx - 3, dy - 3, 7, 4);
      for (const i of [-3, 2]) {
        r('k', dx + i, dy - 5, 2, 2);
        r('k', dx + i, dy - 2);
      }
      r('h', dx - 1, dy - 1, 3, 2);
      r('k', dx, dy - 1);
    }
    // Saltflake naps or watches the courier pass the inn.
    const alert = Math.abs(hx - 136) < 42 && Math.abs(hy - 108) < 39;
    const cat = 108,
      cy = 107 + (alert ? -2 : 0);
    r('b', cat - 6, 109, 13, 2);
    r('w', cat - 5, 107, 10, 3);
    r('k', cat - 3, cy - 4, 8, 5);
    for (const j of [-3, 3]) r('k', cat + j, cy - 6, 2, 2);
    r('w', cat - 2, cy - 3, 6, 4);
    r('s', cat + 2, cy - 3, 2, 2);
    for (const j of [-1, 2]) r('k', cat + j, cy - 2, 1, alert ? 2 : 1);
    r('r', cat, cy, 1, 1);
    r('w', cat - 7, 106 + Math.sin(t * 2), 4, 2);
    // Wandering gulls over deep water cast small shadows below them.
    if (!night) {
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.055 + i * 0.34) % 1;
        const x = (i % 2 ? 433 : 14) + Math.round(57 * u);
        const y = 10 + Math.round(7 * Math.sin(u * 5 + i));
        const wing = Math.round(2 * Math.sin(t * 5 + i * 4));
        r('#14578077', x - 3, y + 11, 6, 1);
        r('k', x - 2, y + 1, 5, 1);
        r('w', x - 1, y, 4);
        for (const s of [-1, 1]) {
          r('w', x + s * 2 - 1, y - 1, 3);
          r('w', x + s * 4 - 1, y - 1 + wing, 2);
        }
        r('y', x + 3, y, 1, 1);
      }
    }
    if (lit) {
      ctx.save();
      ctx.globalAlpha = night ? 0.44 : 0.21;
      for (let x = 0; x < 100; x++) {
        const width = Math.floor(x * 0.1) + 1;
        const y = 48 + Math.round(Math.sin(t * 0.71) * x * 0.38);
        r('#fff2a7', 360 + x, y - width, 1, 2 * width);
      }
      ctx.restore();
      glint(ctx, 360, 48, 'y');
    }
  }

  function building(ctx, kind, lit, t, variant) {
    const key = kind + (lit ? '+' : '-') + variant;
    if (!buildings.has(key)) {
      const image = document.createElement('canvas');
      image.width = 48;
      image.height = 64;
      const brush = image.getContext('2d');
      brush.translate(24, 56);
      if (kind === 'lighthouse') lighthouse(brush, lit);
      else {
        if (variant) brush.scale(-1, 1);
        cottage(brush, lit);
        shopfront(brush, variant);
      }
      buildings.set(key, image);
    }
    ctx.drawImage(buildings.get(key), -24, -56);
    if (kind === 'lighthouse') {
      if (lit && t % 2.4 < 0.5) glint(ctx, 4, -40, 'h');
      return;
    }
    if (!t) return;
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.45 + i / 3 + variant * 0.4) % 1;
      const x = (variant ? -11 : 11) + Math.round(f * 6 + Math.sin(f * 6));
      const y = -34 - Math.floor(f * 11);
      ctx.save();
      ctx.globalAlpha *= (1 - f) * 0.68;
      box(ctx, 'w', x - 1, y, 3 + Math.floor(f * 5), 2);
      box(ctx, 'w', x, y - 1, 1 + Math.floor(f * 4), 1);
      ctx.restore();
    }
  }

  function draw(ctx, kind, x, y, opts = {}) {
    const { t = 0, dir = 'down', walk = false, active = false } = opts;
    const item = loot[kind];
    const npc = friends[kind];
    const frame = Math.floor(t * 7) % 2;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (opts.shadow !== false && !item && kind !== 'boat' && kind !== 'pad' && !(kind === 'gate' && active)) {
      shadow(ctx, kind === 'house' ? 19 : kind === 'lighthouse' ? 14 : kind === 'beacon' ? 15 : 8);
    }
    if (item) {
      ctx.drawImage(item, -Math.floor(item.width / 2), -Math.floor(item.height / 2));
    } else if (npc) {
      const bob = t && (t + x / 17) % 3.4 < 0.2 ? -1 : 0;
      ctx.drawImage(npc, -8, 7 - npc.height + bob);
      if (t % 4.8 > 4.66) {
        const [dy, left, right, tint] = eyelids[kind];
        for (const dx of [left, right]) {
          box(ctx, tint, dx, dy + bob, 2, 1);
          box(ctx, 'k', dx, dy + bob + 1, 2, 1);
          if (kind !== 'tortoise' && kind !== 'gull') box(ctx, 'h', dx, dy + bob + 2, 2, 1);
        }
      }
    } else if (kind === 'hero') {
      bird(ctx, t, dir, walk);
    } else if (kind === 'house' || kind === 'lighthouse') {
      building(ctx, kind, active, t, kind === 'house' ? (x >> 7) & 1 : 0);
    } else if (kind === 'beacon') {
      beacon(ctx, active, t);
    } else if (kind === 'crystal') {
      const dy = Math.round(Math.sin(t * 2.5) * 2);
      glow(ctx, 0, dy - 4, '#08f5ff');
      ctx.drawImage(objects.crystal, -6, dy - 12);
      glint(ctx, 5, dy - 10, 'w');
    } else if (kind === 'gate' && active) {
      ctx.drawImage(objects.gate, 0, 0, 16, 6, -8, -13, 16, 6);
    } else if (objects[kind]) {
      const image = kind === 'chest' && active ? objects.open : objects[kind];
      const dx = -Math.floor(image.width / 2);
      let dy = 7 - image.height;
      if (kind === 'boat') dy += Math.round(Math.sin(t * 2));
      if (kind === 'portal' && active) {
        box(ctx, 'U', -6, -9, 12, 14);
        box(ctx, 'i', -4, -9, 8, 14);
        box(ctx, 'c', -3, -7, 6, 12);
        glint(ctx, 0, -3 + Math.round(Math.sin(t * 2) * 2), 'w');
      }
      ctx.drawImage(image, dx, dy);
      if (kind === 'chest' && !active && t % 3.25 > 3.06) {
        glint(ctx, 4, -6, 'h');
      }
      if (kind === 'brazier' && active) {
        glow(ctx, 0, -10, '#ff982a');
        const fire = flame[frame];
        ctx.drawImage(fire, -5, dy - fire.height + 2);
        box(ctx, 'y', 2 - frame * 2, dy - 11 + frame * 2, 1, 1);
      }
      if (kind === 'pad' || (kind === 'block' && active)) {
        const color = active ? 'i' : 'Y';
        for (let i = 0; i < 4; i++) {
          box(ctx, color, -1 - i, -4 + i, 2, 1);
          box(ctx, color, -1 + i, -4 + i, 2, 1);
          box(ctx, color, -1 - i, 2 - i, 2, 1);
          box(ctx, color, -1 + i, 2 - i, 2, 1);
        }
        if (active) {
          glow(ctx, 0, 0, '#3afdf5');
          box(ctx, 'w', -1, -2, 2, 2);
        }
      }
    }
    ctx.restore();
  }

  window.Sprites = { draw, harborLife };
})();
