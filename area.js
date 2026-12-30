// The station side as it was before the present rebuilding works, plus fences, gates,
// building names, two-wheeler parking and the drain around Ponnara Park.
// Building outlines and gate points come from open map data. Fence lines and heights are assumed.
(function () {
  const T = THREE, W = window.World; let D, scene, M, G, gz, along, plen, segd, inside;
  const lerp = (a, b, k) => a + (b - a) * k, U = [[0, 0], [1, 0], [1, 1], [0, 1]];

  function materials() {
    const S = o => new T.MeshStandardMaterial(Object.assign({ side: T.DoubleSide, roughness: 0.9, metalness: 0, envMapIntensity: 0.8 }, o));
    // chain link mesh
    const c = TX.cv(256), g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.strokeStyle = '#a9aeb0'; g.lineWidth = 5; for (let i = -256; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); }
    const t = TX.tex(c, 0.8, 0.8); M.mesh = S({ map: t, transparent: true, depthWrite: false, roughness: 0.6, metalness: 0.4 });
    // plaster with rain stains, for old walls and the inside of the channel
    const stain = (base, ink, n) => { const c = TX.cv(512), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { const x = TX.rnd() * 512, h = 60 + TX.rnd() * 300, w = 4 + TX.rnd() * 26, y = TX.rnd() * 90, q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, `rgba(${ink},${0.05 + TX.rnd() * 0.16})`); q.addColorStop(1, `rgba(${ink},0)`); g.fillStyle = q; g.fillRect(x, y, w, h); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${ink},${TX.rnd() * 0.1})`; g.fillRect(TX.rnd() * 512, TX.rnd() * 512, 2 + TX.rnd() * 6, 2 + TX.rnd() * 5); } return c; };
    M.weather = S({ map: TX.tex(stain('#eceae2', '70,66,56', 90), 14, 7) }); M.oldwall = S({ map: TX.tex(stain('#cfc6b2', '58,54,44', 120), 5, 2.4) }); M.grime = S({ map: TX.tex(stain('#8d877a', '24,26,20', 260), 4, 2.5), roughness: 0.75 });
    M.bamboo = S({ color: W.col('#c79a4b'), roughness: 0.8 });
  }

  /* ---- white two-storey building beside the station, with solar panels: as in the aerial photo ---- */
  function office() {
    const b = D.buildings[2415], p = []; if (W.bookingBlock) return W.bookingBlock(b); for (let i = 0; i < b[3].length; i += 2) p.push([b[3][i], b[3][i + 1]]);
    const z = Math.min(...p.map(q => gz(...q))), H = 8.4, g = new G('OF-01', 0, 0, 0, z), cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
    g.ring('weather', p, -1, H); g.flat('deck', p, H - 0.7);
    p.forEach((a, i) => { const c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / L, dy = (c[1] - a[1]) / L; let nx = dy, ny = -dx; if ((a[0] + c[0]) / 2 * nx + (a[1] + c[1]) / 2 * ny < cx * nx + cy * ny) { nx = -nx; ny = -ny; }
      const P = (u, o, h) => [a[0] + dx * u + nx * o, a[1] + dy * u + ny * o, h], R = (m, u0, u1, o, h0, h1) => g.q(m, P(u0, o, h0), P(u1, o, h0), P(u1, o, h1), P(u0, o, h1), [0, 0], [u1 - u0, 0], [u1 - u0, h1 - h0], [0, h1 - h0]), n = Math.floor(L / 2.9), s = L / n;
      R('grey', 0, L, 0.05, 3.75, 4.05); R('grey', 0, L, 0.08, H - 0.8, H - 0.55);
      for (let k = 0; k < n; k++) for (const h of [1, 4.9]) { const u = (k + 0.5) * s; R('dark', u - 0.75, u + 0.75, 0.03, h, h + 1.5); for (let j = 0; j < 4; j++) R('white', u - 0.74 + j * 0.48, u - 0.68 + j * 0.48, 0.06, h, h + 1.5); R('white', u - 0.8, u + 0.8, 0.07, h + 0.72, h + 0.79); g.q('white', P(u - 0.95, 0, h + 1.72), P(u + 0.95, 0, h + 1.72), P(u + 0.95, 0.6, h + 1.6), P(u - 0.95, 0.6, h + 1.6), ...U); } });
    // rows of panels laid along the long side
    let e = [0, 0]; p.forEach((a, i) => { const c = p[(i + 1) % p.length], d = [c[0] - a[0], c[1] - a[1]]; if (Math.hypot(...d) > Math.hypot(...e)) e = d; }); const l = Math.hypot(...e), ux = e[0] / l, uy = e[1] / l;
    for (let v = -10; v < 10; v += 2.1) for (let u = -16; u < 16; u += 2.1) { const Q = (s, t) => [cx + ux * (u + s) - uy * (v + t), cy + uy * (u + s) + ux * (v + t)]; if (![Q(-0.4, -0.4), Q(2.4, -0.4), Q(2.4, 2), Q(-0.4, 2)].every(q => inside(b[3], ...q))) continue; if (u < -9 && v < -2) continue; g.q('solar', [...Q(0, 0), H - 0.1], [...Q(2, 0), H - 0.1], [...Q(2, 1.6), H + 0.5], [...Q(0, 1.6), H + 0.5], [0, 0], [2, 0], [2, 1.6], [0, 1.6]); }
    for (let i = 0; i < 3; i++) { const q = [cx - ux * (11 - i * 1.7) + uy * 5, cy - uy * (11 - i * 1.7) - ux * 5]; g.prism('black', W.circ(...q, 0.7, 16), H - 0.7, H + 0.9); } g.done();
  }

  /* ---- small white house with a curved red roof, and the low red shed beside it ---- */
  function house() {
    const box = k => { const p = D.buildings[k][3], q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); let a = q[0], c = q[1]; q.forEach((v, i) => { const w = q[(i + 1) % q.length]; if (Math.hypot(w[0] - v[0], w[1] - v[1]) > Math.hypot(c[0] - a[0], c[1] - a[1])) { a = v; c = w; } }); const A = Math.atan2(c[1] - a[1], c[0] - a[0]), C = Math.cos(A), S = Math.sin(A), u = q.map(v => v[0] * C + v[1] * S), t = q.map(v => -v[0] * S + v[1] * C), m = [(Math.min(...u) + Math.max(...u)) / 2, (Math.min(...t) + Math.max(...t)) / 2]; return { x: m[0] * C - m[1] * S, y: m[0] * S + m[1] * C, A, l: (Math.max(...u) - Math.min(...u)) / 2, w: (Math.max(...t) - Math.min(...t)) / 2, z: Math.min(...q.map(v => gz(...v))) }; };
    const b = box(2416), g = new G('OF-02', b.x, b.y, b.A, b.z), { l, w } = b, n = 10; g.box('weather', -l, -w, l, w, -0.5, 6.2, 'deck'); g.box('redroof', -l - 0.9, -w - 0.9, l + 0.9, w + 0.9, 3.05, 3.25);
    for (let i = 0; i < n; i++) { const P = k => [(-1 + 2 * k / n) * (w + 0.35), 6.2 + 1.7 * Math.sin(k / n * Math.PI)], [y0, z0] = P(i), [y1, z1] = P(i + 1); g.q('redroof', [-l - 0.4, y0, z0], [l + 0.4, y0, z0], [l + 0.4, y1, z1], [-l - 0.4, y1, z1], [0, i], [2 * l, i], [2 * l, i + 1], [0, i + 1]); for (const x of [-l - 0.02, l + 0.02]) g.q('white', [x, y0, 6.2], [x, y1, 6.2], [x, y1, z1], [x, y0, z0], ...U); }
    for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) for (const h of [1, 4]) { g.panel('white', [[i * l * 0.62 - 0.65, h - 0.1], [i * l * 0.62 + 0.65, h - 0.1], [i * l * 0.62 + 0.65, h + 1.4], [i * l * 0.62 - 0.65, h + 1.4]], s * (w + 0.03)); g.panel('dark', [[i * l * 0.62 - 0.5, h], [i * l * 0.62 + 0.5, h], [i * l * 0.62 + 0.5, h + 1.3], [i * l * 0.62 - 0.5, h + 1.3]], s * (w + 0.06)); } g.done();
    const c = box(2417), k = new G('OF-02', c.x, c.y, c.A, c.z); k.box('oldwall', -c.l, -c.w, c.l, c.w, -0.5, 3, null); for (const s of [-1, 1]) { k.q('redroof', [-c.l - 0.5, s * (c.w + 0.5), 2.9], [c.l + 0.5, s * (c.w + 0.5), 2.9], [c.l + 0.5, 0, 4], [-c.l - 0.5, 0, 4], [0, 0], [2 * c.l, 0], [2 * c.l, c.w], [0, c.w]); k.q('oldwall', [s * c.l, -c.w, 3], [s * c.l, c.w, 3], [s * c.l, 0, 4], [s * c.l, 0, 4], ...U); for (let i = 0; i < 6; i++) { const x = -c.l + (i + 0.5) * c.l / 3; k.panel('dark', [[x - 0.6, i % 3 ? 1 : 0], [x + 0.6, i % 3 ? 1 : 0], [x + 0.6, 2.2], [x - 0.6, 2.2]], s * (c.w + 0.04)); } } k.done();
  }

  // names on the front of buildings that the map data names
  const NAMES = { 2281: 'KTDC GRAND CHAITHRAM', 2294: 'SREEKUMAR  ·  SREE VISAKH', 2464: 'KAIRALI  ·  SREE  ·  NILA', 2434: 'APOLLO DIMORA', 2508: 'GREENLAND LODGING', 2396: 'ARYAAS', 2647: 'CORDIAL SOPANAM', 2627: 'ARISTO HOTEL', 2462: 'SAMGAMAM TOURIST HOME', 2495: 'THAMPANOOR JUMA MASJID' };
  function names() {
    for (const k in NAMES) { const b = D.buildings[k]; if (!b) continue; b[0] = b[0] || NAMES[k].replace(/\S+/g, w => w[0] + w.slice(1).toLowerCase()); const p = b[3]; let best = null;
      for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, L = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]); if (L < 5) continue; const x = (p[i] + p[j]) / 2, y = (p[i + 1] + p[j + 1]) / 2; let d = 1e9; for (const r of D.roads) if (r.c > 0) d = Math.min(d, segd(r.p, x, y) - (r.c > 1 ? 6 : 0)); if (!best || d - L * 0.25 < best.s) best = { s: d - L * 0.25, x, y, L, a: Math.atan2(p[j + 1] - p[i + 1], p[j] - p[i]) }; }
      if (!best) continue; let { x, y, a } = best, nx = Math.sin(a), ny = -Math.cos(a); if (inside(p, x + nx * 0.6, y + ny * 0.6)) { a += Math.PI; nx = -nx; ny = -ny; } const w = Math.min(best.L * 0.8, 13), H = Math.max(1, Math.round(b[1] / 3.25)) * 3.25; W.signAt(NAMES[k], x + nx * 0.3, y + ny * 0.3, a, gz(x, y) + (H > 9 ? H - 1.2 : H + 0.1), w, w / 9, '#f3efe4', ['#8d1420', '#1b3f7a', '#1f5c46'][k % 3]); }
  }

  /* ---- can a fence stand here? ---- */
  let bb, front; const inB = (x, y, m = 0) => bb.some(b => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m && (inside(b[4], x, y) || (m && segd(b[5], x, y) < m)));
  const free = (x, y, own) => !inB(x, y, 0.5) && !front.some(l => segd(l, x, y) < 9.5) && !D.roads.some(r => r !== own && segd(r.p, x, y) < r.w / 2 + 0.6) && !D.rails.some(r => segd(r, x, y) < 2.6) && !W.plat.some(p => inside(p, x, y)) && !W.thodu.some(c => Math.hypot(c.x - x, c.y - y) < 3.6) && !D.green.some(p => inside(p, x, y)) && !(x > 5 && x < 170 && y > -45 && y < 60) && !(x > -45 && x < 95 && y > 40 && y < 150);

  // kinds: 0 old plaster wall, 1 stone wall with rail bars on top, 2 chain link on posts
  function piece(g, kind, a, b, i) {
    const z = Math.min(gz(...a), gz(...b)), P = k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], bar = W.bar;
    if (kind === 0) { g.wall('oldwall', ...a, ...b, z - 0.4, z + 1.7); bar(g, 'conc', [...a, z + 1.75], [...b, z + 1.75], 0.13); if (i % 2 === 0) g.box('conc', a[0] - 0.17, a[1] - 0.17, a[0] + 0.17, a[1] + 0.17, z - 0.4, z + 1.95); }
    if (kind === 1) { g.wall('rubble', ...a, ...b, z - 0.4, z + 1.35); bar(g, 'conc', [...a, z + 1.4], [...b, z + 1.4], 0.16); W.solidWall(...a, ...b, z, z + 2.4); bar(g, 'conc', [...a, z + 1.4], [...a, z + 2.45], 0.09); for (const h of [1.8, 2.25]) bar(g, 'iron', [...a, z + h], [...b, z + h], 0.045); }
    if (kind === 2) { g.wall('conc', ...a, ...b, z - 0.4, z + 0.35); g.wall('mesh', ...a, ...b, z + 0.35, z + 2.1); bar(g, 'steel', [...a, z], [...a, z + 2.2], 0.04); bar(g, 'steel', [...a, z + 2.1], [...b, z + 2.1], 0.022); }
  }
  function gate(g, a, b) {
    const z = Math.min(gz(...a), gz(...b)), bar = W.bar, P = k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; for (const p of [a, b]) { g.box('cream', p[0] - 0.24, p[1] - 0.24, p[0] + 0.24, p[1] + 0.24, z - 0.3, z + 2.2); g.box('conc', p[0] - 0.33, p[1] - 0.33, p[0] + 0.33, p[1] + 0.33, z + 2.2, z + 2.34); }
    W.solidWall(...a, ...b, z, z + 1.9); for (const h of [0.2, 1.1, 1.8]) bar(g, 'railgreen', [...a, z + h], [...b, z + h], 0.03); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.16); for (let i = 1; i < n; i++) bar(g, 'railgreen', [...P(i / n), z + 0.2], [...P(i / n), z + 1.8], 0.012);
  }

  W.fences = () => {
    bb = D.buildings.map(b => { let q = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < b[3].length; i += 2) q = [Math.min(q[0], b[3][i]), Math.min(q[1], b[3][i + 1]), Math.max(q[2], b[3][i]), Math.max(q[3], b[3][i + 1])]; return [...q, b[3], [...b[3], b[3][0], b[3][1]]]; }).filter(b => b[0] < 440 && b[2] > -440 && b[1] < 350 && b[3] > -350); front = W.FRONT;
    const all = [];
    // railway boundary: north side west and east of the station, south side along the yard, and Power House Road
    const rl = new G('FN-02'), lines = [[1, [-300, 44, -262, 38, -205, 27.5, -170, 21, -155, 12, -128, 6]], [1, [176, -48, 200, -53.5, 262, -68, 362, -91]], [1, [-98, -106, -60, -114, 0, -128, 52, -141]], [1, [52, -141, 100, -150, 150, -164, 215, -172, 330, -168]], [2, [-300, -52, -232, -72, -205, -78, -160, -99]], [0, [-255, -148, -205, -160, -190, -166]], [0, [-118, -186, -60, -198, 40, -222]]]; let k = 0;
    for (const [kind, p] of lines) { const L = plen(p), n = Math.round(L / 2.6); for (let i = 0; i < n; i++) { const a = along(p, i / n * L).slice(0, 2), b = along(p, (i + 1) / n * L).slice(0, 2); if (free(...a) && free(...b) && free((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) { piece(rl, kind, a, b, i); all.push([...a, ...b]); k++; } } } rl.done();
    // compound walls and fences along the roads, wherever no building stands at the road edge
    const g = new G('FN-01'), gt = new G('FN-04'), seen = {}, near = (x, y) => { const c = seen[`${Math.round(x / 3)},${Math.round(y / 3)}`]; return c; }; let gates = 0;
    D.roads.forEach((r, ri) => { if (r.b || r.c < 1 || r.L < 12) return; for (const s of [-1, 1]) { const o = s * (r.w / 2 + (r.c > 1 ? 2.4 : 0.9)), n = Math.floor(r.L / 3), Q = d => { const [x, y, a] = along(r.p, d); return [x - Math.sin(a) * o, y + Math.cos(a) * o]; }; const kind = r.c > 1 ? [0, 1, 0, 2][(ri + (s > 0 ? 1 : 0)) % 4] : [0, 2, 1, 0, 0][(ri * 3 + (s > 0 ? 1 : 0)) % 5];
      for (let i = 0; i < n; i++) { const a = Q(i * 3), b = Q(i * 3 + 3), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (Math.abs(m[0]) > 430 || Math.abs(m[1]) > 340 || Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) continue; if (inB(...m, 2.2) || near(...m) || !free(...a, r) || !free(...b, r) || segd(r.p, ...a) < Math.abs(o) - 0.3 || segd(r.p, ...b) < Math.abs(o) - 0.3) continue; seen[`${Math.round(m[0] / 3)},${Math.round(m[1] / 3)}`] = r === near(...m) ? 0 : 1; all.push([...a, ...b]);
        if (i % 9 === 5) { if (gates++ % 2 === 0) gate(gt, a, b); continue; } piece(g, kind, a, b, i); } } });
    // gates at the mapped gate points, turned to face along the nearest road
    for (const [x, y] of [[-143.2, 82.6], [-125.5, -187.9], [-148.7, -176], [-181.9, -170], [-230.4, -159.4], [-254, -178.9], [-199.2, 154.7]]) { let b = null; for (const r of D.roads) { if (r.c < 1 || r.b) continue; const d = segd(r.p, x, y); if (!b || d < b.d) { const L = r.L; let q = null; for (let t = 0; t <= L; t += 1) { const v = along(r.p, t), e = Math.hypot(v[0] - x, v[1] - y); if (!q || e < q.e) q = { e, a: v[2] }; } b = { d, a: q.a }; } } const a = b.a + (b.d < 2.5 ? Math.PI / 2 : 0), w = 2.4, z = gz(x, y); for (const s of [-1, 1]) { const p = [x + Math.cos(a) * w * s, y + Math.sin(a) * w * s]; if (inBld(...p)) continue; gt.box('cream', p[0] - 0.28, p[1] - 0.28, p[0] + 0.28, p[1] + 0.28, z - 0.3, z + 2.5); gt.box('conc', p[0] - 0.38, p[1] - 0.38, p[0] + 0.38, p[1] + 0.38, z + 2.5, z + 2.65); } }
    g.done(); gt.done();
    // mesh above the parapets of the open thodu
    const t = new G('FN-03'), C = W.thodu; for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1]; if (a.cov || b.cov || W.underRoad(a) || W.underRoad(b)) continue; for (const s of [-1, 1]) { const O = c => [c.x + c.nx * s * (c.w + 0.2), c.y + c.ny * s * (c.w + 0.2)], p = O(a), q = O(b), z = gz(a.x, a.y) + 0.9, y = gz(b.x, b.y) + 0.9; t.q('mesh', [...p, z], [...q, y], [...q, y + 1.1], [...p, z + 1.1], [0, 0], [3, 0], [3, 1.1], [0, 1.1]); W.bar(t, 'steel', [...p, z], [...p, z + 1.15], 0.035); W.bar(t, 'steel', [...p, z + 1.1], [...q, y + 1.1], 0.02); } } t.done();
    // low picket fence around the planting west of the station towers, with the planted strip behind it
    { const e = new G('FN-05'), q = [[74, 0.2], [80, -3], [79.1, -4.9], [73.1, -1.8]], n = [[0, 1, 2, 3]]; for (const [a, b, c, d] of n) { const V = i => [...q[i], gz(...q[i]) + 0.14]; e.q('grass', V(a), V(b), V(c), V(d), [0, 0], [8, 0], [8, 2], [0, 2]); } for (const [a, b] of [[1, 2], [2, 3], [3, 0]]) { const p = q[a], r = q[b], zp = gz(...p), zr = gz(...r); e.q('conc', [...p, zp - 0.2], [...r, zr - 0.2], [...r, zr + 0.2], [...p, zp + 0.2], [0, 0], [3, 0], [3, 0.4], [0, 0.4]); } e.done(); }
    const f = new G('FN-05'), fp = [74, 0.2, 80, -3]; for (let d = 0, L = plen(fp); d < L; d += 0.22) { const [x, y] = along(fp, d), z = gz(x, y); W.bar(f, 'bamboo', [x, y, z], [x, y, z + 1.05], 0.035); if (d + 0.22 < L) { const [u, v] = along(fp, d + 0.22); for (const h of [0.35, 0.8]) W.bar(f, 'bamboo', [x, y, z + h], [u, v, z + h], 0.025); W.solidWall(x, y, u, v, z, z + 1.05); } } f.done();
    W.fenceLines = all; names(); parkDrain(); W.fenceStats = { railway: k * 2.6, road: all.length * 3, gates };
  };

  // grass blades on the lawns near the station front: Ponnara Park, the traffic islands and the fenced strip
  W.blades = () => {
    const phone = matchMedia('(pointer: coarse)').matches, r = TX.rnd, n = phone ? 16000 : 60000, R = W.ring.flat(), L = [[W.ring.map(p => [128 + (p[0] - 128) * 0.93, 17 + (p[1] - 17) * 0.93]).flat(), (x, y) => W.gz(128, 17) + 0.36], ...D.green.filter(p => Math.hypot(p[0] - 80, p[1] - 20) < 75 && !W.inside(R, p[0], p[1])).map(p => [p, W.gz]), [[74, 0.2, 80, -3, 79.1, -4.9, 73.1, -1.8], (x, y) => W.gz(x, y) + 0.14]].map(([p, z]) => { let A = 0, b = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; A += p[i] * p[j + 1] - p[j] * p[i + 1]; b = [Math.min(b[0], p[i]), Math.max(b[1], p[i]), Math.min(b[2], p[i + 1]), Math.max(b[3], p[i + 1])]; } return { p, z, A: Math.abs(A / 2), b }; }), T0 = L.reduce((a, l) => a + l.A, 0);
    const v = [], N = []; for (let k = 0; k < 9; k++) { const a = r() * 6.28, c = Math.cos(a), s = Math.sin(a), d = r() * 0.16, ox = c * d, oz = s * d, h = 0.07 + r() * 0.09, l = 0.02 + r() * 0.06; v.push(ox - s * 0.009, 0, oz + c * 0.009, ox + s * 0.009, 0, oz - c * 0.009, ox + c * l, h, oz + s * l); for (let i = 0; i < 3; i++) N.push(0, 1, 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const m = new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: 1, envMapIntensity: 0.8 }), q = new T.InstancedMesh(g, m, n), o = new T.Object3D(), c = new T.Color(); let k = 0;
    m.userData.worn = true; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };   // lit like the ground it grows from
    for (const l of L) for (let i = 0, e = Math.round(n * l.A / T0); i < e && k < n; i++) { const x = l.b[0] + r() * (l.b[1] - l.b[0]), y = l.b[2] + r() * (l.b[3] - l.b[2]); if (!W.inside(l.p, x, y)) { if (r() < 0.98) i--; continue; } o.position.set(x, l.z(x, y) - 0.005, -y); o.rotation.y = r() * 6; o.scale.setScalar(0.8 + r() * 0.8); o.updateMatrix(); q.setMatrixAt(k, o.matrix); q.setColorAt(k++, c.setRGB(0.12 + r() * 0.1, 0.165 + r() * 0.08, 0.045 + r() * 0.03)); }
    q.count = k; q.receiveShadow = true; q.frustumCulled = false; q.userData.lawn = true; W.scene.add(q); W.lawn = q;
  };

  // storm drain around Ponnara Park: public reports say it circles the park and joins the thodu
  function parkDrain() {
    const R = W.ring, cx = 128, cy = 17, L = []; R.forEach((p, i) => { const q = R[(i + 1) % R.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); for (let k = 0; k < n; k++) { const x = lerp(p[0], q[0], k / n), y = lerp(p[1], q[1], k / n), d = Math.hypot(x - cx, y - cy), s = (d - 0.1) / d; L.push([cx + (x - cx) * s, cy + (y - cy) * s]); } });
    const F = W.footDrain, w = 0.75, g = new G('FD-03'), n = L.length; let join = [0, 0, 1e9]; L.forEach((p, i) => F.line.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (q[0] < 104 && d < join[2]) join = [i, j, d]; })); const bed0 = F.bed[join[1]] + 0.08;
    const V = (i, k, z) => { const p = L[(i + n) % n], a = L[(i + n - 1) % n], b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k, z]; }, bz = i => { const d = Math.min((i - join[0] + n) % n, (join[0] - i + n) % n) * 2; return Math.min(gz(...L[(i + n) % n]) - 0.9, bed0 + d / 400); };
    const run = (A, B, za, zb, ga, gb) => { g.q('channel', A(-w, za), B(-w, zb), B(w, zb), A(w, za), ...U); g.q('flow', A(-w, za + 0.3), B(-w, zb + 0.3), B(w, zb + 0.3), A(w, za + 0.3), ...U); for (const s of [-1, 1]) for (const k of [w, w + 0.15]) g.q('channel', A(s * k, za - 0.12), B(s * k, zb - 0.12), B(s * k, gb), A(s * k, ga), ...U); };
    for (let i = 0; i < n; i++) run((k, z) => V(i, k, z), (k, z) => V(i + 1, k, z), bz(i), bz(i + 1), gz(...L[i]) - 0.15, gz(...L[(i + 1) % n]) - 0.15);
    const a = L[join[0]], b = F.line[join[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; run((k, z) => [a[0] + nx * k, a[1] + ny * k, z], (k, z) => [b[0] + nx * k, b[1] + ny * k, z], bed0, bed0 - 0.08, gz(...a) - 0.15, gz(...b) - 0.15);
    g.done(false); for (const m of scene.children) if (m.userData.asset === 'FD-03') { m.userData.layer = 'util'; m.userData.kind = 'storm'; m.visible = false; }
    // iron grates in the kerb around the park
    const h = new G('GR'); for (let i = 0; i < n; i += 5) { const z = gz(...L[i]) + 0.05, o = 0.75; h.q('iron', V(i, o - 0.25, z), V(i + 1, o - 0.25, z), V(i + 1, o + 0.2, z), V(i, o + 0.2, z), ...U); } h.done(false); W.parkDrain = { len: n * 2 + l };
  }

  // two-wheeler bays, painted lines only
  function bays() {
    const g = new G('PK-02'); for (const p of [[192.6, -9.9, 180.9, -7.1, 151.5, -9.3, 148.7, -13.3, 152, -26, 186.5, -30.5], [273.5, -29, 197.3, -10.4, 193.1, -27.4, 191, -36.4, 269, -54.3]]) for (let u = 0; u < 90; u += 1) for (const v of [0, 5.5, 11, 16.5]) { const x = p[p.length - 2] - 30 + u, y = p[p.length - 1] - 16 + v; const q = [[x, y], [x + 0.35, y + 1.9]]; if (!q.every(o => inside(p, ...o) && !inBld(...o) && !D.roads.some(r => segd(r.p, ...o) < r.w / 2 + 0.5))) continue; const z = gz(x, y) + 0.05; g.q('white', [x, y, z], [x + 0.07, y, z], [x + 0.42, y + 1.9, z], [x + 0.35, y + 1.9, z], ...U); } g.done(false);
  }
  const inBld = (x, y) => D.buildings.some(b => Math.abs(b[3][0] - x) < 60 && Math.abs(b[3][1] - y) < 60 && inside(b[3], x, y));
  W.past = (d, sc) => { D = d; scene = sc; ({ M, G, gz, along, plen, segd, inside } = W); materials(); office(); house(); bays(); };
})();
