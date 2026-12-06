function drawScene(c, t) {
  let i = 0; for (let k = 0; k < SC.length; k++) if (t >= SC[k][0]) i = k;
  let [dx, dy] = shake(t); const I = intensity(t), jj = Math.max(0, I - 0.6) / 0.4;
  const bz = (1.035 + 0.018 * Math.sin(t * 0.6) + 0.035 * ss(jj)) * punch(t); dx += 9 * Math.sin(t * 0.37); dy += 7 * Math.cos(t * 0.29);
  c.save(); c.translate(W / 2 + dx, H / 2 + dy); c.rotate(0.004 * Math.sin(t * 0.7)); c.scale(bz, bz); c.translate(-W / 2, -H / 2); SC[i][1](c, t); c.restore();
  // on-screen text sits on its own steady layer: no breathing, no shake, no jitter
  c.save(); SC[i][2](c, t); c.restore();
  return i;
}
let BUFA = null, BUFB = null;
function renderFilm(t) {
  setClock(t); NOW = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  ARMK = 0;
  const tr = TR.find(([t0]) => Math.abs(t - t0) < TRD);
  let i;
  if (!tr) i = drawScene(g, t);
  else {
    const [t0, kind, dir] = tr;
    if (!BUFA) { BUFA = new OffscreenCanvas(W, H); BUFB = new OffscreenCanvas(W, H); }
    const a = BUFA.getContext('2d'), b = BUFB.getContext('2d');
    for (const x of [a, b]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); }
    drawScene(a, Math.min(t, t0 - 0.001)); setClock(t); i = drawScene(b, Math.max(t, t0));
    const p = eio(clamp((t - (t0 - TRD)) / (2 * TRD))), speed = Math.sin(Math.PI * p);
    g.fillStyle = '#1E2742'; g.fillRect(0, 0, W, H);
    if (kind === 'z') {
      g.drawImage(BUFB, 0, 0);
      g.save(); g.globalAlpha = 1 - p; g.translate(W / 2, H / 2); g.scale(1 + p * 1.5, 1 + p * 1.5); g.translate(-W / 2, -H / 2); g.drawImage(BUFA, 0, 0); g.restore();
      for (let k = 1; k <= 3; k++) { const s2 = 1 + k * 0.06 * speed; g.save(); g.globalAlpha = 0.18 * speed; g.translate(W / 2, H / 2); g.scale(s2, s2); g.translate(-W / 2, -H / 2); g.drawImage(p < 0.5 ? BUFA : BUFB, 0, 0); g.restore(); }
    } else {
      const L = kind === 'v' ? H : W, oA = dir * p * L, oB = oA - dir * L, step = 34 * speed * dir;
      for (const [buf, o] of [[BUFA, oA], [BUFB, oB]]) for (let k = 3; k >= 0; k--) { const oo = o - k * step; g.save(); g.globalAlpha = k ? 0.22 : 1; if (kind === 'v') g.translate(0, oo); else g.translate(oo, 0); g.drawImage(buf, 0, 0); g.restore(); }
      g.save(); g.globalAlpha = 0.3 * speed; g.strokeStyle = '#FFF6E0'; g.lineWidth = 6; for (let k = 0; k < 24; k++) { const q = hr(k + 3); g.beginPath(); if (kind === 'v') { const x = q * W; g.moveTo(x, -50); g.lineTo(x, H + 50); } else { const y = q * H; g.moveTo(-50, y); g.lineTo(W + 50, y); } g.stroke(); } g.restore();
    }
  }
  const I = intensity(t);
  if (I > 0.84) { const pk = (I - 0.84) / 0.16, bt = Math.exp(-((t * 1.9) % 1) * 6), gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); gr.addColorStop(0, 'rgba(228,97,63,0)'); gr.addColorStop(1, `rgba(228,97,63,${0.35 * pk * (0.4 + 0.6 * bt)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  captions(g, t); paperFinish(g, W, H, 0.8);
  return i;
}
let CAPTOP = null;
function captions(c, t) {
  CAPTOP = null;
  let i = -1; for (let k = 0; k < LINES.length; k++) if (t >= LINES[k][2] - 0.08) i = k;
  if (i < 0) return; const [, str, a] = LINES[i], b = i + 1 < LINES.length ? LINES[i + 1][2] - 0.1 : DUR;
  if (t > b) return; const k = eo(clamp((t - a + 0.08) / 0.18));
  const r = fit(c, str, '600 {px}px Jost', 46, 880, 3, 32), lh = r.px * 1.22, h = lh * r.lines.length + 44, w = Math.max(...r.lines.map(l => measure(c, l, r.font))) + 80;
  const y0 = 1785 - h + (1 - k) * 20; CAPTOP = 1785 - h;
  c.save(); c.globalAlpha = k;
  shape(c, rrect(540 - w / 2, y0, w, h, 26), { fill: PAL.white, line: 4, seed: 240, grain: 0.12 });
  star(c, 540 - w / 2 + 2, y0 + h / 2, 16, { n: 4, inner: 0.3, fill: PAL.mustard, line: 0, rot: t }); star(c, 540 + w / 2 - 2, y0 + h / 2, 16, { n: 4, inner: 0.3, fill: PAL.mustard, line: 0, rot: -t });
  r.lines.forEach((l, j) => text(c, l, 540, y0 + 22 + lh * (j + 0.8), { font: r.font, fill: PAL.ink, align: 'center' }));
  c.restore();
}
window.armqa = (fps = 45) => {
  const out = []; let prev = null, prevScene = -1;
  for (let f = 0; f <= Math.round(DUR * fps); f++) {
    const tt = f / fps; ARMLOG = []; const sc = renderFilm(tt); const cur = ARMLOG; ARMLOG = null;
    for (const [k, pick, ex, ey, hx, hy, reach] of cur) {
      if (reach > 1.0) out.push({ t: +tt.toFixed(3), k, issue: 'over-reach', v: +reach.toFixed(3) });
      if (prev && sc === prevScene && prev[k] && Object.keys(prev).length === cur.length) {
        const p = prev[k], jumpE = Math.hypot(ex - p[2], ey - p[3]), jumpH = Math.hypot(hx - p[4], hy - p[5]);
        if (jumpE > 45) out.push({ t: +tt.toFixed(3), k, issue: 'elbow-jump', v: +jumpE.toFixed(1) });
        if (jumpH > 60) out.push({ t: +tt.toFixed(3), k, issue: 'hand-jump', v: +jumpH.toFixed(1) });
      }
    }
    prev = cur.length ? Object.fromEntries(cur.map(r => [r[0], r])) : null; prevScene = sc;
  }
  return out;
};
window.DUR = DUR;
(async () => {
  await Promise.all(['700 80px Oleo', '80px Slab', '600 40px Jost', '500 40px Jost'].map(f => document.fonts.load(f)));
  window.render = t => renderFilm(t); window.READY = true;
})();

// text-box tracking for the caption-overlap check
let TBOX = null;
function TB(y0, y1) { if (TBOX) TBOX.push([y0, y1]); }
{ const _tag = tag, _stamp = stamp, _bang = bang, _bubble = bubble;
  tag = (c, str, x, y, col, k = 1, size = 38) => { if (k > 0) TB(y - size, y + size * 0.9); return _tag(c, str, x, y, col, k, size); };
  stamp = (c, str, x, y, k, col, rot, size = 120) => { if (k > 0) { const w = measure(c, str, `${size}px Slab`) + 90; TB(y - w * 0.55, y + w * 0.55); } return _stamp(c, str, x, y, k, col, rot, size); };
  bang = (c, str, x, y, k, size = 130, plate, rot, fill) => { if (k > 0) TB(y - size, y + size * 0.3); return _bang(c, str, x, y, k, size, plate, rot, fill); };
  bubble = (c, str, x, y, k, size = 54, tail = 0) => { if (k > 0) TB(y - size * 1.9, y + 46); return _bubble(c, str, x, y, k, size, tail); }; }
window.textqa = (fps = 15) => { const out = []; for (let f = 0; f <= Math.round(DUR * fps); f++) { const tt = f / fps; TBOX = []; renderFilm(tt); const boxes = TBOX; TBOX = null; if (CAPTOP === null) continue; for (const [a, b] of boxes) if (b > CAPTOP - 8) out.push({ t: +tt.toFixed(2), bottom: Math.round(b), cap: Math.round(CAPTOP) }); } return out; };
