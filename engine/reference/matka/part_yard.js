// ---------------------------------------------------------------- courtyard world, matka (cutaway), crow
const BGS = {};
function bgc(name, paint, k = 2) { if (!BGS[name]) { const o = new OffscreenCanvas(W * k, H * k), x = o.getContext('2d'); setClock(0); x.scale(k, k); paint(x); BGS[name] = o; } return BGS[name]; }
const POTX = 700, POTY = 1500, POTS = 1.5, PILEX = 210;
const SKY = { day: PAL.mustardL };
function paintYard(x) {
  plane(x, rect(0, 0, W, 1000), '#F6D78A', { grain: 0.3 });
  rays(x, 900, 160, 26, 2400, PAL.white, { alpha: 0.18 });
  plane(x, ellipse(900, 190, 150, 150, 44), PAL.coral); plane(x, ellipse(900, 190, 105, 105, 40), PAL.mustardL);
  // mud wall + roofline
  plane(x, rect(0, 760, W, 560), PAL.kraftL, { grain: 0.4 });
  for (let k = 0; k < 9; k++) ink(x, [[k * 150 - 30, 800 + (k % 3) * 40], [k * 150 + 60, 1250 - (k % 2) * 60]], 3, { color: PAL.kraft, seed: 2200 + k, alpha: 0.4 });
  plane(x, rect(0, 740, W, 40), PAL.kraftD, { grain: 0.3 }); ink(x, [[0, 760], [W, 760]], 6, { seed: 2230, taper: false });
  shape(x, rrect(80, 880, 190, 300, 20), { fill: PAL.brownL, line: 6, seed: 2231 }); ink(x, [[175, 880], [175, 1180]], 5, { seed: 2232 });
  // ground
  plane(x, rect(0, 1320, W, H - 1320), PAL.kraft, { grain: 0.4 }); ink(x, [[0, 1320], [W, 1320]], 7, { seed: 2233, taper: false });
  for (let k = 0; k < 40; k++) { const gx = hr(k + 5) * W, gy = 1360 + hr(k + 9) * 520; ink(x, [[gx, gy], [gx + 26, gy + 3]], 4, { color: PAL.kraftD, seed: 2240 + k, alpha: 0.45 }); }
  // pebble pile
  for (let k = 0; k < 11; k++) shape(x, ellipse(PILEX - 90 + hr(k + 20) * 180, 1490 - hr(k + 30) * 40 - Math.abs(k - 5) * -4, 18 + 10 * hr(k), 13 + 6 * hr(k + 3), 12), { fill: k % 2 ? PAL.paperD : '#A9A59C', line: 3.5, seed: 2260 + k });
  // shadow of the pot
  plane(x, ellipse(POTX, POTY + 8, 200, 22, 24), PAL.kraftD, { alpha: 0.5 });
}
function paintRiverBG(x) {
  plane(x, rect(0, 0, W, 1000), '#F6D78A', { grain: 0.3 }); plane(x, ellipse(220, 260, 130, 130, 40), PAL.coral);
  plane(x, S([[-60, 1000], [-60, 780], [260, 700], [620, 790], [980, 690], [1140, 760], [1140, 1000]], 10), PAL.avocadoD, { alpha: 0.7 });
  plane(x, rect(0, 940, W, 980), PAL.avocadoL, { grain: 0.35 });
  const L = [], R = []; for (let y = 1000; y <= 1930; y += 40) { L.push([-60, y]); R.push([1140, y]); }
  plane(x, rect(0, 1180, W, 460), PAL.blue, { grain: 0.2 }); plane(x, rect(0, 1380, W, 120), PAL.blueL, { alpha: 0.55 });
  ink(x, [[0, 1180], [W, 1180]], 6, { seed: 2300, taper: false }); ink(x, [[0, 1640], [W, 1640]], 6, { seed: 2301, taper: false });
  plane(x, rect(0, 1640, W, 280), PAL.kraftL, { grain: 0.35 });
  for (let k = 0; k < 7; k++) { const tx = 80 + k * 170; ink(x, [[tx, 1000], [tx + 4, 880 - (k % 3) * 40]], 14, { color: PAL.brown, seed: 2310 + k }); shape(x, ellipse(tx, 830 - (k % 3) * 40, 70, 62, 20), { fill: PAL.avocado, line: 5, seed: 2320 + k }); }
}
function yardBG(c) { c.drawImage(bgc('yard', paintYard), 0, 0, W, H); }
function riverBGdraw(c, t) { c.drawImage(bgc('river', paintRiverBG), 0, 0, W, H); for (let k = 0; k < 16; k++) { const p = ((t * 0.12 + hr(k)) % 1), x0 = p * 1300 - 100, y0 = 1220 + hr(k + 9) * 380; c.save(); c.globalAlpha *= 0.5; ink(c, [[x0, y0], [x0 + 60, y0 + 4]], 5, { color: PAL.white, seed: 2330 + k, taper: false }); c.restore(); } }

