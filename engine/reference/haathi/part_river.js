// ---------------------------------------------------------------- the river world (2200 x 3400, y from -600). river runs top to bottom
const WX = 2200, WY0 = -600, WH = 3400, BRIDGE_Y = 1150, FORD_Y = 2160, HORIZON = 350;
const BG = {};
function bg(name, w, h, paint) { if (!BG[name]) { const o = new OffscreenCanvas(w, h), x = o.getContext('2d'); setClock(0); paint(x, w, h); BG[name] = o; } return BG[name]; }
const rcx = y => 1100 + 60 * Math.sin(y / 500), rw = y => 260 + Math.max(0, y - HORIZON) * 0.16;
const rL = y => rcx(y) - rw(y) / 2, rR = y => rcx(y) + rw(y) / 2;
const BX0 = rL(BRIDGE_Y) - 100, BX1 = rR(BRIDGE_Y) + 100, NPL = 15, PLW = (BX1 - BX0) / NPL;
const SKYC = { morning: PAL.blueL, late: PAL.coralL };
const CLOUD = [[-1, -0.1], [-0.6, -0.55], [0.1, -0.45], [0.35, -0.15], [0.8, -0.45], [1.05, 0.05], [0.6, 0.5], [-0.4, 0.5]];
function tree(x, cx, cy, s, col) { ink(x, [[cx, cy], [cx + 4 * s, cy - 120 * s]], 18 * s, { color: PAL.brown, seed: 900 + cx }); for (const [dx, dy, r] of [[0, -170, 80], [-55, -130, 60], [55, -130, 62], [0, -110, 70]]) shape(x, ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 0.9, 24), { fill: col, line: 5, seed: 901 + cx + dx }); }
const paintRiver = mood => (x) => {
  x.translate(0, -WY0); const w = WX;
  plane(x, rect(0, WY0, w, HORIZON - WY0 + 40), SKYC[mood], { grain: 0.3 });
  if (mood === 'morning') { rays(x, 1700, -100, 30, 2600, PAL.white, { alpha: 0.16 }); plane(x, ellipse(1700, -100, 130, 130, 40), PAL.mustard); }
  else { rays(x, 400, 200, 30, 2600, PAL.mustardL, { alpha: 0.2 }); plane(x, ellipse(400, 200, 160, 160, 44), PAL.coral); }
  for (let k = 0; k < 6; k++) plane(x, xform(spline(CLOUD, true, 10), 200 + k * 380, -420 + (k % 2) * 220, 0, 90), PAL.white, { alpha: 0.7 });
  plane(x, S([[-60, HORIZON + 30], [-60, 200], [400, 130], [900, 220], [1400, 120], [1900, 210], [2260, 160], [2260, HORIZON + 30]], 10), PAL.avocadoD, { alpha: 0.7 });
  // land
  plane(x, rect(0, HORIZON, w, WY0 + WH - HORIZON), PAL.avocadoL, { grain: 0.35 });
  for (let k = 0; k < 120; k++) { const gx = hr(k + 3) * w, gy = HORIZON + 40 + hr(k + 9) * (WY0 + WH - HORIZON - 60); if (gx > rL(gy) - 30 && gx < rR(gy) + 30) continue; ink(x, [[gx, gy], [gx + 6, gy - 18]], 4, { color: PAL.avocado, seed: 920 + k, alpha: 0.7 }); }
  // dirt path on the left bank: bridge -> down to the ford
  ink(x, spline([[200, BRIDGE_Y + 10], [BX0 - 40, BRIDGE_Y + 10], [BX0 - 140, BRIDGE_Y + 300], [600, 1700], [rL(FORD_Y) - 120, FORD_Y + 10]], false, 10), 70, { color: PAL.kraftL, seed: 930, taper: false, alpha: 0.9 });
  ink(x, [[rR(FORD_Y) + 60, FORD_Y + 10], [1900, FORD_Y + 20]], 70, { color: PAL.kraftL, seed: 931, taper: false, alpha: 0.9 });
  ink(x, [[BX1 + 40, BRIDGE_Y + 10], [2200, BRIDGE_Y + 10]], 70, { color: PAL.kraftL, seed: 932, taper: false, alpha: 0.9 });
  // river: deep under the bridge, shallow and stony at the ford
  const L = [], R = []; for (let y = HORIZON; y <= WY0 + WH + 10; y += 40) { L.push([rL(y), y]); R.push([rR(y), y]); }
  shape(x, [...L, ...R.reverse()], { fill: PAL.blue, line: 6, seed: 940, shade: [{ pts: (() => { const a = [], b = []; for (let y = HORIZON; y <= WY0 + WH; y += 40) { a.push([rcx(y) - rw(y) * 0.2, y]); b.push([rcx(y) + rw(y) * 0.2, y]); } return [...a, ...b.reverse()]; })(), color: PAL.blueD, alpha: 0.5 }] });
  // the ford: a pale shallow band with stepping stones
  plane(x, S([[rL(FORD_Y - 120), FORD_Y - 120], [rR(FORD_Y - 120), FORD_Y - 120], [rR(FORD_Y + 120), FORD_Y + 120], [rL(FORD_Y + 120), FORD_Y + 120]], 6), PAL.tealL, { alpha: 0.85 });
  for (let k = 0; k < 14; k++) shape(x, ellipse(rL(FORD_Y) + 40 + hr(k + 60) * (rw(FORD_Y) - 80), FORD_Y - 90 + hr(k + 70) * 180, 22 + 16 * hr(k), 12 + 8 * hr(k + 1), 12), { fill: PAL.paperD, line: 3, seed: 950 + k });
  // trees + bushes on both banks
  for (const [cx, cy, s] of [[180, 900, 1.1], [420, 760, 0.8], [260, 1600, 1.2], [1850, 880, 1.0], [2050, 1500, 1.2], [1750, 1900, 0.9], [300, 2500, 1.1], [1950, 2600, 1.0]]) tree(x, cx, cy, s, mood === 'late' ? PAL.avocadoD : PAL.avocado);
  // bridge posts on the banks (the deck itself is drawn live)
  for (const bx of [BX0, BX1]) { shape(x, rrect(bx - 18, BRIDGE_Y - 120, 36, 170, 8), { fill: '#6E4A30', line: 5, seed: 960 + bx }); }
};
function river(c, mood, a = 1) { if (a <= 0.003) return; const img = bg('r_' + mood, WX, WH, paintRiver(mood)); c.save(); c.globalAlpha *= a; c.drawImage(img, 0, WY0); c.restore(); }
const MOODS = [[0, 'morning'], [37.0, 'late']];
function riverBG(c, t) { let i = 0; for (let k = 0; k < MOODS.length; k++) if (t >= MOODS[k][0]) i = k; river(c, MOODS[i][1]); if (i > 0) { const a = 1 - clamp((t - MOODS[i][0]) / 1.2); if (a > 0) river(c, MOODS[i - 1][1], ss(a)); } }
function flow(c, t) { for (let k = 0; k < 40; k++) { const p = ((t * 0.08 + hr(k)) % 1), y = HORIZON + 40 + p * (WY0 + WH - HORIZON - 60), x0 = rL(y) + 20 + hr(k + 5) * (rw(y) - 40); c.save(); c.globalAlpha *= 0.55; ink(c, [[x0, y], [x0 + 6, y + 34]], 4, { color: PAL.white, seed: 970 + k, taper: false }); c.restore(); } }
const clampW = (cx, cy, z) => [clamp(cx, 540 / z + 4, WX - 540 / z - 4), clamp(cy, WY0 + 960 / z + 4, WY0 + WH - 960 / z - 4)];
const clampO = (cx, cy, z) => [clamp(cx, 540 / z + 6, 1080 - 540 / z - 6), clamp(cy, 960 / z + 6, 1920 - 960 / z - 6)];
function cam(c, cx, cy, z) { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy); }

