// Front of the bus terminal: blue covered walkway, passenger sheds, bus bay road and the paved island beside NH 66.
// Walkway and the two inner sheds follow map outlines. The island and roadside sheds are placed by eye from the aerial photo and satellite view.
(function () {
  const T = THREE, W = window.World, X = 24.5, Y = 76, A = -9 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A);
  const at = (x, y) => [X + x * C - y * S, Y + x * S + y * C], U = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]];
  // paved area between the terminal and NH 66, used by the ground painting
  W.FORE = [[-41, 1], [-41, -26], [-46, -27], [-46, -43], [44, -43], [44, -25], [40.5, -18], [40.5, 1]].map(p => at(...p));
  W.pads = W.pads || [];
  const pad = (x0, y0, x1, y1, z) => W.pads.push({ p: [...at(x0, y0), ...at(x1, y0), ...at(x1, y1), ...at(x0, y1)], z });

  W.busbay = () => {
    const { M, gz, G, bar } = W, col = W.col, mat = (c, r, m) => new T.MeshStandardMaterial({ color: col(c), map: TX.tex(TX.raw.sheet, 4, 4), bumpMap: TX.tex(TX.raw.sheet, 4, 4), bumpScale: 1.2, roughness: r, metalness: m, side: T.DoubleSide });
    M.cyan = mat('#35aee0', 0.45, 0.1); M.rust = mat('#a87968', 0.8, 0.05); M.palesheet = mat('#c3d3cd', 0.6, 0.15); M.whitesheet = mat('#eceeea', 0.55, 0.1);
    const zc = (x, y) => gz(...at(x, y)), g = (id, y) => { const z = zc(0, y); return [new G(id, X, Y, A, z), z]; };

    // a shed: raised floor, two rows of posts, trusses, purlins, corrugated roof, seats and tube lights
    function shed(id, x0, x1, y, w, roof, H, kind) {
      const [k, z] = g(id, y), n = Math.max(2, Math.round((x1 - x0) / 3.3)), h = w / 2, st = (x1 - x0) / n, rise = kind === 'gable' ? 0.75 : 0.55, Z = v => kind === 'gable' ? H + rise * (1 - Math.abs(v) / (h + 0.7)) : H + rise * (0.5 - v / (2 * h + 1.4));
      if (kind !== 'low') { k.box('conc', x0 - 0.5, y - h, x1 + 0.5, y + h, -0.4, 0.18, 'granite'); pad(x0 - 0.5, y - h, x1 + 0.5, y + h, z + 0.18); }
      const base = 0.18;
      for (let i = 0; i <= n; i++) { const x = x0 + i * st; for (const v of [-h + 0.35, h - 0.35]) { k.box('steel', x - 0.055, y + v - 0.055, x + 0.055, y + v + 0.055, base, Z(v)); k.box('conc', x - 0.16, y + v - 0.16, x + 0.16, y + v + 0.16, base, base + 0.22); }
        bar(k, 'steel', [x, y - h - 0.6, Z(-h - 0.6) - 0.05], kind === 'gable' ? [x, y, Z(0) - 0.05] : [x, y + h + 0.6, Z(h + 0.6) - 0.05], 0.04); if (kind === 'gable') bar(k, 'steel', [x, y + h + 0.6, Z(h + 0.6) - 0.05], [x, y, Z(0) - 0.05], 0.04); bar(k, 'steel', [x, y - h + 0.35, H - 0.12], [x, y + h - 0.35, H - 0.12], 0.035); for (const v of [-h * 0.4, h * 0.4]) bar(k, 'steel', [x, y + v, H - 0.12], [x, y + v * 0.5, Z(v * 0.5) - 0.05], 0.025); }
      const X0 = x0 - 0.7, X1 = x1 + 0.7, L = X1 - X0, face = (v0, v1) => k.q(roof, [X0, y + v0, Z(v0) + 0.06], [X1, y + v0, Z(v0) + 0.06], [X1, y + v1, Z(v1) + 0.06], [X0, y + v1, Z(v1) + 0.06], ...U(L, Math.abs(v1 - v0)));
      if (kind === 'gable') { face(-h - 0.7, 0); face(0, h + 0.7); } else face(-h - 0.7, h + 0.7);
      for (const v of [-h * 0.66, -h * 0.05, h * 0.6]) bar(k, 'steel', [X0, y + v, Z(v)], [X1, y + v, Z(v)], 0.03);
      for (const v of [-h - 0.7, h + 0.7]) k.box('white', X0, y + v - 0.03, X1, y + v + 0.03, Z(v) - 0.16, Z(v) + 0.08);
      for (let i = 0; i < n; i++) { const a = x0 + i * st + 0.5, b = a + st - 1; k.box('steel', a, y - 0.22, b, y + 0.2, base + 0.42, base + 0.47); for (const q of [a + 0.2, b - 0.25]) k.box('black', q, y - 0.18, q + 0.05, y + 0.16, base, base + 0.42); k.box('lit', a + 0.4, y - 0.05, b - 0.4, y + 0.05, H - 0.24, H - 0.18); }
      k.done(); return z;
    }
    const zA = shed('BS-03', -12, -3.4, -18.6, 3, 'whitesheet', 3.3, 'gable'), zB = shed('BS-03', 4.2, 13, -18, 3, 'palesheet', 3.3, 'gable');

    // paved island along NH 66 with painted kerb, bollards and two long sheet-roofed sheds
    { const [k, z] = g('BB-02', -29.9), x0 = -29, x1 = 26, y0 = -31.6, y1 = -28.2; k.flat('terra', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.18); pad(x0, y0, x1, y1, z + 0.18);
      for (let x = x0; x < x1 - 0.1; x += 1) { const m = Math.round(x) % 2 ? 'white' : 'black'; for (const y of [y0, y1]) { k.q(m, [x, y, -0.4], [x + 1, y, -0.4], [x + 1, y, 0.2], [x, y, 0.2], ...U(1, 0.4)); const t = y + (y === y0 ? 0.18 : -0.18); k.q(m, [x, y, 0.2], [x + 1, y, 0.2], [x + 1, t, 0.2], [x, t, 0.2], ...U(1, 0.2)); } } for (const x of [x0, x1]) k.wall('white', x, y0, x, y1, -0.4, 0.2);
      for (let x = x0 + 0.6; x < x1; x += 1.8) { k.prism(Math.round((x - x0) / 1.8) % 2 ? 'white' : 'terra', W.circ(x, y0 + 0.42, 0.13, 10), 0.18, 0.72); } k.done(); }
    shed('BS-04', -8.5, 5.6, -29.7, 2.5, 'rust', 3, 'low'); shed('BS-04', 8, 21.5, -29.7, 2.5, 'sheet', 3, 'low');

    // bay lines: a lane for standing buses on both sides of the inner sheds and one along the island
    { const lines = new G('BB-01', X, Y, A, 0), B = (a, b, c, d, m = 'white') => { const q = [[a, b], [c, b], [c, d], [a, d]].map(p => [...p, zc(...p) + 0.045]); lines.q(m, ...q, ...U(1, 1)); };
      const bay = (a, b, y, w = 3.2, l = 0.12) => { for (const v of [y - w / 2, y + w / 2]) for (let x = a; x < b; x += 1) B(x, v - l / 2, Math.min(b, x + 1), v + l / 2, 'yellow'); for (const x of [a, b]) for (let v = y - w / 2; v < y + w / 2; v += 0.8) B(x - l / 2, v, x + l / 2, Math.min(y + w / 2, v + 0.8), 'yellow'); };
      for (const y of [-12.6, -22]) { bay(-18, -6.6, y); bay(6.6, 18, y); } bay(-20, -8.4, -26.3); bay(-6.6, 5, -26.3); bay(6.8, 18.4, -26.3);
      for (let x = -34; x < 30; x += 4) B(x, -24.15, x + 1.8, -24.03); lines.done(false); }

    // stepped blue walkway from the arch towards the road
    { const [k, z] = g('BS-05', -8), n = 6, y0 = 0.2, y1 = -16.2, st = (y1 - y0) / n, w = 2.8, cx = -0.7; k.box('conc', cx - w - 0.2, y1 - 0.4, cx + w + 0.2, y0, -0.7, 0.18, 'granite'); pad(cx - w - 0.2, y1 - 0.4, cx + w + 0.2, y0, z + 0.18);
      W.walkSolid = (x, y, r) => { const c = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => at(x + a, y + b)); for (let i = 0; i < 4; i++) W.solidWall(...c[i], ...c[(i + 1) % 4], z, z + 5, 'BS-05'); }; W.walkway(k, cx, y0 - 1.9, y1, w); void n; void st;
      k.done(); }
    void zA; void zB;
  };
})();
