// ---------------------------------------------------------------- helpers
function cam(c, cx, cy, z) { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy); }
const clampO = (cx, cy, z) => [clamp(cx, 540 / z + 4, 1080 - 540 / z - 4), clamp(cy, 960 / z + 4, 1920 - 960 / z - 4)];
function chip(c, str, x, y, k, col, size = 40) { if (k <= 0) return; const f = `${size}px Slab`, w = measure(c, str, f) + 60; x = clamp(x, w / 2 + 24, W - w / 2 - 24); c.save(); c.translate(x, y); c.scale(k, k); shape(c, rrect(-w / 2, -size * 0.9, w, size * 1.5, 18), { fill: col, line: 5, seed: str.length + 1240 }); text(c, str, 0, size * 0.22, { font: f, fill: PAL.paper, align: 'center' }); c.restore(); TB(y - size, y + size * 0.6); }

// ---------------------------------------------------------------- engagement curve
const CURVE = [[0, .72], [2.5, .92], [4.6, .72], [5.2, .5], [8.6, .56], [9.5, .72], [12.0, .84], [12.6, .62], [15.8, .66], [16.6, .78], [19.7, .7], [21.0, .92], [22.5, .84], [23.8, .52], [26.9, .6], [28.7, .66], [30.9, .84], [31.9, .62], [35.0, .78], [36.5, .94], [37.4, .62], [DUR, .55]];
function intensity(t) { for (let i = 1; i < CURVE.length; i++) if (t <= CURVE[i][0]) { const [a, va] = CURVE[i - 1], [b, vb] = CURVE[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return .55; }

// ---------------------------------------------------------------- choreography (pure functions of t)
const RIMY = POTY - 380 * POTS, RIMX = POTX - 10;
const P_ST = 0.7, T_ST = 8.7;
function youngAt(t) {
  if (t < 4.8) return { x: 400, y: POTY, droop: 1, head: 0.35, beak: 0.2 };
  if (t < T.drop) { // perched on the rim, tries to drink
    const dip = 1.05 * ss(seg(t, 5.9, 6.4)) * (1 - ss(seg(t, 6.8, 7.2))), look = Math.sin(t * 1.4) * 0.15;
    return { x: RIMX, y: RIMY, head: dip + (1 - dip) * look, beak: 0.5 + 0.5 * Math.sin(t * 7), droop: t > 7.4 ? 0.5 : 0 };
  }
  if (t < 12.35) {
    const k = Math.floor((t - T_ST) / P_ST), u = ((t - T_ST) % P_ST) / P_ST;
    if (k > 4) return { x: RIMX, y: RIMY, head: 0, beak: 0, laugh: 1 };
    if (u < 0.17) return { x: PILEX + 40, y: POTY, stone: u > 0.08, head: 0.5 * (u > 0.04 && u < 0.1 ? 1 : 0) };
    if (u < 0.6) { const q = (u - 0.17) / 0.43, e = eio(q); return { x: lerp(PILEX + 40, RIMX, e), y: lerp(POTY, RIMY, e) - Math.sin(Math.PI * q) * 140, stone: q < 0.98, flap: Math.abs(Math.sin(t * 30)), tilt: -0.18 * Math.sin(Math.PI * q), beak: 0.2 }; }
    if (u < 0.78) return { x: RIMX, y: RIMY, head: 0.4, beak: 0.7 };
    const q = (u - 0.78) / 0.22, e = eio(q); return { x: lerp(RIMX, PILEX + 40, e), y: lerp(RIMY, POTY, e) - Math.sin(Math.PI * q) * 70, flap: Math.abs(Math.sin(t * 30)), tilt: 0.12 };
  }
  if (t < T.days) return { x: RIMX, y: RIMY, laugh: 1, head: 0 };
  if (t < T.old) { const dip = Math.max(0, Math.sin((t - 12.63) / 0.55 * TAU - 1)) ** 2; return { x: RIMX, y: RIMY, head: dip * 1.05, beak: dip * 0.5 }; }
  if (t < 19.8) { const dip = 1.1 * ss(seg(t, 18.9, 19.3)); return { x: RIMX, y: RIMY, head: dip * 0.9 + (1 - dip) * (-0.15 + 0.1 * Math.sin(t * 2)), droop: 0.2 * dip }; }
  if (t < 21.2) return { x: RIMX, y: RIMY, head: 1.2, droop: 0.4 + 0.6 * ss(seg(t, 20.2, 21.1)) };
  if (t < 21.9) { const u = eio(seg(t, 21.2, 21.9)); return { x: lerp(RIMX, 470, u), y: lerp(RIMY, POTY, u * u), droop: 1, head: 0.3, tilt: 0.3 * Math.sin(Math.PI * u), flap: Math.sin(Math.PI * u) * 0.7 }; }
  return { x: 470, y: POTY, droop: 1, head: 0.35, beak: 0.2 };
}
function oldAt(t) {
  if (t < T.old) return null;
  if (t < 17.6) { const u = seg(t, T.old, 17.6); return { x: lerp(-140, 280, eio(u)), y: POTY, walk: ramp(u), ph: t * 9 }; }
  if (t < 22.9) return { x: 280, y: POTY, head: 0.1 * Math.sin(t * 1.6) - (t > 20.6 ? 0.2 : 0) };
  const u = seg(t, 22.9, 23.8); return { x: lerp(280, 1250, eio(u)), y: POTY - eio(u) * 600, flap: Math.abs(Math.sin(t * 26)), tilt: -0.3 * u };
}

function drawYard(c, t, ov = null) {
  yardBG(c); motes(c, t, 'rgba(255,248,220,0.35)', 12);
  const st = ov || potState(t), y = youngAt(t), o = oldAt(t);
  if (o) crow(c, o.x, o.y, 1.0, { t, grey: true, cane: !o.flap, walk: o.walk || 0, ph: o.ph || 0, flap: o.flap || 0, head: o.head || 0, tilt: o.tilt || 0, seed: 5, beak: t > 17.5 && t < 19.4 ? 0.6 * Math.abs(Math.sin(t * 9)) : 0 });
  if (!ov) matka(c, POTX, POTY, POTS, st, t); else matka(c, POTX, POTY, POTS, st, t);
  if (!ov && y) crow(c, y.x, y.y, 0.95, { t, droop: y.droop || 0, head: y.head || 0, beak: y.beak || 0, stone: y.stone, flap: y.flap || 0, tilt: y.tilt || 0, laugh: y.laugh || 0, seed: 1 });
  // falling stones + splash
  if (!ov) for (let k = 0; k < 5; k++) { const d = T_ST + P_ST * k + P_ST * 0.6, a = t - d; if (a > 0 && a < 0.2) { const lv = POTY - (potState(d + 0.2).stone * 11 * 30 + 20) * POTS; stoneAt(c, RIMX, lerp(RIMY, lv, (a / 0.2) ** 1.6), 20, k); } else if (a >= 0.2 && a < 0.7) { const p = (a - 0.2) / 0.5, lv = POTY - (potState(d + 0.2).stone * 11 * 30 + 20) * POTS; c.save(); c.globalAlpha *= 1 - p; for (let j = 0; j < 5; j++) { const ang = -Math.PI * (0.2 + 0.6 * hr(j + k)); shape(c, ellipse(RIMX + Math.cos(ang) * 120 * p, lv + Math.sin(ang) * 140 * p + 220 * p * p, 7, 9, 10), { fill: PAL.white, line: 2.5, seed: 2600 + j }); } c.restore(); } }
}
const YCAM = [[0, [620, 1190, 1.4]], [2.6, [640, 1170, 1.5]], [4.7, [640, 1170, 1.52]], [4.9, [700, 1130, 1.45]], [8.5, [700, 1150, 1.5]], [8.8, [470, 1200, 1.05]], [12.2, [520, 1200, 1.1]], [12.7, [700, 1130, 1.55]], [16.0, [700, 1140, 1.6]], [16.5, [480, 1230, 1.15]], [19.6, [500, 1230, 1.2]], [20.1, [680, 1130, 1.55]], [21.3, [660, 1190, 1.5]], [22.8, [520, 1240, 1.15]], [23.8, [560, 1000, 1.0]]];
function sYard(c, t) { let [cx, cy, z] = key(t, YCAM); [cx, cy] = clampO(cx, cy, z); c.save(); cam(c, cx, cy, z); drawYard(c, t); c.restore(); if (t < 2.4) { c.save(); const vg = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(30,39,66,0)'); vg.addColorStop(1, 'rgba(30,39,66,0.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore(); } }
function oYard(c, t) {
  if (t < 4.75) { bang(c, 'PATTHAR!', 540, 420, pop(t, -0.2, 0.3), 150, PAL.coral, -0.06, PAL.paper); chip(c, 'PAANI = ZERO', 540, 590, pop(t, 2.7), PAL.coralD, 54); }
  else if (t < T.drop) { tag(c, 'Garmi, matka, thoda paani', 60, 120, PAL.mustard, pop(t, 5.0), 40); if (t > 6.6) chip(c, 'CHONCH NAHI PAHUNCHI', 540, 330, pop(t, 6.6), PAL.coralD, 46); }
  else if (t < T.days) { if (t > 8.8 && t < 11.0) bang(c, 'KANKAR!', 540, 330, pop(t, 8.8, 0.2), 130, PAL.mustardL, -0.05); if (t > 11.0) { chip(c, 'PAANI UPAR  ✓', 540, 330, pop(t, 11.0), PAL.teal, 52); bang(c, 'WAAH WAAH!', 540, 500, pop(t, 11.3, 0.2), 100, PAL.coral, 0.05, PAL.paper); } }
  else if (t < T.old) { tag(c, 'Roz ka jugaad', 60, 120, PAL.teal, pop(t, 12.7), 40); const d = Math.min(5, Math.floor((t - 12.7) / 0.55)); if (t > 12.7) chip(c, `DIN ${d + 1}:  KANKAR +`, 540, 330, pop(t, 12.7 + d * 0.55, 0.15), d === 5 ? PAL.coralD : PAL.teal, 56); }
  else if (t < T.dry) { tag(c, 'Buddha kauwa', 60, 120, PAL.mustard, pop(t, T.old + 0.1), 40); bubble(c, 'KAL KYA KAREGA?', 440, 1000, pop(t, 17.9, 0.2), 52, -30); }
  else if (t < T.river) { tag(c, 'Chhe din baad', 60, 120, PAL.coral, pop(t, T.dry + 0.1), 40); if (t < 21.9) bang(c, 'PAANI: ZERO', 540, 400, pop(t, 20.2, 0.2), 120, PAL.coral, -0.05, PAL.paper); if (t > 22.0) stamp(c, 'KHAALI', 540, 520, pop(t, 22.0, 0.2), PAL.coralD, -0.07, 100); }
}
// ---------------------------------------------------------------- the river trip
function oldFly(t) {
  if (t < 26.0) { const u = seg(t, T.river, 26.0); return { x: lerp(-40, 640, eio(u)), y: lerp(560, 1560, eio(u)) - Math.sin(Math.PI * u) * 120, flap: Math.abs(Math.sin(t * 24)), tilt: 0.1 + 0.25 * u, air: 0 }; }
  const dip = Math.max(0, Math.sin((t - 26.3) * 4.2)); return { x: 660, y: 1640, head: 1.0 * (t > 26.3 ? dip : 0) + 0.1, beak: dip * 0.6 };
}
function sRiver(c, t) {
  const o = oldFly(t); const cx = t < 26 ? 560 : 640, cy = t < 26 ? 1100 : 1400, z = t < 26 ? 1.0 : 1.5 + 0.1 * seg(t, 26.5, 28.5);
  c.save(); cam(c, cx, cy, z); riverBGdraw(c, t); crow(c, o.x, o.y, t < 26 ? 1.6 : 1.15, { t, grey: true, flap: o.flap || 0, tilt: o.tilt || 0, head: o.head || 0, beak: o.beak || 0, seed: 5 }); c.restore();
  if (t > 26.5) { c.save(); c.globalAlpha *= 0.8; for (let r = 0; r < 2; r++) { const p = ((t * 0.9 + r * 0.5) % 1); c.globalAlpha = 0.7 * (1 - p); ink(c, ellipse(540 + 100 * (r ? 0.3 : 0), 1530, 60 + p * 90, 12 + p * 20, 20), 4, { closed: true, color: PAL.white, seed: 2700 + r }); } c.restore(); }
}
function oRiver(c, t) {
  tag(c, 'Roz subah, door nadi', 60, 120, PAL.teal, pop(t, T.river + 0.1), 40);
  if (t > 24.8) chip(c, 'NADI: 2 KM DOOR', 540, 330, pop(t, 24.8), PAL.mustardD, 50);
  if (t > 26.9) chip(c, 'THAKAAN ✓   PYAS ✗', 540, 470, pop(t, 26.9), PAL.teal, 50);
}
// ---------------------------------------------------------------- why: the stones eat tomorrow's space
function sWhy(c, t) {
  const u = ss(seg(t, 28.9, 30.9)); const st = { stone: u, water: lerp(0.62, 0.0, ss(seg(t, 30.3, 31.5))) };
  c.save(); cam(c, 540, 1120, 1.0); yardBG(c); c.restore();
  c.save(); c.fillStyle = 'rgba(30,39,66,0.55)'; c.fillRect(0, 0, W, H); c.restore();
  matka(c, 540, 1500, 2.05, st, t);
  if (t > 28.9 && t < 30.3) for (let k = 0; k < 3; k++) { const a = (t - 28.9 - k * 0.45); if (a < 0 || a > 0.8) continue; stoneAt(c, 540 + (k - 1) * 40, lerp(500, 1250, (a / 0.8) ** 1.5), 26, k); }
}
function oWhy(c, t) {
  chip(c, 'KANKAR = AAJ KA PAANI', 540, 330, pop(t, 28.85), PAL.teal, 52);
  if (t > 30.3) chip(c, 'KAL KI JAGAH = GAYAB', 540, 450, pop(t, 30.3), PAL.coralD, 52);
  if (t > 31.1) stamp(c, 'JAGAH KHATAM', 540, 640, pop(t, 31.1, 0.2), PAL.coral, -0.06, 78);
}
// ---------------------------------------------------------------- real life: bill paid with a new loan
const cardIn = (col) => (c, h) => { c.save(); c.translate(h[0] + 10, h[1] - 30); c.rotate(-0.15); shape(c, rrect(-42, -28, 84, 56, 8), { fill: col, line: 3.5, seed: 2800 }); ink(c, [[-42, -10], [42, -10]], 6, { color: PAL.ink, seed: 2801, taper: false }); c.restore(); };
function sLife(c, t) {
  const z = 1.05 + 0.06 * seg(t, T.life, T.end); c.save(); cam(c, 540, 1050 + 20, z);
  c.drawImage(bgc('office', x => paintOffice(x, W, H)), 0, 0, W, H);
  const sad = t > 34.0;
  person(c, 400, 1680, 0.9, { t, shirt: PAL.mustard, look: sad ? [0, 0.4] : [1, 0], mouth: sad ? 'open' : 'smile', brows: sad ? 1 : 0, aR: [40, -270], hold: cardIn(t < 33.6 ? PAL.coral : PAL.teal), seed: 7 });
  if (t > 35.0) matka(c, 830, 1690, 0.62, { stone: ss(seg(t, 35.2, 36.4)), water: 0 }, t);
  c.restore();
}
function oLife(c, t) {
  tag(c, 'Real life', 60, 120, PAL.teal, pop(t, T.life + 0.2), 40);
  if (t > 32.3) chip(c, 'CARD KA BILL', 540, 330, pop(t, 32.3), PAL.coral, 52);
  if (t > 33.8) chip(c, 'NAYA LOAN  +', 540, 450, pop(t, 33.8), PAL.teal, 52);
  if (t > 34.9) stamp(c, 'UDHAAR', 540, 800, pop(t, 34.9, 0.2), PAL.coralD, -0.07, 80);
  if (t > 36.4) bang(c, 'PATTHAR!', 700, 1200, pop(t, 36.4, 0.2), 96, PAL.coral, 0.05, PAL.paper);
}
// ---------------------------------------------------------------- end card: loops back to the opening image
function sEnd(c, t) { c.save(); cam(c, 620, 1190, 1.4); drawYard(c, 3.0, null); c.restore(); c.save(); c.fillStyle = 'rgba(30,39,66,0.62)'; c.fillRect(0, 0, W, H); c.restore(); }
function oEnd(c, t) {
  const k1 = pop(t, T.end + 0.05), k2 = pop(t, T.end + 0.35);
  c.save(); c.translate(540, 720); c.scale(k1, k1); text(c, 'ADHOORI', 0, 0, { font: '130px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); text(c, 'KAHANIYAN', 0, 140, { font: '110px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); c.restore();
  chip(c, 'KANKAR ya NADI? Comment karo', 540, 975, pop(t, T.end + 0.2), PAL.teal, 44);
  const pb = 1 + 0.04 * Math.sin(t * 6); c.save(); c.translate(540, 1100); c.scale(k2 * pb, k2 * pb); shape(c, rrect(-250, -62, 500, 124, 62), { fill: PAL.coral, line: 6, seed: 450 }); text(c, 'FOLLOW KARO', 0, 22, { font: '600 60px Jost', fill: PAL.paper, align: 'center', track: 3 }); c.restore();
}
// ---------------------------------------------------------------- timeline
const SHAKES = [[2.5, 16], [21.8, 16], [36.4, 12]];
function shake(t) { let dx = 0, dy = 0; for (const [t0, a] of SHAKES) { const k = seg(t, t0, t0 + 0.4); if (k > 0 && k < 1) { const e = (1 - k) * a; dx += Math.sin(t * 90) * e; dy += Math.cos(t * 77) * e; } } return [dx, dy]; }
const PUNCH = [1.6, 9.12, 11.92, 17.9, 20.2, 22.0, 31.1, 36.4];
function punch(t) { let z = 1; for (const p of PUNCH) { const a = t - p; if (a > -0.06 && a < 0.7) z += 0.07 * (a < 0 ? (a + 0.06) / 0.06 : Math.exp(-a * 5)); } return z; }
const SC = [[0, sYard, oYard], [4.8, sYard, oYard], [T.river, sRiver, oRiver], [T.why, sWhy, oWhy], [T.life, sLife, oLife], [T.end, sEnd, oEnd]];
const TR = [[4.8, 'z', 1], [T.river, 'h', -1], [T.why, 'z', 1], [T.life, 'v', -1], [T.end, 'h', -1]];
const TRD = 0.17;
