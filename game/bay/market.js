// Tide Market · 潮汐集市
(() => {
  'use strict';
  const goods = ['berry', 'flax', 'ore', 'gem'];
  const base = { berry: 2, flax: 2, ore: 3, gem: 6 };
  const stalls = [
    {
      name: ['柚枝', 'Yuzu'],
      job: ['果酱师', 'Jam maker'],
      color: ['#ff8170', '#d74243', '#972e3a'],
      orders: [{ berry: 2 }, { berry: 3 }, { berry: 2, flax: 1 }, { berry: 4 }, { berry: 1 }],
      barter: { berry: 4 },
      lines: [
        ['灶火刚旺。信使，带灯莓来了吗？', 'The fire’s just right. Any lampberries today, Quetzal?'],
        [
          '一把灯莓，半勺海盐。嘘，这是祖母的秘方。',
          'Berries, a pinch of sea salt… Shh, that’s Gran’s recipe.',
        ],
        [
          '潮生把空罐当浮标，鱼儿都循着甜味来了。',
          'Cove uses my jars as floats. The fish follow the sweet smell.',
        ],
        ['尝尝这一勺。像不像傍晚那朵红云？', 'Taste this. Doesn’t it remind you of a sunset cloud?'],
        [
          '听见我尾巴上的铃声了吗？阿梨该贴饼了，我得快些把酱送去。',
          'Hear my tail bell? Pear’s baking cakes. I’d better take her this jam.',
        ],
        [
          '下次熬果酱，我教你辨火候。看泡泡就知道啦！',
          'Next time, I’ll teach you to read the bubbles in the jam.',
        ],
      ],
      thanks: [
        ['多谢！锅里正缺这一味。', 'Just what my jam needed. Thank you!'],
        [
          '给你留了月晶。带四颗灯莓就能来换。',
          'I saved a moonstone for you. Bring four berries to swap.',
        ],
        ['我把最甜的一罐写上了你的名字。', 'Your name’s on the sweetest jar.'],
        ['如今隔着半条街，我就能听出你的脚步。', 'I know your footsteps from halfway down the street.'],
        ['信使，灶边那把小椅子，往后就归你啦。', 'The little chair by my stove is yours now, Quetzal.'],
      ],
    },
    {
      name: ['潮生', 'Cove'],
      job: ['织帆匠', 'Sailmaker'],
      color: ['#5adec2', '#119a91', '#146077'],
      orders: [{ flax: 2 }, { flax: 3 }, { flax: 1, ore: 1 }, { flax: 4 }, { flax: 1 }],
      barter: { flax: 4 },
      lines: [
        [
          '听，海风在试新帆。再添几绺海麻就好。',
          'Hear the wind testing my sail? Just a little more flax.',
        ],
        [
          '一根线容易断，捻成绳就能系住一艘船。',
          'One thread snaps. Twist a few together and you can moor a boat.',
        ],
        [
          '我织的头一张帆小得很，只够给螃蟹遮阳。',
          'My first sail was barely big enough to shade a crab.',
        ],
        [
          '冬夜风大，望舒举着灯，陪我补了整夜的帆。',
          'On storm night Luna held my lamp till dawn as I mended sails.',
        ],
        [
          '哪天随我出海吧。咱俩就朝着第一颗星航行。',
          'Sail with me sometime. We’ll follow the first star.',
        ],
      ],
      thanks: [
        ['正巧！这就能把帆角补齐。', 'Perfect! Now I can mend the clew.'],
        [
          '给你个老友价，四束海麻换一枚月晶。',
          'A friend’s trade. Four bundles of flax for a moonstone.',
        ],
        ['帆上这道绿纹，是照着你的尾羽织的。', 'That green stripe is the color of your tail feathers.'],
        [
          '等风起了，来码头看看咱们的手艺。',
          'Come to the pier when the wind picks up. See our work fly!',
        ],
        ['下次扬帆，船头最好的位置留给你。', 'The best seat on the bow is yours, my friend.'],
      ],
    },
    {
      name: ['望舒', 'Luna'],
      job: ['琢石师', 'Gem cutter'],
      color: ['#c296ff', '#8657bd', '#573c85'],
      orders: [{ ore: 2 }, { gem: 1 }, { ore: 3 }, { ore: 1, gem: 1 }, { ore: 1 }],
      barter: { ore: 3 },
      lines: [
        [
          '矿石里藏着星光。听听，哪一块在轻轻响？',
          'Starlight sleeps in stone. Listen. Which one is humming?',
        ],
        [
          '月晶朝着光转半圈，里面会浮出一片小小的海。',
          'Turn a moonstone to the light. There’s a tiny sea inside.',
        ],
        ['我用碎铜做铃，挂在归航的船头。', 'I turn copper scraps into bells for homebound boats.'],
        [
          '从前我怕黑。后来才知道，夜里最好认星星。',
          'I feared the dark until I learned how to find the stars.',
        ],
        [
          '信使，你那条红围巾，比码头的灯还好认。',
          'Quetzal, I can spot your red scarf before I see the harbor lights.',
        ],
      ],
      thanks: [
        ['这成色，敲出来的铃声准是清亮的。', 'This will give my next bell a lovely clear note.'],
        [
          '往后带三块铜矿来，就能换走一枚月晶。',
          'Bring me three copper pieces and I’ll trade you a moonstone.',
        ],
        ['瞧，铜片上已经映得出你的笑脸了。', 'Look! I can see your smile in the polished copper.'],
        ['这一串小铃，就挂在你常走的檐下。', 'I’ll hang these bells by the path you take home.'],
        [
          '若在海上听见铃响，就知道老友在等你。',
          'When the bells ring at sea, a friend is waiting for you.',
        ],
      ],
    },
  ];

  // Original stallkeepers. Their faces, tools, ears and aprons use a one-pixel grid.
  const ink = '#14243e';
  const paints = {
    x: ink,
    w: '#fffee9',
    a: '#ffdfaa',
    p: '#fa9789',
    s: '#a65236',
    o: '#ef873e',
    y: '#ffd252',
    r: '#dc4142',
    k: '#992e41',
    t: '#16a998',
    i: '#75e6cc',
    j: '#356488',
    n: '#384975',
    b: '#935336',
    d: '#603237',
    l: '#c99462',
    f: '#f0bb7d',
    v: '#845bad',
    u: '#d7b6fe',
    h: '#b5e1ed',
    q: '#644b88',
    E: ink,
  };
  const faces = [
    `
.........xxxxxx........
.......xxwwwwwwx.......
......xwwwwwwwwwxx.....
..xx..xwwwwwwwwwwx..xx.
..xox..xhhhhhwwhx..xox.
..xoox.xwwwwwwwwx.xoox.
..xopooxxxxxxxxxxoopox.
..xopoooyysooosyyooopx.
..xoooyyyosooosoyyyoox.
.xooyyyyyyyyyyyyyyyoox.
.xsoooooowwwwooooooosx.
.xoowwEowwwwwwoEwwooox.
.xsowwEowwwwwwoEwwoosx.
.xooppwwwddddwwwppooox.
..xoowwwwwddwwwwwooox..
...xxwwwwxwwxwwwwwxx...
.....xxwwwwwwwwwxx.....
....xroxxxxxxxxxorrx...
...xrrwwwrrkrrwwwrrrx..
..xoorxwwykrywwxrooox..
..xwooxwwwwwwwwxooowx..
..xwwwxwwwaawwwxwwwwx..
...xxxxxxxxxxxxxxxxx...
`,
    `
......xxxxxxxxxx.......
.....xyyyyyyyyyyx......
....xyaaaaayyyoyyx.....
....xyyyyyyyyyyyyx.....
...xrrrrrrrrrrrrrrx....
.xxyyyyyyyyyyyyyyyyxx..
xoooooooooooooooooooox.
.xxxxxxxxxxxxxxxxxxxx..
.xdbbbbbbffffbbbbbbdx..
.xbblfffffffffffflbbx..
.xblffwEffffffEwfflbx..
.xblffwEffxxxxEwfflbx..
.xbppfwwwwxxxxwwwwfppx.
.xblfwwwwwwxxwwwwwwlbx.
..xdfwwwwwxwwxwwwwfdx..
...xdffwwwwwwwwfffdx...
....xxxxxxxxxxxxxxx....
...xittiitiwwitttiix...
..xtttxhhtiiihhxttttx..
..xbttxwwhhhwwwxttbbx..
..xfbbxhhwwwhhhxbbffx..
..xfffxwwhhhwwwxffffx..
...xxxxxxxxxxxxxxxxx...
`,
    `
...xx.............xx...
...xux...xxxxx...xux...
..xvuuxxxvvvvvxxxuuvx..
..xvuuuvvuuuuuvvuuuvx..
..xquuvuuuuuuuuuvuuqx..
..xvvuxxxxxvxxxxxuvvx..
.xvuxwwwwwxxxwwwwwxuvx.
.xvxwwwyyyyxyyyywwwxvx.
.xqxwwyEEyyxyyEEywwxqx.
.xvxwwyEEyyxyyEEywwxvx.
.xquxwwwwwxyxwwwwwxuqx.
.xvupxxxxxyoyxxxxxpuvx.
..xuvwwwwwyoywwwwwvux..
..xqvwuwwwwowwwwuwvqx..
...xqvwwuwwwwwuwwvqx...
....xxwwwwwwwwwwwxx....
...xuvxxwwwwwwwxxvux...
..xquvuvxxyyyxxvuvuqx..
..xuvvvxwxtitxwxvvvux..
..xvuvvxwwxtxwwxvvuvx..
..xqvvuxwwwwwwwxuvvqx..
...xuuuxwuwuwuwxuuux...
....xxxxxxxxxxxxxxx....
`,
  ].map((source) => source.trim().split('\n'));

  const themes = {
    day: [
      '#409de8',
      '#78caff',
      '#bff0ff',
      '#fff7cf',
      '#89d6d6',
      '#589cb4',
      '#167fc1',
      '#21bad4',
      '#b9fffa',
    ],
    sunset: [
      '#705cbb',
      '#ee939b',
      '#ffc382',
      '#ffedb1',
      '#d99aca',
      '#945c9d',
      '#685ba9',
      '#ca77a1',
      '#ffe1a3',
    ],
    night: [
      '#142251',
      '#274677',
      '#496bb7',
      '#fff3bb',
      '#45549a',
      '#293e74',
      '#193866',
      '#295c93',
      '#79d8ef',
    ],
  };
  const wave = Math.sin;
  function scene(canvas, phase, selected, sky, happy, layers) {
    let g = canvas.getContext('2d');
    const W = canvas.width,
      H = canvas.height;
    const [blue, mid, low, light, far, near, water, foam, shine] = themes[sky] || themes.day;
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    function oval(x, y, rx, ry, c) {
      for (let d = -ry; d <= ry; d++) {
        const r = Math.round(Math.sqrt(1 - (d * d) / (ry + 0.35) ** 2) * rx);
        rect(x - r, y + d, r * 2 + 1, 1, c);
      }
    }
    function line(x, y, ax, ay, c) {
      const n = Math.max(1, Math.abs(ax - x), Math.abs(ay - y));
      for (let i = 0; i <= n; i++) rect(x + ((ax - x) * i) / n, y + ((ay - y) * i) / n, 1, 1, c);
    }
    function spark(x, y, c) {
      rect(x - 2, y, 5, 1, c);
      rect(x, y - 2, 1, 5, c);
      rect(x, y, 1, 1, '#fff');
    }

    // Keep static pixels on transparent layers. Only the birds, sea and expressions need to move.
    function layer(key, draw, width = W, height = H) {
      if (!layers[key]) {
        const bitmap = document.createElement('canvas');
        bitmap.width = width;
        bitmap.height = height;
        const output = g;
        g = bitmap.getContext('2d');
        draw();
        g = output;
        layers[key] = bitmap;
      }
      return layers[key];
    }
    const seaside = sky === 'night';
    g.drawImage(
      layer('sky', () => {
        rect(0, 0, W, H, blue);
        for (let y = 0; y < 48; y++) {
          const weight = y / 47;
          const rgb = weight < 0.5 ? [blue, mid, weight * 2] : [mid, low, weight * 2 - 1];
          const mix = [1, 3, 5].map((i) =>
            Math.round(
              (1 - rgb[2]) * parseInt(rgb[0].slice(i, i + 2), 16) +
                rgb[2] * parseInt(rgb[1].slice(i, i + 2), 16),
            ),
          );
          rect(0, y, W, 1, 'rgb(' + mix.join(',') + ')');
        }
        const sunX = Math.round(W * 0.67);
        oval(sunX, 14, 10, 10, light);
        if (seaside) oval(sunX - 4, 11, 8, 8, blue);
      }),
      0,
      0,
    );
    const cloud = seaside
      ? null
      : layer(
          'cloud',
          () => {
            const x = 11,
              y = 13;
            for (let j = 0; j < 4; j++) {
              const r = [4, 8, 6, 3][j];
              oval(x + 7 * j, y - r / 2, r + 2, r, light);
              oval(x + 7 * j + 2, y + 2, r + 3, 3, low);
            }
            rect(x - 9, y + 2, 44, 1, light);
          },
          48,
          20,
        );
    for (let i = 0; i < 7; i++) {
      const x = ((i * 71 + phase * 0.8) % (W + 80)) - 40,
        y = 8 + ((i * 13) % 23);
      if (seaside) {
        spark(x, y, shine);
        continue;
      }
      g.drawImage(cloud, Math.round(x) - 11, y - 13);
    }
    for (let i = 0; i < 5; i++) {
      const x = ((42 + i * 93 + phase * 4) % (W + 16)) - 8,
        y = 9 + ((7 * i) % 12);
      const flap = Math.round(wave(phase * 3 + i) * 1.4) - 1;
      for (const dir of [-1, 1]) {
        line(x, y, x + dir * 2, y - 2 + flap, ink);
        line(x + dir * 2, y - 2 + flap, x + dir * 4, y - 1 + flap, ink);
      }
    }
    g.drawImage(
      layer('harbor', () => {
        for (let i = 0; i < W; i++) {
          const y = Math.round(35 + wave(i / 19) * 6 + wave(i / 11) * 3 + wave(i / 4));
          rect(i, y, 1, 51 - y, far);
          const b = Math.round(43 + wave(i / 17) * 4 + wave(i / 6) * 1.5);
          rect(i, b, 1, 52 - b, near);
        }
        for (let i = 0; i < W / 16; i++) {
          const x = i * 16 + (i % 5),
            y = 41 + ((i * 13) % 5);
          rect(x, y, 10, 9, light);
          rect(x + 7, y, 4, 9, '#c09583');
          rect(x + 2, y + 2, 2, 3, seaside ? '#ffb534' : '#357097');
          for (let k = 0; k < 4; k++)
            rect(x + 2 - k, y - 3 + k, 7 + 2 * k, 1, i % 3 ? '#d65a49' : '#6b74a7');
        }
        rect(0, 50, W, 45, water);
        rect(0, 50, W, 2, shine);
      }),
      0,
      0,
    );
    for (let i = 0; i < W; i++) {
      const y = 53 + ((i * 7) % 33),
        x = (i * 97 + Math.round(2 * wave(phase + i))) % W;
      rect(x, y, 2 + (i % 8), 1, i % 7 ? foam : shine);
    }
    for (const x of [Math.round(W / 3), Math.round((W * 2) / 3)]) {
      const y = 62 + Math.round(wave(phase * 2 + x));
      rect(x, y - 16, 1, 16, ink);
      for (let j = 0; j < 12; j++) rect(x + 1, y - 14 + j, 1 + Math.floor(j * 0.6), 1, '#fff8df');
      rect(x + 1, y - 16, 5, 2, '#d6434d');
      rect(x - 8, y, 17, 2, ink);
      rect(x - 6, y + 2, 13, 1, '#934536');
    }
    const tw = Math.round(W / 3);
    g.drawImage(
      layer('shops', () => {
        rect(0, 82, W, H - 82, '#562e34');
        for (let j = 0; j < 4; j++) {
          rect(0, 83 + j * 6, W, 5, j % 2 ? '#b66842' : '#c88250');
          rect(0, 83 + j * 6, W, 1, '#eaab66');
          for (let i = 0; i < W / 22; i++) {
            rect(i * 24 + 5 * j, 83 + j * 6, 1, 5, '#804334');
            rect(i * 23 + 2 * j + 3, 85 + j * 6, 7, 1, '#aa5e3d');
          }
        }
        const radius = Math.floor(tw * 0.417);
        function lantern(x, y) {
          rect(x - 1, y - 2, 3, 14, ink);
          rect(x - 3, y, 7, 9, ink);
          rect(x - 4, y + 2, 9, 5, ink);
          rect(x - 2, y + 1, 5, 7, '#ed4f3e');
          rect(x - 3, y + 2, 7, 5, '#ff9639');
          rect(x - 1, y + 2, 3, 5, '#fff486');
          if (seaside) {
            g.globalAlpha = 0.13;
            oval(x, y + 4, 8, 8, '#ffd166');
            g.globalAlpha = 1;
          }
        }
        for (let idx = 0; idx < 3; idx++) {
          const cx = Math.round(tw * (idx + 0.5)),
            vendor = stalls[idx],
            [top, center, bottom] = vendor.color;
          const left = cx - radius,
            right = cx + radius;
          for (let j = -radius; j <= radius; j++) {
            const y = 15 - Math.round(5 * (j / radius) ** 2);
            rect(cx + j, y, 1, 1, ink);
            if (Math.abs(j) % 13 === 0) {
              for (let d = 0; d < 5; d++) {
                const length = 5 - 2 * Math.floor(d / 2);
                rect(
                  cx + j - Math.floor(length / 2),
                  y + d + 1,
                  length,
                  1,
                  Math.abs(j) % 2 ? '#ffdf53' : center,
                );
              }
            }
          }
          for (let d = 0; d < 10; d++) rect(left - d, 10 + Math.round(4 * wave(d / 8)), 1, 1, ink);
          for (let d = 0; d < 10; d++) rect(right + d, 10 + Math.round(4 * wave(d / 8)), 1, 1, ink);
          rect(left + 3, 43, radius * 2 - 6, 41, bottom);
          rect(left + 6, 48, radius * 2 - 12, 32, '#402c46');
          rect(left + 6, 66, radius * 2 - 12, 2, '#8f483b');
          // A little stock hangs from the crossbeam above each vendor’s counter.
          for (const side of [-1, 1]) {
            for (let j = 0; j < (radius > 42 ? 3 : 1); j++) {
              const px = cx + side * (17 + 6 * j),
                py = 56 + (j % 2) * 3;
              rect(px, 46, 1, py - 46, '#be9259');
              if (idx === 0) {
                rect(px - 2, py - 2, 5, 2, '#8dd258');
                oval(px, py + 2, 2, 3, '#d1424a');
                rect(px - 1, py + 1, 1, 2, '#ffa588');
              } else if (idx === 1) {
                oval(px, py, 2, 5, '#eabb73');
                oval(px, py, 1, 3, '#624137');
              } else {
                oval(px, py, 2, 3, j % 2 ? '#b391fc' : '#62d9d7');
                rect(px - 1, py - 1, 1, 2, '#fff9d3');
              }
            }
          }
          for (let j = 0; j < 2; j++) {
            const x = j ? right - 7 : left + 2;
            rect(x, 36, 6, 57, ink);
            rect(x + 1, 36, 4, 56, '#8a4633');
            rect(x + 1, 36, 2, 56, '#e59d53');
            rect(x - 1, 59, 8, 2, '#f0c779');
            rect(x - 1, 62, 8, 1, '#c9954c');
            lantern(x + (j ? -5 : 10), 50);
          }
          for (let y = 0; y < 14; y++) {
            const r = radius - 8 + Math.floor(y * 0.78);
            rect(cx - r - 1, 29 + y, r * 2 + 3, 1, ink);
            for (let x = -r; x <= r; x++) {
              const panel = Math.floor(((x + r) * 9) / (2 * r + 1));
              rect(
                cx + x,
                29 + y,
                1,
                1,
                panel % 2 ? (y > 10 ? '#f5c68b' : '#fff2c6') : y < 4 ? top : center,
              );
            }
          }
          rect(left + 8, 27, radius * 2 - 15, 2, ink);
          const stripe = (radius * 2 + 5) / 9;
          for (let i = 0; i < 9; i++) {
            const x = Math.round(left - 2 + stripe * i),
              w = Math.round(left - 2 + stripe * (i + 1)) - x;
            rect(x, 43, w, 3, ink);
            rect(x + 1, 46, w - 2, 1, ink);
            rect(x + 2, 47, w - 4, 1, ink);
            rect(x + 1, 43, w - 2, 2, i % 2 ? '#e5b478' : bottom);
            rect(x + 2, 45, w - 4, 1, i % 2 ? '#e5b478' : bottom);
          }
          rect(left + 1, 76, 2 * radius - 1, 22, ink);
          rect(left + 3, 77, 2 * radius - 5, 18, '#84402c');
          for (let x = left + 4; x < right - 6; x += 6) {
            rect(x, 79, 5, 15, '#b3653e');
            rect(x, 79, 2, 15, '#df8b48');
            rect(x + 1, 84, 1, 1, ink);
          }
          rect(left - 1, 75, radius * 2 + 3, 6, ink);
          rect(left, 76, radius * 2 + 1, 3, '#f5bd70');
          rect(left, 79, radius * 2 + 1, 1, '#ad5e42');
          rect(cx - 12, 80, 25, 16, ink);
          rect(cx - 11, 80, 23, 13, center);
          rect(cx - 10, 80, 21, 12, top);
          rect(cx - 1, 82, 3, 8, '#fff7a7');
          rect(cx - 4, 85, 9, 2, '#fff7a7');
          rect(cx - 2, 84, 5, 4, '#fff7a7');
          for (const sign of [-1, 1]) {
            const x = cx + sign * Math.floor(radius * 0.59);
            rect(x - 7, 70, 15, 6, ink);
            rect(x - 6, 71, 13, 4, '#cc7b3c');
            rect(x - 6, 71, 13, 1, '#ffd279');
            for (let j = 0; j < 3; j++) {
              const ax = x - 5 + j * 5,
                ay = 69 - (j % 2) * 3;
              if (idx === 0) {
                oval(ax, ay, 2, 2, '#e74a49');
                rect(ax - 1, ay - 1, 1, 1, '#fff');
                rect(ax, ay - 3, 2, 1, '#7cc342');
              } else if (idx === 1) {
                rect(ax - 2, ay - 4, 4, 7, j % 2 ? '#e1cca0' : '#99f1da');
                rect(ax - 2, ay - 1, 4, 2, '#be6439');
              } else {
                const c = j === 1 ? '#9e66e0' : '#56dbef';
                oval(ax, ay, 2, 2, c);
                rect(ax, ay - 4, 1, 4, c);
                rect(ax - 1, ay - 1, 1, 2, '#fff');
              }
            }
          }
        }
      }),
      0,
      0,
    );
    for (let idx = 0; idx < stalls.length; idx++) {
      const cx = Math.round(tw * (idx + 0.5));
      const blink = phase > 0 && (phase + idx * 1.5) % 4 < 0.18;
      const sprite = layer(
        'face-' + idx + '-' + blink,
        () => {
          faces[idx].forEach((row, y) => {
            for (let x = 0; x < row.length; x++) {
              const pixel = row[x];
              if (pixel === '.') continue;

              const color =
                pixel === 'E' && blink && y % 2 ? [paints.w, paints.f, paints.y][idx] : paints[pixel];
              rect(x, y, 1, 1, color);
            }
          });
        },
        25,
        23,
      );
      const bounce =
        Math.round(wave(phase * 2.4 + idx * 1.7) * 0.7) - (idx === selected && happy ? 2 : 0);

      const height = Math.min(23, 23 - bounce);
      // Clip at the counter edge when a vendor bobs down.
      g.drawImage(sprite, 0, 0, 25, height, cx - 11, 52 + bounce, 25, height);
      if (idx === selected) {
        const y = 18 + Math.round(wave(phase * 4) * 1.3);
        for (let k = 0; k < 7; k++) {
          const r = 6 - k;
          rect(cx - r, y + k, 2 * r + 1, 1, ink);
          if (k > 0 && k < 5) rect(cx - r + 1, y + k, 2 * r - 1, 1, '#ffdf3c');
        }
        spark(cx - 13, y + 3, '#fff2b6');
        spark(cx + 13, y + 3, '#fff2b6');
      }
    }
  }
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  function button(kind, key, label, cls = '') {
    const b = el('button', 'tm-button ' + cls, label);
    b.type = 'button';
    b.dataset[kind] = String(key);
    b.dataset.tmFocus = kind + '-' + key;
    b.dataset.cursor = kind === 'stall' || key === 'talk' ? 'talk' : 'hand';
    return b;
  }
  function count(value) {
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }
  function hearts(value) {
    const canvas = document.createElement('canvas');
    canvas.width = 54;
    canvas.height = 9;
    const g = canvas.getContext('2d');
    for (let i = 0; i < 5; i++) {
      const c = [
        ink,
        ...(value > i ? ['#fb5154', '#af2341', '#ffdbad'] : ['#ece2c8', '#cebf9a', '#fffef0']),
      ];
      [
        '.00..00..',
        '03100110.',
        '03111110.',
        '01111120.',
        '.011120..',
        '..0120...',
        '...00....',
      ].forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] === '.') continue;
          g.fillStyle = c[+row[x]];
          g.fillRect(x + i * 11, y + 1, 1, 1);
        }
      });
    }
    canvas.className = 'tm-hearts';
    return canvas;
  }
  window.BayMarket = class BayMarket {
    constructor(container, ctx) {
      this.ctx = ctx;
      this.t = (zh, en) => ctx.t(zh, en);
      const state = (this.state = ctx.state.market);
      state.selected = count(state.selected) % 3;
      for (const key of ['delivered', 'orders', 'talks'])
        state[key] = stalls.map((_, i) => count(state[key]?.[i]));
      state.sold = count(state.sold);
      state.swaps = count(state.swaps);
      // Only rotate an existing request on arrival if the player can fill a better one.
      stalls.forEach((stall, i) => {
        state.orders[i] %= stall.orders.length;
        if (!this.can(stall.orders[state.orders[i]])) {
          const ready = stall.orders.findIndex((cost) => this.can(cost));
          if (ready >= 0) state.orders[i] = ready;
        }
      });
      ctx.save();
      this.root = el('div', 'tm-market');
      this.canvas = el('canvas', 'tm-scene');
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.height = 100;
      this.shops = el('div', 'tm-shops');
      this.shops.setAttribute('role', 'group');
      this.shops.setAttribute('aria-label', this.t('选择摊主', 'Choose a stall'));
      this.panel = el('div', 'tm-panels');
      this.root.append(el('div', 'tm-view', this.canvas, this.shops), this.panel);
      container.append(this.root);
      this.controller = new AbortController();
      const { signal } = this.controller;
      this.root.addEventListener(
        'click',
        (e) => {
          const b = e.target.closest('button');
          if (b && !b.disabled && ctx.active()) this.act(b.dataset);
        },
        { signal },
      );
      // Do not let a held key redeem another offer after the first one changes the board.
      this.root.addEventListener(
        'keydown',
        (e) => {
          if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
        },
        { signal },
      );
      this.shops.addEventListener(
        'keydown',
        (e) => {
          if (!ctx.active() || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
          e.preventDefault();
          const i = (+e.target.dataset.stall + (e.key === 'ArrowLeft' ? 2 : 1)) % 3;
          this.act({ stall: String(i) });
          this.shops.children[i].focus({ preventScroll: true });
        },
        { signal },
      );
      this.resize = new ResizeObserver(([entry]) => {
        this.width = entry.contentRect.width < 470 ? 270 : 390;
        if (ctx.active() && this.width !== this.canvas.width) this.draw();
      });
      this.resize.observe(this.root);
      this.width = this.root.clientWidth < 470 ? 270 : 390;
      this.say();
      this.paint();
      const sync = () => {
        if (signal.aborted || !this.inView || !ctx.active() || !ctx.motion()) {
          clearInterval(this.loop);
          this.loop = null;
          return;
        }
        if (this.loop == null)
          this.loop = setInterval(() => {
            if (ctx.active() && ctx.motion()) this.draw();
            else sync();
          }, 125);
      };
      this.visibility = new IntersectionObserver(([entry]) => {
        this.inView = entry.isIntersecting && entry.intersectionRatio > 0;
        sync();
      });
      this.visibility.observe(this.canvas);
      // Closing an overlay may remove it before its toggle event reaches the document.
      this.dialogs = new MutationObserver(sync);
      this.dialogs.observe(document.body, { childList: true });
      document.addEventListener('visibilitychange', sync, { signal });
      document.addEventListener('toggle', sync, { signal, capture: true });
      document.addEventListener('focusin', sync, { signal });
      matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', sync, { signal });
    }
    destroy() {
      clearInterval(this.loop);
      this.resize.disconnect();
      this.visibility.disconnect();
      this.dialogs.disconnect();
      this.controller.abort();
      this.root.remove();
    }
    draw() {
      const sky = this.ctx.sky();
      if (this.canvas.width !== this.width || sky !== this.sky || !this.layers) {
        this.canvas.width = this.width;
        this.sky = sky;
        this.layers = {};
      }
      const now = performance.now();
      scene(
        this.canvas,
        this.ctx.motion() ? now / 1000 : 0,
        this.state.selected,
        sky,
        this.ctx.motion() && now < this.happyUntil,
        this.layers,
      );
    }
    can(cost) {
      return Object.entries(cost).every(([key, n]) => this.ctx.state.stock[key] >= n);
    }
    price(key) {
      return base[key] + (this.ctx.state.built.arch ? 1 : 0);
    }
    offer(i) {
      const vendor = stalls[i];
      const cost = vendor.orders[this.state.orders[i]];
      const value = Object.entries(cost).reduce((total, [key, n]) => total + this.price(key) * n, 0);
      // One heart per delivery. The premium rises from 50% to 100%.
      const bonus = Math.min(5, this.state.delivered[i]);
      return { cost, gain: { coin: Math.round((value * (15 + bonus)) / 10) } };
    }
    rotate(i, adaptive) {
      const { orders } = stalls[i];
      const start = this.state.orders[i];
      let next = (start + 1) % orders.length;
      if (adaptive) {
        for (let j = 1; j <= orders.length; j++) {
          const option = (start + j) % orders.length;
          if (this.can(orders[option])) {
            next = option;
            break;
          }
        }
      }
      this.state.orders[i] = next;
    }
    say() {
      const i = this.state.selected;
      this.line = this.t(...stalls[i].lines[this.state.talks[i] % stalls[i].lines.length]);
    }
    act(command) {
      const { ctx, state, t } = this;
      const i = state.selected,
        stall = stalls[i];
      const pending = this.pending;
      this.pending = null;
      let focus,
        changed = false,
        sound = 'tap';
      if (command.go) {
        ctx.go(command.go);
        return;
      }
      if (command.stall !== undefined) {
        state.selected = Number(command.stall);
        this.barter = false;
        this.say();
        changed = state.selected !== i;
      } else if (command.market === 'talk') {
        state.talks[i]++;
        this.say();
        changed = true;
      } else if (command.market === 'next') {
        this.rotate(i, false);
        this.say();
        changed = true;
      } else if (command.market === 'barter') {
        if (state.delivered[i] < 2) {
          this.line = t(
            '再交 ' + (2 - state.delivered[i]) + ' 单，我就能替你留一枚月晶。',
            'Deliver ' + (2 - state.delivered[i]) + ' more to unlock moonstone trades.',
          );
        } else {
          this.barter = !this.barter;
          if (this.barter) this.line = t(...stall.thanks[1]);
          else this.say();
        }
      } else if (command.market === 'deliver') {
        const { cost, gain } = this.barter ? { cost: stall.barter, gain: { gem: 1 } } : this.offer(i);
        if (ctx.trade(cost, gain)) {
          if (this.barter) {
            state.swaps++;
            this.line = t('收好这枚月晶，愿它照亮你的归途。', 'May this moonstone light your way home.');
          } else {
            state.delivered[i]++;
            this.line = t(
              ...stall.thanks[
                state.delivered[i] <= 5 ? state.delivered[i] - 1 : 2 + (state.delivered[i] % 3)
              ],
            );
            this.rotate(i, true);
          }
          const key = this.barter ? 'gem' : 'coin';
          ctx.toast(ctx.item(key) + ' +' + gain[key]);
          this.happyUntil = performance.now() + 550;
          changed = true;
          sound = 'win';
        } else sound = 'fail';
      } else if (command.all) {
        const n = ctx.state.stock[command.all];
        if (n > 0) {
          this.pending = { key: command.all, n };
          focus = 'cancel-' + command.all;
        }
      } else if (command.cancel) {
        focus = 'all-' + command.cancel;
      } else if (command.sell || command.confirm) {
        const key = command.sell || command.confirm;
        const n = command.sell ? 1 : pending?.n;
        const valid = command.sell || (pending?.key === key && n === ctx.state.stock[key]);
        if (valid && n > 0 && ctx.trade({ [key]: n }, { coin: n * this.price(key) })) {
          state.sold += n;
          changed = true;
          ctx.toast(ctx.item(key) + ' −' + n + '  ·  ' + ctx.item('coin') + ' +' + n * this.price(key));
          sound = 'win';
        } else sound = 'fail';
      }
      if (changed) ctx.save();
      ctx.chime(sound);
      this.paint(focus);
    }
    paint(focus) {
      const target = focus || document.activeElement?.dataset.tmFocus;
      const { state, t, ctx } = this;
      stalls.forEach((stall, i) => {
        const name = this.t(...stall.name);
        const selected = i === state.selected;
        const ready = this.can(this.offer(i).cost);
        let tab = this.shops.children[i];
        if (!tab) {
          const badge = el('b', 'tm-ready', '!');
          badge.setAttribute('aria-hidden', 'true');
          tab = button('stall', i, el('span', 'tm-sign', name, badge), 'tm-stall');
          this.shops.append(tab);
        }
        tab.setAttribute('aria-pressed', String(selected));
        tab.setAttribute(
          'aria-label',
          name + ' · ' + t(...stall.job) + (ready ? t('，可以交货', ', ready to deliver') : ''),
        );
        tab.firstChild.lastChild.hidden = !ready;
      });
      const i = state.selected;
      const quantities = goods.map((key) => ctx.state.stock[key]).join(',');
      const orderKey = [i, state.orders[i], state.delivered[i], !!this.barter, quantities].join('/');
      const salesKey = [quantities, this.pending?.key].join('/');
      // Conversation changes shouldn't rebuild the active Chat button or the stock table.
      if (orderKey !== this.orderKey) {
        const order = this.requests();
        if (this.order) this.order.replaceWith(order);
        else this.panel.append(order);
        this.order = order;
        this.orderKey = orderKey;
      } else {
        this.order.querySelector('.tm-quote').textContent = this.line;
      }
      if (salesKey !== this.salesKey) {
        const table = this.sales();
        if (this.table) this.table.replaceWith(table);
        else this.panel.append(table);
        this.table = table;
        this.salesKey = salesKey;
      }
      if (this.lastSelected !== i) {
        this.lastSelected = i;
        this.draw();
      }
      if (target) {
        const updated = Array.from(this.root.querySelectorAll('button:not(:disabled)')).find(
          (b) => b.dataset.tmFocus === target,
        );
        const fallback =
          target.startsWith('sell-') || target.startsWith('confirm-')
            ? this.table.querySelector('[data-sell]:enabled')
            : this.order.querySelector('[data-market="next"]');
        // Never move focus to an offscreen stall when the last item in a row is sold.
        const next = updated || fallback || this.order.querySelector('[data-market="talk"]');
        if (next !== document.activeElement) next.focus({ preventScroll: !!updated });
      }
    }
    requests() {
      const { state, ctx, t } = this;
      const i = state.selected,
        vendor = stalls[i],
        level = Math.min(state.delivered[i], 5);
      const heart = hearts(level);
      heart.setAttribute('role', 'img');
      heart.title = t(
        '交货增进情谊，报酬也会提高。',
        'Each delivery builds friendship and earns better prices.',
      );
      heart.setAttribute('aria-label', t('情谊', 'Friendship') + ' ' + level + '/5');
      const heading = el(
        'div',
        'tm-heading',
        el('h3', '', t(...vendor.job)),
        heart,
        button('market', 'talk', t('聊聊', 'Chat'), 'tm-chat'),
      );
      const quote = el('p', 'tm-quote', this.line);
      quote.setAttribute('role', 'status');
      const { cost, gain } = this.barter ? { cost: vendor.barter, gain: { gem: 1 } } : this.offer(i);
      const rate = el('div', 'tm-rate');
      const entries = Object.entries(cost);
      let missing;
      for (const [key, n] of entries) {
        if (ctx.state.stock[key] < n && !missing) missing = key;
        const token = el('span', 'tm-token', ctx.icon(key, 24), el('b', '', '×' + n));
        token.classList.toggle('tm-short', ctx.state.stock[key] < n);
        token.title = token.ariaLabel = ctx.item(key) + ' ×' + n;
        rate.append(token);
      }
      const reward = this.barter ? 'gem' : 'coin';
      const pay = el('span', 'tm-token tm-pay', ctx.icon(reward, 24), el('b', '', '+' + gain[reward]));
      pay.title = pay.ariaLabel = ctx.item(reward) + ' +' + gain[reward];
      rate.append(el('span', 'tm-arrow', '→'), pay);
      const farm = ['berry', 'flax'].includes(missing);
      const submit = missing
        ? button(
            'go',
            farm ? 'farm' : 'cave',
            farm ? t('去农田', 'To farm') : t('去矿洞', 'To cave'),
            'tm-main',
          )
        : button(
            'market',
            'deliver',
            this.barter ? t('交换', 'Trade') : t('交货', 'Deliver'),
            'tm-main',
          );
      if (missing) submit.dataset.cursor = 'travel';
      const actions = el('div', 'tm-order-actions');
      if (!this.barter) actions.append(button('market', 'next', t('换一单', 'New order')));
      const swap = button(
        'market',
        'barter',
        this.barter ? t('回到委托', 'Orders') : t('换月晶', 'Barter'),
      );
      swap.setAttribute('aria-pressed', String(!!this.barter));
      if (level < 2) swap.classList.add('tm-locked');
      actions.append(swap, submit);
      const guidance = missing
        ? t('还缺', 'Need ') + ctx.item(missing) + ' ×' + (cost[missing] - ctx.state.stock[missing])
        : this.barter
          ? t('以物换物，不收贝币。', 'No shells needed.')
          : t('交货增进情谊，报酬随之提高。', 'Friendship brings better prices.');
      return el('section', 'tm-order', heading, quote, rate, el('p', 'tm-hint', guidance), actions);
    }
    sales() {
      const { ctx, t } = this;
      const title = el(
        'div',
        'tm-heading',
        ctx.icon('basket', 22),
        el('h3', '', t('现货收购', 'Quick sale')),
      );
      title.append(
        el(
          'span',
          'tm-price-note',
          ctx.icon('coin', 18),
          ctx.state.built.arch
            ? t('牌楼加价 +1', 'Arch bonus +1')
            : t('修好牌楼后每件 +1', 'Restore the arch for +1 each'),
        ),
      );
      const panel = el('section', 'tm-sales', title);
      for (const key of goods) {
        const n = ctx.state.stock[key],
          p = this.price(key);
        const left = el('span', 'tm-good', ctx.icon(key, 22), ctx.item(key), el('b', '', '×' + n));
        const row = el('div', 'tm-row', left);
        const sell = (action, label, cls, price) => {
          const b = button(action, key, label, cls);
          if (price !== undefined) b.append(el('b', '', '+' + price));
          b.setAttribute(
            'aria-label',
            label +
              ' · ' +
              ctx.item(key) +
              (price !== undefined ? ' · ' + ctx.item('coin') + ' +' + price : ''),
          );
          b.disabled = !n;
          return b;
        };
        if (this.pending?.key === key) {
          row.classList.add('tm-pending');
          // A second tap on "All" lands on Cancel, not the newly shown confirmation.
          row.append(
            sell('confirm', t('确认', 'Confirm'), 'tm-confirm', n * p),
            sell('cancel', t('取消', 'Cancel')),
          );
        } else {
          row.append(
            sell('sell', t('卖一件', 'Sell 1'), '', p),
            sell('all', t('全卖', 'All'), 'tm-gold', n * p),
          );
        }
        panel.append(row);
      }
      return panel;
    }
  };
})();
