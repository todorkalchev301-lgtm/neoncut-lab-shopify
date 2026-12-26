/* NEONCUT LAB live 3D demo: a small online shop, MIRA, that the visitor walks through page by page
   (home, about, shop, product, bag). Every product is a WebGL model drawn without a library.
   The models sit in placeholder boxes in the HTML pages and travel between them when the page changes.
   Scroll drives the walk and a demo cursor shows what a visitor would click.
   Without WebGL, or with reduced motion, the pages switch on click instead. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = (k, dt) => 1 - Math.exp(-dt * k);
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;

  /* Matrices, column-major */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const chain = (...m) => m.reduce((a, b) => mul(a, b));
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const S = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const apply = (m, x, y, z, w) => [m[0] * x + m[4] * y + m[8] * z + m[12] * w, m[1] * x + m[5] * y + m[9] * z + m[13] * w, m[2] * x + m[6] * y + m[10] * z + m[14] * w, m[3] * x + m[7] * y + m[11] * z + m[15] * w];

  /* Surfaces of revolution from a profile of [radius, height] points. A repeated point makes a sharp edge. */
  const lathe = (prof, seg) => {
    const n = prof.length, pos = [], nor = [], uv = [], idx = [];
    const n2 = prof.map((p, i) => {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
      return [dy / l, -dr / l];
    });
    for (let j = 0; j <= seg; j++) {
      const th = (j / seg) * TAU, c = Math.cos(th), s = Math.sin(th);
      for (let i = 0; i < n; i++) {
        const [r, y] = prof[i];
        pos.push(r * c, y, r * s);
        nor.push(n2[i][0] * c, n2[i][1], n2[i][0] * s);
        uv.push(j / seg, y);
      }
    }
    for (let j = 0; j < seg; j++) for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, b = (j + 1) * n + i;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return { pos, nor, uv, idx };
  };
  const PROF = {
    sbody: [[0, -1.2], [0.5, -1.2], [0.6, -1.18], [0.66, -1.12], [0.68, -1.0], [0.68, 0.3], [0.67, 0.42], [0.63, 0.53], [0.55, 0.63], [0.42, 0.71], [0.3, 0.76], [0.23, 0.79], [0.22, 0.82], [0.22, 0.92], [0, 0.92]],
    scap: [[0, 0.88], [0.27, 0.88], [0.27, 0.88], [0.285, 0.91], [0.29, 0.95], [0.29, 1.18], [0.28, 1.22], [0.25, 1.245], [0.17, 1.25], [0.17, 1.25], [0, 1.25]],
    sbulb: [[0, 1.24], [0.15, 1.24], [0.165, 1.3], [0.17, 1.4], [0.162, 1.5], [0.14, 1.58], [0.1, 1.64], [0.05, 1.67], [0, 1.68]],
    jbody: [[0, -0.45], [0.78, -0.45], [0.86, -0.43], [0.9, -0.38], [0.9, 0.26], [0.88, 0.3], [0.82, 0.32], [0.8, 0.34], [0.8, 0.4]],
    jcream: [[0, 0.31], [0.4, 0.3], [0.68, 0.28], [0.79, 0.26]],
    jlid: [[0, 0.38], [0.84, 0.38], [0.86, 0.34], [0.92, 0.35], [0.94, 0.4], [0.94, 0.62], [0.92, 0.67], [0.86, 0.69], [0, 0.7]],
    pbody: [[0, -1.1], [0.42, -1.1], [0.5, -1.07], [0.53, -1.0], [0.53, 0.55], [0.5, 0.68], [0.4, 0.78], [0.24, 0.84], [0.2, 0.86], [0.2, 0.94], [0, 0.94]],
    pcol: [[0, 0.92], [0.25, 0.92], [0.25, 0.92], [0.26, 0.95], [0.26, 1.08], [0.24, 1.1], [0, 1.1]],
    pstem: [[0, 1.08], [0.07, 1.08], [0.07, 1.3], [0, 1.3]],
    phead: [[0, 1.27], [0.19, 1.27], [0.22, 1.3], [0.23, 1.36], [0.22, 1.42], [0.19, 1.45], [0, 1.46]],
    pnoz: [[0, 0], [0.055, 0], [0.055, 0.42], [0, 0.42]],
    drop: Array.from({ length: 13 }, (_, k) => { const a = -Math.PI / 2 + (k / 12) * Math.PI; return [Math.cos(a), Math.sin(a)]; })
  };
  const INK = [0.1, 0.095, 0.09], INK2 = [0.14, 0.13, 0.12];
  const JAR = [0.88, 0.76, 0.64], CREAM = [0.97, 0.94, 0.89], PUMP = [0.58, 0.73, 0.7];
  /* parts: mesh, shader mode, colour (null = the chosen formula), liquid level, label, special transform */
  const OB = {
    serum: { H: 2.88, W: 1.36, cy: 0.24, parts: [['sbody', 0, null, 0.42, 'serum'], ['scap', 1, INK], ['sbulb', 2, INK2]] },
    cream: { H: 1.2, W: 1.88, cy: 0.125, parts: [['jbody', 0, JAR, -9, 'cream'], ['jcream', 2, CREAM], ['jlid', 1, INK, 0, null, 'lid']] },
    pump: { H: 2.56, W: 1.12, cy: 0.18, parts: [['pbody', 0, PUMP, 0.3, 'pump'], ['pcol', 1, INK], ['pstem', 2, INK2], ['phead', 1, INK], ['pnoz', 1, INK, 0, null, 'noz']] }
  };
  const ORDER = ['cream', 'pump', 'serum'];
  const SHADES = [[0.9, 0.62, 0.58], [0.55, 0.7, 0.58], [0.9, 0.6, 0.3]];
  const TINTS = [null, [0.86, 0.72, 0.58], [0.74, 0.78, 0.74], null, [0.84, 0.78, 0.72]];

  /* The walk: five pages. Each page holds, then the demo cursor clicks and the next page comes in. */
  const NP = 5;
  const W8 = [1, 1, 1, 1.5, 0.8];
  const TOT = W8.reduce((a, b) => a + b, 0);
  const CUM = W8.reduce((a, w, i) => { a.push(a[i] + w / TOT); return a; }, [0]);
  const STD = { m0: 0.28, m1: 0.48, pr: 0.56, tr: 0.6 };
  const PH = [STD, STD, STD, { m0: 0.52, m1: 0.66, pr: 0.73, tr: 0.76 }, { m0: 0.2, m1: 0.5, pr: -1, tr: 2 }];
  const HOLD = [0.12, 0.15, 0.15, 0.45, 0.3];
  const PATHS = ['', '/about', '/shop', '/products/serum', '/cart'];
  const segOf = (p) => { for (let i = 0; i < NP; i++) if (p < CUM[i + 1] || i === NP - 1) return [i, clamp((p - CUM[i]) / (CUM[i + 1] - CUM[i]))]; return [0, 0]; };
  /* On the product page the bottle turns its back for the ingredient labels, then shows its label again. */
  const PKEYS = [[0, 0], [0.1, Math.PI], [0.28, Math.PI + 0.4], [0.37, TAU]];
  const turnP = (f) => { for (let i = 1; i < PKEYS.length; i++) if (f <= PKEYS[i][0]) return mix(PKEYS[i - 1][1], PKEYS[i][1], sstep(PKEYS[i - 1][0], PKEYS[i][0], f)); return TAU; };
  const CALLS = [[-0.95, 0.22], [0.15, -0.32], [1.05, -0.82]];

  const VS = 'attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 mv;uniform mat4 pr;varying vec3 vn;varying vec3 vp;varying vec2 vt;void main(){vec4 w=mv*vec4(p,1.0);vn=(mv*vec4(n,0.0)).xyz;vp=w.xyz;vt=t;gl_Position=pr*w;}';
  const FS = [
    'precision mediump float;varying vec3 vn;varying vec3 vp;varying vec2 vt;',
    'uniform float mode;uniform vec3 col;uniform float alpha;uniform float level;uniform float useLab;uniform vec4 box;uniform sampler2D lab;',
    'void main(){',
    ' if(mode>2.5){float d=length(vt);gl_FragColor=vec4(0.09,0.08,0.07,1.0)*(1.0-smoothstep(0.1,1.0,d))*alpha;return;}',
    ' vec3 N=normalize(vn);vec3 V=normalize(-vp);if(dot(N,V)<0.0)N=-N;float ndv=max(dot(N,V),0.0);',
    ' vec3 L=normalize(vec3(-0.55,0.75,0.6));vec3 H=normalize(L+V);float dif=max(dot(N,L),0.0);',
    ' vec3 R=reflect(normalize(vp),N);',
    ' float b1=smoothstep(0.3,0.4,R.x)*(1.0-smoothstep(0.6,0.7,R.x))*smoothstep(-0.6,0.15,R.y);',
    ' float b2=smoothstep(-0.8,-0.72,R.x)*(1.0-smoothstep(-0.6,-0.52,R.x))*smoothstep(-0.4,0.3,R.y);',
    ' float fr=pow(1.0-ndv,3.0);vec3 c;',
    ' if(mode<0.5){',
    '  float liq=1.0-smoothstep(level-0.015,level+0.015,vt.y);',
    '  vec3 base=mix(mix(col,vec3(1.0),0.58),col*0.9,liq);',
    '  base=mix(base,col*0.6,pow(1.0-ndv,1.7)*0.5);',
    '  if(useLab>0.5){float u=(vt.x-box.x)/(box.y-box.x);float v=(vt.y-box.z)/(box.w-box.z);',
    '   if(u>0.0&&u<1.0&&v>0.0&&v<1.0){vec4 tx=texture2D(lab,vec2(1.0-u,1.0-v));base=mix(base,tx.rgb,tx.a);}}',
    '  float sp=pow(max(dot(N,H),0.0),70.0);',
    '  c=base*(0.58+0.48*dif)+vec3(1.0)*(sp*0.6+b1*0.55+b2*0.26+fr*0.32);',
    ' }else if(mode<1.5){',
    '  float sp=pow(max(dot(N,H),0.0),110.0);',
    '  c=col*(0.45+0.6*dif)+vec3(1.0)*(sp*0.85+b1*0.5+b2*0.22+fr*0.18);',
    ' }else{',
    '  float sp=pow(max(dot(N,H),0.0),14.0);',
    '  c=col*(0.5+0.6*dif)+vec3(1.0)*(sp*0.1+b1*0.06+fr*0.08);',
    ' }',
    ' gl_FragColor=vec4(c,1.0);',
    '}'
  ].join('\n');

  const init = (root) => {
    if (root.dataset.ncReady) return;
    root.dataset.ncReady = '1';
    const $ = (s) => root.querySelector(s);
    const $$ = (s) => [...root.querySelectorAll(s)];
    const stage = $('[data-lv-stage]');
    const canvas = stage.querySelector('canvas');
    const track = $('.nc-lv__track') || root;
    const steps = $$('[data-lv-step]');
    const pages = $$('[data-lv-page]');
    const calls = $$('[data-lv-call]');
    const swatches = $$('[data-lv-shade]');
    const navs = $$('[data-lv-nav]');
    const count = $('[data-lv-count]'), bar = $('[data-lv-bar]'), bag = $('[data-lv-bag]'), toast = $('[data-lv-toast]');
    const hint = $('[data-lv-hint]'), url = $('[data-lv-url]'), cur = $('[data-lv-cur]');
    const qty = $('[data-lv-qty]'), sub = $('[data-lv-sub]'), upBtn = $('[data-lv-up]');
    const NAMES = swatches.map((s) => s.dataset.name || '');
    const money = (n) => (root.dataset.lvMoney || '€{n}').replace('{n}', String(n));

    let gl = null;
    try { gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); } catch (_) { gl = null; }
    let glOn = Boolean(gl);
    /* Phones: the demo is not pinned to the scroll. Its pages switch on their own, with previous, pause and next. */
    const phone = window.matchMedia('(max-width: 749px)').matches;
    const live = glOn && !reduce && !phone;
    root.classList.add(glOn ? 'is-gl' : 'is-nogl');
    if (live) root.classList.add('is-live');

    let topPx = 0;
    const setTop = () => {
      let h = null;
      for (const sel of ['.header-section', 'header.shopify-section', 'header']) { h = document.querySelector(sel); if (h) break; }
      let t = 0;
      if (h) {
        const cs = getComputedStyle(h);
        if (cs.position === 'sticky' || cs.position === 'fixed') t = Math.max(0, Math.round(h.getBoundingClientRect().height + (parseFloat(cs.top) || 0)));
      }
      topPx = t;
      root.style.setProperty('--lv-top', `${t}px`);
    };
    setTop();
    window.addEventListener('resize', setTop);
    /* keep the floating "Find my service" button out of the way while the demo is on screen */
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { document.documentElement.classList.toggle('nc-lv-on', en[0].isIntersecting); }).observe(track);

    let kick = () => {};
    let drawLab = null;
    let shadeIdx = -1, userShade = -1, page = -1, manual = (live || phone) ? 0 : 2, pos = manual;
    let userAdds = 0, creamAdded = false, autoAdd = false, hop = 0, toastTimer = 0;

    const setShade = (i) => {
      if (i === shadeIdx) return;
      shadeIdx = i;
      swatches.forEach((s, k) => s.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      $$('[data-lv-name]').forEach((el) => { el.textContent = NAMES[i] || ''; });
      if (!glOn) { const c = SHADES[i]; root.style.setProperty('--lv-rgb', `${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)}`); }
      if (drawLab) drawLab('serum');
    };
    const setPage = (i) => {
      if (i === page) return;
      page = i;
      root.dataset.page = String(i);
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      navs.forEach((n) => n.classList.toggle('is-cur', Number(n.dataset.lvNav) === i));
      if (url) url.textContent = `mira.demo${PATHS[i]}`;
      if (count) count.textContent = `0${i + 1} / 0${NP}`;
      if (bar && !live) bar.style.transform = `scaleX(${((i + 1) / NP).toFixed(3)})`;
    };
    const applyPages = (p) => {
      pages.forEach((pg, i) => {
        const d = Math.abs(p - i), o = clamp(1 - d * 2.5);
        if (pg._o !== o) {
          pg._o = o;
          pg.style.opacity = o.toFixed(3);
          pg.classList.toggle('is-vis', o > 0.001);
          pg.classList.toggle('is-on', d < 0.3);
          const tx = pg.querySelector('.nc-lv__txt');
          if (tx) tx.style.setProperty('--lv-dy', `${((i - p) * 18).toFixed(1)}px`);
        }
      });
      setPage(clamp(Math.round(p), 0, NP - 1));
    };
    const bump = () => {
      if (!bag) return;
      bag.classList.remove('is-bump');
      void bag.offsetWidth;
      bag.classList.add('is-bump');
      setTimeout(() => bag.classList.remove('is-bump'), 380);
    };
    const updateCart = () => {
      const q = 1 + userAdds;
      if (qty) qty.textContent = String(q);
      if (sub) sub.textContent = money(34 * q + (creamAdded ? 28 : 0));
      if (bag) bag.textContent = String((autoAdd ? 1 : 0) + userAdds + (creamAdded ? 1 : 0));
    };
    const say = (msg) => {
      if (!toast || !msg) return;
      toast.textContent = msg;
      toast.hidden = false;
      toast.classList.remove('is-on');
      void toast.offsetWidth;
      toast.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
    };
    const go = (i) => {
      if (!root.classList.contains('is-live')) { manual = i; if (!glOn) applyPages(i); kick(); return; }
      const r = track.getBoundingClientRect();
      const span = r.height - (window.innerHeight - topPx);
      const p = CUM[i] + (CUM[i + 1] - CUM[i]) * HOLD[i];
      window.scrollTo({ top: window.scrollY + r.top - topPx + span * p, behavior: 'smooth' });
    };

    swatches.forEach((s, k) => s.addEventListener('click', () => { userShade = k; setShade(k); kick(); }));
    $$('[data-lv-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.lvGo) || 0)));
    $$('[data-lv-add]').forEach((b) => b.addEventListener('click', () => { userAdds += 1; hop = 1; bump(); updateCart(); say(b.dataset.msg); kick(); }));
    $$('[data-lv-checkout]').forEach((b) => b.addEventListener('click', () => say(b.dataset.msg)));
    if (upBtn) upBtn.addEventListener('click', () => {
      if (creamAdded) return;
      creamAdded = true;
      upBtn.textContent = upBtn.dataset.done || upBtn.textContent;
      upBtn.disabled = true;
      bump();
      updateCart();
    });

    setShade(0);
    updateCart();
    /* Not pinned (phones, reduced motion): previous, pause and next. On phones the pages also move on by themselves
       while the demo is on screen, once through, and stop as soon as the visitor touches the demo. */
    const ctrl = $('.nc-lv__ctrl');
    if (ctrl && !live) {
      ctrl.hidden = false;
      const playB = $('[data-lv-play]'), prevB = $('[data-lv-prev]'), nextB = $('[data-lv-next]');
      let auto = !reduce, seen = false, timer = 0;
      const sync = () => {
        if (!playB) return;
        playB.classList.toggle('is-paused', !auto);
        playB.setAttribute('aria-label', auto ? (playB.dataset.pause || '') : (playB.dataset.play || ''));
      };
      const tick = () => {
        clearTimeout(timer);
        if (!auto || !seen) return;
        timer = setTimeout(() => {
          if (page >= NP - 1) { auto = false; sync(); return; }
          go(page + 1);
          tick();
        }, 4600);
      };
      const hold = () => { auto = false; sync(); clearTimeout(timer); };
      if (prevB) prevB.addEventListener('click', () => { hold(); go((page + NP - 1) % NP); });
      if (nextB) nextB.addEventListener('click', () => { hold(); go((page + 1) % NP); });
      if (playB) playB.addEventListener('click', () => { auto = !auto; if (auto && page >= NP - 1) go(0); sync(); tick(); });
      stage.addEventListener('pointerdown', hold, { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((en) => { seen = en[0].isIntersecting; if (seen) tick(); else clearTimeout(timer); }, { threshold: 0.6 }).observe(stage);
      } else { seen = true; tick(); }
      sync();
    }
    if (!glOn) { applyPages(manual); return; }


    /* GL setup */
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
      glOn = false;
      root.classList.remove('is-gl', 'is-live');
      root.classList.add('is-nogl');
      const c = SHADES[shadeIdx];
      root.style.setProperty('--lv-rgb', `${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)}`);
      manual = 2;
      applyPages(2);
      return;
    }
    gl.useProgram(pg);
    const A = { p: gl.getAttribLocation(pg, 'p'), n: gl.getAttribLocation(pg, 'n'), t: gl.getAttribLocation(pg, 't') };
    const U = {};
    ['mv', 'pr', 'mode', 'col', 'alpha', 'level', 'useLab', 'box', 'lab'].forEach((k) => { U[k] = gl.getUniformLocation(pg, k); });
    const mesh = (g) => {
      const mk = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return b; };
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
      return { p: mk(g.pos), n: mk(g.nor), t: mk(g.uv), i: ib, c: g.idx.length };
    };
    const SEG = { sbody: 64, jbody: 64, pbody: 56, drop: 16, pnoz: 14, pstem: 14 };
    const M = {};
    Object.keys(PROF).forEach((k) => { M[k] = mesh(lathe(PROF[k], SEG[k] || 40)); });
    M.floor = mesh({ pos: [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], nor: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], uv: [-1, -1, 1, -1, 1, 1, -1, 1], idx: [0, 1, 2, 0, 2, 3] });
    [A.p, A.n, A.t].forEach((a) => gl.enableVertexAttribArray(a));
    let bound = null;
    const bind = (m) => {
      if (bound === m) return;
      bound = m;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.t); gl.vertexAttribPointer(A.t, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    };
    gl.uniform1i(U.lab, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    /* Printed labels, drawn on 2D canvases */
    const css = getComputedStyle(document.documentElement);
    const head = css.getPropertyValue('--font-heading--family').trim() || 'Unbounded, sans-serif';
    const body = css.getPropertyValue('--font-body--family').trim() || 'Onest, sans-serif';
    const LABS = {
      serum: { w: 1024, h: 860, box: [0.105, 0.395, -0.9, 0.18], lines: () => [['MIRA', `600 210px ${head}`, 330, 0], [`${(NAMES[shadeIdx] || 'Calm').toUpperCase()} SERUM`, `600 66px ${body}`, 500, 10], ['30 ml', `500 50px ${body}`, 760, 4]], rule: [372, 392, 280, 5] },
      cream: { w: 1024, h: 320, box: [0.09, 0.41, -0.36, 0.2], lines: () => [['MIRA', `600 150px ${head}`, 160, 0], ['CREAM', `600 46px ${body}`, 268, 12]], rule: [432, 196, 160, 4] },
      pump: { w: 800, h: 1024, box: [0.1, 0.4, -0.85, 0.42], lines: () => [['MIRA', `600 180px ${head}`, 360, 0], ['CLEANSER', `600 56px ${body}`, 520, 8], ['150 ml', `500 46px ${body}`, 900, 4]], rule: [300, 412, 200, 5] }
    };
    Object.keys(LABS).forEach((k) => { const L = LABS[k]; L.cv = document.createElement('canvas'); L.cv.width = L.w; L.cv.height = L.h; L.tex = gl.createTexture(); });
    drawLab = (k) => {
      const L = LABS[k], x = L.cv.getContext('2d');
      x.clearRect(0, 0, L.w, L.h);
      x.fillStyle = 'rgba(29,27,24,1)';
      x.textAlign = 'center';
      x.textBaseline = 'alphabetic';
      L.lines().forEach(([txt, font, y, ls]) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = `${ls}px`; x.fillText(txt, L.w / 2, y); });
      x.fillRect(...L.rule);
      gl.bindTexture(gl.TEXTURE_2D, L.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      kick();
    };
    const drawAll = () => Object.keys(LABS).forEach(drawLab);
    drawAll();

    /* Where the 3D models sit on each page, and where the demo cursor clicks */
    let cw = 1, ch = 1, R = [], TG = [];
    const measure = () => {
      const sr = stage.getBoundingClientRect();
      R = pages.map((p) => {
        const o = {};
        p.querySelectorAll('[data-lv-slot]').forEach((s) => {
          const r = s.getBoundingClientRect();
          o[s.dataset.lvSlot] = { cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2, w: r.width, h: r.height };
        });
        return o;
      });
      TG = [];
      $$('[data-lv-click]').forEach((el) => {
        const r = el.getBoundingClientRect();
        TG[Number(el.dataset.lvClick)] = { x: r.left - sr.left + r.width * 0.55, y: r.top - sr.top + r.height * 0.62, el };
      });
      calls.forEach((el) => { el._w = 0; });
    };
    const resize = () => {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, r.width < 700 ? 2 : 1.75);
      cw = Math.max(1, r.width); ch = Math.max(1, r.height);
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      measure();
      kick();
    };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    resize();
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load(`600 100px ${head}`), document.fonts.load(`600 40px ${body}`)]).then(() => { drawAll(); measure(); }).catch(() => {});
    }

    /* Input */
    let target = 0, prog = 0;
    const scrollProg = () => {
      const r = track.getBoundingClientRect();
      const span = r.height - (window.innerHeight - topPx);
      target = span > 0 ? clamp((topPx - r.top) / span) : 0;
    };
    let tpx = 0, tpy = 0, px = 0, py = 0;
    stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') root.classList.add('is-hover'); });
    stage.addEventListener('pointerleave', () => root.classList.remove('is-hover'));
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      tpx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      tpy = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      kick();
    });
    root.addEventListener('pointerleave', () => { tpx = 0; tpy = 0; });
    if (live) window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      tpx = clamp(e.gamma / 35, -1, 1);
      tpy = clamp((e.beta - 50) / 40, -1, 1);
    }, { passive: true });
    let spin = 0, spinV = 0, drag = null;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (e.target instanceof Element && e.target.closest('button, a'))) return;
      drag = { x: e.clientX, t: performance.now() };
      try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      stage.classList.add('is-drag');
      if (hint) hint.classList.add('is-done');
      kick();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - drag.x;
      spin += dx * 0.012;
      spinV = (dx * 0.012) / Math.max(0.008, (now - drag.t) / 1000);
      drag = { x: e.clientX, t: now };
    });
    const up = () => { drag = null; stage.classList.remove('is-drag'); };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);

    /* A model's box on the page that is showing; between pages it travels from one box to the next */
    const between = (ra, rb, t) => {
      if (ra && rb) return { cx: mix(ra.cx, rb.cx, t), cy: mix(ra.cy, rb.cy, t) - Math.sin(t * Math.PI) * ch * 0.06, w: mix(ra.w, rb.w, t), h: mix(ra.h, rb.h, t), k: 1, tr: t };
      if (ra) return { ...ra, cy: ra.cy + t * ch * 0.08, k: 1 - sstep(0, 0.55, t), tr: 0 };
      if (rb) return { ...rb, cy: rb.cy + (1 - t) * ch * 0.08, k: sstep(0.45, 1, t), tr: 0 };
      return null;
    };
    const boxAt = (get) => {
      const a = clamp(Math.floor(pos), 0, NP - 1), b = Math.min(a + 1, NP - 1), t = pos - a;
      if (a === b || t < 1e-4) { const r = get(a); return r ? { ...r, k: 1, tr: 0 } : null; }
      return between(get(a), get(b), t);
    };
    const dropBox = (i) => (R[i] ? (i === 0 ? R[i].serum : i === 1 ? R[i].cream : null) : null);

    /* Draw */
    let shade = SHADES[0].slice();
    let time = 0, last = 0, raf = 0, visible = false, lastRgb = '', segI = manual, segF = HOLD[manual], autoFired = false, curPress = -1;
    const draw = () => {
      const asp = cw / ch, fov = 0.5, cam = 7;
      const halfH = Math.tan(fov / 2) * cam, halfW = halfH * asp, upx = (halfH * 2) / ch;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.pr, false, persp(fov, asp, 0.5, 60));
      const lift = sstep(0.35, 1, 1 - Math.abs(pos - 1));
      const list = [];
      ORDER.forEach((name, i) => {
        const r = boxAt((p) => R[p] && R[p][name]);
        if (!r || r.k < 0.01) return;
        const o = OB[name];
        const x = (r.cx / cw * 2 - 1) * halfW, y = -(r.cy / ch * 2 - 1) * halfH;
        const s = Math.min((r.h * upx) / (o.H + (name === 'cream' ? lift * 0.5 : 0)), (r.w * upx) / o.W) * 0.92 * r.k;
        let ry = (reduce ? 0 : Math.sin(time * 0.45 + i * 1.7) * 0.32) + px * 0.5 + spin + sstep(0, 1, r.tr) * TAU;
        if (name === 'serum' && segI === 3) ry += turnP(segF);
        const bob = reduce ? 0 : Math.sin(time * 1.4 + i * 2.1) * 0.035 * s;
        const jump = name === 'serum' ? Math.sin(clamp(hop) * Math.PI) * 0.4 * s : 0;
        const rx = 0.12 + py * 0.18 + (name === 'cream' ? lift * 0.34 : 0);
        const yy = y - (name === 'cream' ? lift * 0.25 * s : 0);
        const base = chain(T(x, yy + bob + jump, -cam), RX(rx), RY(ry), S(s), T(0, -o.cy, 0));
        list.push({ name, o, s, x, y: yy, base, lift: (bob + jump) / Math.max(s, 1e-3) });
      });

      /* soft contact shadows */
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(U.mode, 3);
      bind(M.floor);
      list.forEach((it) => {
        const up2 = clamp((it.lift + 0.05) / 0.5);
        gl.uniformMatrix4fv(U.mv, false, chain(T(it.x, it.y - (it.o.H / 2) * it.s - 0.02, -cam), RX(0.45), S(it.o.W * 0.62 * it.s * (1 - up2 * 0.2), 1, it.o.W * 0.3 * it.s)));
        gl.uniform1f(U.alpha, 0.32 * (1 - up2 * 0.5));
        gl.drawElements(gl.TRIANGLES, M.floor.c, gl.UNSIGNED_SHORT, 0);
      });
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      /* the products */
      gl.activeTexture(gl.TEXTURE0);
      let serumAt = null;
      list.forEach((it) => {
        it.o.parts.forEach(([mk, mode, col, level, lab, special]) => {
          let m = it.base;
          if (special === 'lid') m = chain(it.base, T(0, 0.54 + lift * 0.62, 0), RZ(lift * 0.42), RX(-lift * 0.2), T(0, -0.54, 0));
          else if (special === 'noz') m = chain(it.base, T(0.12, 1.37, 0), RZ(-Math.PI / 2));
          gl.uniformMatrix4fv(U.mv, false, m);
          gl.uniform1f(U.mode, mode);
          gl.uniform3fv(U.col, col || shade);
          gl.uniform1f(U.level, level || 0);
          if (lab) { const L = LABS[lab]; gl.uniform1f(U.useLab, 1); gl.uniform4f(U.box, L.box[0], L.box[1], L.box[2], L.box[3]); gl.bindTexture(gl.TEXTURE_2D, L.tex); } else gl.uniform1f(U.useLab, 0);
          bind(M[mk]);
          gl.drawElements(gl.TRIANGLES, M[mk].c, gl.UNSIGNED_SHORT, 0);
        });
        if (it.name === 'serum') serumAt = it;
      });

      /* drops floating around the hero product on the first two pages */
      const d = boxAt(dropBox);
      if (d && d.k > 0.01) {
        const dx = (d.cx / cw * 2 - 1) * halfW, dy = -(d.cy / ch * 2 - 1) * halfH;
        const rad = Math.max(d.w, d.h * 0.7) * upx * 0.55, hh = d.h * upx * 0.42;
        gl.uniform1f(U.mode, 0); gl.uniform1f(U.level, 9); gl.uniform1f(U.useLab, 0);
        gl.uniform3fv(U.col, pos > 0.5 && pos < 1.5 ? JAR : shade);
        bind(M.drop);
        for (let k = 0; k < 8; k++) {
          const a = time * (0.32 + k * 0.03) + k * 0.8 + pos * 2.4;
          const rr = rad * (0.9 + (k % 3) * 0.12);
          const hy = (Math.sin(k * 2.3 + time * 0.6) * 0.8 + (k % 2 ? 0.2 : -0.25)) * hh;
          const rs = (0.06 + (k % 3) * 0.025) * hh * d.k;
          gl.uniformMatrix4fv(U.mv, false, chain(T(dx, dy, -cam), RX(0.1), T(Math.cos(a) * rr, hy, Math.sin(a) * rr), S(rs)));
          gl.drawElements(gl.TRIANGLES, M.drop.c, gl.UNSIGNED_SHORT, 0);
        }
      }

      /* ingredient labels that follow the bottle on the product page */
      const vis = segI === 3 && serumAt ? sstep(0.08, 0.13, segF) * (1 - sstep(0.27, 0.32, segF)) * clamp(1 - Math.abs(pos - 3) * 4) : 0;
      if ((vis > 0.01) !== root.classList.contains('is-calls')) root.classList.toggle('is-calls', vis > 0.01);
      const PM = serumAt ? mul(persp(fov, asp, 0.5, 60), serumAt.base) : null;
      calls.forEach((el, k) => {
        if (vis <= 0.001 || !PM) { if (el._op !== 0) { el._op = 0; el.style.opacity = '0'; } return; }
        const cl = CALLS[k] || CALLS[0];
        const th = Math.PI * 1.5 + 0.22 + cl[0];
        const c = apply(PM, Math.cos(th) * 0.7, cl[1], Math.sin(th) * 0.7, 1);
        const nz = apply(serumAt.base, Math.cos(th), 0, Math.sin(th), 0)[2] / serumAt.s;
        const sx = (c[0] / c[3] * 0.5 + 0.5) * cw, sy = (1 - (c[1] / c[3] * 0.5 + 0.5)) * ch;
        el._op = vis * sstep(-0.05, 0.4, nz);
        el.style.opacity = el._op.toFixed(3);
        const lw = el._w || (el._w = (el.querySelector('b') || el).offsetWidth + 26);
        const cx = (serumAt.x / halfW * 0.5 + 0.5) * cw;
        let left = sx < cx;
        if (left && sx - lw < 6) left = false;
        else if (!left && sx + lw > cw - 6) left = true;
        el.classList.toggle('is-left', left);
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      });
    };

    /* The demo cursor: moves to the next thing to click, presses it, and the next page comes in */
    const moveCursor = () => {
      if (!cur) return;
      if (!live) return;
      const ph = PH[segI];
      const rest = { x: cw * 0.72, y: ch * 0.86 };
      const from = segI > 0 && TG[segI - 1] ? TG[segI - 1] : rest;
      const to = TG[segI] || from;
      const m = sstep(ph.m0, ph.m1, segF);
      const x = mix(from.x, to.x, m), y = mix(from.y, to.y, m) - Math.sin(m * Math.PI) * ch * 0.05;
      cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const press = ph.pr > ph.m1 && segF >= ph.m1 + 0.005 && segF < ph.pr ? segI : -1;
      if (press !== curPress) {
        if (curPress >= 0 && TG[curPress]) TG[curPress].el.classList.remove('is-press');
        curPress = press;
        cur.classList.toggle('is-press', press >= 0);
        if (press >= 0 && TG[press]) TG[press].el.classList.add('is-press');
      }
    };

    const frame = (now) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (!reduce) time += dt;
      if (live) {
        scrollProg();
        prog += (target - prog) * ease(7, dt);
        [segI, segF] = segOf(prog);
        const ph = PH[segI];
        pos = segI + (ph.tr < 1 ? sstep(ph.tr, 0.98, segF) : 0);
      } else {
        pos += (manual - pos) * (reduce ? 1 : ease(6, dt));
        if (Math.abs(manual - pos) < 0.001) pos = manual;
        segI = Math.round(pos);
        segF = HOLD[segI];
      }
      px += (tpx - px) * ease(4, dt);
      py += (tpy - py) * ease(4, dt);
      if (!drag) {
        spin += spinV * dt;
        spinV *= Math.exp(-dt * 2.5);
        /* after a drag the models settle back to a whole turn, so the walk lines up again */
        if (Math.abs(spinV) < 0.6) { const home = Math.round(spin / TAU) * TAU; spin += (home - spin) * ease(1.6, dt); }
      }
      if (hop > 0) hop = Math.max(0, hop - dt * 1.4);

      /* the demo visitor adds the serum to the bag when the cursor presses the button */
      if (live && segI === 3 && segF >= PH[3].pr && !autoFired) { autoFired = true; hop = 1; bump(); }
      if (live && (segI < 3 || (segI === 3 && segF < PH[3].pr - 0.04))) autoFired = false;
      const aa = live ? (segI > 3 || (segI === 3 && segF >= PH[3].pr)) : page === 4;
      if (aa !== autoAdd) { autoAdd = aa; updateCart(); }

      let auto = 0;
      if (live) auto = segI < 3 ? 0 : segI > 3 ? 2 : segF < 0.4 ? 0 : segF < 0.48 ? 1 : 2;
      setShade(userShade >= 0 ? userShade : auto);
      const tc = SHADES[shadeIdx];
      for (let k = 0; k < 3; k++) shade[k] += (tc[k] - shade[k]) * ease(5, dt);
      const a = clamp(Math.floor(pos), 0, NP - 1), b = Math.min(a + 1, NP - 1), t = pos - a;
      const ta = TINTS[a] || shade, tb = TINTS[b] || shade;
      const rgb = [0, 1, 2].map((k) => Math.round(mix(ta[k], tb[k], t) * 255)).join(' ');
      if (rgb !== lastRgb) { lastRgb = rgb; root.style.setProperty('--lv-rgb', rgb); }

      applyPages(pos);
      if (bar && live) bar.style.transform = `scaleX(${prog.toFixed(4)})`;
      moveCursor();
      draw();
      const settled = Math.abs(spin - Math.round(spin / TAU) * TAU) < 0.002;
      const moving = !reduce || drag || Math.abs(spinV) > 0.01 || !settled || hop > 0 || Math.abs(target - prog) > 0.0005 || Math.abs(manual - pos) > 0.0005 || Math.abs(tpx - px) > 0.002 || Math.abs(tpy - py) > 0.002 || Math.abs(tc[0] - shade[0]) > 0.002;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) kick(); }, { rootMargin: '120px 0px' }).observe(root);
    }
    window.addEventListener('scroll', kick, { passive: true });
    applyPages(pos);
    visible = true;
    kick();
  };

  /* Build the demo only when it comes near the screen, so none of its work lands on the page's first load. */
  const boot = () => document.querySelectorAll('[data-nc-live3d]').forEach((el) => {
    if (el.dataset.ncReady || el.ncWatch) return;
    if (!('IntersectionObserver' in window) || (window.Shopify && window.Shopify.designMode)) { init(el); return; }
    el.ncWatch = new IntersectionObserver((en, ob) => {
      if (!en.some((e) => e.isIntersecting)) return;
      ob.disconnect();
      init(el);
    }, { rootMargin: '900px 0px' });
    el.ncWatch.observe(el);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot);
})();