// ---------------------------------------------------------------- the matka: always a cutaway, so the viewer sees water and stones
const POT = [[-55, -380], [55, -380], [60, -340], [95, -300], [150, -200], [165, -120], [130, -30], [60, 0], [-60, 0], [-130, -30], [-165, -120], [-150, -200], [-95, -300], [-60, -340]];
const HW = y => { const K = [[0, 60], [-30, 130], [-120, 165], [-200, 150], [-300, 95], [-340, 60], [-380, 55]]; y = -y; for (let i = 1; i < K.length; i++) if (-K[i][0] >= y) { const [y0, w0] = K[i - 1], [y1, w1] = K[i]; return lerp(w0, w1, (y - -y0) / (-y1 - -y0)); } return 55; };
function stoneAt(c, x, y, r, k) { shape(c, ellipse(x, y, r, r * 0.82, 12), { fill: k % 3 === 0 ? '#A9A59C' : k % 3 === 1 ? PAL.paperD : '#8C8F98', line: 3.2, seed: 2400 + (k % 40) }); }
function matka(c, x, y, s, st, t = 0) {
  const { stone = 0, water = 0 } = st;
  c.save(); c.translate(x, y); c.scale(s, s);
  const path = S(POT, 8);
  shape(c, path, { fill: PAL.brownD || '#5A3C28', line: 0, seed: 2390 });
  c.save(); c.beginPath(); path.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
  plane(c, rect(-200, -400, 400, 400), '#4D3524');
  if (water > 0.01) { const wy = -340 * water; plane(c, rect(-200, wy, 400, -wy + 5), PAL.blue, { alpha: 0.95 }); ink(c, [[-170, wy], [-80, wy + 4 * Math.sin(t * 3)], [0, wy], [80, wy + 4 * Math.sin(t * 3 + 1)], [170, wy]], 5, { color: PAL.white, seed: 2391, taper: false, alpha: 0.8 }); }
  const rows = 11, nr = stone * rows;
  for (let r = 0; r < Math.ceil(nr); r++) { const yy = -18 - r * 30, hw = HW(yy) - 14, cnt = Math.max(2, Math.round(hw * 2 / 38)), part = Math.min(1, nr - r); for (let k = 0; k < cnt * part; k++) stoneAt(c, -hw + (k + 0.5) * (hw * 2 / cnt) + (hr(r * 13 + k) - 0.5) * 8, yy + (hr(r + k * 5) - 0.5) * 8, 18 + 5 * hr(r * 7 + k), r * 7 + k); }
  c.restore();
  ink(c, path.concat([path[0]]), 11, { color: PAL.coralD, seed: 2392, taper: false });
  shape(c, ellipse(0, -380, 60, 13, 20), { fill: PAL.coral, line: 6, seed: 2393 });
  ink(c, [[-120, -150], [-100, -230]], 6, { color: PAL.white, seed: 2394, alpha: 0.35 });
  if (stone >= 0.999) for (let k = 0; k < 6; k++) stoneAt(c, -40 + k * 17 + (hr(k + 70) - 0.5) * 16, -392 - (k % 3) * 8 - (k === 2 || k === 3 ? 18 : 0), 20 + 4 * hr(k), 90 + k);
  c.restore();
}
const POTST = [[0, [1, 0]], [4.7, [1, 0]], [4.8, [0, 0.12]], [8.6, [0, 0.12]], [9.12, [0, 0.12]], [9.3, [0.07, 0.17]], [10.0, [0.14, 0.24]], [10.7, [0.21, 0.32]], [11.4, [0.29, 0.4]], [12.1, [0.36, 0.5]],
  [12.5, [0.4, 0.62]], [14.0, [0.62, 0.7]], [16.1, [0.82, 0.62]], [18.8, [1, 0.45]], [19.8, [1, 0]], [999, [1, 0]]];
function potState(t) { const [a, b] = key(t, POTST); return { stone: clamp(a, 0, 1), water: clamp(b, 0, 1) }; }

