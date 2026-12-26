/* VERTEX demo: the Meridian model, live in the browser (Three.js). Loaded on demand by vx.js.
   Every part of the building is one instance; the light settles over many samples while the picture is still. */
import * as THREE from 'three';
import { OrbitControls } from './vx-orbit.js';
import { MAT, TREES, DATA } from './vx-model.js';

const COL = { pre: 'D8D2C6', conc: 'A9A59D', slab: 'B4B0A8', brz: '4A3A2E', galv: 'A3A8AB', steel: '7C2A1B', lite: 'FFE2B8', liteoff: 'E8E6E0', white: 'E9E6DF', desk: 'B59A78', dark: '23262A', blind: 'CFC9BC', wood: 'A5774A', roof: '8D8B86', roof2: '8A8883', pv: '141B29', plank: 'B08C5E', form: 'C49A4A', rebar: '6A4636', crane: 'D9A21C', hoard: 'E3E1DB', cabin: 'D7DAD9', mud: '9A8468', pave: 'B9B4AA', asph: '4C4D50', kerb: 'B9B6AE', line: 'E6E4DE', ground: 'A09D95', soil: '4A3A2C', lawn: '56752F', nb1: 'A0705A', nb2: 'CFC8BA', nb3: 'A7A49D', win: '222B33', winon: '2A3138', track: 'A39A8B', cont: '3E5A66', fence: 'C8542C', glass: '1E282C' };
/* rough, metal, pattern: 1 mineral, 2 brick, 3 paving, 4 timber, 5 window, 6 light, 7 earth, 8 asphalt, 9 lit room, 10 lit window */
const SUR = { pre: [.82, 0, 1], conc: [.88, 0, 1], slab: [.8, 0, 9], brz: [.4, .6, 0], galv: [.45, .7, 0], steel: [.55, .1, 0], lite: [.5, 0, 6], white: [.85, 0, 9], desk: [.6, 0, 9], blind: [.9, 0, 9], wood: [.55, 0, 4], plank: [.8, 0, 4], pv: [.2, .3, 0], mud: [.95, 0, 7], track: [.92, 0, 7], pave: [.75, 0, 3], asph: [.9, 0, 8], ground: [.95, 0, 1], nb1: [.9, 0, 2], nb2: [.9, 0, 1], nb3: [.9, 0, 1], win: [.08, .1, 5], winon: [.08, .1, 10], soil: [.95, 0, 7], lawn: [.95, 0, 7], crane: [.45, 0, 0], cont: [.5, .2, 0] };
const V = (x, y, z) => new THREE.Vector3(x, z, -y);
const HOME = { p: V(-38, -66, 25), t: V(21, -2, 12.5) };
const HF = 2 * Math.atan(.6);

