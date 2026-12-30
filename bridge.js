/* Road overbridge across the tracks (Residency Road / NH 66). The route and the Y junction come from map data and were
   checked against the satellite view. Structure, sizes and heights are assumed, and set so that trains and the overhead
   line pass clear: soffit about 6.6 m above ground at the tracks, column faces at least 2.1 m from a track centre line. */
(function () {
  const T = window.THREE, TX = window.TX, W = window.World;
  const RISE = 7.9, SLAB = 0.28, GIRDER = 1.0, HALF = 5.35, WALK = 1.5;
  let D, gz, G, along, segd, BR;
  const lerp = (a, b, k) => a + (b - a) * k, clamp = v => Math.max(0, Math.min(1, v));

  // route lines and the height of the deck along them
  W.bridgePrep = d => {
    D = d; ({ gz, G, along, segd } = W);
    const R = D.roads.filter(r => r.b && /Nagercoil Highway Flyover/.test(r.n)), get = id => R.find(r => r.id === id).p, rev = p => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
    const round = p => { for (let k = 0; k < 2; k++) { const o = [p[0], p[1]]; for (let i = 0; i < p.length - 2; i += 2) { const a = [p[i], p[i + 1]], b = [p[i + 2], p[i + 3]]; if (i) o.push(lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)); if (i < p.length - 4) o.push(lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)); } o.push(p[p.length - 2], p[p.length - 1]); p = o; } return p; };
    const J = [get('RD-118'), get('RD-119'), get('RD-120')], lines = [
      { k: 'S', n: 'Chenthitta side', p: round(get('RD-116')), hw: HALF + WALK / 2, flat: 44 },
      { k: 'W', n: 'Thampanoor side', p: round(rev(get('RD-123')).concat(get('RD-114').slice(2))), hw: HALF, flat: 8 },
      { k: 'E', n: 'Thycaud side', p: round(rev(get('RD-122'))), hw: HALF, flat: 8 }];
    // the Thampanoor ramp narrows: New Theatre Road runs right beside it, with only a wall between them
    for (const l of lines) l.wid = l.k === 'W' ? s => lerp(HALF, 3.8, clamp((s - 14) / 34)) : () => l.hw;
    const top = Math.max(gz(409, -121), gz(400, -132), gz(385, -150)) + RISE;
    for (const l of lines) { l.L = W.plen(l.p); l.q = along(l.p, l.L); const z1 = gz(l.q[0], l.q[1]) + 0.1, raw = s => s < l.flat ? top : lerp(top, z1, clamp((s - l.flat) / (l.L - l.flat))); l.z = s => { let v = 0; for (let i = -6; i <= 6; i++) v += raw(Math.min(l.L, Math.max(0, s + i * 1.3))); return lerp(v / 13, z1, clamp((s - l.L + 6) / 6)); }; }
    const near = (p, x, y) => { let m = 1e9, at = 0, s = 0; for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2], ay = p[i - 1], dx = p[i] - ax, dy = p[i + 1] - ay, l = Math.hypot(dx, dy) || 1e-6, t = clamp(((x - ax) * dx + (y - ay) * dy) / l / l), e = Math.hypot(ax + dx * t - x, ay + dy * t - y); if (e < m) { m = e; at = s + t * l; } s += l; } return [m, at]; };
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
    const dist = (x, y) => { let v = Math.min(...J.map(p => near(p, x, y)[0])) - HALF; for (const l of lines) { const [e, s] = near(l.p, x, y); v = smin(v, e - l.wid(s), 3); } for (const l of lines) if (Math.hypot(x - l.q[0], y - l.q[1]) < 16) v = Math.max(v, (x - l.q[0]) * Math.cos(l.q[2]) + (y - l.q[1]) * Math.sin(l.q[2])); return v; };
    const z = (x, y) => { let s = 0, w = 0; for (const l of lines) { const [e, at] = near(l.p, x, y), k = 1 / (e + 0.4) ** 4; s += k * l.z(at); w += k; } const e = Math.min(...J.map(p => near(p, x, y)[0])), k = 1 / (e + 0.4) ** 4; return (s + k * top) / (w + k); };
    BR = W.BR = { lines, J, top, d: dist, z, near, x0: 222, x1: 494, y0: -208, y1: -4, piers: [], has: (x, y) => x > 222 && x < 494 && y > -208 && y < -4 };
    // wires dip below the deck and rise again on both sides
    W.wireDrop = (x, y) => { if (x < 330 || x > 500 || y < -200 || y > -60) return 0; const q = 1 - clamp((dist(x, y) - 3) / 42); return q * q * (3 - 2 * q); };
  };

  const materials = W.bridgeMaterials = () => {
    const M = W.M, S = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: W.col(c), roughness: 0.85, metalness: 0, envMapIntensity: 0.8, side: T.DoubleSide }, o));
    // asphalt with wheel paths, patches and stone chips
    const c = TX.cv(1024), g = c.getContext('2d'), h = TX.cv(512), k = h.getContext('2d'); g.fillStyle = '#55565a'; g.fillRect(0, 0, 1024, 1024); k.fillStyle = '#808080'; k.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42000; i++) { const v = 55 + TX.rnd() * 85; g.fillStyle = `rgba(${v},${v},${v + 3},.5)`; g.fillRect(TX.rnd() * 1024, TX.rnd() * 1024, 1 + TX.rnd() * 2, 1 + TX.rnd() * 2); } for (let i = 0; i < 24000; i++) { const v = TX.rnd() * 255; k.fillStyle = `rgba(${v},${v},${v},.55)`; k.fillRect(TX.rnd() * 512, TX.rnd() * 512, 1.5, 1.5); }
    for (let i = 0; i < 26; i++) { const x = TX.rnd() * 1024, y = TX.rnd() * 1024, r = 40 + TX.rnd() * 120, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${i % 2 ? '40,40,42' : '110,108,104'},.16)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const nm = W.normalMap(h, 0.9); nm.wrapS = nm.wrapT = T.RepeatWrapping; nm.repeat.set(1 / 3, 1 / 3); M.brTar = S('#ffffff', { map: TX.tex(c, 6, 6), normalMap: nm, roughness: 0.92 });
    // shuttered concrete: board lines, tie holes, rain streaks
    const e = TX.cv(1024), f = e.getContext('2d'); f.fillStyle = '#b9b5ab'; f.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16000; i++) { const v = 140 + TX.rnd() * 70; f.fillStyle = `rgba(${v},${v - 3},${v - 10},.22)`; f.fillRect(TX.rnd() * 1024, TX.rnd() * 1024, 3, 3); } f.strokeStyle = 'rgba(90,86,78,.35)'; f.lineWidth = 2; for (let y = 0; y <= 1024; y += 256) { f.beginPath(); f.moveTo(0, y); f.lineTo(1024, y); f.stroke(); } for (let x = 0; x <= 1024; x += 512) { f.beginPath(); f.moveTo(x, 0); f.lineTo(x, 1024); f.stroke(); for (let y = 128; y < 1024; y += 256) { f.fillStyle = 'rgba(70,66,60,.55)'; f.beginPath(); f.arc(x + 60, y, 7, 0, 7); f.fill(); } }
    for (let i = 0; i < 46; i++) { const x = TX.rnd() * 1024, y = Math.floor(TX.rnd() * 4) * 256, l = 60 + TX.rnd() * 240, q = f.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(62,58,50,.3)'); q.addColorStop(1, 'rgba(62,58,50,0)'); f.fillStyle = q; f.fillRect(x, y, 5 + TX.rnd() * 16, l); }
    M.brConc = S('#d9d6cd', { map: TX.tex(e, 4, 4) }); M.brPad = S('#1d1e20', { roughness: 0.95 }); M.brLine = S('#e8e6de', { roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); M.brAmber = S('#e0a51d', { roughness: 0.7 }); M.brPipe = S('#75797c', { roughness: 0.45, metalness: 0.6 });
    // welded mesh for the screens above the tracks
    const a = TX.cv(256), b = a.getContext('2d'); b.clearRect(0, 0, 256, 256); b.strokeStyle = '#8b9296'; b.lineWidth = 9; for (let i = 0; i <= 256; i += 64) { b.beginPath(); b.moveTo(i, 0); b.lineTo(i, 256); b.moveTo(0, i); b.lineTo(256, i); b.stroke(); }
    M.brMesh = S('#ffffff', { map: TX.tex(a, 0.4, 0.4), alphaTest: 0.35, metalness: 0.4, roughness: 0.5 });
  };

  W.bridge = () => {
    const g = new G('FO-01'), { x0, x1, y0, y1, lines, top } = BR, N = 1, nx = (x1 - x0) / N, ny = (y1 - y0) / N, V = new Float32Array((nx + 1) * (ny + 1)), segs = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[j * (nx + 1) + i] = BR.d(x0 + i * N, y0 + j * N);
    const Z = new Map(), zz = (x, y) => { const k = Math.round(x * 50) * 100000 + Math.round(y * 50); let v = Z.get(k); if (v === undefined) Z.set(k, v = BR.z(x, y)); return v; };
    const jd = (x, y) => Math.min(...BR.J.map(p => BR.near(p, x, y)[0])), C0 = [414, -107], inJ = (x, y) => W.inside([406, -99.1, 427.2, -101.2, 409.2, -121], x, y) || jd(x, y) < 2.5;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => ({ x: x0 + (i + a) * N, y: y0 + (j + b) * N, v: V[(j + b) * (nx + 1) + i + a] })); if (c.every(q => q.v >= 0)) continue; const P = [], cut = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (a.v < 0) P.push([a.x, a.y]); if (a.v < 0 !== b.v < 0) { const t = a.v / (a.v - b.v), q = [lerp(a.x, b.x, t), lerp(a.y, b.y, t)]; P.push(q); cut.push(q); } }
      const deep = inJ(c[0].x + 0.5, c[0].y + 0.5) ? SLAB + GIRDER : SLAB, up = P.map(([x, y]) => [x, y, zz(x, y)]), dn = up.map(q => [q[0], q[1], q[2] - deep]);
      for (let k = 1; k < P.length - 1; k += 2) { const e = Math.min(k + 2, P.length - 1); g.q('brTar', up[0], up[k], up[k + 1], up[e], P[0], P[k], P[k + 1], P[e]); if (up[0][2] - gz(...P[0]) > 1.6) g.q('brConc', dn[0], dn[k], dn[k + 1], dn[e], P[0], P[k], P[k + 1], P[e]); }
      if (cut.length === 2) segs.push(cut);
    }
    // outline of the deck as chains of points
    const key = p => Math.round(p[0] * 200) + ',' + Math.round(p[1] * 200), at = {}; segs.forEach((s, i) => s.forEach(p => (at[key(p)] = at[key(p)] || []).push(i))); const used = new Set(), rings = [];
    segs.forEach((s, i) => { if (used.has(i)) return; used.add(i); const r = [s[0], s[1]]; for (;;) { const e = r[r.length - 1], n = (at[key(e)] || []).find(q => !used.has(q)); if (n === undefined) break; used.add(n); const [a, b] = segs[n]; r.push(key(a) === key(e) ? b : a); } rings.push(r); });
    const open = [], atEnd = (x, y) => lines.some(l => Math.hypot(x - l.q[0], y - l.q[1]) < 12 && Math.abs((x - l.q[0]) * Math.cos(l.q[2]) + (y - l.q[1]) * Math.sin(l.q[2])) < 0.35);
    for (const r of rings) { if (r.length < 12) continue; const s = r.findIndex((p, i) => atEnd(...p) && !atEnd(...r[(i + 1) % r.length])), q = r.slice(0, -1), o = s < 0 ? q : q.slice(s + 1).concat(q.slice(0, s + 1)); let c = []; for (const p of o) { if (atEnd(...p)) { if (c.length > 6) open.push(c); c = []; } else c.push(p); } if (c.length > 6) open.push(c); }
    const E = open.map(c => { for (let k = 0; k < 3; k++) c = c.map((p, i) => i && i < c.length - 1 ? [(c[i - 1][0] + 2 * p[0] + c[i + 1][0]) / 4, (c[i - 1][1] + 2 * p[1] + c[i + 1][1]) / 4] : p); const f = c.flat(), L = W.plen(f), n = Math.max(1, Math.round(L / 2)); return Array.from({ length: n + 1 }, (_, i) => { const [x, y, a] = along(f, i / n * L), e = 0.4, s = BR.d(x - Math.sin(a) * e, y + Math.cos(a) * e) < BR.d(x + Math.sin(a) * e, y - Math.cos(a) * e) ? 1 : -1; return { x, y, a, ix: -Math.sin(a) * s, iy: Math.cos(a) * s, z: zz(x, y), s: i / n * L }; }); });
    BR.edges = E; const railAt = (x, y) => D.rails.some(r => segd(r, x, y) < 5.5), isWalk = p => { const [e, s] = BR.near(lines[0].p, p.x, p.y), q = along(lines[0].p, s); return s > 3 && e < 8 && ((p.x - q[0]) * Math.sin(q[2]) - (p.y - q[1]) * Math.cos(q[2])) > 0; };
    const O = (p, k, h) => [p.x + p.ix * k, p.y + p.iy * k, p.z + h], strip = (m, a, b, prof) => { let v = 0; for (let i = 0; i < prof.length - 1; i++) { const [k, h] = prof[i], [l, j] = prof[i + 1], w = Math.hypot(l - k, j - h); g.q(m, O(a, k, h), O(b, k, h), O(b, l, j), O(a, l, j), [a.s, v], [b.s, v], [b.s, v + w], [a.s, v + w]); v += w; } };
    W.bridgeLamps = [];
    for (const e of E) { let last = -12; for (let i = 0; i < e.length - 1; i++) { const a = e[i], b = e[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, head = a.z - gz(a.x, a.y), over = railAt(mx, my), J = inJ(mx + a.ix * 5, my + a.iy * 5), foot = isWalk(a);
      strip('brConc', a, b, [[0.1, -(J ? SLAB + GIRDER : 0.5)], [0, -0.42], [0, 0.95], [0.2, 0.95], [0.26, 0.36], [0.45, 0.1], [0.45, 0]]); W.solidWall(a.x + a.ix * 0.3, a.y + a.iy * 0.3, b.x + b.ix * 0.3, b.y + b.iy * 0.3, a.z, a.z + 1.1, 'FO-01');
      if (foot) { strip('paving', a, b, [[0.4, 0.2], [WALK + 0.35, 0.2]]); strip('brConc', a, b, [[WALK + 0.35, 0.22], [WALK + 0.5, 0.22], [WALK + 0.52, 0]]); }
      const in0 = foot ? WALK + 0.75 : 0.75; strip('brLine', a, b, [[in0, 0.012], [in0 + 0.12, 0.012]]);
      if (over) { strip('brMesh', a, b, [[0.1, 0.95], [0.1, 2.75]]); strip('brPipe', a, b, [[0.06, 2.75], [0.14, 2.75], [0.14, 2.69]]); g.box('brPipe', a.x + a.ix * 0.1 - 0.04, a.y + a.iy * 0.1 - 0.04, a.x + a.ix * 0.1 + 0.04, a.y + a.iy * 0.1 + 0.04, a.z + 0.95, a.z + 2.78); }
      else { for (const h of [1.12, 1.32]) strip('brPipe', a, b, [[0.07, h], [0.07, h + 0.055], [0.13, h + 0.055], [0.13, h], [0.07, h]]); g.box('brPipe', a.x + a.ix * 0.1 - 0.035, a.y + a.iy * 0.1 - 0.035, a.x + a.ix * 0.1 + 0.035, a.y + a.iy * 0.1 + 0.035, a.z + 0.95, a.z + 1.38); }
      if (i % 3 === 1) g.box('brAmber', mx + a.ix * 0.24 - 0.05, my + a.iy * 0.24 - 0.05, mx + a.ix * 0.24 + 0.05, my + a.iy * 0.24 + 0.05, a.z + 0.62, a.z + 0.72);
      if (i % 5 === 2 && head > 3 && !over) { const p = O(a, -0.12, -0.55), q = O(a, -0.12, -1.35); g.box('brPipe', p[0] - 0.06, p[1] - 0.06, p[0] + 0.06, p[1] + 0.06, q[2], p[2]); const h = O(a, in0 - 0.15, 0.015); g.box('black', h[0] - 0.16, h[1] - 0.16, h[0] + 0.16, h[1] + 0.16, h[2] - 0.05, h[2]); }
      if (head < 3.9) { const f = q => gz(q.x, q.y) - 0.5; if (!lines.some(l => false)) { g.q('stone', [a.x + a.ix * 0.12, a.y + a.iy * 0.12, f(a)], [b.x + b.ix * 0.12, b.y + b.iy * 0.12, f(b)], [b.x + b.ix * 0.12, b.y + b.iy * 0.12, b.z - 0.3], [a.x + a.ix * 0.12, a.y + a.iy * 0.12, a.z - 0.3], [a.s, 0], [b.s, 0], [b.s, b.z - f(b)], [a.s, a.z - f(a)]); if (head > 0.9) W.solidWall(a.x, a.y, b.x, b.y, f(a), a.z - 0.4, 'FO-01'); } }
      if (a.s - last > 27 && !over && a.s > 5 && e === E[0] | a.s - last > 27 && !over && !foot && a.s > 5 && e !== E[0]) { last = a.s; W.bridgeLamps.push([a.x + a.ix * 0.1, a.y + a.iy * 0.1, Math.atan2(a.iy, a.ix) - Math.PI / 2, 1, a.z + 0.4]); }
    } }
    // centre lines and the painted island of the junction
    for (const l of lines) for (let s = l.k === 'S' ? 7 : 9; s < l.L - 2; s += 1.5) { const solid = s < 26, on = solid || Math.floor(s / 1.5) % 4 < 2; if (!on) continue; const p = along(l.p, s), q = along(l.p, Math.min(l.L, s + 1.5)), P = (r, k) => { const c = (l.k === 'S' ? -WALK / 2 : 0) + k, x = r[0] - Math.sin(r[2]) * c * -1, y = r[1] + Math.cos(r[2]) * c * -1; return [x, y, zz(x, y) + 0.014]; }; for (const [m, n] of solid ? [[-0.16, -0.05], [0.05, 0.16]] : [[-0.06, 0.06]]) g.q('brLine', P(p, m), P(q, m), P(q, n), P(p, n), [0, 0], [1, 0], [1, 1], [0, 1]); }
    const T3 = [[406, -99.1], [427.2, -101.2], [409.2, -121]].map(p => [lerp(C0[0], p[0], 0.42), lerp(C0[1], p[1], 0.42)]), bar = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; g.q('brLine', ...[[a, 1], [b, 1], [b, -1], [a, -1]].map(([p, s]) => { const x = p[0] + n[0] * s, y = p[1] + n[1] * s; return [x, y, zz(x, y) + 0.014]; }), [0, 0], [1, 0], [1, 1], [0, 1]); };
    T3.forEach((p, i) => bar(p, T3[(i + 1) % 3], 0.08)); for (let k = 0.14; k < 0.95; k += 0.16) bar([lerp(T3[0][0], T3[2][0], k), lerp(T3[0][1], T3[2][1], k)], [lerp(T3[0][0], T3[1][0], k), lerp(T3[0][1], T3[1][1], k)], 0.2);
    // girders, bents, bearings, joints
    const RD = W.RA, fits = (x, y, r = 0.42) => D.rails.every(q => segd(q, x, y) > 2.13 + r) && D.roads.every(q => q.b || q.c < 1 || segd(q.p, x, y) > q.w / 2 + r + 0.3) && segd(D.canal, x, y) > 4.5; BR.log = [];
    for (const l of lines) {
      const head = s => { const [x, y] = along(l.p, s); return l.z(s) - gz(x, y); }; let end = l.L; for (let s = 0; s < l.L; s += 1) if (head(s) < 3.9) { end = s; break; } l.end = end;
      for (let s = 1; s < end; s += 2) { const p = along(l.p, s), q = along(l.p, Math.min(end, s + 2)); if (inJ(p[0], p[1]) && s < 3) continue; const w = l.wid(s); for (const k of [-0.72, -0.25, 0.25, 0.72]) { const c = k * w, P = (r, e, z, t) => [r[0] - Math.sin(r[2]) * e, r[1] + Math.cos(r[2]) * e, l.z(t) - z], t = Math.min(end, s + 2), a = SLAB, b = SLAB + GIRDER; for (const e of [-1, 1]) { g.q('brConc', P(p, c + e * 0.13, a, s), P(q, c + e * 0.13, a, t), P(q, c + e * 0.13, b - 0.28, t), P(p, c + e * 0.13, b - 0.28, s), [s, 0], [t, 0], [t, 0.7], [s, 0.7]); g.q('brConc', P(p, c + e * 0.13, b - 0.28, s), P(q, c + e * 0.13, b - 0.28, t), P(q, c + e * 0.3, b - 0.2, t), P(p, c + e * 0.3, b - 0.2, s), [s, 0], [t, 0], [t, 0.2], [s, 0.2]); g.q('brConc', P(p, c + e * 0.3, b - 0.2, s), P(q, c + e * 0.3, b - 0.2, t), P(q, c + e * 0.3, b, t), P(p, c + e * 0.3, b, s), [s, 0], [t, 0], [t, 0.2], [s, 0.2]); } g.q('brConc', P(p, c - 0.3, b, s), P(q, c - 0.3, b, t), P(q, c + 0.3, b, t), P(p, c + 0.3, b, s), [s, 0], [t, 0], [t, 0.6], [s, 0.6]); } }
      const bent = (s, skew) => { const w = l.wid(s), [x, y, a] = along(l.p, s); let d = a + Math.PI / 2; if (skew) { d = RD; while (Math.cos(d - a - Math.PI / 2) < 0) d += Math.PI; } const f = 1 / Math.max(0.6, Math.abs(Math.sin(d - a))), o = w * 0.56 * f; return { s, x, y, d, f, o, c: [[x + Math.cos(d) * o, y + Math.sin(d) * o], [x - Math.cos(d) * o, y - Math.sin(d) * o]] }; };
      const cand = []; for (let s = 0; s < end - 5; s += 0.5) for (const k of l.k === 'S' ? [1, 0] : [0, 1]) { const b = bent(s, k); if (b.c.every(p => fits(...p))) { cand.push(b); break; } }
      let last = 0; const pick = []; while (last < end - 13) { const c = cand.filter(b => b.s > last + 9 && b.s < end - 5); if (!c.length) break; const want = last + 16, b = c.reduce((p, q) => Math.abs(q.s - want) < Math.abs(p.s - want) ? q : p); pick.push(b); last = b.s; } if (cand.length && cand[0].s < 5) pick.unshift(cand[0]); BR.log.push([l.k, end, pick.map(b => b.s), cand.length]);
      for (const b of pick) { const w = l.wid(b.s), id = `FO-P${BR.piers.length + 1}`, zt = l.z(b.s), base = gz(b.x, b.y), h = zt - SLAB - GIRDER - 0.08, p = new G(id, b.x, b.y, b.d, 0), wide = w * 0.94 * b.f; BR.piers.push({ id, a: b.d, o: b.o, x: b.x, y: b.y, z: zt, h: h - base, side: l.n, s: b.s });
        p.slab('brConc', [[-wide, -0.55], [wide, -0.55], [wide, 0.55], [-wide, 0.55]], h - 0.75, h); for (const o of [-b.o, b.o]) { p.prism('brConc', W.circ(o, 0, 0.42, 20), base - 0.4, h - 0.7); p.box('brConc', o - 0.6, -0.6, o + 0.6, 0.6, base - 0.3, base + 0.12); for (let q = 0; q < 6; q++) p.ring(q % 2 ? 'black' : 'brAmber', W.circ(o, 0, 0.427, 20), base + 0.3 + q * 0.2, base + 0.5 + q * 0.2); p.box('brPipe', o - 0.05, 0.44, o + 0.05, 0.54, base + 0.1, h - 0.7); W.solidWall(b.x + Math.cos(b.d) * (o - 0.42), b.y + Math.sin(b.d) * (o - 0.42), b.x + Math.cos(b.d) * (o + 0.42), b.y + Math.sin(b.d) * (o + 0.42), base, h, id); }
        for (const k of [-0.72, -0.25, 0.25, 0.72]) for (const e of [-0.28, 0.28]) p.box('brPad', k * w * b.f - 0.2, e - 0.14, k * w * b.f + 0.2, e + 0.14, h, h + 0.09); p.done();
        const J = (o, m) => { const x = b.x + Math.cos(b.d) * o - Math.sin(b.d) * m, y = b.y + Math.sin(b.d) * o + Math.cos(b.d) * m; return [x, y, zz(x, y) + 0.013]; }, k = (w - 0.5) * b.f; if (b.s > 5) { g.q('black', J(-k, -0.09), J(k, -0.09), J(k, 0.09), J(-k, 0.09), [0, 0], [1, 0], [1, 1], [0, 1]); for (const e of [-0.13, 0.13]) g.q('steel', J(-k, e - 0.035), J(k, e - 0.035), J(k, e + 0.035), J(-k, e + 0.035), [0, 0], [1, 0], [1, 1], [0, 1]); } }
      const [x, y, a] = along(l.p, end), n = new G('FO-01', x, y, a + Math.PI / 2, 0), b = gz(x, y), w = l.wid(end); n.box('stone', -w, -0.4, w, 0.4, b - 0.5, l.z(end) - SLAB - GIRDER - 0.05); n.box('brConc', -w, -0.5, w, 0.5, l.z(end) - SLAB - GIRDER - 0.1, l.z(end) - SLAB); n.done();
    }
    for (const l of lines) { const [x, y, a] = along(l.p, 0), h = BR.top, n = new G('FO-01', x, y, a + Math.PI / 2, 0); n.slab('brConc', [[-l.hw * 0.9, -0.5], [l.hw * 0.9, -0.5], [l.hw * 0.9, 0.5], [-l.hw * 0.9, 0.5]], h - SLAB - GIRDER - 0.01, h - SLAB); n.done(); }
    g.done();
  };
})();
