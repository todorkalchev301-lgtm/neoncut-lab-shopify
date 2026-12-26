/* VERTEX concept: live 3D build sequence (Three.js). Loaded on demand by vx.js. */
import * as THREE from 'three';
import { OrbitControls } from './vx-orbit.js';
import { RoomEnvironment } from './vx-roomenv.js';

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
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16191c);
  scene.fog = new THREE.Fog(0x16191c, 160, 330);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 600);
  const HOME = new THREE.Vector3(96, 56, 118), TGT = new THREE.Vector3(0, 27, 0);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TGT); controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.38;
  controls.autoRotate = !RM && !!opts.autoRotate; controls.autoRotateSpeed = 0.55;
  canvas.style.touchAction = 'pan-y';

  // light
  scene.add(new THREE.HemisphereLight(0xdfe7ef, 0x2b2621, 0.85));
  const sun = new THREE.DirectionalLight(0xffe2c4, 2.6);
  sun.position.set(-48, 70, 38); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 220 });
  scene.add(sun);

  // materials
  const M = {
    ground: new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.95 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: 0.9 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.82 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x8e8a83, roughness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x5b6167, roughness: 0.45, metalness: 0.7 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xff6328, roughness: 0.5, metalness: 0.2 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x31495a, roughness: 0.05, metalness: 0.25, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
    mullion: new THREE.MeshStandardMaterial({ color: 0x2c3136, roughness: 0.4, metalness: 0.6 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x5b7a3d, roughness: 0.9, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x4a3b2e, roughness: 0.9 }),
    paving: new THREE.MeshStandardMaterial({ color: 0x9d988f, roughness: 0.9 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x4d6a33, roughness: 1 }),
    rebar: new THREE.LineBasicMaterial({ color: 0xd9733f, transparent: true, opacity: 0.85 }),
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  const parts = [];   // { t0, dur, apply(k) }
  const add = (t0, dur, apply) => parts.push({ t0, dur, apply, last: -1 });
  const mesh = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; scene.add(m); return m; };

  // site
  const ground = mesh(new THREE.CircleGeometry(420, 64), M.ground, false, true); ground.rotation.x = -Math.PI / 2;
  const pad = mesh(new THREE.BoxGeometry(56, 0.2, 46), M.pad, false, true); pad.position.y = 0.1;
  const fence = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(58, 2.2, 48)), new THREE.LineBasicMaterial({ color: 0xff6328 }));
  fence.position.y = 1.1; scene.add(fence);
  const grid = new THREE.GridHelper(56, 28, 0x4a4f54, 0x33373b); grid.position.y = 0.21; grid.material.transparent = true; grid.material.opacity = 0.5; scene.add(grid);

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
    const e = ease(k); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.position.set(it.x, 0.1 - (1 - e) * 6, it.z);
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
  add(1.0, 0.96, (k) => { const h = Math.max(0.001, k * (H + 4)); core.visible = k > 0; core.scale.set(6, h, 7); core.position.set(-2, 1.5 + h / 2, 0); });
  const slabs = [], cols = [];
  for (let f = 0; f < FLOORS; f++) {
    const t0 = 1.02 + f * (0.9 / FLOORS);
    slabs.push({ f, t0, dur: 0.12 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      if ((i === 0 || i === 4 || j === 0 || j === 3) || (i === 2 && j === 1)) cols.push({ f, x: -BW / 2 + 1 + i * (BW - 2) / 4, z: -BD / 2 + 1 + j * (BD - 2) / 3, t0: t0 - 0.03, dur: 0.1 });
    }
  }
  instanced(box, M.concrete, slabs, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k); o.rotation.set(0, 0, 0); o.scale.set(BW * (0.4 + 0.6 * e), 0.35, BD * (0.4 + 0.6 * e)); o.position.set(0, 1.5 + (it.f + 1) * FH - 0.17 + (1 - e) * 3, 0);
  });
  instanced(box, M.concreteDark, cols, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    const e = ease(k); o.rotation.set(0, 0, 0); o.scale.set(0.6, FH * e, 0.6); o.position.set(it.x, 1.5 + it.f * FH + FH * e / 2, it.z);
  });
  // edge protection rails on the top working floors during structure
  const rails = [];
  for (let f = 0; f < FLOORS; f++) rails.push({ f, t0: 1.02 + f * (0.9 / FLOORS), dur: 0.1 });
  const railGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(BW + 0.6, 1.1, BD + 0.6));
  const railLines = rails.map((r) => { const l = new THREE.LineSegments(railGeo, new THREE.LineBasicMaterial({ color: 0xffc23a })); l.visible = false; scene.add(l); return l; });
  railLines.forEach((l, i) => l.position.set(0, 1.5 + (rails[i].f + 1) * FH + 0.55, 0));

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
  const faces = [
    { n: [0, 0, 1], len: BW, fx: (s) => [-BW / 2 + s, BD / 2 + 0.35], ry: 0 },
    { n: [0, 0, -1], len: BW, fx: (s) => [BW / 2 - s, -BD / 2 - 0.35], ry: Math.PI },
    { n: [1, 0, 0], len: BD, fx: (s) => [BW / 2 + 0.35, BD / 2 - s], ry: Math.PI / 2 },
    { n: [-1, 0, 0], len: BD, fx: (s) => [-BW / 2 - 0.35, -BD / 2 + s], ry: -Math.PI / 2 },
  ];
  for (let f = 0; f < FLOORS; f++) faces.forEach((fc) => {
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
  // mullion frames as thin vertical fins on the same timing
  const finGeo = new THREE.BoxGeometry(0.14, FH, 0.42);
  instanced(finGeo, M.mullion, panels, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    placePanel(o, it, k, 0.18);
    o.position.x += Math.cos(it.ry) * BAY / 2; o.position.z += -Math.sin(it.ry) * BAY / 2;
  });
  // slab edge bands
  const bands = []; for (let f = 0; f <= FLOORS; f++) bands.push({ f, t0: 2.0 + Math.max(0, f - 1) * (0.92 / FLOORS) + 0.08, dur: 0.12 });
  instanced(box, M.mullion, bands, (o, it, k) => {
    if (k <= 0) return hideAt(o);
    o.rotation.set(0, 0, 0); o.scale.set(BW + 1.1, 0.35 * ease(k), BD + 1.1); o.position.set(0, 1.5 + it.f * FH, 0);
  });

  // STAGE 4: completed (time 3..4): roof, canopy, landscaping
  const roof = mesh(box, M.concreteDark);
  add(3.0, 0.3, (k) => { roof.visible = k > 0; roof.scale.set(BW + 0.8, 1.4 * Math.max(0.001, ease(k)), BD + 0.8); roof.position.set(0, 1.5 + H + 0.7 * ease(k), 0); });
  const plant = mesh(new THREE.BoxGeometry(8, 2.6, 6), M.steel); plant.position.set(-3, 1.5 + H + 2.7, 0);
  add(3.2, 0.25, (k) => { plant.visible = k > 0; plant.scale.set(1, Math.max(0.001, ease(k)), 1); });
  const canopy = mesh(new THREE.BoxGeometry(10, 0.4, 4), M.orange); canopy.position.set(0, 5.0, BD / 2 + 2.4);
  add(3.25, 0.2, (k) => { canopy.visible = k > 0; canopy.scale.set(Math.max(0.001, ease(k)), 1, 1); });
  const paving = mesh(new THREE.BoxGeometry(56, 0.1, 46), M.paving, false, true); paving.position.y = 0.26;
  add(3.3, 0.3, (k) => { paving.visible = k > 0; paving.scale.set(Math.max(0.001, ease(k)), 1, Math.max(0.001, ease(k))); });
  const lawns = [[-20, 16], [20, 16], [-20, -16], [20, -16]].map(([x, z]) => { const l = mesh(new THREE.BoxGeometry(12, 0.3, 9), M.grass, false, true); l.position.set(x, 0.4, z); return l; });
  add(3.4, 0.3, (k) => lawns.forEach((l) => { l.visible = k > 0; l.scale.set(Math.max(0.001, ease(k)), 1, Math.max(0.001, ease(k))); }));
  const treeItems = [];
  [[-24, 20], [-18, 13], [-25, 11], [16, 19], [24, 13], [19, 12], [-23, -19], [-16, -14], [22, -20], [17, -13], [-8, 21], [8, 21]].forEach(([x, z], i) => treeItems.push({ x, z, h: 5 + rnd() * 3, t0: 3.45 + i * 0.03, dur: 0.25 }));
  instanced(new THREE.CylinderGeometry(0.18, 0.25, 1, 6), M.trunk, treeItems, (o, it, k) => { if (k <= 0) return hideAt(o); const e = ease(k); o.rotation.set(0, 0, 0); o.scale.set(1, it.h * 0.5 * e, 1); o.position.set(it.x, 0.3 + it.h * 0.25 * e, it.z); });
  instanced(new THREE.IcosahedronGeometry(1, 1), M.leaf, treeItems, (o, it, k) => { if (k <= 0) return hideAt(o); const e = ease(k); o.rotation.set(0, it.x, 0); o.scale.set(it.h * 0.42 * e, it.h * 0.5 * e, it.h * 0.42 * e); o.position.set(it.x, 0.3 + it.h * 0.72 * e, it.z); });

  // timeline driver
  let T = -1, goal = TARGET[opts.stage || 0], from = 0, tStart = 0, tDur = 1;
  function applyAll(time) {
    T = time;
    for (const p of parts) {
      const k = clamp01((time - p.t0) / p.dur);
      if (k !== p.last) { p.last = k; p.apply(k); }
    }
    rebar.visible = time > 0.3 && time < 0.86;
    fence.visible = grid.visible = time < 3.3;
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

  let active = true, raf = 0, last = performance.now();
  function resize() {
    const r = view.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 46 : 34; camera.updateProjectionMatrix();
    kick();
  }
  function loop(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let busy = false;
    if (T !== goal) {
      const k = clamp01((now - tStart) / (tDur * 1000)); const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      applyAll(from + (goal - from) * e); busy = k < 1; if (!busy) applyAll(goal);
    }
    const moved = controls.update(dt);
    renderer.render(scene, camera);
    if (active && (busy || moved || controls.autoRotate || dragging)) raf = requestAnimationFrame(loop);
  }
  let dragging = false;
  controls.addEventListener('start', () => { dragging = true; kick(); });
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
      kick();
    },
    setAutoRotate(on) { controls.autoRotate = !RM && !!on; kick(); },
    setActive(on) { active = on && !document.hidden; if (active) kick(); },
    reset() { camera.position.copy(HOME); controls.target.copy(TGT); controls.update(); kick(); },
    snapshot() { renderer.render(scene, camera); return canvas.toDataURL('image/jpeg', 0.9); },
    jump(i) { goal = TARGET[i]; applyAll(goal); from = goal; kick(); },
  };
}
