const paintOffice = (x, w, h) => {
  plane(x, rect(0, 0, w, h), PAL.tealL, { grain: 0.3 });
  for (let gx = 0; gx < w; gx += 120) plane(x, rect(gx, 0, 60, 1300), PAL.white, { alpha: 0.18 });
  shape(x, rrect(60, 420, 300, 340, 14), { fill: PAL.blueL, line: 6, seed: 700 }); ink(x, [[210, 420], [210, 760]], 5, { seed: 701 }); ink(x, [[60, 590], [360, 590]], 5, { seed: 702 });
  shape(x, rrect(760, 380, 220, 300, 14), { fill: PAL.mustardL, line: 5, seed: 703 }); for (let k = 0; k < 4; k++) ink(x, [[790, 440 + k * 55], [950, 440 + k * 55]], 4, { seed: 704 + k, alpha: 0.5 });
  plane(x, rect(0, 1300, w, h - 1300), PAL.kraft, { grain: 0.35 }); ink(x, [[0, 1300], [w, 1300]], 7, { seed: 705, taper: false });
  for (let k = 0; k < 6; k++) ink(x, [[k * 220 - 60, 1300], [k * 260 - 300, h]], 3, { seed: 706 + k, alpha: 0.35 });
  shape(x, S([[620, 1300], [600, 1120], [700, 1060], [1000, 1060], [1080, 1120], [1080, 1300]], 6), { fill: PAL.coralL, line: 6, seed: 712 });
};
