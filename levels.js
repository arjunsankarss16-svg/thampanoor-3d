// Ground levels. The open 30 m height data is nearly flat here, so the level differences are added on top of it.
// They are read from steps, kerbs and platform edges in the user's own videos: estimates, not a survey. Metres.
(function () {
  const T = THREE, W = window.World, s01 = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const TM = { X: 24.5, Y: 76, A: -9 * Math.PI / 180, wall: -16.6 }, C = Math.cos(TM.A), S = Math.sin(TM.A);
  const local = (x, y) => { const dx = x - TM.X, dy = y - TM.Y; return [dx * C + dy * S, -dx * S + dy * C]; }, at = (x, y) => [TM.X + x * C - y * S, TM.Y + x * S + y * C];
  // heights against NH 66 in front of the terminal
  const LV = W.LV = { drive: 0.95, yard: 1.15, hall: 1.45, fore: 0.15, rail: -1, court: -0.5 };
  const FORECOURT = [20, 14, 62, 17, 104, 0, 150, -10, 214, -14, 290, -30, 290, -44, 214, -52, 178, -46, 40, -18];

  const drums = [[-26.5, 68], [72.3, 53.5]];
  function terminal(x, y) {                                        // raised drive in front, bus yard around and behind
    if (x < -70 || x > 120 || y < 45 || y > 165) return 0; const [a, b] = local(x, y), r = Math.hypot(a, b), d = Math.min(...drums.map(q => Math.hypot(x - q[0], y - q[1])));
    const drive = LV.drive * (1 - s01((Math.abs(a) - 14) / 19)) * s01((b + 15.9) / 1) * (b < 20 ? 1 : 0), yard = LV.yard * s01((76 - r) / 14) * s01((b + 6) / 6);
    return Math.max(drive, yard) * s01((d - 10.5) / 5);
  }

  // squared distance transform on a grid
  function edt(on, nx, ny) {
    const f = new Float64Array(nx * ny), n = Math.max(nx, ny), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n), INF = 1e12; for (let i = 0; i < f.length; i++) f[i] = on[i] ? 0 : INF;
    const line = (o, st, m) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < m; q++) g[q] = f[o + q * st]; for (let q = 1; q < m; q++) { let s; do { s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; f[o + q * st] = (q - v[k]) ** 2 + g[v[k]]; } };
    for (let i = 0; i < nx; i++) line(i, nx, ny); for (let j = 0; j < ny; j++) line(j * nx, 1, nx); return f;
  }

  W.levels = (D, gz0) => {
    // the railway lies in one lowered strip: tracks and platforms, with the gaps between them closed
    const X0 = -200, Y0 = -190, nx = 531, ny = 381, on = new Uint8Array(nx * ny), R = 9;
    for (const r of D.rails) for (let i = 2; i < r.length; i += 2) { const L = Math.hypot(r[i] - r[i - 2], r[i + 1] - r[i - 1]), n = Math.ceil(L) || 1; for (let k = 0; k <= n; k++) { const x = r[i - 2] + (r[i] - r[i - 2]) * k / n - X0, y = r[i - 1] + (r[i + 1] - r[i - 1]) * k / n - Y0; for (let a = Math.ceil(x - 2.6); a <= x + 2.6; a++) for (let b = Math.ceil(y - 2.6); b <= y + 2.6; b++) if (a >= 0 && b >= 0 && a < nx && b < ny && Math.hypot(a - x, b - y) <= 2.6) on[b * nx + a] = 1; } }
    for (const q of D.infra.platforms) { const p = q.flat(); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!on[j * nx + i] && W.inside(p, X0 + i, Y0 + j)) on[j * nx + i] = 1; }
    const d1 = edt(on, nx, ny), out = new Uint8Array(nx * ny); for (let i = 0; i < out.length; i++) out[i] = d1[i] > R * R ? 1 : 0; const d2 = edt(out, nx, ny), low = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X0 + i, k = j * nx + i, e = Math.min(R - Math.sqrt(d2[k]), Math.sqrt(d1[k])); low[k] = (1 - s01((e - 0.4) / 2.2)) * s01((x + 195) / 110) * s01((325 - x) / 110); }
    const rail = (x, y) => { const p = x - X0, q = y - Y0; if (p < 0 || q < 0 || p >= nx - 1 || q >= ny - 1) return 0; const i = p | 0, j = q | 0, u = p - i, v = q - j, k = j * nx + i; return (low[k] * (1 - u) + low[k + 1] * u) * (1 - v) + (low[k + nx] * (1 - u) + low[k + nx + 1] * u) * v; };
    const F = [...FORECOURT, FORECOURT[0], FORECOURT[1]], fore = (x, y) => x < 20 || x > 290 || y < -52 || y > 17 || !W.inside(FORECOURT, x, y) ? 0 : LV.fore * s01(W.segd(F, x, y) / 2.5);
    const H0 = gz0(TM.X, TM.Y - 20) + LV.hall - 0.3, flat = (x, y) => { if (x < -60 || x > 110 || y < 60 || y > 160) return 0; const [a, b] = local(x, y); return s01((76 - Math.hypot(a, b)) / 12) * s01((b + 1.2) / 1.2) * s01((Math.min(...drums.map(q => Math.hypot(x - q[0], y - q[1]))) - 10.5) / 5); };
    W.railDip = rail; return (x, y) => { const r = rail(x, y), h = gz0(x, y) + LV.rail * r + (1 - r) * fore(x, y) + terminal(x, y), k = flat(x, y); return h + (H0 - h) * k; };
  };

  /* ---- retaining wall, planter walls and steps in front of the bus terminal ---- */
  W.levelWorks = () => {
    const { G, gz, bar } = W, zc = (x, y) => gz(...at(x, y)), y0 = TM.wall, y1 = -14.5, g = new G('LV-01', TM.X, TM.Y, TM.A, 0), U = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]], G0 = -3.55, G1 = 2.15;
    const pad = (a, b, c, d, z) => W.pads.push({ p: [...at(a, b), ...at(c, b), ...at(c, d), ...at(a, d)], z });
    const top = x => zc(x, y1) + 0.13, foot = x => zc(x, y0 - 0.6);
    const run = (xa, xb) => { const n = Math.round((xb - xa) / 1.5), st = (xb - xa) / n; let prev = null; for (let i = 0; i < n; i++) { const a = xa + i * st, b = a + st, za = top(a), zb = top(b), fa = foot(a) - 0.4, fb = foot(b) - 0.4, hi = Math.min(za - foot(a), zb - foot(b));
      g.q('rubble', [a, y0, fa], [b, y0, fb], [b, y0, zb - 0.1], [a, y0, za - 0.1], [a, fa], [b, fb], [b, zb], [a, za]); g.q('conc', [a, y0 - 0.06, za - 0.12], [b, y0 - 0.06, zb - 0.12], [b, y0 - 0.06, zb], [a, y0 - 0.06, za], ...U(st, 0.12)); g.q('conc', [a, y0 - 0.06, za], [b, y0 - 0.06, zb], [b, y0 + 0.3, zb], [a, y0 + 0.3, za], ...U(st, 0.36)); g.q('terra', [a, y0 + 0.3, za], [b, y0 + 0.3, zb], [b, y1, zb], [a, y1, za], ...U(st, 1.8)); g.q('conc', [a, y1, za], [b, y1, zb], [b, y1, zb - 0.35], [a, y1, za - 0.35], ...U(st, 0.35));
      pad(a, y0, b, y1, (za + zb) / 2); if (hi > 0.3) { const p = [a, y0 + 0.1], q = [b, y0 + 0.1]; bar(g, 'steel', [...p, za], [...p, za + 1.05], 0.03); bar(g, 'steel', [...q, zb], [...q, zb + 1.05], 0.03); for (const h of [0.4, 0.72, 1.05]) bar(g, 'steel', [...p, za + h], [...q, zb + h], h > 1 ? 0.028 : 0.018); W.solidWall(...at(...p), ...at(...q), foot(a), za + 1.05, 'LV-01'); } } };
    run(-33, G0 - 0.35); run(G1 + 0.35, 33);
    // steps from the bus bay road up to the walkway, between granite planter walls
    { const zt = zc(-0.7, -8) + 0.18, zb = foot(-0.7), n = 6, r = (zt - zb) / n; for (let i = 1; i < n; i++) { const z = zt - i * r, a = y0 - 0.05 - (i - 1) * 0.33; g.box('conc', G0, a - 0.33, G1, a, zb - 0.3, z, 'granite'); g.box('black', G0, a - 0.33, G1, a - 0.285, z - 0.002, z + 0.004); pad(G0, a - 0.33, G1, a, z); } g.box('conc', G0, y0 - 0.05, G1, y0 + 0.1, zb - 0.3, zt - 0.01);
      for (const [a, b] of [[G0 - 0.35, G0], [G1, G1 + 0.35]]) g.box('granite', a, y0 - 1.75, b, y1, zb - 0.4, zt + 0.5); for (const x of [-0.7]) { for (const [y, z] of [[y0, zt], [y0 - 1.65, zb]]) bar(g, 'steel', [x, y, z], [x, y, z + 0.95], 0.03); bar(g, 'steel', [x, y0, zt + 0.95], [x, y0 - 1.65, zb + 0.95], 0.03); } }
    // steps from the drive to the hall floor, with planters on both sides of the walkway
    { const z = W.hallZ, d = zc(0, -2.6), n = 3, r = (z - d) / n; for (let i = 0; i < n; i++) { const b = -0.9, a = -1.75 - i * 0.36, h = z - i * r; if (h - d < 0.02) continue; g.box('conc', -10.4, a, 10.4, b, d - 0.5, h, 'granite'); pad(-10.4, a, 10.4, b, h); g.box('black', -10.4, a, 10.4, a + 0.045, h - 0.002, h + 0.004); }
      for (const [a, b] of [[-6.4, -4], [2.6, 5]]) { const y = -6.2, e = -3; g.box('granite', a, y, b, e, d - 0.6, d + 0.75, 'granite'); g.box('grass', a + 0.2, y + 0.2, b - 0.2, e - 0.2, d + 0.5, d + 0.77, 'grass'); } }
    g.done();
  };
})();
