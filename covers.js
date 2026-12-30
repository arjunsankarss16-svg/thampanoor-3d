/* Manhole covers and road gratings, level with the road. Each is one flat picture with relief, metal and wear maps.
   Pattern and size are typical ones: there is no record of the covers used here. */
(function () {
  const T = window.THREE, TX = window.TX, W = window.World, N = 1024, PI = Math.PI;
  function build(w, h, draw) {                                                         // colour, height and metal pictures drawn together
    const mk = () => { const c = TX.cv(w, h), g = c.getContext('2d'); return [c, g]; }, [c, g] = mk(), [hc, hg] = mk(), [mc, mg] = mk(); hg.fillStyle = 'rgb(128,128,128)'; hg.fillRect(0, 0, w, h); mg.fillStyle = 'rgb(0,235,0)'; mg.fillRect(0, 0, w, h);
    draw(g, hg, mg); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 16; const mt = new T.CanvasTexture(mc); mt.anisotropy = 8;
    return new T.MeshStandardMaterial({ map, normalMap: W.normalMap(hc, 2.6), metalnessMap: mt, roughnessMap: mt, metalness: 1, roughness: 1, transparent: true, depthWrite: false, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -24 });
  }
  const R = TX.rnd, speck = (g, x, y, r, n, f) => { for (let i = 0; i < n; i++) { const a = R() * 2 * PI, d = Math.sqrt(R()) * r; g.fillStyle = f(); g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + R() * 2.5, 1 + R() * 2.5); } };
  // ragged patch of newer asphalt around the frame, fading into the road
  function patch(g, hg, x, y, r) { for (let k = 0; k < 7; k++) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * PI, q = r * (1 - k * 0.022) * (1 + 0.035 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11 + k) + 0.015 * Math.sin(a * 23)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fillStyle = 'rgba(50,47,44,.22)'; g.fill(); } speck(g, x, y, r * 0.95, 5200, () => { const v = 40 + R() * 95; return `rgba(${v},${v - 2},${v - 5},.5)`; }); speck(hg, x, y, r * 0.95, 6000, () => { const v = 105 + R() * 50 | 0; return `rgb(${v},${v},${v})`; }); }
  function round(kind) {
    return build(N, N, (g, h, m) => {
      const c = N / 2, u = N / 1.5, ro = 0.385 * u, fr = 0.345 * u, ri = 0.322 * u, disc = (q, r, f) => { q.fillStyle = f; q.beginPath(); q.arc(c, c, r, 0, 2 * PI); q.fill(); }, ring = (q, r, w, f) => { q.strokeStyle = f; q.lineWidth = w; q.beginPath(); q.arc(c, c, r, 0, 2 * PI); q.stroke(); };
      patch(g, h, c, c, 0.60 * u); 
      disc(g, ro + 7, 'rgba(22,20,18,.9)'); disc(h, ro + 6, 'rgb(70,70,70)');                      // tar joint, frame, gap, cover
      disc(g, ro, '#6f685f'); disc(h, ro, 'rgb(132,132,132)'); disc(m, ro, 'rgb(0,120,190)'); ring(g, (ro + fr) / 2, 3, 'rgba(150,140,126,.5)');
      disc(g, fr, '#0e0d0c'); disc(h, fr, 'rgb(20,20,20)'); disc(m, fr, 'rgb(0,245,0)');
      disc(g, ri, '#4d4842'); disc(h, ri, 'rgb(96,96,96)'); disc(m, ri, 'rgb(0,165,150)');
      const stud = (x, y, a, l, w) => { for (const [q, f, e] of [[g, '#958d84', 0], [h, 'rgb(158,158,158)', 0], [m, 'rgb(0,95,215)', 0]]) { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = f; q.beginPath(); q.roundRect(-l / 2, -w / 2, l, w, w * 0.4); q.fill(); q.restore(); } };
      if (kind === 'storm') { for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const x = c + i * 0.0262 * u, y = c + j * 0.0262 * u, d = Math.hypot(x - c, y - c); if (d < ri - 24 && (Math.abs(y - c) > 0.052 * u || Math.abs(x - c) > 0.15 * u)) stud(x, y, (i + j) % 2 ? PI / 4 : -PI / 4, 0.024 * u, 0.0095 * u); } }
      else for (const [r, n] of [[0.29, 40], [0.245, 34], [0.2, 28], [0.155, 22], [0.11, 14]]) for (let i = 0; i < n; i++) { const a = (i + (r * 100 % 2) / 2) / n * 2 * PI; stud(c + Math.cos(a) * r * u, c + Math.sin(a) * r * u, a, 0.026 * u, 0.02 * u); }
      for (const [q, f] of [[g, '#7b746c'], [h, 'rgb(152,152,152)'], [m, 'rgb(0,100,210)']]) { ring(q, ri - 9, 9, f); q.fillStyle = f; q.font = `700 ${0.055 * u}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(kind === 'storm' ? 'DRAIN' : 'SEWER', c, c + 2); }
      for (const s of [-1, 1]) for (const [q, f] of [[g, '#0c0b0a'], [h, 'rgb(15,15,15)'], [m, 'rgb(0,240,0)']]) { q.fillStyle = f; q.beginPath(); q.roundRect(c + s * 0.262 * u - 0.028 * u, c - 0.011 * u, 0.056 * u, 0.022 * u, 0.01 * u); q.fill(); }   // lifting slots
      for (let i = 0; i < 46; i++) { const a = R() * 2 * PI, d = Math.sqrt(R()) * ri, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, r = 14 + R() * 60, q = g.createRadialGradient(x, y, 0, x, y, r), t = R() < 0.45 ? '116,68,38' : '92,84,72'; q.addColorStop(0, `rgba(${t},${0.1 + R() * 0.2})`); q.addColorStop(1, `rgba(${t},0)`); g.save(); g.beginPath(); g.arc(c, c, ro, 0, 2 * PI); g.clip(); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
      for (let i = 0; i < 900; i++) { const a = R() * 2 * PI, r = fr - 7 + R() * 12; g.fillStyle = `rgba(${90 + R() * 50},${80 + R() * 40},${64 + R() * 30},.6)`; g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 3, 3); }                      // grit in the joint
    });
  }
  function grating() {
    return build(1024, 611, (g, h, m) => {
      const u = 1024 / 1.24, cx = 512, cy = 305.5, rect = (q, a, b, f, r = 4) => { q.fillStyle = f; q.beginPath(); q.roundRect(cx - a / 2 * u, cy - b / 2 * u, a * u, b * u, r); q.fill(); };
      for (let k = 0; k < 6; k++) rect(g, 1.2 - k * 0.02, 0.7 - k * 0.02, 'rgba(120,115,106,.24)', 26); speck(g, cx, cy, 300, 2600, () => { const v = 80 + R() * 90; return `rgba(${v},${v - 3},${v - 9},.4)`; });
      rect(g, 1.03, 0.53, '#171513'); rect(h, 1.03, 0.53, 'rgb(60,60,60)'); rect(g, 1.01, 0.51, '#57514a'); rect(h, 1.01, 0.51, 'rgb(130,130,130)'); rect(m, 1.01, 0.51, 'rgb(0,125,185)'); rect(g, 0.94, 0.44, '#4a4540'); rect(m, 0.94, 0.44, 'rgb(0,120,190)');
      for (let j = 0; j < 2; j++) for (let i = 0; i < 17; i++) { const x = cx + (i - 8) * 0.0535 * u, y = cy + (j - 0.5) * 0.212 * u, a = 0.029 * u, b = 0.182 * u; for (const [q, f] of [[g, '#050505'], [h, 'rgb(0,0,0)'], [m, 'rgb(0,250,0)']]) { q.fillStyle = f; q.beginPath(); q.roundRect(x - a / 2, y - b / 2, a, b, a / 2); q.fill(); } g.fillStyle = 'rgba(165,155,140,.45)'; g.fillRect(x + a / 2, y - b / 2 + 8, 2.5, b - 16); }
      for (let i = 0; i < 26; i++) { const x = cx + (R() - 0.5) * 0.95 * u, y = cy + (R() - 0.5) * 0.45 * u, r = 12 + R() * 40, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(118,70,40,${0.12 + R() * 0.2})`); q.addColorStop(1, 'rgba(118,70,40,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    });
  }
  let C = null; W.coverMaterials = () => C || (C = { storm: round('storm'), sewer: round('sewer'), grating: grating() });
  W.flushCover = (x, y, z, id) => { const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), W.coverMaterials().storm); m.rotation.x = -PI / 2; m.position.set(x, z, -y); m.receiveShadow = true; m.userData.asset = id; W.scene.add(m); W.picks.push(m); };
})();
