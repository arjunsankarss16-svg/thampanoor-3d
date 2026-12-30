// Textures drawn in code, so the page needs no image files and no copyrighted photos
(function () {
  const T = THREE; let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  function tex(c, sx, sy, srgb = true) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.repeat.set(1 / sx, 1 / sy); return t; }
  function grain(g, w, h, a, n) { for (let i = 0; i < n; i++) { const v = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * rnd()})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); } }
  function stains(g, w, h, n, a) { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h * 0.5, l = h * (0.2 + rnd() * 0.6), q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(50,45,38,${a * rnd()})`); q.addColorStop(1, 'rgba(50,45,38,0)'); g.fillStyle = q; g.fillRect(x, y, 3 + rnd() * 14, l); } }
  const make = (w, h, base, f) => { const c = cv(w, h), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h); f(g, w, h); return c; };

  const plaster = make(512, 512, '#ffffff', (g, w, h) => { grain(g, w, h, 0.035, 9000); stains(g, w, h, 8, 0.05); });
  const stone = make(512, 512, '#8f8b82', (g, w, h) => {                       // dark ashlar with pale joints
    for (let r = 0; r < 12; r++) for (let x = -(r % 2) * 32; x < w;) { const l = 52 + rnd() * 34, v = 74 + rnd() * 44; g.fillStyle = `rgb(${v + 3},${v + 2},${v})`; g.fillRect(x + 1.5, r * h / 12 + 1.5, l - 3, h / 12 - 3); x += l; } grain(g, w, h, 0.12, 7000);
  });
  const block = make(512, 512, '#6e6b66', (g, w, h) => { for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const v = 132 + rnd() * 26; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(c * 64 + (r % 2) * 32 + 1, r * 32 + 1, 62, 30); } grain(g, w, h, 0.08, 5000); });
  const brick = make(512, 512, '#8a4a3a', (g, w, h) => {                      // Coffee House: red brick with rows of triangular openings
    for (let r = 0; r < 40; r++) for (let c = -1; c < 13; c++) { const v = rnd() * 26; g.fillStyle = `rgb(${158 + v},${66 + v * 0.7},${50 + v * 0.6})`; g.fillRect(c * 42 + (r % 2) * 21 + 1, r * 12.8 + 1, 40, 11); }
    g.fillStyle = '#2a120d'; for (const [y, o] of [[190, 0], [250, 32], [310, 0]]) for (let i = 0; i < 9; i++) { const x = i * 64 - 32 + o; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 19, y + 40); g.lineTo(x - 19, y + 40); g.fill(); } stains(g, w, h, 14, 0.2);
  });
  const perf = make(512, 512, '#e9e9e4', (g, w) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 64 + 13, y = j * 64 + 13; g.fillStyle = '#39424a'; g.fillRect(x, y, 38, 38); g.fillStyle = '#1b2228'; g.fillRect(x, y, 38, 12); g.fillStyle = '#c9c9c3'; g.fillRect(x + 33, y, 5, 38); } grain(g, w, w, 0.05, 3000); });
  const roofBlue = make(256, 256, '#3f86c9', (g, w, h) => { for (let x = 0; x < w; x += 16) { const q = g.createLinearGradient(x, 0, x + 16, 0); q.addColorStop(0, 'rgba(0,20,60,.32)'); q.addColorStop(0.45, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(0,20,60,.2)'); g.fillStyle = q; g.fillRect(x, 0, 16, h); } stains(g, w, h, 18, 0.18); grain(g, w, h, 0.06, 1500); });
  const sheet = make(256, 256, '#c9ccca', (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 8, 0, 4, h); } stains(g, w, h, 22, 0.3); });
  const tile = make(256, 256, '#a5523a', (g) => { for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const v = rnd() * 44 - 14; g.fillStyle = `rgb(${165 + v},${82 + v},${58 + v})`; g.beginPath(); g.arc(c * 16 + 8 + (r % 2) * 8, r * 16 + 5, 8, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(40,10,5,.4)'; g.fillRect(0, r * 16, 256, 2); } });
  const deck = make(512, 512, '#a9a59b', (g, w, h) => { grain(g, w, h, 0.14, 16000); for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 90, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(55,50,42,.13)'); q.addColorStop(1, 'rgba(55,50,42,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const paving = make(512, 512, '#9d9488', (g, w, h) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = 142 + rnd() * 26; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } grain(g, w, h, 0.08, 8000); });
  const ballast = make(256, 256, '#6d645b', (g, w, h) => { for (let i = 0; i < 5200; i++) { const v = 70 + rnd() * 95; g.fillStyle = `rgb(${v + 8},${v},${v - 8})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 3, 1.6 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); } });
  const solar = make(256, 256, '#cfd4d8', (g) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { g.fillStyle = '#16264a'; g.fillRect(i * 64 + 3, j * 128 + 3, 58, 122); g.strokeStyle = 'rgba(160,190,230,.35)'; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(i * 64 + 3, j * 128 + k * 20.5); g.lineTo(i * 64 + 61, j * 128 + k * 20.5); g.stroke(); } } });

  // Ordinary buildings: 4 bays by 4 floors, with a matching map of lit windows
  function facade(kind) {
    const S = 1024, B = S / 4, c = cv(S), e = cv(S), o = cv(S), g = c.getContext('2d'), l = e.getContext('2d'), k0 = o.getContext('2d'); k0.fillStyle = 'rgb(0,205,0)'; k0.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); l.fillStyle = '#000'; l.fillRect(0, 0, S, S); grain(g, S, S, 0.05, 12000);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * B, y = j * B, on = rnd() < 0.42, warm = ['#ffd79a', '#fff1d0', '#dfeaff'][(rnd() * 3) | 0];
      const pane = (X, Y, W, H) => { const q = g.createLinearGradient(0, Y, 0, Y + H); q.addColorStop(0, '#26313a'); q.addColorStop(0.55, '#4b5b66'); q.addColorStop(1, '#2b343a'); g.fillStyle = q; g.fillRect(X, Y, W, H); k0.fillStyle = 'rgb(0,18,110)'; k0.fillRect(X, Y, W, H); if (rnd() < 0.5) { g.fillStyle = `rgba(230,220,200,${0.2 + rnd() * 0.4})`; g.fillRect(X, Y, W * (0.25 + rnd() * 0.3), H); } if (on) { l.fillStyle = warm; l.globalAlpha = 0.55 + rnd() * 0.45; l.fillRect(X, Y, W, H); l.globalAlpha = 1; } };
      if (kind === 0) {                                                        // homes and small shops
        g.fillStyle = '#6b5a4c'; g.fillRect(x + 66, y + 66, 124, 112); pane(x + 72, y + 72, 54, 100); pane(x + 130, y + 72, 54, 100); g.fillStyle = '#d9d5cd'; g.fillRect(x + 48, y + 44, 160, 13); g.fillStyle = 'rgba(0,0,0,.33)'; g.fillRect(x + 48, y + 57, 160, 11); g.fillStyle = '#ddd'; g.fillRect(x + 58, y + 178, 140, 7);
        if (rnd() < 0.25) { g.fillStyle = '#e6e6e2'; g.fillRect(x + 200, y + 120, 42, 32); g.fillStyle = '#777'; g.beginPath(); g.arc(x + 221, y + 136, 12, 0, 7); g.fill(); }
      } else if (kind === 1) {                                                 // offices and hotels: long windows, floor bands
        g.fillStyle = '#4c4f50'; g.fillRect(x + 12, y + 58, 232, 128); for (let k = 0; k < 3; k++) pane(x + 18 + k * 75, y + 64, 70, 116); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + 34, B, 10); g.fillStyle = '#cfccc6'; g.fillRect(x, y + 20, B, 15);
      } else {                                                                // flats with balconies
        pane(x + 28, y + 60, 74, 90); g.fillStyle = '#20262a'; g.fillRect(x + 128, y + 40, 112, 176); pane(x + 142, y + 60, 82, 156); g.fillStyle = '#d2cec6'; g.fillRect(x + 120, y + 214, 128, 14); g.strokeStyle = '#8d8f90'; g.lineWidth = 4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(x + 126 + k * 14, y + 160); g.lineTo(x + 126 + k * 14, y + 214); g.stroke(); } g.fillStyle = '#8d8f90'; g.fillRect(x + 122, y + 154, 124, 7);
      }
    }
    stains(g, S, S, 14, 0.05); const a = tex(c, 14, 13), b = tex(e, 14, 13); return { map: a, emissiveMap: b, gloss: tex(o, 14, 13, false) };
  }
  const bands = make(256, 256, '#e4e4df', (g, w, h) => { g.fillStyle = '#20282f'; g.fillRect(0, 84, w, 120); g.fillStyle = 'rgba(120,150,170,.35)'; g.fillRect(0, 84, w, 30); g.fillStyle = '#aeb0ad'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 84, 5, 120); grain(g, w, h, 0.04, 900); });

  // Leaf clusters with a cut-out edge
  const leaves = (() => { const c = cv(256), g = c.getContext('2d'); for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 118, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, v = rnd(); g.save(); g.translate(x, y); g.rotate(rnd() * 6.28); g.fillStyle = `rgb(${92 + v * 62},${110 + v * 58},${58 + v * 34})`; g.beginPath(); g.ellipse(0, 0, 7.5, 2.9, 0, 0, 7); g.fill(); g.restore(); } return c; })();
  const frond = (() => { const c = cv(256, 128), g = c.getContext('2d'); g.lineWidth = 3; for (let i = 0; i < 62; i++) { const x = 8 + i * 3.9, l = 58 * Math.sin(Math.PI * Math.min(1, 0.16 + i / 72)); for (const s of [-1, 1]) { const v = rnd(); g.strokeStyle = `rgb(${96 + v * 50},${114 + v * 50},${58 + v * 26})`; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 13, 64 + s * l); g.stroke(); } } g.strokeStyle = '#8a8a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 64); g.lineTo(250, 64); g.stroke(); return c; })();
  const glow = (() => { const c = cv(128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; })();
  function sign(text, bg, fg, font, w = 1024, h = 128) { const c = cv(w, h), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = h * 0.72; do { g.font = `700 ${s}px ${font || "'Anek Latin',Arial,sans-serif"}`; s -= 4; } while (g.measureText(text).width > w * 0.94); g.fillText(text, w / 2, h * 0.54); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  window.TX = { rnd, tex, cv, sign, facade, raw: { plaster, stone, block, brick, perf, roofBlue, sheet, tile, deck, paving, ballast, solar, bands, leaves, frond, glow } };
})();
