// ---------------------------------------------------------------- the mohalla wall world (1500 x 2700). wall above, tiled floor below
const WX = 1500, WY0 = 0, WH = 2700, FLOOR = 2190, CATY = 2400;
const TUBE = [750, 620], CRACK = [1118, 1405], WIN = [200, 1040, 360, 420];
const BG = {};
function bg(name, w, h, paint) { if (!BG[name]) { const o = new OffscreenCanvas(w, h), x = o.getContext('2d'); setClock(0); paint(x, w, h); BG[name] = o; } return BG[name]; }
const WALLC = { night: '#C8B08A', day: '#F1DDB8' };
const paintWall = mood => (x) => {
  const w = WX, night = mood === 'night';
  plane(x, rect(0, 0, w, FLOOR), WALLC[mood], { grain: 0.4 });
  // old plaster patches and stains
  for (let k = 0; k < 18; k++) { const px = hr(k + 1) * w, py = 120 + hr(k + 2) * (FLOOR - 300); plane(x, xform(spline(CLOUD, true, 8), px, py, hr(k) * 3, 50 + 60 * hr(k + 3), 30 + 40 * hr(k + 4)), k % 3 ? PAL.paperDD : PAL.paper, { alpha: 0.35 }); }
  for (let k = 0; k < 5; k++) { const px = 120 + hr(k + 40) * (w - 240), py = 300 + hr(k + 41) * 1500; ink(x, [[px, py], [px + 30, py + 40], [px + 18, py + 90], [px + 44, py + 130]], 3, { color: PAL.inkSoft, seed: 1800 + k, alpha: 0.35 }); }
  // window with grill (night sky / morning sky behind)
  const [wx, wy, ww, wh] = WIN;
  shape(x, rrect(wx - 26, wy - 26, ww + 52, wh + 52, 10), { fill: PAL.brownL, line: 6, seed: 1810 });
  shape(x, rect(wx, wy, ww, wh), { fill: night ? '#26335A' : PAL.blueL, line: 5, seed: 1811 });
  if (night) { plane(x, ellipse(wx + 260, wy + 110, 46, 46, 30), PAL.mustardL); plane(x, ellipse(wx + 280, wy + 96, 40, 40, 30), '#26335A'); for (let k = 0; k < 9; k++) sparkle(x, wx + 30 + hr(k + 60) * (ww - 60), wy + 30 + hr(k + 61) * (wh - 160), 7 + 5 * hr(k), { fill: PAL.white }); }
  else { plane(x, xform(spline(CLOUD, true, 8), wx + 120, wy + 120, 0, 70, 40), PAL.white, { alpha: 0.85 }); plane(x, rect(wx, wy + wh - 140, ww, 140), PAL.avocadoL, { alpha: 0.8 }); }
  plane(x, rect(wx, wy + wh - 120, ww, 120), night ? '#1C2442' : PAL.avocado, { alpha: 0.9 });
  for (let k = 1; k < 6; k++) ink(x, [[wx + k * ww / 6, wy], [wx + k * ww / 6, wy + wh]], 7, { color: PAL.ink, seed: 1812 + k, taper: false });
  ink(x, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 7, { color: PAL.ink, seed: 1819, taper: false });
  shape(x, rrect(wx - 50, wy + wh + 20, ww + 100, 44, 8), { fill: PAL.paperDD, line: 5, seed: 1820 });
  // tube-light batten + wiring to the switchboard
  ink(x, [[TUBE[0] + 230, TUBE[1]], [1260, TUBE[1]], [1260, 900]], 5, { color: PAL.ink, seed: 1830, taper: false });
  shape(x, rrect(1200, 900, 120, 170, 12), { fill: PAL.white, line: 5, seed: 1831 });
  for (let k = 0; k < 3; k++) shape(x, rrect(1218 + k * 32, 940, 22, 40, 5), { fill: k === 1 ? PAL.coral : PAL.paperD, line: 3, seed: 1832 + k });
  shape(x, rrect(1225, 1005, 70, 44, 8), { fill: PAL.paperD, line: 3, seed: 1836 });
  shape(x, rrect(TUBE[0] - 250, TUBE[1] - 26, 500, 40, 14), { fill: PAL.chrome, line: 5, seed: 1837 });
  // calendar on a nail
  ink(x, [[1180, 1640], [1180, 1652]], 6, { seed: 1840, taper: false });
  shape(x, rrect(1100, 1660, 160, 210, 8), { fill: PAL.white, line: 5, seed: 1841 }); plane(x, rect(1110, 1670, 140, 60), PAL.coral);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) plane(x, rect(1116 + q * 27, 1748 + r * 28, 16, 14), PAL.paperDD);
  // the crack (daraar): a jagged split in the old plaster, dark inside, wide enough for a small lizard
  const CK = [[0, -78], [14, -50], [6, -24], [22, 4], [10, 30], [18, 62], [2, 86], [-10, 58], [-4, 30], [-20, 2], [-6, -26], [-14, -54]].map(([px, py]) => [CRACK[0] + px, CRACK[1] + py]);
  shape(x, CK, { fill: '#2A2230', line: 5, seed: 1850 });
  for (const br of [[[0, -78], [-18, -110], [-10, -140], [-34, -170]], [[18, 62], [44, 84], [40, 110], [70, 140]], [[22, 4], [52, -6], [70, 14]], [[-20, 2], [-52, 12], [-66, -6]]]) ink(x, br.map(([px, py]) => [CRACK[0] + px, CRACK[1] + py]), 4, { color: PAL.ink, seed: 1851 + br[1][0] });
  plane(x, S(CK.map(([px, py]) => [CRACK[0] + (px - CRACK[0]) * 1.6, CRACK[1] + (py - CRACK[1]) * 1.15]), 4), PAL.paperDD, { alpha: 0.35 });
  // skirting + tiled floor
  plane(x, rect(0, FLOOR - 40, w, 40), PAL.brownL, { grain: 0.3 }); ink(x, [[0, FLOOR - 40], [w, FLOOR - 40]], 5, { seed: 1860, taper: false });
  plane(x, rect(0, FLOOR, w, WH - FLOOR), night ? '#A98C6A' : PAL.kraftL, { grain: 0.35 });
  for (let k = 0; k < 6; k++) ink(x, [[0, FLOOR + k * k * 22 + 20], [w, FLOOR + k * k * 22 + 20]], 3, { color: PAL.brown, seed: 1861 + k, alpha: 0.5, taper: false });
  for (let k = -6; k < 14; k++) ink(x, [[750 + k * 110, FLOOR], [750 + k * 260, WH]], 3, { color: PAL.brown, seed: 1870 + k, alpha: 0.5, taper: false });
  // potted plant + a slipper on the floor (scale props)
  shape(x, S([[1290, 2330], [1440, 2330], [1420, 2470], [1310, 2470]], 4), { fill: PAL.coral, line: 5, seed: 1890 });
  for (let k = 0; k < 6; k++) shape(x, xform(S([[0, 0], [16, -60], [0, -140], [-16, -60]], 6), 1365 + (k - 2.5) * 22, 2330, (k - 2.5) * 0.28), { fill: k % 2 ? PAL.avocado : PAL.avocadoD, line: 4, seed: 1891 + k });
  shape(x, rrect(120, 2560, 150, 56, 26), { fill: PAL.teal, line: 4, seed: 1898 }); ink(x, [[160, 2575], [190, 2600], [220, 2575]], 6, { color: PAL.tealD, seed: 1899 });
  // night: the tube light is the only light; everything far from it sinks into blue
  if (night) { const gr = x.createRadialGradient(TUBE[0], TUBE[1] + 150, 120, TUBE[0], TUBE[1] + 500, 1700); gr.addColorStop(0, 'rgba(24,30,58,0)'); gr.addColorStop(0.45, 'rgba(24,30,58,0.38)'); gr.addColorStop(1, 'rgba(24,30,58,0.8)'); x.fillStyle = gr; x.fillRect(0, 0, w, WH); }
  else { x.save(); x.globalAlpha = 0.18; x.fillStyle = PAL.mustardL; x.beginPath(); x.moveTo(wx, wy + wh); x.lineTo(wx + ww, wy + wh); x.lineTo(wx + ww + 420, FLOOR + 300); x.lineTo(wx + 260, FLOOR + 300); x.fill(); x.restore(); }
};
const CLOUD = [[-1, -0.1], [-0.6, -0.55], [0.1, -0.45], [0.35, -0.15], [0.8, -0.45], [1.05, 0.05], [0.6, 0.5], [-0.4, 0.5]];
function wall(c, mood, a = 1) { if (a <= 0.003) return; const img = bg('w_' + mood, WX, WH, paintWall(mood)); c.save(); c.globalAlpha *= a; c.drawImage(img, 0, WY0); c.restore(); }
const MOODS = [[0, 'night'], [T.morning, 'day'], [T.night2, 'night'], [T.regrow, 'day']];
const moodAt = t => { let i = 0; for (let k = 0; k < MOODS.length; k++) if (t >= MOODS[k][0]) i = k; return i; };
function wallBG(c, t) { const i = moodAt(t); wall(c, MOODS[i][1]); if (i > 0) { const a = 1 - clamp((t - MOODS[i][0]) / 0.9); if (a > 0) wall(c, MOODS[i - 1][1], ss(a)); } }
// tube-light power: 1 on, 0 off. it stutters before the blackout on night two
function power(t) {
  if (MOODS[moodAt(t)][1] === 'day') return 0;
  if (t > T.dark - 0.5 && t < T.after) { if (t > T.dark) return t > T.after - 0.25 ? (Math.sin(t * 90) > 0 ? 1 : 0.1) : 0.04; return Math.sin(t * 70) > 0.2 ? 1 : 0.25; }
  return 1;
}
function tubeGlow(c, t) {
  const p = power(t); if (MOODS[moodAt(t)][1] === 'day') { shape(c, rrect(TUBE[0] - 230, TUBE[1] - 12, 460, 22, 10), { fill: PAL.white, line: 4, seed: 1900 }); return; }
  c.save(); c.globalAlpha *= 0.8 * p * (0.95 + 0.05 * Math.sin(t * 40)); const gr = c.createRadialGradient(TUBE[0], TUBE[1], 20, TUBE[0], TUBE[1], 620); gr.addColorStop(0, 'rgba(255,252,225,0.9)'); gr.addColorStop(1, 'rgba(255,252,225,0)'); c.fillStyle = gr; c.fillRect(TUBE[0] - 700, TUBE[1] - 700, 1400, 1400); c.restore();
  shape(c, rrect(TUBE[0] - 230, TUBE[1] - 12, 460, 22, 10), { fill: p > 0.5 ? '#FFFDF0' : PAL.chromeD, line: 4, seed: 1900 });
}
function darkness(c, t) { const p = power(t); if (p >= 0.99 || MOODS[moodAt(t)][1] === 'day') return; c.save(); c.fillStyle = `rgba(14,16,32,${0.9 * (1 - p)})`; c.fillRect(-200, -200, WX + 400, WH + 400); c.restore(); }
function moths(c, t, extra = null) {
  if (MOODS[moodAt(t)][1] === 'day') return;
  for (let k = 0; k < 6; k++) { const a = t * (1.6 + k * 0.3) + k * 1.7, mx = TUBE[0] + Math.cos(a) * (180 + 50 * hr(k)), my = TUBE[1] + 40 + Math.sin(a * 1.3) * 70; moth(c, mx, my, t, k); }
  if (extra) moth(c, extra[0], extra[1], t, 9);
}
function moth(c, x, y, t, k) { const f = Math.abs(Math.sin(t * 30 + k)); c.save(); c.translate(x, y); for (const sd of [-1, 1]) shape(c, xform(ellipse(14, 0, 16, 10 * (0.4 + f), 10), 0, 0, sd > 0 ? -0.3 : Math.PI + 0.3), { fill: PAL.white, line: 2.5, seed: 1910 + k }); shape(c, ellipse(0, 0, 4, 9, 8), { fill: PAL.inkSoft, line: 0, seed: 1916 }); c.restore(); }
const clampW = (cx, cy, z) => [clamp(cx, 540 / z + 4, WX - 540 / z - 4), clamp(cy, WY0 + 960 / z + 4, WY0 + WH - 960 / z - 4)];
const clampO = (cx, cy, z) => [clamp(cx, 540 / z + 6, 1080 - 540 / z - 6), clamp(cy, 960 / z + 6, 1920 - 960 / z - 6)];
function cam(c, cx, cy, z) { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy); }