// the bridge deck: sag under weight, cracks, broken planks that fall
function bridge(c, t, sagX = null, sagK = 0, crackK = 0, brokeT = null) {
  // rope rails
  for (const ry of [BRIDGE_Y - 70, BRIDGE_Y - 40]) ink(c, spline([[BX0, ry], [(BX0 + BX1) / 2, ry + 24 + (brokeT && t > brokeT ? 60 : 0)], [BX1, ry]], false, 10), 5, { color: PAL.kraftD, seed: 980 + ry });
  for (let i = 0; i < NPL; i++) {
    const x0 = BX0 + i * PLW, mid = x0 + PLW / 2;
    let dy = 0, rot = 0;
    if (sagX !== null) { const d = Math.abs(mid - sagX); dy = sagK * 26 * Math.max(0, 1 - d / 140); }
    const broken = brokeT !== null && i >= 6 && i <= 9;
    if (broken && t > brokeT) { const a = t - brokeT; dy = 300 * a * a + 30 * a; rot = (i % 2 ? 1 : -1) * a * 2.2; if (a > 1.4) continue; }
    c.save(); c.translate(mid, BRIDGE_Y + dy); c.rotate(rot);
    shape(c, rrect(-PLW / 2 + 2, -16, PLW - 4, 32, 4), { fill: i % 2 ? PAL.brownL : '#B07A4C', line: 4, seed: 985 + i });
    if (crackK > 0 && ((sagX !== null && Math.abs(mid - sagX) < 90) || broken)) ink(c, [[-PLW / 2 + 6, -10], [-2, 2], [4, -6], [PLW / 2 - 6, 10]], 3.5, { color: PAL.ink, seed: 1000 + i, alpha: crackK });
    c.restore();
  }
}