// ---------------------------------------------------------------- crow (side view, facing right, feet at y = 0)
function crow(c, x, y, s, o = {}) {
  const { t = 0, flip = false, walk = 0, ph = 0, flap = 0, head = 0, beak = 0, stone = false, droop = 0, seed = 0, grey = false, cane = false, tilt = 0, air = 0, laugh = 0, eyes = 1 } = o;
  const B = grey ? '#8E97AA' : '#2E3447', D = grey ? '#6B7388' : '#1E2236', Hl = grey ? '#B4BBCB' : '#4A5270';
  c.save(); c.translate(x, y - air); c.scale(flip ? -s : s, s); c.rotate(tilt);
  const hop = walk * Math.abs(Math.sin(ph)) * 7; c.translate(0, -hop + droop * 6);
  for (const [lx, p, d] of [[-10, ph, 0], [14, ph + Math.PI, 1]]) { const a = walk * Math.sin(p) * 0.55; ink(c, [[lx, -42], [lx + Math.sin(a) * 12, -20], [lx + Math.sin(a) * 22, 0]], 6, { color: PAL.mustardD, seed: 2500 + d, taper: false }); ink(c, [[lx + Math.sin(a) * 22 - 4, 0], [lx + Math.sin(a) * 22 + 16, 0]], 5, { color: PAL.mustardD, seed: 2502 + d, taper: false }); }
  const tw = Math.sin(t * 2.2 + seed) * 0.05;
  shape(c, S([[-48, -78], [-118, -62 + tw * 40], [-122, -40], [-54, -52]], 6), { fill: D, line: 4.5, seed: 2504 });
  c.save(); c.translate(-6, -92); c.rotate(0.35 + flap * 0.9 + droop * 0.2); shape(c, S([[0, 0], [-80, 4], [-96, 26], [-30, 28]], 8), { fill: D, line: 4, seed: 2505 }); c.restore();
  const br = 1 + 0.025 * Math.sin(t * 2 + seed);
  c.save(); c.scale(1, br); shape(c, ellipse(0, -76, 58, 40, 24), { fill: B, line: 5, seed: 2506, shade: [{ pts: ellipse(6, -66, 40, 18, 16), color: Hl, alpha: 0.4 }] }); c.restore();
  c.save(); c.translate(-8, -88); c.rotate(-0.15 - flap * 1.5 + droop * 0.25); shape(c, S([[0, 0], [-76, -8], [-98, 18], [-34, 26]], 8), { fill: B, line: 4.5, seed: 2507, shade: [{ pts: S([[-10, 4], [-62, 0], [-80, 16], [-30, 20]], 6), color: Hl, alpha: 0.35 }] }); c.restore();
  c.save(); c.translate(42, -100); c.rotate(head + droop * 0.55 + Math.sin(t * 1.3 + seed) * 0.03);
  shape(c, ellipse(12, -16, 27, 25, 24), { fill: B, line: 5, seed: 2508 });
  const up = [[30, -26], [78, -12], [32, -6]], lo = [[30, -4], [66, -4 + beak * 18], [30, 2]];
  shape(c, lo, { fill: PAL.mustardD, line: 3.5, seed: 2509 }); shape(c, up, { fill: PAL.mustard, line: 3.5, seed: 2510 });
  if (stone) shape(c, ellipse(60, -4 + beak * 8, 11, 9, 10), { fill: '#A9A59C', line: 3, seed: 2511 });
  const bl = blink(t, seed) > 0.7 || droop > 0.7;
  if (laugh > 0.5) ink(c, spline([[14, -22], [22, -30], [30, -22]], false, 6), 3.5, { seed: 2512 });
  else if (bl) ink(c, [[14, -26], [30, -26]], 3.5, { seed: 2512, taper: false });
  else { shape(c, ellipse(22, -26, 9, 9 * eyes, 12), { fill: PAL.white, line: 3, seed: 2513 }); c.fillStyle = PAL.ink; c.beginPath(); c.arc(25, -25 + droop * 2, 4.2, 0, TAU); c.fill(); }
  if (grey) { ink(c, [[12, -40], [34, -36]], 5, { color: PAL.white, seed: 2514, taper: false }); }
  c.restore();
  if (cane) { ink(c, [[44, -30], [60, 0]], 6, { color: PAL.brown, seed: 2515, taper: false }); ink(c, [[38, -34], [52, -38]], 6, { color: PAL.brown, seed: 2516, taper: false }); }
  c.restore();
}
