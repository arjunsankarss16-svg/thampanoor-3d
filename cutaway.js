/* Cutaway: the bus terminal and the station are cut open by a moving plane, or the terminal floors are lifted apart.
   Only copies of the materials are clipped, so the rest of the model stays whole. */
(function () {
  const T = window.THREE, W = window.World, ID = /^(BT-|ST-|FB-0[256]|PF-0[1-4]|CP-)/, BANDS = [-60, 4.12, 8.62, 13.1, 90];
  let list = null, active = null, copies = null; const mats = new Map();
  const extra = () => (W.inStudio && W.studioPlanes) || [];
  // signs without an asset id that hang on the two buildings
  function gather() {
    const R = o => { if (o.isInstancedMesh) return null; o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); return s; };
    list = []; for (const o of W.scene.children) { if (!o.isMesh || o.userData.studio) continue; const a = o.userData.asset; if (a ? !ID.test(a) : true) { if (a || o.userData.ranges || o.userData.layer || o.userData.ground || o.userData.lawn || W.grounds.includes(o)) continue; const s = R(o); if (!s || s.radius > 12) continue; const x = s.center.x, y = -s.center.z, t = W.TERM.local(x, y), inT = t[1] > -8 && Math.hypot(...t) < 60; if (s.center.y < 5 || !(inT || (x > 50 && x < 178 && y > -56 && y < -12))) continue; list.push([o, inT]); } else list.push([o, a[0] === 'B']); }
  }
  // a copy of a material for one set of planes
  function copy(m, key) { const k = m.uuid + key; let c = mats.get(k); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.side = T.DoubleSide; c.clipShadows = true; mats.set(k, c); c.userData.from = m; } return c; }
  const sync = c => { const m = c.userData.from; c.envMap = m.envMap; c.envMapIntensity = m.envMapIntensity; if (m.emissiveIntensity !== undefined) c.emissiveIntensity = m.emissiveIntensity; };
  const nrm = []; const normalFor = (i, planes) => { const n = nrm[i] || (nrm[i] = Object.assign(new T.MeshNormalMaterial({ side: T.DoubleSide }), { blending: T.NoBlending })); if (!n.clippingPlanes || n.clippingPlanes.length !== planes.length) n.needsUpdate = true; n.clippingPlanes = planes; return n; };
  function clear() { if (!active) return; for (const o of active.swapped) { o.material = o.userData.cutMat; delete o.userData.cutMat; } for (const o of active.hidden) o.visible = true; if (copies) for (const b of copies) for (const o of b) o.visible = false; active = null; W.cutSets = null; }

  W.cutaway = (mode, v) => {
    clear(); if (!mode) return; if (!list) gather(); W.renderer.localClippingEnabled = true; const H = W.hallZ, up = extra(); active = { mode, swapped: [], hidden: [], planes: [] }; const sets = [];
    if (mode === 'apart') {
      if (!copies) copies = [0, 1, 2, 3].map(i => list.filter(q => q[1]).map(([o]) => { const c = o.clone(); c.userData = { asset: o.userData.asset, cut: true, base: o }; c.material = copy(o.material, 'b' + i); W.scene.add(c); return c; }));
      copies.forEach((b, i) => { const d = i * v, P = [new T.Plane(new T.Vector3(0, 1, 0), -(H + BANDS[i] + d)), new T.Plane(new T.Vector3(0, -1, 0), H + BANDS[i + 1] + d), ...up]; for (const c of b) { c.visible = true; c.position.y = c.userData.base.position.y + d; if (!c.material.clippingPlanes || c.material.clippingPlanes.length !== P.length) c.material.needsUpdate = true; c.material.clippingPlanes = P; } sets.push([b, P]); });
      for (const [o, t] of list) if (t && o.visible) { o.visible = false; active.hidden.push(o); }
    } else {
      let n, p; if (mode === 'top') p = new T.Plane(new T.Vector3(0, -1, 0), H + v); else { const a = W.TERM.at(0, 0), b = W.TERM.at(0, 1); n = new T.Vector3(b[0] - a[0], 0, -(b[1] - a[1])).normalize(); const q = W.TERM.at(0, v); p = new T.Plane().setFromNormalAndCoplanarPoint(n, new T.Vector3(q[0], 0, -q[1])); }
      const P = [p, ...up], own = []; for (const [o, t] of list) { if (mode === 'side' && !t) continue; const c = copy(o.material, 'c'); if (!c.clippingPlanes || c.clippingPlanes.length !== P.length) c.needsUpdate = true; c.clippingPlanes = P; o.userData.cutMat = o.material; o.material = c; active.swapped.push(o); own.push(o); } sets.push([own, P]); active.planes = [p];
    }
    W.cutSets = sets.map(([o, P], i) => [o.filter(m => !m.material.transparent && !m.material.alphaTest), P, i]); W.cutSync(); W.sceneCut = active;
  };
  W.cutSync = () => { if (active) for (const c of mats.values()) sync(c); };
  W.cutOn = () => !!active;
  W.cutHides = (o, p) => active && active.planes.length && o.userData.cutMat && active.planes[0].distanceToPoint(p) < 0;
  W.cutPicks = () => active && active.mode === 'apart' ? copies.flat() : [];
  // soft shading: the cut parts are drawn with their own planes, so removed parts leave no dark marks
  W.cutShade = ao => { const run = ao._renderOverride.bind(ao); ao._renderOverride = (r, m, target, ...c) => { if (!W.cutSets || m !== ao.normalMaterial) return run(r, m, target, ...c); const kids = W.scene.children, was = kids.map(o => o.visible), mine = new Set(W.cutSets.flatMap(s => s[0])), all = active.mode === 'apart' ? copies.flat() : active.swapped; for (const o of all) o.visible = false; run(r, m, target, ...c); for (const o of kids) o.visible = false; for (const [set, P, i] of W.cutSets) { for (const o of set) o.visible = true; run(r, normalFor(i, P), target, null, null); for (const o of set) o.visible = false; } void mine; kids.forEach((o, i) => { o.visible = was[i]; }); }; };
})();