export async function init(view, opts = {}) {
  const still = !!opts.reduced;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', opts.label || ''); canvas.tabIndex = 0;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const small = matchMedia('(max-width:800px)').matches;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.AgXToneMapping; gl.toneMappingExposure = 1.5;
  const U = { uT: { value: 0 }, uDusk: { value: 0 }, uFx: { value: 1 } };
  const scene = new THREE.Scene();

  /* sky: one small panorama, also the reflection in the glass */
  const sky = await new THREE.TextureLoader().loadAsync(opts.sky); sky.colorSpace = THREE.SRGBColorSpace; sky.wrapS = THREE.RepeatWrapping;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { m: { value: sky }, uDusk: U.uDusk, k: { value: 1.1 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D m;uniform float uDusk,k;varying vec3 d;void main(){vec3 n=normalize(d);float el=asin(clamp(n.y,-1.,1.))/1.5708;vec2 uv=vec2(atan(n.z,n.x)/6.28318+.5,clamp((el+.0234)/1.0234,.004,.996));vec3 c=texture2D(m,vec2(uv.x,uv.y)).rgb;if(el<0.)c=mix(c,vec3(.42,.41,.38),smoothstep(0.,-.12,el));vec3 q=mix(vec3(.62,.36,.26),vec3(.085,.12,.23),smoothstep(-.02,.42,el))*(.75+.5*c.r);gl_FragColor=vec4(mix(c*k,q*.55,uDusk),1.);}' }));
  dome.frustumCulled = false; dome.renderOrder = -10;
  const pm = new THREE.PMREMGenerator(gl), es = new THREE.Scene(); es.add(dome);
  const env = [0, 1].map((d) => { U.uDusk.value = d; return pm.fromScene(es, 0, 1, 1000).texture; }); U.uDusk.value = 0; scene.add(dome); scene.environment = env[0];

  /* model data */
  const bin = Uint8Array.from(atob(DATA), (c) => c.charCodeAt(0)), dv = new DataView(bin.buffer); let o = 0;
  const table = (cols, un) => { const n = dv.getUint32(o, true); o += 4; const r = []; for (let k = 0; k < cols; k++) { const c = new Float32Array(n); for (let i = 0; i < n; i++, o += 2) c[i] = un && k > 4 ? dv.getUint16(o, true) : dv.getInt16(o, true); r.push(c); } r.n = n; return r; };
  const BX = table(8, 1), BM = table(10), CY = table(7);
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const parts = { box: [], glass: [], cyl: [], leaf: [] }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const add = (k, m, s, mat, d) => parts[k].push({ m: m.clone(), s0: (s >> 2) + 1, s1: (s & 3) + 1, mat, d });
  const wait = (s, x, y, z) => { const s0 = (s >> 2) + 1, h = z / 30; return s0 === 3 ? .55 * h + .45 * Math.min(1, Math.max(0, (x + y * .4) / 60)) : s0 === 4 ? Math.min(1, .25 + .6 * h) * .8 + .2 * rnd() : Math.min(1, h * .92 + .08 * rnd()); };
  for (let i = 0; i < BX.n; i++) { const [m, s, x, y, z, a, b, c] = BX.map((q) => q[i]); M.makeScale(a / 100, c / 100, b / 100).setPosition((x + a / 2) / 100, z / 100, -(y + b / 2) / 100); add(MAT[m] === 'glass' ? 'glass' : 'box', M, s, MAT[m], wait(s, x / 100, y / 100, z / 100)); }
  for (let i = 0; i < BM.n; i++) { const [m, s, x, y, z, p, q, r, w, h] = BM.map((c) => c[i]); const a = V(x / 100, y / 100, z / 100), b = V(p / 100, q / 100, r / 100), d = b.clone().sub(a), L = d.length(); d.normalize();
    const u = Math.abs(d.y) > .999 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(d, UP).normalize(), v = new THREE.Vector3().crossVectors(u, d); M.makeBasis(u.multiplyScalar(w / 100), d.multiplyScalar(L), v.multiplyScalar(-h / 100)).setPosition(a); add(MAT[m] === 'glass' ? 'glass' : 'box', M, s, MAT[m], wait(s, x / 100, y / 100, z / 100)); }
  for (let i = 0; i < CY.n; i++) { const [m, s, x, y, r, z0, z1] = CY.map((c) => c[i]); M.makeScale(r / 50, (z1 - z0) / 100, r / 50).setPosition(x / 100, z0 / 100, -y / 100); add('cyl', M, s, MAT[m], .1); }

  /* trees: a trunk with limbs and clusters of leaves */
  const e = new THREE.Euler();
  for (const [g, x, y, h, r, sd, z] of TREES) {
    const s = (Math.floor(g / 10) - 1) * 4 + g % 10 - 1, base = V(x, y, z), bush = h < 3, top = base.clone().add(new THREE.Vector3(0, h * .34, 0));
    const limb = (a, b, w) => { const d = b.clone().sub(a), L = d.length(); Q.setFromUnitVectors(UP, d.normalize()); M.compose(a, Q, new THREE.Vector3(w, L, w)); add('box', M, s, 'bark', .5); };
    if (!bush) limb(base, top, h * .028);
    const n = bush ? 4 : 11, cen = base.clone().add(new THREE.Vector3(0, bush ? h * .35 : h * .64, 0));
    for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), el = -.55 + 1.5 * rnd(), R = r * (i ? .55 + .22 * rnd() : 0) * (bush ? .8 : 1), c = cen.clone().add(new THREE.Vector3(Math.cos(a) * R, bush ? 0 : el * h * .24, Math.sin(a) * R)); if (!bush && i) limb(top, c, h * .009);
      const k = bush ? 5 : y < -48 || x < -20 ? 9 : 15, q = bush ? .6 : r * (.36 + .14 * rnd());
      for (let j = 0; j < k; j++) { const v = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(q * Math.cbrt(rnd())); Q.setFromEuler(e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28)); const sc = (bush ? .55 : 1.25 + .5 * rnd()) * Math.max(.6, h / 9); M.compose(c.clone().add(v), Q, new THREE.Vector3(sc, sc, sc)); add('leaf', M, s, sd % 2 ? 'leafa' : 'leafb', .55 + .4 * rnd()); } }
  }

  /* one shader for everything: growth by stage, surface patterns, evening light */
  const vHead = 'attribute vec3 aS;attribute vec4 aP;uniform float uT;varying vec4 vP;varying vec3 vW;varying vec3 vN;float st(float s,float d){return s<1.5?1.:smoothstep(0.,1.,(uT-(s-2.)-d*.74)/.26);}\n';
  const vBody = '\nfloat gk=st(aS.x,aS.z);if(aS.y<3.5)gk*=1.-smoothstep(0.,1.,(uT-(aS.y-1.)-(1.-aS.z)*.5)/.24);transformed.y*=max(gk,.0001);vP=aP;vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;if(gk<.002)transformed=vec3(0.);\n';
  const patch = (m, glass) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = vHead + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + vBody).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvN=normalize(mat3(modelMatrix)*(mat3(instanceMatrix)*(objectNormal/vec3(dot(instanceMatrix[0],instanceMatrix[0]),dot(instanceMatrix[1],instanceMatrix[1]),dot(instanceMatrix[2],instanceMatrix[2])))));');
    s.fragmentShader = `varying vec4 vP;varying vec3 vW;varying vec3 vN;uniform float uDusk;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float gap(float v,float w){float f=fwidth(v)+1e-4;float a=abs(fract(v+.5)-.5);return (1.-smoothstep(w,w+f,a))*clamp(.5/ f*.35,0.,1.);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec3 an=abs(vN);vec2 q=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);float pt=vP.z;vec3 glow=vec3(0.);
if(pt>.5&&pt<1.5||pt>8.5&&pt<9.5){float n=ns(q*.35)*.5+ns(q*2.1)*.3+ns(q*9.)*.2;diffuseColor.rgb*=.86+.26*n;if(an.y<.6)diffuseColor.rgb*=1.-.10*ns(vec2(q.x*2.6,q.y*.12));}
else if(pt>1.5&&pt<2.5){float r=floor(q.y/.18);vec2 bk=vec2(q.x/.5+mod(r,2.)*.5,q.y/.18);diffuseColor.rgb*=.80+.34*h2(floor(bk+vec2(.5)))*clamp(.12/fwidth(q.y),0.,1.)+.12*ns(q*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.5,.45),.55*max(gap(bk.x,.03),gap(bk.y,.07)));}
else if(pt>2.5&&pt<3.5){vec2 t=vec2(q.x/1.2,q.y/.6);diffuseColor.rgb*=.9+.16*h2(floor(t+.5))+.1*(ns(q*.3)-.5);diffuseColor.rgb*=1.-.45*max(gap(t.x,.006),gap(t.y,.012));}
else if(pt>3.5&&pt<4.5){float t=q.x/.14;diffuseColor.rgb*=.78+.34*h2(vec2(floor(t+.5),3.))+.1*ns(vec2(q.x*30.,q.y*2.));diffuseColor.rgb*=1.-.5*gap(t,.04);}
else if(pt>6.5&&pt<7.5){float n=ns(q*.22)*.5+ns(q*1.3)*.3+ns(q*6.)*.2;diffuseColor.rgb*=.66+.62*n;}
else if(pt>7.5&&pt<8.5){diffuseColor.rgb*=.8+.3*ns(q*.25)+.14*ns(q*14.);}
if(pt>5.5&&pt<6.5)glow=vec3(1.,.80,.52)*mix(.7,5.,uDusk);
if(pt>8.5&&pt<9.5)glow=diffuseColor.rgb*vec3(1.,.66,.36)*uDusk*.85*vP.w;
if(pt>9.5||(pt>4.5&&pt<5.5&&vP.w>.62))glow+=vec3(1.,.62,.30)*uDusk*(.35+.75*fract(vP.w*7.));
if(pt>2.5&&pt<3.5){vec2 b=max(abs(vec2(vW.x-27.,-vW.z-9.))-vec2(27.,9.),0.),c=max(abs(vec2(vW.x-45.,-vW.z+13.))-vec2(9.,13.),0.),d=max(abs(vec2(vW.x-14.,-vW.z+24.))-vec2(9.,4.),0.);glow=diffuseColor.rgb*vec3(1.,.62,.32)*uDusk*(exp(-length(b)*.28)+exp(-length(c)*.28)+1.2*exp(-length(d)*.32))*.8;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vP.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vP.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=glow;')
      + ''; if (glass) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);diffuseColor.a=mix(mix(.66,.18,uDusk),.97,fr);\n#include <opaque_fragment>'); }; return m; };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = vHead + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + vBody); };
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), cyl = new THREE.CylinderGeometry(.5, .5, 1, 20, 1, true).translate(0, .5, 0);
  const leaf = (() => { const p = [], n = [], ix = []; for (let i = 0; i < 20; i++) { const c = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(.42 * Math.sqrt(rnd())), u = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), v = u.clone().cross(new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5)).normalize(), s = .1 + .05 * rnd(), k = p.length / 3, N = c.clone().normalize().add(new THREE.Vector3(0, .6, 0)).normalize(); for (const [a, b] of [[-1.3, 0], [0, -.65], [1.3, 0], [0, .65]]) { const w = c.clone().addScaledVector(u, a * s).addScaledVector(v, b * s); p.push(w.x, w.y, w.z); n.push(N.x, N.y, N.z); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; })();
  const mats = { box: patch(new THREE.MeshStandardMaterial({ envMapIntensity: .32 })), cyl: patch(new THREE.MeshStandardMaterial({ envMapIntensity: .32 })), leaf: patch(new THREE.MeshStandardMaterial({ envMapIntensity: .4, side: THREE.DoubleSide })), glass: patch(new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, envMapIntensity: 1.7 }), 1) };
  const geo = { box, cyl, leaf, glass: box }, c = new THREE.Color();
  for (const k of ['box', 'cyl', 'leaf', 'glass']) { const A = parts[k], g = geo[k].clone(), I = new THREE.InstancedMesh(g, mats[k], A.length), aS = new Float32Array(A.length * 3), aP = new Float32Array(A.length * 4);
    A.forEach((q, i) => { I.setMatrixAt(i, q.m); const lf = q.mat[0] === 'l' && q.mat.startsWith('leaf'); if (lf) c.set(q.mat === 'leafa' ? '#5d7434' : '#4a6630').offsetHSL(.02 * (rnd() - .5), 0, .10 * (rnd() - .5)); else c.set('#' + (COL[q.mat] || '5B4D40')); I.setColorAt(i, c); const s = SUR[q.mat] || (lf ? [.6, 0, 0] : k === 'glass' ? [.03, .0, 0] : [.75, 0, 0]); aS.set([q.s0, q.s1, q.d], i * 3); aP.set([s[0], s[1], s[2], rnd()], i * 4); });
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(aP, 4)); I.frustumCulled = false; I.castShadow = k !== 'glass'; I.receiveShadow = k !== 'glass'; I.customDepthMaterial = depth; if (k === 'glass') I.renderOrder = 5; scene.add(I); }

  /* light: a sun, and a sky that is sampled direction by direction */
  const lamp = (size, half) => { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(size, size); Object.assign(l.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 420 }); l.shadow.bias = -.0006; l.shadow.normalBias = .06; l.target.position.set(24, 4, 2); scene.add(l, l.target); return l; };
  const sun = lamp(small ? 1536 : 2560, 74), air = lamp(1024, 78), hemi = new THREE.HemisphereLight(0xc9d8ee, 0x9c8c78, 1); scene.add(hemi);
  const dir = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const SUN = dir(247 * Math.PI / 180, 34 * Math.PI / 180), T0 = sun.target.position;
  const aim = (l, d) => l.position.copy(T0).addScaledVector(d, 200);
  const light = () => { const d = U.uDusk.value; sun.color.setRGB(1, .84, .66); sun.intensity = 5.2 * (1 - d); dome.material.uniforms.k.value = 1.1; scene.environment = env[d > .5 ? 1 : 0]; hemi.color.set(d > .5 ? 0x6f86b8 : 0xc9d8ee); air.color.set(d > .5 ? 0x7f93c4 : 0xcfdcf2); gl.toneMappingExposure = d > .5 ? 2.3 : 1.12; };

  const cam = new THREE.PerspectiveCamera(37, 1.6, .5, 1600), ctl = new OrbitControls(cam, canvas); canvas.style.touchAction = 'pan-y';
  Object.assign(ctl, { enablePan: false, enableZoom: false, enableDamping: !still, dampingFactor: .08, minPolarAngle: .5, maxPolarAngle: 1.5, minDistance: 34, maxDistance: 118, rotateSpeed: .55 });
  const home = () => { cam.position.copy(HOME.p); ctl.target.copy(HOME.t); ctl.update(); }; home();

  /* accumulation */
  const fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(fs); fs.frustumCulled = false;
  const qv = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mix = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, vertexShader: qv, fragmentShader: 'varying vec2 v;uniform sampler2D a,b;uniform float k;void main(){vec3 n=min(texture2D(b,v).rgb,vec3(24.));gl_FragColor=vec4(k>=1.?n:mix(texture2D(a,v).rgb,n,k),1.);}' });
  const out = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null } }, vertexShader: qv, fragmentShader: 'varying vec2 v;uniform sampler2D a;void main(){vec3 c=texture2D(a,v).rgb;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\nvec3 g=gl_FragColor.rgb;g=mix(vec3(dot(g,vec3(.2126,.7152,.0722))),g,1.12);g=max(vec3(0.),pow(max(g,vec3(0.)),vec3(1.24))*1.22);gl_FragColor.rgb=g;\n#include <colorspace_fragment>\n}' });
  const rt = (s) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: s, depthBuffer: !!s });
  const cur = rt(4), acc = [rt(0), rt(0)]; let ai = 0, n = 0, W = 0, H = 0, cap = 72, alive = true, seen = true, raf = 0, slow = 0, last = 0, lvl = 0, fine = 0, ft = 0;
  const pass = (m, t) => { fs.material = m; gl.setRenderTarget(t); gl.render(qs, qc); };
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const v = new THREE.Vector3();
  const draw = (moving) => {
    const d = U.uDusk.value; if (moving) n = 0;
    if (n === 0) { aim(sun, SUN); air.intensity = 0; hemi.intensity = d > .5 ? .62 : 1.35; cam.clearViewOffset(); }
    else { const a = halton(n, 2), b = halton(n, 3); aim(sun, v.copy(SUN).add(new THREE.Vector3((a - .5) * .022, (b - .5) * .022, (halton(n, 5) - .5) * .022)).normalize()); const y = Math.sqrt(1 - b * .97), r = Math.sqrt(1 - y * y), t = a * 6.28318; aim(air, new THREE.Vector3(Math.cos(t) * r, Math.max(y, .1), Math.sin(t) * r)); air.intensity = d > .5 ? 1.15 : 2.3; hemi.intensity = d > .5 ? .14 : .32; cam.setViewOffset(W, H, halton(n, 2) - .5, halton(n, 3) - .5, W, H); }
    gl.toneMapping = THREE.NoToneMapping; gl.setRenderTarget(cur); gl.clear(); gl.render(scene, cam); gl.toneMapping = THREE.AgXToneMapping;
    const nx = acc[1 - ai]; mix.uniforms.a.value = acc[ai].texture; mix.uniforms.b.value = cur.texture; mix.uniforms.k.value = n === 0 ? 1 : 1 / (n + 1); gl.toneMapping = THREE.NoToneMapping; pass(mix, nx); ai = 1 - ai; gl.toneMapping = THREE.AgXToneMapping; out.uniforms.a.value = nx.texture; pass(out, null); n++;
  };
  let tw = null, cw = null, go = 0; const cv = new THREE.Vector3(), ct = new THREE.Vector3();
  /* frames that take too long: fewer refinement passes, then fewer pixels, so the page itself never waits for the model */
  const ease = (t) => { const d = last ? t - last : 0; last = t; if (d > 130 && d < 8000) { if (++slow > 2 && lvl < 2) { lvl++; slow = 0; cap = Math.min(opts.cap || 5, 5); ctl.dampingFactor = .4; if (lvl > 1) { cur.samples = 0; cur.dispose(); cap = 2; } size(); } } else if (d && slow) slow--; };
  /* on a weak card the resting picture is still finished at full size, one pass at a time with pauses in between */
  const polish = () => { clearTimeout(ft); ft = setTimeout(() => { if (!alive || !seen || raf) return; if (!fine) { fine = 1; dim(); n = 0; } draw(false); if (n < 10) polish(); }, fine ? 260 : 420); };
  const loop = (t) => { raf = 0; if (fine) { fine = 0; dim(); } clearTimeout(ft); ease(t); if (!alive || !seen) { last = 0; return; } let moving = false; const was = cv.copy(cam.position); ctl.update(); if (was.distanceToSquared(cam.position) > 1e-7) moving = true;
    if (tw) { const k = tw(t); moving = true; if (k >= 1) tw = null; }
    if (cw) { const k = cw(t); moving = true; if (k >= 1) cw = null; }
    if (go) { go = 0; moving = true; }
    if (moving || n < cap) { draw(moving); raf = requestAnimationFrame(loop); } else { last = 0; if (lvl) polish(); } };
  const wake = () => { go = 1; if (!raf) raf = requestAnimationFrame(loop); };
  ctl.addEventListener('change', () => { if (!raf) wake(); }); ctl.addEventListener('start', () => { opts.touched && opts.touched(); wake(); });
  const dim = () => { const w = view.clientWidth, h = view.clientHeight; if (!w) return 0; const pr = Math.min(devicePixelRatio || 1, fine ? 1.5 : [small ? 2 : 1.75, 1, .6][lvl]); gl.setPixelRatio(pr); gl.setSize(w, h, false); W = Math.round(w * pr); H = Math.round(h * pr); cur.setSize(W, H); acc[0].setSize(W, H); acc[1].setSize(W, H); return w / h; };
  const size = () => { const as = dim(); if (!as) return; cam.aspect = as; const hf = as < 1.2 ? HF * .82 : HF; cam.fov = 2 * Math.atan(Math.tan(hf / 2) / as) * 180 / Math.PI; cam.updateProjectionMatrix(); wake(); };
  new ResizeObserver(size).observe(view);
  new IntersectionObserver((q) => { seen = q[0].isIntersecting; if (seen) wake(); }, { rootMargin: '80px' }).observe(view);
  canvas.addEventListener('webglcontextlost', (q) => { q.preventDefault(); alive = false; opts.lost && opts.lost(); });
  canvas.addEventListener('keydown', (q) => { const k = { ArrowLeft: -.18, ArrowRight: .18 }[q.key]; if (k) { q.preventDefault(); turn(k); } });
  const orbit = (da, zoom) => { ct.copy(cam.position).sub(ctl.target); const s = new THREE.Spherical().setFromVector3(ct), t0 = performance.now(), th = s.theta, r = s.radius, r1 = Math.min(118, Math.max(34, r * zoom)), ms = still ? 1 : 420; cw = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); s.theta = th + da * e; s.radius = r + (r1 - r) * e; cam.position.setFromSpherical(s).add(ctl.target); ctl.update(); return k; }; wake(); };
  const turn = (a) => orbit(a, 1);
  const time = (to, ms, done) => { let dead = false; const a = U.uT.value, t0 = performance.now(); if (still || ms < 2) { U.uT.value = to; opts.time && opts.time(to); wake(); done && done(); return () => {}; } tw = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); U.uT.value = a + (to - a) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); opts.time && opts.time(U.uT.value); if (k >= 1) setTimeout(() => !dead && done && done()); return k; }; wake(); return () => { dead = true; tw = null; wake(); }; };
  U.uT.value = opts.start || 0; light(); view.prepend(canvas); size();
  if (gl.compileAsync) await gl.compileAsync(scene, cam).catch(() => {});
  draw(true); wake();
  return { time, turn, zoom: (k) => orbit(0, k), set: (t) => { tw = null; U.uT.value = t; wake(); }, dusk: (on) => { U.uDusk.value = on ? 1 : 0; light(); wake(); }, reset: () => { cw = null; home(); wake(); }, frames: () => n };
}
