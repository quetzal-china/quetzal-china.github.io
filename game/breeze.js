/* The original 1672 × 941 landscape stays in place. Each cutout is painted
 * once, with its own branch joint or stem base and a soft seam in the sky. */
(() => {
  'use strict';
  const home = document.querySelector('.island-page');
  const coast = home?.querySelector('.seascape');
  if (!coast || !window.site || !Element.prototype.animate) return;
  const W = 1672,
    H = 941;
  let density = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wind = document.createElement('div');
  wind.className = 'coast-wind';
  wind.setAttribute('aria-hidden', 'true');
  coast.insertBefore(wind, coast.querySelector('.breeze'));

  // Pixel-space pivots, angular travel and contours. Positive angles carry
  // standing blades to the right, negative angles carry the hanging boughs.
  // prettier-ignore
  const branches = [
    // Overhanging leaves in the top right. Leave the heavy branches fixed.
    [1192, 0, -3.7, [1086,-9,1207,-9,1207,33,1138,48,1089,48]],
    [1305, 5, -4.2, [1191,37,1224,9,1253,15,1276,17,1297,-4,1325,-3,1340,41,1312,76,1281,88,1245,97,1195,94]],
    [1412, 20, -3.1, [1336,-5,1415,-4,1442,29,1436,59,1392,93,1343,88,1353,46]],
    [1495, 86, -3.8, [1387,69,1455,52,1485,69,1493,91,1492,117,1461,141,1381,135]],
    [1546, 99, -3.7, [1491,109,1512,92,1546,92,1569,111,1548,151,1512,168,1481,145]],
    [1646, 184, -3.8, [1535,149,1588,129,1612,134,1638,157,1649,184,1607,219,1552,219]],
    [1667, 210, -2.7, [1604,205,1649,193,1678,202,1681,273,1629,266,1609,245]],

    // Tall conifers and the two broad tree crowns above the paths.
    [908, 596, 1.52, [877,530,894,492,923,487,934,536,930,578,894,591,851,585]],
    [1200, 389, 1.36, [1149,365,1181,305,1185,269,1212,269,1233,323,1243,370,1212,391,1146,391]],
    [1502, 331, 1.17, [1454,300,1482,237,1488,204,1514,207,1541,296,1515,315,1472,316]],
    [1021, 489, 1.44, [933,406,969,357,1026,349,1064,331,1117,345,1146,386,1128,417,1063,429,1013,443,956,445]],
    [985, 464, 1.76, [880,437,910,406,960,381,991,413,981,461,975,507,922,516,884,474]],
    [1057, 464, 1.33, [965,445,1000,397,1057,380,1118,399,1149,429,1137,455,1108,465,1057,450,981,470]],
    [1604, 383, 1.72, [1516,301,1548,277,1597,249,1651,260,1687,290,1687,351,1614,354,1542,353,1514,341]],

    // Flowers beside the cottage and under the fence.
    [1150, 627, 2.1, [1109,601,1146,570,1175,562,1200,586,1179,609,1145,620,1115,632]],
    [1384, 674, 2.0, [1349,654,1381,628,1415,626,1425,646,1415,672,1350,681]],
    [1629, 727, 2.45, [1571,694,1601,658,1639,651,1669,672,1667,707,1641,723,1588,723]],

    // Close blades in the foreground. Neighbouring stalks sway out of phase.
    [45, 805, 4.7, [-8,738,48,723,96,725,112,750,102,784,70,798,-7,805]],
    [215, 858, 4.9, [192,819,203,803,232,807,242,829,237,866,203,862]],
    [263, 886, 4.45, [231,814,239,804,286,794,318,808,310,842,288,867,261,895,244,858]],
    [330, 891, 4.7, [300,846,327,823,368,829,398,847,388,872,335,891,316,880]],
    [487, 923, 4.1, [462,884,480,871,513,886,501,916,483,927,464,909]],
    [536, 931, 4.9, [497,894,527,873,556,867,569,889,554,926,532,932,510,921]],
    [598, 945, 5.1, [561,872,584,860,624,854,644,875,633,907,610,942,583,939,571,916]],
    [638, 942, 5.3, [622,908,654,890,684,897,675,915,646,942,621,938]],

    // Daisies rooted in the deeper layer of grass.
    [46, 889, 3.55, [2,810,42,805,72,810,71,832,41,850,38,886,13,878]],
    [83, 905, 3.35, [62,839,78,828,104,834,134,848,130,873,87,896,63,872]],
    [130, 941, 4.4, [107,886,127,873,156,878,176,895,155,932,122,938]],
    [269, 943, 3.95, [237,898,273,894,299,927,276,948,243,944]],
  ];

  const palette = {
    day: { strength: 1, light: '#ffef9e', edge: '#faff99', blade: '#96d51e', dark: '#488130' },
    sunset: { strength: 0.88, light: '#ffb544', edge: '#fff189', blade: '#f29922', dark: '#82531e' },
    night: { strength: 0.62, light: '#b5e9ff', edge: '#94e6bc', blade: '#2c9e73', dark: '#0a5546' },
  };

  function place(node, x, y, width, height) {
    node.style.left = (100 * x) / W + '%';
    node.style.top = (100 * y) / H + '%';
    node.style.width = (100 * width) / W + '%';
    node.style.height = (100 * height) / H + '%';
  }

  function patch(layer, x, y, w, h) {
    const canvas = document.createElement('canvas');
    // On large displays preserve the image's stepped outlines before
    // subpixel rotation. Only these small transparent cutouts are doubled.
    canvas.width = w * density;
    canvas.height = h * density;
    place(canvas, x, y, w, h);
    layer.append(canvas);
    const pen = canvas.getContext('2d');
    pen.imageSmoothingEnabled = false;
    pen.scale(density, density);
    pen.translate(-x, -y);
    return pen;
  }

  function cut(layer, paint, points) {
    const shape = new Path2D();
    let minX = W,
      maxX = 0,
      minY = H,
      maxY = 0;
    for (let i = 0; i < points.length; i += 2) {
      const x = points[i],
        y = points[i + 1];
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    shape.closePath();
    const ctx = patch(layer, minX, minY, maxX - minX, maxY - minY);
    // Integer source coordinates. Deliberately no readback, even on file://.
    const sx = Math.max(0, minX),
      sy = Math.max(0, minY);
    const w = Math.min(W, maxX) - sx,
      h = Math.min(H, maxY) - sy;
    paint.push((image) => {
      ctx.clearRect(minX, minY, maxX - minX, maxY - minY);
      ctx.save();
      ctx.clip(shape);
      ctx.drawImage(image, sx, sy, w, h, sx, sy, w, h);
      if (minY < 0) ctx.drawImage(image, sx, 0, w, 1, sx, minY, w, -minY);
      if (minX < 0) ctx.drawImage(image, 0, sy, 1, h, minX, sy, -minX, h);
      if (maxX > W) ctx.drawImage(image, W - 1, sy, 1, h, W, sy, maxX - W, h);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,.38)';
      for (const weight of [14, 9, 6, 3]) {
        ctx.lineWidth = weight;
        ctx.stroke(shape);
      }
      ctx.restore();
    });
    return [ctx.canvas, minX, minY];
  }

  // Wind carries a gust across the hill. Slow stems follow it; short shoots
  // flutter on faster harmonics. All frequencies join cleanly after 23 s.
  const period = 23000;
  function sway(node, x, y, angle, phase) {
    const turns = angle > 2.3 ? 11 : 7;
    const flutter = 1.6 * phase;
    const frames = [];
    for (let step = 0; step <= 100; step++) {
      const q = (2 * Math.PI * step) / 100;
      const pulse = 0.69 + 0.2 * Math.cos(3 * q - phase) + 0.11 * Math.sin(2 * q + phase);
      const bend =
        0.18 +
        0.72 * Math.sin(turns * q - phase) * pulse +
        0.31 * Math.sin(4 * q + phase) +
        0.13 * Math.sin(17 * q + flutter) * pulse +
        0.08 * Math.sin(28 * q - phase);
      frames.push({ transform: 'rotate(' + (angle * bend).toFixed(3) + 'deg)' });
    }
    node.style.transformOrigin =
      (100 * x * density) / node.width + '% ' + (100 * y * density) / node.height + '%';
    return node.animate(frames, { iterations: Infinity, duration: period });
  }

  function wildGrass(layer, paint, motions) {
    // Hand-placed tufts along the grass line. Fine blades move before the
    // flowers, and sit in front of their stems to hide the joints.
    // prettier-ignore
    const roots=[[11,790],[107,833],[201,856],[239,866],[291,897],[409,906],[483,915],[573,934],[640,936],
      [793,636],[902,640],[989,624],[1043,602],[1093,684],[1191,706],[1239,724],[1317,726]];
    roots.forEach(([x, y], index) => {
      const tall = y > 760;
      const ctx = patch(layer, x - 13, y - 28, 28, 30);
      ctx.globalAlpha = 0.87;
      paint.push((_, tone) => {
        ctx.clearRect(x - 13, y - 28, 28, 30);
        for (let i = 0; i < 5; i++) {
          const height = (tall ? 11 : 6) + ((7 * i + index * 5) % (tall ? 12 : 8));
          const reach = (i - 1.5) * (tall ? 3 : 2);
          const base = x + (i - 2) * 2;
          for (let j = 0; j < height; j++) {
            const t = j / height;
            ctx.fillStyle = t > 0.79 ? tone.edge : t > 0.25 ? tone.blade : tone.dark;
            const u = Math.round(base + reach * t * t);
            ctx.fillRect(u, y - j - Math.abs(i - 2), t > 0.83 || !tall ? 1 : 2, 1);
          }
        }
      });
      motions.push(sway(ctx.canvas, 13, 28, tall ? 9 : 6, x * 0.014 + index * 0.37));
    });
  }

  function illumination(layer, paint, motions) {
    // A bank of cloud shade crosses only the land. Its front and tail are
    // invisible when the loop changes direction beyond the edges of the cape.
    const mask = document.createElement('div'),
      shade = document.createElement('div');
    mask.className = 'wind-shadow';
    mask.append(shade);
    layer.append(mask);
    motions.push(
      shade.animate(
        [
          { transform: 'translate(-31%, -5%)', opacity: 0 },
          { transform: 'translate(-12%, -4%)', opacity: 1, offset: 0.23 },
          { transform: 'translate(28%, 1%)', opacity: 1, offset: 0.68 },
          { transform: 'translate(61%, 3%)', opacity: 0 },
        ],
        { duration: 24800, iterations: Infinity },
      ),
    );
    // Sun through foliage. These narrow broken strokes follow the actual
    // canopies and grassy ledges rather than falling across windows or roofs.
    const strokes = [
      [940, 427, 973, 397, 1009, 388, 1065, 372, 1029, 426, 998, 443, 959, 458],
      [994, 595, 1011, 589, 1029, 581, 1062, 580, 1088, 584, 1007, 606],
      [1213, 447, 1227, 445, 1256, 457, 1288, 469, 1323, 476, 1351, 482],
      [1088, 671, 1117, 662, 1171, 669, 1211, 680, 1231, 694],
      [53, 790, 79, 860, 102, 867, 171, 857, 204, 868],
      [283, 897, 332, 904, 376, 906, 455, 918, 504, 930, 551, 936],
    ];
    strokes.forEach((line, index) => {
      const xs = line.filter((_, i) => i % 2 === 0),
        ys = line.filter((_, i) => i % 2);
      const x = Math.min(...xs) - 16,
        y = Math.min(...ys) - 12;
      const ctx = patch(layer, x, y, Math.max(...xs) - x + 16, Math.max(...ys) - y + 14);
      paint.push((_, tone) => {
        ctx.clearRect(x, y, Math.max(...xs) - x + 16, Math.max(...ys) - y + 14);
        ctx.fillStyle = tone.light;
        ctx.globalAlpha = tone.strength;
        xs.forEach((u, i) => {
          const v = ys[i];
          for (let j = 0; j < 8; j++) {
            const px = u + ((i * 7 + j * 11) % 21) - 10;
            const py = v + ((i * 9 + j * 7) % 15) - 7;
            ctx.fillRect(px, py, 5 + ((i + j) % 4), 2);
            ctx.fillRect(px + 2, py - 2, 3 + ((i + j) % 4), 2);
          }
        });
      });
      const amplitude = index < 4 ? 0.17 : 0.23;
      motions.push(
        ctx.canvas.animate(
          [
            { transform: 'translateX(-2%)', opacity: 0 },
            { transform: 'translateX(-1%)', opacity: amplitude * 0.68 },
            { transform: 'translateX(-1.3%)', opacity: amplitude * 0.32 },
            { transform: 'translateX(.8%)', opacity: amplitude },
            { transform: 'translateX(1.4%)', opacity: amplitude * 0.4 },
            { transform: 'translateX(2.1%)', opacity: 0 },
          ],
          { duration: 5200 + index * 631, delay: -1700 * index, iterations: Infinity, easing: 'ease-in-out' },
        ),
      );
    });
  }

  function build() {
    const layer = document.createElement('div');
    const motions = [],
      paint = [];
    branches.forEach(([x, y, angle, outline], i) => {
      const [canvas, left, top] = cut(layer, paint, outline);
      motions.push(sway(canvas, x - left, y - top, angle, x * 0.012 + i * 0.28));
    });
    wildGrass(layer, paint, motions);
    illumination(layer, paint, motions);
    wind.replaceChildren(layer);
    return { layer, motions, paint, density };
  }

  let scene, pending;
  function refresh() {
    pending = 0;
    const sky = document.documentElement.dataset.sky;
    if (!site.motion() || document.hidden || site.top() || !Object.hasOwn(palette, sky)) return;
    const image = coast.querySelector('.sky-' + sky);
    if (!image?.naturalWidth) return;
    if (!scene || scene.density !== density) {
      scene?.motions.forEach((animation) => animation.cancel());
      scene = build();
    }
    // Keep the same animation clocks through weather changes. Only the
    // original cutouts and their local illumination need to be repainted.
    const tone = palette[sky];
    if (scene.layer.dataset.light !== sky) {
      for (const draw of scene.paint) draw(image, tone);
      for (const motion of scene.motions) motion.updatePlaybackRate?.(tone.strength);
      scene.layer.dataset.light = sky;
    }
    wind.classList.add('wind-visible');
  }

  function scale() {
    const ratio = window.devicePixelRatio || 1;
    const enlarged = Math.min(coast.clientWidth / W, coast.clientHeight / H) * ratio;
    const next = enlarged >= 1.36 ? 2 : 1;
    if (next === density) return;
    density = next;
    coast.classList.toggle('coast-upscaled', density === 2);
    update();
  }
  if (window.ResizeObserver) new ResizeObserver(scale).observe(coast);
  window.addEventListener('resize', scale, { passive: true });

  let stopped = false;
  function update() {
    const root = document.documentElement;
    const pause = !site.motion() || document.hidden || !!site.top();
    if (scene && pause !== stopped) {
      for (const motion of scene.motions) pause ? motion.pause() : motion.play();
    }
    stopped = pause;
    if (pause || !root.classList.contains('ready')) return;
    const replace = !scene || scene.layer.dataset.light !== root.dataset.sky || scene.density !== density;
    if (!replace) {
      wind.classList.add('wind-visible');
      return;
    }
    wind.classList.remove('wind-visible');
    // Paint after the initial menu, and during the sky's crossfade. Fast
    // changes coalesce into one short repaint using the most recent sky.
    if (!pending) pending = setTimeout(refresh, scene ? 300 : 0);
  }
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-sky'] });
  observer.observe(document.body, { childList: true });
  coast.addEventListener('load', update, true);
  document.addEventListener('visibilitychange', update);
  reduce.addEventListener('change', update);
  scale();
  update();
})();
