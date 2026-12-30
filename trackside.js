/* Railway line-side parts: supports and insulators of the overhead line, point machines, location boxes and cable troughs.
   Positions of points follow the mapped tracks; the parts themselves and the rest of the positions are assumed. */
(function () {
  const T = window.THREE, W = window.World;
  W.trackside = D => {
    const { M, gz, segd, along } = W, S = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: W.col(c), roughness: 0.4, envMapIntensity: 0.8 }, o)); M.kPorc = S('#6b2f1f', { roughness: 0.18 }); M.kGrey = S('#a7abac', { roughness: 0.55 }); M.kRed = S('#b3261e');
    const wire = new W.Kit(), insul = (k, x, y, z, n, along1) => { for (let i = 0; i < n; i++) k.add('kPorc', new T.CylinderGeometry(0.075, 0.05, 0.035, 12), x, y - i * 0.055, z); };
    let count = 0; const long = D.rails.filter(r => W.plen(r) > 190);
    for (const p of W.portals) for (let v = p.a - 0.5; v > p.b + 0.5; v -= 0.12) { const [x, y] = W.uv(p.u, v), r = long.find(q => segd(q, x, y) < 0.061); if (!r) continue; const z = gz(x, y), Y = -y; v -= 1.5; count++;
      insul(wire, x, z + 8.24, Y, 5); wire.rod('iGalv', [x, z + 7.98, Y], [x, z + 7.4, Y], 0.022, 6); const q = W.uv(p.u, v + 2.7), e = [q[0], z + 6.75, -q[1]]; wire.rod('iGalv', [x, z + 7.4, Y], e, 0.02, 6); wire.rod('iGalv', e, [x, z + 6.2, Y], 0.014, 6); for (let i = 0; i < 4; i++) wire.add('kPorc', new T.SphereGeometry(0.05, 8, 6), e[0], e[1] + 0.1 + i * 0.07, e[2]); wire.rod('iGalv', [e[0], e[1], e[2]], [e[0], z + 8.3, e[2]], 0.02, 6); }
    const place = (k, at, id) => { const o = new T.Object3D(); for (const [m, b] of Object.entries(k.b)) { const g = new T.BufferGeometry(); for (const [n, q, s] of [['position', 'p', 3], ['normal', 'n', 3], ['uv', 'u', 2]]) g.setAttribute(n, new T.Float32BufferAttribute(b[q], s)); const h = new T.InstancedMesh(g, M[m], at.length); at.forEach(([x, y, z, a], i) => { o.position.set(x, z, -y); o.rotation.y = a; o.updateMatrix(); h.setMatrixAt(i, o.matrix); }); h.computeBoundingSphere(); h.castShadow = h.receiveShadow = true; h.userData.asset = id; W.scene.add(h); W.picks.push(h); } };
    place(wire, [[0, 0, 0, 0]], 'RL-02');
    // a point machine at each place where one track joins another
    const pm = new W.Kit(); pm.box('iBlack', -0.42, 0.42, 0.2, 0.5, -0.17, 0.17); pm.box('kGrey', -0.45, 0.45, 0.5, 0.54, -0.2, 0.2); pm.rod('iGalv', [0.1, 0.3, -0.17], [0.1, 0.3, -1.25], 0.025, 8); pm.rod('iGalv', [-0.16, 0.3, -0.17], [-0.16, 0.3, -1.25], 0.018, 8); pm.box('kGrey', -0.55, 0.55, 0.12, 0.2, -0.5, 0.25);
    const box = new W.Kit(); box.box('kGrey', -0.45, 0.45, 0.25, 1.45, -0.25, 0.25); box.box('iBlack', -0.01, 0.01, 0.35, 1.38, 0.25, 0.256); box.box('iWhite', -0.35, -0.12, 1.1, 1.25, 0.25, 0.255); box.box('conc', -0.6, 0.6, -0.2, 0.25, -0.4, 0.4);
    const a = [], b = [], free = (x, y, m, own) => D.rails.every(r => segd(r, x, y) > m) && !W.plat.some(p => W.inside(p, x, y)) && !W.isOpen(x, y) && !W.BR.piers.some(p => Math.hypot(p.x - x, p.y - y) < 3);
    D.rails.forEach((r, i) => { const L = W.plen(r); for (const s of [0, L]) { const [x, y, t] = along(r, s); if (x < -300 || x > 460 || !D.rails.some((q, j) => j !== i && segd(q, x, y) < 0.4) || a.some(p => Math.hypot(p[0] - x, p[1] - y) < 6)) continue; for (const k of [1, -1]) { const X = x - Math.sin(t) * 2.05 * k, Y = y + Math.cos(t) * 2.05 * k; if (!free(X, Y, 1.75)) continue; a.push([X, Y, gz(X, Y), k > 0 ? t + Math.PI : t]); const e = 2.9 * k, U = x - Math.sin(t) * e + Math.cos(t) * 3, V = y + Math.cos(t) * e + Math.sin(t) * 3; if (a.length % 3 === 1 && free(U, V, 2.5)) { b.push([U, V, gz(U, V), t]); } break; } } });
    if (a.length) place(pm, a, 'SG-02'); if (b.length) place(box, b, 'SG-03');
    // catch pits where the bridge downpipes reach the ground
    let n = 0; for (const p of W.BR.piers) for (const o of [-1.5, 1.5]) { const x = p.x + Math.cos(p.a) * p.o - Math.sin(p.a) * o, y = p.y + Math.sin(p.a) * p.o + Math.cos(p.a) * o; if (D.rails.every(r => segd(r, x, y) > 2.4)) { W.flushCover(x, y, gz(x, y) + 0.05, 'FO-02'); n++; break; } }
    W.lineside = { count, points: a.length, boxes: b.length, pits: n };
  };
})();
