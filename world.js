// Builds the 3D world. Metres: x east, y north, z up. three.js uses (x, z, -y).
(function () {
  const T = THREE, { rnd, tex, cv, sign, facade, raw } = TX, W = window.World = {};
  const col = h => new T.Color(h);
  let D, gz, scene; const M = {}, picks = W.picks = [];
  W.night = [];                                                    // materials that glow after dark

  W.build = (data, sc) => {
    D = W.data = data; scene = W.scene = sc; for (const k of D.gone) SPECIAL.add(k); D.buildings[2414][1] = 6.6; D.buildings[986][1] = 4.2; smooth(); materials(); W.interiorMaterials(); W.facilityMaterials(); W.bridgeMaterials(); W.entranceMaterials(); W.stationsideMaterials(); roadsPrep(); W.dampPlan(D); W.prep(D); ground(); buildings(); terminal(); station(); parking(); coffee(); W.past(D, scene); W.bridgePrep(D); W.infra(D, scene); flyover(); W.bridge(); W.hallInside(); W.platformsInside(); W.platformOne(); W.platformLinks(); W.towerFit.forEach(f => f()); W.trackside(D); W.trackWater(D); W.crossings(D); W.frontMaterials(); W.streetMaterials(); medians(); W.front(D, scene); W.busbay(); W.levelWorks(); W.fences(); W.street(D); plants(); W.blades(); W.natureScatter(D);
  };
  /* ---- terrain ---- */
  function smooth() {
    const { nx, ny } = D, k = [], R = 5; for (let i = -R; i <= R; i++) k.push(Math.exp(-i * i / 9)); const s = k.reduce((a, b) => a + b);
    let a = D.ground.map(v => v / 10 - 7);
    for (const [dx, dy] of [[1, 0], [0, 1]]) { const b = new Array(a.length); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let v = 0; for (let q = -R; q <= R; q++) { const x = Math.max(0, Math.min(nx - 1, i + q * dx)), y = Math.max(0, Math.min(ny - 1, j + q * dy)); v += a[y * nx + x] * k[q + R]; } b[j * nx + i] = v / s; } a = b; }
    D.sm = a;
    const gz0 = W.gz0 = (x, y) => { const p = Math.max(0, Math.min(nx - 1.001, (x + D.w) / D.n)), q = Math.max(0, Math.min(ny - 1.001, (y + D.h) / D.n)), i = p | 0, j = q | 0, u = p - i, v = q - j; return (a[j * nx + i] * (1 - u) + a[j * nx + i + 1] * u) * (1 - v) + (a[(j + 1) * nx + i] * (1 - u) + a[(j + 1) * nx + i + 1] * u) * v; };
    gz = W.gz = W.levels(D, gz0);
  }
  function materials() {
    const S = (o) => new T.MeshStandardMaterial(Object.assign({ side: T.DoubleSide, roughness: 0.9, metalness: 0, envMapIntensity: 0.8 }, o)), R = raw;
    M.white = S({ map: tex(R.plaster, 9, 9), color: col('#e9e6de'), roughness: 0.7 }); M.cream = S({ map: tex(R.plaster, 8, 8), color: col('#e6dfcd'), roughness: 0.7 }); M.red = S({ map: tex(R.plaster, 6, 6), color: col('#c4574a') }); M.grey = S({ map: tex(R.deck, 8, 8), color: col('#b9b7b0') });
    M.stone = S({ map: tex(R.stone, 5, 5) }); M.block = S({ map: tex(R.block, 5, 5) }); M.brick = S({ map: tex(R.brick, 6, 6) }); M.perf = S({ map: tex(R.perf, 9.6, 9.6) }); M.bands = S({ map: tex(R.bands, 8, 3.5), roughness: 0.6 });
    M.deck = S({ map: tex(R.deck, 12, 12) }); M.paving = S({ map: tex(R.paving, 6, 6) }); M.tile = S({ map: tex(R.tile, 4, 4) }); M.sheet = S({ map: tex(R.sheet, 4, 4), metalness: 0.3, roughness: 0.6 });
    M.blue = S({ map: tex(R.roofBlue, 4, 4), metalness: 0.25, roughness: 0.55 }); M.slate = S({ map: tex(R.sheet, 4, 4), color: col('#5aa9e6'), metalness: 0.1, roughness: 0.6 }); M.shed = S({ map: tex(R.sheet, 4, 4), color: col('#40599a'), metalness: 0.2, roughness: 0.5 }); M.green = S({ map: tex(R.sheet, 4, 4), color: col('#86b3a6'), metalness: 0.1, roughness: 0.6 }); M.redroof = S({ map: tex(R.sheet, 4, 4), color: col('#d9604f'), roughness: 0.7 }); M.granite = S({ map: tex(R.paving, 5, 5), color: col('#d8d4cc'), roughness: 0.35 }); M.petal = S({ map: tex(R.sheet, 4, 4), color: col('#e39a7d'), roughness: 0.75 }); M.conc = S({ map: tex(R.deck, 5, 5), color: col('#d2cec4') }); M.rubble = S({ map: tex(R.stone, 4, 4), color: col('#b9b3a4') }); M.ballast = S({ map: tex(R.ballast, 3, 3), roughness: 1, envMapIntensity: 0.4 }); M.rail = S({ color: col('#a9a6a2'), roughness: 0.32, metalness: 0.85 }); M.flow = S({ color: col('#2aa3d8'), emissive: col('#1a7fb0'), emissiveIntensity: 0.55, roughness: 0.2 }); M.solar = S({ map: tex(R.solar, 4, 4), roughness: 0.25, metalness: 0.4 });
    M.glass = new T.MeshPhysicalMaterial({ color: col('#41525c'), roughness: 0.05, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.35, side: T.DoubleSide, emissive: col('#ffc27a'), emissiveIntensity: 0 }); W.night.push([M.glass, 0.17]); M.dark = S({ color: col('#24272a'), roughness: 1 }); M.steel = S({ color: col('#8d9499'), roughness: 0.45, metalness: 0.7 }); M.iron = S({ color: col('#4b3a33'), roughness: 0.6, metalness: 0.6 }); M.black = S({ color: col('#1c1d1f') }); M.yellow = S({ color: col('#e2b21c') }); M.water = S({ color: col('#2f3b31'), roughness: 0.12, metalness: 0.2, envMapIntensity: 1.2 });
    M.core = S({ map: tex(R.plaster, 8, 8), color: col('#8b857a') }); M.slatewall = S({ map: tex(R.block, 5, 5), color: col('#4a4d52'), roughness: 0.55 });
    M.lit = S({ color: col('#4a4438'), emissive: col('#ffd08a'), emissiveIntensity: 0 }); W.night.push([M.lit, 1.5]);
    M.fac = [0, 1, 2].map(k => { const f = facade(k), m = S({ map: f.map, roughnessMap: f.gloss, metalnessMap: f.gloss, metalness: 1, emissiveMap: f.emissiveMap, emissive: new T.Color(1, 1, 1), emissiveIntensity: 0, vertexColors: true, roughness: 1 }); W.night.push([m, 0.95]); return m; });
    M.roofs = S({ map: tex(R.deck, 14, 14), vertexColors: true }); M.tiles = S({ map: tex(R.tile, 4, 4), vertexColors: true });
  }

  /* ---- a small geometry builder with a local frame ---- */
  // upright surfaces are kept as plan lines with a height range, so that walk mode can stop at them
  W.solids = []; W.solidWall = (x0, y0, x1, y1, z0, z1, id) => { W.solids.push([x0, y0, x1, y1, z0, z1, id]); };
  class G {
    constructor(id, x = 0, y = 0, ang = 0, z = 0) { this.id = id; this.b = {}; this.x = x; this.y = y; this.c = Math.cos(ang); this.s = Math.sin(ang); this.z = z; }
    q(m, a, b, c, d, ua, ub, uc, ud) { const o = this.b[m] || (this.b[m] = { p: [], u: [] }); for (const [v, t] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { o.p.push(this.x + v[0] * this.c - v[1] * this.s, this.z + v[2], -(this.y + v[0] * this.s + v[1] * this.c)); o.u.push(t[0], t[1]); } }
    wall(m, x0, y0, x1, y1, z0, z1, u0 = 0) { if (z1 - z0 > 0.5) W.solidWall(this.x + x0 * this.c - y0 * this.s, this.y + x0 * this.s + y0 * this.c, this.x + x1 * this.c - y1 * this.s, this.y + x1 * this.s + y1 * this.c, this.z + z0, this.z + z1, this.id); const L = Math.hypot(x1 - x0, y1 - y0); this.q(m, [x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1], [u0, z0], [u0 + L, z0], [u0 + L, z1], [u0, z1]); return u0 + L; }
    flat(m, pts, z) { const s = pts.map(p => new T.Vector2(p[0], p[1])); for (const t of T.ShapeUtils.triangulateShape(s, [])) { const [a, b, c] = t.map(i => pts[i]), P = p => [p[0], p[1], z]; const o = this.b[m] || (this.b[m] = { p: [], u: [] }); for (const v of [a, b, c]) { const w = P(v); o.p.push(this.x + w[0] * this.c - w[1] * this.s, this.z + z, -(this.y + w[0] * this.s + w[1] * this.c)); o.u.push(w[0], w[1]); } } }
    ring(m, pts, z0, z1) { let u = 0; pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length]; u = this.wall(m, p[0], p[1], n[0], n[1], z0, z1, u); }); }
    prism(m, pts, z0, z1, top = m) { this.ring(m, pts, z0, z1); if (top) this.flat(top, pts, z1); }
    box(m, x0, y0, x1, y1, z0, z1, top = m) { this.prism(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, top); if (z0 > 0.5) this.flat(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0); }
    slab(m, pts, z0, z1, top) { this.prism(m, pts, z0, z1, top); this.flat(m, pts, z0); }
    // flat shape standing on a wall that runs along x; `y` is the wall line
    panel(m, pts, y) { const s = pts.map(p => new T.Vector2(p[0], p[1])); for (const t of T.ShapeUtils.triangulateShape(s, [])) { const o = this.b[m] || (this.b[m] = { p: [], u: [] }); for (const i of t) { const w = [pts[i][0], y, pts[i][1]]; o.p.push(this.x + w[0] * this.c - w[1] * this.s, this.z + w[2], -(this.y + w[0] * this.s + w[1] * this.c)); o.u.push(w[0], w[2]); } } }
    done(shadow = true) {
      for (const [m, o] of Object.entries(this.b)) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.computeVertexNormals(); const h = new T.Mesh(g, M[m]); h.castShadow = shadow; h.receiveShadow = true; h.userData.asset = this.id; scene.add(h); if (this.id) picks.push(h); }
    }
  }
  const circ = (x, y, r, n = 40) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 6.28319), y + r * Math.sin(i / n * 6.28319)]);
  const arch = (x, z, w, h, n = 12) => { const r = w / 2, p = [[x - r, z], [x + r, z]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; p.push([x + r * Math.cos(a), z + h - r + r * Math.sin(a)]); } return p; };
  const pairs = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
  const plen = p => { let s = 0; for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; };
  const along = W.along = (p, d) => { for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) || 1e-6; if (d <= L || i === p.length - 2) { const k = Math.min(1, d / L); return [p[i - 2] + (p[i] - p[i - 2]) * k, p[i - 1] + (p[i + 1] - p[i - 1]) * k, Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2])]; } d -= L; } };
  function signAt(text, x, y, ang, z, w, h, bg, fg, font) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: sign(text, bg, fg, font, 1024, Math.round(1024 * h / w)), roughness: 0.7, side: T.DoubleSide })); m.position.set(x, z, -y); m.rotation.y = ang; scene.add(m); W.night.push([m.material, 0.35]); m.material.emissive = new T.Color(1, 1, 1); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; }

  /* ---- roads ---- */
  const width = r => r.c === 3 ? 9.5 : r.c === 2 ? 7 : r.c === 1 ? 4.6 : 2.6;
  function roadsPrep() {
    const ends = {}; const key = (x, y) => `${Math.round(x)},${Math.round(y)}`;
    for (const r of D.roads) for (const [x, y] of [[r.p[0], r.p[1]], [r.p[r.p.length - 2], r.p[r.p.length - 1]]]) (ends[key(x, y)] = ends[key(x, y)] || []).push(r);
    for (const r of D.roads) { r.L = plen(r.p); r.w = width(r); if (r.id === 'RD-009') { r.w = 7; r.n = r.n || 'New Theatre Road'; } if (r.id === 'RD-185') r.w = 5.8; if (!r.b) continue; const h = (x, y) => ends[key(x, y)].every(q => q.b) ? 7 : 0; r.za = h(r.p[0], r.p[1]); r.zb = h(r.p[r.p.length - 2], r.p[r.p.length - 1]); r.zm = r.za || r.zb ? 0 : Math.min(7, r.L * 0.05); }
    const sm = u => u * u * (3 - 2 * u);
    W.deck = (r, u) => !r.b ? 0 : r.zm ? r.zm * sm(Math.min(1, 3 * Math.min(u, 1 - u))) : r.za + (r.zb - r.za) * sm(r.za > r.zb ? Math.max(0, (u - 0.45) / 0.55) : r.za < r.zb ? Math.min(1, u / 0.62) : 0);
  }
  function ground() {
    const small = Math.min(innerWidth, innerHeight) < 600, big = small ? 3072 : 4096, noise = cv(256), ng = noise.getContext('2d'); for (let i = 0; i < 9000; i++) { const v = rnd() < 0.5 ? 0 : 255; ng.fillStyle = `rgba(${v},${v},${v},${rnd() * 0.05})`; ng.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
    const blds = D.buildings.map(b => b[3]);
    function paint(x0, y0, w, h, px, fine) {
      const s = px / w, c = cv(px, Math.round(h * s)), g = c.getContext('2d'); g.fillStyle = '#7d8258'; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 700; i++) { const x = rnd() * c.width, y = rnd() * c.height, r = (8 + rnd() * 40) * s, q = g.createRadialGradient(x, y, 0, x, y, r), a = ['98,112,58', '142,124,92', '120,104,74', '84,98,52'][i % 4]; q.addColorStop(0, `rgba(${a},.6)`); q.addColorStop(1, `rgba(${a},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.setTransform(s, 0, 0, -s, -x0 * s, (y0 + h) * s); g.lineJoin = g.lineCap = 'round';
      const path = (p, close) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); if (close) g.closePath(); }, line = (p, W, C) => { path(p); g.lineWidth = W; g.strokeStyle = C; g.stroke(); };
      g.strokeStyle = 'rgba(166,154,134,.75)'; g.lineWidth = 7; for (const p of blds) { path(p, 1); g.stroke(); }
      g.fillStyle = '#6f8a42'; for (const p of D.green) { path(p, 1); g.fill(); }
      // station forecourt, bus yard and railway yard
      g.fillStyle = '#a79d8f'; path([20, 14, 62, 17, 104, 0, 150, -10, 214, -14, 290, -30, 290, -44, 178, -36, 40, -8], 1); g.fill();
      g.fillStyle = '#77736c'; path(D.buildings[2421][3], 1); g.lineWidth = 26; g.strokeStyle = '#77736c'; g.stroke(); g.fill();
      g.fillStyle = '#8c867c'; for (const p of W.yard) { path(p, 1); g.fill(); }
      for (const r of D.rails) line(r, 7.5, '#7b6d61'); for (const r of D.rails) line(r, 4.4, '#8f8276');
      if (s > 2) { g.setLineDash([0.26, 0.4]); g.lineCap = 'butt'; for (const r of D.rails) line(r, 2.7, '#5a4f47'); g.setLineDash([]); g.lineCap = 'round'; }
      const flat = D.roads.filter(r => !(r.b && r.L > 40 || r.b && r.za + r.zb)), main = flat.filter(r => r.c > 1);
      for (const r of main) line(r.p, r.w + 4.6, '#a89f92'); for (const r of main) line(r.p, r.w + 0.5, '#d5d2ca');
      for (const r of flat) if (r.c < 2) line(r.p, r.w, r.c ? '#6e6a65' : '#948a7c');
      g.fillStyle = '#5f5c59'; path(W.FORE.flat(), 1); g.fill();   // paved front of the bus terminal, over the mapped service lanes
      const tar = r => r.c === 3 ? '#56534f' : '#5f5c58'; for (const r of main) line(r.p, r.w, tar(r));
      if (s > 2) { for (const r of main) line(r.p, r.w - 0.8, '#c9c7c0'); for (const r of main) line(r.p, r.w - 1.1, tar(r)); g.lineCap = 'butt'; g.setLineDash([3, 4.5]); for (const r of main) line(r.p, 0.16, '#dcdad2'); g.setLineDash([]); }
      if (fine) {                                                  // wear, patches and zebra crossings
        for (const r of main) for (let d = 3; d < r.L - 3; d += 3.5) { const [x, y] = along(r.p, d); if (rnd() < 0.55) { const R = 0.7 + rnd() * 2.4; g.fillStyle = `rgba(${rnd() < 0.6 ? '25,24,23' : '150,140,124'},${0.05 + rnd() * 0.12})`; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * r.w * 0.7, y + (rnd() - 0.5) * r.w * 0.7, R, R * 0.6, rnd() * 3, 0, 7); g.fill(); } }
        for (const [id, d] of [['RD-069', 30], ['RD-070', 20], ['RD-069', 118], ['RD-097', 8], ['RD-058', 20], ['RD-063', 60], ['RD-064', 60]]) { const r = main.find(q => q.id === id); if (!r) continue; const [x, y, a] = along(r.p, d); g.save(); g.translate(x, y); g.rotate(a); for (let k = -r.w / 2 + 0.8; k < r.w / 2 - 0.6; k += 1.1) { g.fillStyle = `rgba(226,223,214,${0.5 + rnd() * 0.25})`; g.fillRect(-1.6, k, 3.2, 0.55); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(86,83,79,${0.25 + rnd() * 0.6})`; const t = Math.abs(k) / r.w, l = 0.05 + rnd() * (0.5 - Math.min(0.3, t)); g.fillRect(-1.6 + rnd() * 3.1, k + rnd() * 0.5, l, 0.02 + rnd() * 0.07); } } /* paint worn off along the wheel paths */ g.restore(); }
      }
      if (s > 14) {                                                // close view: wheel paths, sealed cracks and patches of newer asphalt
        g.lineCap = 'round'; for (const r of main) { for (const k of [-0.27, 0.27]) { g.save(); g.setLineDash([]); g.globalAlpha = 0.05; const q = []; for (let d = 1; d < r.L - 1; d += 2) { const [x, y, a] = along(r.p, d); q.push(x - Math.sin(a) * r.w * k, y + Math.cos(a) * r.w * k); } if (q.length > 3) for (const w of [1.1, 0.6]) line(q, w, '#141312'); g.restore(); }
          for (let d = 4; d < r.L - 4; d += 9 + rnd() * 9) { const [x, y, a] = along(r.p, d), o = (rnd() - 0.5) * r.w * 0.8, q = [x - Math.sin(a) * o, y + Math.cos(a) * o]; let t = a + (rnd() < 0.5 ? 0 : 1.4) + rnd() * 0.4; for (let i = 0; i < 9; i++) { t += (rnd() - 0.5) * 0.9; q.push(q[q.length - 2] + Math.cos(t) * 0.32, q[q.length - 1] + Math.sin(t) * 0.32); } line(q, 0.035, 'rgba(24,23,22,.42)'); if (rnd() < 0.3) { g.save(); g.translate(q[0], q[1]); g.rotate(a); const pw = 0.9 + rnd() * 1.4, ph = 0.7 + rnd() * 0.7; g.fillStyle = 'rgba(40,39,37,.26)'; g.fillRect(0, 0, pw, ph); g.strokeStyle = 'rgba(26,25,24,.35)'; g.lineWidth = 0.03; g.strokeRect(0, 0, pw, ph); g.restore(); } } }
      }
      if (fine) W.paintDamp(g);
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(0, 0, c.width, c.height);
      g.setTransform(s, 0, 0, -s, -x0 * s, (y0 + h) * s); g.lineCap = 'butt'; g.globalCompositeOperation = 'destination-out'; for (const o of W.holes) line(o, 4.9, '#000'); g.fillStyle = '#000'; for (const o of W.pits) { path(o, 1); g.fill(); } g.globalCompositeOperation = 'source-over';
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; let rm = null; if (fine) { const q = cv(2048, Math.round(2048 * h / w)), e = q.getContext('2d'), k = 2048 / w; e.fillStyle = '#00f200'; e.fillRect(0, 0, q.width, q.height); e.setTransform(k, 0, 0, -k, -x0 * k, (y0 + h) * k); W.paintDamp(e, true); rm = new T.CanvasTexture(q); rm.anisotropy = 8; } return new T.MeshStandardMaterial({ map: t, roughnessMap: rm, alphaTest: 0.5, roughness: 1, envMapIntensity: 0.6 });
    }
    const P = { x: -200, y: -190, w: 530, h: 380 }; W.grounds = [];
    const N0 = { x: -50, y: -40, w: 180, h: 130 }, within = (q, x, y) => x > q.x && x <= q.x + q.w && y > q.y && y <= q.y + q.h, patch = (x0, y0, w, h, skip, mat, n = D.n) => { const p = [], u = [], ix = [], a = w / n + 1, b = h / n + 1; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const x = x0 + i * n, y = y0 + j * n; const eg = n === 1 && ((i === 0 || i === a - 1) && j % 2 ? [0, 1] : (j === 0 || j === b - 1) && i % 2 ? [1, 0] : null); p.push(x, eg ? (gz(x - eg[0], y - eg[1]) + gz(x + eg[0], y + eg[1])) / 2 : gz(x, y), -y); u.push(i / (a - 1), j / (b - 1)); if (i && j && !(skip && within(skip, x, y))) { const k = j * a + i; ix.push(k, k - 1, k - a, k - 1, k - a - 1, k - a); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix.reverse()); g.computeVertexNormals(); if (g.attributes.normal.getY(5) < 0) { g.setIndex(ix.reverse()); g.computeVertexNormals(); } const m = new T.Mesh(g, mat); m.receiveShadow = true; scene.add(m); W.grounds.push(m); };
    patch(-D.w, -D.h, 2 * D.w, 2 * D.h, P, paint(-D.w, -D.h, 2 * D.w, 2 * D.h, small ? 2048 : 3072, false)); patch(P.x, P.y, P.w, P.h, N0, paint(P.x, P.y, P.w, P.h, big, true), 2); patch(N0.x, N0.y, N0.w, N0.h, null, paint(N0.x, N0.y, N0.w, N0.h, big, true), 1);   // the station front, temple and junction in finer detail
    // land beyond the mapped area
    const c = cv(512), g = c.getContext('2d'); g.fillStyle = '#6c7a4c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#4f6437', '#5d7040', '#83836a', '#a89a88', '#465a33', '#9b6a55'][(rnd() * 6) | 0]; g.globalAlpha = 0.5; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 8, 0, 7); g.fill(); }
    const far = new T.Mesh(new T.RingGeometry(598, 6000, 64, 1), new T.MeshStandardMaterial({ map: tex(c, 1 / 34, 1 / 34), roughness: 1 })); far.rotation.x = -Math.PI / 2; far.position.y = -3; far.userData.far = true; scene.add(far);
    const sk = [], e = (x, y) => [x, gz(x, y), -y]; const N = D.n; const side = (x0, y0, x1, y1) => { const a = e(x0, y0), b = e(x1, y1); sk.push(...a, ...b, b[0], -4, b[2], ...a, b[0], -4, b[2], a[0], -4, a[2]); }; for (let x = -D.w; x < D.w; x += N) { side(x, -D.h, x + N, -D.h); side(x, D.h, x + N, D.h); } for (let y = -D.h; y < D.h; y += N) { side(-D.w, y, -D.w, y + N); side(D.w, y, D.w, y + N); } const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(sk, 3)); kg.computeVertexNormals(); scene.add(new T.Mesh(kg, new T.MeshStandardMaterial({ color: col('#6c7a4c'), side: T.DoubleSide })));
  }

  /* ---- ordinary buildings ---- */
  W.PAINT = Object.fromEntries([[2414, '#d9d4c6'], [2416, '#e8e4d8'], [2417, '#d9d4c6'], [2423, '#ece7da'], [2424, '#e4ded0'], [2413, '#dcd6c8']].map(([k, c]) => [k, col(c)]));   // station-side buildings: off-white, as in the aerial photo
  const SPECIAL = new Set([2421, 2501, 2528, 2426, 684, 2415, 2416, 2417, 944, 945, 2402, 2498, 2500]);   // built separately
  function buildings() {
    const B = {}, put = (m, v, n) => { const o = B[m] || (B[m] = { p: [], u: [], c: [], r: [] }); o.p.push(v[0], v[2], -v[1]); o.u.push(v[3], v[4]); o.c.push(n[0], n[1], n[2]); };
    const pal = ['#f0ebdf', '#e7dcc4', '#d9e0dc', '#efe2d0', '#dccfc2', '#f4f2ec', '#cfd8dd', '#ead3bd', '#f0e6b8', '#d5dcc4', '#e2c3b4', '#c9cdd0'].map(col), A = c => [c.r, c.g, c.b];
    D.buildings.forEach((b, n) => {
      if (SPECIAL.has(n)) return; const pts = pairs(b[3]), v = pts.map(p => new T.Vector2(p[0], p[1])); if (T.ShapeUtils.isClockWise(v)) { v.reverse(); pts.reverse(); } const area = Math.abs(T.ShapeUtils.area(v)); let z = 1e9; for (const p of pts) z = Math.min(z, gz(p[0], p[1]));
      const fl = Math.max(1, Math.round(b[1] / 3.25)), h = fl * 3.25, small = area < 170 && fl < 3, kind = b[1] > 18 ? 1 : fl > 3 ? (n % 3 ? 2 : 1) : n % 5 ? 0 : 1, m = 'f' + kind, c = W.PAINT[n] || pal[(n * 7) % pal.length], k = A(c), lo = k.map(x => x * 0.5), start = {}; for (const q in B) start[q] = B[q].p.length / 3; let u = (n % 4) * 3.5; const top = z + h, par = small ? 0 : 0.9;
      pts.forEach((p, i) => { const e = pts[(i + 1) % pts.length], L = Math.hypot(e[0] - p[0], e[1] - p[1]), s = Math.max(1, Math.round(L / 3.5)) * 3.5, U = u, V = u + s; u = V; const q0 = [p[0], p[1], z - 1.5, U, -1.5], q1 = [e[0], e[1], z - 1.5, V, -1.5], q2 = [e[0], e[1], top, V, h], q3 = [p[0], p[1], top, U, h], md = [p[0], p[1], z + 2.2, U, 2.2], me = [e[0], e[1], z + 2.2, V, 2.2];
        put(m, q0, lo); put(m, q1, lo); put(m, me, k); put(m, q0, lo); put(m, me, k); put(m, md, k); put(m, md, k); put(m, me, k); put(m, q2, k); put(m, md, k); put(m, q2, k); put(m, q3, k);
        if (par) { const a = [p[0], p[1], top, 0, 0], d = [e[0], e[1], top, L, 0], f = [e[0], e[1], top + par, L, 1], g = [p[0], p[1], top + par, 0, 1]; for (const x of [a, d, f, a, f, g]) put('roof', x, k); } });
      pts.forEach((p, i) => { const e = pts[(i + 1) % pts.length]; W.solidWall(p[0], p[1], e[0], e[1], z - 2, top); });
      const g = n % 4 ? 0.95 : 0.7, rc = [g, g * 0.98, g * 0.94];
      if (small && pts.length <= 8) {                              // tiled or sheet pitched roof
        let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; } const H = Math.min(3, Math.sqrt(area) * 0.24), ev = 0.55, tl = n % 6 ? [1, 1, 1] : [0.75, 0.85, 1]; const out = p => { const d = Math.hypot(p[0] - cx, p[1] - cy) || 1; return [p[0] + (p[0] - cx) / d * ev, p[1] + (p[1] - cy) / d * ev]; }; let w = 0;
        pts.forEach((p, i) => { const a = out(p), e = out(pts[(i + 1) % pts.length]), L = Math.hypot(e[0] - a[0], e[1] - a[1]); put('tiles', [a[0], a[1], top - 0.1, w, 0], tl); put('tiles', [e[0], e[1], top - 0.1, w + L, 0], tl); put('tiles', [cx, cy, top + H, w + L / 2, Math.hypot(H, L * 0.6)], tl); w += L; });
      } else { for (const t of T.ShapeUtils.triangulateShape(v, [])) for (const i of t) put('roof', [pts[i][0], pts[i][1], top, pts[i][0], pts[i][1]], rc);
        if (area > 120) { let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; } if (T.ShapeUtils.triangulateShape(v, []).some(t => inTri([cx, cy], pts[t[0]], pts[t[1]], pts[t[2]]))) { const bx = (x, y, s, hh, cc) => { const q = [[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]]; q.forEach((p, i) => { const e = q[(i + 1) % 4]; for (const o of [[p[0], p[1], top, 0, 0], [e[0], e[1], top, 2, 0], [e[0], e[1], top + hh, 2, 2], [p[0], p[1], top, 0, 0], [e[0], e[1], top + hh, 2, 2], [p[0], p[1], top + hh, 0, 2]]) put('roof', o, cc); }); for (const i of [0, 1, 2, 0, 2, 3]) put('roof', [q[i][0], q[i][1], top + hh, q[i][0], q[i][1]], cc); }; bx(cx, cy, 1.7, 2.7, k); bx(cx + 1, cy + 0.4, 0.75, 4.1, n % 2 ? [0.03, 0.03, 0.035] : [0.7, 0.72, 0.72]); } } }
      for (const q in B) { const s0 = start[q] || 0, e0 = B[q].p.length / 3; if (e0 > s0) B[q].r.push([s0, e0, n]); }
    });
    const mat = { f0: M.fac[0], f1: M.fac[1], f2: M.fac[2], roof: M.roofs, tiles: M.tiles };
    for (const [m, o] of Object.entries(B)) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); g.computeVertexNormals(); const h = new T.Mesh(g, mat[m]); h.castShadow = h.receiveShadow = true; h.userData.ranges = o.r; scene.add(h); picks.push(h); }
  }
  const inTri = (p, a, b, c) => { const s = (u, v) => (p[0] - v[0]) * (u[1] - v[1]) - (u[0] - v[0]) * (p[1] - v[1]), x = s(a, b), y = s(b, c), z = s(c, a); return !((x < 0 || y < 0 || z < 0) && (x > 0 || y > 0 || z > 0)); };

  /* ---- KSRTC bus terminal ---- */
  function drum(g, x, y, r, floors, h) {
    W.carRamp(g, x, y, r, floors, h);
    g.slab('white', circ(x, y, r + 0.35), floors * h - 0.7, floors * h + 0.5, 'deck');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28319, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; g.box('white', X - 0.55, Y - 0.55, X + 0.55, Y + 0.55, 0, floors * h); }
  }
  function terminal() { W.terminal(drum); }

  /* ---- railway station main building ---- */
  /* ---- booking hall between the towers: open to the forecourt and to Platform 1. Inside layout is assumed. ---- */
  function hall(g) {
    const F = W.hallF, H = 8.6, piers = (y0, y1, base) => { for (const [a, b] of [[67.2, 68], [71.4, 72.4], [75.6, 76.6], [80, 80.8]]) g.box('cream', a, y0, b, y1, base, 4.6); g.box('rock', 67.2, y0, 80.8, y1, 4.6, H, 'deck'); };
    g.flat('granite', [[67.2, -7.2], [80.8, -7.2], [80.8, 8.6], [67.2, 8.6]], F); piers(-7, -6.4, -1.8);
    g.box('conc', 67.2, 8.3, 80.8, 8.62, -0.4, F, 'granite'); g.box('black', 67.2, 8.57, 80.8, 8.62, F - 0.002, F + 0.004);   // one low step from the forecourt
    g.wall('white', 67.25, -7, 67.25, 7, F, 5); g.wall('white', 80.75, -7, 80.75, 7, F, 5); g.flat('white', [[67.2, -7], [80.8, -7], [80.8, 7], [67.2, 7]], F + 4.9);
  }
  W.stationZ = () => gz(110.4, -44);                               // ground beside Platform 1: hall and platform share one floor, 1.3 m above it
  function station() { const A = Math.atan2(-27, 133), X = 40.2, Y = -19.4, zf = gz(X + 74 * Math.cos(A) - 13 * Math.sin(A), Y + 74 * Math.sin(A) + 13 * Math.cos(A)); W.hallF = W.stationZ() + 1.3 - zf; W.hallShell = hall; W.stationBuild(signAt); }

  /* ---- multilevel parking ---- */
  function parking() {
    const P = pairs(D.buildings[2528][3]), z = gz(240, 12), g = new G('PK-01', 0, 0, 0, z), H = 3.45, cx = 242, cy = 12, ins = P.map(p => { const d = Math.hypot(p[0] - cx, p[1] - cy); return [p[0] - (p[0] - cx) / d * 2.2, p[1] - (p[1] - cy) * 0.22]; });
    g.ring('dark', ins, 0, H * 5); for (let k = 0; k < 5; k++) { if (k) g.slab('grey', P, k * H - 0.35, k * H, 'deck'); if (k) g.ring('cream', P, k * H, k * H + 1.15); } g.slab('white', P, 5 * H - 0.5, 5 * H + 1.3, 'deck'); { const c = Math.cos(-0.226), q = Math.sin(-0.226), R = (u, v) => [244 + c * u - q * v, 11.4 + q * u + c * v]; for (const [a, b] of [[-5, -1.6], [1.6, 5]]) g.prism('redroof', [R(-36, a), R(36, a), R(36, b), R(-36, b)], 5 * H + 1.3, 5 * H + 2.1); }
    // facade bays between the rounded ends
    for (const [a, b, sg] of [[[204, 14.2], [287.3, -4.7], -1], [[291.2, 7], [198.3, 28.5], -1]]) {
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = new G('PK-01', a[0], a[1], ang, z), n = Math.round(L / 6.4), w = L / n;
      for (let i = 0; i <= n; i++) f.box('white', i * w - 0.5, -0.55, i * w + 0.5, 0.3, 0, 5 * H + 0.6);
      for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const x = (i + 0.5) * w, y = -0.12; if (i % 4 === 1 && k) { f.panel('block', [[i * w, k * H], [(i + 1) * w, k * H], [(i + 1) * w, (k + 1) * H], [i * w, (k + 1) * H]], y); f.panel('white', circ(x, k * H + 1.9, 0.75, 20), y - 0.05); f.panel('dark', circ(x, k * H + 1.9, 0.55, 20), y - 0.09); } else if (k) { const o = arch(x, k * H + 0.3, w - 1.2, H - 0.55, 14), s = [[i * w, k * H], [(i + 1) * w, k * H], [(i + 1) * w, (k + 1) * H], [i * w, (k + 1) * H]]; const top = o.slice(2); for (let q = 0; q < top.length - 1; q++) f.panel('white', [top[q], [top[q][0], (k + 1) * H], [top[q + 1][0], (k + 1) * H], top[q + 1]], y); f.panel('black', [[i * w, k * H + 1.1], [(i + 1) * w, k * H + 1.1], [(i + 1) * w, k * H + 1.2], [i * w, k * H + 1.2]], y - 0.03); } }
      f.done();
    }
    for (let i = 0; i < 5; i++) { const a = 1.4 + i * 0.75, x = 196 + 6.4 * Math.cos(a), y = 22.4 + 6.4 * Math.sin(a); g.box('white', x - 0.45, y - 0.45, x + 0.45, y + 0.45, 0, 5 * H + 0.4); }
    g.done(); signAt('MULTI-LEVEL PARKING', 246, 4.2, -12.8 * Math.PI / 180, z + 5 * H + 0.4, 15, 1.4, '#f4f1e8', '#1b3f7a');
  }
  /* ---- Indian Coffee House ---- */
  function coffee() { W.coffeeHouse(); }

  /* ---- railway frame: u runs along the platforms, v across them (built in infra.js) ---- */
  const RA = Math.atan(-0.2209), RC = Math.cos(RA), RS = Math.sin(RA), uv = (u, v) => [u * RC - v * RS, u * RS + v * RC];
  const segd = W.segd = (p, x, y) => { let m = 1e9; for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2], ay = p[i - 1], dx = p[i] - ax, dy = p[i + 1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(ax + dx * t - x, ay + dy * t - y)); } return m; };
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };

  /* ---- flyover decks ---- */
  function flyover() {
    M.tar = new T.MeshStandardMaterial({ color: col('#4d4c4b'), roughness: 0.95, side: T.DoubleSide }); const g = new G('FO-01');
    for (const r of D.roads) { if (!r.b || /Nagercoil Highway Flyover/.test(r.n) || !(r.L > 40 || r.za + r.zb)) continue; const st = 4, n = Math.ceil(r.L / st), w = r.w / 2 + 0.6, at = i => { const u = i / n, [x, y, a] = along(r.p, u * r.L), z = gz(x, y) + 0.12 + W.deck(r, u); return { x, y, z, nx: -Math.sin(a), ny: Math.cos(a), h: W.deck(r, u) }; };
      for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), O = (q, k, z) => [q.x + q.nx * k, q.y + q.ny * k, q.z + z], U = [[0, 0], [st, 0], [st, 2], [0, 2]]; g.q('tar', O(a, -w, 0), O(b, -w, 0), O(b, w, 0), O(a, w, 0), ...U); if (i % 2) g.q('white', O(a, -0.08, 0.03), O(b, -0.08, 0.03), O(b, 0.08, 0.03), O(a, 0.08, 0.03), ...U); g.q('grey', O(a, -w, -0.9), O(b, -w, -0.9), O(b, w, -0.9), O(a, w, -0.9), ...U);
        for (const s of [-w, w]) { g.q('grey', O(a, s, -0.9), O(b, s, -0.9), O(b, s, 0.95), O(a, s, 0.95), ...U); const t = s - Math.sign(s) * 0.25; g.q('white', O(a, t, 0), O(b, t, 0), O(b, t, 0.95), O(a, t, 0.95), ...U); g.q('white', O(a, s, 0.95), O(b, s, 0.95), O(b, t, 0.95), O(a, t, 0.95), ...U); if (a.h < 2.6) g.q('grey', O(a, s, -a.h - 0.5), O(b, s, -b.h - 0.5), O(b, s, 0), O(a, s, 0), ...U); }
        if (a.h > 2.2) for (const k of [-0.62, -0.2, 0.2, 0.62]) { const c = k * w; for (const e of [-0.22, 0.22]) g.q('conc', O(a, c + e, -2), O(b, c + e, -2), O(b, c + e, -0.9), O(a, c + e, -0.9), ...U); g.q('conc', O(a, c - 0.3, -2), O(b, c - 0.3, -2), O(b, c + 0.3, -2), O(a, c + 0.3, -2), ...U); } if (i % 5 === 2 && a.h > 2.6) { const e = [a.ny * 0.12, -a.nx * 0.12]; g.q('black', [a.x - a.nx * w - e[0], a.y - a.ny * w - e[1], a.z + 0.02], [a.x - a.nx * w + e[0], a.y - a.ny * w + e[1], a.z + 0.02], [a.x + a.nx * w + e[0], a.y + a.ny * w + e[1], a.z + 0.02], [a.x + a.nx * w - e[0], a.y + a.ny * w - e[1], a.z + 0.02], ...U); } if (i % 5 === 2 && a.h > 2.6) { const z0 = a.z - a.h; const p = new G('FO-01', a.x, a.y, Math.atan2(-a.nx, a.ny), z0); p.prism('grey', circ(0, 0, 0.8, 14), -0.5, a.h - 3.1); p.box('conc', -0.9, -w + 0.3, 0.9, w - 0.3, a.h - 3.2, a.h - 2.1); p.done(); } } } g.done();
  }
  /* ---- medians, roundabout and lamps ---- */
  function medians() {
    const g = new G('MD-01'); W.lamps = W.bridgeLamps || [];
    const strip = (p, w, rail) => { const L = plen(p); for (let d = 0; d < L; d += 1.6) { const a = along(p, d), b = along(p, Math.min(L, d + 1.6)), n = [-Math.sin(a[2]), Math.cos(a[2])], z = gz(a[0], a[1]), m = Math.round(d / 1.6) % 2 ? 'white' : 'black', O = (q, k, h) => [q[0] + n[0] * k, q[1] + n[1] * k, z + h], U = [[0, 0], [1.6, 0], [1.6, 0.3], [0, 0.3]]; for (const s of [-w, w]) { g.q(m, O(a, s, -0.1), O(b, s, -0.1), O(b, s, 0.34), O(a, s, 0.34), ...U); } g.q('sand', O(a, -w, 0.32), O(b, -w, 0.32), O(b, w, 0.32), O(a, w, 0.32), ...U); if (rail) { for (const h of [0.95, 1.35]) g.q('railgreen', O(a, 0.03, h), O(b, 0.03, h), O(b, 0.03, h + 0.06), O(a, 0.03, h + 0.06), ...U); if (Math.round(d / 1.6) % 2) g.q('railgreen', O(a, 0, 0.3), [a[0] + Math.cos(a[2]) * 0.07, a[1] + Math.sin(a[2]) * 0.07, z + 0.3], [a[0] + Math.cos(a[2]) * 0.07, a[1] + Math.sin(a[2]) * 0.07, z + 1.4], O(a, 0, 1.4), ...U); } } for (let d = 10; d < L - 6; d += 27) { const [x, y, a] = along(p, d); W.lamps.push([x, y, a, 2]); } };
    M.grass = new T.MeshStandardMaterial({ color: col('#6d7a42'), roughness: 1, side: T.DoubleSide });
    strip([-46, 43, 0, 35, 58, 25], 0.7, true); strip([-256, 67.6, -150, 56, -104, 50.5, -62, 44.5], 0.7, true);
    // roundabout garden
    const ring = [[106, 8], [102, 14], [100.5, 22], [103, 29], [109, 34], [120, 35.5], [132, 33], [143, 30], [150, 25], [154.5, 18], [154, 9], [149, 2.5], [140, -1], [130, -1.5], [115, 3]].map(p => p), z = gz(128, 17), h = new G('GD-01', 0, 0, 0, z); for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.5); for (let k = 0; k < n; k++) h.wall(k % 2 ? 'white' : 'redpaint', a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n, -0.4, 0.4); } h.flat('grass', ring, 0.38); h.done(); g.done(); W.ring = ring;
    for (const [id, off] of [['RD-058', 7], ['RD-062', 7], ['RD-009', 7], ['RD-097', -6.5], ['RD-063', 8]]) { const r = D.roads.find(q => q.id === id); if (r) for (let d = 14; d < r.L; d += 30) { const [x, y, a] = along(r.p, d); W.lamps.push([x - Math.sin(a) * off, y + Math.cos(a) * off, a + (off > 0 ? Math.PI : 0), 1]); } }
    for (const r of D.roads) if (r.c === 3 && !r.b && (Math.abs(r.p[0]) > 330 || Math.abs(r.p[1]) > 200)) for (let d = 18; d < r.L; d += 38) { const [x, y, a] = along(r.p, d); W.lamps.push([x + Math.sin(a) * 6.4, y - Math.cos(a) * 6.4, a, 1]); }
    // lamp posts
    const pole = parts([[[-0.09, 0.09, 0, 8.6, -0.09, 0.09], '#5d666b']]), arm = parts([[[-0.05, 0.05, 8.5, 8.6, -2.2, 0], '#5d666b'], [[-0.14, 0.14, 8.42, 8.56, -2.7, -1.7], '#d8d8d2']]), dm = new T.Object3D(), pm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), A = W.lamps.flatMap(([x, y, a, n, z]) => Array.from({ length: n }, (_, i) => [x, y, a + i * Math.PI, z])), p1 = new T.InstancedMesh(pole, pm, W.lamps.length), p2 = new T.InstancedMesh(arm, pm, A.length), hp = [];
    W.lamps.forEach(([x, y, a, , z], i) => { dm.position.set(x, z ?? gz(x, y), -y); dm.rotation.y = a; dm.updateMatrix(); p1.setMatrixAt(i, dm.matrix); }); A.forEach(([x, y, a, z], i) => { dm.position.set(x, z ?? gz(x, y), -y); dm.rotation.y = a; dm.updateMatrix(); p2.setMatrixAt(i, dm.matrix); const v = new T.Vector3(0, 8.4, -2.2).applyMatrix4(dm.matrix); hp.push(v.x, v.y, v.z); }); for (const m of [p1, p2]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
    const gl = new T.CanvasTexture(raw.glow), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); W.glow = new T.Points(pg, new T.PointsMaterial({ map: gl, color: col('#ffd9a0'), size: 2.6, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); scene.add(W.glow);
    const pl = new T.InstancedMesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ map: gl, color: col('#ffb765'), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), A.length); for (let i = 0; i < A.length; i++) { const x = hp[i * 3], y = -hp[i * 3 + 2]; dm.rotation.set(-Math.PI / 2, 0, 0); const up = A[i][3]; dm.scale.setScalar(up ? 0.36 : 1); dm.position.set(x, up ? up + 0.08 : gz(x, y) + 0.35, -y); dm.updateMatrix(); pl.setMatrixAt(i, dm.matrix); } pl.frustumCulled = false; W.pools = pl; scene.add(pl);
  }
  // boxes merged into one geometry; [x0,x1,z0,z1,y0,y1, taper] with colour
  function parts(list) { const p = [], c = [], n = []; for (const [b, k, t = 0] of list) { const q = col(k), [x0, x1, y0, y1, z0, z1] = b, V = (x, y, z) => [x ? x1 - (y ? t : 0) : x0 + (y ? t : 0), y ? y1 : y0, z ? z1 - (y ? t * 0.35 : 0) : z0 + (y ? t * 0.35 : 0)]; for (const f of [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]]) for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...V(...f[i])); c.push(q.r, q.g, q.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
  W.parts = parts;

  /* ---- trees and palms ---- */
  function plants() {
    const S = 1, c = cv(2 * D.w * S, 2 * D.h * S), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(S, 0, 0, -S, D.w * S, D.h * S); g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff'; const path = (p, cl) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); if (cl) g.closePath(); };
    for (const b of D.buildings) { path(b[3], 1); g.fill(); g.lineWidth = 2.4; g.stroke(); } for (const r of D.roads) { path(r.p); g.lineWidth = r.w + 3.5; g.stroke(); } for (const r of D.rails) { path(r); g.lineWidth = 9; g.stroke(); } path(D.canal); g.lineWidth = 7; g.stroke(); for (const p of [...W.yard, ...W.plat]) { path(p, 1); g.fill(); g.lineWidth = 3; g.stroke(); } path([20, 14, 62, 17, 104, 0, 150, -10, 180, -12, 178, -36, 40, -8], 1); g.fill(); path(D.buildings[2421][3], 1); g.lineWidth = 32; g.stroke();
    const px = g.getImageData(0, 0, c.width, c.height).data, free = (x, y) => { for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const i = ((D.h - y - b) | 0) * c.width + ((x + a + D.w) | 0); if (px[i * 4 + 3] > 40 || px[i * 4 + 3] === undefined) return false; } return true; };
    W.freeGround = free; const CLEAR = [[-68, 54, 17], [214, -14, 17], [28, 24, 9], [24, 52, 34], [-10, 58, 26], [62, 45, 16]], tr = [], pa = [], add = (x, y, s, palm) => !CLEAR.some(c => Math.hypot(x - c[0], y - c[1]) < c[2]) && !W.noTree(x, y) && (palm ? pa : tr).push([x, y, s, rnd() * 6.28, rnd()]);
    for (let i = 0; i < 9500 && tr.length < 1900; i++) { const x = (rnd() - 0.5) * 2 * D.w * 0.99, y = (rnd() - 0.5) * 2 * D.h * 0.99; if (free(x, y)) add(x, y, 0.65 + rnd() * 0.75, rnd() < 0.27); }
    for (const p of D.green) { let a = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < p.length; i += 2) a = [Math.min(a[0], p[i]), Math.max(a[1], p[i]), Math.min(a[2], p[i + 1]), Math.max(a[3], p[i + 1])]; for (let i = 0; i < 160; i++) { const x = a[0] + rnd() * (a[1] - a[0]), y = a[2] + rnd() * (a[3] - a[2]); if (inside(p, x, y) && free(x, y)) add(x, y, 0.8 + rnd() * 0.7, rnd() < 0.2); } }
    for (const [x, y, s, p] of [[112, 14, 1.25], [118, 25, 1.1], [142, 22, 1.2], [146, 11, 1.05], [128, 29, 0.8, 1], [130, 4, 0.8, 1], [108.5, 19, 1, 1], [149, 15, 1.05, 1], [138, 3.5, 0.9, 1], [113, 30.5, 0.95, 1], [140, 27, 1, 1], [70, -7, 0.75], [79, -8, 0.7, 1], [89, -11, 0.65], [152, -21, 0.7, 1], [50, -3, 0.7], [170, -24, 0.8], [184, 34, 1.2], [178, 44, 1.1], [188, 40, 0.9]]) add(x, y, s, p);
    tr.push([46, 4.6, 1.25, 1, 0.5], [53.4, 9.6, 1.35, 2, 0.4], [54.6, 2.6, 1.1, 5, 0.6], [49.6, 8.9, 1.1, 3.3, 0.5], [-8, 14.5, 1.15, 3, 0.6], [-19, 17, 1.1, 4, 0.3], [-54, 25, 1.2, 5, 0.7], [-60.5, 29, 1.35, 1.5, 0.4], [-88, 29, 1.2, 2.5, 0.6], [-32, 26, 1.3, 3.5, 0.5], [-27, 19, 1.2, 4.5, 0.3], [-25, 12, 1.05, 0.5, 0.6], [-31, 15, 1.1, 5.5, 0.4]); pa.push([49, 2, 1, 1, 0.5], [50.8, 6.4, 1.05, 3, 0.7], [118, -14.2, 0.55, 2, 0.4], [134, -17, 0.55, 1, 0.4]);
    const quad = (o, C, N, sz, r, up) => { const n = N.clone().normalize(), a = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(n).normalize(), b = n.clone().cross(a).normalize(), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { const p = C.clone().addScaledVector(a, k[i][0] * sz).addScaledVector(b, k[i][1] * sz); o.p.push(p.x, p.y, p.z); o.u.push((k[i][0] + 1) / 2, (k[i][1] + 1) / 2); const q = n.clone().multiplyScalar(0.75).add(new T.Vector3(0, 0.45, 0)).normalize(); o.n.push(q.x, q.y, q.z); const l = 0.72 + 0.28 * Math.max(0, Math.min(1, (p.y - 3) / 6)); o.c.push(l, l, l); } };
    const mk = o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); if (o.c) g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); return g; };
    const o = { p: [], u: [], n: [], c: [] }; for (const [cx, cy, cz, r, n] of [[0, 6.3, 0, 2.9, 30], [1.9, 5.3, 0.8, 2, 13], [-1.7, 5.4, -1.1, 2.1, 13], [0.3, 7.8, 0.3, 1.9, 12]]) for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), N = new T.Vector3(q * Math.cos(a), y, q * Math.sin(a)); quad(o, new T.Vector3(cx, cy, cz).addScaledVector(N, r * 0.78), N.clone().add(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.9)), 1.55); }
    const lt = new T.CanvasTexture(raw.leaves); lt.colorSpace = T.SRGBColorSpace; const ft = new T.CanvasTexture(raw.frond); ft.colorSpace = T.SRGBColorSpace;
    const lm = new T.MeshStandardMaterial({ map: lt, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.9, vertexColors: true, envMapIntensity: 0.95 }), fm = new T.MeshStandardMaterial({ map: ft, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.8, envMapIntensity: 0.9 });
    const f = { p: [], u: [], n: [] }; for (let i = 0; i < 17; i++) { const a = i * 2.39996, el = 0.75 - (i / 17) * 1.15; let p0 = new T.Vector3(0, 9, 0), dir = el; const n = 4, l = 1.05, d = new T.Vector3(Math.cos(a), 0, Math.sin(a)), s = new T.Vector3(-Math.sin(a), 0, Math.cos(a)); for (let k = 0; k < n; k++) { const p1 = p0.clone().addScaledVector(d, Math.cos(dir) * l).add(new T.Vector3(0, Math.sin(dir) * l, 0)), w = 0.72, q = [p0.clone().addScaledVector(s, -w), p1.clone().addScaledVector(s, -w), p1.clone().addScaledVector(s, w), p0.clone().addScaledVector(s, w)], uu = [[k / n, 0], [(k + 1) / n, 0], [(k + 1) / n, 1], [k / n, 1]]; for (const j of [0, 1, 2, 0, 2, 3]) { f.p.push(q[j].x, q[j].y, q[j].z); f.u.push(...uu[j]); f.n.push(d.x * 0.3, 0.9, d.z * 0.3); } p0 = p1; dir -= 0.42; } }
    const cyl = (r0, r1, h) => { const g = new T.CylinderGeometry(r1, r0, h, 6); g.translate(0, h / 2, 0); return g; }, bark = new T.MeshStandardMaterial({ color: col('#6a5846'), roughness: 1 }), dm = new T.Object3D(), tint = new T.Color();
    const inst = (geo, mat, L, cast, tn) => { const m = new T.InstancedMesh(geo, mat, L.length); L.forEach(([x, y, s, r, q], i) => { dm.position.set(x, gz(x, y) - 0.1, -y); dm.rotation.set(0, r, 0); dm.scale.set(s, s * (0.88 + q * 0.3), s); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); if (tn) m.setColorAt(i, tint.setRGB(0.72 + q * 0.5, 0.8 + ((q * 7) % 1) * 0.35, 0.65 + ((q * 13) % 1) * 0.4)); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    // big trees need room: thin out the ones that stand too close together near the station front
    for (let i = tr.length - 1; i >= 0; i--) { const q = tr[i]; if (Math.hypot(q[0] - 60, q[1] - 10) < 125 && tr.some((o, j) => j < i && Math.hypot(o[0] - q[0], o[1] - q[1]) < 5.2) && !(q[0] > 40 && q[0] < 56 && q[1] > 0 && q[1] < 12)) tr.splice(i, 1); }
    for (const l of [tr, pa]) for (let i = l.length - 1; i >= 0; i--) if (W.skipAt('tree', l[i][0], l[i][1])) l.splice(i, 1);
    // trees near the station front get forked branches and many small leaf sprays; the rest stay light
    const near = tr.filter(q => Math.hypot(q[0] - 60, q[1] - 10) < 125), rest = tr.filter(q => !near.includes(q)), leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: lt, alphaTest: 0.5, side: T.DoubleSide });
    bark.map = tex(barkPicture(), 0.5, 0.5); bark.bumpMap = bark.map; bark.bumpScale = 2; bark.color = col('#a39484');
    inst(cyl(0.3, 0.16, 5.4), bark, rest, true); inst(mk(o), lm, rest, true, true).customDepthMaterial = leafDepth;
    const st = new T.CanvasTexture(sprayPicture()); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 8; const sprayMat = lm.clone(), sprayDepth = leafDepth.clone(); sprayMat.map = st; sprayMat.alphaTest = 0.42; sprayDepth.map = st; sprayDepth.alphaTest = 0.42;
    for (let k = 0; k < 3; k++) { const L = near.filter((q, i) => i % 3 === k), [wood, leaf] = fineTree(quad); if (!L.length) continue; inst(wood, bark, L, true); inst(mk(leaf), sprayMat, L, true, true).customDepthMaterial = sprayDepth; } inst(cyl(0.2, 0.12, 9.1), bark, pa, true); const b = inst(mk(f), fm, pa, true, true); b.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: ft, alphaTest: 0.35, side: T.DoubleSide }); W.trees = tr.length + pa.length; W.treeSpots = [...tr, ...pa]; W.sprayMat = sprayMat; W.sprayDepth = sprayDepth;
  }

  function barkPicture() { const c = cv(256), g = c.getContext('2d'); g.fillStyle = '#8d8174'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 70 + rnd() * 110; g.strokeStyle = `rgba(${v + 8},${v},${v - 12},.5)`; g.lineWidth = 1 + rnd() * 3; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 14, y + 16, x + (rnd() - 0.5) * 8, y + 20 + rnd() * 40); g.stroke(); } return c; }
  // a twig with separate leaves and gaps between them
  function sprayPicture() {
    const c = cv(512), g = c.getContext('2d'), leaf = (x, y, a, l) => { const v = rnd(); g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, -l * 0.2, 0, l * 0.2), A = [98 + v * 52, 118 + v * 48, 62 + v * 26]; q.addColorStop(0, `rgb(${A.map(t => t * 1.18 | 0)})`); q.addColorStop(0.5, `rgb(${A.map(t => t * 0.92 | 0)})`); q.addColorStop(1, `rgb(${A.map(t => t * 0.74 | 0)})`); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -l * 0.27, l * 0.7, -l * 0.22, l, 0); g.bezierCurveTo(l * 0.7, l * 0.22, l * 0.25, l * 0.27, 0, 0); g.fill(); g.strokeStyle = 'rgba(190,205,130,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.92, 0); g.stroke(); g.restore(); };
    for (let t = 0; t < 9; t++) { const a = t / 9 * 6.283 + rnd() * 0.5, L = 120 + rnd() * 90; let x = 256 + Math.cos(a) * 12, y = 256 + Math.sin(a) * 12, d = a; g.strokeStyle = '#4d4530'; g.lineWidth = 3; for (let s = 0; s < L; s += 17) { const u = x + Math.cos(d) * 17, v = y + Math.sin(d) * 17; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); for (const k of [-1, 1]) if (rnd() < 0.9) leaf(u, v, d + k * (0.6 + rnd() * 0.5), 34 + rnd() * 20); x = u; y = v; d += (rnd() - 0.5) * 0.3; } leaf(x, y, d, 46); }
    return c;
  }
  // one tree: trunk that forks three times, with leaf sprays around the twig ends
  function fineTree(quad) {
    const w = { p: [], n: [], u: [] }, leaf = { p: [], u: [], n: [], c: [] }, tips = [], Y = new T.Vector3(0, 1, 0), limb = (a, b, r0, r1) => { const d = b.clone().sub(a), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, 9, 1, true).toNonIndexed(); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate(a.x, a.y, a.z); w.p.push(...g.attributes.position.array); w.n.push(...g.attributes.normal.array); const uvs = g.attributes.uv.array; for (let i = 0; i < uvs.length; i += 2) w.u.push(uvs[i] * 1.2, uvs[i + 1] * L); };
    const grow = (a, d, L, r, k) => { let p = a.clone(), q = d.clone(); const n = k ? 2 : 3; for (let i = 0; i < n; i++) { q.add(new T.Vector3(rnd() - 0.5, k ? 0.12 : 0.3, rnd() - 0.5).multiplyScalar(k ? 0.3 : 0.14)).normalize(); const e = p.clone().addScaledVector(q, L / n), t = 1 - 0.3 / n; limb(p, e, k || i ? r : r * 1.5, r * t); r *= t; p = e; } if (k > 1) tips.push([p.clone(), k]); if (k === 3) return; const m = k ? 3 : 5; for (let i = 0; i < m; i++) { const A = i / m * 6.283 + rnd() * 0.9, out = k ? 0.8 : 0.85, v = q.clone().multiplyScalar(0.7).add(new T.Vector3(Math.cos(A) * out, 0.12 + rnd() * 0.45, Math.sin(A) * out)).normalize(); grow(p, v, L * (k ? 0.7 : 0.72) * (0.8 + rnd() * 0.4), r * 0.62, k + 1); } };
    grow(new T.Vector3(0, -0.3, 0), new T.Vector3(0, 1, 0), 3.3, 0.24, 0);
    const C = new T.Vector3(); tips.forEach(t => C.add(t[0])); C.divideScalar(tips.length); for (const [p, k] of tips) for (let i = 0; i < (k === 3 ? 11 : 5); i++) { const c = p.clone().add(new T.Vector3(rnd() - 0.5, rnd() - 0.4, rnd() - 0.5).multiplyScalar(1.7)), N = c.clone().sub(C).normalize().add(new T.Vector3(rnd() - 0.5, rnd() * 0.6, rnd() - 0.5).multiplyScalar(1.3)); quad(leaf, c, N, 0.6 + rnd() * 0.35); }
    const g = new T.BufferGeometry(); for (const [k, a, n] of [['p', 'position', 3], ['n', 'normal', 3], ['u', 'uv', 2]]) g.setAttribute(a, new T.Float32BufferAttribute(w[k], n)); return [g, leaf];
  }

  // one-way carriageways around the junction and on the divided highway
  const ONE = new Set(['RD-063', 'RD-064', 'RD-069', 'RD-070', 'RD-090', 'RD-091', 'RD-092', 'RD-093', 'RD-095', 'RD-096', 'RD-097']); const isPair = r => ONE.has(r.id);

  Object.assign(W, { col, uv, RA, M, G, circ, arch, pairs, plen, along, inside, parts, signAt, SPECIAL });
})();
