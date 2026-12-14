(() => {
  // Cell art. One dot = one transparent pixel.
  const palette = {
    x: '#14243e',
    k: '#101932',
    v: '#173d63',
    t: '#155275',
    s: '#168a95',
    i: '#17c5c3',
    a: '#73f5d1',
    g: '#0ba683',
    j: '#13db95',
    l: '#bcf458',
    G: '#208466',
    b: '#337bcc',
    c: '#6fc7ff',
    B: '#244395',
    w: '#fffcf1',
    h: '#fff4c9',
    d: '#dbbf8e',
    r: '#ff4249',
    p: '#ff9691',
    R: '#bc2548',
    Z: '#791f37',
    O: '#ad4f29',
    q: '#ef8733',
    o: '#ffad2e',
    y: '#ffdb3f',
    u: '#fff178',
    m: '#944f28',
    n: '#692e21',
    f: '#765bb8',
    V: '#b487ff',
    A: '#e9ccff',
    W: '#fff',
    N: 'currentColor',
  };
  const icons = {
    bird: `
........xxxxx.........
.......xaxjjxxx.......
........xjjjjajxx.....
.......xjalajjajx.....
......xgajjjjjjjjx....
......xgjgjjjxkxjx....
.....xgjggjjjxwxjxx...
....xgjgggijjxxxxyox..
...xgggiigggggggxyyyx.
..xsgiaaiigggjjgxxxxx.
..xgiijjjigixgghhx....
.xxgiigggiixRppwrx....
.xsgggggigxRrrrRrx....
.xsggssssxRrrrRRx.....
..xsstttxRrrrRRx......
.xsttxvvvvRRRxx.......
.xgtx..xxxnxxn........
xgtx.....no..no.......
xstx..................
xtx...................
xx....................`,
    heart: `
..xxx...xxx..
.xrrrx.xrrrx.
xrpwrrxrrrrrx
xrprrrrrrrrrx
xrrrrrrrrrrRx
xrrrrrrrrrRRx
.xrrrrrrrRRx.
..xrrrrrRRx..
...xrrrRRx...
....xrRRx....
.....xRx.....
......x......`,
    spark: `
.....y.....
.....y.....
....ywy....
....ywy....
..yywwwyy..
yywwwwwwwyy
..yywwwyy..
....ywy....
....ywy....
.....y.....
.....y.....`,
    sun: `
.......xx.......
...x...xx...x...
..xyx......xyx..
...x..xxxx..x...
.....xyyyyx.....
....xyuuyyox....
x..xyuwyyyyox..x
xy.xyuyyyyyox.yx
xy.xyyyyyyyox.yx
x..xyyyyyyoox..x
....xyyyooox....
.....xoooqx.....
...x..xxxx..x...
..xyx......xyx..
...x...xx...x...
.......xx.......`,
    sunset: `
.......xx.......
..xx...xx...xx..
...xx......xx...
......xxxx......
....xxoyyoxx....
...xoyuuyyyox...
...xoyyyyyyox...
..xqoyyyyyyoqx..
xxxxxxxxxxxxxxxx
.ccccccyyicccci.
...xxxxxxxxxx...
..iccccycccii...
.xxxx.xx.xxxxxx.
......icci......
....xxxxxxx.....`,
    moon: `
......xxxxx.....
....xxhyux...y..
...xwyyox...yuy.
..xwyyox.....y..
.xwyyyqx........
.xyuyoqx..y.....
xwuyyoqx........
xwuyyoqox......x
xuyyyoqoox....xx
xuyyyyooooxxxxux
.xyyyyyyoooooyx.
.xoyyyyyyyyyyox.
..xooyyyyyyoox..
...xoooooooqx...
....xxqqqqxx....
......xxxx......`,
    house: `
.......xx.......
......xrrx..xxx.
.....xrpprx.xox.
....xrprrrrxOOx.
...xrprrrrrrxmx.
..xrprrrRrrrrxx.
.xrprrrRxRrrrrx.
xrrrrrRxhxRrrrRx
xxxxxRxhwhxRxxxx
..xhhhhhwhhhhx..
..xwhhhhwhhwhx..
..xwhhxxxxhwhx..
..xwhhxmoxhwhx..
..xwhhxmoxhwhx..
..xdddxmmxdddx..
..xxxxxxxxxxxx..`,
    book: `
...xxxxxxxxxxxx.
..xoooyyyyyyyymx
.xmxmmmmmmmmmmmx
xwxqoooooooooqqx
xhxqoxxxxxxxxoqx
xwxqmxhwwwwhxoqx
xhxqmxxxxxxxxoqx
xwxqmoooooooqqqx
xhxqmoooooooqqqx
xwxqmoooooooqqqx
xhxqmoooooooqqqx
xwxqoooooooqqqmx
xhhxxxxxxxxxxxx.
.xhwhhhhxrrxhmx.
..xxxxxxxrrxxxx.
........x..x....`,
    chest: `
..xxxxxxxxxxxx..
.xuyoqqqqqqoyux.
xywymqqqqqqmywyx
xyoymOqqqqOmyoyx
xyoymOOOOOOmyoyx
xyoymOOOOOOmyoyx
xxxxxxxyyxxxxxxx
xyyyyxyuuyxyyyyx
xOqqqxyxxyxqqqOx
xyoymxyxxyxmyoyx
xyoymOxxxxOmyoyx
xyoymOOOOOOmyoyx
xyoymmmmmmmmyoyx
xxxxxxxxxxxxxxxx`,
    branch: `
..xxx...........
.xAAAx..........
xAVVVVx....xxx..
xAVxfVx...xAAAx.
xfVVVfx..xAVVVVx
.xfffx...xAVxfVx
..xVx....xfVVVfx
..xVx.....xfffx.
..xVx...xxxxfx..
..xVxxxxVVVfx...
..xVVVVfxxxx....
.xAAAx..........
xAVVVVx.........
xAVxfVx.........
xfVVVfx.........
.xfffx..........
..xxx...........`,
    music: `
.......NNNNN..
...NNNNNNNNN..
..NNNNNNNNNN..
..NNNN....NN..
..NN......NN..
..NN......NN..
..NN......NN..
..NN....NNNN..
..NN...NNNNN..
.NNN...NNNN...
NNNN..........
NNN...........`,
    play: `
NN........
NNNN......
NNNNNN....
NNNNNNNN..
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNN..
NNNNNN....
NNNN......
NN........`,
    stop: `
NNNNNNNN
NNNNNNNN
NNNNNNNN
NNNNNNNN
NNNNNNNN
NNNNNNNN
NNNNNNNN
NNNNNNNN`,
    pause: `
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN
NNN..NNN`,
    next: `
N........NN
NNN......NN
NNNNN....NN
NNNNNNN..NN
NNNNNNNNNNN
NNNNNNNNNNN
NNNNNNN..NN
NNNNN....NN
NNN......NN
N........NN`,
    expand: `
NNNNN....NNNNN
NNNNN....NNNNN
NN..........NN
NN..........NN
NN..........NN
..............
..............
..............
..............
NN..........NN
NN..........NN
NN..........NN
NNNNN....NNNNN
NNNNN....NNNNN`,
    close: `
NN.......NN
NNN.....NNN
.NNN...NNN.
..NNN.NNN..
...NNNNN...
....NNN....
...NNNNN...
..NNN.NNN..
.NNN...NNN.
NNN.....NNN
NN.......NN`,
    arrow: `
...NNNNNNN
...NNNNNNN
.......NNN
......NNNN
.....NN.NN
....NN..NN
...NN...NN
..NN....NN
.NN.......
NN........`,
  };
  function sprite(name, rows) {
    const grid = rows.trim().split('\n'),
      w = Math.max(...grid.map((l) => l.length)),
      parts = {};
    grid.forEach((row, y) => {
      for (const part of row.matchAll(/([^.])\1*/g)) {
        const col = palette[part[1]];
        if (!col) throw Error(part);
        parts[col] =
          (parts[col] || '') + 'M' + part.index + ' ' + y + 'h' + part[0].length + 'v1h-' + part[0].length + 'z';
      }
    });
    return (
      '<svg viewBox="0 0 ' +
      w +
      ' ' +
      grid.length +
      '" class="ico ' +
      name +
      '" aria-hidden="true" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      Object.entries(parts)
        .map(([c, d]) => '<path fill="' + c + '" d="' + d + '"/>')
        .join('') +
      '</svg>'
    );
  }
  icons.map = `
..xxx....xxx....
.xhuuxxxxyhxxx..
xyhwhoooywuuhhxx
xwhwhoyoyuuuuhhx
xwhhhyyoyurruhhx
xuhhhyooyurRuhhx
xuujjyooyyuuyhhx
xwuggyyoyCyyuhhx
xwhhhyoyccyyuhhx
xwhhhoyccyuuhhhx
xuhhhycyyyuuhhwx
xhhwhyyoyhhuuhwx
xxhhhyoyyhhyhhxx
..xxxxyyhhxxxx..
......xxxx......`.replace('C', 'c');
  icons.gear = `
.....NNNN.....
.....NNNN.....
.NNNNNNNNNNNN.
.NNNNNNNNNNNN.
..NNN....NNN..
NNNN..NN..NNNN
NNNN.NNNN.NNNN
NNNN.NNNN.NNNN
NNNN..NN..NNNN
..NNN....NNN..
.NNNNNNNNNNNN.
.NNNNNNNNNNNN.
.....NNNN.....
.....NNNN.....`;
  icons.back = `
....NN......
...NNN......
..NNN.......
.NNN........
NNNNNNNNNNNN
NNNNNNNNNNNN
.NNN........
..NNN.......
...NNN......
....NN......`;
  const github =
    '<svg class="ico github" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .6a11.6 11.6 0 0 0-3.67 22.61c.58.11.8-.25.8-.56l-.02-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.35-1.29-1.71-1.29-1.71-1.05-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.26.45-2.31 1.2-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.8 0c2.21-1.5 3.19-1.19 3.19-1.19.63 1.6.23 2.79.11 3.08.74.81 1.2 1.86 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16l-.01 3.19c0 .31.21.67.81.56A11.6 11.6 0 0 0 12 .6Z"/></svg>';
  const cache = { github };
  window.icon = (name) => (cache[name] ??= sprite(name, icons[name]));
  for (const holder of document.querySelectorAll('[data-icon]'))
    holder.outerHTML = window.icon(holder.dataset.icon);
})();
