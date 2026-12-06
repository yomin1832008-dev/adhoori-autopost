// "Chhipkali Ne Apni Hi Poonch Kyun Chhod Di?" - Mid-century Cartoon reel, 1080x1920 @ 45 fps.
// Still backgrounds are painted once per mood (cached); only characters, props and particles animate.
import { PAL, REG, shape, plane, ink, rays, star, sparkle, ellipse, rect, rrect, spline, xform, text, measure, fit, paperFinish, setClock, seg, ss, eo, eio, back, clamp, lerp, TAU } from './toon.js';
const LINES = (await import('./data.js')).LINES;
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920;
REG.dx = 4; REG.dy = 3; REG.jit = 0;
const DUR = 65.0;
const S = (pts, n = 10) => spline(pts, true, n);
const L0 = i => LINES[i][2];
const T = {
  reveal: 3.43, khud: 5.57, world: 7.03, two: 9.81, lambu: 11.23, naaz: 14.14, raat: 14.96, jump: 16.06, grab: 16.6, daboch: 18.2, socha: 18.99, chhod: 20.57,
  tadap: 21.75, uljhi: 23.3, crack: 24.43, morning: 25.57, hansa: 26.64, bina: 27.05, night2: 28.7, grab2: 30.54, chilla: 31.46, meri1: 32.72, meri2: 33.45,
  par: 34.8, chhodi: 35.35, dark: 35.95, after: 36.79, ek: 38.78, regrow: 39.98, ug: 41.98, why: 42.67, jaan: 44.21, card: 45.28, jaanX: 46.67,
  life: 47.55, ghaata: 50.04, lakh: 51.4, naukri: 53.21, dost: 54.42, paisa: 55.53, saal: 57.31, aakhir: 58.6, girvi: 59.54, end: 61.29
};

const ramp = u => (u <= 0 || u >= 1) ? 0 : Math.min(1, u * 7, (1 - u) * 7);
const pop = (t, t0, d = 0.3) => back(seg(t, t0, t0 + d), 2.0);
const wob = (t, f, a = 1, p = 0) => Math.sin(t * TAU * f + p) * a;
const blink = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.3; return p < 0.12 ? Math.sin(p / 0.12 * Math.PI) : 0; };
const hr = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

function tube(c, pts, w, col, seed = 1) { ink(c, pts, w + 9, { color: PAL.ink, seed, taper: false }); ink(c, pts, w, { color: col, seed: seed + 1, taper: false }); }
// Arm with a continuous elbow ("hose IK"); logged per call in QA mode.
let ARMLOG = null, ARMK = 0;
function arm(sx, sy, tx, ty, l1, l2, side = 1, contact = false, pole = null) {
  side = side >= 0 ? 1 : -1;
  const want = Math.hypot(tx - sx, ty - sy), L = l1 + l2;
  const d = clamp(want, 8, L * 0.995), ux = (tx - sx) / (want || 1), uy = (ty - sy) / (want || 1);
  const hx = sx + ux * d, hy = sy + uy * d;
  let [px, py] = pole || [0.8 * side, 0.6];
  const dot = px * ux + py * uy; let nx = px - dot * ux, ny = py - dot * uy; const nl = Math.hypot(nx, ny) || 1;
  const strength = ss(Math.min(1, nl * 1.7));
  const half = d / 2, hgt = Math.sqrt(Math.max(0, (L / 2) ** 2 - half * half)) * strength;
  let ex = (sx + hx) / 2 + nx / nl * hgt, ey = (sy + hy) / 2 + ny / nl * hgt;
  const pn = Math.hypot(px, py) || 1, fold = ss(clamp((want - 0.22 * L) / (0.33 * L)));
  ex = lerp(sx + px / pn * l1 * 0.92, ex, fold); ey = lerp(sy + py / pn * l1 * 0.92, ey, fold);
  if (ARMLOG) ARMLOG.push([ARMK++, 0, ex, ey, hx, hy, contact ? want / L : 0, strength]);
  return { pts: spline([[sx, sy], [ex, ey], [hx, hy]], false, 6), hand: [hx, hy] };
}
const lerp2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
function key(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1][1], b = K[i][1], u = eio((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return a.map((v, j) => lerp(v, b[j], u)); }
  return K[K.length - 1][1];
}

