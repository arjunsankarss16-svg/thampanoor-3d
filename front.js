/* Station front and street furniture along NH 66: temple, entrance arch, footpath with the drain below it,
   railings, walls, boards and bus shelters. Positions follow map outlines and the road edge; sizes are estimates. */
(function () {
  const T = window.THREE, TX = window.TX, W = window.World, OUT = 4.9, WIDE = 2.7;
  let D, scene, M, G, gz, along, plen;
  const lerp = (a, b, k) => a + (b - a) * k;

  // Path beside a road centreline, on its left when walking along p
  const offset = (p, k, step = 2) => { const L = W.plen(p), o = []; for (let d = 0; d <= L + 0.01; d += step) { const a = W.along(p, Math.max(0, d - 3)), b = W.along(p, Math.min(L, d + 3)), q = W.along(p, Math.min(d, L)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); o.push([q[0] - Math.sin(t) * k, q[1] + Math.cos(t) * k, t, d]); } return o; };
  const JUNCTION = [199, -7, 176, -4, 141, -7, 133, -7, 105, 1], HIGHWAY = [105, 1, 62, 20, -52, 38, -104, 46, -262, 63], NORTH = [103, 37, 94, 31, 84, 28, 65, 30, -50, 49, -150, 62, -260, 73];
  const E = { x0: 98.5, y0: -4, x1: 83.5, y1: -7.5 };                                  // feet of the entrance arch

  function materials() {
    const S = o => new T.MeshStandardMaterial(Object.assign({ side: T.DoubleSide, roughness: 0.9, metalness: 0, envMapIntensity: 0.8 }, o)), flat = c => S({ color: W.col(c), roughness: 0.75 });
    M.terra = S({ map: TX.tex(TX.raw.paving, 3, 3), color: W.col('#cf8a72') }); M.cover = S({ map: TX.tex(TX.raw.deck, 5, 5), color: W.col('#c9c4b8') }); M.maroon = flat('#7c2a2c'); M.saffron = flat('#e8862a'); M.pink = flat('#d98a93'); M.gold = S({ color: W.col('#d2a03a'), roughness: 0.4, metalness: 0.5 }); M.sky = flat('#5a9cc4'); M.leafgreen = flat('#3f8f62'); M.railgreen = S({ color: W.col('#2f4a3c'), roughness: 0.6, metalness: 0.4 }); M.sand = S({ map: TX.tex(TX.raw.deck, 4, 4), color: W.col('#b99a72'), roughness: 1 }); M.net = S({ color: W.col('#2f7d55'), roughness: 1, transparent: true, opacity: 0.86 }); M.royal = flat('#2b4f9e'); M.redpaint = flat('#b7272c'); M.cone = flat('#e2562a'); M.blank = flat('#eceae4'); M.channel = S({ color: W.col('#8fd8cf'), emissive: W.col('#35c0b0'), emissiveIntensity: 0.18 });
    const h = TX.cv(256), g = h.getContext('2d'); g.fillStyle = '#33491f'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = TX.rnd(); g.fillStyle = `rgb(${40 + v * 60},${66 + v * 70},${24 + v * 28})`; g.beginPath(); g.ellipse(TX.rnd() * 256, TX.rnd() * 256, 7, 3, TX.rnd() * 6, 0, 7); g.fill(); } M.hedge = S({ map: TX.tex(h, 1.6, 1.6), roughness: 1 });
    // made-up posters: colour blocks and bars only, no real brands or people
    const c = TX.cv(1024, 512), p = c.getContext('2d'), C = [['#f2c230', '#b7272c'], ['#e9e6dc', '#2b4f9e'], ['#1f6f63', '#f4e6b8'], ['#c33b34', '#fbf2df'], ['#2f4f8f', '#f3c84b'], ['#f4efe2', '#a5342f'], ['#e58a2f', '#40251a'], ['#7b3f73', '#f6dfe4']];
    C.forEach(([a, b], i) => { const x = (i % 4) * 256, y = (i >> 2) * 256; p.fillStyle = a; p.fillRect(x, y, 256, 256); p.fillStyle = b; p.fillRect(x + 20, y + 24, 216, 40); p.fillRect(x + 20, y + 78, 130 + i * 9, 18); p.globalAlpha = 0.55; if (i % 2) { p.beginPath(); p.arc(x + 178, y + 165, 50, 0, 7); p.fill(); } else p.fillRect(x + 120, y + 120, 112, 96); p.globalAlpha = 1; for (let k = 0; k < 4; k++) p.fillRect(x + 20, y + 124 + k * 26, 82 - k * 9, 10); p.strokeStyle = 'rgba(0,0,0,.3)'; p.lineWidth = 6; p.strokeRect(x + 3, y + 3, 250, 250); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; M.poster = S({ map: t, roughness: 0.7 });
  }
  // square bar between two points
  function bar(g, m, a, b, r) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, l = Math.hypot(dx, dy); const u = l > 0.01 ? [-dy / l * r, dx / l * r, 0] : [r, 0, 0], v = l > 0.01 ? [-dx * dz / (l * L) * r, -dy * dz / (l * L) * r, l / L * r] : [0, r, 0], P = (q, s, t) => [q[0] + u[0] * s + v[0] * t, q[1] + u[1] * s + v[1] * t, q[2] + u[2] * s + v[2] * t], U = [[0, 0], [L, 0], [L, 0.2], [0, 0.2]]; for (const [s, t, s2, t2] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.q(m, P(a, s, t), P(b, s, t), P(b, s2, t2), P(a, s2, t2), ...U); }
  const poster = (g, k, a, b, z0, z1) => { const u = (k % 4) / 4 + 0.004, v = k % 8 < 4 ? 0.504 : 0.004; g.q('poster', [...a, z0], [...b, z0], [...b, z1], [...a, z1], [u, v], [u + 0.242, v], [u + 0.242, v + 0.492], [u, v + 0.492]); };
  // pipe railing painted in black and white bands
  function railing(g, L, ok, h = 0.95, z0 = 0.16) { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (!ok(a) || !ok(b)) continue; W.solidWall(a[0], a[1], b[0], b[1], gz(a[0], a[1]) - 0.5, gz(a[0], a[1]) + 1.2); const A = gz(a[0], a[1]) + z0, B = gz(b[0], b[1]) + z0, P = (k, z) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(A, B, k) + z]; for (const z of [h * 0.5, h]) for (let k = 0; k < 4; k++) bar(g, k % 2 ? 'white' : 'black', P(k / 4, z), P((k + 1) / 4, z), 0.035); for (let k = 0; k < 3; k++) bar(g, k % 2 ? 'white' : 'black', P(0, k * h / 3), P(0, (k + 1) * h / 3), 0.045); } }

  const inB = (x, y, skip) => D.buildings.some((b, i) => !W.SPECIAL.has(i) && i !== skip && W.inside(b[3], x, y));
  let S1, S2, SN;                                                                     // footpath lines: junction side, highway side, terminal side
  const open1 = q => q[0] > 100.5 && q[0] < 192 && !(q[0] > 147 && q[0] < 157), open2 = q => q[0] < 77 && q[0] > -246 && !(q[0] < 6.5 && q[0] > -1);
  const openN = q => q[0] < 92 && q[0] > -246 && !(q[0] > 52 && q[0] < 63) && !(q[0] > -44 && q[0] < 63);

  /* ---- footpaths with kerbs, and the drain that runs below them ---- */
  function footpaths() {
    const g = new G('FP-01'), c = new G('FD-02');
    const across = q => q[0] > -246 && q[0] < 192;                                       // entrances: the path drops to road level and the drain slabs lie flush
    const lay = (p, s, ok, drain) => { const N = Math.floor(W.plen(p)); const I = offset(p, s * OUT, 1), O = offset(p, s * (OUT + WIDE), 1), Z = q => gz(q[0], q[1]); for (let i = 0; i < I.length - 1; i++) { const a = I[i], b = I[i + 1], e = O[i], f = O[i + 1]; const A1 = ok(a), B1 = ok(b), gap = !A1 && !B1; if (gap && !(drain && across(a) && across(b))) continue; const ta = A1 ? 0.17 : 0.03, tb = B1 ? 0.17 : 0.03, R = (q, r, k) => [lerp(q[0], r[0], k), lerp(q[1], r[1], k), Z(q) + (q === b || q === f ? tb : ta)], m = gap ? 'conc' : i % 2 ? 'white' : 'black', pave = gap ? 'conc' : 'terra', U = [[0, 0], [1, 0], [1, 0.3], [0, 0.3]];
      g.q(m, [a[0], a[1], Z(a) - 0.15], [b[0], b[1], Z(b) - 0.15], R(b, f, 0), R(a, e, 0), ...U); g.q(m, R(a, e, 0), R(b, f, 0), R(b, f, 0.09), R(a, e, 0.09), ...U);
      if (drain) { g.q(pave, R(a, e, 0.09), R(b, f, 0.09), R(b, f, 0.34), R(a, e, 0.34), [i, 0], [i + 1, 0], [i + 1, 0.7], [i, 0.7]); g.q(pave, R(a, e, 0.76), R(b, f, 0.76), R(b, f, 1), R(a, e, 1), [i, 2], [i + 1, 2], [i + 1, 2.7], [i, 2.7]); } else g.q('terra', R(a, e, 0.09), R(b, f, 0.09), R(b, f, 1), R(a, e, 1), [i, 0], [i + 1, 0], [i + 1, 2.5], [i, 2.5]);
      g.q('conc', [e[0], e[1], Z(e) - 0.15], [f[0], f[1], Z(f) - 0.15], R(b, f, 1).map((v, j) => j < 2 ? v : Z(f) + tb), R(a, e, 1), ...U); } };
    lay(JUNCTION, 1, open1, true); lay(HIGHWAY, 1, open2, true); lay(NORTH, -1, openN, false);
    // the drain line carries on under the entrances, so it is one run on each side of the thodu
    const P = [...offset(JUNCTION, OUT + WIDE * 0.55, 1).filter(q => q[0] < 192 && q[0] > 101), ...offset(HIGHWAY, OUT + WIDE * 0.55, 1).filter(q => q[0] < 95 && q[0] > -246)]; const line = [P[0]]; for (const q of P) { const l = line[line.length - 1], d = Math.hypot(q[0] - l[0], q[1] - l[1]); const n = Math.floor(d); for (let k = 1; k <= n; k++) line.push([lerp(l[0], q[0], k / n), lerp(l[1], q[1], k / n)]); }
    let hit = 0, best = 1e9, th = null; line.forEach((q, i) => { for (const t of W.thodu) { const d = Math.hypot(t.x - q[0], t.y - q[1]); if (d < best) { best = d; hit = i; th = t; } } }); const w = 0.5, gap = 3;
    const n = line.length, gr = line.map(q => gz(q[0], q[1])), bed = new Array(n); bed[hit] = Math.min(gr[hit] - 1.35, Math.max(th.bed + 1.1, gr[hit] - 2.1)); for (const s of [-1, 1]) for (let i = hit + s; i >= 0 && i < n; i += s) bed[i] = Math.min(gr[i] - 1.05, bed[i - s] + 1 / 300) < bed[i - s] ? bed[i - s] : Math.min(gr[i] - 1.05, Math.max(bed[i - s] + 1 / 300, gr[i] - 1.45));
    const nor = line.map((q, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(n - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), ch = new G('FD-01'), U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const V = (i, k, z) => [line[i][0] + nor[i][0] * k, line[i][1] + nor[i][1] * k, z];
    for (let i = 0; i < n - 1; i++) { const j = i + 1; if (Math.abs(i - hit) >= gap) { ch.q('channel', V(i, -w, bed[i]), V(j, -w, bed[j]), V(j, w, bed[j]), V(i, w, bed[i]), ...U); ch.q('flow', V(i, -w, bed[i] + 0.28), V(j, -w, bed[j] + 0.28), V(j, w, bed[j] + 0.28), V(i, w, bed[i] + 0.28), ...U); for (const s of [-1, 1]) for (const k of [w, w + 0.14]) ch.q('channel', V(i, s * k, bed[i] - 0.12), V(j, s * k, bed[j] - 0.12), V(j, s * k, gr[j] + 0.02), V(i, s * k, gr[i] + 0.02), ...U); }
      const grate = i % 14 === 7, up = q => (q[0] > 100.5 ? open1(q) : open2(q)) ? 0.19 : 0.05, L = (k, t) => { const a = V(i, k, gr[i] + up(line[i])), b = V(j, k, gr[j] + up(line[j])); return a.map((v, e) => lerp(v, b[e], t)); }; for (const h of [0, 0.5]) c.q(grate ? 'iron' : 'cover', L(-w - 0.06, h + 0.02), L(w + 0.06, h + 0.02), L(w + 0.06, h + 0.48), L(-w - 0.06, h + 0.48), [0, h], [1.1, h], [1.1, h + 0.48], [0, h + 0.48]); c.q('dark', L(-w - 0.05, 0).map((v, e) => e === 2 ? v - 0.015 : v), L(w + 0.05, 0).map((v, e) => e === 2 ? v - 0.015 : v), L(w + 0.05, 1).map((v, e) => e === 2 ? v - 0.015 : v), L(-w - 0.05, 1).map((v, e) => e === 2 ? v - 0.015 : v), ...U);
      if (!grate) for (const s of [-0.28, 0.28]) { const a = L(s - 0.05, 0.21), b = L(s + 0.05, 0.21), e = L(s + 0.05, 0.29), f = L(s - 0.05, 0.29); for (const q of [a, b, e, f]) q[2] += 0.012; c.q('dark', a, b, e, f, ...U); } }
    // short links into the thodu from both sides
    for (const i of [Math.max(0, hit - gap), Math.min(n - 1, hit + gap)]) { const a = V(i, 0, bed[i] + 0.3); bar(ch, 'channel', a, [lerp(a[0], th.x, 0.55), lerp(a[1], th.y, 0.55), Math.max(th.bed + 0.95, bed[i] + 0.1)], 0.4); }
    g.done(); c.done(); ch.done(false); for (const m of scene.children) if (m.userData.asset === 'FD-01') { m.userData.layer = 'util'; m.userData.kind = 'storm'; m.visible = false; } W.footDrain = { len: n - 1, line, bed, gr, hit };
  }

  /* ---- small temple in front of the station ---- */
  function flag(g, x, y, z, h, m) { bar(g, 'steel', [x, y, z], [x, y, z + h], 0.03); g.q(m, [x, y, z + h], [x, y, z + h - 0.8], [x + 0.95, y + 0.25, z + h - 0.5], [x + 0.95, y + 0.25, z + h - 0.45], [0, 0], [0, 1], [1, 1], [1, 0]); }
  function temple() {
    W.temple();                                                                        // temple.js
    const A = Math.atan2(-3.6, 11.3), g = new G('TP-02', 51.8, 14.6, A, gz(46, 14)); // compound wall and kiosks west of it; x along the road, y towards the road
    const roof = (x0, x1, y0, y1, z, h, m) => { const r = Math.min(x1 - x0, y1 - y0) / 2, c = (y0 + y1) / 2, a = [x0 + r, c, z + h], b = [x1 - r, c, z + h], L = x1 - x0, Q = Math.hypot(r, h); g.q(m, [x0, y0, z], [x1, y0, z], b, a, [0, 0], [L, 0], [L - r, Q], [r, Q]); g.q(m, [x1, y1, z], [x0, y1, z], a, b, [0, 0], [L, 0], [L - r, Q], [r, Q]); g.q(m, [x0, y1, z], [x0, y0, z], a, a, [0, 0], [2 * r, 0], [r, Q], [r, Q]); g.q(m, [x1, y0, z], [x1, y1, z], b, b, [0, 0], [2 * r, 0], [r, Q], [r, Q]); };
    // striped compound wall, broken at the entrance
    const stripes = (a, b, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.42); for (let i = 0; i < n; i++) { const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)]; g.wall(i % 2 ? 'maroon' : 'saffron', ...p, ...q, -0.3, h); } const l = [-(b[1] - a[1]) / L * 0.12, (b[0] - a[0]) / L * 0.12]; g.flat('conc', [[a[0] - l[0], a[1] - l[1]], [b[0] - l[0], b[1] - l[1]], [b[0] + l[0], b[1] + l[1]], [a[0] + l[0], a[1] + l[1]]], h); };
    stripes([-10, -0.5], [4.6, -0.5], 1.55); stripes([-10, -9], [-10, -0.5], 1.55);
    for (const x of [-7.6, -3.4]) { g.box('saffron', x - 1.3, -4.6, x + 1.3, -2.4, 0, 2.1); g.box('dark', x - 0.9, -2.38, x + 0.9, -2.35, 0.95, 1.75); roof(x - 1.8, x + 1.8, -5.1, -1.9, 2.1, 1.1, 'tile'); }
    g.done();
  }

  /* ---- entrance arch between two leaf-shaped pylons ---- */
  const leaf = (x, w, h) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([x + w * (0.16 + 0.42 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) - 0.1 * t), t * h]); } for (let i = 14; i >= 0; i--) { const t = i / 14; p.push([x - w * (0.16 + 0.42 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) - 0.1 * t), t * h]); } return p; };
  function pylon(g, x, h, w = 2.7) { const a = leaf(x, w, h), b = leaf(x, w * 0.82, h * 0.93).map(p => [p[0], p[1] + h * 0.035]); g.box('conc', x - 0.8, -0.6, x + 0.8, 0.6, -0.3, 0.35); for (const s of [-1, 1]) { g.panel('royal', a, s * 0.22); g.panel('blank', b, s * 0.25); g.panel('saffron', b.filter(p => p[1] < h * 0.3), s * 0.27); g.panel('royal', [[x - 0.7, h * 0.45], [x + 0.7, h * 0.45], [x + 0.7, h * 0.52], [x - 0.7, h * 0.52]], s * 0.28); g.panel('redpaint', [[x - 0.6, h * 0.6], [x + 0.6, h * 0.6], [x + 0.6, h * 0.64], [x - 0.6, h * 0.64]], s * 0.28); } for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; g.q('saffron', [p[0], -0.22, p[1]], [q[0], -0.22, q[1]], [q[0], 0.22, q[1]], [p[0], 0.22, p[1]], [0, 0], [1, 0], [1, 1], [0, 1]); } }
  function entrance() {
    const L = Math.hypot(E.x1 - E.x0, E.y1 - E.y0), A = Math.atan2(E.y1 - E.y0, E.x1 - E.x0), z = gz((E.x0 + E.x1) / 2, (E.y0 + E.y1) / 2), g = new G('AR-01', E.x0, E.y0, A, z); pylon(g, 0, 9); pylon(g, L, 9);
    const N = 24, lo = t => 5.1 + 1.7 * Math.sin(Math.PI * t), Z = [0, 0.85, 1.75], X = t => 0.9 + t * (L - 1.8);
    for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const [m, z0, z1] of [['royal', -0.12, 0], ['saffron', 1.75, 1.87]]) for (const s of [-0.22, 0.22]) g.q(m, [X(a), s, lo(a) + z0], [X(b), s, lo(b) + z0], [X(b), s, lo(b) + z1], [X(a), s, lo(a) + z1], [0, 0], [1, 0], [1, 1], [0, 1]); for (const h of [-0.12, 1.87]) g.q('steel', [X(a), -0.22, lo(a) + h], [X(b), -0.22, lo(b) + h], [X(b), 0.22, lo(b) + h], [X(a), 0.22, lo(a) + h], [0, 0], [1, 0], [1, 1], [0, 1]); } g.done();
    const band = (text, bg, fg, font, k) => { const p = [], u = [], c = Math.cos(A), s = Math.sin(A); for (const side of [-1, 1]) for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, V = (t, h) => { const x = X(t), y = side * 0.23; p.push(E.x0 + x * c - y * s, z + lo(t) + Z[k + h], -(E.y0 + x * s + y * c)); u.push(side < 0 ? t : 1 - t, h); }; V(a, 0); V(b, 0); V(b, 1); V(a, 0); V(b, 1); V(a, 1); } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); e.computeVertexNormals(); const m = new T.Mesh(e, new T.MeshStandardMaterial({ map: TX.sign(text, bg, fg, font, 2048, 128), roughness: 0.6, side: T.DoubleSide })); m.castShadow = true; m.userData.asset = 'AR-01'; scene.add(m); W.picks.push(m); };
    band('THIRUVANANTHAPURAM CENTRAL', '#2b4f9e', '#ffffff', null, 0); band('തിരുവനന്തപുരം സെൻട്രൽ', '#f0c22e', '#1d3a78', "'Anek Malayalam','Noto Sans Malayalam',sans-serif", 1);
    const h = new G('AR-01', 157.5, -13.8, A + 0.1, gz(157, -14)); pylon(h, 0, 7.5, 2.3); h.done();
    // prepaid counter, office kiosk and screen in the forecourt
    const k = new G('ST-03', 97.3, -10.2, -0.2, gz(98, -10)); k.box('white', 0, 0, 3, 2.4, 0, 2.6); k.box('royal', -0.35, -0.3, 3.35, 2.75, 2.6, 3.15); k.panel('glass', [[0.3, 1.1], [2.7, 1.1], [2.7, 2.1], [0.3, 2.1]], 2.43); k.done();
    W.signAt('PREPAID COUNTER', 93.45, -5.42, Math.PI - 0.2, gz(92, -8) + 2.88, 3.4, 0.45, '#2b4f9e', '#ffffff');
  }

  /* ---- railings, blank flex boards, walls, hoardings ---- */
  function edges() {
    const g = new G('RG-01'), b = new G('BD-01'), r1 = offset(JUNCTION, OUT + 0.45), r2 = offset(HIGHWAY, OUT + 0.45), rn = offset(NORTH, -OUT - 0.45);
    railing(g, r1, q => open1(q) && open1([q[0] + 2]) && open1([q[0] - 2])); railing(g, r2, q => open2(q) && !(q[0] > 8 && q[0] < 40) && !(q[0] < -134 && q[0] > -181) && !(q[0] < -28 && q[0] > -38)); railing(g, rn, q => openN(q) && !(q[0] < -48 && q[0] > -56));
    for (let i = 3; i < r1.length - 1; i += 3) { const q = r1[i], n = r1[i + 1]; if (!open1(q) || !open1(n)) continue; const z = gz(q[0], q[1]) + 0.16; g.q('blank', [q[0], q[1], z + 0.42], [lerp(q[0], n[0], 0.8), lerp(q[1], n[1], 0.8), z + 0.42], [lerp(q[0], n[0], 0.8), lerp(q[1], n[1], 0.8), z + 0.98], [q[0], q[1], z + 0.98], [0, 0], [1, 0], [1, 1], [0, 1]); }
    // row of tall blank boards and planting between the footpath and the forecourt
    const B = offset(JUNCTION, OUT + WIDE + 1.1, 1.9); for (const q of B) { if (!(q[0] > 104 && q[0] < 145)) continue; const z = gz(q[0], q[1]), c = Math.cos(q[2]), s = Math.sin(q[2]), P = (k, h) => [q[0] + c * k, q[1] + s * k, z + h]; for (const k of [-0.6, 0.6]) bar(b, 'black', P(k, -0.2), P(k, 4.5), 0.045); for (const h of [2, 4.4]) bar(b, 'black', P(-0.6, h), P(0.6, h), 0.05); b.q('blank', P(-0.57, 2), P(0.57, 2), P(0.57, 4.4), P(-0.57, 4.4), [0, 0], [1, 0], [1, 2], [0, 2]); }
    const H = offset(JUNCTION, OUT + WIDE + 0.55, 1), hedge = (g, a, b, w, h, z0 = 0) => { const A = gz(a[0], a[1]) + z0, B = gz(b[0], b[1]) + z0, n = [-Math.sin(a[2]) * w, Math.cos(a[2]) * w], P = (q, s, z) => [q[0] + n[0] * s, q[1] + n[1] * s, z], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = a[3]; g.q('hedge', P(a, -1, A), P(b, -1, B), P(b, -0.8, B + h), P(a, -0.8, A + h), [d, 0], [d + L, 0], [d + L, h], [d, h]); g.q('hedge', P(a, 1, A), P(b, 1, B), P(b, 0.8, B + h), P(a, 0.8, A + h), [d, 0], [d + L, 0], [d + L, h], [d, h]); g.q('hedge', P(a, -0.8, A + h), P(b, -0.8, B + h), P(b, 0.8, B + h), P(a, 0.8, A + h), [d, 0], [d + L, 0], [d + L, w * 2], [d, w * 2]); };
    for (let i = 0; i < H.length - 1; i++) if (H[i + 1][0] > 104 && H[i][0] < 146 && i % 9 < 7) hedge(b, H[i], H[i + 1], 0.32, 0.65 + 0.2 * Math.sin(i * 1.7)); W.hedge = hedge;
    b.done(); g.done();

    // compound walls on the south side: posters, then mesh fence with pillars
    const w = new G('WL-01'), wl = offset(HIGHWAY, OUT + WIDE + 0.5, 3); let k = 0; for (let i = 0; i < wl.length - 1; i++) { const a = wl[i], c = wl[i + 1], z = Math.min(gz(a[0], a[1]), gz(c[0], c[1])); if (Math.min(...W.thodu.map(t => Math.hypot(t.x - a[0], t.y - a[1]))) < 5 || inB((a[0] + c[0]) / 2, (a[1] + c[1]) / 2) || inB(a[0], a[1]) || inB(c[0], c[1])) continue;
      if (a[0] < -8 && a[0] > -88 && !(a[0] < -44 && a[0] > -51)) { w.wall('cream', a[0], a[1], c[0], c[1], z - 0.2, z + 1.45); const n = [Math.sin(a[2]) * 0.05, -Math.cos(a[2]) * 0.05]; if (i % 3) poster(w, k++, [a[0] + n[0], a[1] + n[1]], [lerp(a[0], c[0], 0.94) + n[0], lerp(a[1], c[1], 0.94) + n[1]], z + 0.25, z + 1.4); if (!(i % 2)) w.box('conc', a[0] - 0.22, a[1] - 0.22, a[0] + 0.22, a[1] + 0.22, z - 0.2, z + 1.75); }
      else if (a[0] < -94 && a[0] > -132 && !(a[0] < -112 && a[0] > -121)) { w.wall('stone', a[0], a[1], c[0], c[1], z - 0.2, z + 0.7); for (let j = 0; j < 8; j++) { const p = [lerp(a[0], c[0], j / 8), lerp(a[1], c[1], j / 8)]; bar(w, 'iron', [...p, z + 0.7], [...p, z + 2.2], 0.018); } for (const h of [0.8, 1.5, 2.2]) bar(w, 'iron', [a[0], a[1], z + h], [c[0], c[1], z + h], 0.025); } }
    for (const [x, y] of [[-112, 38.4], [-120.5, 39.5]]) { const z = gz(x, y); w.box('stone', x - 0.45, y - 0.45, x + 0.45, y + 0.45, z - 0.2, z + 2.7); w.box('conc', x - 0.6, y - 0.6, x + 0.6, y + 0.6, z + 2.7, z + 2.9); } w.done();

    // hoardings on posts: [x, y, angle, width, height, height of the lower edge, poster]
    const h = new G('BD-02'), hoard = (x, y, a, W2, H2, z0, k) => { const z = gz(x, y), c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; for (let u = -W2 / 2 + 0.4; u <= W2 / 2; u += (W2 - 0.8) / 2) { bar(h, 'steel', [...P(u, 0.12), z - 0.2], [...P(u, 0.12), z + z0 + H2], 0.07); } poster(h, k, P(-W2 / 2, 0), P(W2 / 2, 0), z + z0, z + z0 + H2); poster(h, k + 3, P(W2 / 2, 0.24), P(-W2 / 2, 0.24), z + z0, z + z0 + H2); };
    hoard(-98.5, 33.8, 0.6, 5.5, 3.4, 2.6, 3); hoard(-126, 36.8, -0.2, 6, 3.6, 2.4, 0); hoard(-58, 26.5, -0.2, 4, 2.6, 2.6, 5); hoard(-24, 23.4, -0.3, 3, 2, 2.4, 1); for (const [x, y, a, u, v, z, k] of [[-104, 66.5, -0.15, 7, 4, 3.4, 4], [-116, 68.2, -0.15, 7, 4, 3.4, 0], [-132, 70.6, -0.13, 6, 3.4, 3.2, 7], [-152, 73, -0.12, 6, 3.4, 3, 2]]) if (!inB(x, y)) hoard(x, y, a, u, v, z, k); h.done();
    // parking board and green net on the parking side
    const n = new G('WL-02'), nl = offset(JUNCTION, OUT + WIDE + 0.6, 2.5); for (let i = 0; i < nl.length - 1; i++) { const a = nl[i], c = nl[i + 1]; if (!(a[0] > 160 && a[0] < 181 && c[0] > 160)) continue; const z = gz(a[0], a[1]); bar(n, 'steel', [a[0], a[1], z - 0.2], [a[0], a[1], z + 2.7], 0.05); n.wall('net', a[0], a[1], c[0], c[1], z + 0.05, z + 2.55); } n.done(false); const z = gz(186, -13.5), p = new G('BD-02'); for (const x of [183.7, 188.3]) bar(p, 'steel', [x, -13.6, z - 0.2], [x, -13.6, z + 4.4], 0.07); p.done(); W.signAt('PAY & PARKING', 186, -13.5, Math.PI, z + 3.5, 5, 1.5, '#b7272c', '#ffffff');
  }

  /* ---- shelters, kiosks, poles and small items ---- */
  function shelters() {
    // long steel canopy west of the temple
    const A = Math.atan2(-18, 114), g = new G('BS-01', 9, 20.6, A, gz(22, 17)), L = 28; for (let i = 0; i <= 6; i++) { const x = i * L / 6; for (const [y, h] of [[-0.3, 4.3], [-5.6, 3.6]]) g.box(y > -1 ? 'white' : 'steel', x - 0.09, y - 0.09, x + 0.09, y + 0.09, -0.2, h); bar(g, 'steel', [x, 0.5, 4.42], [x, -6, 3.55], 0.07); }
    g.q('sheet', [-0.6, 0.8, 4.55], [L + 0.6, 0.8, 4.55], [L + 0.6, -6.2, 3.62], [-0.6, -6.2, 3.62], [0, 0], [L, 0], [L, 7], [0, 7]); g.box('maroon', -0.6, 0.78, L + 0.6, 0.86, 4.2, 4.6); g.box('conc', -0.4, -6, L + 0.4, -0.7, -0.3, 0.17, 'terra'); g.box('tile', 0, -5.9, L, -5.75, 0.17, 1.3); g.box('cream', 0, -5.95, L, -5.8, 1.3, 3.4); for (let i = 0; i < 5; i++) { const x = 2 + i * 5.4; g.box('conc', x, -5.4, x + 3.6, -4.95, 0.5, 0.6); for (const u of [x + 0.2, x + 3.3]) g.box('conc', u, -5.35, u + 0.12, -5, 0.17, 0.5); } poster(g, 5, [L - 7, 0.9], [L - 2.6, 0.9], 2.9, 4.1); g.done();
    // blue-roofed kiosk and flag poles
    const k = new G('KS-01', -4, 18, A, gz(-4, 18)); k.box('cream', -1.6, -1.6, 1.6, 1.6, 0, 2.3); k.panel('dark', [[-1.1, 0.95], [1.1, 0.95], [1.1, 1.9], [-1.1, 1.9]], 1.63); for (const [a, b] of [[[-2.2, 2.2], [2.2, 2.2]], [[2.2, 2.2], [2.2, -2.2]], [[2.2, -2.2], [-2.2, -2.2]], [[-2.2, -2.2], [-2.2, 2.2]]]) k.q('shed', [...a, 2.3], [...b, 2.3], [0, 0, 3.4], [0, 0, 3.4], [0, 0], [4.4, 0], [2.2, 2.4], [2.2, 2.4]); ['redpaint', 'saffron', 'leafgreen', 'white', 'royal'].forEach((m, i) => flag(k, -4 - i * 1.3, 3.2, 0, 6 + (i % 3) * 0.8, m));
    // milk parlour style kiosk at the terminal corner
    const z = gz(-40, 56) - gz(-4, 18), kx = k.x, ky = k.y, kc = k.c, ks = k.s; Object.assign(k, { x: -41, y: 57.5, z: k.z + z, c: Math.cos(-0.16), s: Math.sin(-0.16) }); k.box('white', -3, 0, 3, 3, 0, 2.7); k.box('royal', -3.3, -0.6, 3.3, 3.2, 2.7, 3.7); k.box('sky', -2.6, -0.06, 2.6, 0, 0.9, 2.2); k.box('royal', -3.02, -0.04, 3.02, 0.02, 0, 0.8); Object.assign(k, { x: kx, y: ky, c: kc, s: ks, z: k.z - z }); k.done(); W.signAt('MILK PARLOUR', -41.1, 56.85, -0.16, gz(-40, 56) + 3.2, 5.6, 0.75, '#2b4f9e', '#ffffff');

    // Thampanoor bus stop: tiled roof on the south side of NH 66
    const F = offset(HIGHWAY, OUT + 1.5, 1), a = F.find(q => q[0] < -138), e = F.find(q => q[0] < -176), BL = Math.hypot(e[0] - a[0], e[1] - a[1]), BA = Math.atan2(a[1] - e[1], a[0] - e[0]), b = new G('BS-02', e[0], e[1], BA, gz((a[0] + e[0]) / 2, (a[1] + e[1]) / 2) + 0.17);
    W.busStop(e[0], e[1], BA, BL, b.z);

    // signs, barricades, feeder pillar, cones
    const s = new G('SG-02'), post = (x, y, h) => { const z = gz(x, y); bar(s, 'steel', [x, y, z], [x, y, z + h], 0.045); return z; }; let q = post(43, 18.2, 3.2); s.box('royal', 42.95, 17.7, 43.05, 18.7, q + 2.2, q + 3.2); s.box('white', 42.93, 17.9, 43.07, 18.5, q + 2.45, q + 2.95); for (const [x, y] of [[146, -13], [-90, 38]]) { q = post(x, y, 2.4); s.q('redpaint', [x, y - 0.5, q + 2.2], [x, y + 0.5, q + 2.2], [x, y, q + 3.05], [x, y, q + 3.05], [0, 0], [1, 0], [1, 1], [0, 1]); for (const u of [-0.02, 0.02]) s.q('white', [x + u, y - 0.32, q + 2.31], [x + u, y + 0.32, q + 2.31], [x + u, y, q + 2.86], [x + u, y, q + 2.86], [0, 0], [1, 0], [1, 1], [0, 1]); }
    q = gz(-93, 38.7); s.box('conc', -93.7, 38.2, -92.3, 39, q - 0.1, q + 0.35); s.box('steel', -93.55, 38.3, -92.45, 38.9, q + 0.35, q + 1.75); s.box('dark', -93.02, 38.9, -92.98, 38.93, q + 0.4, q + 1.7);
    for (const [x, y] of [[-27, 50.2], [-23.6, 49.6], [94.6, -4.6], [79.6, 1.9]]) { q = gz(x, y); const C = Math.cos(-0.16), S = Math.sin(-0.16), P = (u, h) => [x + C * u, y + S * u, q + h]; for (const u of [-1.2, 1.2]) bar(s, 'saffron', P(u, 0), P(u, 1.25), 0.04); for (const h of [0.35, 1.25]) bar(s, 'saffron', P(-1.2, h), P(1.2, h), 0.04); s.q('saffron', P(-1.1, 0.6), P(1.1, 0.6), P(1.1, 1.05), P(-1.1, 1.05), [0, 0], [1, 0], [1, 1], [0, 1]); for (const u of [-0.75, 0, 0.75]) s.q('black', P(u - 0.15, 0.6), P(u + 0.05, 0.6), P(u + 0.2, 1.05), P(u, 1.05), [0, 0], [1, 0], [1, 1], [0, 1]); }
    for (const [x, y] of [[100, -1.4], [101.8, -1.7], [78.2, 2.6], [147.4, -11.5]]) { q = gz(x, y); s.box('cone', x - 0.2, y - 0.2, x + 0.2, y + 0.2, q, q + 0.05); for (const [r0, r1, z0, z1, m] of [[0.15, 0.1, 0.05, 0.35, 'cone'], [0.1, 0.075, 0.35, 0.5, 'white'], [0.075, 0.03, 0.5, 0.75, 'cone']]) { const a = W.circ(x, y, r0, 10), c = W.circ(x, y, r1, 10); for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; s.q(m, [...a[i], q + z0], [...a[j], q + z0], [...c[j], q + z1], [...c[i], q + z1], [0, 0], [1, 0], [1, 1], [0, 1]); } } } s.done();
  }

  /* ---- park wall and median planting ---- */
  function park() {
    const R = W.ring, cx = 128, cy = 17, I = R.map(p => { const d = Math.hypot(p[0] - cx, p[1] - cy), k = (d - 1.6) / d; return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; }), z = gz(cx, cy) + 0.36, g = new G('GD-01'); I.forEach((a, i) => { const b = I[(i + 1) % I.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 2.4)); g.wall('cream', ...a, ...b, z - 0.3, z + 0.6); for (let k = 0; k < n; k++) { const p = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]; g.box('white', p[0] - 0.16, p[1] - 0.16, p[0] + 0.16, p[1] + 0.16, z - 0.3, z + 1.15); } for (const h of [0.82, 1.05]) bar(g, 'iron', [...a, z + h], [...b, z + h], 0.025); bar(g, 'white', [...a, z + 0.6], [...b, z + 0.6], 0.1); }); g.done();
    const m = new G('MD-01'), h = [0, 35, 58, 25], o = offset(h, 0.32, 1.5); for (let i = 1; i < o.length - 2; i++) if (i % 13 !== 6) W.hedge(m, o[i], o[i + 1], 0.24, 0.75 + 0.12 * Math.sin(i * 2.1), 0.3); m.done();
  }

  // trees must not stand on the paths, shelters or temple
  const KEEP = [[JUNCTION, 1], [HIGHWAY, 1], [NORTH, -1]]; let lines = null;
  W.noTree = (x, y) => { lines = lines || KEEP.map(([p, s]) => offset(p, s * (OUT + WIDE * 0.6), 3)); return lines.some(l => l.some(q => Math.hypot(q[0] - x, q[1] - y) < 3.2)) || (x > 5 && x < 73 && y > 0 && y < 24) || (x > 80 && x < 160 && y > -16 && y < 0); };
  Object.assign(W, { bar, offset, poster, railing, FRONT: [JUNCTION, HIGHWAY, NORTH] });
  W.frontMaterials = () => { M = W.M; materials(); };
  W.front = (d, sc) => { D = d; scene = sc; ({ M, G, gz, along, plen } = W); footpaths(); temple(); entrance(); edges(); shelters(); park(); };
})();
