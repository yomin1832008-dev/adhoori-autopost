// ---------------------------------------------------------------- engagement curve
const CURVE = [[0, .72], [1.15, .86], [3.43, .93], [5.57, .95], [6.6, .8], [7.03, .5], [11.2, .56], [14.14, .64], [15.0, .62], [16.06, .82], [16.6, .9], [18.2, .92], [19.0, .78], [20.57, .95], [21.75, .76],
  [24.5, .88], [25.57, .45], [26.64, .58], [28.7, .55], [30.54, .88], [32.7, .9], [34.8, .86], [35.95, .98], [36.79, .62], [38.78, .7], [39.98, .45], [41.98, .6], [42.67, .55], [45.3, .66], [46.7, .8],
  [47.55, .52], [50.0, .62], [51.4, .72], [53.2, .55], [55.5, .68], [57.3, .76], [59.54, .92], [61.29, .6], [DUR, .55]];
function intensity(t) { for (let i = 1; i < CURVE.length; i++) if (t <= CURVE[i][0]) { const [a, va] = CURVE[i - 1], [b, vb] = CURVE[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return .55; }

// ---------------------------------------------------------------- choreography (pure functions of t)
const HS = 0.55, LS = 0.62, CS = 1.25, LTAIL = 1.5;
const GRAB = catGeom(1, 1);
const tipOff = (tail, s) => (58 + 230 * tail * 0.9) * s;
const HOME_H = [960, 1150], HOME_L = [620, 1000];
const ATT = [950, CATY + GRAB.paw[1] * CS - tipOff(1, HS)], L_ATT = [560, CATY + GRAB.paw[1] * CS - tipOff(LTAIL, LS)];
const ESC0 = [ATT[0] + 10, ATT[1] - 70];
const MORN_H = [1030, 1270], NIGHT_H = [1010, 1300], REG_H = [800, 1150], MORN_L = [760, 1180];
const angTo = (p, q) => Math.atan2(q[0] - p[0], -(q[1] - p[1]));
function heroAt(t) {
  const d = { p: HOME_H, a: 0.3 + 0.12 * Math.sin(t * 0.7), walk: 0, tail: 1, rk: 1, pull: 0, scrab: 0, look: 0, wide: 0, alpha: 1, mouth: 0, happy: 0 };
  if (t < 14.7) { if (t > T.two - 0.2 && t < T.two + 0.6) d.look = 0.5 * Math.sin(seg(t, T.two - 0.2, T.two + 0.6) * Math.PI); return d; }
  if (t < 15.75) { const u = seg(t, 14.7, 15.75); return { ...d, p: lerp2(HOME_H, ATT, eio(u)), a: lerp(0.3, Math.PI, ss(u * 4)), walk: ramp(u) }; }
  if (t < T.grab) { const u = seg(t, 15.85, 16.3); return { ...d, p: ATT, a: lerp(Math.PI, TAU, eio(u)), mouth: t < 15.9 ? 0.8 : 0 }; }
  if (t < T.chhod) { const fr = t > T.socha; return { ...d, p: ATT, a: 0, pull: fr ? 0.6 : 0.5 + 0.5 * Math.sin(t * 7), scrab: fr ? 0 : 1, wide: 1, look: fr ? 0.5 * ss(seg(t, T.socha, T.socha + 0.6)) * (1 - ss(seg(t, T.chhod - 0.3, T.chhod))) * Math.PI / 2 : 0 }; }
  if (t < 21.9) { const u = seg(t, T.chhod, T.chhod + 0.35); return { ...d, p: lerp2([ATT[0], ATT[1] - 0.6 * 40 * HS], ESC0, eo(u)), a: 0, rk: 0.1, wide: 1 }; }
  if (t < 24.9) { const u = seg(t, 21.9, T.crack); const v = seg(t, T.crack, T.crack + 0.45); return { ...d, p: lerp2(ESC0, CRACK, eio(u)), a: angTo(ESC0, CRACK) * ss(seg(t, 21.9, 22.2)), walk: ramp(u), rk: 0.1, alpha: 1 - v, sc: 1 - 0.4 * v }; }
  if (t < T.morning) return { ...d, alpha: 0 };
  if (t < T.night2) return { ...d, p: MORN_H, a: -0.5, rk: 0.1, look: -0.4 };
  if (t < T.regrow) return { ...d, p: NIGHT_H, a: -2.3, rk: 0.1, wide: t > T.grab2 ? 1 : 0 };
  const g2 = ss(seg(t, 40.5, T.ug)); return { ...d, p: REG_H, a: 0.2 + 0.1 * Math.sin(t * 0.8), rk: lerp(0.1, 0.78, g2), happy: t > T.ug ? 1 : 0 };
}
function lambuAt(t) {
  const d = { p: HOME_L, a: -0.2 + 0.1 * Math.sin(t * 0.6 + 1), walk: 0, wig: 0.25, pull: 0, scrab: 0, wide: 0, mouth: 0, happy: 0, show: true, look: 0 };
  if (t < T.morning) { if (t > T.lambu && t < T.raat) return { ...d, wig: 0.5, happy: t > T.naaz ? 1 : 0, look: 0.2 * Math.sin(t * 2) }; if (t > T.grab && t < T.chhod + 1.5) return { ...d, wide: 1 }; return d; }
  if (t < T.night2) { const lg = t > T.hansa && t < T.night2 - 0.2; return { ...d, p: MORN_L, a: 1.2, wig: 0.55, happy: lg ? 1 : 0, mouth: lg ? 0.5 + 0.5 * Math.abs(Math.sin(t * 11)) : 0 }; }
  if (t < 29.6) { const u = seg(t, 28.75, 29.6); return { ...d, p: lerp2(HOME_L, L_ATT, eio(u)), a: lerp(-0.2, Math.PI, ss(u * 4)), walk: ramp(u) }; }
  if (t < T.grab2) { const u = seg(t, 29.65, 30.0); return { ...d, p: L_ATT, a: lerp(Math.PI, TAU, eio(u)), mouth: t < 29.7 ? 0.8 : 0 }; }
  if (t < T.dark) { const shout = (t > T.meri1 - 0.1 && t < T.meri1 + 0.5) || (t > T.meri2 - 0.1 && t < T.meri2 + 0.5) || (t > T.chilla && t < T.chilla + 0.6); return { ...d, p: L_ATT, a: 0, wig: 0.03, pull: 0.5 + 0.5 * Math.sin(t * 8), scrab: 1, wide: 1, mouth: shout ? 1 : 0.3 }; }
  return { ...d, show: false };
}
// cat x for a pin: paw lands on the tail tip of a lizard at p
const catXFor = (tip, flip) => tip[0] - (flip ? -1 : 1) * GRAB.paw[0] * CS;
function catAt(t) {
  const d = { show: false, p: [0, CATY], r: 0, paw: 0, flip: true, walk: 0, crouch: 0, look: [1, 0], lick: 0, mouth: 0, squint: 0, wide: 0 };
  if (t > 14.9 && t < T.morning) {
    const xg = catXFor([ATT[0], ATT[1] + tipOff(1, HS)], true);
    if (t < 15.8) { const u = seg(t, 14.9, 15.8); return { ...d, show: true, p: [lerp(1700, 1180, eio(u)), CATY], walk: ramp(u), look: [1, -0.6] }; }
    if (t < T.jump) return { ...d, show: true, p: [1180, CATY], crouch: ss(seg(t, 15.8, 15.95)), look: [1, -1], squint: 1 };
    if (t < T.chhod) { const u = seg(t, T.jump, 16.55); return { ...d, show: true, p: [lerp(1180, xg, eio(u)), CATY - 40 * Math.sin(u * Math.PI)], r: eio(u), paw: eio(u), crouch: 1 - ss(u * 3), look: [1, -1], mouth: t > T.grab && t < T.grab + 0.4 ? 1 : 0 }; }
    if (t < 21.3) { const u = seg(t, T.chhod + 0.1, 21.3); return { ...d, show: true, p: [lerp(xg, xg + 60, u), CATY], r: lerp(1, 0.15, eio(u)), paw: lerp(1, 0.3, eio(u)), look: [0.6, 1], wide: 1 }; }
    return { ...d, show: true, p: [xg + 60, CATY], r: lerp(0.15, 0.3, ss(seg(t, 21.3, 21.8))), paw: lerp(0.3, 0.55, ss(seg(t, 21.3, 21.8))) + 0.12 * Math.sin(t * 5) * ss(seg(t, 21.5, 22)), look: [0.9, 0.2] };
  }
  if (t > 28.8 && t < T.after) {
    const xg = catXFor([L_ATT[0], L_ATT[1] + tipOff(LTAIL, LS)], false);
    if (t < 29.7) { const u = seg(t, 28.8, 29.7); return { ...d, show: true, flip: false, p: [lerp(-250, 300, eio(u)), CATY], walk: ramp(u), look: [1, -0.6] }; }
    if (t < 30.05) return { ...d, show: true, flip: false, p: [300, CATY], crouch: ss(seg(t, 29.7, 29.85)), look: [1, -1], squint: 1 };
    const u = seg(t, 30.05, 30.5); return { ...d, show: true, flip: false, p: [lerp(300, xg, eio(u)), CATY - 40 * Math.sin(u * Math.PI)], r: eio(u), paw: eio(u), crouch: 1 - ss(u * 3), look: [1, -1], squint: t > T.chilla ? 1 : 0 };
  }
  if (t >= T.after && t < 39.0) { const u = seg(t, 37.0, 39.0); return { ...d, show: true, flip: false, p: [lerp(480, 1750, u), CATY], walk: u > 0 && u < 1 ? 1 : 0, lick: t < 37.3 ? 0.5 + 0.5 * Math.sin(t * 14) : 0, look: [1, 0.2], squint: 1 }; }
  return d;
}
const tailHeld = t => t > T.chhod && t < T.morning;
function drawWorldAt(c, t) {
  wallBG(c, t); tubeGlow(c, t);
  let lure = null; if (t > 14.6 && t < 15.85) lure = lerp2([ATT[0] + 60, ATT[1] - 400], [ATT[0], ATT[1] - 90], ss(seg(t, 14.6, 15.8))); if (t > 28.6 && t < 29.7) lure = lerp2([L_ATT[0] - 40, L_ATT[1] - 420], [L_ATT[0], L_ATT[1] - 100], ss(seg(t, 28.6, 29.65)));
  moths(c, t, lure);
  const h = heroAt(t), l = lambuAt(t), k = catAt(t);
  if (l.show) lizard(c, l.p[0], l.p[1] - l.pull * 40 * LS, LS, { t, a: l.a, walk: l.walk, ph: t * 16, col: LAMBU, tail: LTAIL, wig: l.wig, pull: l.pull, scrab: l.scrab, wide: l.wide, mouth: l.mouth, happy: l.happy, look: l.look, seed: 2 });
  if (h.alpha > 0.01) { c.save(); c.globalAlpha *= h.alpha; lizard(c, h.p[0], h.p[1] - h.pull * 40 * HS, HS * (h.sc || 1), { t, a: h.a, walk: h.walk, ph: t * 18, col: HERO, tail: 1, regrowK: h.rk, wig: h.pull ? 0.03 : 0.25, pull: h.pull, scrab: h.scrab, wide: h.wide, look: h.look, mouth: h.mouth, happy: h.happy, seed: 1 }); c.restore(); }
  if (h.rk > 0.1 && h.rk < 0.77 && t > 40.5) for (let q = 0; q < 3; q++) { const pp = (t * 1.5 + q / 3) % 1; sparkle(c, REG_H[0] + Math.sin(q * 2.3) * 60, REG_H[1] + 60 + pp * 120, 14 * (1 - pp), { fill: PAL.white }); }
  if (k.show) {
    const pw = catPaw(k.p[0], k.p[1], CS, k.r, k.paw, k.flip);
    cat(c, k.p[0], k.p[1], CS, { t, r: k.r, paw: k.paw, flip: k.flip, walk: k.walk, ph: t * 9, crouch: k.crouch, look: k.look, lick: k.lick, mouth: k.mouth, wide: k.wide, squint: k.squint, seed: 5,
      hold: tailHeld(t) ? (cc, hp) => freeTail(cc, hp[0], hp[1], Math.PI * 0.5 + 0.3 * Math.sin(t * 2.3), 200 * HS / CS, t, lerp(1, 0.5, seg(t, 21.5, 25.5)), HERO) : null });
  }
  darkness(c, t);
}

// ---------------------------------------------------------------- overlays are steady: drawn after the camera, never shaken
let CAMNOW = [0, 0, 1];
const w2s = (x, y) => [W / 2 + (x - CAMNOW[0]) * CAMNOW[2], H / 2 + (y - CAMNOW[1]) * CAMNOW[2]];
// flash-forward: the hook replays the escape from night one, compressed
const HMAP = [[0, 15.55], [1.0, 16.5], [1.6, 17.4], [2.15, 20.45], [3.3, 21.2], [4.4, 23.6], [6.4, 24.7], [7.1, 24.85]];
const hookT = t => { for (let i = 1; i < HMAP.length; i++) if (t <= HMAP[i][0]) { const [a, va] = HMAP[i - 1], [b, vb] = HMAP[i]; return lerp(va, vb, (t - a) / (b - a)); } return 24.85; };
const HOOKCAM = [[0, [1050, 1950, 1.5]], [1.0, [1010, 1880, 1.45]], [2.0, [980, 1860, 1.6]], [3.3, [1000, 1950, 1.25]], [4.6, [1050, 1650, 1.25]], [5.6, [1110, 1450, 1.9]], [7.0, [1110, 1440, 2.0]]];
function sHook(c, t) {
  const tt = hookT(t); let [cx, cy, z] = key(t, HOOKCAM); [cx, cy] = clampW(cx, cy, z); CAMNOW = [cx, cy, z];
  c.save(); cam(c, cx, cy, z); drawWorldAt(c, tt); c.restore();
  c.save(); const vg = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(30,39,66,0)'); vg.addColorStop(1, 'rgba(30,39,66,0.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();
}
function oHook(c, t) {
  if (t < 2.4) bang(c, 'PAKDI!', 540, 420, pop(t, 0.95, 0.2), 150, PAL.coral, -0.06, PAL.paper);
  else if (t < 4.9) bang(c, 'SIRF POONCH?!', 540, 420, pop(t, T.reveal - 0.1, 0.22), 104, PAL.mustardL, 0.04);
  else stamp(c, 'KHUD!', 540, 460, pop(t, T.khud - 0.1, 0.2), PAL.coral, -0.1, 120);
}
const CAMS = [
  [T.world, [[T.world, [750, 1150, 0.8]], [9.5, [770, 1100, 0.92]], [10.2, [790, 1080, 1.25]], [11.1, [800, 1080, 1.3]], [11.7, [620, 1060, 2.0]], [14.5, [625, 1070, 2.2]], [15.1, [880, 1420, 1.0]], [15.9, [960, 1800, 1.05]],
    [16.4, [960, 1860, 1.2]], [18.0, [955, 1840, 1.35]], [18.6, [952, 1760, 1.6]], [19.4, [950, 1720, 2.5]], [20.5, [950, 1725, 2.7]], [20.9, [990, 1880, 1.3]], [22.0, [1000, 1840, 1.05]], [24.2, [1060, 1560, 1.1]], [24.9, [1110, 1440, 1.9]]]],
  [T.morning, [[T.morning, [900, 1260, 1.15]], [T.hansa, [880, 1240, 1.3]], [T.night2, [870, 1240, 1.4]]]],
  [T.night2, [[T.night2, [650, 1400, 0.95]], [29.6, [580, 1750, 1.0]], [30.3, [540, 1840, 1.1]], [30.9, [560, 1820, 1.3]], [32.6, [560, 1720, 1.55]], [35.6, [565, 1730, 1.8]], [T.after, [760, 1500, 0.9]], [38.5, [940, 1440, 1.1]], [39.4, [1060, 1380, 1.4]]]],
  [T.regrow, [[T.regrow, [800, 1180, 1.7]], [T.ug, [800, 1200, 2.0]], [T.why, [780, 1050, 0.95]], [T.life, [770, 1000, 1.05]]]]
];
function sWorld(c, t) { let K = CAMS[0][1]; for (const [t0, k] of CAMS) if (t >= t0) K = k; let [cx, cy, z] = key(t, K); [cx, cy] = clampW(cx, cy, z); CAMNOW = [cx, cy, z]; c.save(); cam(c, cx, cy, z); drawWorldAt(c, t); c.restore(); }
function nameTag(c, str, wp, k, col) { if (k <= 0) return; const [sx, sy] = w2s(wp[0], wp[1]); chip(c, str, sx, clamp(sy - 170, 260, 1200), k, col, 40); }
function oWorld(c, t) {
  if (t < T.morning) {
    if (t < T.raat) tag(c, 'Mohalle ki deewar', 60, 120, PAL.mustard, pop(t, T.world + 0.3), 38);
    if (t > T.two && t < T.lambu - 0.1) { nameTag(c, 'CHHOTI', heroAt(t).p, pop(t, T.two + 0.1), PAL.mustardD); nameTag(c, 'LAMBU', lambuAt(t).p, pop(t, T.two + 0.35), PAL.avocadoD); }
    if (t > T.lambu && t < T.raat) { chip(c, 'LAMBU: SABSE LAMBI POONCH', 540, 300, pop(t, T.lambu + 0.4), PAL.avocadoD, 44); if (t > T.naaz - 0.1) chip(c, 'POONCH = SHAAN', 540, 420, pop(t, T.naaz - 0.1), PAL.mustardD, 50); }
    if (t > T.raat && t < T.socha) { tag(c, 'Ek raat', 60, 120, PAL.blue, pop(t, T.raat + 0.1), 38); if (t > T.jump && t < T.daboch - 0.2) bang(c, 'CHHALAANG!', 540, 440, pop(t, T.jump + 0.05, 0.2), 110, PAL.mustardL, -0.05); if (t > T.daboch - 0.2) bang(c, 'DABOCH!', 540, 440, pop(t, T.daboch - 0.2, 0.2), 130, PAL.coral, 0.05, PAL.paper); }
    if (t > T.socha && t < T.tadap) {
      const k = pop(t, T.socha + 0.15); if (k > 0 && t < T.chhod - 0.05) { c.save(); c.translate(540, 380); c.scale(k, k); shape(c, rrect(-420, -130, 840, 260, 40), { fill: PAL.white, line: 6, seed: 1550 }); text(c, 'EK PAL...', 0, -40, { font: '600 44px Jost', fill: PAL.inkSoft, align: 'center', track: 3 }); text(c, 'POONCH YA JAAN?', 0, 62, { font: '76px Slab', fill: PAL.ink, align: 'center' }); c.restore(); TB(250, 510); }
      if (t > T.chhod - 0.05) stamp(c, 'POONCH CHHODI', 540, 680, pop(t, T.chhod - 0.05, 0.2), PAL.coral, -0.07, 74);
    }
    if (t > T.tadap && t < T.morning) { tag(c, 'Tadapti poonch = billi ka dhyaan bhatka', 40, 120, PAL.coral, pop(t, T.tadap + 0.2), 32); if (t > T.crack + 0.2) bang(c, 'GAAYAB!', 540, 440, pop(t, T.crack + 0.25, 0.2), 140, PAL.mustardL, -0.05); }
  } else if (t < T.night2) {
    tag(c, 'Agli subah', 60, 120, PAL.mustard, pop(t, T.morning + 0.2), 38);
    if (t > T.hansa - 0.1) bang(c, 'HA HA!', 540, 360, pop(t, T.hansa, 0.2), 110, PAL.mustardL, 0.06);
    if (t > T.bina - 0.1) bubble(c, 'BINA POONCH KI!', 540, 640, pop(t, T.bina - 0.1), 56, -80);
  } else if (t < T.regrow) {
    if (t < T.after) {
      tag(c, 'Agli raat', 60, 120, PAL.blue, pop(t, T.night2 + 0.2), 38);
      if (t > T.grab2 - 0.1 && t < T.chilla) bang(c, 'PAKDA!', 540, 440, pop(t, T.grab2 - 0.05, 0.2), 140, PAL.coral, -0.05, PAL.paper);
      if (t > T.chilla && t < T.par) bubble(c, t > T.meri2 - 0.1 ? 'MERI POONCH!!' : 'MERI POONCH!', 540, 560, pop(t, T.chilla + 0.2), 64, -60);
      if (t > T.par && t < T.dark + 0.1) chip(c, 'LAMBU NE POONCH NAHI CHHODI', 540, 420, pop(t, T.par + 0.1), PAL.coralD, 44);
    } else {
      tag(c, 'Us raat ke baad', 60, 120, PAL.blue, pop(t, T.after + 0.3), 38);
      if (t > T.ek - 0.1) chip(c, 'DEEWAR PAR: SIRF 1', 540, 330, pop(t, T.ek - 0.1), PAL.coral, 54);
    }
  } else {
    if (t < T.why) { tag(c, '3 hafte baad', 60, 120, PAL.teal, pop(t, T.regrow + 0.2), 38); if (t > T.ug - 0.1) chip(c, 'POONCH WAPAS UG AAYI', 540, 330, pop(t, T.ug - 0.1), PAL.teal, 50); }
    else if (t < T.card) { const k = pop(t, T.why + 0.2); if (k > 0) { c.save(); c.translate(540, 380); c.scale(k, k); shape(c, rrect(-430, -130, 860, 260, 40), { fill: PAL.white, line: 6, seed: 1551 }); text(c, 'USNE POONCH NAHI', 0, -30, { font: '600 46px Jost', fill: PAL.inkSoft, align: 'center', track: 2 }); text(c, 'JAAN DEKHI', 0, 74, { font: '86px Slab', fill: PAL.coral, align: 'center' }); c.restore(); TB(250, 510); } }
    else {
      const k1 = pop(t, T.card + 0.1), k2 = pop(t, T.jaanX - 0.1);
      chip(c, 'POONCH: WAPAS UGTI HAI', 470, 320, k1, PAL.teal, 46); if (k1 > 0.9) { c.save(); c.translate(980, 320); c.scale(0.42, 0.42); markOK(c, 0, 0, 1); c.restore(); }
      chip(c, 'JAAN: WAPAS NAHI AATI', 470, 470, k2, PAL.coral, 46); if (k2 > 0.9) { c.save(); c.translate(980, 470); c.scale(0.42, 0.42); markX(c, 0, 0, 1); c.restore(); }
    }
  }
}
function chip(c, str, x, y, k, col, size = 40) { if (k <= 0) return; const f = `${size}px Slab`, w = measure(c, str, f) + 60; x = clamp(x, w / 2 + 24, W - w / 2 - 24); c.save(); c.translate(x, y); c.scale(k, k); shape(c, rrect(-w / 2, -size * 0.9, w, size * 1.5, 18), { fill: col, line: 5, seed: str.length + 1240 }); text(c, str, 0, size * 0.22, { font: f, fill: PAL.paper, align: 'center' }); c.restore(); TB(y - size, y + size * 0.6); }
function markX(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); ink(c, [[-60, -60], [60, 60]], 24, { color: PAL.coral, seed: 680, taper: false }); ink(c, [[60, -60], [-60, 60]], 24, { color: PAL.coral, seed: 681, taper: false }); c.restore(); }
function markOK(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); ink(c, spline([[-70, 0], [-20, 50], [80, -70]], false, 8), 24, { color: PAL.teal, seed: 682 }); c.restore(); }

// ---------------------------------------------------------------- real life: the losing shop
const paintShop = (x, w, h) => {
  plane(x, rect(0, 0, w, h), PAL.tealL, { grain: 0.3 });
  plane(x, rect(0, 0, w, 150), PAL.chromeD, { grain: 0.2 }); for (let k = 0; k < 6; k++) ink(x, [[0, 20 + k * 22], [w, 20 + k * 22]], 3, { color: PAL.ink, seed: 2200 + k, alpha: 0.5, taper: false });
  shape(x, rrect(140, 170, 800, 110, 16), { fill: PAL.coral, line: 6, seed: 2207 }); text(x, 'KIRYANA STORE', 540, 248, { font: '64px Slab', fill: PAL.paper, align: 'center' });
  for (let r = 0; r < 3; r++) { const sy = 520 + r * 260; shape(x, rect(60, sy, 960, 26), { fill: PAL.brownL, line: 5, seed: 2210 + r }); for (let q = 0; q < 9; q++) { const bx = 90 + q * 104, hh = 90 + 60 * hr(q + r * 9), col = [PAL.coral, PAL.mustard, PAL.teal, PAL.blue, PAL.pink, PAL.avocado][(q + r) % 6]; if (q % 3 === 1) shape(x, ellipse(bx + 40, sy - 50, 36, 50, 20), { fill: col, line: 4, seed: 2220 + q + r * 9 }); else shape(x, rrect(bx + 6, sy - hh, 74, hh, 8), { fill: col, line: 4, seed: 2220 + q + r * 9 }); } }
  plane(x, rect(0, 1300, w, h - 1300), PAL.kraft, { grain: 0.35 });
};
function counter(c) { shape(c, rect(-20, 1590, 1120, 360), { fill: PAL.brownL, line: 6, seed: 2240 }); shape(c, rect(-20, 1560, 1120, 46), { fill: PAL.kraftL, line: 6, seed: 2241 }); for (let k = 0; k < 5; k++) ink(c, [[k * 240 + 60, 1630], [k * 240 + 60, 1920]], 4, { color: PAL.brown, seed: 2242 + k, alpha: 0.6, taper: false }); }
const coins = (c, h) => { for (let k = 0; k < 3; k++) shape(c, ellipse(h[0] + 10 + k * 4, h[1] - 6 - k * 8, 16, 6, 12), { fill: PAL.mustard, line: 3, seed: 2250 + k }); };
function sLife(c, t) {
  const part = t < T.naukri ? 0 : t < T.dost ? 1 : 2;
  const K = part === 0 ? [[T.life, [540, 1050, 2.2]], [T.life + 0.6, [540, 1000, 1.04]], [T.naukri, [540, 1000, 1.12]]] : part === 1 ? [[T.naukri, [540, 1000, 1.05]], [T.dost, [540, 1020, 1.15]]] : [[T.dost, [540, 1000, 1.05]], [T.aakhir, [540, 1000, 1.12]], [T.end, [540, 960, 1.2]]];
  let [cx, cy, z] = key(t, K); [cx, cy] = clampO(cx, cy, z);
  c.save(); cam(c, cx, cy, z);
  if (part === 1) {
    c.drawImage(bg('office', W, H, paintOffice), 0, 0);
    shape(c, rrect(330, 980, 420, 290, 16), { fill: PAL.ink, line: 6, seed: 2260 }); plane(c, rrect(350, 1000, 380, 240, 10), PAL.tealL); for (let k = 0; k < 4; k++) plane(c, rect(380, 1030 + k * 50, 200 + 100 * hr(k + Math.floor(t * 2)), 22), PAL.teal);
    shape(c, rect(80, 1300, 920, 40), { fill: PAL.brownL, line: 6, seed: 2261 }); deskBack(c, 540, 1640, 1.15, t);
  } else {
    c.drawImage(bg('shop', W, H, paintShop), 0, 0);
    const sad = part === 0 ? t < T.lakh : t > T.aakhir;
    if (part === 0) person(c, 540, 1760, 1.1, { t, shirt: PAL.teal, look: sad ? [0, 0.5] : [0.5, 0], mouth: sad ? 'flat' : 'smile', brows: sad ? 1 : 0, aR: [125, -182 + wob(t, 0.5, 3)], aL: [-125, -182 + wob(t, 0.5, 3, 1)], seed: 7 });
    else person(c, 540, 1760, 1.1, { t, shirt: PAL.mustard, hair: PAL.brown, look: sad ? [0, 0.5] : [-0.4, 0], mouth: t > T.paisa - 0.1 && t < T.paisa + 1.0 ? 'open' : sad ? 'flat' : 'smile', brows: sad ? 1 : 0, aR: [125, -182], aL: [-125, -182], hold: coins, shake: sad ? 0.6 : 0, seed: 8 });
    counter(c);
    if (part === 0) { const u = eio(seg(t, 52.4, 53.1)); if (u > 0) { shape(c, rect(-20, 0, 1120, 150 + 1250 * u), { fill: PAL.chromeD, line: 6, seed: 2270 }); for (let k = 0; k < 40; k++) { const yy = 20 + k * 34; if (yy < 150 + 1250 * u) ink(c, [[-20, yy], [1100, yy]], 3, { color: PAL.ink, seed: 2271 + k, alpha: 0.45, taper: false }); } } }
  }
  c.restore();
}
function chart(c, k, t0, t, label) {
  if (k <= 0) return; c.save(); c.translate(540, 560); c.scale(k, k);
  shape(c, rrect(-400, -210, 800, 400, 30), { fill: PAL.white, line: 6, seed: 2280 }); text(c, label, 0, -140, { font: '600 40px Jost', fill: PAL.ink, align: 'center', track: 3 });
  const u = ss(seg(t, t0 + 0.2, t0 + 1.4)), pts = []; for (let i = 0; i <= 12; i++) { const q = i / 12; if (q > u) break; pts.push([-330 + q * 660, -70 + q * 200 + Math.sin(i * 2.1) * 22]); }
  ink(c, [[-340, 150], [340, 150]], 4, { seed: 2281, taper: false }); if (pts.length > 1) ink(c, pts, 10, { color: PAL.coral, seed: 2282, taper: false });
  if (u > 0.95) { const e = pts[pts.length - 1]; ink(c, [[e[0] - 30, e[1] - 30], e, [e[0] - 40, e[1] + 4]], 10, { color: PAL.coral, seed: 2283, taper: false }); }
  c.restore(); TB(340, 760);
}
function house(c, x, y, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); shape(c, rect(-150, -60, 300, 210), { fill: PAL.paper, line: 6, seed: 2290 }); shape(c, [[-190, -50], [0, -210], [190, -50]], { fill: PAL.coral, line: 6, seed: 2291 }); shape(c, rect(-40, 40, 80, 110), { fill: PAL.brownL, line: 5, seed: 2292 }); shape(c, rect(70, -20, 60, 60), { fill: PAL.blueL, line: 4, seed: 2293 }); c.restore(); }
function oLife(c, t) {
  tag(c, 'Real life', 60, 120, PAL.teal, pop(t, T.life + 0.5));
  if (t < T.naukri) {
    tag(c, 'Bilal ki dukaan', 60, 230, PAL.mustard, pop(t, 48.5));
    if (t > T.ghaata - 0.4 && t < T.lakh) chart(c, pop(t, T.ghaata - 0.4), T.ghaata - 0.4, t, '2 SAAL SE GHAATA');
    if (t > T.lakh - 0.1) { chip(c, 'NUKSAAN: 3 LAKH', 540, 380, pop(t, T.lakh - 0.1), PAL.coral, 54); if (t > 52.1) stamp(c, 'MAAN LIYA', 540, 800, pop(t, 52.1, 0.2), PAL.teal, -0.06, 84); }
  } else if (t < T.dost) { tag(c, 'Nayi naukri', 60, 230, PAL.mustard, pop(t, T.naukri + 0.2)); chip(c, 'NUKSAAN BAND', 540, 440, pop(t, T.naukri + 0.5), PAL.teal, 54); }
  else {
    tag(c, 'Uska dost', 60, 230, PAL.mustard, pop(t, T.dost + 0.2));
    if (t > T.paisa - 0.2 && t < T.saal) bubble(c, 'ITNA PAISA LAGA HAI!', 560, 640, pop(t, T.paisa - 0.2), 52, 20);
    if (t > T.saal - 0.1 && t < T.aakhir) chip(c, '+2 SAAL AUR', 540, 420, pop(t, T.saal - 0.1), PAL.coralD, 56);
    if (t > T.aakhir) { house(c, 540, 500, 0.85 * pop(t, T.aakhir + 0.2)); TB(300, 640); if (t > T.girvi - 0.1) stamp(c, 'GHAR GIRVI', 540, 900, pop(t, T.girvi - 0.1, 0.2), PAL.coral, -0.08, 76); }
  }
}
function sEnd(c, t) { plane(c, rect(0, 0, W, H), '#1E2742', { grain: 0.3 }); rays(c, 540, 760, 28, 1600, PAL.teal, { alpha: 0.16, rot: t * 0.08 }); const k0 = pop(t, T.end + 0.05, 0.45); if (k0 > 0) lizard(c, 540, 700, 1.25 * k0, { t, a: 0.15 * Math.sin(t * 0.9), col: HERO, tail: 1, regrowK: 0.78, happy: 1, seed: 1 }); }
function oEnd(c, t) {
  const k1 = pop(t, T.end + 0.2), k2 = pop(t, T.end + 0.5);
  c.save(); c.translate(540, 1300); c.scale(k1, k1); text(c, 'ADHOORI', 0, 0, { font: '130px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); text(c, 'KAHANIYAN', 0, 140, { font: '110px Slab', fill: PAL.paper, plate: PAL.coral, align: 'center' }); c.restore();
  const pb = 1 + 0.04 * Math.sin(t * 6); c.save(); c.translate(540, 1580); c.scale(k2 * pb, k2 * pb); shape(c, rrect(-250, -62, 500, 124, 62), { fill: PAL.coral, line: 6, seed: 450 }); text(c, 'FOLLOW KARO', 0, 22, { font: '600 60px Jost', fill: PAL.paper, align: 'center', track: 3 }); c.restore();
}

// ---------------------------------------------------------------- timeline
const SHAKES = [[0.95, 16], [T.grab, 18], [T.chhod, 10], [T.grab2, 16], [T.dark, 20], [T.girvi, 12]];
function shake(t) { let dx = 0, dy = 0; for (const [t0, a] of SHAKES) { const k = seg(t, t0, t0 + 0.4); if (k > 0 && k < 1) { const e = (1 - k) * a; dx += Math.sin(t * 90) * e; dy += Math.cos(t * 77) * e; } } return [dx, dy]; }
const PUNCH = [T.reveal, T.khud, 11.6, T.naaz, T.daboch, T.chhod, T.crack + 0.25, T.hansa, T.meri1, T.meri2, T.ek, T.ug, T.jaanX, T.lakh, T.girvi];
function punch(t) { let z = 1; for (const p of PUNCH) { const a = t - p; if (a > -0.06 && a < 0.7) z += 0.075 * (a < 0 ? (a + 0.06) / 0.06 : Math.exp(-a * 5)); } return z; }
const SC = [[0, sHook, oHook], [T.world, sWorld, oWorld], [T.life, sLife, oLife], [T.end, sEnd, oEnd]];
const TR = [[T.world, 'v', -1], [T.morning, 'h', 1], [T.night2, 'h', -1], [T.regrow, 'v', 1], [T.life, 'z', 1], [T.naukri, 'h', -1], [T.dost, 'h', 1], [T.end, 'h', -1]];
const TRD = 0.17;
