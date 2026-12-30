// Finish: surface wear, contact shadows, soft glow and smooth edges, the same method as the theater study.
(function () {
  const T = THREE, W = window.World; let soil, noise, comp, ao, bloom, R, scene, cam, skip = [];
  W.tier = 0; W.fine = false; const phone = matchMedia('(pointer: coarse)').matches;

  // one small tiling noise picture with four different patterns
  function makeNoise() {
    const n = 256, d = new Uint8Array(n * n * 4), rnd = TX.rnd;
    for (let c = 0; c < 4; c++) {
      const v = new Float32Array(n * n); let sum = 0;
      for (const [f, a] of [[[4, 1], [8, 0.6], [16, 0.4], [32, 0.25]], [[16, 0.7], [32, 0.8], [64, 0.7], [128, 0.4]], [[64, 0.4], [128, 1], [256, 0.6]], [[8, 0.8], [32, 0.5], [128, 0.5]]][c]) {
        const g = Float32Array.from({ length: f * f }, rnd), k = f / n; sum += a;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * k, Y = y * k, i = X | 0, j = Y | 0, p = X - i, q = Y - j, u = p * p * (3 - 2 * p), w = q * q * (3 - 2 * q), i2 = (i + 1) % f, j2 = (j + 1) % f; v[y * n + x] += a * ((g[j * f + i] * (1 - u) + g[j * f + i2] * u) * (1 - w) + (g[j2 * f + i] * (1 - u) + g[j2 * f + i2] * u) * w); }
      }
      for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((v[i] / sum - 0.5) * 1.9 + 0.5) * 255));
    }
    const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }

  // kind: 'ground' has stone grain and small bumps; 'wall' has patches, rain streaks and a dirty foot
  function wear(m, kind) {
    if (m.userData.worn) return; m.userData.worn = true;
    m.onBeforeCompile = s => {
      s.uniforms.uNoise = { value: noise }; if (kind === 'ground') { s.uniforms.uGrass = { value: soil[0] }; s.uniforms.uSand = { value: soil[1] }; s.uniforms.uPave = { value: W.paveTex }; }
      s.vertexShader = 'varying vec3 vWp; varying vec3 vWn;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 n0 = objectNormal;
        #ifdef USE_INSTANCING
        q = instanceMatrix * q; n0 = mat3(instanceMatrix) * n0;
        #endif
        vWp = (modelMatrix * q).xyz; vWn = mat3(modelMatrix) * n0; }`);
      let f = (kind === 'ground' ? 'uniform sampler2D uGrass; uniform sampler2D uSand; uniform sampler2D uPave; ' : '') + 'uniform sampler2D uNoise; varying vec3 vWp; varying vec3 vWn; float wA;\n' + s.fragmentShader;
      if (kind === 'ground') {
        f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec4 nA = texture2D(uNoise, vWp.xz / 41.), nB = texture2D(uNoise, vWp.xz / 6.3 + .37), nC = texture2D(uNoise, vWp.xz / 1.3), nD = texture2D(uNoise, vWp.zx / .47 + .2);
        vec3 d0 = diffuseColor.rgb; float hi = max(d0.r, max(d0.g, d0.b)), sat = (hi - min(d0.r, min(d0.g, d0.b))) / max(hi, .01), wild = smoothstep(.44, .58, sat);
        if (wild > .01) { vec3 gr = mix(texture2D(uGrass, vWp.xz / 1.9).rgb, texture2D(uGrass, vWp.zx / 3.1 + .4).rgb, .4), sd = mix(texture2D(uSand, vWp.xz / 2.3).rgb, texture2D(uSand, vWp.zx / 3.7 + .2).rgb, .35); float dry = smoothstep(-.02, .05, d0.r - d0.g + .012), s0 = smoothstep(.44, .62, nA.r * .55 + nB.g * .3 + nC.b * .15 + dry * .22 - .02); vec3 q = mix(gr * 1.05, sd * .8, s0); float l = clamp(dot(d0, vec3(.3, .6, .1)) / .19, .75, 1.25); diffuseColor.rgb = mix(d0, q * l, wild * .92); }
        { vec2 q = vec2(vWp.x - 24.5, -vWp.z - 76.), l = vec2(q.x * .98769 - q.y * .15643, q.x * .15643 + q.y * .98769); float w = step(-40.5, l.x) * step(l.x, 40.) * step(-25.2, l.y) * step(l.y, 1.2); if (w > .5) { vec3 pv = texture2D(uPave, l / 1.6).rgb; diffuseColor.rgb = pv * (.62 + .4 * clamp(dot(diffuseColor.rgb, vec3(.34)) / .12, .5, 1.3)); } }
        diffuseColor.rgb *= .87 + .24 * nA.r; diffuseColor.rgb *= .93 + .14 * nB.g; diffuseColor.rgb *= .86 + .28 * mix(nC.b, nD.b, .5); wA = nA.r;`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (.74 + .4 * nB.r), .2, 1.);')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = .004; float h0 = nC.b + nD.b; vec2 dh = vec2(texture2D(uNoise, (vWp.xz + vec2(.02, 0.)) / 1.3).b + texture2D(uNoise, (vWp.zx + vec2(0., .02)) / .47 + .2).b, texture2D(uNoise, (vWp.xz + vec2(0., .02)) / 1.3).b + texture2D(uNoise, (vWp.zx + vec2(.02, 0.)) / .47 + .2).b) - h0;
          normal = normalize(normal - mat3(viewMatrix) * vec3(dh.x, 0., dh.y) * .55); }`);
      } else {
        f = f.replace('#include <color_fragment>', `#include <color_fragment>
        { float up = abs(normalize(vWn).y), al = vWp.x + vWp.z; vec2 uv0 = up > .6 ? vWp.xz : vec2(al, vWp.y); vec4 a = texture2D(uNoise, uv0 / 23.), b = texture2D(uNoise, uv0 / 4.1 + .3), st = texture2D(uNoise, vec2(al / 3.7, vWp.y / 38.));
        wA = b.g; float k = (.95 + .08 * a.r) * (.965 + .07 * b.g); if (up < .6) k *= 1. - .07 * smoothstep(.6, .9, st.g) * a.a; diffuseColor.rgb *= k; }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (.8 + .42 * wA), .04, 1.);');
      }
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'wear-' + kind; m.needsUpdate = true;
  }

  // glass panes that each lean a hair differently, so the sky breaks up in them as on a real front
  function panes(m) {
    m.userData.worn = true; m.onBeforeCompile = s => {
      s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = 'varying vec3 vWp;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 c = floor(vec3((vWp.x + vWp.z) / 1.7, vWp.y / 1.9, (vWp.x - vWp.z) / 1.7)); vec3 q = fract(sin(vec3(dot(c, vec3(12.9, 78.2, 37.7)), dot(c, vec3(39.3, 11.1, 83.1)), dot(c, vec3(73.1, 52.2, 9.2)))) * 43758.5) - .5; normal = normalize(normal + mat3(viewMatrix) * q * .05); }`);
    }; m.customProgramCacheKey = () => 'panes'; m.needsUpdate = true;
  }
  // window rows with real depth: the view ray is followed into the opening to the glass or to the side of the wall
  W.lampU = { value: 0 };
  function recess(m, [cw, ch, x0, x1, y0, y1, depth]) {
    m.userData.worn = true; m.onBeforeCompile = s => {
      s.uniforms.uLamp = W.lampU; s.vertexShader = 'varying vec3 vWp; varying vec2 vM;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz; vM = uv;');
      s.fragmentShader = 'uniform float uLamp; varying vec3 vWp; varying vec2 vM; float gG; float gL;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .74, .42) * gL * uLamp;').replace('#include <color_fragment>', `#include <color_fragment>
        gG = gL = 0.; { vec2 C = vec2(${cw.toFixed(3)}, ${ch.toFixed(3)}), c = mod(vM, C), id = floor(vM / C), lo = vec2(${x0.toFixed(3)}, ${y0.toFixed(3)}), hi = vec2(${x1.toFixed(3)}, ${y1.toFixed(3)});
          vec3 px = dFdx(vWp), py = dFdy(vWp); vec2 ux = dFdx(vM), uy = dFdy(vM); float det = ux.x * uy.y - ux.y * uy.x; float far = smoothstep(.10, .34, length(ux) + length(uy)); vec3 wall = diffuse * vec3(.93, .925, .905), col = wall;
          if (all(greaterThan(c, lo)) && all(lessThan(c, hi)) && abs(det) > 1e-12) {
            vec3 Tt = normalize((px * uy.y - py * ux.y) / det), Bb = normalize((py * ux.x - px * uy.x) / det), N = normalize(cross(px, py)), V = normalize(vWp - cameraPosition); if (dot(N, V) > 0.) N = -N;
            vec3 r = vec3(dot(V, Tt), dot(V, Bb), max(-dot(V, N), .02)); vec2 e = c + r.xy * ${depth.toFixed(2)} / r.z; float n = fract(sin(dot(id, vec2(12.98, 78.23))) * 43758.5);
            if (all(greaterThan(e, lo)) && all(lessThan(e, hi))) { vec2 w = min(e - lo, hi - e); float mid = abs(e.x - (lo.x + hi.x) * .5); if (min(w.x, w.y) < .035 || mid < .018) col = vec3(.62); else { gG = 1.; float on = fract(n * 7.31); gL = on < .34 ? .55 + on * 1.6 : .02; col = mix(vec3(.035, .055, .07), vec3(.10, .13, .15), n); if (n > .72 && e.y > mix(lo.y, hi.y, n - .35)) col = vec3(.42, .39, .33); } }
            else col = wall * (e.y > hi.y ? .34 : e.y < lo.y ? .82 : .56);
          }
          diffuseColor.rgb = mix(col, diffuseColor.rgb, far); gG *= 1. - far; }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .06, gG);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .28, gG);');
    }; m.customProgramCacheKey = () => 'recess' + cw + ch; m.needsUpdate = true;
  }

  const BUMP = { stone: 1.6, block: 1.2, brick: 1.3, paving: 0.9, granite: 0.25, tile: 1.6, tiles: 1.6, sheet: 1.2, blue: 1.2, slate: 1.2, green: 1.2, redroof: 1.2, petal: 1.2, shed: 1.2, rubble: 1.8, ballast: 2.6, perf: 1.6, white: 0.12, cream: 0.12, red: 0.15, grey: 0.3, deck: 0.4, conc: 0.4, terra: 0.9 };
  W.finish = (r, sc, c, sky) => {
    R = W.renderer = r; scene = sc; cam = c; noise = makeNoise(); soil = W.natureMaps(); const M = W.M;
    for (const k in BUMP) if (M[k] && M[k].map) { M[k].bumpMap = M[k].map; M[k].bumpScale = BUMP[k]; }
    M.fac.forEach(m => { m.bumpMap = m.map; m.bumpScale = 1.1; }); panes(M.glass); recess(M.perf, [1.2, 1.2, 0.244, 0.956, 0.244, 0.956, 0.32]); recess(M.bands, [2, 3.5, 0.16, 2, 0.71, 2.35, 0.28]);
    scene.traverse(o => { if (!o.isMesh && !o.isPoints) return; const m = o.material; if (o.isPoints || o.userData.lawn || m.transparent || m.isShaderMaterial || (m.alphaTest && !W.grounds.includes(o))) { skip.push(o); return; } if (m.isMeshStandardMaterial && m !== M.water && m !== M.glass) wear(m, W.grounds.includes(o) || o.userData.ground ? 'ground' : 'wall'); });
    skip.push(sky);
    const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); comp = new T.EffectComposer(R, rt);
    ao = new T.GTAOPass(scene, cam, 4, 4); bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), 0.12, 0.5, 1.6); { const hp = bloom.materialHighPassFilter; hp.fragmentShader = hp.fragmentShader.replace('texture2D( tDiffuse, vUv );', 'min(texture2D( tDiffuse, vUv ), vec4(5.));'); hp.needsUpdate = true; } ao.normalMaterial.side = T.DoubleSide; ao.blendIntensity = 1;
    W.cutShade(ao); const set = ao.setSize.bind(ao); ao.setSize = (w, h) => set(Math.ceil(w / (W.fine ? 1 : 2)), Math.ceil(h / (W.fine ? 1 : 2)));
    const run = ao.render.bind(ao); ao.render = (...a) => { const was = skip.map(o => o.visible); for (const o of skip) o.visible = false; const f = cam.far; run(...a); cam.far = f; skip.forEach((o, i) => { o.visible = was[i]; }); };
    comp.addPass(new T.RenderPass(scene, cam)); comp.addPass(ao); comp.addPass(bloom); comp.addPass(new T.OutputPass()); if (phone) W.tier = 2;
  };
  // every material carries the sky reflection itself, so that its own strength setting still counts
  W.useEnv = (sc, t, k = 1) => { const seen = new Set(); sc.traverse(o => { const m = o.isMesh && o.material; if (m && m.isMeshStandardMaterial && !seen.has(m)) { seen.add(m); if (!m.envMap) m.needsUpdate = true; if (m.userData.env === undefined) m.userData.env = m.envMapIntensity; m.envMap = t; m.envMapIntensity = m.userData.env * k; } }); };
  let near = null;
  W.shoot = plain => {
    if (!comp) { R.render(scene, cam); return; } const walk = !!W.walking; ao.enabled = !plain && (W.fine || W.tier < 2); bloom.enabled = !plain && (W.fine || W.tier < 3);
    if (near !== walk) { near = walk; ao.updateGtaoMaterial(walk ? { radius: 0.9, distanceExponent: 1.3, thickness: 1.2, scale: 1.25, samples: 16, screenSpaceRadius: false } : { radius: 3.2, distanceExponent: 1.3, thickness: 3, scale: 1.3, samples: 16, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, radiusExponent: 1.4, rings: 2, samples: 12 }); }
    comp.render();
  };
  W.skipShot = o => skip.push(o); W.aoClip = p => { if (ao) { ao.normalMaterial.clippingPlanes = p; ao.normalMaterial.needsUpdate = true; } };
  let sw = 1, sh = 1;
  W.sizeShot = (w = sw, h = sh) => { sw = w; sh = h; const d = Math.min(window.devicePixelRatio || 1, W.fine ? 2 : phone ? [1.5, 1.5, 1.25, 1][W.tier] : [1.75, 1.3, 1.1, 1][W.tier]); R.setPixelRatio(d); R.setSize(w, h); if (comp) { comp.setPixelRatio(d); comp.setSize(w, h); } };
  // once the view stands still, draw it once more in full quality
  W.settle = plain => { if (W.fine || !comp) return false; W.fine = true; W.sizeShot(); W.shoot(plain); return true; };
  W.stir = () => { if (!W.fine) return; W.fine = false; W.sizeShot(); };
  // slow computers give up fine detail step by step
  W.easier = () => { W.tier = Math.min(3, W.tier + 1); };
})();