function twig(c, len = 46, rot = 0) { c.save(); c.rotate(rot); ink(c, [[-len / 2, 0], [len / 2, 2]], 5, { color: PAL.kraftD, seed: 320, taper: false }); ink(c, [[len * 0.1, 1], [len * 0.28, -10]], 3.5, { color: PAL.kraftD, seed: 321, taper: false }); c.restore(); }
// ---------------------------------------------------------------- side-profile man (walking / working), facing right
function walker(c, x, y, s, o = {}) {
  const { t = 0, flip = false, walk = 0, ph = 0, shirt = PAL.coral, pants = PAL.blueD, hN = null, hF = null, carry = null, seed = 0, cN = false, cF = false, hat = PAL.mustard, mouth = 0, rel = 0 } = o;
  const bob = walk * Math.abs(Math.sin(ph)) * 9;
  c.save(); c.translate(x, y - bob); c.scale(flip ? -s : s, s * (1 + 0.012 * Math.sin(t * 2.4 + seed)));
  const legs = [];
  for (const sg of [1, -1]) {
    const a = sg * Math.sin(ph) * 0.5 * walk, bend = Math.max(0, sg * Math.cos(ph)) * 0.7 * walk;
    const kx = Math.sin(a) * 76, ky = -150 + Math.cos(a) * 76, a2 = a - bend, fx = kx + Math.sin(a2) * 74, fy = ky + Math.cos(a2) * 74;
    legs.push([[0, -150], [kx, ky], [fx, fy]]);
  }
  const shoulder = [6, -268];
  const sw = sgn => [shoulder[0] + Math.sin(-sgn * Math.sin(ph) * 0.55 * walk) * 150, shoulder[1] + Math.cos(-sgn * Math.sin(ph) * 0.55 * walk) * 150];
  const tgt = (h, sg) => h ? (rel > 0 ? lerp2(h, sw(sg), rel) : h) : sw(sg);
  const far = arm(shoulder[0] - 4, shoulder[1], ...tgt(hF, -1), 80, 80, 1, cF && rel < 0.02, [-0.6, 0.8]);
  tube(c, legs[1], 17, PAL.blueD === pants ? '#46618A' : pants, 500); shape(c, ellipse(legs[1][2][0] + 12, legs[1][2][1] - 4, 22, 11, 12), { fill: PAL.ink, line: 0, seed: 501 });
  tube(c, far.pts, 14, shirt, 502); shape(c, ellipse(far.hand[0], far.hand[1], 12, 12, 10), { fill: PAL.skinD, line: 3, seed: 503 });
  tube(c, legs[0], 17, pants, 504); shape(c, ellipse(legs[0][2][0] + 12, legs[0][2][1] - 4, 22, 11, 12), { fill: PAL.ink, line: 0, seed: 505 });
  shape(c, S([[-30, -292], [26, -292], [34, -148], [-30, -146]], 6), { fill: shirt, line: 5, seed: 506 });
  if (o.pack) o.pack(c);
  c.save(); c.translate(8, -330); c.rotate(wob(t, 0.3, 0.03, seed) + walk * 0.03 * Math.sin(ph * 2));
  shape(c, ellipse(0, 0, 38, 40, 24), { fill: PAL.skin, line: 4.5, seed: 507 });
  shape(c, ellipse(38, 4, 9, 8, 10), { fill: PAL.skin, line: 3.5, seed: 508 });
  shape(c, S([[-40, -2], [-30, -36], [10, -46], [40, -26], [44, -14], [-2, -18], [-20, 6]], 8), { fill: hat, line: 4, seed: 509 });
  if (blink(t, seed) > 0.7) ink(c, [[14, -4], [26, -4]], 4, { seed: 510, taper: false }); else { c.fillStyle = PAL.ink; c.beginPath(); c.arc(20, -4, 5, 0, TAU); c.fill(); }
  if (mouth) shape(c, ellipse(26, 20, 7, 6 + 3 * mouth, 10), { fill: PAL.ink, line: 0, seed: 511 }); else ink(c, [[18, 20], [32, 18]], 4, { seed: 512, taper: false });
  c.restore();
  const near = arm(shoulder[0] + 4, shoulder[1], ...tgt(hN, 1), 80, 80, 1, cN && rel < 0.02, [-0.6, 0.8]);
  tube(c, near.pts, 15, shirt, 513);
  if (carry) carry(c, near.hand);
  shape(c, ellipse(near.hand[0], near.hand[1], 13, 13, 10), { fill: PAL.skin, line: 3.5, seed: 514 });
  c.restore();
}
// front-facing person (office friends)
function person(c, x, y, s, o = {}) {
  const { shirt = PAL.teal, t = 0, look = [0, 0], mouth = 'smile', aL = null, aR = null, hair = PAL.hair, seed = 0, shake = 0, brows = 0 } = o;
  c.save(); c.translate(x, y); c.scale(s, s * (1 + 0.015 * Math.sin(t * 2.2 + seed)));
  tube(c, [[-26, -150], [-30, 0]], 16, PAL.blueD, 110); tube(c, [[26, -150], [30, 0]], 16, PAL.blueD, 111);
  shape(c, S([[-66, -330], [66, -330], [74, -140], [-74, -140]], 6), { fill: shirt, line: 5, seed: 112 + seed });
  const L = aL || [-100, -170 + wob(t, 0.4, 6, seed)], R = aR || [100, -170 + wob(t, 0.4, 6, seed + 1)];
  const a1 = arm(-58, -310, L[0], L[1], 98, 98, -1), a2 = arm(58, -310, R[0], R[1], 98, 98, 1);
  tube(c, a1.pts, 15, shirt, 113); tube(c, a2.pts, 15, shirt, 114);
  if (o.hold) o.hold(c, a2.hand);
  for (const p of [a1.hand, a2.hand]) shape(c, ellipse(p[0], p[1], 15, 15, 12), { fill: PAL.skin, line: 3.5, seed: 115 });
  c.save(); c.translate(0, -400); c.rotate(wob(t, 0.3, 0.04, seed) + shake * 0.16 * Math.sin(t * 11));
  shape(c, ellipse(0, 0, 64, 68, 28), { fill: PAL.skin, line: 5, seed: 116 });
  shape(c, S([[-64, -10], [-50, -66], [0, -80], [50, -66], [64, -10], [36, -42], [-36, -42]]), { fill: hair, line: 4, seed: 117 });
  const bl = blink(t, seed) > 0.7;
  for (const [ex, i] of [[-22, 0], [22, 1]]) { if (bl) ink(c, [[ex - 10, 0], [ex + 10, 0]], 5, { seed: 118 + i, taper: false }); else { shape(c, ellipse(ex, 0, 11, 11, 16), { fill: PAL.white, line: 3.5, seed: 120 + i }); c.fillStyle = PAL.ink; c.beginPath(); c.arc(ex + look[0] * 4, look[1] * 4, 5.5, 0, TAU); c.fill(); } if (brows) ink(c, [[ex - 12, -20 - (i ? 0 : 6) * brows], [ex + 12, -20 - (i ? 6 : 0) * brows]], 5, { seed: 122 + i, taper: false }); }
  if (mouth === 'open') shape(c, ellipse(0, 34, 14, 10 + wob(t, 4, 4), 14), { fill: PAL.ink, line: 0, seed: 124 });
  else if (mouth === 'flat') ink(c, [[-16, 34], [16, 34]], 4.5, { seed: 125, taper: false });
  else ink(c, spline([[-20, 30], [0, 40], [20, 30]], false, 8), 4.5, { seed: 126 });
  c.restore(); c.restore();
}
// back view at a desk: arms go forward to the keyboard, drawn before the torso so they sit in front of the body
function deskBack(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s * (1 + 0.012 * Math.sin(t * 2.3)));
  const ty = Math.abs(Math.sin(t * 9)) * 6, ty2 = Math.abs(Math.sin(t * 9 + 1.7)) * 6;
  const a1 = arm(-74, -200, -36, -176 - ty, 70, 70, -1, false, [-1, 0.9]), a2 = arm(74, -200, 36, -176 - ty2, 70, 70, 1, false, [1, 0.9]);
  tube(c, a1.pts, 16, PAL.mustard, 520); tube(c, a2.pts, 16, PAL.mustard, 521);
  shape(c, S([[-84, -220], [84, -220], [92, 0], [-92, 0]], 6), { fill: PAL.mustard, line: 5, seed: 522, shade: [{ pts: S([[-10, -210], [10, -210], [8, -10], [-8, -10]], 4), color: PAL.mustardD, alpha: 0.5 }] });
  c.save(); c.translate(0, -278); c.rotate(wob(t, 0.25, 0.03));
  shape(c, ellipse(0, 0, 62, 66, 28), { fill: PAL.hair, line: 5, seed: 523 });
  shape(c, ellipse(-62, 6, 10, 16, 10), { fill: PAL.skin, line: 3.5, seed: 524 }); shape(c, ellipse(62, 6, 10, 16, 10), { fill: PAL.skin, line: 3.5, seed: 525 });
  c.restore(); c.restore();
}

