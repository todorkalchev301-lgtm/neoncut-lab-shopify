/* VERTEX concept: live 3D build sequence (Three.js). Loaded on demand by vx.js. */
import * as THREE from 'three';
import { OrbitControls } from './vx-orbit.js';

// the top three floors step back and leave a planted terrace: [width, depth, centre x, centre z]
const PLAN = (f) => (f >= 9 ? [18, 12, -3, -3] : [24, 18, 0, 0]);
const FLOORS = 12, FH = 3.6, BW = 24, BD = 18, H = FLOORS * FH;
const TARGET = [1.0, 2.0, 2.82, 4.0];          // build "time" shown at each stage
const ease = (k) => 1 - Math.pow(1 - k, 3);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

export async function init(view, opts = {}) {
  const RM = !!opts.reducedMotion;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'Interactive 3D model of a building under construction. Drag to orbit.');
  canvas.setAttribute('role', 'img');
  view.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const HAZE = new THREE.Color(0xb9d0da), HAZE_N = new THREE.Color(0xd99a72), FOG = HAZE.clone();
  scene.fog = new THREE.Fog(FOG, 170, 470);
  // sky: the page blue at the top, haze at the horizon; the evening blends in with uniform "d"
  const skyU = { d: { value: 0 } };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, toneMapped: false,
    vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'varying vec3 v; uniform float d;',
      'vec3 c(float r, float g, float b){ return vec3(r, g, b) / 255.0; }',
      'void main(){',
      '  float h = clamp(v.y * 3.2 + 0.02, 0.0, 1.0), k = pow(h, 0.62);',
      '  vec3 day = mix(c(196.0, 217.0, 226.0), c(46.0, 107.0, 136.0), k);',
      '  vec3 eve = mix(c(231.0, 160.0, 116.0), c(29.0, 59.0, 74.0), pow(h, 0.5));',
      '  gl_FragColor = vec4(mix(day, eve, d), 1.0);',
      '}'].join('\n'),
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(540, 32, 24), skyMat); scene.add(sky);
  // the same sky, with a sun and a pale ground, lights and reflects in the glass
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envOf = (d) => {
    const es = new THREE.Scene(), L = (hex, m) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(m), side: THREE.DoubleSide });
    const sm = skyMat.clone(); sm.uniforms = { d: { value: d } }; sm.toneMapped = false;
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), sm));
    const g = new THREE.Mesh(new THREE.CircleGeometry(49, 32), L(d ? 0x3a4349 : 0xcfcdc6, d ? 0.5 : 0.8)); g.rotation.x = -Math.PI / 2; g.position.y = -4; es.add(g);
    const s = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8), L(d ? 0xffb27a : 0xfff1dc, d ? 5 : 16)); s.position.set(-24, d ? 5 : 32, 20); es.add(s);
    for (let i = 0; i < 16; i++) { const a = i * 0.41 + 0.2, b = new THREE.Mesh(new THREE.BoxGeometry(5, 4 + (i * 7) % 9, 5), L(d ? 0x55606a : 0xe3e4e1, 0.75)); b.position.set(Math.cos(a) * 34, -2, Math.sin(a) * 34); es.add(b); }
    return pmrem.fromScene(es, 0.015).texture;
  };
  const envDay = envOf(0); let envEve = null;
  scene.environment = envDay; scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(34, 1, 1, 1200);
  // one view per stage: [radius, height of the eye, height of the target]
  const VIEW = [[92, 27, 9], [124, 34, 27], [126, 50, 25], [118, 15, 24.5]];
  const AZ = 0.68, view0 = VIEW[opts.stage || 0].slice(), viewNow = view0.slice(); let viewTo = null, wide = 1;
  const HOME = new THREE.Vector3(), TGT = new THREE.Vector3();
  const place = (v, az) => { const R = v[0] * wide; camera.position.set(Math.sin(az) * R, v[1] * (0.55 + 0.45 * wide), Math.cos(az) * R); };
  place(viewNow, AZ); TGT.set(0, viewNow[2], 0);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TGT); controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.545;
  controls.autoRotate = !RM && !!opts.autoRotate; controls.autoRotateSpeed = 0.55;
  canvas.style.touchAction = 'pan-y';

  // light
  const hemi = new THREE.HemisphereLight(0xdcebf2, 0xb8b3a8, 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 3.1);
  sun.position.set(-62, 84, 58); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -95, right: 75, top: 75, bottom: -80, near: 10, far: 320 });
  scene.add(sun);

  // materials: small procedural textures keep concrete, paving and earth from looking like plastic
  const tex = (n, fn, rep) => {
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); fn(g, n);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const grain = (g, n, base, amp) => { const im = g.createImageData(n, n); for (let i = 0; i < im.data.length; i += 4) { const v = base + (rnd() - 0.5) * amp; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); };
  const blot = (g, n, k, a) => { for (let i = 0; i < k; i++) { const x = rnd() * n, y = rnd() * n, r = n * (0.05 + rnd() * 0.22), q = g.createRadialGradient(x, y, 0, x, y, r), w = rnd() > 0.5 ? '255,255,255' : '60,60,58'; q.addColorStop(0, `rgba(${w},${a})`); q.addColorStop(1, `rgba(${w},0)`); g.fillStyle = q; g.fillRect(0, 0, n, n); } };
  const tConc = tex(256, (g, n) => { grain(g, n, 236, 22); blot(g, n, 26, 0.09); g.fillStyle = 'rgba(70,70,68,.16)'; g.fillRect(0, 0, n, 1); g.fillRect(0, 0, 1, n); }, 1);
  const tPave = tex(256, (g, n) => { grain(g, n, 238, 18); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(90,90,86,${rnd() * 0.13})`; g.fillRect(i * 64 + (j % 2) * 32, j * 64, 62, 62); } g.fillStyle = 'rgba(80,80,78,.35)'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, n, 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.fillRect(i * 64 + (j % 2) * 32, j * 64, 2, 64); }, 7);
  const tEarth = tex(256, (g, n) => { grain(g, n, 214, 60); blot(g, n, 40, 0.16); }, 4);
  const M = {
    ground: new THREE.MeshStandardMaterial({ color: 0xc9cbc8, roughness: 0.95 }),
    pad: new THREE.MeshStandardMaterial({ color: 0xb29a7e, roughness: 1, map: tEarth }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.86, map: tConc }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0xb3b0a9, roughness: 0.88, map: tConc }),
    steel: new THREE.MeshStandardMaterial({ color: 0x5b6167, roughness: 0.45, metalness: 0.7 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xa63a22, roughness: 0.55, metalness: 0.1 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe4e6e4, roughness: 0.9 }),
    lit: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
    window: new THREE.MeshBasicMaterial({ color: 0xffcf92, transparent: true, opacity: 0, depthWrite: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x6d8f9f, roughness: 0.04, metalness: 0.55, envMapIntensity: 1.7, transparent: true, opacity: 0.8 }),
    mullion: new THREE.MeshStandardMaterial({ color: 0xeef0ee, roughness: 0.5, metalness: 0.15 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x6f8f4e, roughness: 0.95, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x4a3b2e, roughness: 0.9 }),
    paving: new THREE.MeshStandardMaterial({ color: 0xd8d5cd, roughness: 0.9, map: tPave }),
    grass: new THREE.MeshStandardMaterial({ color: 0x7f9b57, roughness: 1, map: tEarth }),
    rebar: new THREE.LineBasicMaterial({ color: 0x8e2f20, transparent: true, opacity: 0.85 }),
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  const parts = [];   // { t0, dur, apply(k) }
  const add = (t0, dur, apply) => parts.push({ t0, dur, apply, last: -1 });
  const mesh = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; scene.add(m); return m; };

  // site
  const ground = mesh(new THREE.CircleGeometry(420, 64), M.ground, false, true); ground.rotation.x = -Math.PI / 2;
  const pad = mesh(new THREE.BoxGeometry(56, 0.2, 46), M.pad, false, true); pad.position.y = 0.1;
  const fence = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(58, 2.2, 48)), new THREE.LineBasicMaterial({ color: 0x8e2f20 }));
  fence.position.y = 1.1; scene.add(fence);
  // two streets with crossings
  const road = new THREE.MeshStandardMaterial({ color: 0xa3a9ab, roughness: 0.95 }), dash = [];
  [[0, 33, 760, 11], [40, 0, 11, 760]].forEach(([x, z, w, d], i) => { const m = mesh(new THREE.PlaneGeometry(w, d), road, false, true); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03 + i * 0.01, z); });
  for (let k = -230; k < 230; k += 7) { if (Math.abs(k - 40) > 9) dash.push([k, 33, 3, 0.22]); if (Math.abs(k - 33) > 9) dash.push([40, k, 0.22, 3]); }
  for (let k = 0; k < 7; k++) { dash.push([31.5, 28.7 + k * 1.45, 3, 0.75]); dash.push([35.7 + k * 1.45, 25, 0.75, 3]); }

  // the town around the site: plain white volumes, so the eye stays on the building
  const town = [];
  for (let i = 0; i < 230 && town.length < 120; i++) {
    const a = rnd() * 6.283, d = 74 + rnd() * 250, x = Math.sin(a) * d, z = Math.cos(a) * d, w = 14 + rnd() * 16, dp = 12 + rnd() * 14;
    const front = Math.cos(a - AZ); if (front > 0.35 && d < 215) continue; if (Math.abs(z - 33) < dp / 2 + 9 || Math.abs(x - 40) < w / 2 + 9) continue;
    if (town.some((t) => Math.abs(t.x - x) < (t.w + w) / 2 + 5 && Math.abs(t.z - z) < (t.dp + dp) / 2 + 5)) continue;
    town.push({ x, z, w, dp, h: (8 + rnd() * 20) * (d > 170 ? 1.25 : 0.85) });
  }
  const dm = new THREE.Object3D();
  const townMesh = new THREE.InstancedMesh(box, M.white, town.length); townMesh.receiveShadow = true; townMesh.castShadow = true;
  const roofs = new THREE.InstancedMesh(box, M.white, town.length);
  const winds = []; town.forEach((t, i) => {
    dm.rotation.set(0, 0, 0); dm.position.set(t.x, t.h / 2, t.z); dm.scale.set(t.w, t.h, t.dp); dm.updateMatrix(); townMesh.setMatrixAt(i, dm.matrix);
    dm.position.set(t.x + t.w * 0.16, t.h + 0.9, t.z - t.dp * 0.1); dm.scale.set(t.w * 0.3, 1.8, t.dp * 0.36); dm.updateMatrix(); roofs.setMatrixAt(i, dm.matrix);
    for (let y = 3; y < t.h - 2; y += 3.4) for (let s = -t.w / 2 + 2; s < t.w / 2 - 1; s += 3) winds.push([t.x + s, y, t.z + t.dp / 2 + 0.06, 0]);
    for (let y = 3; y < t.h - 2; y += 3.4) for (let s = -t.dp / 2 + 2; s < t.dp / 2 - 1; s += 3) winds.push([t.x + t.w / 2 + 0.06, y, t.z + s, 1.5708]);
  });
  scene.add(townMesh, roofs);
  const holes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.3, 1.7), new THREE.MeshStandardMaterial({ color: 0xa9b6bc, roughness: 0.4 }), winds.length);
  const on = winds.filter(() => rnd() < 0.3), glow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.3, 1.7), M.window, on.length);
  const setW = (im, l, out) => l.forEach((p, i) => { dm.scale.set(1, 1, 1); dm.rotation.set(0, p[3], 0); dm.position.set(p[0] + (p[3] ? out : 0), p[1], p[2] + (p[3] ? 0 : out)); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); });
  setW(holes, winds, 0); setW(glow, on, 0.05); glow.visible = false; scene.add(holes, glow);

  const dashM = new THREE.InstancedMesh(box, M.white, dash.length); dash.forEach((q3, i) => { dm.rotation.set(0, 0, 0); dm.position.set(q3[0], 0.06, q3[1]); dm.scale.set(q3[2], 0.02, q3[3]); dm.updateMatrix(); dashM.setMatrixAt(i, dm.matrix); }); scene.add(dashM);

  // instanced helper: per-instance base matrix + animator
  const dummy = new THREE.Object3D();
  function instanced(geo, mat, items, cb) {
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(im);
    items.forEach((it, i) => add(it.t0, it.dur, (k) => { cb(dummy, it, k); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.instanceMatrix.needsUpdate = true; }));
    return im;
  }
  const hideAt = (o) => { o.position.set(0, -500, 0); o.scale.set(0.001, 0.001, 0.001); o.rotation.set(0, 0, 0); };

  // STAGE 1: foundation (time 0..1)
  const pit = mesh(new THREE.BoxGeometry(BW + 6, 0.3, BD + 6), M.concreteDark, false, true);
  add(0.0, 0.25, (k) => { pit.visible = k > 0; pit.scale.set(1, 1, 1); pit.position.y = 0.2 + (1 - ease(k)) * -2; });
  const piles = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) piles.push({ x: -BW / 2 + 2 + i * (BW - 4) / 5, z: -BD / 2 + 2 + j * (BD - 4) / 4, t0: 0.08 + (i * 5 + j) * 0.012, dur: 0.22 });
  instanced(new THREE.CylinderGeometry(0.45, 0.45, 3, 10), M.concrete, piles, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(it.x, -0.25 - (1 - e) * 6, it.z);
  });
  const raft = mesh(new THREE.BoxGeometry(BW + 2, 1.2, BD + 2), M.concrete);
  add(0.55, 0.3, (k) => { raft.visible = k > 0; raft.scale.set(1, Math.max(0.001, ease(k)), 1); raft.position.y = 0.3 + 0.6 * ease(k); });
  const rebarGeo = new THREE.BufferGeometry(), rv = [];
  for (let x = -BW / 2; x <= BW / 2 + 0.01; x += 1.2) rv.push(x, 0, -BD / 2, x, 0, BD / 2);
  for (let z = -BD / 2; z <= BD / 2 + 0.01; z += 1.2) rv.push(-BW / 2, 0, z, BW / 2, 0, z);
  rebarGeo.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3));
  const rebar = new THREE.LineSegments(rebarGeo, M.rebar); scene.add(rebar);
  rebar.visible = false;

  // STAGE 2: structure (time 1..2): core, columns, slabs per floor
  const core = mesh(box, M.concrete);
  add(1.0, 0.96, (k) => { const h = Math.max(0.001, k * (H + 4)); core.visible = k > 0; core.scale.set(6, h, 7); core.position.set(-2, 1.5 + h / 2, -1.5); });
  const slabs = [], cols = [];
  for (let f = 0; f < FLOORS; f++) {
    const t0 = 1.02 + f * (0.9 / FLOORS);
    slabs.push({ f, t0, dur: 0.12 });
    const [pw, pd, px, pz] = PLAN(f);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      if ((i === 0 || i === 4 || j === 0 || j === 3) || (i === 2 && j === 1)) cols.push({ f, x: px - pw / 2 + 1 + i * (pw - 2) / 4, z: pz - pd / 2 + 1 + j * (pd - 2) / 3, t0: t0 - 0.03, dur: 0.1 });
    }
  }
  instanced(box, M.concrete, slabs, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k); o.rotation.set(0, 0, 0); const [pw, pd, px, pz] = PLAN(it.f); o.scale.set(pw * (0.4 + 0.6 * e), 0.35, pd * (0.4 + 0.6 * e)); o.position.set(px, 1.5 + (it.f + 1) * FH - 0.17 + (1 - e) * 3, pz);
  });
  instanced(box, M.concreteDark, cols, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k); o.rotation.set(0, 0, 0); o.scale.set(0.6, FH * e, 0.6); o.position.set(it.x, 1.5 + it.f * FH + FH * e / 2, it.z);
  });
  // edge protection rails on the top working floors during structure
  const rails = [];
  for (let f = 0; f < FLOORS; f++) rails.push({ f, t0: 1.02 + f * (0.9 / FLOORS), dur: 0.1 });
  const railGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(BW + 0.6, 1.1, BD + 0.6));
  const railLines = rails.map((r) => { const l = new THREE.LineSegments(railGeo, new THREE.LineBasicMaterial({ color: 0xa63a22 })); l.visible = false; scene.add(l); return l; });
  railLines.forEach((l, i) => { const [pw, pd, px, pz] = PLAN(rails[i].f); l.position.set(px, 1.5 + (rails[i].f + 1) * FH + 0.55, pz); l.scale.set((pw + 0.6) / (BW + 0.6), 1, (pd + 0.6) / (BD + 0.6)); });

  // crane (lattice), visible from 0.8 to 3.2
  const crane = new THREE.Group(); scene.add(crane);
  const CH = H + 16, cx = BW / 2 + 6, cz = -2;
  const lat = [];
  const beam = (a, b, t) => lat.push({ a, b, t });
  for (let y = 0; y < CH; y += 3) {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let s = 0; s < 4; s++) { const p = c[s], q = c[(s + 1) % 4]; beam([p[0], y, p[1]], [q[0], y + 3, q[1]], 0.12); }
  }
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((p) => beam([p[0], 0, p[1]], [p[0], CH, p[1]], 0.22));
  const JL = 44, CJ = 14;
  for (let x = -CJ; x < JL; x += 3) { beam([x, CH, -0.9], [x + 3, CH + 2.2, 0], 0.1); beam([x + 3, CH + 2.2, 0], [x + 3, CH, 0.9], 0.1); }
  beam([-CJ, CH, -0.9], [JL, CH, -0.9], 0.18); beam([-CJ, CH, 0.9], [JL, CH, 0.9], 0.18); beam([-CJ, CH + 2.2, 0], [JL, CH + 2.2, 0], 0.16);
  beam([0, CH + 2.2, 0], [0, CH + 9, 0], 0.3); beam([0, CH + 9, 0], [JL * 0.7, CH + 2.2, 0], 0.06); beam([0, CH + 9, 0], [-CJ, CH + 2.2, 0], 0.06);
  const latMesh = new THREE.InstancedMesh(box, M.orange, lat.length); latMesh.castShadow = true; latMesh.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  lat.forEach((l, i) => {
    va.fromArray(l.a); vb.fromArray(l.b); const dir = vb.clone().sub(va), len = dir.length();
    q.setFromUnitVectors(up, dir.normalize()); dummy.position.copy(va).add(vb).multiplyScalar(0.5); dummy.quaternion.copy(q); dummy.scale.set(l.t, len, l.t); dummy.updateMatrix(); latMesh.setMatrixAt(i, dummy.matrix);
  });
  dummy.quaternion.identity(); crane.add(latMesh);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 2.6), M.concreteDark); counter.position.set(-CJ + 3.5, CH - 0.6, 0); counter.castShadow = true; crane.add(counter);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), M.steel); cab.position.set(1.8, CH - 1.4, 1.6); crane.add(cab);
  const hookLine = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), M.steel); crane.add(hookLine);
  const load = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 0.5), M.steel); load.castShadow = true; crane.add(load);
  const base = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 5), M.concrete); base.position.y = 0.6; crane.add(base);
  crane.position.set(cx, 0, cz); crane.rotation.y = Math.PI;
  crane.visible = false;

  // STAGE 3: envelope panels (time 2..3)
  const panels = [], BAY = 3;
  const faces = (pw, pd, px, pz) => [
    { n: [0, 0, 1], len: pw, fx: (s) => [px - pw / 2 + s, pz + pd / 2 + 0.35], ry: 0 },
    { n: [0, 0, -1], len: pw, fx: (s) => [px + pw / 2 - s, pz - pd / 2 - 0.35], ry: Math.PI },
    { n: [1, 0, 0], len: pd, fx: (s) => [px + pw / 2 + 0.35, pz + pd / 2 - s], ry: Math.PI / 2 },
    { n: [-1, 0, 0], len: pd, fx: (s) => [px - pw / 2 - 0.35, pz - pd / 2 + s], ry: -Math.PI / 2 },
  ];
  for (let f = 0; f < FLOORS; f++) faces(...PLAN(f)).forEach((fc) => {
    for (let s = 0; s < fc.len / BAY - 0.01; s++) {
      const [x, z] = fc.fx(s * BAY + BAY / 2);
      panels.push({ f, x, z, ry: fc.ry, n: fc.n, t0: 2.0 + f * (0.92 / FLOORS) + rnd() * 0.05, dur: 0.14 });
    }
  });
  const panelGeo = new THREE.BoxGeometry(BAY - 0.08, FH - 0.08, 0.12);
  const placePanel = (o, it, k, inset) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k), off = (1 - e) * 6;
    o.rotation.set(0, it.ry, 0); o.scale.set(1, 1, 1);
    o.position.set(it.x + it.n[0] * (off + inset), 1.5 + it.f * FH + FH / 2 + (1 - e) * 2, it.z + it.n[2] * (off + inset));
  };
  instanced(panelGeo, M.glass, panels, (o, it, k) => placePanel(o, it, k, 0));
  const rooms = panels.filter((_, i) => (i * 37) % 100 < 46);
  const litMesh = instanced(new THREE.PlaneGeometry(BAY - 0.2, FH - 0.7), M.lit, rooms, (o, it, k) => { if (k < 1) return hideAt(o); placePanel(o, it, 1, 0.09); });
  const warm = new THREE.Color(); rooms.forEach((_, i) => { const v = rnd(); warm.setRGB(1, 0.72 + v * 0.2, 0.42 + v * 0.34).multiplyScalar(0.42 + rnd() * 0.58); litMesh.setColorAt(i, warm); });
  litMesh.castShadow = false; litMesh.visible = false;
  // mullion frames as thin vertical fins on the same timing
  const finGeo = new THREE.BoxGeometry(0.14, FH, 0.42);
  instanced(finGeo, M.mullion, panels, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    placePanel(o, it, k, 0.18);
    o.position.x += Math.cos(it.ry) * BAY / 2; o.position.z += -Math.sin(it.ry) * BAY / 2;
  });
  // slab edge bands
  const bands = []; for (let f = 0; f <= FLOORS; f++) bands.push({ f, p: PLAN(f === 9 ? 8 : Math.min(f, 11)), t0: 2.0 + Math.max(0, f - 1) * (0.92 / FLOORS) + 0.08, dur: 0.12 });
  instanced(box, M.mullion, bands, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    o.rotation.set(0, 0, 0); o.scale.set(it.p[0] + 1.1, 0.35 * ease(k), it.p[1] + 1.1); o.position.set(it.p[2], 1.5 + it.f * FH, it.p[3]);
  });

  // STAGE 4: completed (time 3..4): roof, canopy, landscaping
  const roof = mesh(box, M.concreteDark);
  add(3.0, 0.3, (k) => { roof.visible = k > 0; roof.scale.set(18.8, 1.2 * Math.max(0.001, ease(k)), 12.8); roof.position.set(-3, 1.5 + H + 0.6 * ease(k), -3); });
  const plant = mesh(new THREE.BoxGeometry(8, 2.6, 6), M.steel); plant.position.set(-4, 1.5 + H + 2.4, -3);
  add(3.2, 0.25, (k) => { plant.visible = k > 0; plant.scale.set(1, Math.max(0.001, ease(k)), 1); });
  const canopy = mesh(new THREE.BoxGeometry(10, 0.4, 4), M.orange); canopy.position.set(0, 5.0, BD / 2 + 2.4);
  add(3.25, 0.2, (k) => { canopy.visible = k > 0; canopy.scale.set(Math.max(0.001, ease(k)), 1, 1); });
  const paving = mesh(new THREE.BoxGeometry(56, 0.1, 46), M.paving, false, true); paving.position.y = 0.26;
  add(3.3, 0.3, (k) => { paving.visible = k > 0; paving.scale.set(Math.max(0.001, ease(k)), 1, Math.max(0.001, ease(k))); });
  const lawns = [[-20, 16], [20, 16], [-20, -16], [20, -16]].map(([x, z]) => { const l = mesh(new THREE.BoxGeometry(12, 0.3, 9), M.grass, false, true); l.position.set(x, 0.4, z); return l; });
  add(3.4, 0.3, (k) => lawns.forEach((l) => { l.visible = k > 0; l.scale.set(Math.max(0.001, ease(k)), 1, Math.max(0.001, ease(k))); }));
  const treeItems = [];
  [[-24, 20], [-18, 13], [-25, 11], [16, 19], [24, 13], [19, 12], [-23, -19], [-16, -14], [22, -20], [17, -13], [-8, 21], [8, 21]].forEach(([x, z], i) => treeItems.push({ x, z, h: 5 + rnd() * 3, t0: 3.45 + i * 0.03, dur: 0.25 }));
  const TY = 1.5 + 9 * FH + 0.2;
  [[8.6, -6], [9.2, -1], [9.4, 4.5], [5, 6.4], [0, 6.8], [-6, 6.4], [-10, 6.7]].forEach(([x, z], i) => treeItems.push({ x, z, y: TY, h: 2.6 + rnd() * 1.2, t0: 3.5 + i * 0.03, dur: 0.25 }));
  instanced(new THREE.CylinderGeometry(0.18, 0.25, 1, 6), M.trunk, treeItems, (o, it, k) => { if (k <= 0) return hideAt(o); const e = ease(k); o.rotation.set(0, 0, 0); o.scale.set(1, it.h * 0.5 * e, 1); o.position.set(it.x, (it.y || 0.3) + it.h * 0.25 * e, it.z); });
  const crowns = []; treeItems.forEach((t) => { for (let c = 0; c < 26; c++) { const a = rnd() * 6.283, u = rnd() * 2 - 1, q2 = Math.sqrt(1 - u * u), rr = 0.62 + rnd() * 0.34; crowns.push({ ...t, ox: Math.cos(a) * q2 * rr, oy: u * rr, oz: Math.sin(a) * q2 * rr, s: 0.13 + rnd() * 0.09, a }); } });
  instanced(new THREE.IcosahedronGeometry(1, 1), M.leaf, crowns, (o, it, k) => { if (k <= 0) return hideAt(o); const e = ease(k), R = it.h * 0.36 * e; o.rotation.set(it.a, it.a * 2, 0); o.scale.setScalar(it.h * it.s * e); o.position.set(it.x + it.ox * R, (it.y || 0.3) + it.h * 0.7 * e + it.oy * R, it.z + it.oz * R); });
  // people give the scale
  const folk = [[-7, 17], [-5.8, 17.6], [6, 16], [11, 20], [-14, 19], [2, 21], [18, 6], [19, 7.4]].map(([x, z], i) => ({ x, z, t0: 3.6 + i * 0.03, dur: 0.12 }));
  instanced(new THREE.CapsuleGeometry(0.26, 1.15, 3, 8), M.steel, folk, (o, it, k) => { if (k <= 0) return hideAt(o); o.rotation.set(0, 0, 0); o.scale.setScalar(ease(k)); o.position.set(it.x, 1.2, it.z); });

  // day and evening
  let duskNow = 0, duskTo = 0;
  const C1 = new THREE.Color(0xfff0dc), C2 = new THREE.Color(0xffa869);
  function light(d) {
    skyU.d.value = d; scene.fog.color.copy(HAZE).lerp(HAZE_N, d);
    sun.color.copy(C1).lerp(C2, d); sun.intensity = 3.1 - 2.3 * d; hemi.intensity = 0.55 - 0.3 * d; sun.position.set(-62 - 30 * d, 84 - 66 * d, 58 + 20 * d);
    if (d > 0.5 && !envEve) envEve = envOf(1);
    scene.environment = d > 0.5 ? envEve : envDay; scene.environmentIntensity = d > 0.5 ? 0.5 + 0.3 * (d - 0.5) : 0.75 - 0.5 * d;
    M.lit.opacity = 0.92 * clamp01(d * 1.6 - 0.5); M.window.opacity = 0.85 * clamp01(d * 1.6 - 0.5); litMesh.visible = M.lit.opacity > 0; glow.visible = M.window.opacity > 0;
  }
  // timeline driver
  let T = -1, goal = TARGET[opts.stage || 0], from = 0, tStart = 0, tDur = 1;
  function applyAll(time) {
    T = time;
    for (const p of parts) {
      const k = clamp01((time - p.t0) / p.dur);
      if (k !== p.last) { p.last = k; p.apply(k); }
    }
    rebar.visible = time > 0.3 && time < 0.86;
    fence.visible = time < 3.3;
    rebar.position.y = 0.9 + (1 - ease(clamp01((time - 0.3) / 0.3))) * 4; M.rebar.opacity = 0.85 * clamp01((time - 0.3) * 4);
    railLines.forEach((l, i) => { const r = rails[i]; l.visible = time > r.t0 + 0.02 && time < r.t0 + 0.2; });
    const cs = ease(clamp01((time - 0.75) / 0.25)) * (1 - ease(clamp01((time - 3.05) / 0.3)));
    crane.visible = cs > 0.002; crane.scale.set(1, Math.max(0.001, cs), 1);
    // crane hook follows the working floor
    const work = Math.min(H, Math.max(4, (time - 1) * H));
    hookLine.scale.y = Math.max(1, CH - work - 2); hookLine.position.set(22, CH - hookLine.scale.y / 2, 0);
    load.position.set(22, CH - hookLine.scale.y - 0.4, 0);
  }
  // first frame: everything hidden then jump to the requested stage
  parts.forEach((p) => { p.last = -1; });
  applyAll(0); applyAll(RM ? goal : 0);
  from = T;

  let dragged = false, active = true, raf = 0, last = performance.now();
  function resize() {
    const r = view.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 44 : 34; wide = w / h < 0.9 ? 1.05 : 1; camera.updateProjectionMatrix();
    if (!viewTo && !dragged) place(viewNow, Math.atan2(camera.position.x, camera.position.z));
    kick();
  }
  function loop(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let busy = false;
    if (T !== goal) {
      const k = clamp01((now - tStart) / (tDur * 1000)); const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      applyAll(from + (goal - from) * e); busy = k < 1; if (!busy) applyAll(goal);
    }
    if (viewTo) {
      const k = clamp01((now - viewTo.t) / viewTo.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      for (let i = 0; i < 3; i++) viewNow[i] = viewTo.a[i] + (viewTo.b[i] - viewTo.a[i]) * e;
      const az = viewTo.az === null ? Math.atan2(camera.position.x, camera.position.z) : viewTo.az0 + (viewTo.az - viewTo.az0) * e;
      place(viewNow, az); controls.target.set(0, viewNow[2], 0); busy = true; if (k >= 1) viewTo = null;
    }
    if (duskNow !== duskTo) { duskNow += Math.sign(duskTo - duskNow) * Math.min(Math.abs(duskTo - duskNow), RM ? 1 : dt / 1.4); light(duskNow); busy = true; }
    const moved = controls.update(dt);
    renderer.render(scene, camera);
    if (active && (busy || moved || controls.autoRotate || dragging)) raf = requestAnimationFrame(loop);
  }
  let dragging = false;
  controls.addEventListener('start', () => { dragging = dragged = true; viewTo = null; kick(); });
  controls.addEventListener('end', () => { dragging = false; kick(); });
  function kick() { if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  new ResizeObserver(resize).observe(view);
  document.addEventListener('visibilitychange', () => { active = !document.hidden; if (active) kick(); });
  resize();

  return {
    setStage(i) {
      const g = TARGET[Math.max(0, Math.min(3, i))];
      if (g === goal && T === goal) return;
      from = T; goal = g; tStart = performance.now(); tDur = RM ? 0.001 : Math.min(3.2, 1.2 + Math.abs(goal - from) * 0.9);
      dragged = false; viewTo = { a: viewNow.slice(), b: VIEW[i], t: tStart, ms: RM ? 1 : tDur * 1000, az: null };
      kick();
    },
    setAutoRotate(on) { controls.autoRotate = !RM && !!on; kick(); },
    setActive(on) { active = on && !document.hidden; if (active) kick(); },
    setDusk(on) { duskTo = on ? 1 : 0; kick(); },
    reset() { const i = Math.max(0, TARGET.indexOf(goal)), az0 = Math.atan2(camera.position.x, camera.position.z); dragged = false; viewTo = { a: [camera.position.length() / wide, camera.position.y, controls.target.y], b: VIEW[i], t: performance.now(), ms: RM ? 1 : 900, az0, az: AZ }; kick(); },
    snapshot() { renderer.render(scene, camera); return canvas.toDataURL('image/jpeg', 0.9); },
    jump(i, dusk) { goal = TARGET[i]; applyAll(goal); from = goal; viewTo = null; for (let n = 0; n < 3; n++) viewNow[n] = VIEW[i][n]; place(viewNow, AZ); controls.target.set(0, viewNow[2], 0); duskNow = duskTo = dusk ? 1 : 0; light(duskNow); controls.update(); kick(); },
  };
}
