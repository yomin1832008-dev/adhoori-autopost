
// ---------------------------------------------------------------- engagement curve
const CURVE = [[0, .72], [3.4, .80], [5.8, .93], [7.2, .82], [7.84, .55], [11.4, .58], [14.7, .82], [16.8, .62], [18.0, .78], [19.2, .66], [21.3, .84], [23.5, .70], [24.0, .80], [27.9, .55],
  [30.8, .70], [33.6, .84], [34.4, .97], [35.6, .92], [37.2, .60], [40.0, .66], [42.5, .55], [44.0, .66], [45.1, .55], [49.5, .70], [52.2, .86], [53.2, .90], [54.1, .62], [57.6, .76], [59.0, .60], [DUR, .55]];
function intensity(t) { for (let i = 1; i < CURVE.length; i++) if (t <= CURVE[i][0]) { const [a, va] = CURVE[i - 1], [b, vb] = CURVE[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return .55; }

// ---------------------------------------------------------------- choreography (pure functions of t)
const ELDER_START = [300, BRIDGE_Y + 10], ELDER_EDGE = [BX0 - 120, BRIDGE_Y + 10], FORD_A = [rL(FORD_Y) - 160, FORD_Y + 20], FORD_B = [rcx(FORD_Y) - 120, FORD_Y + 40];
function elderAt(t) {
  if (t < T.bigIn) return { p: ELDER_START, walk: 0, flip: false };
  if (t < T.step) { const u = seg(t, T.bigIn, T.bigIn + 1.2); return { p: lerp2(ELDER_START, ELDER_EDGE, eio(u)), walk: ramp(u), flip: false }; }
  if (t < T.ford) { const lean = ss(seg(t, T.step - 0.1, T.step + 0.4)) * (1 - ss(seg(t, T.pull, T.pull + 0.5))); return { p: ELDER_EDGE, walk: 0, flip: false, lean }; }
  const u1 = seg(t, T.ford, T.ford + 1.4), u2 = seg(t, T.ford + 1.4, T.ford + 2.6);
  if (u2 <= 0) return { p: lerp2(ELDER_EDGE, FORD_A, eio(u1)), walk: ramp(u1), flip: true };
  return { p: lerp2(FORD_A, FORD_B, eio(u2)), walk: ramp(u2), flip: false, wade: true };
}
const YNG_START = [200, BRIDGE_Y + 10], YNG_EDGE = [BX0 - 100, BRIDGE_Y + 10], YNG_MID = [(BX0 + BX1) / 2 - 40, BRIDGE_Y + 6];
function youngAt(t) {
  if (t < T.young) return null;
  if (t < T.climb) { const u = seg(t, T.young, T.young + 1.5); return { p: lerp2(YNG_START, YNG_EDGE, eio(u)), walk: ramp(u) }; }
  if (t < T.crack) { const u = seg(t, T.climb, T.crack - 0.1); return { p: lerp2(YNG_EDGE, YNG_MID, eio(u)), walk: ramp(u) }; }
  const a = t - T.crack; if (a < 1.05) return { p: [YNG_MID[0] + 20 * a, YNG_MID[1] + 260 * a * a + 40 * a], walk: 0, fall: a, tilt: 0.35 * a };
  const s2 = seg(t, T.splash + 0.3, T.splash + 5.5); return { p: [lerp(YNG_MID[0] + 20, rR(1450) - 120, eio(s2)), 1440 + Math.sin(t * 3) * 6], walk: 0.6, swim: true };
}
function monkeyAt(t) { const u = seg(t, T.monkey - 0.8, T.monkey + 1.4); return { p: [lerp(BX0 - 300, BX1 + 160, u), BRIDGE_Y + 6], walk: u > 0 && u < 1 ? 1 : 0 }; }
function deerAt(t) { const u = seg(t, T.deer - 0.4, T.deer + 1.6); return { p: [lerp(BX0 - 380, BX1 + 330, u), BRIDGE_Y + 12], walk: u > 0 && u < 1 ? 1 : 0 }; }

function drawWorldAt(c, t) {
  riverBG(c, t); flow(c, t);
  const y = youngAt(t), onBridge = y && !y.fall && !y.swim && t > T.climb;
  const el = elderAt(t);
  const sagX = onBridge ? y.p[0] + 40 : (t > T.step && t < T.pull + 0.4 ? BX0 + PLW * 1.2 : null);
  const sagK = onBridge ? ss(seg(t, T.climb + 0.6, T.crack)) * 1.2 : ss(seg(t, T.step, T.creak)) * (1 - ss(seg(t, T.pull, T.pull + 0.4)));
  const crackK = t > T.creak && t < T.pull + 0.5 ? 1 : (t > T.crack - 0.3 ? 1 : 0);
  // animals behind the bridge rails first? deck sits under feet: draw deck, then walkers on it
  bridge(c, t, sagX, sagK, crackK, T.crack);
  const m = monkeyAt(t), d = deerAt(t), laughing = t > T.laugh && t < T.wazan;
  if (t > T.monkey - 0.8) monkey(c, m.p[0], m.p[1], 0.9, { t, walk: m.walk, ph: t * 10, laugh: laughing ? 1 : 0, flip: laughing, seed: 3 });
  if (t > T.deer - 0.4) deer(c, d.p[0], d.p[1], 0.75, { t, run: d.walk * 0.45, ph: t * 8, alert: 1, flip: laughing, happy: laughing ? 1 : 0, seed: 4 });
  if (laughing) { const p1 = monkeyAt(t).p; ink(c, [[p1[0] - 40, p1[1] - 170], [p1[0] - 20, p1[1] - 150]], 5, { seed: 1200 }); }
  // young elephant
  if (y) {
    if (y.swim) { elephant(c, y.p[0], y.p[1], 0.62, { t, col: YNG, walk: 0.6, ph: t * 6, wide: 1, cut: -130, seed: 7 }); c.save(); c.globalAlpha *= 0.75; plane(c, ellipse(y.p[0] + 20, y.p[1] - 80, 130, 26, 20), PAL.blue); c.restore(); wadeRipple(c, y.p[0] + 20, y.p[1] - 80, t); }
    else elephant(c, y.p[0], y.p[1], 0.62, { t, col: YNG, walk: y.walk, ph: t * 7, trunkUp: t > T.bhi - 0.2 && t < T.climb ? 0.8 : 0, wide: y.fall !== undefined ? 1 : 0, tilt: y.tilt || 0, happy: t > T.bhi && t < T.climb ? 1 : 0, seed: 7 });
  }
  splashBig(c, YNG_MID[0] + 40, 1440, t, T.splash);
  // the elder
  elephant(c, el.p[0], el.p[1], 1.0, { t, col: ELD, walk: el.walk, ph: t * 5, flip: el.flip, lean: el.lean || 0, wide: t > T.creak && t < T.pull + 1 ? 1 : 0, look: t > T.wazan && t < T.ford ? [0.4, 1] : [1, 0], seed: 1, cut: el.wade ? -40 : null });
  if (el.wade) { c.save(); c.globalAlpha *= 0.7; plane(c, ellipse(el.p[0] + 10, el.p[1] - 40, 220, 30, 24), PAL.tealL); c.restore(); wadeRipple(c, el.p[0] + 10, el.p[1] - 40, t); }
  // sign post at the bridge
  if (t > T.sign - 0.2) { const k = pop(t, T.sign - 0.1, 0.3); c.save(); c.translate(BX1 + 70, BRIDGE_Y - 170); c.scale(k, k); ink(c, [[0, 0], [0, 150]], 10, { color: '#6E4A30', seed: 1210, taper: false }); shape(c, rrect(-110, -60, 220, 80, 10), { fill: PAL.paper, line: 5, seed: 1211 }); text(c, 'HADD 500 kg', 0, -8, { font: '38px Slab', fill: PAL.coralD, align: 'center' }); c.restore(); }
}

// ---------------------------------------------------------------- overlays are steady: drawn after the camera, never shaken
let CAMNOW = [0, 0, 1];
const w2s = (x, y) => [W / 2 + (x - CAMNOW[0]) * CAMNOW[2], H / 2 + (y - CAMNOW[1]) * CAMNOW[2]];
const FLASH0 = T.climb + 1.0, FLASH1 = T.splash + 0.8;
const flashT = t => lerp(FLASH0, FLASH1, clamp((t - T.smash) / (T.world - 0.15 - T.smash)));
const FLASH_CRACK = T.smash + (T.world - 0.15 - T.smash) * (T.crack - FLASH0) / (FLASH1 - FLASH0);
function sHook(c, t) {
  if (t < T.smash) {
    const z = 1.0 + t * 0.03; c.save(); cam(c, ...clampW(1000, 1000, z), z); riverBG(c, 30); flow(c, t); bridge(c, t);
    monkey(c, BX1 + 160, BRIDGE_Y + 6, 0.9, { t, seed: 3 }); deer(c, BX1 + 330, BRIDGE_Y + 12, 0.75, { t, alert: 1, seed: 4 });
    const u = seg(t, 1.2, 3.6); elephant(c, lerp(BX0 - 120, BX0 - 380, eio(u)), BRIDGE_Y + 10, 1.0, { t, walk: ramp(u), ph: t * 5, flip: u > 0, seed: 1 });
    c.restore();
  } else {
    const tt = flashT(t), z = 1.15; c.save(); cam(c, ...clampW(1100, 1180, z), z); drawWorldAt(c, tt); c.restore();
    c.save(); const vg = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(30,39,66,0)'); vg.addColorStop(1, 'rgba(30,39,66,0.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();
  }
}
function oHook(c, t) {
  if (t < T.smash) bang(c, 'SIRF ISNE MANA KIYA?', 540, 380, pop(t, 1.2, 0.25), 66, PAL.mustardL, -0.04);
  else bang(c, 'KARAK!', 540, 460, pop(t, FLASH_CRACK, 0.18), 160, PAL.coral, -0.08, PAL.paper);
}
const CAMK = [
  [T.world, [1150, 1000, 0.95]], [11.9, [1250, 1050, 1.0]], [12.7, [850, 1060, 1.1]], [13.9, [800, 1040, 1.6]], [15.0, [810, 1050, 1.7]], [16.6, [1200, 1060, 1.0]], [18.8, [1200, 1060, 1.05]],
  [19.6, [820, 930, 2.2]], [21.9, [830, 930, 2.3]], [22.6, [960, 1060, 1.05]], [25.1, [980, 1080, 1.05]], [26.6, [760, 1700, 0.95]], [28.0, [900, 2080, 1.1]],
  [28.6, [820, 1080, 1.05]], [31.6, [840, 1080, 1.1]], [32.6, [1000, 1090, 1.05]], [34.3, [1080, 1120, 1.25]], [35.5, [1080, 1260, 1.1]], [37.1, [1150, 1300, 1.0]],
  [37.6, [1100, 1560, 0.72]], [44.3, [1100, 1600, 0.75]], [44.8, [FORD_B[0] + 160, FORD_B[1] - 250, 2.4]], [45.12, [FORD_B[0] + 190, FORD_B[1] - 250, 10]]
];
function sWorld(c, t) { let [cx, cy, z] = key(t, CAMK); [cx, cy] = clampW(cx, cy, z); CAMNOW = [cx, cy, z]; c.save(); cam(c, cx, cy, z); drawWorldAt(c, t); c.restore(); }
function oWorld(c, t) {
  if (t < T.bigIn) { tag(c, 'Nadi, purana pul', 60, 120, PAL.mustard, pop(t, T.world + 0.3), 38); const a = monkeyAt(t), b = deerAt(t); if (t > T.monkey + 0.4) chip(c, 'BANDAR 20 kg  ✓', 700, 300, pop(t, T.monkey + 0.4), PAL.teal, 44); if (t > T.deer + 0.8) chip(c, 'HIRAN 50 kg  ✓', 700, 420, pop(t, T.deer + 0.8), PAL.teal, 44); }
  if (t > T.creak - 0.1 && t < T.laugh) bang(c, 'CHARRR!', 540, 420, pop(t, T.creak - 0.1, 0.2), 110, PAL.mustardL, -0.06);
  if (t > T.laugh && t < T.wazan) { bang(c, 'HA HA!', 760, 420, pop(t, T.laugh + 0.1, 0.2), 96, PAL.mustardL, 0.08); if (t > T.darpok - 0.3) bubble(c, 'DARPOK!', 620, 680, pop(t, T.darpok - 0.3), 64, -40); }
  if (t > T.wazanW - 0.2 && t < T.sign) tag(c, 'Usne apna wazan dekha', 60, 120, PAL.coral, pop(t, T.wazanW - 0.2), 40);
  if (t > T.sign && t < T.young) { chip(c, 'PUL KI HADD: 500 kg', 540, 300, pop(t, T.sign + 0.1), PAL.mustardD, 46); if (t > T.kilo - 0.1) chip(c, 'HAATHI: 4,000 kg', 540, 420, pop(t, T.kilo - 0.1), PAL.coral, 52); if (t > T.ford + 0.3) tag(c, 'Lamba raasta, chhichhla paani', 60, 120, PAL.teal, pop(t, T.ford + 0.4), 36); }
  if (t > T.bhi - 0.1 && t < T.crack) bubble(c, 'SAB GAYE, MAIN BHI!', 560, 620, pop(t, T.bhi - 0.1), 50, -60);
  if (t > T.crack - 0.05 && t < T.why) bang(c, 'KARAK!', 540, 440, pop(t, T.crack - 0.05, 0.18), 160, PAL.coral, -0.08, PAL.paper);
  if (t > T.splash + 0.6 && t < T.why) tag(c, 'Bach gaya, par bheega', 60, 120, PAL.blue, pop(t, T.splash + 0.7), 38);
  if (t > T.why) {
    if (t < T.unka) { const k = pop(t, T.why + 0.2); if (k > 0) { c.save(); c.translate(540, 360); c.scale(k, k); shape(c, rrect(-430, -120, 860, 240, 40), { fill: PAL.white, line: 6, seed: 1550 }); text(c, 'SABSE KHATARNAK', 0, -22, { font: '72px Slab', fill: PAL.ink, align: 'center' }); text(c, 'RAASTA KAUNSA?', 0, 76, { font: '600 56px Jost', fill: PAL.coral, align: 'center', track: 2 }); c.restore(); } }
    else {
      [['BANDAR 20 kg', PAL.teal, true], ['HIRAN 50 kg', PAL.teal, true], ['HAATHI 4,000 kg', PAL.coral, false]].forEach(([s2, col, ok], i) => { const k = pop(t, T.unka + 0.2 + i * 0.4); chip(c, s2, 400, 280 + i * 120, k, col, 44); if (k > 0.9) { c.save(); c.translate(860, 280 + i * 120); c.scale(0.45, 0.45); if (ok) markOK(c, 0, 0, 1); else markX(c, 0, 0, 1); c.restore(); } });
      if (t > T.eknahi - 0.1) chip(c, 'WAZAN ALAG, RAASTA ALAG', 540, 680, pop(t, T.eknahi - 0.1, 0.22), PAL.coralD, 52);
    }
  }
}
function chip(c, str, x, y, k, col, size = 40) { if (k <= 0) return; const f = `${size}px Slab`, w = measure(c, str, f) + 60; x = clamp(x, w / 2 + 24, W - w / 2 - 24); c.save(); c.translate(x, y); c.scale(k, k); shape(c, rrect(-w / 2, -size * 0.9, w, size * 1.5, 18), { fill: col, line: 5, seed: str.length + 1240 }); text(c, str, 0, size * 0.22, { font: f, fill: PAL.paper, align: 'center' }); c.restore(); TB(y - size, y + size * 0.6); }
function markX(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); ink(c, [[-60, -60], [60, 60]], 24, { color: PAL.coral, seed: 680, taper: false }); ink(c, [[60, -60], [-60, 60]], 24, { color: PAL.coral, seed: 681, taper: false }); c.restore(); }
function markOK(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); ink(c, spline([[-70, 0], [-20, 50], [80, -70]], false, 8), 24, { color: PAL.teal, seed: 682 }); c.restore(); }

// ---------------------------------------------------------------- real life: the instalment phone
const phoneSmall = (shiny) => (c, h) => { c.save(); c.translate(h[0] + 6, h[1] - 40); c.rotate(-0.1); shape(c, rrect(-26, -46, 52, 92, 10), { fill: shiny ? PAL.coral : PAL.ink, line: 3.5, seed: 1630 }); plane(c, rrect(-20, -38, 40, 74, 6), shiny ? PAL.mustardL : PAL.tealL); if (shiny) sparkle(c, 20, -40, 12 + 4 * Math.sin(NOW * 6), { fill: PAL.white }); c.restore(); };
function sLife(c, t) {
  const part = t < T.dost ? 0 : 1;
  let [cx, cy, z] = part === 0 ? key(t, [[T.life, [540, 1100, 2.4]], [T.life + 0.7, [540, 1080, 1.04]], [T.months, [540, 1100, 1.1]], [T.dost, [540, 1120, 1.16]]]) : key(t, [[T.dost, [540, 1100, 1.08]], [DUR, [540, 1090, 1.15]]]);
  [cx, cy] = clampO(cx, cy, z);
  c.save(); cam(c, cx, cy, z); c.drawImage(bg('office', W, H, paintOffice), 0, 0);
  if (part === 0) {
    const sad = t > T.chhooti - 0.2;
    person(c, 330, 1680, 0.84, { t, shirt: PAL.mustard, look: sad ? [0, 0.4] : [1, 0], mouth: sad ? 'open' : 'smile', brows: sad ? 1 : 0, aR: [40, -270], hold: phoneSmall(true), seed: 7 });
    person(c, 760, 1680, 0.84, { t, shirt: PAL.teal, hair: PAL.brown, look: [-1, 0], mouth: 'smile', aR: [40, -270], hold: phoneSmall(true), seed: 8 });
  } else person(c, 540, 1680, 0.9, { t, shirt: PAL.blueL, look: [0.3, 0.2], mouth: t > T.aazaad - 0.2 ? 'smile' : 'flat', aR: [40, -270], hold: phoneSmall(false), seed: 9 });
  c.restore();
}
function oLife(c, t) {
  tag(c, 'Real life', 60, 120, PAL.teal, pop(t, T.life + 0.5));
  if (t < T.dost) {
    if (t > T.dekha - 0.2 && t < T.dugni) { chip(c, 'NAYA PHONE: 12 QISTEIN', 540, 420, pop(t, T.dekha - 0.2), PAL.coral, 46); tag(c, 'Colleague ki dekha dekhi', 60, 230, PAL.mustard, pop(t, T.dekha)); }
    if (t > T.dugni - 0.1 && t < T.months) { const k = pop(t, T.dugni - 0.1); c.save(); c.translate(540, 520); c.scale(k, k); shape(c, rrect(-400, -230, 800, 420, 30), { fill: PAL.white, line: 6, seed: 1700 }); text(c, 'SALARY', 0, -160, { font: '600 40px Jost', fill: PAL.ink, align: 'center', track: 3 });
      const g1 = ss(seg(t, T.dugni + 0.2, T.dugni + 0.8)), g2 = ss(seg(t, T.dugni + 0.5, T.dugni + 1.1)); shape(c, rect(-260, 140 - 300 * g1, 160, 300 * g1), { fill: PAL.teal, line: 4, seed: 1701 }); shape(c, rect(100, 140 - 150 * g2, 160, 150 * g2), { fill: PAL.mustard, line: 4, seed: 1702 });
      text(c, 'Colleague', -180, 180, { font: '600 30px Jost', fill: PAL.ink, align: 'center' }); text(c, 'Ladka', 180, 180, { font: '600 30px Jost', fill: PAL.ink, align: 'center' }); if (g1 > 0.9) text(c, '2x', -180, 100 - 300 * g1, { font: '56px Slab', fill: PAL.teal, align: 'center' }); c.restore(); TB(290, 710); }
    if (t > T.months - 0.1) { tag(c, '3 mahine baad', 60, 230, PAL.coral, pop(t, T.months)); if (t > T.chhooti - 0.1) stamp(c, 'QIST MISS', 600, 560, pop(t, T.chhooti - 0.1, 0.2), PAL.coral, -0.08, 66); if (t > T.udhaar - 0.1) stamp(c, 'UDHAAR', 540, 900, pop(t, T.udhaar - 0.1, 0.2), PAL.coralD, 0.06, 84); }
  } else {
    if (t < T.aazaad) { chip(c, 'APNI SALARY, APNA PHONE', 540, 420, pop(t, T.dost + 0.4), PAL.teal, 46); tag(c, 'Uska dost', 60, 230, PAL.mustard, pop(t, T.dost + 0.2)); }
    else stamp(c, 'AAZAAD', 540, 520, pop(t, T.aazaad, 0.22), PAL.teal, -0.06, 110);
  }
}
function sEnd(c, t) { plane(c, rect(0, 0, W, H), '#1E2742', { grain: 0.3 }); rays(c, 540, 760, 28, 1600, PAL.teal, { alpha: 0.16, rot: t * 0.08 }); const k0 = pop(t, T.end + 0.05, 0.45); elephant(c, 470, 1070, 1.1 * k0, { t, happy: 1, trunkUp: 0.7, seed: 2 }); }
function oEnd(c, t) {
  const k1 = pop(t, T.end + 0.2), k2 = pop(t, T.end + 0.5);
  c.save(); c.translate(540, 1300); c.scale(k1, k1); text(c, 'ADHOORI', 0, 0, { font: '130px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); text(c, 'KAHANIYAN', 0, 140, { font: '110px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); c.restore();
  const pb = 1 + 0.04 * Math.sin(t * 6); c.save(); c.translate(540, 1580); c.scale(k2 * pb, k2 * pb); shape(c, rrect(-250, -62, 500, 124, 62), { fill: PAL.coral, line: 6, seed: 450 }); text(c, 'FOLLOW KARO', 0, 22, { font: '600 60px Jost', fill: PAL.paper, align: 'center', track: 3 }); c.restore();
}

// ---------------------------------------------------------------- timeline
const SHAKES = [[FLASH_CRACK, 22], [T.creak, 10], [T.crack, 26], [T.udhaar, 12]];
function shake(t) { let dx = 0, dy = 0; for (const [t0, a] of SHAKES) { const k = seg(t, t0, t0 + 0.5); if (k > 0 && k < 1) { const e = (1 - k) * a; dx += Math.sin(t * 90) * e; dy += Math.cos(t * 77) * e; } } return [dx, dy]; }
const PUNCH = [2.2, 14.7, 18.0, 21.3, 24.0, 34.4, 39.5, 44.0, 50.5, 53.2, 58.2];
function punch(t) { let z = 1; for (const p of PUNCH) { const a = t - p; if (a > -0.06 && a < 0.7) z += 0.075 * (a < 0 ? (a + 0.06) / 0.06 : Math.exp(-a * 5)); } return z; }
const SC = [[0, sHook, oHook], [T.world, sWorld, oWorld], [T.life, sLife, oLife], [T.end, sEnd, oEnd]];
const TR = [[T.world, 'v', -1], [T.life, 'z', 1], [T.dost, 'h', -1], [T.end, 'h', -1]];
const TRD = 0.17;