// ---------------------------------------------------------------- the lizard, top view on the wall. a = heading (0 = nose up)
const HERO = { body: PAL.mustard, dark: PAL.mustardD, belly: PAL.mustardL, spot: PAL.brownL };
const LAMBU = { body: PAL.avocado, dark: PAL.avocadoD, belly: PAL.avocadoL, spot: PAL.tealD };
function taper(pts, w0, w1) { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (pts.length - 1)) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return [...L, ...R.reverse()]; }
// tail chain from (x0,y0) heading ang (local, 0 = pointing down / backwards), len px
function tailPts(len, t, wig = 0.25, f = 2.2, seed = 0, curl = 0) { const n = 14, pts = [[0, 0]]; let ang = 0, x = 0, y = 0; for (let i = 1; i <= n; i++) { const u = i / n; ang += (Math.sin(t * TAU * f * 0.5 - u * 4 + seed) * wig + curl) * u * 0.55; x += Math.sin(ang) * len / n; y += Math.cos(ang) * len / n; pts.push([x, y]); } return pts; }
function lizard(c, x, y, s, o = {}) {
  const { t = 0, a = 0, walk = 0, ph = 0, col = HERO, tail = 1, wig = 0.25, look = 0, mouth = 0, wide = 0, seed = 0, pull = 0, scrab = 0, happy = 0, regrowK = 1 } = o;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const sway = Math.sin(ph) * 0.12 * walk + scrab * Math.sin(t * 30) * 0.1, br = 1 + 0.035 * Math.sin(t * 3.3 + seed);
  // legs: splayed, diagonal pairs move together while walking
  const legs = [[-1, -34, 1], [1, -34, -1], [-1, 42, -1], [1, 42, 1]];
  for (const [sd, ly, pair] of legs) {
    const sw = (Math.sin(ph) * walk + Math.sin(t * 28 + ly) * scrab) * pair * 26, hip = [sd * 22, ly];
    const foot = [sd * 70, ly + (ly < 0 ? -26 : 34) + sw], knee = [sd * 64, ly + (ly < 0 ? 6 : 4) + sw * 0.3];
    tube(c, [hip, knee, foot], 11, col.dark, 1960 + ly + sd);
    for (let q = -1; q <= 1; q++) ink(c, [foot, [foot[0] + sd * 12 * Math.cos(q * 0.7), foot[1] + (ly < 0 ? -14 : 14) + q * 8]], 5, { color: col.dark, seed: 1970 + q, taper: false });
  }
  // tail (len scales with tail; a stump draws a short blunt cone)
  const TL = 230 * tail * regrowK;
  if (TL > 6) {
    c.save(); c.translate(0, 58); c.rotate(-sway * 1.5);
    const tp = tailPts(TL + pull * 40, t, wig, 2.0, seed, 0);
    shape(c, taper(tp, 26, TL > 60 ? 4 : 18), { fill: col.body, line: 4.5, seed: 1980 + seed, shade: regrowK < 1 ? [{ pts: taper(tp.slice(Math.floor(tp.length * 0.25)), 18, 4), color: col.dark, alpha: 0.5 }] : null });
    for (let i = 2; i < tp.length - 2; i += 3) shape(c, ellipse(tp[i][0], tp[i][1], 5, 4, 8), { fill: col.spot, line: 0, seed: 1990 + i });
    c.restore();
  }
  // body + head
  c.save(); c.rotate(sway); c.scale(br, 1);
  shape(c, ellipse(0, 8, 34, 64, 30), { fill: col.body, line: 5, seed: 2000 + seed, shade: [{ pts: ellipse(0, 10, 14, 44, 20), color: col.belly, alpha: 0.6 }] });
  for (let i = 0; i < 5; i++) shape(c, ellipse((i % 2 ? 12 : -12), -26 + i * 16, 6, 5, 8), { fill: col.spot, line: 0, seed: 2005 + i });
  c.restore();
  c.save(); c.translate(0, -56); c.rotate(look + sway * 0.6 + wob(t, 0.3, 0.04, seed));
  shape(c, S([[0, -54], [26, -30], [30, 0], [0, 12], [-30, 0], [-26, -30]], 8), { fill: col.body, line: 5, seed: 2010 + seed });
  for (const sd of [-1, 1]) {
    const er = 12 + 4 * wide; shape(c, ellipse(sd * 24, -18, er, er, 14), { fill: PAL.white, line: 3.5, seed: 2011 + sd });
    if (happy > 0.5) ink(c, spline([[sd * 24 - 9, -16], [sd * 24, -24], [sd * 24 + 9, -16]], false, 6), 4, { seed: 2013 });
    else if (blink(t, seed) > 0.7) ink(c, [[sd * 24 - 9, -18], [sd * 24 + 9, -18]], 4, { seed: 2014, taper: false });
    else { c.fillStyle = PAL.ink; c.beginPath(); c.arc(sd * 24 + sd * 3, -22, 5 + 2 * wide, 0, TAU); c.fill(); }
  }
  if (mouth > 0) shape(c, S([[-14, -44], [14, -44], [0, -44 + 16 * mouth]], 4), { fill: PAL.coralD, line: 3, seed: 2015 });
  c.restore(); c.restore();
}
// a dropped tail that keeps thrashing (energy fades slowly)
function freeTail(c, x, y, ang, len, t, energy, col = HERO) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const tp = tailPts(len, t * (1 + 3 * energy), 0.25 + 0.9 * energy, 3.5, 3, Math.sin(t * 9) * 0.25 * energy);
  shape(c, taper(tp, 24, 4), { fill: col.body, line: 4.5, seed: 2030 });
  for (let i = 2; i < tp.length - 2; i += 3) shape(c, ellipse(tp[i][0], tp[i][1], 5, 4, 8), { fill: col.spot, line: 0, seed: 2031 + i });
  ink(c, [[-12, 0], [12, 0]], 5, { color: PAL.coralD, seed: 2040, taper: false });
  c.restore();
  if (energy > 0.3) for (let k = 0; k < 3; k++) { const q = (t * 3 + k / 3) % 1; c.save(); c.globalAlpha *= (1 - q) * energy; ink(c, [[x + Math.cos(ang + k * 2) * (30 + 40 * q), y + Math.sin(ang + k * 2) * (30 + 40 * q)], [x + Math.cos(ang + k * 2) * (50 + 50 * q), y + Math.sin(ang + k * 2) * (50 + 50 * q)]], 4, { color: PAL.ink, seed: 2041 + k, taper: false }); c.restore(); }
}

