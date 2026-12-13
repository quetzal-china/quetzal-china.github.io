// A shelf of souvenirs. The artwork is attached by artifact name, independent
// of repository names, display order, rankings and the island quest system.
(() => {
  'use strict';

  const colors = {
    x: '#14243e',
    t: '#255183',
    s: '#5680a2',
    c: '#8acfff',
    b: '#398dea',
    B: '#3053b1',
    w: '#fffdf2',
    h: '#fff5bc',
    d: '#e4bb75',
    m: '#ae6543',
    n: '#663239',
    a: '#72ffe3',
    i: '#12d9ae',
    g: '#0c957e',
    G: '#116166',
    l: '#a9eb5b',
    p: '#ffb1a0',
    r: '#f54b4d',
    R: '#a52148',
    q: '#c05d25',
    o: '#f98e2a',
    y: '#ffdb38',
    u: '#fff688',
    v: '#b893ff',
    f: '#7355bd',
    V: '#ebd7ff',
  };
  const pieces = {
    star: `
.....x.....
....xyx....
....xux....
xxxxuwyxxxx
xyuuuyyyoyx
.xuyyyyoox.
..xyyyoox..
..xyyoqox..
.xyoxxxoox.
.xox...xox.
.xx.....xx.`,
    chart: `
..xxx......xxx..
.xhwhxxxxxxwhdx.
.xwdxccccccxddx.
.xddxcxbbbcxxxx.
.xxxxbcwwcbcbbx.
..xbcwwwwwcbcbx.
..xbccwwyccccbx.
..xbbcywyrrcbbx.
..xbrryyyrrrbcx.
..xbwwwwwwwwbcx.
..xccbbccbbcbbx.
..xbxxxxxxxxxbx.
..xxhwwhhhhhxmx.
..xwhdddddhdxxx.
..xhhxxxxxxxx...
...xx...........`,
    lantern: `
......xxxx......
.....xx..xx.....
.....xx..xx.....
....xxxxxxxx....
...xprrrrRRRx...
..xroyyyyyooRx..
...xxxxxxxxxx...
...xohhhhhhyx...
...xoyyuuuyox...
...xoyuwuuyox...
...xoyuwuuoox...
...xoyuuuyqox...
...xxxxxxxxxx...
..xprrrroyyRRx..
..xrrrRRRRRRRx..
...xxxxxxxxxx...`,
    bell: `
......xxx.......
.....xyuox......
.....xommx......
....xxxxxxx.....
...xyuuuuoox....
..xyuhyyuooox...
..xuhyyyooyox...
..xywyyyooyox...
..xyhyyoyyqox...
..xyyyyoqqqox...
.xyoqqqqqqqomx..
xuhuuuyyyyyooyx.
xyyyooyyoooommx.
xxxxxxxxxxxxxxx.
.....xyymx......
......xxx.......`,
    film: `
......xxxxx.....
....xxcwwccxx...
...xcwcccsccsx..
..xwcxxtcxxcssx.
..xwctxccxtcsbx.
..xccccxxxxcsbx.
..xwxccxtxxcbbx.
..xctxccccccssx.
..xccxxtcxxsbtx.
...xsxxccxtbtx..
....xxbbbttxx...
.xx...xxxxx.....
xhoxxxxxxxxxx...
xxxxxxxxxhoxx...
......xxooxxx...
......xxxxxx....`,
    gear: `
......xxxx......
..xx..xcsx..xx..
.xcsxxcwcsxxcsx.
.xwcscwccsbccsx.
..xsccttttccsx..
..xwctxxxxsbsx..
xxccsx....xbbbxx
xwwctx....xtbssx
xccbsx....xtbtsx
xxtbbx....xtbbxx
..xsbsxxxxtbsx..
..xwbssssssbbx..
.xcsbbbttttbbtx.
.xsbxxbbttxxttx.
..xx..xstx..xx..
......xxxx......`,
    sail: `
.......xx.......
......xmx.......
.....xwmxx......
.....xwmxwx.....
....xwhmxhwx....
...xwwhmxhwwx...
...xwhhmxhhwx...
..xwwhhmxhhhcx..
.xwwhhhmxhhcccx.
.xxxxxxmxxxxxxx.
.......xm.......
xxxxxxxxxxxxxxxx
.xrrooooooooRRx.
..xrrrRRRRRRRx..
...xxxxxxxxxx...
...bccbbccbbcc..`,
    key: `
.........xxxx...
........xuhyyx..
.......xuhyyuyx.
.......xhoxxoyx.
.......xyyxxoyx.
.......xyoooyox.
......xyyxooox..
.....xyyoxxxx...
....xyyox.......
...xyyox........
..xyyox.........
.xyyoox.........
xyyooyx.........
xoyoxx..........
.xyoox..........
..xxx...........`,
    hourglass: `
..xxxxxxxxxxxx..
..xoyuuuyyyyox..
..xmmmmmmmmmmx..
...xccwwwwccx...
...xcwccwwbcx...
...xbyyyuoubx...
....xbyoyoox....
.....xboybx.....
.....xcoycx.....
....xwcohbcx....
...xwccywwccx...
...xcyyoyuccx...
...xoyoyoyyox...
..xxxxxxxxxxxx..
..xouyyyyyyomx..
..xxxxxxxxxxxx..`,
    tea: `
....x...x.......
...xc..xc..x....
....xc..xcxc....
...xx..xx..x....
.....xx....x....
..xxxxxxxxxx....
.xhmmmmmmmodx...
.xwnnmmnnnmdxxx.
.xhwwwwwwwwdcctx
.xccwwwwwwcxx.xb
.xbcwcprcwcx..xb
.xbcwcrrwcbxxxtx
..xbcccccbtxxxx.
...xbbbtttx.....
.xxxxxxxxxxxxx..
..xccbbbbbbbx...`,
    quill: `
...........xxx..
.........xxaix..
........xaiaix..
.......xaiiigx..
......xwiiigx...
.....xwaigx.x...
.....xaiagxx....
....xaiigggx....
....xgagggx.....
.....xigxx......
....xgxx........
...xox..........
..xox...........
.xmx............
.xn.............
x...............`,
    gull: `
.........xxxx...
........xwwwwx..
.......xwwwwxx..
........xwhxxox.
.x......xwwwxxx.
.xwxx..xcwwwhx..
..xwwxxhwwwwhx..
...xwwwwcwwccx..
.x..xwcccbwcwx..
.xcxxccbbbccx...
..xsbbbbbccx....
..xxtttccxx.....
....xxxxxx......
......xo.ox.....
.....xoo.oox....
......xx.xx.....`,
    camera: `
.....xxxxxx.....
....xhwwwwcx....
.xx.xccccccx.xx.
xxxxxxxxxxxxxxxx
xwcwwwwcccccccsx
xcccccxxxxcccbsx
xtttxxccbbxxttrx
xssxwwwwcsstxttx
xttxwcxxbBttxttx
xttxwxtccBttxttx
xttxcsbbbBttxttx
xtttxxstttxxsttx
xccccbxxxxbbbsbx
xssssttttttttttx
xxxxxxxxxxxxxxxx`,
    calendar: `
....xx....xx....
...xssx..xssx...
.xxxxxxxxxxxxxx.
xrrxwwxrrxwwxrrx
xprxssxrrxssxrrx
xrrrxxrrrrxxrRRx
xRRRRRRRRRRRRRRx
xwwwwwwwwwwwwwhx
xwsswsswsswrrwhx
xwwwwwwwwwwwwwhx
xwsswsswsswrrwhx
xwwwwwwwwwwwwwhx
xwsswsswwwxxxxhx
xwwwwwwwwwxhxdx.
xhhhhhhhhhxddx..
.xxxxxxxxxxxx...`,
    book: `
..xxxxxxxxxxxx..
.xawaaaaiiiigGx.
.xaiiiiiiiiigGx.
.xiixxxxxxxggGx.
.xiixhuuuhxggGx.
.xigxxxxxxxggGx.
.xiggggggggggGx.
.xigggggggiggGx.
.xigggggggiggGx.
.xGGGGGGGGGGGGx.
.xxxxxxxxxxxxxx.
.xwwhwwwwxrrxwx.
.xhddddddxrrxdx.
.xgggggggxrrxGx.
..xxxxxxxrxxrx..
.........x..x...`,
    bottle: `
......xxxx......
.....xhhodx.....
.....xoodmx.....
....xwwwwwcx....
....xcccccbx....
.....xwcbbx.....
....xwwccbbx....
...xwcccccbbx...
..xwciiixxybbx..
..xwciixhymbtx..
..xccixhymbbtx..
..xiixhymbbttx..
..xixhymbbbttx..
..xgmmmmttiitx..
...xggggggttx...
....xxxxxxxx....`,
    stamp: `
........xxx.....
.......xprRx....
......xprrrRx...
......xrrrrRx...
.......xrrRx....
........xrx.....
.......xnrnx....
....xxxxmmmxxx..
...xoyyyyyyyoyx.
...xoooooooommx.
...xxxxxxxxxxxx.
..xwwwwwwwwwwhx.
.xwwwwwwwwwwhx..
xwwwwwrrrrwwx...
xhhhhhhhhhhx....
.xxxxxxxxxx.....`,
    gauge: `
......xxxx......
.....xouhdx.....
.....xuuudx.....
.....xxdddxx....
.....xwhhdx.....
.....xxxmdx.....
.....xwwhdx.....
.....xxdddxx....
.....xwwhdx.....
..xx.xxxmdx..xx.
.xbcxwwwhdxxxcbx
xbcwxhdhdxxbcwbx
xbbccxxdxbccbbbx
.xtbbcccccbbttx.
..xttttttttttx..
...xxxxxxxxxx...`,
  };

  function artwork(key) {
    const lines = (Object.hasOwn(pieces, key) ? pieces[key] : pieces.book).trim().split('\n');
    const canvas = document.createElement('canvas');
    canvas.className = 'st-pixel';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.max(...lines.map((line) => line.length));
    canvas.height = lines.length;
    const ctx = canvas.getContext('2d');
    lines.forEach((line, y) => {
      for (let x = 0; x < line.length; x++) {
        if (line[x] === '.') continue;
        ctx.fillStyle = colors[line[x]];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    return canvas;
  }

  function part(tag, className, ...items) {
    const node = document.createElement(tag);
    node.className = className;
    for (const item of items) if (item != null) node.append(item);
    return node;
  }

  function symbol(name) {
    const img = document.createElement('template');
    img.innerHTML = window.icon(name);
    return img.content.firstElementChild;
  }

  function link(href, className, caption, ...items) {
    const a = part('a', className, ...items);
    a.title = caption;
    a.setAttribute('aria-label', caption);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.href = href;
    return a;
  }

  function marks(work, t) {
    return [
      work.own && ['own', t('自研', 'Creator'), []],
      work.merged?.length && ['merged', t('已合并', 'Merged'), work.merged],
      work.pending?.length && ['pending', t('待审', 'In review'), work.pending],
    ].filter(Boolean);
  }
  const seal = (tone, label) => part('span', 'st-seal st-' + tone, label);

  function story(work, { t, text, url }) {
    const note = part('div', 'st-note');
    const label = text(work.location);
    const head = part('div', 'st-heading', part('span', 'st-tile', artwork(work.artifact)));
    if (label) head.append(part('h3', '', label));
    note.append(head);
    if (text(work.story)) note.append(part('p', 'st-prose', text(work.story)));
    const href = url(work.url);
    for (const [tone, caption, numbers] of marks(work, t)) {
      const row = part('div', 'st-pr-row', seal(tone, caption));
      const repo = (work.repo && url('https://github.com/' + work.repo)) || href;
      if (repo)
        for (const n of numbers) {
          if (!Number.isSafeInteger(n) || n < 1) continue;
          const address = url(repo.replace(/\/$/, '') + '/pull/' + n);
          if (address) row.append(link(address, 'st-pr', caption + ' · PR #' + n, '#' + n, symbol('arrow')));
        }
      note.append(row);
    }
    if (href)
      note.append(
        link(
          href,
          'st-source',
          work.repo || text(work.name),
          symbol('github'),
          work.repo || text(work.name),
          symbol('arrow'),
        ),
      );
    return note;
  }

  function card(work, ctx) {
    const { text, t, data, url, handlers } = ctx;
    const name = text(work.name);
    const container = part('li', 'st-card');
    container.dataset.project = work.id;
    const active = typeof handlers.story === 'function' && (text(work.story) || text(work.location));
    const tile = part(active ? 'button' : 'div', 'st-face', part('span', 'st-tile', artwork(work.artifact)));
    tile.append(part('span', 'st-name', name));
    const line = part('span', 'st-status');
    const readings = [];
    if (Number.isSafeInteger(work.stars) && work.stars >= 0) {
      const n = work.stars.toLocaleString('en-US');
      const stars = part('span', 'st-stars', artwork('star'), n);
      const description = t('仓库星标', 'Repository stars') + ' ' + n;
      stars.title = [description, data.collection.asOf].filter(Boolean).join(' · ');
      readings.push(description);
      line.append(stars);
    }
    for (const [tone, caption] of marks(work, t)) {
      line.append(seal(tone, caption));
      readings.push(caption);
    }
    tile.append(line);
    if (active) {
      tile.type = 'button';
      tile.dataset.cursor = 'inspect';
      tile.title = t('翻开故事', 'Read story');
      tile.setAttribute('aria-label', [name, ...readings, tile.title].join(' · '));
      tile.setAttribute('aria-haspopup', 'dialog');
      tile.onclick = () => handlers.story(name, story(work, ctx));
    }
    container.append(tile);
    const href = url(work.url);
    if (href)
      container.append(
        link(
          href,
          'st-link',
          t('打开仓库', 'Open repository') + ' · ' + (work.repo || name),
          symbol('github'),
          symbol('arrow'),
        ),
      );
    return container;
  }

  window.renderCollection = (ctx) => part('ul', 'st-grid', ...ctx.data.projects.map((work) => card(work, ctx)));
})();
