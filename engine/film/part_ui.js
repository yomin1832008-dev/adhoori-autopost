// ---------------------------------------------------------------- shared UI
function tag(c, str, x, y, col, k = 1, size = 38) {
  if (k <= 0) return; const f = `600 ${size}px Jost`, w = measure(c, str, f, 2) + 96;
  c.save(); c.translate(x + w / 2, y); c.scale(k, k); c.translate(-w / 2, 0);
  shape(c, rrect(0, -size, w, size * 1.9, 18), { fill: PAL.white, line: 4, seed: str.length });
  star(c, 36, -size * 0.05, size * 0.42, { n: 5, inner: 0.45, fill: col, line: 0 });
  text(c, str, 66, size * 0.33, { font: f, fill: PAL.ink, track: 2 }); c.restore();
}
function bubble(c, str, x, y, k, size = 54, tail = 0) {
  if (k <= 0) return; const f = `${size}px Slab`, w = measure(c, str, f) + 80, h = size * 1.9;
  c.save(); c.translate(x, y); c.scale(k, k);
  shape(c, [[tail - 34, -6], [tail, 46], [tail + 14, -6]], { fill: PAL.white, line: 5, seed: 121 });
  shape(c, rrect(-w / 2, -h, w, h, 34), { fill: PAL.white, line: 5, seed: 120 });
  text(c, str, 0, -h / 2 + size * 0.36, { font: f, fill: PAL.ink, plate: PAL.mustardL, align: 'center' });
  c.restore();
}
function stamp(c, str, x, y, k, col = PAL.coral, rot = -0.14, size = 120) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); const z = lerp(2.3, 1, clamp(k)); c.scale(z, z);
  const w = measure(c, str, `${size}px Slab`) + 90;
  star(c, 0, 0, w * 0.55, { n: 16, inner: 0.72, fill: PAL.mustardL, line: 4 });
  shape(c, rrect(-w / 2, -size * 0.72, w, size * 1.3, 20), { fill: col, line: 7, seed: 141 });
  text(c, str, 0, size * 0.36, { font: `${size}px Slab`, fill: PAL.paper, plate: PAL.ink, align: 'center' }); c.restore();
}
function bang(c, str, x, y, k, size = 130, plate = PAL.coral, rot = -0.08, fill = PAL.ink) { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); text(c, str, 0, 0, { font: `${size}px Slab`, fill, plate, align: 'center' }); c.restore(); }

// ---------------------------------------------------------------- particles
let NOW = 0;
function leaves(c, t, n = 6) {
  for (let k = 0; k < n; k++) {
    const per = 7 + (k % 3) * 2.3, p = ((t + k * 2.9) % per) / per, x = 900 - k * 90 - p * 420 + Math.sin(t * 1.3 + k) * 60, y = 250 + p * 1300;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + k) * 1.2); c.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + k)));
    shape(c, S([[-16, 0], [0, -9], [16, 0], [0, 9]]), { fill: k % 2 ? PAL.avocado : PAL.mustard, line: 3, seed: 470 + k, alpha: 0.9 }); c.restore();
  }
}
function motes(c, t, col = 'rgba(255,248,220,0.35)', n = 14) { for (let k = 0; k < n; k++) { const px = (k * 137 + t * 12) % 1080, py = 300 + (k * 211 + Math.sin(t * 0.5 + k) * 40) % 1000; c.fillStyle = col; c.beginPath(); c.arc(px, py, 3 + (k % 3), 0, TAU); c.fill(); } }
function fireflies(c, t) { for (let k = 0; k < 10; k++) { const px = 120 + hr(k) * 860 + Math.sin(t * 0.7 + k) * 50, py = 500 + hr(k + 4) * 800 + Math.cos(t * 0.9 + k * 2) * 40, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k)); c.fillStyle = `rgba(243,211,127,${0.25 * a})`; c.beginPath(); c.arc(px, py, 14, 0, TAU); c.fill(); c.fillStyle = `rgba(255,240,190,${a})`; c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill(); } }
// twigs pulled from the nest tumble to the ground
function fallingTwigs(c, t, times, from) { times.forEach((t0, i) => { const age = t - t0; if (age < 0 || age > 1.6) return; const vx = (hr(i + 11) - 0.3) * 260, x = from[0] + 40 + vx * age, y = from[1] - 10 - 220 * age + 900 * age * age; c.save(); c.translate(x, y); twig(c, 52, age * (6 + 4 * hr(i))); c.restore(); }); }
function dust(c, x, y, t, t0, n = 12, sz = 1) { for (let k = 0; k < n; k++) { const age = t - t0 - k * 0.02; if (age < 0 || age > 1.8) continue; const p = age / 1.8, a = Math.PI * (0.05 + 0.9 * hr(k + 3)); const px = x + Math.cos(a) * (120 + 380 * eo(p)) * sz * (k % 2 ? 1 : -1), py = y - Math.sin(a) * 180 * eo(p) * sz; c.save(); c.globalAlpha *= (1 - p) * 0.85; shape(c, ellipse(px, py, (40 + 50 * p) * sz, (32 + 40 * p) * sz, 18), { fill: PAL.paperD, line: 3, seed: 620 + k }); c.restore(); } }
function hearts(c, x, y, t, t0, n = 4) { for (let k = 0; k < n; k++) { const age = t - t0 - k * 0.25; if (age < 0) continue; const p = (age % 1.6) / 1.6; const hx = x + Math.sin(k * 2.1 + age * 2) * 40, hy = y - p * 200; c.save(); c.globalAlpha *= 1 - p; c.translate(hx, hy); c.scale(0.45 + p * 0.4, 0.45 + p * 0.4); shape(c, S([[0, 30], [-40, -4], [-30, -40], [0, -22], [30, -40], [40, -4]]), { fill: PAL.coral, line: 4, seed: 410 + k }); c.restore(); } }
function rain(c, t, t0, k = 1) { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = 'rgba(235,242,250,0.75)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 110; i++) { const x = (hr(i) * 1300 + -t * 160) % 1300 + (hr(i) * 1300 - t * 160 < 0 ? 1300 : 0) - 110, y = ((hr(i + 99) * 2200 + t * 2100) % 2200) - 150; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 58); c.stroke(); } c.restore(); }
function splashes(c, t, pts) { pts.forEach(([x, y], i) => { const p = ((t * 1.7 + hr(i) * 3) % 1); c.save(); c.globalAlpha *= 1 - p; ink(c, ellipse(x, y, 6 + p * 22, 3 + p * 8, 16), 3, { closed: true, color: PAL.white, seed: 640 + i }); c.restore(); }); }