// ---------------------------------------------------------------- the cat, side view (faces right; flip for left). r = rear-up 0..1, paw = front paw lift 0..1
const CATC = { body: PAL.blueD, dark: '#45607F', belly: PAL.blueL };
function leg2(a, b, l1, l2, bendSign) { const d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), (l1 + l2) * 0.999), ux = (b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), uy = (b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca) * bendSign; return [a, [a[0] + l1 * (ux * ca - uy * sa), a[1] + l1 * (uy * ca + ux * sa)], [a[0] + ux * d, a[1] + uy * d]]; }
const CHIP_ = [-70, -118];
function catGeom(r, paw, pawOff = [0, 0]) {
  const R = -r * 1.2, cs = Math.cos(R), sn = Math.sin(R), B = ([px, py]) => [CHIP_[0] + px * cs - py * sn, CHIP_[1] + px * sn + py * cs];
  const shoulder = B([150, -6]), standPaw = [150, 0], reachPaw = B([330, -24]);
  const p = lerp2(standPaw, reachPaw, ss(paw)); return { B, R, shoulder, paw: [p[0] + pawOff[0], p[1] + pawOff[1]], head: B([210, -66]) };
}
// world position of the near front paw for a cat at (x,y), scale s
const catPaw = (x, y, s, r, paw, flip = false, pawOff = [0, 0]) => { const g2 = catGeom(r, paw, pawOff); return [x + (flip ? -1 : 1) * g2.paw[0] * s, y + g2.paw[1] * s]; };
function cat(c, x, y, s, o = {}) {
  const { t = 0, r = 0, paw = 0, flip = false, walk = 0, ph = 0, look = [1, 0], mouth = 0, wide = 0, crouch = 0, hold = null, pawOff = [0, 0], seed = 0, lick = 0, squint = 0 } = o;
  const G2 = catGeom(r, paw, pawOff), { B, R } = G2;
  c.save(); c.translate(x, y + crouch * 30); c.scale(flip ? -s : s, s * (1 - 0.12 * crouch));
  // hind legs (planted; stepping when walking)
  const hind = sg => { const st = Math.sin(ph + sg) * walk; return leg2(CHIP_, [-60 + st * 40 - sg * 20, -Math.max(0, Math.cos(ph + sg)) * walk * 22], 70, 70, 1); };
  const frontStand = sg => { const st = Math.sin(ph + sg + Math.PI) * walk; return [150 + st * 40 + sg * 16, -Math.max(0, Math.cos(ph + sg + Math.PI)) * walk * 22]; };
  const farFoot = paw > 0.01 ? lerp2(frontStand(1), lerp2(G2.paw, [G2.paw[0] - 30, G2.paw[1] + 24], 1), ss(paw) * 0.85) : frontStand(1);
  tube(c, hind(1), 20, CATC.dark, 2100); tube(c, leg2(G2.shoulder, farFoot, 70, 70, 1), 18, CATC.dark, 2101);
  // tail: swishing S-curve from the rump
  const ta = Math.sin(t * 2.2 + seed) * 0.5, tb = B([-30, -10]);
  ink(c, spline([tb, [tb[0] - 70, tb[1] - 20 + 30 * ta], [tb[0] - 110, tb[1] - 90 - 20 * ta], [tb[0] - 80 + 30 * ta, tb[1] - 160]], false, 10), 22, { color: PAL.ink, seed: 2102 }); ink(c, spline([tb, [tb[0] - 70, tb[1] - 20 + 30 * ta], [tb[0] - 110, tb[1] - 90 - 20 * ta], [tb[0] - 80 + 30 * ta, tb[1] - 160]], false, 10), 14, { color: CATC.body, seed: 2103 });
  // body
  c.save(); c.translate(CHIP_[0], CHIP_[1]); c.rotate(R); c.scale(1, 1 + 0.03 * Math.sin(t * 2.6 + seed));
  shape(c, ellipse(80, -22, 118, 56, 30), { fill: CATC.body, line: 5.5, seed: 2104, shade: [{ pts: ellipse(96, 4, 70, 22, 20), color: CATC.belly, alpha: 0.7 }] });
  for (let k = 0; k < 3; k++) ink(c, [[20 + k * 40, -70], [30 + k * 40, -40]], 6, { color: CATC.dark, seed: 2105 + k, taper: false });
  c.restore();
  tube(c, hind(-1), 22, CATC.body, 2108);
  // head: stays near level, tilts toward what it looks at
  c.save(); c.translate(...G2.head); c.rotate(-R * 0.7 + Math.atan2(look[1], Math.abs(look[0]) + 0.6) * 0.5 + wob(t, 0.3, 0.03, seed));
  for (const sd of [-1, 1]) shape(c, [[sd * 22 - 18, -32], [sd * 30, -76 + Math.sin(t * 5 + sd) * 3 * (1 - wide)], [sd * 38 + 12, -26]], { fill: CATC.body, line: 4.5, seed: 2110 + sd });
  shape(c, ellipse(0, 0, 54, 46, 28), { fill: CATC.body, line: 5, seed: 2112 });
  shape(c, ellipse(30, 16, 28, 20, 16), { fill: CATC.belly, line: 3.5, seed: 2113 });
  for (const sd of [-1, 1]) { const ex = 6 + sd * 20, er = 11 + 4 * wide; shape(c, ellipse(ex, -10, er, er * (1 - 0.5 * squint), 14), { fill: PAL.mustardL, line: 3.5, seed: 2114 + sd }); if (blink(t, seed + 2) < 0.7) { c.fillStyle = PAL.ink; c.beginPath(); c.ellipse(ex + look[0] * 4, -10 + look[1] * 4, 2.5 + 3 * wide, er * 0.75 * (1 - 0.5 * squint), 0, 0, TAU); c.fill(); } }
  shape(c, [[44, 6], [56, 6], [50, 14]], { fill: PAL.pinkD, line: 2.5, seed: 2117 });
  for (const dy of [-4, 6]) ink(c, [[56, 14 + dy * 0.2], [96, 8 + dy]], 3, { color: PAL.ink, seed: 2118 + dy, alpha: 0.8 });
  if (mouth > 0) shape(c, S([[34, 24], [58, 24], [46, 24 + 18 * mouth]], 4), { fill: PAL.coralD, line: 3, seed: 2120 });
  if (lick > 0) shape(c, ellipse(56, 28 + 4 * lick, 8, 6 * lick + 2, 10), { fill: PAL.pink, line: 2.5, seed: 2121 });
  c.restore();
  // near front leg (and what the paw holds)
  const nearFoot = paw > 0.01 ? G2.paw : lerp2(frontStand(-1), G2.paw, 0);
  tube(c, leg2(G2.shoulder, nearFoot, 72, 72, 1), 20, CATC.body, 2122);
  if (hold) hold(c, nearFoot);
  shape(c, ellipse(nearFoot[0], nearFoot[1], 18, 14, 12), { fill: CATC.belly, line: 4, seed: 2123 });
  c.restore();
}
