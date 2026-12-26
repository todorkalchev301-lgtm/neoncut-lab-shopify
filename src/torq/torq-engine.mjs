/* Original running inline four, built from primitives. Loaded only after the visitor starts it. */
import * as T from 'three';
export async function boot(canvas, opt) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, opt.small ? 1.5 : 2));
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputColorSpace = T.SRGBColorSpace;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80);
  /* a studio of long soft boxes: this is what the polished metal reflects */
  { const E = new T.Scene(), box = (w, h, x, y, z, k) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * .97), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); E.add(o); };
    E.add(new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ color: 0x4f5e58, side: T.BackSide }))); box(26, 5, 0, 17, 8, 9); box(4, 22, -18, 6, 9, 6); box(3, 20, 19, 5, 4, 4.5); box(30, 3, 0, 5, 22, 2.6); box(34, 34, 0, -14, 0, .12);
    const p = new T.PMREMGenerator(R); S.environment = p.fromScene(E, .02).texture; S.environmentIntensity = .8; p.dispose(); }
  const key = new T.DirectionalLight(0xfff2e2, 2.3); key.position.set(-5, 10, 7); key.castShadow = true; key.shadow.mapSize.setScalar(opt.small ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  { const c = key.shadow.camera; c.left = -5; c.right = 5; c.top = 5.5; c.bottom = -4; c.near = 2; c.far = 24; } S.add(key);
  const rim = new T.DirectionalLight(0xe6f0ff, .9); rim.position.set(7, 4, -5); S.add(rim);
  const m = (c, r, me, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: me }, o || {}));
  const steel = () => m(0xd3d6d5, .24, 1), dark = m(0x2c3231, .45, .85), signal = 0xd9a63a;
  /* cast iron gets a fine grain, cut faces are painted, the way training engines are */
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 44; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const cast = m(0x6e7a75, .58, .55, { bumpMap: grain, bumpScale: .6 }), alu = m(0xb9bfbc, .46, .85, { bumpMap: grain, bumpScale: .35 }), cut = m(0x96301f, .5, .02);
  const G = new T.Group(); S.add(G);
  const parts = {}, mats = {};
  const part = (id, mat) => { const g = new T.Group(); g.userData.id = id; parts[id] = g; mats[id] = mat; G.add(g); return g; };
  const add = (g, geo, mat, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = !(mat.transparent); o.receiveShadow = true; g.add(o); return o; };
  const cyl = (r, h, s, o) => new T.CylinderGeometry(r, r, h, s || 40, 1, !!o);
  const X = [-1.8, -.6, .6, 1.8], TH = [0, Math.PI, Math.PI, 0], r = .4, L = 1.3, HP = Math.PI / 2, HEAD = 2.62;
  /* crankshaft */
  const mc = steel(), crankG = part('crank', [mc]), crank = new T.Group(); crankG.add(crank);
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) add(crank, cyl(.17, .3), mc, x, 0, 0, 0, 0, HP);
  X.forEach((x, i) => {
    const s = TH[i] === 0 ? 1 : -1;
    add(crank, cyl(.14, .42), mc, x, s * r, 0, 0, 0, HP);
    for (const d of [-.25, .25]) {
      const sh = new T.Shape(); sh.moveTo(-.19, .1 * 1); sh.lineTo(-.17, r + .02); sh.absarc(0, r, .19, Math.PI, 0, true); sh.lineTo(.36, -.12); sh.absarc(0, -.16, .4, .1, Math.PI - .1, true); sh.lineTo(-.19, .1);
      const w = add(crank, new T.ExtrudeGeometry(sh, { depth: .11, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 18 }), mc, x + d - .055, 0, 0, 0, HP, 0); if (s < 0) w.scale.y = -1;
    }
  });
  const fly = new T.Group(); crank.add(fly); add(fly, cyl(.86, .2, 72), dark, 2.72, 0, 0, 0, 0, HP); add(fly, cyl(.62, .24, 48), mc, 2.72, 0, 0, 0, 0, HP);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(fly, cyl(.05, .3, 12), dark, 2.72, Math.cos(a) * .42, Math.sin(a) * .42, 0, 0, HP); }
  /* pistons and rods */
  const mp = m(0xdfe3e0, .32, .9), mr = steel(), pG = part('piston', [mp, mr]), pistons = [], rods = [], fires = [];
  X.forEach((x) => {
    const p = new T.Group(); p.position.x = x; pG.add(p);
    add(p, cyl(.44, .27, 64), mp, 0, -.065, 0); add(p, cyl(.41, .26, 64), mp, 0, .18, 0); for (const q of [[.29, .036], [.212, .045], [.131, .045]]) add(p, cyl(.44, q[1], 64), mp, 0, q[0], 0); for (const y of [.252, .172]) add(p, new T.TorusGeometry(.425, .017, 8, 56), dark, 0, y, 0, HP);
    add(p, cyl(.09, .8, 20), mr, 0, 0, 0, HP); pistons.push(p);
    const q = new T.Group(); q.position.x = x; pG.add(q);
    { const w = new T.Shape(); w.moveTo(-.13, .16); w.lineTo(.13, .16); w.lineTo(.085, L - .12); w.lineTo(-.085, L - .12); w.lineTo(-.13, .16); const e = new T.Mesh(new T.ExtrudeGeometry(w, { depth: .1, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), mr); e.rotation.y = HP; e.position.x = -.05; e.castShadow = true; q.add(e); } add(q, new T.TorusGeometry(.19, .06, 12, 32), mr, 0, 0, 0, 0, HP); add(q, new T.TorusGeometry(.13, .05, 12, 28), mr, 0, L, 0, 0, HP); rods.push(q);
    const f = add(G, cyl(.42, .2, 32), new T.MeshBasicMaterial({ color: 0xffa347, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), x, HEAD - .2, 0); f.castShadow = f.receiveShadow = false; fires.push(f);
  });
  /* block and head: castings cut along the bores */
  const casting = (z0, bore, h, y, side) => { const s = new T.Shape(); s.moveTo(-2.52, z0); s.lineTo(2.52, z0); s.lineTo(2.52, 0); for (const x of [...X].reverse()) { s.lineTo(x + bore, 0); s.absarc(x, 0, bore, 0, Math.PI, true); } s.lineTo(-2.52, 0); s.lineTo(-2.52, z0);
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); g.rotateX(HP); const o = add(G, g, [side, side], 0, y + h, 0); return o; };
  { /* shapes are drawn in x and z, so flip z to put the material behind the bores */ }
  const bore = (r0, h, y, mat) => X.forEach(x => { add(G, new T.CylinderGeometry(r0, r0, h, 48, 1, true, HP, Math.PI), mat, x, y, 0); });
  const face = (w, h, y, bores) => { const s = new T.Shape(); s.moveTo(-2.52, 0); s.lineTo(2.52, 0); s.lineTo(2.52, h); s.lineTo(-2.52, h); s.lineTo(-2.52, 0); for (const x of X) { const q = new T.Path(); q.moveTo(x - bores, .001); q.lineTo(x + bores, .001); q.lineTo(x + bores, h - .001); q.lineTo(x - bores, h - .001); q.lineTo(x - bores, .001); s.holes.push(q); } add(G, new T.ShapeGeometry(s), cut, 0, y, .004); };
  casting(-.86, .5, 1.72, .86, cast); bore(.498, 1.72, 1.72, m(0xc4c9c7, .22, .95, { side: T.DoubleSide })); face(5, 1.72, .86, .5);
  casting(-.8, .4, .34, HEAD, alu); bore(.398, .34, HEAD + .17, m(0x8d928f, .4, .8, { side: T.DoubleSide })); face(5, .34, HEAD, .4);
  add(G, new T.BoxGeometry(5.12, .05, .9), dark, 0, HEAD - .015, -.43);
  add(G, new T.BoxGeometry(5.1, .14, 1), cast, 0, .8, -.46); for (const y of [1.15, 1.6, 2.05]) add(G, new T.BoxGeometry(4.7, .07, .08), cast, 0, y, -.9);
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) { add(G, cyl(.075, .1, 6), steel(), x, HEAD + .39, -.66); add(G, cyl(.12, .03, 24), steel(), x, HEAD + .35, -.66); add(G, new T.BoxGeometry(.2, .86, .5), cast, x, .36, -.42); add(G, new T.TorusGeometry(.22, .06, 12, 32), cast, x, 0, 0, 0, HP); }
  /* cam cover, half of it */
  { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, .86, Math.PI, HP, true); s.lineTo(0, .78); s.absarc(0, 0, .78, HP, Math.PI, false); const g = new T.ExtrudeGeometry(s, { depth: 4.7, bevelEnabled: false, curveSegments: 28 }); g.rotateY(-HP); }
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) for (const z of [-.34, .34]) { add(G, new T.BoxGeometry(.13, .52, .15), alu, x, HEAD + .58, z); add(G, cyl(.14, .13, 28), alu, x, HEAD + .86, z, 0, 0, HP); }
  add(G, new T.BoxGeometry(5.04, .05, .62), alu, 0, HEAD + .36, 0).visible = false;
  /* exhaust: four runners into one pipe */
  const ex = m(0xa79c8f, .38, .9); X.forEach((x, i) => { const c = new T.CatmullRomCurve3([[x, HEAD + .12, -.78], [x, HEAD + .1, -1.15], [x + (1.9 - x) * .35, HEAD - .3, -1.42], [1.9 - (3 - i) * .06, 1.1, -1.45], [2, .45, -1.45]].map(q => new T.Vector3(...q))); add(G, new T.TubeGeometry(c, 40, .15, 18), ex, 0, 0, 0); add(G, new T.BoxGeometry(.5, .42, .07), ex, x, HEAD + .12, -.82); }); add(G, cyl(.27, .9, 36), ex, 2, .1, -1.45); add(G, cyl(.34, .08, 36), ex, 2, -.36, -1.45);
  /* stand and floor */
  const base = m(0x232a28, .5, .6); for (const x of [-1.9, 1.9]) { add(G, new T.BoxGeometry(.14, 1.3, .14), base, x, -1.32, -.5); add(G, new T.BoxGeometry(.2, .09, 2.3), base, x, -1.95, -.2); } add(G, new T.BoxGeometry(3.8, .1, .1), base, 0, -1.7, -.5);
  { const f = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .34 })); f.rotation.x = -HP; f.position.y = -2; f.receiveShadow = true; S.add(f); }
  /* sump and oil */
  const ms = m(0x59645f, .5, .6, { side: T.DoubleSide, bumpMap: grain, bumpScale: .4 }), mo = new T.MeshPhysicalMaterial({ color: 0xb87414, roughness: .06, metalness: 0, clearcoat: 1, transparent: true, opacity: .82 }), sG = part('oil', [ms, mo]);
  add(sG, new T.BoxGeometry(4.7, .06, 1.3), ms, 0, -1.02, 0); add(sG, new T.BoxGeometry(4.7, .62, .06), ms, 0, -.72, -.64); add(sG, new T.BoxGeometry(.06, .62, 1.3), ms, -2.33, -.72, 0); add(sG, new T.BoxGeometry(.06, .62, 1.3), ms, 2.33, -.72, 0); add(sG, new T.BoxGeometry(4.7, .2, .05), ms, 0, -.94, .63);
  add(sG, new T.BoxGeometry(4.58, .26, 1.22), mo, 0, -.86, 0); add(sG, cyl(.24, .62, 32), m(0x202625, .35, .4), 1.5, -.42, .9);
  /* head: camshafts, valves, springs */
  const mv = m(0xd8dcd9, .25, 1), mk = steel(), vG = part('valve', [mv, mk]), cams = [], valves = [];
  [-.34, .34].forEach((z, k) => {
    const c = new T.Group(); c.position.set(0, HEAD + .86, z); vG.add(c); cams.push(c);
    add(c, cyl(.075, 5, 24), mk, -.1, 0, 0, 0, 0, HP);
    X.forEach((x, i) => {
      const ph = [0, HP, -HP, Math.PI][i] + (k ? 1.9 : -.1), lob = new T.Group(); lob.rotation.x = ph; c.add(lob);
      add(lob, cyl(.13, .16, 28), mk, x, 0, 0, 0, 0, HP); const n = add(lob, cyl(.075, .16, 20), mk, x, -.135, 0, 0, 0, HP); n.scale.set(1.15, 1, 1);
      const v = new T.Group(); v.position.set(x, HEAD, z * .72); vG.add(v); add(v, cyl(.03, .7, 14), mv, 0, .3, 0); add(v, new T.ConeGeometry(.16, .12, 28), mv, 0, -.06, 0); add(v, cyl(.1, .05, 20), mk, 0, .64, 0);
      { const c = []; for (let t = 0; t <= 80; t++) { const a = t / 80 * Math.PI * 10; c.push(new T.Vector3(x + Math.cos(a) * .095, HEAD + .36 + t / 80 * .27, z * .72 + Math.sin(a) * .095)); } add(vG, new T.TubeGeometry(new T.CatmullRomCurve3(c), 120, .015, 6), mk, 0, 0, 0); }
      valves.push({ v, ph, y: HEAD });
    });
  });
  /* spark plugs */
  const mw = m(0xf4f2ea, .3, 0), mt = m(0x1d2221, .5, .1), kG = part('spark', [mw, mt]);
  X.forEach((x) => { add(kG, cyl(.055, .5, 16), mw, x, HEAD + .36, 0); add(kG, cyl(.09, .12, 6), steel(), x, HEAD + .1, 0); add(kG, cyl(.075, .5, 20), mt, x, HEAD + .85, 0); });
  /* timing chain */
  const mh = m(0x8d8876, .32, .95), mg = steel(), cG = part('chain', [mh, mg]), FX = -2.68;
  const gear = (R0, n, y, z) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, q = i % 2 ? R0 : R0 * .88; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const h = new T.Path(); h.absarc(0, 0, R0 * .4, 0, 7); s.holes.push(h); const g = new T.Group(); g.position.set(FX, y, z); g.add(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }), mg)); g.children[0].rotation.y = HP; g.children[0].position.x = -.035; cG.add(g); return g; };
  const g0 = gear(.24, 14, 0, 0), g1 = gear(.33, 22, HEAD + .86, -.34), g2 = gear(.33, 22, HEAD + .86, .34);
  const path = new T.CatmullRomCurve3([[0, -.25, 0], [0, -.05, .25], [0, 1.2, .5], [0, HEAD + .7, .67], [0, HEAD + 1.1, .56], [0, HEAD + 1.2, .3], [0, HEAD + 1.17, 0], [0, HEAD + 1.2, -.3], [0, HEAD + 1.1, -.56], [0, HEAD + .7, -.67], [0, 1.2, -.5], [0, -.05, -.25]].map(p => new T.Vector3(FX, p[1], p[2])), true, 'catmullrom', .5);
  const NL = 92, link = new T.InstancedMesh(new T.BoxGeometry(.1, .046, .088), mh, NL); link.castShadow = true; link.frustumCulled = false; cG.add(link); const D = new T.Object3D(), tg = new T.Vector3();
  /* animation */
  let th = .5, rpm = opt.rpm || 900, run = !ND_reduced(), sel = null, vis = true, dead = false, spin = -.62, tilt = .2, dist = 13.2, goal = { s: -.62, t: .2, d: 13.2, x: 0, y: .92 }, look = new T.Vector3(0, .92, 0);
  function ND_reduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  const VIEW = { spark: [-.35, .42, 9.4, 0, 2.7], valve: [-.95, .34, 9.2, 0, 2.9], piston: [-.3, .1, 9.2, 0, 1.6], crank: [-.5, -.02, 9.4, .2, .2], chain: [-1.32, .1, 9.6, -1.2, 1.5], oil: [-.4, .08, 9.8, .3, -.4] };
  function pose() {
    crank.rotation.x = th; const cos = Math.cos, sin = Math.sin;
    X.forEach((x, i) => {
      const a = th + TH[i], py = r * cos(a), pz = r * sin(a), top = py + Math.sqrt(L * L - pz * pz); pistons[i].position.y = top; rods[i].position.set(x, py, pz); rods[i].rotation.x = Math.atan2(-pz, top - py);
      const cyc = (((th + [0, 3, 1, 2][i] * Math.PI) % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI), f = cyc < 1.5 ? Math.pow(1 - cyc / 1.5, 1.5) : 0; fires[i].material.opacity = f * .85; fires[i].position.y = (top + .3 + HEAD) / 2; fires[i].scale.y = Math.max(.3, (HEAD - top - .3) / .2);
    });
    cams.forEach(c => { c.rotation.x = th / 2; }); g0.rotation.x = th; g1.rotation.x = g2.rotation.x = th / 2;
    valves.forEach(o => { const l = Math.max(0, cos(th / 2 + o.ph)); o.v.position.y = o.y - .13 * Math.pow(l, 3); });
    const off = (((th / (Math.PI * 2)) * 14 / NL) % 1 + 1) % 1;
    for (let i = 0; i < NL; i++) { const t = (i / NL + off) % 1; path.getPointAt(t, D.position); path.getTangentAt(t, tg); D.rotation.set(Math.atan2(-tg.z, tg.y) * -1 + HP, 0, 0); D.scale.set(i % 2 ? 1.25 : .8, 1, i % 2 ? .72 : 1); D.updateMatrix(); link.setMatrixAt(i, D.matrix); } link.instanceMatrix.needsUpdate = true;
  }
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function draw() { const f = cam.aspect < 1.25 ? 1.25 / cam.aspect : 1, d = dist * Math.min(1.75, Math.max(1, f)); cam.position.set(look.x + Math.sin(spin) * Math.cos(tilt) * d, look.y + Math.sin(tilt) * d, look.z + Math.cos(spin) * Math.cos(tilt) * d); cam.lookAt(look); R.render(S, cam); }
  let last = performance.now(), raf = 0;
  function tick(now) { raf = 0; if (dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (run) th += dt * rpm / 60 * Math.PI * 2 * .085; const k = 1 - Math.pow(.0015, dt); spin += (goal.s - spin) * k; tilt += (goal.t - tilt) * k; dist += (goal.d - dist) * k; look.x += (goal.x - look.x) * k; look.y += (goal.y - look.y) * k; pose(); draw(); if (vis) raf = requestAnimationFrame(tick); }
  const wake = () => { if (!raf && !dead && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const api = {
    select(id) { sel = id; for (const k in mats) mats[k].forEach(o => { o.emissive.setHex(k === id ? signal : 0); o.emissiveIntensity = k === id ? .5 : 0; }); const v = VIEW[id] || [-.62, .2, 13.2, 0, .92]; goal = { s: v[0], t: v[1], d: v[2], x: v[3], y: v[4] }; wake(); },
    rpm(v) { rpm = v; }, running(v) { if (v == null) return run; run = v; wake(); return run; }, frame(t) { th = t; run = false; wake(); }, fps: 0, stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); R.dispose(); }
  };
  const ro = new ResizeObserver(() => { size(); wake(); }); ro.observe(canvas);
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; wake(); }); io.observe(canvas);
  /* drag to turn, tap to pick a part */
  let dn = null; const ray = new T.Raycaster(), pt = new T.Vector2();
  canvas.addEventListener('pointerdown', e => { dn = { x: e.clientX, y: e.clientY, s: goal.s, t: goal.t, m: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.m = Math.max(dn.m, Math.abs(dx) + Math.abs(dy)); goal.s = dn.s - dx * .006; goal.t = Math.max(-.15, Math.min(.9, dn.t + (e.pointerType === 'mouse' ? dy * .004 : 0))); wake(); });
  const up = e => { if (dn && dn.m < 7) { const b = canvas.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(Object.values(parts), true)[0]; if (h) { let o = h.object; while (o && !o.userData.id) o = o.parent; if (o) opt.onPick(o.userData.id); } } dn = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { dn = null; });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; opt.onFail && opt.onFail(); });
  size(); pose(); draw(); wake(); return api;
}