// ---------------------------------------------------------------- elephant (side view, facing right). ground at y = 0
const ELD = { body: '#A3ACB8', dark: '#7E8794', ear: '#B9C0CA' }, YNG = { body: '#BCC4CE', dark: '#949DAA', ear: '#CDD3DB' };
function elephant(c, x, y, s, o = {}) {
  const { t = 0, flip = false, col = ELD, walk = 0, ph = 0, lean = 0, trunkUp = 0, wide = 0, happy = 0, seed = 0, tilt = 0, look = [1, 0], laugh = 0, cut = null } = o;
  const breath = 1 + 0.02 * Math.sin(t * 1.8 + seed);
  c.save(); c.translate(x, y - walk * Math.abs(Math.sin(ph)) * 6); c.scale(flip ? -s : s, s); c.rotate(tilt + lean * 0.06);
  if (cut !== null) { c.beginPath(); c.rect(-400, -600, 900, 600 + cut); c.clip(); }
  const legA = p => walk * Math.sin(p) * 0.22;
  const legDraw = (hx, p, w, colr, sd, liftK) => { const a = legA(p), lift = Math.max(0, Math.sin(p)) * walk * 14 * liftK; tube(c, [[hx, -120], [hx + Math.sin(a) * 60, -60 - lift * 0.4], [hx + Math.sin(a) * 120, -lift]], w, colr, sd); shape(c, ellipse(hx + Math.sin(a) * 120, -lift, w * 0.55, 8, 10), { fill: PAL.paperD, line: 3, seed: sd + 1 }); };
  legDraw(80 + lean * 30, ph + 0.4, 40, col.dark, 1100, 1); legDraw(-95, ph + Math.PI + 0.4, 40, col.dark, 1102, 1);
  // tail
  ink(c, [[-148, -210], [-172, -170 + Math.sin(t * 2.2 + seed) * 10], [-182, -130 + Math.sin(t * 2.6 + seed) * 16]], 6, { color: col.dark, seed: 1104 });
  c.save(); c.scale(1, breath); shape(c, ellipse(0, -195, 155, 108, 36), { fill: col.body, line: 6, seed: 1105, shade: [{ pts: ellipse(10, -140, 120, 40, 24), color: col.dark, alpha: 0.35 }] }); c.restore();
  for (let k = 0; k < 4; k++) ink(c, [[-60 + k * 30, -270], [-54 + k * 30, -250]], 3, { color: col.dark, seed: 1106 + k, alpha: 0.6 });
  legDraw(95 + lean * 40, ph, 46, col.body, 1110, 1); legDraw(-80, ph + Math.PI, 46, col.body, 1112, 1);
  // head + ear + trunk
  c.save(); c.translate(150 + lean * 26, -235); c.rotate(-0.1 * trunkUp + Math.sin(t * 0.9 + seed) * 0.03 + laugh * Math.sin(t * 12) * 0.06);
  shape(c, ellipse(10, 0, 80, 72, 28), { fill: col.body, line: 6, seed: 1114 });
  // trunk: a soft chain that sways, curls up when it trumpets
  const tp = []; for (let i = 0; i <= 6; i++) { const u = i / 6, sw = Math.sin(t * 1.6 + seed - u * 1.5) * 14 * u, up = trunkUp * u * u; tp.push([70 + u * 40 + up * 60 + sw * 0.3, 10 + u * 170 * (1 - up * 1.4) + sw - up * 60]); }
  ink(c, tp, 34, { color: PAL.ink, seed: 1116, taper: true }); ink(c, tp, 26, { color: col.body, seed: 1117, taper: true });
  shape(c, S([[58, 30], [92, 42], [100, 58], [80, 52]], 6), { fill: PAL.white, line: 3, seed: 1118 });
  // ear flaps (secondary motion)
  c.save(); c.translate(-26, -10); c.rotate(Math.sin(t * 2.4 + seed) * 0.12 + laugh * 0.15); shape(c, S([[0, -50], [-70, -60], [-100, 10], [-70, 80], [-10, 60]], 10), { fill: col.ear, line: 5, seed: 1119, shade: [{ pts: S([[-14, -36], [-64, -40], [-82, 10], [-60, 56], [-20, 44]], 8), color: PAL.pink, alpha: 0.5 }] }); c.restore();
  if (happy > 0.5 || laugh > 0.5) ink(c, spline([[30, -12], [40, -22], [50, -12]], false, 6), 4.5, { color: PAL.ink, seed: 1120 });
  else if (blink(t, seed) > 0.7) ink(c, [[30, -14], [50, -14]], 4.5, { seed: 1121, taper: false });
  else { const r = 9 + 4 * wide; shape(c, ellipse(40, -14, r, r, 12), { fill: PAL.white, line: 3, seed: 1122 }); c.fillStyle = PAL.ink; c.beginPath(); c.arc(40 + look[0] * 3, -14 + look[1] * 3, 4.5, 0, TAU); c.fill(); }
  c.restore();
  c.restore();
}
// monkey (side view, facing right): quadruped walk, long curling tail
function monkey(c, x, y, s, o = {}) {
  const { t = 0, flip = false, walk = 0, ph = 0, laugh = 0, seed = 0 } = o;
  const hop = laugh * Math.abs(Math.sin(t * 12 + seed)) * 16 + walk * Math.abs(Math.sin(ph)) * 8;
  c.save(); c.translate(x, y - hop); c.scale(flip ? -s : s, s);
  ink(c, spline([[-40, -60], [-80, -90 + Math.sin(t * 2 + seed) * 10], [-70, -140], [-46, -128]], false, 8), 8, { color: PAL.brown, seed: 1130 });
  for (const [hx, p, d] of [[30, ph, 0], [-30, ph + Math.PI, 1]]) { const a = walk * Math.sin(p) * 0.6; tube(c, [[hx, -50], [hx + Math.sin(a) * 26, -24], [hx + Math.sin(a) * 40, 0]], 9, d ? '#6E4A30' : PAL.brown, 1131 + d); }
  shape(c, ellipse(0, -64, 48, 28, 20), { fill: PAL.brown, line: 4.5, seed: 1133 });
  c.save(); c.translate(48, -92); c.rotate(laugh * Math.sin(t * 12) * 0.15);
  shape(c, ellipse(0, 0, 30, 28, 18), { fill: PAL.brown, line: 4.5, seed: 1134 }); shape(c, ellipse(10, 6, 20, 16, 14), { fill: PAL.kraftL, line: 3, seed: 1135 });
  shape(c, ellipse(-22, -10, 9, 10, 10), { fill: PAL.kraftL, line: 3, seed: 1136 });
  if (laugh > 0.5) { ink(c, spline([[2, -8], [8, -14], [14, -8]], false, 6), 3.5, { seed: 1137 }); shape(c, ellipse(16, 14, 8, 4 + 4 * Math.abs(Math.sin(t * 14)), 10), { fill: PAL.ink, line: 0, seed: 1138 }); }
  else { c.fillStyle = PAL.ink; c.beginPath(); c.arc(8, -8, 4, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}
function splashBig(c, x, y, t, t0) { const a = t - t0; if (a < 0 || a > 1.6) return; for (let k = 0; k < 22; k++) { const ang = -Math.PI * (0.1 + 0.8 * hr(k + 3)), v = 300 + 500 * hr(k + 9), px = x + Math.cos(ang) * v * a, py = y + Math.sin(ang) * v * a + 900 * a * a; c.save(); c.globalAlpha *= 1 - a / 1.6; shape(c, ellipse(px, py, 10 + 8 * hr(k), 14 + 8 * hr(k), 10), { fill: PAL.white, line: 3, seed: 1150 + k }); c.restore(); } for (let r = 0; r < 3; r++) { const p = a - r * 0.15; if (p < 0) continue; c.save(); c.globalAlpha *= Math.max(0, 1 - p / 1.2); ink(c, ellipse(x, y + 20, 80 + p * 260, 20 + p * 60, 24), 5, { closed: true, color: PAL.white, seed: 1180 + r }); c.restore(); } }
function wadeRipple(c, x, y, t) { for (let r = 0; r < 2; r++) { const p = ((t * 0.8 + r * 0.5) % 1); c.save(); c.globalAlpha *= 1 - p; ink(c, ellipse(x, y, 120 + p * 120, 18 + p * 18, 24), 4, { closed: true, color: PAL.white, seed: 1190 + r }); c.restore(); } }
